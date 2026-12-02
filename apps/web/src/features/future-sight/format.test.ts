import { describe, expect, it } from "vitest";
import { futureSightFixtures } from "@gac/shared/future-sight/fixtures";
import { ANSWER_LABELS, baseStepsExplanation, cardLabel, deduction, deductionRows, percent, pitchLabel, points, reviewOutcome } from "./format";

const result = futureSightFixtures.complete.result;

describe("Future Sight formatting", () => {
  it("labels the five answers in scale order", () => {
    expect(Object.values(ANSWER_LABELS)).toEqual(["Yes", "Probably yes", "I don't know", "Probably no", "No"]);
  });
  it("keeps half points exact and shows deductions as negatives", () => {
    expect([points(5), points(5.5), deduction(0), deduction(1.5), deduction(3)]).toEqual(["5", "5.5", "0", "−1.5", "−3"]);
  });
  it("describes each reviewed answer, including a deducted correct Probably and an exempt question", () => {
    expect(result.answers.map(reviewOutcome)).toEqual([
      { label: "Incorrect · −3", tone: "incorrect" },
      { label: "Correct · −0.5", tone: "correct" },
      { label: "Unknown · −1", tone: "unknown" },
      { label: "Not scored · printings differ", tone: "exempt" },
    ]);
  });
  it("itemizes deductions that add up to the server total", () => {
    const rows = deductionRows(result.score);
    expect(rows.map(r => [r.count, r.each])).toEqual([[1, 3], [1, 1], [1, 0.5], [0, 1.5]]);
    expect(rows.reduce((sum, r) => sum + r.total, 0)).toBe(result.score.totalPenalty);
  });
  it("explains base steps for a finished replay and for one that hit the limit", () => {
    expect(baseStepsExplanation(result.score)).toBe("A truthful reading needs 8 questions and 1 missed guess (counted twice).");
    expect(baseStepsExplanation({ ...result.score, replayReachedLimit: true })).toMatch(/step limit/);
  });
  it("formats identities, pitch and rates", () => {
    expect([cardLabel({ name: "Read the Runes", pitch: 1 }), cardLabel({ name: "Runechant", pitch: null })]).toEqual(["Read the Runes (Red)", "Runechant"]);
    expect([pitchLabel(2), pitchLabel(3), percent(null), percent(0.736)]).toEqual(["Yellow", "Blue", "—", "74%"]);
  });
});
