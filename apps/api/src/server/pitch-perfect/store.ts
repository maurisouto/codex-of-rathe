import {
  PITCH_PERFECT_CONTRACT_VERSION, PITCH_PERFECT_MAX_RUN_ACTIONS,
  type PitchPerfectPublicCard, type PitchPerfectPuzzleListResponse, type PitchPerfectResult, type PitchPerfectRun,
  type PitchPerfectRunAction,
} from "@gac/shared/pitch-perfect";
import type { Actor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import type { PitchPerfectRun as StoredRun, Prisma } from "@/generated/prisma/client";
import { getPitchPerfectPuzzle, getPitchPerfectPuzzles, PITCH_PERFECT_CONTENT_VERSION } from "./content";
import type { PitchPerfectPuzzle, PitchPerfectState } from "./engine/types";
import { canonicalAction, publicCard, publicLegalActions, puzzleBrief, toPublicView } from "./presentation";
import {
  applySessionAction, PitchPerfectIllegalActionError, scoreSession, startSession, type PitchPerfectSession,
} from "./session";
import { recordPitchPerfectResult } from "./stats";

export type PitchPerfectMutation = { requestId: string; expectedRevision: number; action: PitchPerfectRunAction };

export class PitchPerfectError extends Error {
  constructor(public status: 400 | 404 | 409, message: string) { super(message); }
}

function ownerKey(actor: Actor) {
  return actor.kind === "user" ? `user:${actor.userId}` : `guest:${actor.guestId}`;
}

async function lockOwner(tx: Prisma.TransactionClient, owner: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(682514, hashtext(${owner}))`;
}

async function ownedRun(db: Prisma.TransactionClient, actor: Actor, id: string) {
  const run = await db.pitchPerfectRun.findUnique({ where: { id, ownerKey: ownerKey(actor) }, include: { result: true } });
  if (!run) throw new PitchPerfectError(404, "Pitch Perfect run not found.");
  return run;
}

const stored = (run: StoredRun) => ({
  puzzle: run.puzzle as unknown as PitchPerfectPuzzle,
  session: { state: run.state as unknown as PitchPerfectState, lookedAt: run.lookedAt as string[] } satisfies PitchPerfectSession,
});

/** The only run shape a response carries: redacted state, no maximum, no reference traces. */
function runView(run: StoredRun, result?: PitchPerfectResult): PitchPerfectRun {
  const { puzzle, session } = stored(run);
  const base = {
    runId: run.id, revision: run.revision, contractVersion: PITCH_PERFECT_CONTRACT_VERSION,
    createdAt: run.createdAt.toISOString(), puzzle: puzzleBrief(puzzle), ...toPublicView(puzzle, session.state, session.lookedAt),
    actionCount: run.actionCount, maxActions: PITCH_PERFECT_MAX_RUN_ACTIONS,
  };
  if (result) return { ...base, status: "complete", result };
  if (run.status === "abandoned") return { ...base, status: "abandoned" };
  return { ...base, status: "active", legalActions: publicLegalActions(session.state, session.lookedAt) };
}

/**
 * Starts a run for a puzzle, or resumes the owner's active run on it unless `restart` is set.
 * Every start, resumed or created, is logged by request ID: an exact retry replays the stored
 * response, and the same ID with another puzzle or `restart` flag is rejected.
 */
export async function startPitchPerfectRun(actor: Actor, requestId: string, puzzleId: string, restart: boolean) {
  return prisma.$transaction(async (tx) => {
    const owner = ownerKey(actor);
    await lockOwner(tx, owner);
    const payload = JSON.stringify([puzzleId, restart]);
    const previous = await tx.pitchPerfectStartRequest.findUnique({
      where: { ownerKey_requestId: { ownerKey: owner, requestId } },
    });
    if (previous) {
      if (previous.payload !== payload) throw new PitchPerfectError(409, "Request ID already used.");
      return { created: false, run: previous.response as PitchPerfectRun };
    }
    const record = async (run: PitchPerfectRun, created: boolean) => {
      await tx.pitchPerfectStartRequest.create({
        data: { ownerKey: owner, requestId, payload, runId: run.runId, created, response: run as unknown as Prisma.InputJsonValue },
      });
      return { created, run };
    };
    const entry = getPitchPerfectPuzzle(puzzleId);
    if (!entry) throw new PitchPerfectError(404, "Pitch Perfect puzzle not found.");
    const active = await tx.pitchPerfectRun.findFirst({ where: { ownerKey: owner, puzzleId, status: "active" } });
    if (active && !restart) return record(runView(active), false);
    if (active) {
      await tx.pitchPerfectRun.update({ where: { id: active.id }, data: { status: "abandoned", revision: { increment: 1 } } });
    }
    const userId = actor.kind === "user" ? actor.userId : null;
    const session = startSession(entry.puzzle);
    const created = await tx.pitchPerfectRun.create({
      data: {
        ownerKey: owner, userId, startRequestId: requestId, puzzleId, puzzleKey: entry.puzzleKey,
        schemaVersion: entry.puzzle.versions.schema, rulesProfile: entry.puzzle.versions.rules, maximum: entry.maximum,
        puzzle: entry.puzzle as unknown as Prisma.InputJsonValue, state: session.state as unknown as Prisma.InputJsonValue,
        lookedAt: session.lookedAt, status: "active",
      },
    });
    if (userId) {
      await tx.pitchPerfectStat.upsert({
        where: { userId_puzzleKey: { userId, puzzleKey: entry.puzzleKey } },
        create: { userId, puzzleKey: entry.puzzleKey, attempts: 1, completions: 0, perfects: 0 },
        update: { attempts: { increment: 1 } },
      });
    }
    return record(runView(created), true);
  });
}

/**
 * The active catalog. An authenticated player also gets their standing on each puzzle's active
 * revision and any unfinished run; guests and anonymous requests get `progress: null`.
 */
export async function listPitchPerfectPuzzles(actor: Actor | null): Promise<PitchPerfectPuzzleListResponse> {
  const entries = getPitchPerfectPuzzles();
  const userId = actor?.kind === "user" ? actor.userId : null;
  const [stats, active] = userId ? await Promise.all([
    prisma.pitchPerfectStat.findMany({ where: { userId, puzzleKey: { in: entries.map((entry) => entry.puzzleKey) } } }),
    prisma.pitchPerfectRun.findMany({ where: { ownerKey: ownerKey(actor!), status: "active" }, select: { id: true, puzzleId: true } }),
  ]) : [[], []];
  const statByKey = new Map(stats.map((stat) => [stat.puzzleKey, stat]));
  const activeByPuzzle = new Map(active.map((run) => [run.puzzleId, run.id]));
  const heroes: Record<string, PitchPerfectPublicCard> = {};
  const puzzles = entries.map((entry) => {
    heroes[entry.puzzle.hero] ??= publicCard(entry.puzzle.hero);
    const stat = statByKey.get(entry.puzzleKey);
    return {
      ...puzzleBrief(entry.puzzle),
      progress: userId ? {
        activeRunId: activeByPuzzle.get(entry.id) ?? null, attempts: stat?.attempts ?? 0,
        completed: (stat?.completions ?? 0) > 0, perfect: (stat?.perfects ?? 0) > 0,
      } : null,
    };
  });
  return { contentVersion: PITCH_PERFECT_CONTENT_VERSION, heroes, puzzles };
}

export async function getPitchPerfectRun(actor: Actor, id: string) {
  const run = await ownedRun(prisma, actor, id);
  return runView(run, run.result?.summary as PitchPerfectResult | undefined);
}

export async function getPitchPerfectResult(actor: Actor, id: string) {
  const run = await ownedRun(prisma, actor, id);
  if (!run.result) throw new PitchPerfectError(404, "Pitch Perfect result not found.");
  return run.result.summary as PitchPerfectResult;
}

/**
 * Applies one explicit action. Retries with the same request ID replay the stored response;
 * a stale revision, an illegal action or the action limit is rejected before any write.
 */
export async function actOnPitchPerfectRun(actor: Actor, id: string, mutation: PitchPerfectMutation): Promise<PitchPerfectRun> {
  return prisma.$transaction(async (tx) => {
    await lockOwner(tx, ownerKey(actor));
    const run = await ownedRun(tx, actor, id);
    const { requestId, expectedRevision, action } = mutation;
    const payload = JSON.stringify([expectedRevision, canonicalAction(action)]);
    const previous = await tx.pitchPerfectCommand.findUnique({ where: { runId_requestId: { runId: id, requestId } } });
    if (previous) {
      if (previous.payload !== payload) throw new PitchPerfectError(409, "Request ID already used.");
      return previous.response as PitchPerfectRun;
    }
    if (requestId === run.startRequestId || await tx.pitchPerfectStartRequest.findUnique({
      where: { ownerKey_requestId: { ownerKey: run.ownerKey, requestId } }, select: { requestId: true },
    })) throw new PitchPerfectError(409, "Request ID already used.");
    if (run.status !== "active" || run.revision !== expectedRevision) {
      throw new PitchPerfectError(409, "This run has changed. Fetch its current state.");
    }
    if (run.actionCount >= PITCH_PERFECT_MAX_RUN_ACTIONS) throw new PitchPerfectError(409, "This run has reached its action limit.");

    const { puzzle, session } = stored(run);
    let next: PitchPerfectSession;
    try {
      next = applySessionAction(puzzle, session, action);
    } catch (error) {
      if (error instanceof PitchPerfectIllegalActionError) throw new PitchPerfectError(409, error.message);
      throw error;
    }
    let result: PitchPerfectResult | undefined;
    if (next.state.terminal) {
      // The maximum pinned at creation, never anything the client sent.
      result = {
        runId: id, puzzleId: run.puzzleId, puzzleKey: run.puzzleKey, objective: puzzle.objective,
        ...scoreSession(puzzle, next.state, run.maximum), maximum: run.maximum,
        actionCount: next.state.history.length, completedAt: new Date().toISOString(), recorded: run.userId !== null,
      };
      await recordPitchPerfectResult(tx, result, run.userId);
    }
    const updated = await tx.pitchPerfectRun.update({
      where: { id },
      data: {
        state: next.state as unknown as Prisma.InputJsonValue, lookedAt: next.lookedAt,
        revision: { increment: 1 }, actionCount: { increment: 1 }, status: result ? "complete" : "active",
      },
    });
    const response = runView(updated, result);
    await tx.pitchPerfectCommand.create({
      data: { runId: id, requestId, payload, response: response as unknown as Prisma.InputJsonValue },
    });
    return response;
  });
}
