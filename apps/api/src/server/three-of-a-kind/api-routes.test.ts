import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Prisma, ThreeOfAKindRun } from "@/generated/prisma/client";
import type { SnapshotCard } from "./api-catalog";
import type { StoredGridDefinition } from "./api-pool";
import type { PublicRun } from "./api-view";

const fake = vi.hoisted(() => ({
  runs: new Map<string, ThreeOfAKindRun>(),
  commands: new Map<string, { payloadHash: string; response: Prisma.JsonValue }>(),
  events: vi.fn(),
  result: vi.fn(),
  stat: vi.fn(),
  best: vi.fn(async () => 1),
  grid: vi.fn(),
  solve: vi.fn(),
  mutex: Promise.resolve() as Promise<unknown>,
}));

vi.mock("@/server/auth/supabase-jwt", () => ({
  verifySupabaseAccessToken: async (token: string) => token === "valid" ? { sub: memberId } : null,
}));
vi.mock("@/server/auth/ensure-local-user", () => ({ ensureLocalUserForAuth: async () => {} }));
vi.mock("./api-catalog", () => ({
  getCurrentCatalog: () => ({ hash: "current-catalog", pool: { solveByIds: fake.solve } }),
  readRunCatalog: (hash: string) => {
    expect(hash).toBe("saved-catalog");
    return Promise.resolve(cards);
  },
}));
vi.mock("./api-pool", () => ({ takeThreeOfAKindGrid: fake.grid }));
vi.mock("@/lib/prisma", () => {
  type Filter = { id?: string; ownerKey?: string; status?: string; revision?: number; state?: { equals: string } };
  const matches = (row: ThreeOfAKindRun, { state, ...where }: Filter) =>
    Object.entries(where).every(([key, value]) => row[key as keyof ThreeOfAKindRun] === value) &&
    (!state || (row.state as { feasibility: string }).feasibility === state.equals);
  const tx = {
    $queryRaw: async (query: TemplateStringsArray, id: string, ownerKey: string) => {
      if (query.join("").includes("rank() OVER")) return [{ rank: 1 }];
      const row = fake.runs.get(id);
      return row?.ownerKey === ownerKey ? [{ id }] : [];
    },
    $executeRaw: fake.best,
    threeOfAKindRun: {
      findUniqueOrThrow: async ({ where }: { where: { id: string } }) => structuredClone(fake.runs.get(where.id)),
      findFirst: async ({ where }: { where: Filter }) => structuredClone([...fake.runs.values()]
        .filter((row) => matches(row, where))
        .sort((a, b) => (b.completedAt?.getTime() ?? Infinity) - (a.completedAt?.getTime() ?? Infinity))[0]),
      createMany: async ({ data }: { data: ThreeOfAKindRun }) => {
        if ([...fake.runs.values()].some((row) => row.ownerKey === data.ownerKey &&
          (row.status === "ACTIVE" || row.gridId === data.gridId))) return { count: 0 };
        fake.runs.set(data.id, { ...structuredClone(data), updatedAt: data.startedAt, completedAt: null });
        return { count: 1 };
      },
      updateMany: async ({ where, data }: { where: Filter; data: Partial<ThreeOfAKindRun> }) => {
        const row = fake.runs.get(where.id!);
        if (!row || !matches(row, where)) return { count: 0 };
        fake.runs.set(row.id, { ...row, ...structuredClone(data) });
        return { count: 1 };
      },
    },
    threeOfAKindCommand: {
      findUnique: async ({ where: { runId_requestId } }: { where: { runId_requestId: { runId: string; requestId: string } } }) =>
        fake.commands.get(`${runId_requestId.runId}:${runId_requestId.requestId}`),
      create: async ({ data }: { data: { runId: string; requestId: string; payloadHash: string; response: Prisma.JsonValue } }) => {
        fake.commands.set(`${data.runId}:${data.requestId}`, data);
      },
    },
    threeOfAKindEvent: { create: fake.events },
    threeOfAKindResult: { create: fake.result },
    threeOfAKindStat: { upsert: fake.stat },
  };
  return { prisma: {
    ...tx,
    $transaction: <T>(operation: (client: typeof tx) => Promise<T>) => {
      const result = fake.mutex.then(() => operation(tx));
      fake.mutex = result.catch(() => undefined);
      return result;
    },
  } };
});

const memberId = "00000000-0000-4000-8000-000000000001";
const gridId = "00000000-0000-4000-8000-000000000002";
const nextGridId = "00000000-0000-4000-8000-000000000003";
const guest = { "x-guest-id": "owner-guest" };
const member = { authorization: "Bearer valid" };
const number = (value: number) => ({ kind: "number", value } as const);
function variant(id: string, canonicalName: string, pitch: number, cls = "Ranger"): SnapshotCard {
  return {
    id, canonicalName, nameKey: canonicalName.toLowerCase(), pitch: number(pitch), pitchLabel: String(pitch),
    classes: [cls], talents: [], types: ["Action"], subtypes: ["Arrow"], cost: number(0), defense: number(3), attack: number(2),
    cardIdentifier: id, printingIdentifier: `${id}-printing`, imageUrl: `https://example.test/${id}.jpg`, set: "Fixture",
  };
}
const cards = Object.fromEntries([
  variant("arc-blue", "Arc Spark", 3),
  { ...variant("arc-blue-reprint", "Arc Spark", 3), cardIdentifier: "arc-blue" },
  variant("arc-red", "Arc Spark", 1),
  variant("wrong", "Arc Wrong", 1, "Warrior"),
  ...Array.from({ length: 8 }, (_, index) => variant(`arrow-${index}`, `Arrow ${index}`, 3)),
].map((card) => [card.id, card]));
const domain = ["arc-blue", ...Array.from({ length: 8 }, (_, index) => `arrow-${index}`)];
const definition: StoredGridDefinition = {
  definition: {
    size: 3,
    rows: Array(3).fill({ scope: "CELL", version: 1, type: "category", attribute: "class", value: "Ranger" }),
    columns: Array(3).fill({ scope: "CELL", version: 1, type: "number", attribute: "pitch", operator: "eq", value: 3 }),
    lines: [],
  },
  domainIds: Array(9).fill(domain), witnessIds: domain, rarity: Array(9).fill("common"),
};

const base = "/api/three-of-a-kind";
const appPromise = import("./api-routes").then(({ threeOfAKindRoutes }) => new Hono().route(base, threeOfAKindRoutes));
async function request(path: string, headers: Record<string, string> = guest, body?: unknown) {
  return (await appPromise).request(`${base}${path}`, {
    headers: { ...headers, "Content-Type": "application/json" },
    method: body === undefined ? "GET" : "POST", body: body === undefined ? undefined : JSON.stringify(body),
  });
}
async function start(headers: Record<string, string> = guest) {
  const response = await request("/runs", headers, { size: 3, difficulty: "EASY" });
  expect(response.status).toBe(201);
  return response.json() as Promise<PublicRun>;
}
const action = (game: PublicRun, body: object, headers: Record<string, string> = guest) =>
  request(`/runs/${game.runId}/actions`, headers, { requestId: randomUUID(), expectedRevision: game.revision, ...body });

beforeEach(() => {
  fake.runs.clear();
  fake.commands.clear();
  vi.clearAllMocks();
  fake.grid.mockResolvedValue({ id: gridId, catalogHash: "saved-catalog", constraintVersion: 1, difficultyRating: 57, definition });
  fake.solve.mockImplementation(async (_input, { revision }) => ({ revision, result: { status: "SAT" } }));
});

describe("Three of a Kind API", () => {
  it("serves an owned run by id and keeps solution data private", async () => {
    expect((await request("/runs", { ...guest, authorization: "Bearer invalid" }, { size: 3, difficulty: "EASY" })).status).toBe(401);
    const initial = await start();
    expect(initial).toMatchObject({ status: "ACTIVE", revision: 0, score: 3000, result: null });
    expect(fake.runs.get(initial.runId)?.snapshot).toMatchObject({ difficultyRating: 57 });
    expect(initial.assistance?.candidateCounts).toEqual(Array(9).fill(9));
    expect(JSON.stringify(initial)).not.toMatch(/snapshot|domain|witness|arc-blue|saved-catalog/);
    expect((await request("/runs", guest, { size: 3, difficulty: "EASY", practice: true })).status).toBe(400);
    expect(await (await request(`/runs/${initial.runId}`)).json()).toMatchObject({ runId: initial.runId, status: "ACTIVE" });
    expect((await request("/runs")).status).toBe(404);
    const outsider = { "x-guest-id": "other-guest" };
    expect((await request(`/runs/${initial.runId}`, outsider)).status).toBe(404);
    expect((await action(initial, { action: "abandon" }, outsider)).status).toBe(404);
  });

  it("keeps a terminal result readable by id after a new game starts", async () => {
    const initial = await start();
    const abandoned = await action(initial, { action: "abandon" });
    expect(abandoned.status).toBe(200);
    expect(await (await request(`/runs/${initial.runId}`)).json()).toMatchObject({ runId: initial.runId, status: "ABANDONED" });
    fake.grid.mockResolvedValueOnce({ id: nextGridId, catalogHash: "saved-catalog", constraintVersion: 1, difficultyRating: 58, definition });
    const next = await start();
    expect(await (await request(`/runs/${next.runId}`)).json()).toMatchObject({ runId: next.runId, status: "ACTIVE" });
    expect(await (await request(`/runs/${initial.runId}`)).json()).toMatchObject({ runId: initial.runId, status: "ABANDONED" });
  });

  it("ends an unfinished grid as abandoned when its owner starts another instead of restoring it", async () => {
    const left = await start();
    fake.grid.mockResolvedValueOnce({ id: nextGridId, catalogHash: "saved-catalog", constraintVersion: 1, difficultyRating: 58, definition });
    const next = await start();
    expect(next.runId).not.toBe(left.runId);
    expect(await (await request(`/runs/${left.runId}`)).json()).toMatchObject({ status: "ABANDONED" });
    expect(await (await request(`/runs/${next.runId}`)).json()).toMatchObject({ status: "ACTIVE", revision: 0 });
    expect((await request(`/runs/${left.runId}`, { "x-guest-id": "other-guest" })).status).toBe(404);
  });

  it("reselects after a concurrent start consumes the chosen grid", async () => {
    const first = await start();
    await action(first, { action: "abandon" });
    fake.grid.mockResolvedValueOnce({ id: gridId, catalogHash: "saved-catalog", constraintVersion: 1, difficultyRating: 57, definition });
    fake.grid.mockResolvedValueOnce({ id: nextGridId, catalogHash: "saved-catalog", constraintVersion: 1, difficultyRating: 58, definition });
    const next = await start();
    expect(fake.runs.get(next.runId)?.gridId).toBe(nextGridId);
  });

  it("searches only saved names and excludes canonical names placed on other cells", async () => {
    const initial = await start();
    const path = `/runs/${initial.runId}/search`;
    expect(await (await request(`${path}?cell=0&q=ar`)).json()).toEqual({ results: [], current: null });
    expect(await (await request(`${path}?cell=0&q=ranger`)).json()).toEqual({ results: [], current: null });
    const { results } = await (await request(`${path}?cell=0&q=ARC`)).json() as {
      results: { name: string; variants: { id: string; pitchLabel: string }[] }[];
    };
    expect(results.map(({ name }) => name)).toEqual(["Arc Spark", "Arc Wrong"]);
    expect(results[0]!.variants).toMatchObject([{ id: "arc-red", pitchLabel: "Red" }, { id: "arc-blue", pitchLabel: "Blue" }]);
    expect(results[0]!.variants[0]).not.toHaveProperty("classes");
    await action(initial, { action: "place", cell: 0, variantId: "arc-blue" });
    expect(await (await request(`${path}?cell=1&q=arc`)).json()).toMatchObject({ results: [{ name: "Arc Wrong" }] });
    expect(await (await request(`${path}?cell=0&q=arc`)).json()).toMatchObject({
      results: [{ name: "Arc Wrong" }],
      current: { name: "Arc Spark", currentVariantId: "arc-blue", variants: [{ id: "arc-red" }, { id: "arc-blue", current: true }] },
    });
    expect(await (await request(`${path}?cell=0`)).json()).toMatchObject({ results: [], current: { name: "Arc Spark" } });
    expect(await (await action(initial, { expectedRevision: 1, action: "place", cell: 0, variantId: "arc-blue-reprint" })).json())
      .toMatchObject({ score: 3000, revision: 1, feedback: { kind: "no-op" } });
    expect(fake.commands.size).toBe(1);
  });

  it("charges one error on duplicate concurrent retries and rejects changed payloads and stale revisions", async () => {
    const initial = await start();
    const wrong = { action: "place", cell: 0, variantId: "wrong", expectedRevision: 0, requestId: randomUUID() };
    const [first, retry] = await Promise.all([action(initial, wrong), action(initial, wrong)]);
    const response = await first.json();
    expect(response).toMatchObject({ score: 2800, errors: 1, revision: 1, feedback: { kind: "invalid", actualDeduction: 200 } });
    expect(await retry.json()).toEqual(response);
    expect(fake.events).toHaveBeenCalledTimes(1);
    expect((await action(initial, { ...wrong, cell: 1 })).status).toBe(409);
    expect((await action(initial, { ...wrong, requestId: randomUUID() })).status).toBe(409);
  });

  it("localizes a proven Easy deadlock without exposing a card answer and clears the hint after correction", async () => {
    let calls = 0;
    fake.solve.mockImplementation(async (_input, { revision }) => ({
      revision,
      result: { status: calls++ === 0 ? "UNSAT" : "SAT" },
    }));
    const initial = await start();
    const placed = await (await action(initial, { action: "place", cell: 0, variantId: "arc-blue" })).json() as PublicRun;
    expect(placed.feasibility).toBe("PENDING");
    await vi.waitFor(async () => {
      const resolved = await (await request(`/runs/${initial.runId}`)).json() as PublicRun;
      expect(resolved).toMatchObject({ feasibility: "UNSAT", assistance: { deadlockCells: [0] } });
    });
    const invalid = await (await action(placed, { action: "place", cell: 1, variantId: "wrong" })).json() as PublicRun;
    expect(invalid).toMatchObject({ feasibility: "UNSAT", assistance: { deadlockCells: [0] } });
    const corrected = await (await action(invalid, { action: "remove", cell: 0 })).json() as PublicRun;
    expect(corrected).toMatchObject({ score: invalid.score - 100, corrections: 1, feedback: { kind: "removed", actualDeduction: 100 } });
    expect(corrected.feasibility).toBe("PENDING");
    expect(corrected.assistance?.deadlockCells).toBeUndefined();
    expect(JSON.stringify(corrected)).not.toMatch(/witness|domainIds|domain:/);
  });

  it("assigns assistance by difficulty", async () => {
    const assistance = {} as Record<string, unknown>;
    for (const [index, difficulty] of ["EASY", "NORMAL", "HARD", "EXPERT"].entries()) {
      fake.grid.mockResolvedValueOnce({ id: `00000000-0000-4000-8000-00000000010${index}`, catalogHash: "saved-catalog", constraintVersion: 1, difficultyRating: 57, definition });
      const response = await request("/runs", guest, { size: 3, difficulty });
      const game = await response.json() as PublicRun;
      assistance[difficulty] = (fake.runs.get(game.runId)?.snapshot as { assistance: unknown }).assistance;
      expect((await action(game, { action: "abandon" })).status).toBe(200);
    }
    expect(assistance).toEqual({
      EASY: { initialCounts: true, updatedCounts: true, criticalCells: true, deadlockLocalization: true },
      NORMAL: { initialCounts: true, updatedCounts: true, criticalCells: false, deadlockLocalization: false },
      HARD: { initialCounts: true, updatedCounts: false, criticalCells: false, deadlockLocalization: false },
      EXPERT: { initialCounts: false, updatedCounts: false, criticalCells: false, deadlockLocalization: false },
    });
  });

  it("retries a transient completion check and ignores a reply for an older revision", async () => {
    const initial = await start();
    fake.solve.mockResolvedValueOnce({ revision: 1, result: { status: "UNKNOWN", reason: "queue-full" } });
    const first = await (await action(initial, { action: "place", cell: 0, variantId: "arc-blue" })).json() as PublicRun;
    expect(first.feasibility).toBe("PENDING");
    await vi.waitFor(async () => {
      expect(await (await request(`/runs/${initial.runId}`)).json()).toMatchObject({ revision: 1, feasibility: "SAT" });
    });
    expect(fake.solve).toHaveBeenCalledTimes(2);
    let replyOlder: () => void = () => {};
    fake.solve.mockImplementationOnce(() => new Promise((resolve) => {
      replyOlder = () => resolve({ revision: 2, result: { status: "UNSAT" } });
    }));
    const second = await (await action(first, { action: "place", cell: 1, variantId: "arrow-0" })).json() as PublicRun;
    const third = await (await action(second, { action: "place", cell: 2, variantId: "arrow-1" })).json() as PublicRun;
    expect(third.revision).toBe(3);
    replyOlder();
    await vi.waitFor(async () => {
      expect(await (await request(`/runs/${initial.runId}`)).json()).toMatchObject({ revision: 3, feasibility: "SAT" });
    });
  });

  it("records one signed-in win and keeps guest results out of records", async () => {
    async function win(headers: Record<string, string>) {
      const initial = await start(headers);
      let terminal: PublicRun = initial;
      for (const [cell, variantId] of domain.entries()) {
        const response = await action(terminal, { action: "place", cell, variantId }, headers);
        expect(response.status).toBe(200);
        terminal = await response.json() as PublicRun;
      }
      expect(terminal).toMatchObject({ status: "WON", personalBest: headers === member,
        result: { perfectGrid: true, completedCells: 9, ...(headers === member ? { rank: 1 } : {}) } });
      expect(await (await request(`/runs/${initial.runId}`, headers)).json()).toMatchObject({ status: "WON" });
    }
    await win(guest);
    await win(member);
    expect(fake.result).toHaveBeenCalledExactlyOnceWith({ data: expect.objectContaining({ userId: memberId, ranked: true, outcome: "WON", provenDeadlocks: 0 }) });
    expect(fake.stat).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      create: expect.objectContaining({ totalProvenDeadlocks: 0 }),
      update: expect.objectContaining({ totalProvenDeadlocks: { increment: 0 } }),
    }));
    expect(fake.best).toHaveBeenCalledTimes(1);
  });

  it("allows only a signed-in archive and validates start and action inputs", async () => {
    expect((await request("/stats")).status).toBe(401);
    expect((await request("/runs", guest, { size: 6, difficulty: "EASY" })).status).toBe(400);
    fake.grid.mockResolvedValueOnce(undefined);
    expect((await request("/runs", guest, { size: 3, difficulty: "EASY" })).headers.get("retry-after")).toBe("2");
    const initial = await start();
    expect((await action(initial, { requestId: "invalid", action: "abandon" })).status).toBe(400);
    expect((await action(initial, { expectedRevision: undefined, action: "abandon" })).status).toBe(400);
    expect((await action(initial, { action: "place", variantId: "constructor", cell: 0 })).status).toBe(400);
    expect((await action(initial, { action: "remove", cell: 9 })).status).toBe(400);
  });
});
