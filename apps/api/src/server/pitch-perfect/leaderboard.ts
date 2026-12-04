import type { PitchPerfectLeaderboardEntry, PitchPerfectLeaderboardResponse } from "@gac/shared/pitch-perfect";
import { prisma } from "@/lib/prisma";
import { PITCH_PERFECT_CONTENT_VERSION, PITCH_PERFECT_PUZZLE_KEYS } from "./content";

type RankedRow = Omit<PitchPerfectLeaderboardEntry, "reachedAt"> & { reachedAt: string };

function presentEntry(row: RankedRow): PitchPerfectLeaderboardEntry {
  return { ...row, reachedAt: new Date(row.reachedAt).toISOString() };
}

/**
 * Owner-confirmed ranking over the active catalog's puzzle revisions only:
 * 1. puzzles finished at their certified maximum, descending;
 * 2. puzzles completed, descending;
 * 3. attempts on completed puzzles (runs started up to each best), ascending;
 * 4. when the player reached this standing (their latest best), earliest first.
 */
export async function getPitchPerfectLeaderboard(
  limit: number, offset: number, userId: string | null,
): Promise<PitchPerfectLeaderboardResponse> {
  const [board] = await prisma.$queryRaw<Array<{ entries: RankedRow[]; personalBest: RankedRow | null }>>`
    WITH standings AS (
      SELECT b.user_id,
        (count(*) FILTER (WHERE b.perfect))::int AS pitch_perfect,
        count(*)::int AS completed,
        sum(b.attempts)::int AS attempts,
        max(b.achieved_at) AS reached_at
      FROM pitch_perfect_bests b
      WHERE b.puzzle_key = ANY(${[...PITCH_PERFECT_PUZZLE_KEYS]}::text[])
      GROUP BY b.user_id
    ), ranked AS (
      SELECT (rank() OVER (ORDER BY s.pitch_perfect DESC, s.completed DESC, s.attempts, s.reached_at))::int AS rank,
        s.user_id AS "userId", u.display_name AS "displayName", s.pitch_perfect AS "pitchPerfect",
        s.completed, s.attempts, s.reached_at AS "reachedAt"
      FROM standings s JOIN users u ON u.id = s.user_id
    ), page AS (
      SELECT * FROM ranked ORDER BY rank, "userId" LIMIT ${limit} OFFSET ${offset}
    )
    SELECT COALESCE((SELECT jsonb_agg(page ORDER BY rank, "userId") FROM page), '[]') AS entries,
      (SELECT to_jsonb(ranked) FROM ranked WHERE "userId" = ${userId}::uuid) AS "personalBest"
  `;
  return {
    contentVersion: PITCH_PERFECT_CONTENT_VERSION,
    entries: board!.entries.map(presentEntry),
    personalBest: board!.personalBest ? presentEntry(board!.personalBest) : null,
  };
}
