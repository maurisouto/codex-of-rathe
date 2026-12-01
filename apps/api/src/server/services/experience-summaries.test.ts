import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  chronicle: [] as { mode: string; score: number }[],
  tome: { _count: { _all: 0 }, _max: { score: null, completedAt: null } } as { _count: { _all: number }; _max: { score: number | null; completedAt: Date | null } },
  runes: { _count: { _all: 0 }, _max: { completedAt: null } } as { _count: { _all: number }; _max: { completedAt: Date | null } },
  runeWins: { _count: { _all: 0 }, _min: { clues: null } } as { _count: { _all: number }; _min: { clues: number | null } },
  three: null as null | { gamesPlayed: number; victories: number; perfectGrids: number; lastPlayedAt: Date | null },
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    chronicleBestScore: { findMany: vi.fn(async () => db.chronicle) },
    tomeResult: { aggregate: vi.fn(async () => db.tome) },
    runeResult: { aggregate: vi.fn(async ({ where }: { where: { outcome?: string } }) => (where.outcome ? db.runeWins : db.runes)) },
    threeOfAKindStat: { findUnique: vi.fn(async () => db.three) },
  },
}));

import { getExperienceSummaries } from "./experience-summaries";

describe("experience summaries", () => {
  beforeEach(() => {
    db.chronicle = [];
    db.tome = { _count: { _all: 0 }, _max: { score: null, completedAt: null } };
    db.runes = { _count: { _all: 0 }, _max: { completedAt: null } };
    db.runeWins = { _count: { _all: 0 }, _min: { clues: null } };
    db.three = null;
  });

  it("returns empty summaries for a player with no recorded games", async () => {
    expect(await getExperienceSummaries("user")).toEqual({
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
    db.three = { gamesPlayed: 9, victories: 5, perfectGrids: 1, lastPlayedAt: new Date("2026-12-02T08:00:00Z") };
    expect(await getExperienceSummaries("user")).toEqual({
      chronicle: { bests: [{ mode: "streak", score: 5 }, { mode: "untimed", score: 41_000 }] },
      tome: { runs: 4, bestScore: 7, lastPlayedAt: "2026-12-01T10:00:00.000Z" },
      runes: { rounds: 6, wins: 4, bestClues: 2, lastPlayedAt: "2026-11-30T09:00:00.000Z" },
      threeOfAKind: { gamesPlayed: 9, victories: 5, perfectGrids: 1, lastPlayedAt: "2026-12-02T08:00:00.000Z" },
    });
  });
});
