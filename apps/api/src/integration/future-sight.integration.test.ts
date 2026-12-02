import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { FutureSightLeaderboardResponse, FutureSightRun, FutureSightSearchResponse } from "@gac/shared/future-sight";
import { prisma } from "@/lib/prisma";
import { issueGuestSession } from "@/server/auth/guest-session";
import { getFutureSightEngine, trueAnswer, trueReplay } from "@/server/future-sight/engine";
import { app } from "@/server/http-app";

const users = new Set<string>();
vi.mock("@/server/auth/supabase-jwt", () => ({
  verifySupabaseAccessToken: async (token: string) => users.has(token) ? { sub: token } : null,
}));

const guests = new Set<string>();
function guest() {
  const session = issueGuestSession();
  guests.add(`guest:${session.guestId}`);
  return { "x-guest-id": session.token };
}

type Headers = Record<string, string>;
const request = (path: string, headers: Headers = {}, body?: object) => app.request(
  `/api/future-sight${path}`,
  body === undefined ? { headers } : {
    method: "POST", headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify(body),
  },
);

async function start(headers: Headers): Promise<FutureSightRun> {
  const response = await request("/runs", headers, { requestId: randomUUID() });
  expect(response.status).toBe(201);
  return response.json() as Promise<FutureSightRun>;
}

async function play(run: FutureSightRun, headers: Headers, cardId: string, truthful: boolean) {
  const engine = getFutureSightEngine();
  const cardIndex = engine.cardIndex.get(cardId)!;
  while (run.status === "active") {
    const { next, revision, runId } = run;
    const mutation = { requestId: randomUUID(), expectedRevision: revision };
    let path: string;
    let body: object;
    if (next.kind === "question") {
      const { questionId } = next.question;
      const answer = truthful ? trueAnswer(engine, cardIndex, engine.questionIndex.get(questionId)!) : "dont_know";
      path = `/runs/${runId}/answers`;
      body = { ...mutation, questionId, answer };
    } else if (next.kind === "guess") {
      path = `/runs/${runId}/guesses`;
      body = { ...mutation, accepted: truthful && next.card.cardId === cardId };
    } else {
      path = `/runs/${runId}/card`;
      expect(run.stepCount).toBe(30);
      expect((await request(path, headers, { ...mutation, cardId, score: 999 })).status).toBe(400);
      expect((await request(path, headers, { ...mutation, cardId: "not-a-card" })).status).toBe(400);
      body = { ...mutation, cardId };
    }
    const response = await request(path, headers, body);
    expect(response.status).toBe(200);
    run = await response.json() as FutureSightRun;
    if (run.status === "complete") {
      const retry = await request(path, headers, body);
      expect(retry.status).toBe(200);
      expect(await retry.json()).toEqual(run);
    }
  }

  if (run.status !== "complete") throw new Error("Expected a completed run.");
  return run.result;
}

afterAll(async () => {
  await prisma.futureSightRun.deleteMany({ where: { ownerKey: { in: [...guests] } } });
  await prisma.user.deleteMany({ where: { id: { in: [...users] } } });
  await prisma.$disconnect();
});

describe("Future Sight HTTP and PostgreSQL", () => {
  it("searches heroes, tokens and pitch variants with a query-bound cursor", async () => {
    const engine = getFutureSightEngine();
    for (const type of ["Hero", "Token"]) {
      const card = engine.catalog.find((entry) => entry.types.includes(type))!;
      const response = await request(`/cards/search?q=${encodeURIComponent(card.name)}`);
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        cards: expect.arrayContaining([expect.objectContaining({ cardId: card.cardId })]),
      });
    }
    const variants: FutureSightSearchResponse = await (await request("/cards/search?q=Snatch")).json() as FutureSightSearchResponse;
    expect(variants.cards.filter(({ name }) => name === "Snatch").map(({ pitch }) => pitch).sort()).toEqual([1, 2, 3]);
    const first: FutureSightSearchResponse = await (await request("/cards/search?q=a")).json() as FutureSightSearchResponse;
    expect(first.cards).toHaveLength(25);
    expect(first.nextCursor).toBeTruthy();
    const second: FutureSightSearchResponse = await (await request(`/cards/search?q=a&cursor=${first.nextCursor}`)).json() as FutureSightSearchResponse;
    expect(second.cards).toHaveLength(25);
    expect(second.cards.some((card) => first.cards.some(({ cardId }) => cardId === card.cardId))).toBe(false);
    expect((await request(`/cards/search?q=b&cursor=${first.nextCursor}`)).status).toBe(400);

    const unavailable = await request("/leaderboard?contractVersion=1&engineVersion=1&scoringVersion=1&cardDataVersion=unavailable");
    expect(unavailable.status).toBe(503);
    expect(await unavailable.json()).toMatchObject({ code: "unavailable" });
  });

  it("serializes starts, enforces the partial owner index, and keeps exact start retries", async () => {
    const headers = guest();
    const body = { requestId: randomUUID() };
    const starts = await Promise.all([request("/runs", headers, body), request("/runs", headers, body)]);
    expect(starts.map((response) => response.status).sort()).toEqual([200, 201]);
    const [first, retry] = await Promise.all(starts.map((response) => response.json() as Promise<FutureSightRun>));
    expect(retry).toEqual(first);

    const stored = await prisma.futureSightRun.findUniqueOrThrow({ where: { id: first.runId } });
    await expect(prisma.futureSightRun.create({
      data: {
        ownerKey: stored.ownerKey, versionKey: stored.versionKey,
        startRequestId: randomUUID(), status: "active", history: [],
      },
    })).rejects.toMatchObject({ code: "P2002" });

    const newer = await start(headers);
    expect(await (await request(`/runs/${first.runId}`, headers)).json()).toMatchObject({ status: "abandoned", revision: 1 });
    expect(await (await request("/runs", headers, body)).json()).toEqual(first);
    expect(await (await request(`/runs/${newer.runId}`, headers)).json()).toMatchObject({ status: "active", revision: 0 });
    expect((await request(`/runs/${first.runId}`, guest())).status).toBe(404);
    expect((await request(`/runs/${first.runId}`, { ...headers, authorization: "Bearer invalid" })).status).toBe(401);
    expect((await request(`/runs/${first.runId}`, { ...headers, authorization: "malformed" })).status).toBe(401);
  });

  it("rejects client scores, steps and cards, and handles concurrent answers and exact retries", async () => {
    const headers = guest();
    expect((await request("/runs", headers, { requestId: randomUUID(), cardId: "snatch-red" })).status).toBe(400);
    const run = await start(headers);
    if (run.status !== "active" || run.next.kind !== "question") throw new Error("Expected question.");
    const path = `/runs/${run.runId}/answers`;
    const body = { requestId: randomUUID(), expectedRevision: 0, questionId: run.next.question.questionId, answer: "yes" };
    for (const extra of [{ score: 999 }, { stepCount: 30 }, { cardId: "snatch-red" }]) {
      const response = await request(path, headers, { ...body, ...extra });
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ code: "invalid_request" });
    }
    expect((await request(`/runs/${run.runId}/card`, headers, {
      requestId: randomUUID(), expectedRevision: 0, cardId: "snatch-red",
    })).status).toBe(409);

    const competing = await Promise.all([body, { ...body, requestId: randomUUID() }].map(async (input) => ({
      input, response: await request(path, headers, input),
    })));
    expect(competing.map(({ response }) => response.status).sort()).toEqual([200, 409]);
    const winner = competing.find(({ response }) => response.status === 200)!;
    const applied = await winner.response.json();
    expect(applied).toMatchObject({ revision: 1, stepCount: 1 });
    expect(await (await request(path, headers, winner.input)).json()).toEqual(applied);
    expect((await request(path, headers, { ...winner.input, answer: "no" })).status).toBe(409);
  });

  it("scores inconsistent final selection and tracks authenticated stats and best only", async () => {
    const cardId = "snatch-red";
    const guestHeaders = guest();
    const guestResult = await play(await start(guestHeaders), guestHeaders, cardId, true);
    expect(guestResult).toMatchObject({ recorded: false, completion: "guessed", card: { cardId } });
    expect(await (await request(`/results/${guestResult.runId}`, guestHeaders)).json()).toEqual(guestResult);
    expect((await request(`/results/${guestResult.runId}`, guest())).status).toBe(404);
    expect((await request("/stats", guestHeaders)).status).toBe(401);
    expect(await (await request("/leaderboard", guestHeaders)).json()).toMatchObject({ entries: [], personalBest: null });

    const userId = randomUUID();
    users.add(userId);
    const headers = { authorization: `Bearer ${userId}` };
    const initial = await start(headers);
    expect(await (await request("/stats", headers)).json()).toMatchObject({
      summary: { gamesPlayed: 0, bestScore: null, distinctCards: 0, correctAnswerRate: null },
    });
    const profileSummary = async (own: boolean) => {
      const response = await app.request(`/api/profile/${own ? "me" : userId}`, { headers: own ? headers : {} });
      expect(response.status).toBe(200);
      const profile = await response.json() as { experiences: { futureSight: unknown } };
      return profile.experiences.futureSight;
    };
    for (const own of [true, false]) {
      expect(await profileSummary(own)).toEqual({ gamesPlayed: 0, bestScore: null, distinctCards: 0, correctAnswerRate: null });
    }
    const result = await play(initial, headers, cardId, false);
    const best = await play(await start(headers), headers, cardId, true);
    const engine = getFutureSightEngine();
    expect(result).toMatchObject({ recorded: true, completion: "selected_at_limit", stepCount: 30, card: { cardId } });
    expect(result.score).toMatchObject(trueReplay(engine, cardId));
    expect(result.score.baseSteps).toBe(best.score.baseSteps);
    expect(result.score.totalPenalty).toBeGreaterThan(best.score.totalPenalty);
    const assessed = [...result.answers, ...best.answers].filter(({ assessment }) => assessment !== "not_scored");
    const summary = {
      gamesPlayed: 2, distinctCards: 1, bestScore: best.score.score,
      correctAnswerRate: assessed.filter(({ assessment }) => assessment === "correct").length / assessed.length,
    };
    expect(await (await request("/stats", headers)).json()).toMatchObject({ summary });
    expect(await (await request(`/stats/${userId}`)).json()).toMatchObject({ summary });
    await prisma.futureSightStat.create({
      data: { userId, versionKey: "historical-test-version", gamesPlayed: 99, correctAnswers: 99, assessedAnswers: 99, distinctCards: 99 },
    });
    for (const own of [true, false]) expect(await profileSummary(own)).toEqual(summary);


    const board: FutureSightLeaderboardResponse = await (await request("/leaderboard", headers)).json() as FutureSightLeaderboardResponse;
    expect(board.entries).toEqual([expect.objectContaining({ userId, runId: best.runId, rank: 1, score: best.score.score })]);
    expect(board.personalBest).toEqual(board.entries[0]);
    expect(await (await request("/leaderboard?offset=1", headers)).json()).toMatchObject({
      entries: [], personalBest: board.personalBest,
    });
  });
});
