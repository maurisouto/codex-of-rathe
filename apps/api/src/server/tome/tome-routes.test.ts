import { Hono } from "hono";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "@/server/http-app";
import { createTomeGame } from "./tome-game";
import { loadTomePool, type TomeArtwork } from "./tome-pool";
import { createTomeRoutes } from "./tome-routes";

const fixtures: TomeArtwork[] = Array.from({ length: 12 }, (_, i) => ({
  family: `family-${i}`,
  cardName: `Card ${i}`,
  artUrl: `data:image/webp;base64,${i}==`,
  relatedCardNames: [`Related Card ${i}`, `Other Card ${i}`, `Third Card ${i}`],
  facts: [{
    category: "artist",
    prompt: "Who illustrated this artwork?",
    answer: `Artist ${i}`,
    explanation: `Artist ${i} illustrated this artwork for Card ${i}.`,
    excluded: [],
  }],
}));

type Snapshot = ReturnType<ReturnType<typeof createTomeGame>["start"]>;

describe("Tome solo API", () => {
  const route = "/api/tome/runs";
  const recordResult = vi.fn();
  let testApp: Hono;

  beforeEach(() => {
    const game = createTomeGame(() => fixtures, { maxRuns: 1 });
    recordResult.mockClear();
    testApp = new Hono().route("/api/tome", createTomeRoutes(game, {
      resolveUser: async () => null,
      recordResult,
      getLeaderboard: async () => ({ entries: [], personalBest: null }),
    }));
  });

  async function start() {
    const result = await testApp.request(route, { method: "POST" });
    expect(result.status).toBe(201);
    expect(result.headers.get("Cache-Control")).toBe("no-store");
    return result.json() as Promise<Snapshot>;
  }

  async function act(state: Snapshot, action: "answer" | "next" | "replace", choiceId?: string) {
    return testApp.request(`${route}/${state.runId}`, {
      method: "POST",
      body: JSON.stringify({ action, questionId: state.question?.id, choiceId }),
    });
  }

  it("serves a real crop from the standard API entry point without answer metadata", async () => {
    const response = await app.request(route, { method: "POST" });
    expect(response.status).toBe(201);
    const result = await response.json() as Snapshot;
    expect(result.question?.artUrl).toMatch(/^data:image\/webp;base64,/);
    expect(result.question).toEqual({
      id: expect.any(String),
      prompt: expect.any(String),
      category: expect.any(String),
      artUrl: expect.any(String),
      choices: expect.any(Array),
    });
    expect(new Set(result.question?.choices.map(({ label }) => label)).size).toBe(4);
    expect(result.answers).toEqual([]);
  }, 20_000);

  it("scores eight unique artworks and allows retries without replaying a mutation", async () => {
    let state = await start();
    expect((await testApp.request(route, { method: "POST" })).status).toBe(503);
    const seen = new Set<string>();
    expect((await act(state, "next")).status).toBe(409);
    for (let index = 0; index < 8; index++) {
      const { artUrl, choices } = state.question!;
      expect(seen.has(artUrl)).toBe(false);
      seen.add(artUrl);
      const correct = fixtures.find((art) => art.artUrl === artUrl)!.facts[0].answer;
      const selection = choices.find(({ label }) => index === 0 ? label !== correct : label === correct)!;
      const submitted = await act(state, "answer", selection.id);
      expect(submitted.status).toBe(200);
      const answered = await submitted.json() as Snapshot;
      expect(answered.status).toBe("answered");
      expect(answered.answers.at(-1)).toMatchObject({ selected: selection.label, correct });
      expect(await (await act(state, "answer", selection.id)).json()).toEqual(answered);
      const other = choices.find(({ id }) => id !== selection.id)!;
      expect(await (await act(state, "answer", other.id)).json()).toEqual(answered);
      expect((await act(state, "replace")).status).toBe(409);
      const next = await (await act(state, "next")).json() as Snapshot;
      expect(await (await act(state, "next")).json()).toEqual(next);
      state = next;
    }
    expect(state).toMatchObject({ status: "complete", score: 7, question: null, position: 8 });
    expect(state.answers).toHaveLength(8);
    expect(recordResult).not.toHaveBeenCalled();
    await start();
  });

  it("replaces an unanswered artwork without consuming the question and rejects invalid choices", async () => {
    const initial = await start();
    const response = await act(initial, "replace");
    expect(response.status).toBe(200);
    const replacement = await response.json() as Snapshot;
    expect(replacement).toMatchObject({ status: "question", position: 1, score: 0, answers: [] });
    expect(replacement.question?.artUrl).not.toBe(initial.question?.artUrl);
    expect(await (await act(initial, "replace")).json()).toEqual(replacement);
    expect((await act(replacement, "answer", initial.question?.choices[0].id)).status).toBe(400);
    expect((await act(initial, "answer", initial.question?.choices[0].id)).status).toBe(409);
  });

  it("returns 404 for an expired round and 503 for an undersized pool", () => {
    const clock = vi.fn(() => 0);
    const expiring = createTomeGame(() => fixtures, { ttlMs: 50, now: clock });
    const round = expiring.start();
    clock.mockReturnValue(50);
    expect(() => expiring.act(round.runId, { action: "replace", questionId: round.question!.id }))
      .toThrow(expect.objectContaining({ status: 404 }));
    expect(() => createTomeGame(() => fixtures.slice(0, 7)).start())
      .toThrow(expect.objectContaining({ status: 503 }));
  });

  it("deals all five supported categories from the real pool and excludes plausible alternate correct choices", () => {
    const pool = loadTomePool();
    const game = createTomeGame(() => pool);
    let state = game.start();
    const categories = new Set<string>();
    const families = new Set<string>();
    for (let index = 0; index < 8; index++) {
      const question = state.question!;
      categories.add(question.category);
      const matchingArt = pool.find(({ artUrl }) => artUrl === question.artUrl)!;
      expect(families.has(matchingArt.family)).toBe(false);
      families.add(matchingArt.family);
      const applicable = matchingArt.facts.filter(({ category }) => category === question.category);
      const answered = game.act(state.runId, { action: "answer", questionId: question.id, choiceId: question.choices[0].id });
      const correct = answered.answers.at(-1)!.correct;
      const fact = applicable.find(({ answer }) => answer === correct)!;
      expect(fact).toBeDefined();
      expect(question.choices.filter(({ label }) => label === correct)).toHaveLength(1);
      expect(question.choices.filter(({ label }) => label !== correct && fact.excluded.includes(label))).toEqual([]);
      state = game.act(state.runId, { action: "next", questionId: question.id });
    }
    expect(categories).toEqual(new Set(["artist", "card", "class", "type", "set", "year", "rarity"]));
  }, 20_000);
});

it("bounds completed retries by capacity and expires them from completion", () => {
  let time = 0;
  const game = createTomeGame(() => fixtures, {
    maxRuns: 1, maxCompletedRuns: 2, ttlMs: 50, retryTtlMs: 20, now: () => time,
  });

  function finish(elapsed = 0) {
    let state = game.start();
    time += elapsed;
    for (let index = 0; index < 8; index++) {
      const { id, choices } = state.question!;
      game.act(state.runId, { action: "answer", questionId: id, choiceId: choices[0].id });
      const next = { action: "next" as const, questionId: id };
      state = game.act(state.runId, next);
      if (state.status === "complete") return { result: state, retry: () => game.act(state.runId, next) };
    }
    throw new Error("Expected a completed run");
  }

  const first = finish(40);
  time = 50;
  expect(first.retry()).toEqual(first.result);
  time = 51;
  const second = finish();
  time = 52;
  const third = finish();
  expect(first.retry).toThrow(expect.objectContaining({ status: 404 }));
  expect(second.retry()).toEqual(second.result);
  time = 72;
  expect(third.retry).toThrow(expect.objectContaining({ status: 404 }));
});

it("confirms and advances a guest without saving a ranked result", async () => {
  const recordResult = vi.fn();
  const routes = createTomeRoutes(createTomeGame(() => fixtures), {
    resolveUser: async () => null,
    recordResult,
    getLeaderboard: async () => ({ entries: [], personalBest: null }),
  });
  let state = await (await routes.request("/runs", { method: "POST" })).json() as Snapshot;
  for (let position = 1; position <= 8; position++) {
    const question = state.question!;
    const response = await routes.request(`/runs/${state.runId}`, {
      method: "POST",
      body: JSON.stringify({ action: "confirm", questionId: question.id, choiceId: question.choices[0].id }),
    });
    expect(response.status).toBe(200);
    state = await response.json() as Snapshot;
    expect(state.answers).toHaveLength(position);
    if (position < 8) {
      expect(state).toMatchObject({ status: "question", position: position + 1 });
      expect(state.question?.id).not.toBe(question.id);
      expect(state.answers.every((answer) => !("artUrl" in answer))).toBe(true);
    }
  }
  expect(state).toMatchObject({ status: "complete", question: null });
  expect(state.answers.every(({ artUrl }) => !!artUrl)).toBe(true);
  expect(recordResult).not.toHaveBeenCalled();
});

it("binds atomic confirmations to their account and retries a failed save with the server score", async () => {
  const recordResult = vi.fn(async (_runId: string, _userId: string, _score: number) => {});
  const getLeaderboard = vi.fn(async (_userId: string | null) => ({ entries: [], personalBest: null }));
  const testApp = createTomeRoutes(createTomeGame(() => fixtures, { maxRuns: 1 }), {
    resolveUser: async (headers) => {
      const token = headers.get("Authorization");
      return token === "Bearer player" ? "player" : token === "Bearer other" ? "other" : null;
    },
    recordResult,
    getLeaderboard,
  });
  const headers = { Authorization: "Bearer player" };
  let startWhileSaving: number | undefined;
  recordResult.mockImplementationOnce(async () => {
    startWhileSaving = (await testApp.request("/runs", { method: "POST", headers })).status;
    throw new Error("Database unavailable");
  });
  expect((await testApp.request("/runs", { method: "POST", headers: { Authorization: "invalid" } })).status).toBe(401);
  expect((await testApp.request("/leaderboard")).status).toBe(200);
  expect((await testApp.request("/leaderboard", { headers })).status).toBe(200);
  expect(getLeaderboard.mock.calls).toEqual([[null], ["player"]]);

  let state = await (await testApp.request("/runs", { method: "POST", headers })).json() as Snapshot;
  function act(action: "confirm" | "replace", choiceId?: string, auth: Record<string, string> = headers) {
    return testApp.request(`/runs/${state.runId}`, {
      method: "POST",
      headers: auth,
      body: JSON.stringify({ action, questionId: state.question!.id, choiceId, score: 0 }),
    });
  }

  expect((await act("confirm", state.question!.choices[0].id, {})).status).toBe(404);
  expect((await act("confirm", state.question!.choices[0].id, { Authorization: "Bearer other" })).status).toBe(404);
  const replacedArt = state.question!.artUrl;
  const replacement = await act("replace");
  expect(replacement.status).toBe(200);
  state = await replacement.json() as Snapshot;
  expect(state).toMatchObject({ position: 1, answers: [] });
  expect(state.question?.artUrl).not.toBe(replacedArt);

  const reviewedArt: string[] = [];
  for (let i = 0; i < 8; i++) {
    const question = state.question!;
    reviewedArt.push(question.artUrl);
    const correct = fixtures.find(({ artUrl }) => artUrl === question.artUrl)!.facts[0].answer;
    const choice = question.choices.find(({ label }) => label === correct)!;
    const other = question.choices.find(({ id }) => id !== choice.id)!;
    if (i === 0) expect((await act("confirm", state.runId)).status).toBe(400);
    if (i === 7) {
      expect((await act("confirm", choice.id)).status).toBe(503);
      expect(startWhileSaving).toBe(201);
      expect((await act("confirm", choice.id, { Authorization: "Bearer other" })).status).toBe(404);
      expect((await act("confirm", other.id)).status).toBe(409);
    }
    const [first, replay] = await Promise.all([act("confirm", choice.id), act("confirm", choice.id)]);
    expect(first.status).toBe(200);
    const next = await first.json() as Snapshot;
    expect(replay.status).toBe(200);
    expect(await replay.json()).toEqual(next);
    if (i < 7) {
      expect(next).toMatchObject({ status: "question", position: i + 2, score: i + 1 });
      expect(next.answers).toHaveLength(i + 1);
      expect(next.answers.at(-1)).toMatchObject({ correct, selected: correct });
      expect(next.answers.at(-1)).not.toHaveProperty("artUrl");
      expect((await act("confirm", other.id)).status).toBe(409);
      expect(recordResult).not.toHaveBeenCalled();
    }
    state = next;
  }
  expect(state).toMatchObject({ status: "complete", score: 8 });
  expect(state.answers.map(({ artUrl }) => artUrl)).toEqual(reviewedArt);
  expect(reviewedArt).not.toContain(replacedArt);
  expect(recordResult.mock.calls).toEqual(Array.from({ length: 3 }, () => [state.runId, "player", 8]));
});
