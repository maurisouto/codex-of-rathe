import type { FutureSightSummary } from "@gac/shared/future-sight";

/** Mirrors `GET /api/profile/*` JSON (v1). */
export type PublicProfileStats = {
  gamesPlayed: number;
  gamesWon: number;
  gamesLost: number;
  averageAttemptsToWin: string | null;
  bestAttemptsRecord: number | null;
  bestTimeRecordMs: number | null;
  lastPlayedAt: string | null;
};

export type ProfileRecentGame = {
  gameId: string;
  mode: string;
  status: string;
  cardId: string;
  cardName: string;
  didWin: boolean;
  finishedAt: string | null;
};

export type ProfileRecentChallengeHosted = {
  challengeId: string;
  status: string;
  cardName: string;
  cardId: string;
  outcome: string | null;
  createdAt: string;
};

/** Per-minigame highlights; zero or empty values mean the player has not played it. */
export type ProfileExperienceSummaries = {
  /** Streak is the best level; Timed and Untimed are the fastest time in milliseconds. */
  chronicle: { bests: { mode: "streak" | "timed" | "untimed"; score: number }[] };
  tome: { runs: number; bestScore: number | null; lastPlayedAt: string | null };
  runes: { rounds: number; wins: number; bestClues: number | null; lastPlayedAt: string | null };
  threeOfAKind: { gamesPlayed: number; victories: number; perfectGrids: number; lastPlayedAt: string | null };
  futureSight: FutureSightSummary;
};

export type PublicProfileResponse = {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  memberSince: string;
  email?: string | null;
  bio: string | null;
  stats: PublicProfileStats;
  recentGames: ProfileRecentGame[];
  recentChallengesHosted: ProfileRecentChallengeHosted[];
  experiences?: ProfileExperienceSummaries;
};
