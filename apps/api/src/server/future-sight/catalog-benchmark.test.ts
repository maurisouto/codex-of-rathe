import { describe, expect, it } from "vitest";
import { buildFutureSightCatalog } from "./catalog";
import { buildFutureSightQuestions } from "./catalog-questions";
import { buildTruthMatrix, noisyAnswerer, simulateRun, summarizeRuns, type TruthMatrix } from "./catalog-benchmark";

const catalog = buildFutureSightCatalog();
const matrix = buildTruthMatrix(catalog, buildFutureSightQuestions(catalog));
const indexOf = (cardId: string) => catalog.findIndex((card) => card.cardId === cardId);

/** Four cards; cards 2 and 3 share every answer, so only guessing can separate them. */
const tiny: TruthMatrix = {
  size: 4,
  effect: [false, false, true],
  rows: [Int8Array.from([1, 1, 0, 0]), Int8Array.from([1, 0, 1, 1]), Int8Array.from([0, 1, -1, -1])],
};
const config = { maxSteps: 30, guessThreshold: 0.6, guessCandidates: 1, mismatchFactor: 0.1, effectFallbackBalance: 0.2, pruneRatio: 1e-6 };

describe("Future Sight catalog benchmark heuristic", () => {
  it("is deterministic for the same answers", () => {
    const target = indexOf("snatch-red");
    const first = simulateRun(matrix, target, noisyAnswerer(matrix, target, 0.05, 42));
    const second = simulateRun(matrix, target, noisyAnswerer(matrix, target, 0.05, 42));
    expect(second).toEqual(first);
  });

  it("guesses real cards within the step limit with truthful answers", () => {
    for (const cardId of ["snatch-red", "dorinthea-ironsong", "runechant", "aether-flare-blue"]) {
      const target = indexOf(cardId);
      expect(simulateRun(matrix, target, noisyAnswerer(matrix, target, 0, 1)).guessed, cardId).toBe(true);
    }
  });

  it("separates identical cards by rejected guesses, counting each failure twice in P", () => {
    const run = simulateRun(tiny, 3, noisyAnswerer(tiny, 3, 0, 1), config);
    expect(run).toMatchObject({ guessed: true, failedGuesses: 1 });
    expect(run.baseSteps).toBe(run.questions + 2);
  });

  it("does not eliminate a card after one wrong answer", () => {
    const lie = (question: number) => (question === 0 ? 0 : tiny.rows[question]![0]!) as 0 | 1;
    expect(simulateRun(tiny, 0, lie, config).guessed).toBe(true);
  });

  it("caps P at the step limit when the card is never guessed", () => {
    const run = simulateRun(tiny, 0, () => -1, { ...config, maxSteps: 2 });
    expect(run).toMatchObject({ guessed: false, steps: 2, baseSteps: 2 });
  });

  it("summarizes medians and percentiles", () => {
    const runs = [1, 2, 3, 4, 30].map((steps) => ({ guessed: steps < 30, steps, questions: steps, failedGuesses: 0, baseSteps: steps }));
    expect(summarizeRuns(runs, 0)).toMatchObject({ guessed: 4, guessedRate: 0.8, steps: { median: 3, p90: 30, max: 30 } });
  });
});
