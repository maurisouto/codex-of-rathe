import { describe, expect, it } from "vitest";
import { scoringRulesForGrid } from "./api-scoring";

describe("Three of a Kind reserve tiers", () => {
  it("uses the mean initial scarcity across sizes", () => {
    expect(scoringRulesForGrid(Array(9).fill("common")).maximumScore).toBe(3000);
    expect(scoringRulesForGrid([...Array(8).fill("common"), ...Array(8).fill("uncommon")]).maximumScore).toBe(3025);
    expect(scoringRulesForGrid([...Array(12).fill("common"), ...Array(13).fill("rare")]).maximumScore).toBe(3050);
  });

  it("keeps one correction larger than the entire tier spread", () => {
    const open = scoringRulesForGrid(Array(9).fill("common"));
    const scarce = scoringRulesForGrid(Array(9).fill("rare"));
    expect(scarce.maximumScore - scarce.correctionPenalty).toBeLessThan(open.maximumScore);
    expect(scarce.errorPenalty).toBeGreaterThan(scarce.correctionPenalty);
    expect(scarce.scoringVersion).toBe(1);
  });
});
