import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it, vi } from "vitest";
import type {
  PitchPerfectEngineAction, PitchPerfectLeaderboardResponse, PitchPerfectPuzzleListResponse, PitchPerfectRun,
} from "@gac/shared/pitch-perfect";
import { prisma } from "@/lib/prisma";
import { issueGuestSession } from "@/server/auth/guest-session";
import { getPitchPerfectPuzzle } from "@/server/pitch-perfect/content";
import { PITCH_PERFECT_PUZZLES } from "@/server/pitch-perfect/content/puzzles";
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
function user() {
  const userId = randomUUID();
  users.add(userId);
  return { userId, headers: { authorization: `Bearer ${userId}` } };
}

type Headers = Record<string, string>;
const request = (path: string, headers: Headers = {}, body?: object) => app.request(
  `/api/pitch-perfect${path}`,
  body === undefined ? { headers } : {
    method: "POST", headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify(body),
  },
);
const entry = (id: string) => PITCH_PERFECT_PUZZLES.find((puzzle) => puzzle.id === id)!;

async function start(headers: Headers, puzzleId: string, restart = false, status = 201): Promise<PitchPerfectRun> {
  const response = await request("/runs", headers, { requestId: randomUUID(), puzzleId, restart });
  expect(response.status).toBe(status);
  return response.json() as Promise<PitchPerfectRun>;
}

async function act(run: PitchPerfectRun, headers: Headers, action: object, status = 200) {
  const response = await request(`/runs/${run.runId}/actions`, headers, { requestId: randomUUID(), expectedRevision: run.revision, action });
  expect(response.status, JSON.stringify(action)).toBe(status);
  return response.json() as Promise<PitchPerfectRun>;
}

/** Plays a certified trace through HTTP, performing Kano's look whenever it is the only offer. */
async function playTrace(run: PitchPerfectRun, headers: Headers, trace: PitchPerfectEngineAction[]) {
  for (const action of trace) {
    if (run.status === "active" && run.legalActions[0]?.kind === "look") run = await act(run, headers, { kind: "look" });
    run = await act(run, headers, action);
  }
  if (run.status !== "complete") throw new Error("Expected a completed run.");
  return run.result;
}

const perfect = async (headers: Headers, id: string) => playTrace(await start(headers, id), headers, entry(id).solutions[0]!);
const finishNow = async (headers: Headers, id: string) => playTrace(await start(headers, id), headers, [{ kind: "finish" }]);

afterAll(async () => {
  await prisma.pitchPerfectRun.deleteMany({ where: { ownerKey: { in: [...guests] } } });
  await prisma.user.deleteMany({ where: { id: { in: [...users] } } });
  await prisma.$disconnect();
});

describe("Pitch Perfect HTTP and PostgreSQL", () => {
  it("creates, resumes, restarts and exactly replays starts, one active run per owner and puzzle", async () => {
    const headers = guest();
    const body = { requestId: randomUUID(), puzzleId: "ira-01-finish-last", restart: false };
    const starts = await Promise.all([request("/runs", headers, body), request("/runs", headers, body)]);
    expect(starts.map((response) => response.status).sort()).toEqual([200, 201]);
    const [first, retry] = await Promise.all(starts.map((response) => response.json() as Promise<PitchPerfectRun>));
    expect(retry).toEqual(first);
    expect(first).toMatchObject({ status: "active", revision: 0, actionCount: 0, puzzle: { puzzleId: "ira-01-finish-last" } });
    expect(JSON.stringify(first)).not.toMatch(/"(maximum|solutions|inputHash|puzzleKey)"/);

    const resumed = await start(headers, "ira-01-finish-last", false, 200);
    expect(resumed.runId).toBe(first.runId);
    const stored = await prisma.pitchPerfectRun.findUniqueOrThrow({ where: { id: first.runId } });
    expect(stored).toMatchObject({ puzzleKey: getPitchPerfectPuzzle("ira-01-finish-last")!.puzzleKey, schemaVersion: "1", maximum: entry("ira-01-finish-last").maximum });
    await expect(prisma.pitchPerfectRun.create({
      data: {
        ownerKey: stored.ownerKey, startRequestId: randomUUID(), puzzleId: stored.puzzleId, puzzleKey: stored.puzzleKey,
        schemaVersion: stored.schemaVersion, rulesProfile: stored.rulesProfile, maximum: stored.maximum,
        puzzle: {}, state: {}, lookedAt: [], status: "active",
      },
    })).rejects.toMatchObject({ code: "P2002" });

    const restarted = await start(headers, "ira-01-finish-last", true);
    expect(restarted.runId).not.toBe(first.runId);
    expect(await (await request(`/runs/${first.runId}`, headers)).json()).toMatchObject({ status: "abandoned", revision: 1 });
    expect(await (await request("/runs", headers, body)).json()).toEqual(first);
    expect((await request("/runs", headers, { ...body, puzzleId: "ira-02-blue-budget" })).status).toBe(409);
    expect((await start(headers, "not-a-puzzle", false, 404))).toMatchObject({ code: "not_found" });
    for (const invalid of [{ ...body, restart: "no" }, { requestId: body.requestId, puzzleId: body.puzzleId }, { ...body, maximum: 1 }]) {
      expect((await request("/runs", headers, invalid)).status).toBe(400);
    }
    expect((await request(`/runs/${first.runId}`, guest())).status).toBe(404);
    expect((await request(`/runs/${first.runId}`, { ...headers, authorization: "Bearer invalid" })).status).toBe(401);
    expect((await request(`/runs/${first.runId}`, { ...headers, authorization: "malformed" })).status).toBe(401);
  });

  it("replays a resuming start exactly, even after that run finishes, and rejects reuse with another payload", async () => {
    // Regression: a start that resumed an active run used to leave no trace of its request ID.
    const { userId, headers } = user();
    const puzzleId = "ira-01-finish-last";
    const where = { userId_puzzleKey: { userId, puzzleKey: getPitchPerfectPuzzle(puzzleId)!.puzzleKey } };
    const created = await start(headers, puzzleId);
    const body = { requestId: randomUUID(), puzzleId, restart: false };
    const resumeResponse = await request("/runs", headers, body);
    expect(resumeResponse.status).toBe(200);
    const resumed = await resumeResponse.json() as PitchPerfectRun;
    expect(resumed).toMatchObject({ runId: created.runId, status: "active" });

    const done = await act(resumed, headers, { kind: "finish" });
    expect(done.status).toBe("complete");
    const retry = await request("/runs", headers, body);
    expect(retry.status).toBe(200);
    expect(await retry.json()).toEqual(resumed);
    expect(await prisma.pitchPerfectRun.count({ where: { userId, puzzleId } })).toBe(1);
    expect(await prisma.pitchPerfectStat.findUnique({ where })).toMatchObject({ attempts: 1 });

    for (const reused of [{ ...body, restart: true }, { ...body, puzzleId: "ira-02-blue-budget" }]) {
      const response = await request("/runs", headers, reused);
      expect(response.status).toBe(409);
      expect(await response.json()).toMatchObject({ code: "conflict" });
    }
    const next = await start(headers, puzzleId);
    expect((await request(`/runs/${next.runId}/actions`, headers, { requestId: body.requestId, expectedRevision: 0, action: { kind: "finish" } })).status).toBe(409);
    expect(await prisma.pitchPerfectRun.count({ where: { userId, puzzleId } })).toBe(2);
    expect(await prisma.pitchPerfectStat.findUnique({ where })).toMatchObject({ attempts: 2 });
  });

  it("applies legal actions and rejects illegal, stale, forged and replayed requests without partial mutation", async () => {
    const headers = guest();
    const run = await start(headers, "ira-01-finish-last");
    if (run.status !== "active") throw new Error("Expected an active run.");
    const legal = run.legalActions.find((action) => action.kind === "play")!;
    const path = `/runs/${run.runId}/actions`;
    const snapshot = async () => prisma.pitchPerfectRun.findUniqueOrThrow({ where: { id: run.runId }, include: { commands: true } });
    const before = await snapshot();

    const { mode: _mode, ...omitted } = legal as PitchPerfectEngineAction;
    for (const action of [{ kind: "not-an-action" }, { kind: "look" }, omitted, { ...legal, card: "c99" }]) {
      const response = await request(path, headers, { requestId: randomUUID(), expectedRevision: 0, action });
      expect(response.status).toBe(409);
      expect(await response.json()).toMatchObject({ code: "conflict" });
    }
    for (const forged of [
      { requestId: randomUUID(), expectedRevision: 0, action: legal, score: 99 },
      { requestId: randomUUID(), expectedRevision: 0, action: { ...legal, damage: 99 } },
      { requestId: randomUUID(), expectedRevision: 0, action: { ...legal, pitch: "c1" } },
      { requestId: randomUUID(), expectedRevision: 0, action: { ...legal, card: "C1 " } },
      { requestId: randomUUID(), expectedRevision: -1, action: legal },
      { requestId: "not-a-uuid", expectedRevision: 0, action: legal },
      { requestId: randomUUID(), expectedRevision: 0, state: { terminal: true }, action: legal },
    ]) {
      expect((await request(path, headers, forged)).status).toBe(400);
    }
    expect((await request(path, headers, { requestId: (await snapshot()).startRequestId, expectedRevision: 0, action: legal })).status).toBe(409);
    expect(await snapshot()).toEqual(before);

    const body = { requestId: randomUUID(), expectedRevision: 0, action: legal };
    const competing = await Promise.all([body, { ...body, requestId: randomUUID() }].map(async (input) => ({
      input, response: await request(path, headers, input),
    })));
    expect(competing.map(({ response }) => response.status).sort()).toEqual([200, 409]);
    const winner = competing.find(({ response }) => response.status === 200)!;
    const applied = await winner.response.json() as PitchPerfectRun;
    expect(applied).toMatchObject({ revision: 1, actionCount: 1, status: "active" });
    expect(await (await request(path, headers, winner.input)).json()).toEqual(applied);
    expect((await request(path, headers, { ...winner.input, action: { kind: "finish" } })).status).toBe(409);

    const afterApplied = await snapshot();
    const stale = await request(path, headers, { requestId: randomUUID(), expectedRevision: 0, action: { kind: "finish" } });
    expect(stale.status).toBe(409);
    expect(await snapshot()).toEqual(afterApplied);
    expect(await (await request(`/runs/${run.runId}`, headers)).json()).toEqual(applied);
    expect((await request(`/results/${run.runId}`, headers)).status).toBe(404);
    expect((await request(`/runs/${run.runId}/actions`, guest(), { requestId: randomUUID(), expectedRevision: 1, action: { kind: "finish" } })).status).toBe(404);
  });

  it("computes the final result on the server from the pinned maximum", async () => {
    const headers = guest();
    const id = "ira-02-blue-budget";
    const { maximum } = entry(id);
    let run = await start(headers, id);
    for (const action of entry(id).solutions[0]!.slice(0, -1)) run = await act(run, headers, action);
    expect(run.status).toBe("active");
    expect(JSON.stringify(run)).not.toMatch(/"(maximum|solutions)"/);
    // A tampered stored maximum is what the server scores against: the client has no say.
    await prisma.pitchPerfectRun.update({ where: { id: run.runId }, data: { maximum: maximum + 5 } });
    const done = await act(run, headers, entry(id).solutions[0]!.at(-1)!);
    if (done.status !== "complete") throw new Error("Expected a completed run.");
    expect(done.result).toMatchObject({ completed: true, perfect: false, score: maximum, maximum: maximum + 5, recorded: false });
    expect(await (await request(`/results/${run.runId}`, headers)).json()).toEqual(done.result);
    expect((await request(`/results/${run.runId}`, guest())).status).toBe(404);
    expect((await act(done, headers, { kind: "finish" }, 409))).toMatchObject({ code: "conflict" });

    const optimal = await perfect(headers, id);
    expect(optimal).toMatchObject({ completed: true, perfect: true, score: maximum, maximum, damage: maximum, breakdown: null });
    const minimum = PITCH_PERFECT_PUZZLES.find(({ puzzle }) => puzzle.objective.type === "MINIMUM_DAMAGE")!;
    expect(await finishNow(headers, minimum.id)).toMatchObject({ completed: false, perfect: false, score: 0 });
    const value = PITCH_PERFECT_PUZZLES.find(({ puzzle }) => puzzle.objective.type === "MAXIMUM_VALUE")!;
    expect(await perfect(headers, value.id)).toMatchObject({
      completed: true, perfect: true, score: value.maximum, breakdown: expect.objectContaining({ total: value.maximum }),
    });
  });

  it("never sends face-down deck identities: Dash I/O top inspection and Kano's look", async () => {
    const headers = guest();
    const io = entry("iii-io-56-permission-and-crank");
    const [top, second] = io.puzzle.initial.deck;
    const dash = await start(headers, io.id);
    expect(dash.state.deck).toEqual([top, null]);
    expect(dash.state.cards).toHaveProperty(top!);
    expect(JSON.stringify(dash)).not.toContain(`"${second}"`);
    expect(JSON.stringify(dash)).not.toContain(`"${io.puzzle.cards[second!]}"`);

    const kano = entry("kano-13-beyond-one-action");
    let run = await start(headers, kano.id);
    let looked = false;
    for (const action of kano.solutions[0]!) {
      if (run.status === "active" && run.legalActions[0]?.kind === "look") {
        const hidden = run.state.deck.length;
        expect(run.legalActions).toEqual([{ kind: "look" }]);
        expect(run.state.deck).toEqual(Array(hidden).fill(null));
        expect((await act(run, headers, { kind: "resolve", banish: true }, 409))).toMatchObject({ code: "conflict" });
        // Regression: a look carrying an extra field is not the offered action and writes nothing.
        const before = await prisma.pitchPerfectRun.findUniqueOrThrow({ where: { id: run.runId }, include: { commands: true } });
        expect((await act(run, headers, { kind: "look", crank: false }, 409))).toMatchObject({ code: "conflict" });
        expect(await prisma.pitchPerfectRun.findUniqueOrThrow({ where: { id: run.runId }, include: { commands: true } })).toEqual(before);
        run = await act(run, headers, { kind: "look" });
        expect(run.state.deck[0]).not.toBeNull();
        expect(run.state.cards).toHaveProperty(run.state.deck[0]!);
        looked = true;
      }
      run = await act(run, headers, action);
    }
    expect(looked).toBe(true);
    expect(run.status).toBe("complete");
  });

  it("records guests' results only, and authenticated stats and bests per puzzle revision", async () => {
    const guestHeaders = guest();
    const guestResult = await perfect(guestHeaders, "ira-01-finish-last");
    expect(guestResult.recorded).toBe(false);
    expect(await prisma.pitchPerfectResult.findUnique({ where: { runId: guestResult.runId } })).toMatchObject({ userId: null, perfect: true });
    expect(await (await request("/leaderboards", guestHeaders)).json()).toMatchObject({ personalBest: null });

    const { userId, headers } = user();
    const puzzleKey = getPitchPerfectPuzzle("ira-01-finish-last")!.puzzleKey;
    const first = await finishNow(headers, "ira-01-finish-last");
    expect(first).toMatchObject({ recorded: true, completed: true, perfect: false });
    expect(await prisma.pitchPerfectBest.findUnique({ where: { userId_puzzleKey: { userId, puzzleKey } } }))
      .toMatchObject({ runId: first.runId, perfect: false, attempts: 1 });
    const second = await perfect(headers, "ira-01-finish-last");
    await perfect(headers, "ira-01-finish-last");
    expect(await prisma.pitchPerfectStat.findUnique({ where: { userId_puzzleKey: { userId, puzzleKey } } }))
      .toMatchObject({ attempts: 3, completions: 3, perfects: 2, bestScore: second.score });
    expect(await prisma.pitchPerfectBest.findUnique({ where: { userId_puzzleKey: { userId, puzzleKey } } }))
      .toMatchObject({ runId: second.runId, perfect: true, attempts: 2, achievedAt: new Date(second.completedAt) });
  });

  it("lists the catalog for anyone, with progress and active runs only for authenticated players", async () => {
    const list = async (headers: Headers = {}) => {
      const response = await request("/puzzles", headers);
      expect(response.status).toBe(200);
      expect(response.headers.get("cache-control")).toBe("no-store");
      return response.json() as Promise<PitchPerfectPuzzleListResponse>;
    };
    const anonymous = await list();
    expect(anonymous.puzzles.map((puzzle) => puzzle.puzzleId)).toEqual(PITCH_PERFECT_PUZZLES.map((puzzle) => puzzle.id));
    expect(anonymous.puzzles.every((puzzle) => puzzle.progress === null)).toBe(true);
    expect(anonymous.heroes["kano-dracai-of-aether"]).toMatchObject({ name: expect.stringContaining("Kano"), types: ["Hero"] });
    const serialized = JSON.stringify(anonymous);
    for (const hidden of ["maximum", "inputHash", "puzzleKey", "solutions"]) expect(serialized).not.toContain(`"${hidden}"`);

    const guestHeaders = guest();
    await start(guestHeaders, "ira-03-borrowed-tempo");
    expect((await list(guestHeaders)).puzzles.every((puzzle) => puzzle.progress === null)).toBe(true);

    const { headers } = user();
    await perfect(headers, "ira-01-finish-last");
    await finishNow(headers, "dash-08-neutralized-pressure");
    await finishNow(headers, "ira-02-blue-budget");
    const active = await start(headers, "ira-03-borrowed-tempo");
    const byId = new Map((await list(headers)).puzzles.map((puzzle) => [puzzle.puzzleId, puzzle.progress]));
    expect(byId.get("ira-01-finish-last")).toEqual({ activeRunId: null, attempts: 1, completed: true, perfect: true });
    expect(byId.get("dash-08-neutralized-pressure")).toEqual({ activeRunId: null, attempts: 1, completed: false, perfect: false });
    expect(byId.get("ira-02-blue-budget")).toEqual({ activeRunId: null, attempts: 1, completed: true, perfect: false });
    expect(byId.get("ira-03-borrowed-tempo")).toEqual({ activeRunId: active.runId, attempts: 1, completed: false, perfect: false });
    expect(byId.get("ira-04-strike-fork")).toEqual({ activeRunId: null, attempts: 0, completed: false, perfect: false });
    expect((await request("/puzzles", { authorization: "Bearer" })).status).toBe(401);
  });

  it("ranks by Pitch Perfect count, then completions, then attempts, then the earliest standing", async () => {
    const [p1, p2, p3] = ["ira-01-finish-last", "ira-02-blue-budget", "ira-03-borrowed-tempo"];
    const players = { a: user(), b: user(), c: user(), e: user(), d: user(), stale: user() };
    const { a, b, c, d, e, stale } = players;
    await perfect(a.headers, p1); await perfect(a.headers, p2);
    await perfect(b.headers, p1); await finishNow(b.headers, p2); await finishNow(b.headers, p3);
    await perfect(c.headers, p1); await finishNow(c.headers, p2);
    await perfect(e.headers, p1); await finishNow(e.headers, p2);
    // D restarts p2 once, so its completed puzzles took one more attempt than C's.
    await perfect(d.headers, p1); await start(d.headers, p2);
    await playTrace(await start(d.headers, p2, true), d.headers, [{ kind: "finish" }]);

    // A completion recorded against a retired revision of a puzzle never counts.
    const retired = await perfect(stale.headers, p1);
    await prisma.pitchPerfectResult.update({ where: { runId: retired.runId }, data: { puzzleKey: "ira-01-finish-last:retired:0" } });
    await prisma.pitchPerfectBest.update({
      where: { userId_puzzleKey: { userId: stale.userId, puzzleKey: retired.puzzleKey } },
      data: { puzzleKey: "ira-01-finish-last:retired:0" },
    });

    const standing = async ({ headers }: { headers: Headers }) => {
      const board = await (await request("/leaderboards?limit=1", headers)).json() as PitchPerfectLeaderboardResponse;
      return board.personalBest;
    };
    const [ra, rb, rc, re, rd, rs] = await Promise.all([a, b, c, e, d, stale].map(standing));
    expect(rs).toBeNull();
    expect(ra).toMatchObject({ userId: a.userId, pitchPerfect: 2, completed: 2, attempts: 2 });
    expect(rb).toMatchObject({ pitchPerfect: 1, completed: 3, attempts: 3 });
    expect(rc).toMatchObject({ pitchPerfect: 1, completed: 2, attempts: 2 });
    expect(re).toMatchObject({ pitchPerfect: 1, completed: 2, attempts: 2 });
    expect(rd).toMatchObject({ pitchPerfect: 1, completed: 2, attempts: 3 });
    expect(new Date(rc!.reachedAt) < new Date(re!.reachedAt)).toBe(true);
    const ranks = [ra, rb, rc, re, rd].map((row) => row!.rank);
    expect(ranks).toEqual([...ranks].sort((x, y) => x - y));
    expect(new Set(ranks).size).toBe(5);

    const page = await (await request("/leaderboards?limit=100")).json() as PitchPerfectLeaderboardResponse;
    const mine = page.entries.filter((row) => [a, b, c, e, d].some(({ userId }) => userId === row.userId)).map((row) => row.userId);
    if (mine.length === 5) expect(mine).toEqual([a, b, c, e, d].map(({ userId }) => userId));
    expect(page.contentVersion).toMatch(/^[0-9a-f]{16}$/);
    for (const query of ["limit=0", "limit=101", "offset=-1", "limit=abc"]) expect((await request(`/leaderboards?${query}`)).status).toBe(400);
  });
});

