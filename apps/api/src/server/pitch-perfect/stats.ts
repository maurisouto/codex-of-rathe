import type { PitchPerfectResult } from "@gac/shared/pitch-perfect";
import type { Prisma } from "@/generated/prisma/client";

/**
 * Records a finished run. Guests keep only the result row; users also update their per-puzzle
 * stat and, when this run beats their standing on the puzzle revision, its best (perfect beats
 * merely completed; an equal result keeps the earlier best).
 */
export async function recordPitchPerfectResult(tx: Prisma.TransactionClient, result: PitchPerfectResult, userId: string | null) {
  const { runId, puzzleKey, completed, perfect, score } = result;
  const completedAt = new Date(result.completedAt);
  await tx.pitchPerfectResult.create({
    data: { runId, userId, puzzleKey, completed, perfect, score, completedAt, summary: result as unknown as Prisma.InputJsonValue },
  });
  if (!userId) return;

  const where = { userId_puzzleKey: { userId, puzzleKey } };
  const stat = await tx.pitchPerfectStat.findUnique({ where });
  const bestScore = stat?.bestScore === null || stat?.bestScore === undefined ? score : Math.max(stat.bestScore, score);
  const updated = await tx.pitchPerfectStat.upsert({
    where,
    create: { userId, puzzleKey, attempts: 1, completions: Number(completed), perfects: Number(perfect), bestScore },
    update: { completions: { increment: Number(completed) }, perfects: { increment: Number(perfect) }, bestScore },
  });
  if (!completed) return;

  const best = await tx.pitchPerfectBest.findUnique({ where });
  if (best && (best.perfect || !perfect)) return;
  const candidate = { runId, perfect, attempts: updated.attempts, achievedAt: completedAt };
  await tx.pitchPerfectBest.upsert({ where, create: { userId, puzzleKey, ...candidate }, update: candidate });
}
