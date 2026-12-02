import type { FutureSightAnswer } from "@gac/shared/future-sight";
import { trueAnswer, type FutureSightEngine, type FutureSightPlayedRun } from "./engine";

/** Deterministic PRNG (mulberry32) so simulated players are reproducible. */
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

const FLIP: Partial<Record<FutureSightAnswer, FutureSightAnswer>> = { yes: "no", no: "yes" };

/** Truthful player who flips each answerable question with `errorRate` (firm answers only). */
export function noisyPlayer(engine: FutureSightEngine, target: number, errorRate: number, seed: number) {
  const random = seededRandom(seed);
  return (questionIndex: number): FutureSightAnswer => {
    const truth = trueAnswer(engine, target, questionIndex);
    const flipped = FLIP[truth];
    return flipped && errorRate > 0 && random() < errorRate ? flipped : truth;
  };
}

export type BenchmarkSummary = {
  cards: number;
  errorRate: number;
  guessed: number;
  guessedRate: number;
  steps: { median: number; p90: number; max: number };
};

function percentile(sorted: number[], fraction: number) {
  return sorted[Math.min(sorted.length - 1, Math.ceil(fraction * sorted.length) - 1)]!;
}

export function distribution(values: readonly number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return { median: percentile(sorted, 0.5), p90: percentile(sorted, 0.9), max: sorted[sorted.length - 1]! };
}

/** Unguessed runs count as the full step limit they consumed. */
export function summarizeRuns(runs: readonly FutureSightPlayedRun[], errorRate: number): BenchmarkSummary {
  const guessed = runs.filter((run) => run.guessed).length;
  return { cards: runs.length, errorRate, guessed, guessedRate: guessed / runs.length, steps: distribution(runs.map((run) => run.steps)) };
}
