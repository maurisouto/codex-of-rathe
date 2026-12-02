import type {
  FutureSightAnswerRequest, FutureSightChooseCardRequest, FutureSightGuessRequest,
  FutureSightHistoryEntry, FutureSightResult, FutureSightRun,
} from "@gac/shared/future-sight";
import type { Actor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import type { FutureSightRun as StoredRun, Prisma } from "@/generated/prisma/client";
import { nextForHistory, presentCard } from "./engine";
import { scoreRun } from "./engine-score";
import { currentVersionKey, ensureSnapshot, loadEngine, versionsFromKey } from "./persistence";
import { recordFutureSightResult } from "./stats";

export type FutureSightAction =
  | ({ kind: "answer" } & FutureSightAnswerRequest)
  | ({ kind: "guess" } & FutureSightGuessRequest)
  | ({ kind: "card" } & FutureSightChooseCardRequest);

export class FutureSightError extends Error {
  constructor(public status: 400 | 404 | 409, message: string) { super(message); }
}

function ownerKey(actor: Actor) {
  return actor.kind === "user" ? `user:${actor.userId}` : `guest:${actor.guestId}`;
}

async function lockOwner(tx: Prisma.TransactionClient, owner: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(682513, hashtext(${owner}))`;
}

async function ownedRun(db: Prisma.TransactionClient, actor: Actor, id: string) {
  const run = await db.futureSightRun.findUnique({ where: { id, ownerKey: ownerKey(actor) }, include: { result: true } });
  if (!run) throw new FutureSightError(404, "Future Sight run not found.");
  return run;
}

async function runView(db: Prisma.TransactionClient, run: StoredRun, result?: FutureSightResult): Promise<FutureSightRun> {
  const history = run.history as unknown as FutureSightHistoryEntry[];
  const engine = await loadEngine(db, run.versionKey);
  const base = {
    runId: run.id, revision: run.revision, versions: versionsFromKey(run.versionKey),
    createdAt: run.createdAt.toISOString(), history, stepCount: history.length, maxSteps: engine.config.maxSteps,
  };
  if (result) return { ...base, status: "complete", result };
  if (run.status === "abandoned") return { ...base, status: "abandoned" };
  return { ...base, status: "active", next: nextForHistory(engine, history) };
}

export async function startFutureSightRun(actor: Actor, requestId: string) {
  return prisma.$transaction(async (tx) => {
    const owner = ownerKey(actor);
    await lockOwner(tx, owner);
    const previous = await tx.futureSightRun.findUnique({
      where: { ownerKey_startRequestId: { ownerKey: owner, startRequestId: requestId } },
    });
    if (previous) {
      const run = await runView(tx, { ...previous, revision: 0, status: "active", history: [] });
      return { created: false, run };
    }
    await ensureSnapshot(tx);
    await tx.futureSightRun.updateMany({
      where: { ownerKey: owner, status: "active" },
      data: { status: "abandoned", revision: { increment: 1 } },
    });
    const created = await tx.futureSightRun.create({
      data: {
        ownerKey: owner, userId: actor.kind === "user" ? actor.userId : null,
        startRequestId: requestId, versionKey: currentVersionKey, history: [], status: "active",
      },
    });
    return { created: true, run: await runView(tx, created) };
  });
}

export async function getFutureSightRun(actor: Actor, id: string) {
  const run = await ownedRun(prisma, actor, id);
  return runView(prisma, run, run.result?.summary as FutureSightResult | undefined);
}

export async function getFutureSightResult(actor: Actor, id: string) {
  const run = await ownedRun(prisma, actor, id);
  if (!run.result) throw new FutureSightError(404, "Future Sight result not found.");
  return run.result.summary as FutureSightResult;
}

export async function actOnFutureSightRun(actor: Actor, id: string, action: FutureSightAction): Promise<FutureSightRun> {
  return prisma.$transaction(async (tx) => {
    await lockOwner(tx, ownerKey(actor));
    const run = await ownedRun(tx, actor, id);
    const { requestId, ...details } = action;
    const payload = JSON.stringify(details);
    const previous = await tx.futureSightCommand.findUnique({ where: { runId_requestId: { runId: id, requestId } } });
    if (previous) {
      if (previous.payload !== payload) throw new FutureSightError(409, "Request ID already used.");
      return previous.response as FutureSightRun;
    }
    if (requestId === run.startRequestId) throw new FutureSightError(409, "Request ID already used.");
    if (run.status !== "active" || run.revision !== action.expectedRevision) {
      throw new FutureSightError(409, "This run has changed. Fetch its current state.");
    }

    const engine = await loadEngine(tx, run.versionKey);
    const history = run.history as unknown as FutureSightHistoryEntry[];
    const next = nextForHistory(engine, history);
    const step = history.length + 1;
    let cardId: string | undefined;
    if (action.kind === "answer" && next.kind === "question" && action.questionId === next.question.questionId) {
      history.push({ kind: "question", step, question: next.question, answer: action.answer });
    } else if (action.kind === "guess" && next.kind === "guess") {
      history.push({ kind: "guess", step, card: next.card, accepted: action.accepted });
      if (action.accepted) cardId = next.card.cardId;
    } else if (action.kind === "card" && next.kind === "choose_card") {
      cardId = action.cardId;
      if (!engine.cardIndex.has(cardId)) throw new FutureSightError(400, "Choose a card from the Future Sight catalog.");
    } else {
      throw new FutureSightError(409, "This action does not match the current prompt.");
    }

    let result: FutureSightResult | undefined;
    if (cardId !== undefined) {
      result = {
        runId: id, versions: versionsFromKey(run.versionKey), card: presentCard(engine, engine.cardIndex.get(cardId)!),
        completion: action.kind === "card" ? "selected_at_limit" : "guessed",
        completedAt: new Date().toISOString(), stepCount: history.length, recorded: run.userId !== null,
        ...scoreRun(engine, cardId, history),
      };
      await recordFutureSightResult(tx, result, run.userId, run.versionKey);
    }
    const updated = await tx.futureSightRun.update({
      where: { id }, data: { history, revision: { increment: 1 }, status: result ? "complete" : "active" },
    });
    const response = await runView(tx, updated, result);
    await tx.futureSightCommand.create({ data: { runId: id, requestId, payload, response } });
    return response;
  });
}
