import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ThreeOfAKindRunState } from "./game-engine";
import type { GridDifficulty, GridSize } from "./grid-generator";

export async function recordThreeOfAKindResult(
  tx: Prisma.TransactionClient,
  state: ThreeOfAKindRunState,
  completedAt: Date,
) {
  const { result, userId, runId, ownerKey, snapshot } = state;
  if (!result || !userId) return { ranked: false, personalBest: false };
  const { outcome, score, maximumScore, elapsedMs, completedCells, errors, corrections, perfectGrid } = result;
  const provenDeadlocks = result.provenDeadlocks ?? 0;
  const { size, difficulty, scoringVersion } = snapshot;
  const ranked = outcome === "WON";
  await tx.threeOfAKindResult.create({ data: {
    runId, userId, ownerKey, boardSize: size, difficulty, outcome,
    finalScore: score, maxScore: maximumScore, elapsedMs: BigInt(elapsedMs),
    completedCells, errors, corrections, provenDeadlocks, perfectGrid, ranked, completedAt,
    resultSnapshot: result as Prisma.InputJsonValue,
  } });

  const totals = {
    gamesPlayed: Number(outcome !== "ABANDONED"), victories: Number(outcome === "WON"),
    defeats: Number(outcome === "LOST"), abandoned: Number(outcome === "ABANDONED"),
    perfectGrids: Number(perfectGrid), totalErrors: errors, totalCorrections: corrections, totalProvenDeadlocks: provenDeadlocks,
  };
  await tx.threeOfAKindStat.upsert({
    where: { userId },
    create: { userId, ...totals, lastPlayedAt: completedAt },
    update: {
      gamesPlayed: { increment: totals.gamesPlayed },
      victories: { increment: totals.victories },
      defeats: { increment: totals.defeats },
      abandoned: { increment: totals.abandoned },
      perfectGrids: { increment: totals.perfectGrids },
      totalErrors: { increment: totals.totalErrors },
      totalCorrections: { increment: totals.totalCorrections },
      totalProvenDeadlocks: { increment: totals.totalProvenDeadlocks },
      lastPlayedAt: completedAt,
    },
  });
  if (!ranked) return { ranked, personalBest: false, rank: null };

  const updated = await tx.$executeRaw`
    INSERT INTO three_of_a_kind_bests (user_id, board_size, difficulty, score, elapsed_ms, run_id, scoring_version, achieved_at, updated_at)
    VALUES (${userId}::uuid, ${size}::int, ${difficulty}, ${score}::int, ${BigInt(elapsedMs)}, ${runId}::uuid,
      ${scoringVersion}::int, ${completedAt}, ${completedAt})
    ON CONFLICT (user_id, board_size, difficulty) DO UPDATE SET
      score = EXCLUDED.score, elapsed_ms = EXCLUDED.elapsed_ms, run_id = EXCLUDED.run_id,
      scoring_version = EXCLUDED.scoring_version, achieved_at = EXCLUDED.achieved_at, updated_at = EXCLUDED.updated_at
    WHERE EXCLUDED.score > three_of_a_kind_bests.score
      OR (EXCLUDED.score = three_of_a_kind_bests.score AND EXCLUDED.elapsed_ms < three_of_a_kind_bests.elapsed_ms)
  `;
  const [standing] = await tx.$queryRaw<{ rank: number }[]>`
    SELECT rank FROM (
      SELECT user_id, (rank() OVER (ORDER BY score DESC, elapsed_ms ASC))::int AS rank
      FROM three_of_a_kind_bests
      WHERE board_size = ${size}::int AND difficulty = ${difficulty}
    ) AS standings WHERE user_id = ${userId}::uuid
  `;
  return { ranked, personalBest: updated === 1, rank: standing?.rank ?? null };
}

type RankRow = {
  userId: string;
  player: string;
  score: number;
  elapsedMs: bigint;
  rank: number;
  perfectGrid: boolean;
  completedAt: Date;
  listed: boolean;
};

export async function getThreeOfAKindLeaderboard(input: {
  size: GridSize;
  difficulty: GridDifficulty;
  userId: string | null;
  limit: number;
  offset: number;
}) {
  const { size, difficulty, userId, limit, offset } = input;
  const [rows, total] = await prisma.$transaction([
    prisma.$queryRaw<RankRow[]>`
      WITH ranked AS (
        SELECT b.user_id AS "userId", u.display_name AS player, b.score, b.elapsed_ms AS "elapsedMs",
          (rank() OVER (ORDER BY b.score DESC, b.elapsed_ms ASC))::int AS rank, r.perfect_grid AS "perfectGrid", r.completed_at AS "completedAt"
        FROM three_of_a_kind_bests b
        JOIN users u ON u.id = b.user_id
        JOIN three_of_a_kind_results r ON r.run_id = b.run_id AND r.ranked
        WHERE b.board_size = ${size}::int AND b.difficulty = ${difficulty}
      ), page AS (
        SELECT * FROM ranked ORDER BY rank, "userId" LIMIT ${limit} OFFSET ${offset}
      )
      SELECT *, true AS listed FROM page
      UNION ALL
      SELECT *, false AS listed FROM ranked WHERE "userId" = ${userId}::uuid
        AND NOT EXISTS (SELECT 1 FROM page WHERE "userId" = ${userId}::uuid)
      ORDER BY rank, "userId"
    `,
    prisma.threeOfAKindBest.count({ where: { boardSize: size, difficulty } }),
  ], { isolationLevel: "RepeatableRead" });
  const present = ({ listed: _, elapsedMs, ...row }: RankRow) => ({ ...row, elapsedMs: Number(elapsedMs) });
  const own = rows.find((row) => row.userId === userId);
  return { entries: rows.filter((row) => row.listed).map(present), yourBest: own ? present(own) : null, yourRank: own?.rank ?? null, total };
}

export async function getThreeOfAKindArchive(userId: string) {
  const [stats, bests, history, fastest] = await prisma.$transaction([
    prisma.threeOfAKindStat.findUnique({ where: { userId } }),
    prisma.threeOfAKindBest.findMany({ where: { userId }, include: { result: { select: { perfectGrid: true } } } }),
    prisma.threeOfAKindResult.findMany({ where: { userId }, orderBy: [{ completedAt: "desc" }, { runId: "asc" }], take: 25,
      select: { runId: true, boardSize: true, difficulty: true, outcome: true, finalScore: true, maxScore: true,
        elapsedMs: true, completedCells: true, errors: true, corrections: true, perfectGrid: true, completedAt: true },
    }),
    prisma.threeOfAKindResult.groupBy({
      by: ["boardSize", "difficulty"], orderBy: [{ boardSize: "asc" }, { difficulty: "asc" }],
      where: { userId, outcome: "WON", ranked: true }, _min: { elapsedMs: true },
    }),
  ], { isolationLevel: "RepeatableRead" });
  return {
    stats: {
      completedGames: stats?.gamesPlayed ?? 0,
      victories: stats?.victories ?? 0,
      defeats: stats?.defeats ?? 0,
      abandoned: stats?.abandoned ?? 0,
      perfectGrids: stats?.perfectGrids ?? 0,
      totalErrors: stats?.totalErrors ?? 0,
      totalCorrections: stats?.totalCorrections ?? 0,
      totalProvenDeadlocks: stats?.totalProvenDeadlocks ?? 0,
      winRate: stats?.gamesPlayed ? stats.victories / stats.gamesPlayed : 0,
    },
    bests: bests.map(({ boardSize, difficulty, runId, score, elapsedMs, achievedAt, result }) => ({
      size: boardSize, difficulty, runId, score, elapsedMs: Number(elapsedMs), completedAt: achievedAt, perfectGrid: result.perfectGrid,
    })),
    fastestTimes: fastest.flatMap(({ boardSize, difficulty, _min }) => {
      const elapsedMs = _min?.elapsedMs;
      return elapsedMs == null ? [] : [{ size: boardSize, difficulty, elapsedMs: Number(elapsedMs) }];
    }),
    recent: history.map(({ boardSize, finalScore, maxScore, elapsedMs, ...row }) => ({
      ...row, size: boardSize, score: finalScore, maximumScore: maxScore, elapsedMs: Number(elapsedMs),
    })),
  };
}
