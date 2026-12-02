import type { FutureSightResult, FutureSightStatsResponse, FutureSightVersions } from "@gac/shared/future-sight";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { resolveVersionKey } from "./persistence";

export async function recordFutureSightResult(tx: Prisma.TransactionClient, result: FutureSightResult, userId: string | null, versionKey: string) {
  const key = { userId, versionKey };
  const newCard = userId !== null && !await tx.futureSightResult.findFirst({
    where: { ...key, cardId: result.card.cardId }, select: { runId: true },
  });
  await tx.futureSightResult.create({
    data: { ...key, runId: result.runId, cardId: result.card.cardId, summary: result },
  });
  if (!userId) return;

  const userVersion = { userId, versionKey };
  const where = { userId_versionKey: userVersion };
  const counts = {
    gamesPlayed: 1,
    correctAnswers: result.answers.filter((answer) => answer.assessment === "correct").length,
    assessedAnswers: result.answers.filter((answer) => answer.assessment !== "not_scored").length,
    distinctCards: Number(newCard),
  };
  await tx.futureSightStat.upsert({
    where,
    create: { ...userVersion, ...counts },
    update: {
      gamesPlayed: { increment: counts.gamesPlayed },
      correctAnswers: { increment: counts.correctAnswers },
      assessedAnswers: { increment: counts.assessedAnswers },
      distinctCards: { increment: counts.distinctCards },
    },
  });

  const candidate = {
    runId: result.runId, score: result.score.score, totalPenalty: result.score.totalPenalty,
    completedAt: new Date(result.completedAt),
  };
  const best = await tx.futureSightBest.findUnique({ where });
  if (!best || candidate.score > best.score ||
      (candidate.score === best.score && candidate.totalPenalty < best.totalPenalty) ||
      (candidate.score === best.score && candidate.totalPenalty === best.totalPenalty && candidate.completedAt < best.completedAt)) {
    await tx.futureSightBest.upsert({ where, create: { ...userVersion, ...candidate }, update: candidate });
  }
}

export async function getFutureSightStats(userId: string, versions: FutureSightVersions): Promise<FutureSightStatsResponse | null> {
  const versionKey = await resolveVersionKey(versions);
  const user = await prisma.user.findUnique({
    where: { id: userId }, select: {
      futureSightStats: { where: { versionKey } },
      futureSightBests: { where: { versionKey }, select: { score: true } },
    },
  });
  if (!user) return null;
  const [stat] = user.futureSightStats;
  return {
    versions,
    summary: {
      gamesPlayed: stat?.gamesPlayed ?? 0,
      bestScore: user.futureSightBests[0]?.score ?? null,
      distinctCards: stat?.distinctCards ?? 0,
      correctAnswerRate: stat?.assessedAnswers ? stat.correctAnswers / stat.assessedAnswers : null,
    },
  };
}
