import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ProfileExperienceSummaries } from "@/lib/profile/types";
import { ExperienceSummaryCards } from "./experience-cards";

const empty: ProfileExperienceSummaries = {
  futureSight: { gamesPlayed: 0, bestScore: null, correctAnswerRate: null, distinctCards: 0 },
  chronicle: { bests: [] },
  tome: { runs: 0, bestScore: null, lastPlayedAt: null },
  runes: { rounds: 0, wins: 0, bestClues: null, lastPlayedAt: null },
  threeOfAKind: { gamesPlayed: 0, victories: 0, perfectGrids: 0, lastPlayedAt: null },
};
const played: ProfileExperienceSummaries = {
  futureSight: { gamesPlayed: 7, bestScore: 19, correctAnswerRate: 0.875, distinctCards: 4 },
  chronicle: { bests: [{ mode: "streak", score: 5 }, { mode: "timed", score: 12_345 }] },
  tome: { runs: 4, bestScore: 7, lastPlayedAt: "2026-12-01T10:00:00.000Z" },
  runes: { rounds: 6, wins: 4, bestClues: 1, lastPlayedAt: "2026-11-30T09:00:00.000Z" },
  threeOfAKind: { gamesPlayed: 9, victories: 5, perfectGrids: 1, lastPlayedAt: "2026-12-02T08:00:00.000Z" },
};
const render = (summaries: ProfileExperienceSummaries, isOwnProfile: boolean) => renderToStaticMarkup(
  createElement(ExperienceSummaryCards, { summaries, isOwnProfile, isCodex: true, linkProps: null, formatLastPlayed: () => "today" }),
);

describe("profile experience cards", () => {
  it("lists every remaining minigame with its own empty state", () => {
    const html = render(empty, true);
    for (const title of ["Chronicle of Rathe", "Tome of Fyendal", "Read the Runes", "Three of a Kind", "Future Sight"]) expect(html).toContain(title);
    for (const text of ["No Chronicle records yet", "No Tome runs yet", "No Runes rounds yet", "No Three of a Kind grids yet", "No Future Sight readings yet"]) expect(html).toContain(text);
  });

  it("summarizes recorded games and formats Chronicle bests by mode", () => {
    const html = render(played, true).replace(/<!-- -->/g, "");
    expect(html).toContain("Streak best: <strong>Level 5</strong>");
    expect(html).toContain("Timed best: <strong>12.345 s</strong>");
    expect(html).toContain("4</strong> runs · best score <strong>7 of 8");
    expect(html).toContain("4</strong> of <strong>6</strong> rounds correct");
    expect(html).toContain("Best win: <strong>1 clue</strong>");
    expect(html).toContain("9</strong> grids · <strong>5</strong> victories");
  });

  it("shows play and archive links only on the owner's profile", () => {
    const own = render(played, true), other = render(played, false);
    expect(own).toContain('href="/three-of-a-kind/stats"');
    expect(own).toContain('href="/runes"');
    expect(other).not.toContain('href="/three-of-a-kind/stats"');
    expect(other).not.toContain('href="/runes/stats"');
    expect(other).not.toContain('href="/runes"');
    expect(other).toContain('href="/three-of-a-kind/leaderboard"');
  });
  it.each([true, false])("renders Future Sight metrics and own/public links (own=%s)", (own) => {
    const html = render(played, own);
    expect(html).toContain("Readings played: <strong>7</strong>");
    expect(html).toContain("Best score: <strong>19</strong>");
    expect(html).toContain("Correct answers: <strong>88%</strong>");
    expect(html).toContain("Distinct cards that challenged Future Sight: <strong>4</strong>");
    expect(html.includes('href="/future-sight/stats"')).toBe(own);
    expect(html.includes('href="/future-sight"')).toBe(own);
    expect(html).toContain('href="/future-sight/leaderboard"');
    expect(render(empty, own)).toContain("No Future Sight readings yet");
    expect(render(empty, own).includes('href="/future-sight/stats"')).toBe(own);
  });

  it("preserves a zero best and distinguishes unknown accuracy from zero", () => {
    const data = { ...played, futureSight: { ...played.futureSight, bestScore: 0, correctAnswerRate: null } };
    expect(render(data, true)).toContain("Best score: <strong>0</strong>");
    expect(render(data, true)).toContain("Correct answers: <strong>—</strong>");
    expect(render({ ...data, futureSight: { ...data.futureSight, correctAnswerRate: 0 } }, true)).toContain("Correct answers: <strong>0%</strong>");
  });

});
