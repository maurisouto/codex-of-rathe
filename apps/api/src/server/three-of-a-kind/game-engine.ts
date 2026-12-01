import {
  hasUniqueBoardNames,
  type CardVariant,
} from "./constraint-model";
import {
  evaluateLineConstraint,
  presentLineConstraint,
  type LineConstraint,
  type LocalFeasibility,
} from "./collective-constraints";
import {
  evaluateIndividualCondition,
  matchesIndividualCondition,
  type ConditionFailure,
  type IndividualCondition,
} from "./individual-conditions";
import type { GridDifficulty, GridSize } from "./grid-generator";

export type GameOutcome = "WON" | "LOST" | "ABANDONED";
export type RunStatus = "ACTIVE" | GameOutcome;
export type FeasibilityStatus = "SAT" | "UNSAT" | "UNKNOWN" | "PENDING";
export type ScoreEventType = "ERROR" | "CORRECTION";

export type ThreeOfAKindSnapshot = {
  gridId: string;
  size: GridSize;
  difficulty: GridDifficulty;
  difficultyRating: number;
  rows: IndividualCondition[];
  columns: IndividualCondition[];
  lines: LineConstraint[];
  /** Stable identity and exact attributes for every variant eligible in at least one cell. */
  variants: Record<string, CardVariant>;
  /** Per-cell eligible variant ids, captured at game start. Never sent to the browser. */
  domains: string[][];
  catalogHash: string;
  constraintVersion: number;
  scoringVersion: number;
  maximumScore: number;
  errorPenalty: number;
  correctionPenalty: number;
  rarity: Array<"common" | "uncommon" | "rare">;
  assistance: { initialCounts: boolean; updatedCounts: boolean; criticalCells: boolean; deadlockLocalization: boolean };
};

export type ScoreEvent = {
  sequence: number;
  type: ScoreEventType;
  cell: number;
  submittedVariantId: string;
  previousVariantId: string | null;
  nominalPenalty: number;
  actualDeduction: number;
  remainingScore: number;
  elapsedMs: number;
  failures: ConditionFailure[];
  reason?: "name-already-used" | "variant-not-eligible";
};

export type ThreeOfAKindResult = {
  outcome: GameOutcome;
  cells: Array<string | null>;
  score: number;
  maximumScore: number;
  elapsedMs: number;
  completedCells: number;
  errors: number;
  corrections: number;
  /** Global deadlocks the solver proved during the run, counted once per episode. */
  provenDeadlocks: number;
  perfectGrid: boolean;
  events: ScoreEvent[];
  lineStates: ReturnType<typeof presentLineConstraint>[];
};

export type ThreeOfAKindRunState = {
  runId: string;
  ownerKey: string;
  userId: string | null;
  revision: number;
  status: RunStatus;
  startedAt: number;
  updatedAt: number;
  snapshot: ThreeOfAKindSnapshot;
  cells: Array<string | null>;
  score: number;
  errors: number;
  corrections: number;
  events: ScoreEvent[];
  feasibility: FeasibilityStatus;
  provenDeadlocks: number;
  /** Last definitive solver result; a new deadlock episode starts only after a SAT proof. */
  lastProof: "SAT" | "UNSAT";
  /** Easy-mode correction candidates that restore a completion when individually relaxed. */
  deadlockCells: number[];
  result: ThreeOfAKindResult | null;
  /** Bounded command cache used by the persistence layer for idempotent retries. */
  commands: Record<string, { payloadHash: string; response: unknown }>;
};

export type BoardAction =
  | { type: "submit"; cell: number; variantId: string }
  | { type: "remove"; cell: number };

export type MoveTransition = {
  state: ThreeOfAKindRunState;
  changed: boolean;
  accepted: boolean;
  solverRequired: boolean;
  feedback: {
    kind: "accepted" | "invalid" | "removed" | "no-op" | "terminal";
    cell: number;
    failures: ConditionFailure[];
    reason?: string;
    scoreBefore: number;
    scoreAfter: number;
    nominalPenalty: number;
    actualDeduction: number;
  };
};

export const MAX_COMMAND_CACHE = 256;

function countFilled(cells: readonly (string | null)[]): number {
  return cells.reduce((count, id) => count + Number(id !== null), 0);
}

function elapsed(now: number, startedAt: number): number {
  return Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(now - startedAt)));
}

export function createThreeOfAKindRun(input: {
  runId: string;
  ownerKey: string;
  userId: string | null;
  snapshot: ThreeOfAKindSnapshot;
  now?: number;
}): ThreeOfAKindRunState {
  const now = input.now ?? Date.now();
  const { snapshot } = input;
  if (!snapshot.gridId || !Number.isSafeInteger(snapshot.difficultyRating) || snapshot.difficultyRating < 0 ||
      !Number.isSafeInteger(snapshot.maximumScore) || snapshot.maximumScore <= 0 ||
      !Number.isSafeInteger(snapshot.errorPenalty) || !Number.isSafeInteger(snapshot.correctionPenalty) ||
      snapshot.errorPenalty <= snapshot.correctionPenalty || snapshot.correctionPenalty < 0 ||
      snapshot.domains.length !== snapshot.size ** 2 || snapshot.rows.length !== snapshot.size ||
      snapshot.columns.length !== snapshot.size) {
    throw new Error("Invalid Three of a Kind game snapshot.");
  }
  return {
    runId: input.runId,
    ownerKey: input.ownerKey,
    userId: input.userId,
    revision: 0,
    status: "ACTIVE",
    startedAt: now,
    updatedAt: now,
    snapshot,
    cells: Array(snapshot.size ** 2).fill(null),
    score: snapshot.maximumScore,
    errors: 0,
    corrections: 0,
    events: [],
    feasibility: "SAT",
    provenDeadlocks: 0,
    lastProof: "SAT",
    deadlockCells: [],
    result: null,
    commands: {},
  };
}

function conditionFailures(state: ThreeOfAKindRunState, cell: number, card: CardVariant): ConditionFailure[] {
  const size = state.snapshot.size;
  const row = Math.floor(cell / size);
  const column = cell % size;
  return [
    // The side lets feedback mark each condition satisfied or not.
    ...evaluateIndividualCondition(state.snapshot.rows[row]!, card).failures.map((failure) => ({ ...failure, condition: "row" as const })),
    ...evaluateIndividualCondition(state.snapshot.columns[column]!, card).failures.map((failure) => ({ ...failure, condition: "column" as const })),
  ];
}

function lineStates(state: ThreeOfAKindRunState, local?: readonly LocalFeasibility[]) {
  const board = state.cells.map((id) => id === null ? null : state.snapshot.variants[id] ?? null);
  return state.snapshot.lines.map((line, index) => presentLineConstraint(line, board, local?.[index]));
}

function terminalResult(state: ThreeOfAKindRunState, outcome: GameOutcome, now: number): ThreeOfAKindResult {
  return {
    outcome,
    cells: [...state.cells],
    score: state.score,
    maximumScore: state.snapshot.maximumScore,
    elapsedMs: elapsed(now, state.startedAt),
    completedCells: countFilled(state.cells),
    errors: state.errors,
    corrections: state.corrections,
    provenDeadlocks: state.provenDeadlocks,
    perfectGrid: outcome === "WON" && state.errors === 0 && state.corrections === 0,
    events: state.events.map((event) => ({ ...event, failures: event.failures.map((failure) => ({ ...failure })) })),
    lineStates: lineStates(state),
  };
}

function makeTerminal(state: ThreeOfAKindRunState, outcome: GameOutcome, now: number): void {
  state.status = outcome;
  state.feasibility = outcome === "WON" ? "SAT" : state.feasibility;
  state.result = terminalResult(state, outcome, now);
  state.updatedAt = now;
}

function completeBoardIsValid(state: ThreeOfAKindRunState): boolean {
  if (state.cells.some((id) => id === null)) return false;
  const board = state.cells.map((id) => state.snapshot.variants[id!] ?? null);
  if (board.some((card) => card === null)) return false;
  const cards = board as CardVariant[];
  if (!hasUniqueBoardNames(cards)) return false;
  if (!state.snapshot.rows.every((condition, row) => cards.slice(row * state.snapshot.size, (row + 1) * state.snapshot.size)
    .every((card) => matchesIndividualCondition(condition, card)))) return false;
  if (!state.snapshot.columns.every((condition, column) => cards.filter((_, cell) => cell % state.snapshot.size === column)
    .every((card) => matchesIndividualCondition(condition, card)))) return false;
  return state.snapshot.lines.every((line) => evaluateLineConstraint(line, cards));
}

function chargePenalty(
  state: ThreeOfAKindRunState,
  event: Omit<ScoreEvent, "sequence" | "actualDeduction" | "remainingScore">,
): { nominalPenalty: number; actualDeduction: number } {
  const nominalPenalty = event.nominalPenalty;
  const actualDeduction = Math.min(state.score, nominalPenalty);
  state.score = Math.max(0, state.score - actualDeduction);
  const record: ScoreEvent = {
    ...event,
    sequence: state.events.length,
    actualDeduction,
    remainingScore: state.score,
  };
  state.events.push(record);
  if (record.type === "ERROR") state.errors += 1;
  else state.corrections += 1;
  return { nominalPenalty, actualDeduction };
}

/** Apply one authoritative move. Solver feasibility is requested after the returned board mutation. */
export function applyBoardAction(state: ThreeOfAKindRunState, action: BoardAction, now = Date.now()): MoveTransition {
  if (state.status !== "ACTIVE") throw new Error("This Three of a Kind grid has already ended.");
  if (!Number.isSafeInteger(action.cell) || action.cell < 0 || action.cell >= state.cells.length) {
    throw new Error("Choose a valid grid cell.");
  }

  const scoreBefore = state.score;
  const previousVariantId = state.cells[action.cell];
  if (action.type === "remove") {
    if (!previousVariantId) return {
      state, changed: false, accepted: true, solverRequired: false,
      feedback: { kind: "no-op", cell: action.cell, failures: [], scoreBefore, scoreAfter: state.score, nominalPenalty: 0, actualDeduction: 0 },
    };
    state.cells[action.cell] = null;
    const cost = chargePenalty(state, {
      type: "CORRECTION", cell: action.cell, submittedVariantId: previousVariantId,
      previousVariantId, nominalPenalty: state.snapshot.correctionPenalty,
      elapsedMs: elapsed(now, state.startedAt), failures: [],
    });
    state.revision += 1;
    state.feasibility = "PENDING";
    state.deadlockCells = [];
    state.result = null;
    state.updatedAt = now;
    if (state.score === 0) makeTerminal(state, "LOST", now);
    else if (completeBoardIsValid(state)) makeTerminal(state, "WON", now);
    return {
      state, changed: true, accepted: true, solverRequired: state.status === "ACTIVE",
      feedback: { kind: state.status === "ACTIVE" ? "removed" : "terminal", cell: action.cell, failures: [], scoreBefore, scoreAfter: state.score, ...cost },
    };
  }

  const variant = state.snapshot.variants[action.variantId];
  const failures = variant ? conditionFailures(state, action.cell, variant) : [];
  const domain = state.snapshot.domains[action.cell];
  const allowed = Boolean(variant && domain?.includes(variant.id));
  const usedElsewhere = Boolean(variant && state.cells.some((id, cell) => cell !== action.cell && id !== null &&
    state.snapshot.variants[id]?.nameKey === variant.nameKey));
  if (variant && previousVariantId === variant.id) return {
    state, changed: false, accepted: true, solverRequired: false,
    feedback: { kind: "no-op", cell: action.cell, failures: [], scoreBefore, scoreAfter: state.score, nominalPenalty: 0, actualDeduction: 0 },
  };

  if (!allowed || usedElsewhere || failures.length > 0) {
    const reason = !allowed ? "variant-not-eligible" : usedElsewhere ? "name-already-used" : undefined;
    const cost = chargePenalty(state, {
      type: "ERROR", cell: action.cell, submittedVariantId: action.variantId,
      previousVariantId, nominalPenalty: state.snapshot.errorPenalty,
      elapsedMs: elapsed(now, state.startedAt), failures, reason,
    });
    state.revision += 1;
    state.updatedAt = now;
    if (state.score === 0) makeTerminal(state, "LOST", now);
    return {
      state, changed: true, accepted: false, solverRequired: false,
      feedback: { kind: state.status === "ACTIVE" ? "invalid" : "terminal", cell: action.cell, failures, reason, scoreBefore, scoreAfter: state.score, ...cost },
    };
  }

  const correcting = previousVariantId !== null;
  state.cells[action.cell] = variant.id;
  let cost = { nominalPenalty: 0, actualDeduction: 0 };
  if (correcting) cost = chargePenalty(state, {
    type: "CORRECTION", cell: action.cell, submittedVariantId: variant.id,
    previousVariantId, nominalPenalty: state.snapshot.correctionPenalty,
    elapsedMs: elapsed(now, state.startedAt), failures: [],
  });
  state.revision += 1;
  state.feasibility = "PENDING";
  state.deadlockCells = [];
  state.result = null;
  state.updatedAt = now;
  if (state.score === 0) makeTerminal(state, "LOST", now);
  else if (completeBoardIsValid(state)) makeTerminal(state, "WON", now);
  return {
    state, changed: true, accepted: true, solverRequired: state.status === "ACTIVE",
    feedback: { kind: state.status === "ACTIVE" ? "accepted" : "terminal", cell: action.cell, failures: [], scoreBefore, scoreAfter: state.score, ...cost },
  };
}

/** Apply only a solver result whose caller has already matched the run revision. */
export function applyFeasibilityResult(
  state: ThreeOfAKindRunState,
  revision: number,
  result: "SAT" | "UNSAT" | "UNKNOWN",
  deadlockCells: readonly number[] = [],
  now = Date.now(),
): boolean {
  if (state.status !== "ACTIVE" || state.revision !== revision || state.feasibility !== "PENDING") return false;
  state.feasibility = result;
  if (result === "UNSAT" && state.lastProof === "SAT") state.provenDeadlocks += 1;
  if (result !== "UNKNOWN") state.lastProof = result;
  state.deadlockCells = result === "UNSAT" ? [...deadlockCells] : [];
  state.updatedAt = now;
  return true;
}

export function abandonThreeOfAKindRun(state: ThreeOfAKindRunState, now = Date.now()): ThreeOfAKindRunState {
  if (state.status !== "ACTIVE") return state;
  makeTerminal(state, "ABANDONED", now);
  state.revision += 1;
  return state;
}
