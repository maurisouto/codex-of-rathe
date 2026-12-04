import { describe, expect, it } from "vitest";
import { getBrandFromPathname, isFutureSightPath, isPitchPerfectPath } from "./experience-brand";

describe("Future Sight brand routes", () => {
  it("maps every Future Sight route to the Codex brand", () => {
    for (const path of ["/future-sight", "/future-sight/", "/future-sight/leaderboard", "/future-sight/stats", "/future-sight/help", "/future-sight/results/run-1", "/future-sight?x=1"]) {
      expect(isFutureSightPath(path), path).toBe(true);
      expect(getBrandFromPathname(path), path).toBe("codex");
    }
  });
  it("does not match by prefix", () => {
    for (const path of ["/future-sightings", "/future-sight/unknown", "/future-sight/results", "/future-sight/results/a/b", "/guess/future-sight"]) {
      expect(isFutureSightPath(path), path).toBe(false);
    }
    expect(getBrandFromPathname("/future-sight/unknown")).toBe("guess");
  });
  it("keeps existing experiences unchanged", () => {
    expect(getBrandFromPathname("/three-of-a-kind")).toBe("codex");
    expect(getBrandFromPathname("/puzzle")).toBe("fragments");
    expect(getBrandFromPathname("/leaderboard")).toBe("guess");
  });
});

describe("Pitch Perfect brand routes", () => {
  it("maps every Pitch Perfect route to the Codex brand, without prefix matches", () => {
    for (const path of ["/pitch-perfect", "/pitch-perfect/", "/pitch-perfect/help", "/pitch-perfect/leaderboard", "/pitch-perfect/play/ira-01-finish-last"]) {
      expect(isPitchPerfectPath(path), path).toBe(true);
      expect(getBrandFromPathname(path), path).toBe("codex");
    }
    for (const path of ["/pitch-perfection", "/pitch-perfect/play", "/pitch-perfect/play/a/b", "/pitch-perfect/unknown"]) {
      expect(isPitchPerfectPath(path), path).toBe(false);
    }
  });
});
