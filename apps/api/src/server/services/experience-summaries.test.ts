import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  chronicle: [] as { mode: string; score: number }[],
  tome: { _count: { _all: 0 }, _max: { score: null, completedAt: null } } as { _count: { _all: number }; _max: { score: number | null; completedAt: Date | null } },
  runes: { _count: { _all: 0 }, _max: { completedAt: null } } as { _count: { _all: number }; _max: { completedAt: Date | null } },
  runeWins: { _count: { _all: 0 }, _min: { clues: null } } as { _count: { _all: number }; _min: { clues: number | null } },
  futureSight: null as null | { gamesPlayed: number; correctAnswers: number; assessedAnswers: number; distinctCards: number },
  futureSightBest: null as null | { score: number },
  three: null as null | { gamesPlayed: number; victories: number; perfectGrids: number; lastPlayedAt: Date | null },
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    chronicleBestScore: { findMany: vi.fn(async () => db.chronicle) },
    tomeResult: { aggregate: vi.fn(async () => db.tome) },
    runeResult: { aggregate: vi.fn(async ({ where }: { where: { outcome?: string } }) => (where.outcome ? db.runeWins : db.runes)) },
    threeOfAKindStat: { findUnique: vi.fn(async () => db.three) },
    futureSightStat: { findUnique: vi.fn(async () => db.futureSight) },
    futureSightBest: { findUnique: vi.fn(async () => db.futureSightBest) },
  },
}));

import { prisma } from "@/lib/prisma";
import { FUTURE_SIGHT_VERSIONS } from "@gac/shared/future-sight";
import { getExperienceSummaries } from "./experience-summaries";

describe("experience summaries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.futureSight = null;
    db.futureSightBest = null;
    db.chronicle = [];
    db.tome = { _count: { _all: 0 }, _max: { score: null, completedAt: null } };
    db.runes = { _count: { _all: 0 }, _max: { completedAt: null } };
    db.runeWins = { _count: { _all: 0 }, _min: { clues: null } };
    db.three = null;
  });

  it("returns empty summaries for a player with no recorded games", async () => {
    expect(await getExperienceSummaries("user")).toEqual({
      futureSight: { gamesPlayed: 0, bestScore: null, correctAnswerRate: null, distinctCards: 0 },
      chronicle: { bests: [] },
      tome: { runs: 0, bestScore: null, lastPlayedAt: null },
      runes: { rounds: 0, wins: 0, bestClues: null, lastPlayedAt: null },
      threeOfAKind: { gamesPlayed: 0, victories: 0, perfectGrids: 0, lastPlayedAt: null },
    });
  });

  it("summarizes each minigame and orders Chronicle modes", async () => {
    db.chronicle = [{ mode: "untimed", score: 41_000 }, { mode: "bogus", score: 1 }, { mode: "streak", score: 5 }];
    db.tome = { _count: { _all: 4 }, _max: { score: 7, completedAt: new Date("2026-12-01T10:00:00Z") } };
    db.runes = { _count: { _all: 6 }, _max: { completedAt: new Date("2026-11-30T09:00:00Z") } };
    db.runeWins = { _count: { _all: 4 }, _min: { clues: 2 } };
    db.futureSight = { gamesPlayed: 3, correctAnswers: 8, assessedAnswers: 10, distinctCards: 2 };
    db.futureSightBest = { score: 12 };
    db.three = { gamesPlayed: 9, victories: 5, perfectGrids: 1, lastPlayedAt: new Date("2026-12-02T08:00:00Z") };
    expect(await getExperienceSummaries("user")).toEqual({
      futureSight: { gamesPlayed: 3, bestScore: 12, correctAnswerRate: 0.8, distinctCards: 2 },
      chronicle: { bests: [{ mode: "streak", score: 5 }, { mode: "untimed", score: 41_000 }] },
      tome: { runs: 4, bestScore: 7, lastPlayedAt: "2026-12-01T10:00:00.000Z" },
      runes: { rounds: 6, wins: 4, bestClues: 2, lastPlayedAt: "2026-11-30T09:00:00.000Z" },
      threeOfAKind: { gamesPlayed: 9, victories: 5, perfectGrids: 1, lastPlayedAt: "2026-12-02T08:00:00.000Z" },
    });
  });
  it("reads Future Sight counters and best from the current version only", async () => {
    await getExperienceSummaries("user");
    const v = FUTURE_SIGHT_VERSIONS;
    const where = { userId_versionKey: { userId: "user", versionKey: JSON.stringify([v.contractVersion, v.engineVersion, v.scoringVersion, v.cardDataVersion]) } };
    expect(prisma.futureSightStat.findUnique).toHaveBeenCalledWith({ where, select: { gamesPlayed: true, correctAnswers: true, assessedAnswers: true, distinctCards: true } });
    expect(prisma.futureSightBest.findUnique).toHaveBeenCalledWith({ where, select: { score: true } });
  });

  it("keeps zero scores and null accuracy when no answers were assessable", async () => {
    db.futureSight = { gamesPlayed: 1, correctAnswers: 0, assessedAnswers: 0, distinctCards: 1 };
    db.futureSightBest = { score: 0 };
    expect((await getExperienceSummaries("user")).futureSight).toEqual({ gamesPlayed: 1, bestScore: 0, correctAnswerRate: null, distinctCards: 1 });
    db.futureSight.assessedAnswers = 5;
    expect((await getExperienceSummaries("user")).futureSight.correctAnswerRate).toBe(0);
  });

});
