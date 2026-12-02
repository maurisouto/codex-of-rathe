import { describe, expect, it } from "vitest";
import lockfile from "../../../../package-lock.json";
import {
  FUTURE_SIGHT_ANSWERS, FUTURE_SIGHT_CARD_DATA_VERSION, FUTURE_SIGHT_SCORE_COEFFICIENTS,
  FUTURE_SIGHT_SCORE_ROUNDING,
} from "./contract";
import type { FutureSightRun } from "./contract";
import { futureSightFixtures as fixtures } from "./fixtures";

describe("Future Sight contract fixtures", () => {
  it("pins card-data versions to the installed dependency lock", () => {
    expect(FUTURE_SIGHT_CARD_DATA_VERSION).toBe(lockfile.packages["node_modules/@flesh-and-blood/cards"].version);
  });

  it("keeps JSON states and completed transcript steps consistent", () => {
    const runs: FutureSightRun[] = [fixtures.question, fixtures.guess, fixtures.selection, fixtures.complete, fixtures.abandoned];
    for (const run of runs) {
      expect(JSON.parse(JSON.stringify(run))).toEqual(run);
      expect(run.history.map(({ step }) => step)).toEqual(Array.from({ length: run.stepCount }, (_, i) => i + 1));
      expect(run.stepCount).toBeLessThanOrEqual(run.maxSteps);
      if (run.status === "active" && run.next.kind === "choose_card") expect(run.stepCount).toBe(run.maxSteps);
    }
    const guesses = fixtures.complete.history.filter(entry => entry.kind === "guess" && !entry.accepted);
    expect(guesses).toEqual(fixtures.complete.result.failedGuesses);
    expect(fixtures.complete.result.answers.map(({ step }) => step)).toEqual([1, 2, 4, 5]);
  });

  it("preserves half-point deductions and floors only the final non-negative score", () => {
    const score = fixtures.complete.result.score;
    const c = FUTURE_SIGHT_SCORE_COEFFICIENTS;
    expect(c).toMatchObject({ firmError: -3, dontKnow: -1, probablyCorrect: -0.5, probablyIncorrect: -1.5, failedGuess: 2 });
    expect(score.baseSteps).toBe(score.replayQuestions + c.failedGuess * score.replayFailedGuesses);
    expect(score.totalPenalty).toBe(-c.firmError * score.firmErrors - c.dontKnow * score.dontKnow - c.probablyCorrect * score.probablyCorrect - c.probablyIncorrect * score.probablyIncorrect);
    expect(score.totalPenalty).toBe(fixtures.complete.result.answers.reduce((sum, row) => sum + row.penalty, 0));
    expect(score.exactScore).toBe(Math.max(c.minimum, score.baseSteps - score.totalPenalty));
    expect(FUTURE_SIGHT_SCORE_ROUNDING).toBe("floor");
    expect(score.score).toBe(Math.floor(score.exactScore));
    expect(score.score).toBe(5);
    expect(fixtures.complete.result.answers.at(-1)).toMatchObject({ assessment: "not_scored", trueAnswer: null, penalty: 0 });
  });

  it("represents all answers and keeps pitch variants, heroes and tokens available", () => {
    expect(FUTURE_SIGHT_ANSWERS).toEqual(["yes", "probably_yes", "dont_know", "probably_no", "no"]);
    const [red, yellow, token, hero] = fixtures.search.cards;
    expect(red.name).toBe(yellow.name);
    expect(red.pitch).not.toBe(yellow.pitch);
    expect(red.cardId).not.toBe(yellow.cardId);
    expect(token.pitch).toBeNull();
    expect(hero.pitch).toBeNull();
  });
});
