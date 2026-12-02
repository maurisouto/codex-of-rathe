import type { FutureSightSummary } from "@gac/shared/future-sight";
import { currentVersionKey } from "@/server/future-sight/persistence";
import { prisma } from "@/lib/prisma";

export type ChronicleMode = "streak" | "timed" | "untimed";

/** Per-minigame highlights for the Codex profile overview. Empty values mean the player has not played it. */
export type ExperienceSummaries = {
  /** Streak stores the best level; Timed and Untimed store the fastest time in milliseconds. */
  chronicle: { bests: { mode: ChronicleMode; score: number }[] };
  tome: { runs: number; bestScore: number | null; lastPlayedAt: string | null };
  runes: { rounds: number; wins: number; bestClues: number | null; lastPlayedAt: string | null };
  threeOfAKind: { gamesPlayed: number; victories: number; perfectGrids: number; lastPlayedAt: string | null };
  futureSight: FutureSightSummary;
};

const MODE_ORDER: ChronicleMode[] = ["streak", "timed", "untimed"];
const iso = (date: Date | null | undefined) => date?.toISOString() ?? null;

export async function getExperienceSummaries(userId: string): Promise<ExperienceSummaries> {
  const futureSightWhere = { userId_versionKey: { userId, versionKey: currentVersionKey } };
  const [chronicle, tome, runes, runeWins, three, futureSight, futureSightBest] = await Promise.all([
    prisma.chronicleBestScore.findMany({ where: { userId }, select: { mode: true, score: true } }),
    prisma.tomeResult.aggregate({ where: { userId }, _count: { _all: true }, _max: { score: true, completedAt: true } }),
    prisma.runeResult.aggregate({ where: { userId }, _count: { _all: true }, _max: { completedAt: true } }),
    prisma.runeResult.aggregate({ where: { userId, outcome: "correct" }, _count: { _all: true }, _min: { clues: true } }),
    prisma.threeOfAKindStat.findUnique({ where: { userId } }),
    prisma.futureSightStat.findUnique({ where: futureSightWhere, select: { gamesPlayed: true, correctAnswers: true, assessedAnswers: true, distinctCards: true } }),
    prisma.futureSightBest.findUnique({ where: futureSightWhere, select: { score: true } }),
  ]);
  return {
    chronicle: {
      bests: chronicle
        .filter((row): row is { mode: ChronicleMode; score: number } => MODE_ORDER.includes(row.mode as ChronicleMode))
        .sort((a, b) => MODE_ORDER.indexOf(a.mode) - MODE_ORDER.indexOf(b.mode)),
    },
    tome: { runs: tome._count._all, bestScore: tome._max.score, lastPlayedAt: iso(tome._max.completedAt) },
    runes: { rounds: runes._count._all, wins: runeWins._count._all, bestClues: runeWins._min.clues, lastPlayedAt: iso(runes._max.completedAt) },
    futureSight: {
      gamesPlayed: futureSight?.gamesPlayed ?? 0,
      bestScore: futureSightBest?.score ?? null,
      correctAnswerRate: futureSight?.assessedAnswers ? futureSight.correctAnswers / futureSight.assessedAnswers : null,
      distinctCards: futureSight?.distinctCards ?? 0,
    },
    threeOfAKind: {
      gamesPlayed: three?.gamesPlayed ?? 0,
      victories: three?.victories ?? 0,
      perfectGrids: three?.perfectGrids ?? 0,
      lastPlayedAt: iso(three?.lastPlayedAt),
    },
  };
}
