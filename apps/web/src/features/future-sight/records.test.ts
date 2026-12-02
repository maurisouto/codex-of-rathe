import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { futureSightFixtures } from "@gac/shared/future-sight/fixtures";
vi.mock("./fonts", () => ({ cormorant: { variable: "font-cormorant" } }));
vi.mock("./api", () => ({ api: {} }));
import { Archive, Leaderboard } from "./records";

const entry = { rank: 1, userId: "u1", displayName: "Seer", runId: "run 1", score: 24, totalPenalty: 1.5, completedAt: "2026-12-02T12:00:00.000Z" };

describe("Future Sight records", () => {
  it("ranks by the displayed integer score and links only your own result", () => {
    const html = renderToStaticMarkup(createElement(Leaderboard, { data: { ...futureSightFixtures.leaderboard, entries: [entry], personalBest: entry }, signedIn: true }));
    expect(html).toContain("Seer");
    expect(html).toContain("−1.5");
    expect(html).toContain("2 Dec 2026");
    expect(html).toContain('href="/future-sight/results/run%201"');
  });
  it("tells guests they do not enter the leaderboard", () => {
    const html = renderToStaticMarkup(createElement(Leaderboard, { data: futureSightFixtures.leaderboard, signedIn: false }));
    expect(html).toContain("No readings recorded yet");
    expect(html).toContain("Guests do not enter the leaderboard");
  });
  it("shows the archive summary with empty values before the first reading", () => {
    const empty = renderToStaticMarkup(createElement(Archive, { data: futureSightFixtures.stats }));
    expect(empty).toMatch(/Best score<\/span><strong>—/);
    expect(empty).toMatch(/Correct answers<\/span><strong>—/);
    const played = renderToStaticMarkup(createElement(Archive, { data: { ...futureSightFixtures.stats, summary: { gamesPlayed: 3, bestScore: 12, correctAnswerRate: 0.8, distinctCards: 2 } } }));
    expect(played).toMatch(/Correct answers<\/span><strong>80%/);
  });
});
