import { createHash, randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { performance } from "node:perf_hooks";
import type { Prisma, ThreeOfAKindRun } from "@/generated/prisma/client";
import type { Actor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { getCurrentCatalog, readRunCatalog } from "./api-catalog";
import { takeThreeOfAKindGrid, type StoredGridDefinition } from "./api-pool";
import { scoringRulesForGrid } from "./api-scoring";
import { recordThreeOfAKindResult } from "./api-results";
import { presentRun, searchRunCatalog, type PublicRun, type RunCards, type StoredOutcome } from "./api-view";
import {
  abandonThreeOfAKindRun,
  applyBoardAction,
  applyFeasibilityResult,
  createThreeOfAKindRun,
  type MoveTransition,
  type ThreeOfAKindRunState,
  type ThreeOfAKindSnapshot,
} from "./game-engine";
import type { GridDifficulty, GridSize } from "./grid-generator";

const FEASIBILITY_TIMEOUT_MS = 1_000;
const FEASIBILITY_RETRY_DELAY_MS = 75;

export class ThreeOfAKindError extends Error {
  constructor(public status: 400 | 404 | 409 | 503, message: string) {
    super(message);
  }
}

type StoredSnapshot = Omit<ThreeOfAKindSnapshot, "variants">;
type StoredState = Pick<ThreeOfAKindRunState, "cells" | "score" | "errors" | "corrections" | "events" | "feasibility" | "provenDeadlocks" | "lastProof" | "deadlockCells" | "result"> & {
  outcome: StoredOutcome | null;
};

type ActionInput = { requestId: string; expectedRevision: number } & (
  { action: "place"; cell: number; variantId: string } | { action: "remove"; cell: number } | { action: "abandon" }
);
export type { ActionInput };

function ownerFor(actor: Actor) {
  return actor.kind === "user"
    ? { ownerKey: `user:${actor.userId}`, userId: actor.userId }
    : { ownerKey: `guest:${actor.guestId}`, userId: null };
}

async function hydrate(run: ThreeOfAKindRun, tx?: Prisma.TransactionClient) {
  const snapshot = run.snapshot as StoredSnapshot;
  const cards = await readRunCatalog(snapshot.catalogHash, tx);
  const { outcome, ...data } = run.state as StoredState;
  const state: ThreeOfAKindRunState = {
    ...data,
    runId: run.id,
    ownerKey: run.ownerKey,
    userId: run.userId,
    revision: run.revision,
    status: run.status as ThreeOfAKindRunState["status"],
    startedAt: run.startedAt.getTime(),
    updatedAt: run.updatedAt.getTime(),
    // Runs stored before deadlock tracking count from their next proof.
    provenDeadlocks: data.provenDeadlocks ?? 0,
    lastProof: data.lastProof ?? (data.feasibility === "UNSAT" ? "UNSAT" : "SAT"),
    deadlockCells: data.deadlockCells ?? [],
    snapshot: { ...snapshot, variants: cards },
    commands: {},
  };
  return { state, cards, outcome };
}

function storeState(state: ThreeOfAKindRunState, outcome: StoredOutcome | null): Prisma.InputJsonValue {
  const { cells, score, errors, corrections, events, feasibility, provenDeadlocks, lastProof, deadlockCells, result } = state;
  return { cells, score, errors, corrections, events, feasibility, provenDeadlocks, lastProof, deadlockCells, result, outcome } as Prisma.InputJsonValue;
}

const notFound = () => new ThreeOfAKindError(404, "Three of a Kind grid not found.");
const activeConflict = () => new ThreeOfAKindError(409, "You already have an active Three of a Kind grid.");
const revisionConflict = () => new ThreeOfAKindError(409, "This grid changed. Refresh it before making another move.");
const finished = () => new ThreeOfAKindError(409, "This Three of a Kind grid has already ended.");

/** Ends the owner's open grid as abandoned. Returns false when a concurrent move changed it, so the caller should look again. */
async function abandonActiveRun(actor: Actor, ownerKey: string) {
  const active = await prisma.threeOfAKindRun.findFirst({ where: { ownerKey, status: "ACTIVE" }, select: { id: true, revision: true } });
  if (!active) return true;
  try {
    await actOnThreeOfAKindRun(actor, active.id, { action: "abandon", requestId: randomUUID(), expectedRevision: active.revision });
    return true;
  } catch (error) {
    if (error instanceof ThreeOfAKindError && error.status === 409) return false;
    throw error;
  }
}

export async function startThreeOfAKindRun(actor: Actor, size: GridSize, difficulty: GridDifficulty) {
  const owner = ownerFor(actor);
  for (let attempt = 0; attempt < 4; attempt += 1) {
    // Grids are not restored: one left open is ended as abandoned when its owner starts another.
    if (!await abandonActiveRun(actor, owner.ownerKey)) continue;
    const grid = await takeThreeOfAKindGrid(size, difficulty, owner.ownerKey);
    if (!grid) throw new ThreeOfAKindError(503, "This configuration is still preparing. Try again shortly.");
    const { definition, domainIds, rarity } = grid.definition as StoredGridDefinition;
    const cards = await readRunCatalog(grid.catalogHash);
    const snapshot: StoredSnapshot = {
      gridId: grid.id,
      size,
      difficulty,
      difficultyRating: grid.difficultyRating,
      rows: definition.rows,
      columns: definition.columns,
      lines: definition.lines,
      domains: domainIds,
      catalogHash: grid.catalogHash,
      constraintVersion: grid.constraintVersion,
      ...scoringRulesForGrid(rarity),
      rarity,
      assistance: {
        initialCounts: difficulty !== "EXPERT",
        updatedCounts: difficulty === "EASY" || difficulty === "NORMAL",
        criticalCells: difficulty === "EASY",
        deadlockLocalization: difficulty === "EASY",
      },
    };
    const state = createThreeOfAKindRun({ ...owner, runId: randomUUID(), snapshot: { ...snapshot, variants: cards } });
    const { count } = await prisma.threeOfAKindRun.createMany({
      data: {
        ...owner, id: state.runId, gridId: grid.id, status: state.status, revision: state.revision,
        startedAt: new Date(state.startedAt), snapshot: snapshot as Prisma.InputJsonValue, state: storeState(state, null),
      },
      skipDuplicates: true,
    });
    if (count === 1) return presentRun(state, cards, null);
  }
  const active = await prisma.threeOfAKindRun.findFirst({ where: { ownerKey: owner.ownerKey, status: "ACTIVE" }, select: { id: true } });
  if (active) throw activeConflict();
  throw new ThreeOfAKindError(503, "Could not reserve a fresh grid. Try again shortly.");
}

async function ownedRun(actor: Actor, runId: string) {
  const { ownerKey } = ownerFor(actor);
  const run = await prisma.threeOfAKindRun.findFirst({ where: { ownerKey, id: runId } });
  if (!run) throw notFound();
  return hydrate(run);
}

export async function getThreeOfAKindRun(actor: Actor, runId: string) {
  const { state, cards, outcome } = await ownedRun(actor, runId);
  scheduleFeasibility(state, cards);
  return presentRun(state, cards, outcome);
}

function assertCell(state: ThreeOfAKindRunState, cell: number) {
  if (!Number.isSafeInteger(cell) || cell < 0 || cell >= state.cells.length) {
    throw new ThreeOfAKindError(400, "Choose a valid grid cell.");
  }
}

export async function searchThreeOfAKindRun(actor: Actor, runId: string, cell: number, query: string) {
  const { state, cards } = await ownedRun(actor, runId);
  assertCell(state, cell);
  if (state.status !== "ACTIVE") throw finished();
  return searchRunCatalog(state, cards, cell, query);
}

function hashAction(input: ActionInput) {
  const fields: (string | number)[] = [input.action, input.expectedRevision];
  if (input.action !== "abandon") fields.push(input.cell);
  if (input.action === "place") fields.push(input.variantId);
  return createHash("sha256").update(JSON.stringify(fields)).digest("hex");
}

export async function actOnThreeOfAKindRun(actor: Actor, runId: string, input: ActionInput): Promise<PublicRun> {
  const { ownerKey } = ownerFor(actor);
  const payloadHash = hashAction(input);
  const applied = await prisma.$transaction(async (tx) => {
    // Lock the owned row before checking its revision or the durable command record.
    const [locked] = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM three_of_a_kind_runs WHERE id = ${runId}::uuid AND owner_key = ${ownerKey} FOR UPDATE
    `;
    if (!locked) throw notFound();
    const command = await tx.threeOfAKindCommand.findUnique({ where: { runId_requestId: { runId, requestId: input.requestId } } });
    if (command) {
      if (command.payloadHash !== payloadHash) throw new ThreeOfAKindError(409, "This request id was already used for a different action.");
      return { response: command.response as PublicRun };
    }
    const run = await tx.threeOfAKindRun.findUniqueOrThrow({ where: { id: runId } });
    if (run.status !== "ACTIVE") throw finished();
    if (run.revision !== input.expectedRevision) throw revisionConflict();
    const { state, cards } = await hydrate(run, tx);
    const eventCount = state.events.length;
    const now = Math.max(Date.now(), state.updatedAt);
    let feedback: MoveTransition["feedback"] | undefined;
    if (input.action === "abandon") {
      abandonThreeOfAKindRun(state, now);
    } else {
      assertCell(state, input.cell);
      if (input.action === "place" && !Object.hasOwn(cards, input.variantId)) {
        throw new ThreeOfAKindError(400, "Choose a card from this grid’s catalog.");
      }
      const previous = state.cells[input.cell];
      const samePitch = input.action === "place" && previous && cards[previous]!.cardIdentifier === cards[input.variantId]!.cardIdentifier;
      const action = input.action === "place"
        ? { type: "submit" as const, cell: input.cell, variantId: samePitch ? previous : input.variantId }
        : { type: "remove" as const, cell: input.cell };
      feedback = applyBoardAction(state, action, now).feedback;
    }
    const completedAt = state.result ? new Date(now) : null;
    const outcome = completedAt ? await recordThreeOfAKindResult(tx, state, completedAt) : null;
    if (state.revision !== run.revision) {
      const { count } = await tx.threeOfAKindRun.updateMany({
        where: { id: runId, ownerKey, status: "ACTIVE", revision: run.revision },
        data: { status: state.status, revision: state.revision, completedAt, state: storeState(state, outcome) },
      });
      if (count !== 1) throw revisionConflict();
    }
    const event = state.events[eventCount];
    if (event) await tx.threeOfAKindEvent.create({ data: {
      runId, sequence: event.sequence, eventType: event.type, payload: event as Prisma.InputJsonValue,
      elapsedMs: BigInt(event.elapsedMs),
    } });
    const response = presentRun(state, cards, outcome, feedback);
    // Only mutations advance a revision, so durable replay rows remain bounded by game actions.
    if (state.revision !== run.revision) {
      await tx.threeOfAKindCommand.create({ data: {
        runId, requestId: input.requestId, payloadHash,
        // JSON field serialization removes optional undefined keys to match the first HTTP response.
        response: JSON.parse(JSON.stringify(response)) as Prisma.InputJsonValue,
      } });
    }
    return { response, state, cards };
  });
  if (applied.state && applied.cards) scheduleFeasibility(applied.state, applied.cards);
  return applied.response;
}

const checks = new Map<string, { revision: number; abort: AbortController }>();

function scheduleFeasibility(state: ThreeOfAKindRunState, cards: RunCards) {
  const previous = checks.get(state.runId);
  if (state.status !== "ACTIVE") {
    previous?.abort.abort();
    return;
  }
  if (state.feasibility !== "PENDING") return;
  if (previous && previous.revision >= state.revision) return;
  previous?.abort.abort();
  const check = { revision: state.revision, abort: new AbortController() };
  checks.set(state.runId, check);
  void verifyFeasibility(state, cards, check.abort.signal).catch((error: unknown) => {
    console.error("[gac-api] Three of a Kind completion check failed.", error);
  }).finally(() => {
    if (checks.get(state.runId) === check) checks.delete(state.runId);
  });
}

async function verifyFeasibility(state: ThreeOfAKindRunState, cards: RunCards, signal: AbortSignal) {
  const { pool, hash } = getCurrentCatalog();
  const { snapshot, runId, ownerKey } = state;
  const domainIds = snapshot.domains.map((domain, cell) => state.cells[cell] ? [state.cells[cell]!] : domain);
  const variantSnapshots = snapshot.catalogHash === hash ? undefined
    : [...new Set(domainIds.flat())].map((id) => cards[id]!);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { revision, result } = await pool.solveByIds({ size: snapshot.size, lines: snapshot.lines, domainIds }, {
      revision: state.revision,
      catalogHash: snapshot.catalogHash,
      variantSnapshots,
      timeoutMs: FEASIBILITY_TIMEOUT_MS,
      signal,
    });
    if (signal.aborted || typeof revision !== "number") return;
    // A pool closed for shutdown proves nothing; leave the run PENDING so the next read reschedules the check.
    if (result.status === "UNKNOWN" && result.reason === "closed") return;
    if (attempt === 0 && result.status === "UNKNOWN" &&
        (result.reason === "budget" || result.reason === "queue-full" || result.reason === "worker-failed")) {
      await delay(FEASIBILITY_RETRY_DELAY_MS, undefined, { ref: false });
      if (signal.aborted) return;
      continue;
    }
    let deadlockCells: number[] = [];
    if (result.status === "UNSAT" && snapshot.assistance.deadlockLocalization) {
      const localizationDeadline = performance.now() + 500;
      for (const [cell, placed] of state.cells.entries()) {
        if (signal.aborted || state.revision !== revision) return;
        if (!placed) continue;
        if (performance.now() >= localizationDeadline) break;
        const relaxedDomains = domainIds.map((domain, index) => index === cell ? snapshot.domains[index]! : domain);
        const localizationSnapshots = snapshot.catalogHash === hash ? undefined
          : [...new Set(relaxedDomains.flat())].map((id) => cards[id]!);
        const { result: relaxed } = await pool.solveByIds(
          { size: snapshot.size, lines: snapshot.lines, domainIds: relaxedDomains },
          {
            revision,
            catalogHash: snapshot.catalogHash,
            variantSnapshots: localizationSnapshots,
            timeoutMs: Math.max(1, Math.floor(Math.min(80, localizationDeadline - performance.now()))),
            signal,
          },
        );
        if (signal.aborted || state.revision !== revision) return;
        if (relaxed.status === "SAT") deadlockCells.push(cell);
      }
    }
    if (!applyFeasibilityResult(state, revision, result.status, deadlockCells)) return;
    await prisma.threeOfAKindRun.updateMany({
      where: { id: runId, ownerKey, status: "ACTIVE", revision, state: { path: ["feasibility"], equals: "PENDING" } },
      data: { state: storeState(state, null) },
    });
    return;
  }
}
