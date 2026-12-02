import { FUTURE_SIGHT_INITIAL_GUESS_CANDIDATES, FUTURE_SIGHT_INITIAL_GUESS_THRESHOLD, FUTURE_SIGHT_MAX_STEPS } from "@gac/shared/future-sight";
import type { FutureSightCatalogEntry } from "./catalog";
import type { FutureSightCatalogQuestion } from "./catalog-questions";

/**
 * Stage 1 benchmark heuristic: measures how well the catalog + question registry separate cards.
 * It follows the product rules (soft weights, categories before effects, guess at 60% or <= 3
 * candidates) but is NOT the stage 2 engine; stage 2 owns the real weight update and tie-breaks.
 */
export type BenchmarkConfig = {
  maxSteps: number;
  guessThreshold: number;
  guessCandidates: number;
  /** Weight multiplier for a firm mismatch; never zero, so a wrong answer does not eliminate. */
  mismatchFactor: number;
  /** Effects are only considered when no categorical question splits off this much weight. */
  effectFallbackBalance: number;
  /** Performance only: cards below this fraction of the top weight stop being scored. */
  pruneRatio: number;
};

export const DEFAULT_BENCHMARK_CONFIG: BenchmarkConfig = {
  maxSteps: FUTURE_SIGHT_MAX_STEPS,
  guessThreshold: FUTURE_SIGHT_INITIAL_GUESS_THRESHOLD,
  guessCandidates: FUTURE_SIGHT_INITIAL_GUESS_CANDIDATES,
  mismatchFactor: 0.1,
  effectFallbackBalance: 0.2,
  pruneRatio: 1e-6,
};

const YES = 1;
const NO = 0;
const CONFLICT = -1;

export type TruthMatrix = { rows: Int8Array[]; effect: boolean[]; size: number };

export function buildTruthMatrix(catalog: readonly FutureSightCatalogEntry[], questions: readonly FutureSightCatalogQuestion[]): TruthMatrix {
  return {
    size: catalog.length,
    effect: questions.map((question) => question.category === "curated_effect"),
    rows: questions.map((question) => Int8Array.from(catalog, (card) => {
      const truth = question.truth(card);
      return truth === null ? CONFLICT : truth === "yes" ? YES : NO;
    })),
  };
}

/** Simulated player answer: 1 yes, 0 no, -1 don't know. */
export type BenchmarkAnswer = 1 | 0 | -1;
export type Answerer = (questionIndex: number) => BenchmarkAnswer;

export type BenchmarkRun = {
  guessed: boolean;
  steps: number;
  questions: number;
  failedGuesses: number;
  /** Base steps P = Q + 2F, or exactly maxSteps when the run hits the limit. */
  baseSteps: number;
};

type Action = { kind: "question"; index: number } | { kind: "guess"; card: number };

function nextAction(matrix: TruthMatrix, weights: Float64Array, active: number[], asked: Set<number>, config: BenchmarkConfig): Action {
  let total = 0;
  let top = active[0]!;
  for (const card of active) {
    total += weights[card]!;
    if (weights[card]! > weights[top]!) top = card;
  }
  const max = weights[top]!;
  const live = active.filter((card) => weights[card]! >= max * (1 - 1e-9));
  if (max / total >= config.guessThreshold || live.length <= config.guessCandidates) return { kind: "guess", card: top };

  let bestCategory = -1, bestCategoryBalance = 0, bestAny = -1, bestAnyBalance = 0;
  for (let q = 0; q < matrix.rows.length; q++) {
    if (asked.has(q)) continue;
    const row = matrix.rows[q]!;
    // A question that cannot tell the top candidates apart only reshuffles unlikely cards.
    if (!live.some((card) => row[card] === YES) || !live.some((card) => row[card] === NO)) continue;
    let yes = 0, no = 0;
    for (const card of active) {
      const value = row[card]!;
      if (value === YES) yes += weights[card]!;
      else if (value === NO) no += weights[card]!;
    }
    const balance = Math.min(yes, no) / total;
    if (balance > bestAnyBalance) { bestAny = q; bestAnyBalance = balance; }
    if (!matrix.effect[q] && balance > bestCategoryBalance) { bestCategory = q; bestCategoryBalance = balance; }
  }
  if (bestCategory >= 0 && bestCategoryBalance >= config.effectFallbackBalance) return { kind: "question", index: bestCategory };
  if (bestAny >= 0) return { kind: "question", index: bestAny };
  return { kind: "guess", card: top };
}

/**
 * Plays one simulated run for `target`. `cache` memoizes the next action by answer history, which
 * is valid because the heuristic is a pure function of that history.
 */
export function simulateRun(
  matrix: TruthMatrix,
  target: number,
  answer: Answerer,
  config: BenchmarkConfig = DEFAULT_BENCHMARK_CONFIG,
  cache?: Map<string, Action>,
): BenchmarkRun {
  const weights = new Float64Array(matrix.size).fill(1);
  let active = Array.from({ length: matrix.size }, (_, index) => index);
  const asked = new Set<number>();
  let key = "";
  let questions = 0, failedGuesses = 0;

  for (let step = 1; step <= config.maxSteps; step++) {
    let action = cache?.get(key);
    if (!action) {
      action = nextAction(matrix, weights, active, asked, config);
      cache?.set(key, action);
    }
    if (action.kind === "guess") {
      if (action.card === target) return { guessed: true, steps: step, questions, failedGuesses, baseSteps: questions + 2 * failedGuesses };
      failedGuesses += 1;
      weights[action.card] = 0;
      active = active.filter((card) => card !== action.card);
      key += `g${action.card};`;
      continue;
    }
    questions += 1;
    asked.add(action.index);
    const reply = answer(action.index);
    key += `${action.index}:${reply};`;
    if (reply === -1) continue;
    const row = matrix.rows[action.index]!;
    let max = 0;
    for (const card of active) {
      const value = row[card]!;
      if (value !== CONFLICT && value !== reply) weights[card]! *= config.mismatchFactor;
      if (weights[card]! > max) max = weights[card]!;
    }
    active = active.filter((card) => weights[card]! >= max * config.pruneRatio);
  }
  return { guessed: false, steps: config.maxSteps, questions, failedGuesses, baseSteps: config.maxSteps };
}

/** Deterministic PRNG (mulberry32) so error runs are reproducible. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Truthful player who flips each scorable answer with `errorRate`; conflicts get "don't know". */
export function noisyAnswerer(matrix: TruthMatrix, target: number, errorRate: number, seed: number): Answerer {
  const random = seededRandom(seed);
  return (questionIndex) => {
    const truth = matrix.rows[questionIndex]![target]!;
    if (truth === CONFLICT) return -1;
    if (errorRate > 0 && random() < errorRate) return truth === YES ? 0 : 1;
    return truth as BenchmarkAnswer;
  };
}

export type BenchmarkSummary = {
  cards: number;
  errorRate: number;
  guessed: number;
  guessedRate: number;
  steps: { median: number; p90: number; max: number };
  baseSteps: { median: number; p90: number; max: number };
};

function percentile(sorted: number[], fraction: number) {
  return sorted[Math.min(sorted.length - 1, Math.ceil(fraction * sorted.length) - 1)]!;
}

function distribution(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return { median: percentile(sorted, 0.5), p90: percentile(sorted, 0.9), max: sorted[sorted.length - 1]! };
}

export function summarizeRuns(runs: readonly BenchmarkRun[], errorRate: number): BenchmarkSummary {
  const guessed = runs.filter((run) => run.guessed).length;
  return {
    cards: runs.length,
    errorRate,
    guessed,
    guessedRate: guessed / runs.length,
    steps: distribution(runs.map((run) => run.steps)),
    baseSteps: distribution(runs.map((run) => run.baseSteps)),
  };
}
