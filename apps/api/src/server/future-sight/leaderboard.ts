import type { FutureSightLeaderboardEntry, FutureSightLeaderboardResponse, FutureSightVersions } from "@gac/shared/future-sight";
import { prisma } from "@/lib/prisma";
import { resolveVersionKey } from "./persistence";

type RankedRow = Omit<FutureSightLeaderboardEntry, "completedAt" | "rank"> & { completedAt: string; rank: number };

function presentEntry(row: RankedRow): FutureSightLeaderboardEntry {
  return { ...row, completedAt: new Date(row.completedAt).toISOString() };
}

export async function getFutureSightLeaderboard(
  versions: FutureSightVersions, limit: number, offset: number, userId: string | null,
): Promise<FutureSightLeaderboardResponse> {
  const key = await resolveVersionKey(versions);
  const [board] = await prisma.$queryRaw<Array<{ entries: RankedRow[]; personalBest: RankedRow | null }>>`
    WITH ranked AS (
      SELECT rank() OVER (ORDER BY b.score DESC, b.total_penalty, b.completed_at) AS rank,
        b.user_id AS "userId", u.display_name AS "displayName", b.run_id AS "runId",
        b.score, b.total_penalty AS "totalPenalty", b.completed_at AS "completedAt"
      FROM future_sight_bests b JOIN users u ON u.id = b.user_id
      WHERE b.version_key = ${key}
    ), page AS (
      SELECT * FROM ranked ORDER BY rank, "userId" LIMIT ${limit} OFFSET ${offset}
    )
    SELECT COALESCE((SELECT jsonb_agg(page ORDER BY rank, "userId") FROM page), '[]') AS entries,
      (SELECT to_jsonb(ranked) FROM ranked WHERE "userId" = ${userId}::uuid) AS "personalBest"
  `;
  return {
    versions,
    entries: board!.entries.map(presentEntry),
    personalBest: board!.personalBest ? presentEntry(board!.personalBest) : null,
  };
}
