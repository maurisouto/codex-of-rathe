// Local-only fixture. Run after migrate deploy, with this task's disposable DATABASE_URL.
import { randomUUID } from "node:crypto";
import { prisma } from "../src/lib/prisma";
import { app } from "../src/server/http-app";
import { getFutureSightEngine, trueAnswer } from "../src/server/future-sight/engine";
import type { FutureSightRun } from "@gac/shared/future-sight";
const url = new URL(process.env.DATABASE_URL ?? "");
if (!url.pathname.endsWith("_test") || !["localhost", "127.0.0.1"].includes(url.hostname)) throw new Error("Disposable local test database required.");
const empty = "11111111-1111-4111-8111-111111111111", played = "22222222-2222-4222-8222-222222222222";
const completedAt = new Date("2026-12-02T12:00:00.000Z");
try {
  for (const [id, name] of [[empty, "empty"], [played, "played"]]) {
    await prisma.user.upsert({ where: { id }, create: { id, displayName: `Profile ${name}`, email: `${name}@profile-test.local` }, update: {} });
  }
  for (const [mode, score] of [["streak", 5], ["timed", 12345], ["untimed", 62345]] as const) {
    await prisma.chronicleBestScore.upsert({ where: { userId_mode: { userId: played, mode } }, create: { userId: played, mode, score }, update: { score } });
  }
  for (const [i, score] of [0, 3, 6, 7].entries()) {
    const runId = `33333333-3333-4333-8333-${String(i + 1).padStart(12, "0")}`;
    await prisma.tomeResult.upsert({ where: { runId }, create: { runId, userId: played, score, completedAt }, update: { score } });
  }
  for (const [i, [outcome, clues]] of [["correct", 2], ["incorrect", 3], ["correct", 1]].entries()) {
    const runId = `44444444-4444-4444-8444-${String(i + 1).padStart(12, "0")}`;
    await prisma.runeResult.upsert({ where: { runId }, create: { runId, userId: played, outcome: outcome as string, clues: clues as number, elapsedMs: 700, completedAt }, update: {} });
  }
  const counters = { gamesPlayed: 6, victories: 3, defeats: 2, abandoned: 1, perfectGrids: 2, lastPlayedAt: completedAt };
  await prisma.threeOfAKindStat.upsert({ where: { userId: played }, create: { userId: played, ...counters }, update: counters });
  // Create a genuine versioned Future Sight result instead of fabricating its engine snapshot/FKs.
  if (!await prisma.futureSightResult.findFirst({ where: { userId: played } })) {
    const auth = process.env.PROFILE_AUTH_URL ?? "http://localhost:54349";
    const session = await fetch(`${auth}/playtest/session?user=played`).then(r => r.json()) as { access_token: string };
    const headers = { authorization: `Bearer ${session.access_token}`, "content-type": "application/json" };
    const request = async (path: string, body: object) => {
      const response = await app.request(`/api/future-sight${path}`, { method: "POST", headers, body: JSON.stringify(body) });
      if (!response.ok) throw new Error(`Fixture request ${path}: ${response.status} ${await response.text()}`);
      return response.json() as Promise<FutureSightRun>;
    };
    const engine = getFutureSightEngine(), target = engine.cardIndex.get("act-of-glory-red")!;
    let run = await request("/runs", { requestId: randomUUID() });
    while (run.status === "active") {
      const base = { requestId: randomUUID(), expectedRevision: run.revision }, next = run.next;
      if (next.kind === "question") run = await request(`/runs/${run.runId}/answers`, { ...base, questionId: next.question.questionId, answer: trueAnswer(engine, target, engine.questionIndex.get(next.question.questionId)!) });
      else if (next.kind === "guess") run = await request(`/runs/${run.runId}/guesses`, { ...base, accepted: next.card.cardId === "act-of-glory-red" });
      else run = await request(`/runs/${run.runId}/card`, { ...base, cardId: "act-of-glory-red" });
    }
    if (run.status !== "complete") throw new Error("Fixture did not complete.");
  }
  console.log(JSON.stringify({ empty, played, chronicle: [5, 12345, 62345], tome: { runs: 4, best: 7 }, runes: { rounds: 3, wins: 2, clues: 1 }, three: counters }));
} finally { await prisma.$disconnect(); }
