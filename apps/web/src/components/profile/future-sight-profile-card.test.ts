import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { futureSightFixtures } from "@gac/shared/future-sight/fixtures";
import type { FutureSightStatsResponse } from "@gac/shared/future-sight";
import type { PublicProfileResponse } from "@/lib/profile/types";
import { FutureSightProfileCard } from "./future-sight-profile-card";
import { ProfileView } from "./profile-view";

const played: FutureSightStatsResponse = {
  ...futureSightFixtures.stats,
  summary: { gamesPlayed: 7, bestScore: 19, correctAnswerRate: 0.875, distinctCards: 4 },
};
const renderCard = (data: FutureSightStatsResponse | null, isOwnProfile = true, loaded = true) =>
  renderToStaticMarkup(createElement(FutureSightProfileCard, { data, isOwnProfile, loaded, isCodex: true }));

describe("Future Sight profile experience", () => {
  it.each([true, false])("shows the empty state and working play/ranking links (own=%s)", (own) => {
    const html = renderCard(futureSightFixtures.stats, own);
    expect(html).toContain("No Future Sight readings yet");
    expect(html).toContain(own ? "Finish your first reading while signed in" : "This reader has no recorded Future Sight readings yet");
    expect(html).toContain('href="/future-sight"');
    expect(html).toContain('href="/future-sight/leaderboard"');
    expect(html.includes('href="/future-sight/stats"')).toBe(own);
    expect(html.includes("Your archive")).toBe(own);
  });

  it.each([true, false])("renders all four server summary metrics and correct archive visibility (own=%s)", (own) => {
    const html = renderCard(played, own);
    expect(html).toMatch(/Readings played: <\/dt><dd[^>]*>7<\/dd>/);
    expect(html).toMatch(/Best score: <\/dt><dd[^>]*>19<\/dd>/);
    expect(html).toMatch(/Correct answers: <\/dt><dd[^>]*>88%<\/dd>/);
    expect(html).toMatch(/Distinct cards that challenged Future Sight: <\/dt><dd[^>]*>4<\/dd>/);
    expect(html).not.toContain("No Future Sight readings yet");
    expect(html.includes("Your archive")).toBe(own);
    expect(html).toContain('href="/future-sight/leaderboard"');
    expect(html.match(/target="_blank"/g)).toHaveLength(own ? 3 : 2);
    expect(html.match(/rel="noopener noreferrer"/g)).toHaveLength(own ? 3 : 2);
  });

  it("keeps zero records and displays unavailable accuracy as a dash", () => {
    const html = renderCard({ ...played, summary: { gamesPlayed: 1, bestScore: 0, correctAnswerRate: null, distinctCards: 1 } });
    expect(html).toMatch(/Best score: <\/dt><dd[^>]*>0<\/dd>/);
    expect(html).toMatch(/Correct answers: <\/dt><dd[^>]*>—<\/dd>/);
    expect(renderCard({ ...played, summary: { ...played.summary, correctAnswerRate: 0 } })).toMatch(/Correct answers: <\/dt><dd[^>]*>0%<\/dd>/);
  });

  it("distinguishes loading and request failure from an empty history", () => {
    const loading = renderCard(null, true, false);
    expect(loading).toContain('role="status"');
    expect(loading).toContain("Loading Future Sight stats");
    const failed = renderCard(null);
    expect(failed).toContain('role="alert"');
    expect(failed).toContain("Future Sight stats are unavailable");
    for (const html of [loading, failed]) {
      expect(html).not.toContain("No Future Sight readings yet");
      expect(html).toContain('href="/future-sight/leaderboard"');
    }
  });

  it("adds Future Sight only to global Experiences without replacing other cards", () => {
    const data: PublicProfileResponse = {
      id: "reader", displayName: "Reader", avatarUrl: null, memberSince: "2026-12-01T00:00:00.000Z", bio: null,
      stats: { gamesPlayed: 0, gamesWon: 0, gamesLost: 0, averageAttemptsToWin: null, bestAttemptsRecord: null, bestTimeRecordMs: null, lastPlayedAt: null },
      recentGames: [], recentChallengesHosted: [],
    };
    const global = renderToStaticMarkup(createElement(ProfileView, { data, brand: "codex", scope: "global", isOwnProfile: false }));
    expect(global).toContain("Experiences");
    expect(global).toContain("Guess the Card");
    expect(global).toContain("Fragments of Rathe");
    expect(global).toContain("Future Sight");
    expect(global).not.toContain('href="/future-sight/stats"');
    const guess = renderToStaticMarkup(createElement(ProfileView, { data, brand: "guess", scope: "guess" }));
    expect(guess).not.toContain("Future Sight");
  });
});
