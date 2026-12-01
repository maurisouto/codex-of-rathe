import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import type { ThreeOfAKindRunState } from "@/server/three-of-a-kind/game-engine";
import { getThreeOfAKindArchive, getThreeOfAKindLeaderboard, recordThreeOfAKindResult } from "@/server/three-of-a-kind/api-results";

// Ranking, personal bests and the one-active-run index live in SQL, so unit tests with a mocked Prisma cannot cover them.
const catalogHash = `integration-${randomUUID()}`;
const userIds: string[] = [];
const gridIds: string[] = [];
const SIZE = 5;
const DIFFICULTY = "EXPERT";

async function createUser(displayName: string) {
  const user = await prisma.user.create({ data: { displayName, email: `${randomUUID()}@integration.test` } });
  userIds.push(user.id);
  return user.id;
}

// Each owner can receive a grid once, so every stored run gets its own grid.
async function createGrid() {
  const grid = await prisma.threeOfAKindGrid.create({ data: {
    fingerprint: randomUUID(), size: SIZE, difficulty: DIFFICULTY, definition: {}, catalogHash,
    constraintVersion: 1, generatorVersion: 1, difficultyRating: 0, status: "INACTIVE",
  } });
  gridIds.push(grid.id);
  return grid.id;
}

async function finish(userId: string, outcome: "WON" | "LOST" | "ABANDONED", score: number, elapsedMs: number, provenDeadlocks = 0) {
  const runId = randomUUID();
  const ownerKey = `user:${userId}`;
  const completedAt = new Date();
  await prisma.threeOfAKindRun.create({ data: {
    id: runId, ownerKey, userId, gridId: await createGrid(), status: outcome, snapshot: {}, state: {}, completedAt,
  } });
  const state = {
    runId, ownerKey, userId,
    snapshot: { size: SIZE, difficulty: DIFFICULTY, scoringVersion: 1 },
    result: {
      outcome, cells: [], score, maximumScore: 3_000, elapsedMs, completedCells: 25, errors: 0,
      corrections: (3_000 - score) / 100, provenDeadlocks, perfectGrid: score === 3_000, events: [], lineStates: [],
    },
  } as unknown as ThreeOfAKindRunState;
  return prisma.$transaction((tx) => recordThreeOfAKindResult(tx, state, completedAt));
}

const board = (userId: string | null = null) => getThreeOfAKindLeaderboard({ size: SIZE, difficulty: DIFFICULTY, userId, limit: 25, offset: 0 });

describe.sequential("PostgreSQL Three of a Kind results", () => {
  beforeAll(async () => {
    await prisma.threeOfAKindCatalogSnapshot.create({ data: { catalogHash, packageVersion: "test", adapterVersion: 1, variants: [] } });
  });

  afterAll(async () => {
    await prisma.threeOfAKindRun.deleteMany({ where: { gridId: { in: gridIds } } });
    await prisma.threeOfAKindGrid.deleteMany({ where: { id: { in: gridIds } } });
    await prisma.threeOfAKindCatalogSnapshot.deleteMany({ where: { catalogHash } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await prisma.$disconnect();
  });

  it("ranks by score, breaks ties by faster time, and shares exact ties", async () => {
    // Other test data for this segment would shift ranks, so this segment must start empty.
    expect((await board()).total).toBe(0);
    const slow = await createUser("Slow perfect");
    const fastA = await createUser("Fast perfect A");
    const fastB = await createUser("Fast perfect B");
    const corrected = await createUser("Corrected");
    await finish(slow, "WON", 3_000, 60_000);
    await finish(fastA, "WON", 3_000, 50_000);
    await finish(fastB, "WON", 3_000, 50_000);
    expect(await finish(corrected, "WON", 2_900, 1_000)).toMatchObject({ ranked: true, personalBest: true, rank: 4 });

    const { entries, total } = await board(slow);
    expect(total).toBe(4);
    expect(Object.fromEntries(entries.map(({ userId, rank }) => [userId, rank])))
      .toEqual({ [fastA]: 1, [fastB]: 1, [slow]: 3, [corrected]: 4 });
    expect(entries.map(({ rank }) => rank)).toEqual([1, 1, 3, 4]);
  });

  it("keeps only a better personal best and never ranks losses or abandonments", async () => {
    const player = await createUser("Personal best");
    expect(await finish(player, "WON", 2_800, 40_000)).toMatchObject({ personalBest: true });
    expect(await finish(player, "WON", 2_700, 10_000)).toMatchObject({ personalBest: false });
    expect(await finish(player, "WON", 2_800, 30_000)).toMatchObject({ personalBest: true });
    expect(await finish(player, "LOST", 0, 5_000)).toMatchObject({ ranked: false, personalBest: false });
    expect(await finish(player, "ABANDONED", 2_900, 5_000)).toMatchObject({ ranked: false, personalBest: false });

    const { yourBest } = await board(player);
    expect(yourBest).toMatchObject({ score: 2_800, elapsedMs: 30_000 });
    const archive = await getThreeOfAKindArchive(player);
    expect(archive.stats).toMatchObject({ completedGames: 4, victories: 3, defeats: 1, abandoned: 1 });
  });

  it("totals proven deadlocks across a player's results", async () => {
    const player = await createUser("Deadlocks");
    await finish(player, "WON", 2_900, 20_000, 2);
    await finish(player, "ABANDONED", 3_000, 5_000, 1);
    const stat = await prisma.threeOfAKindStat.findUniqueOrThrow({ where: { userId: player } });
    expect(stat.totalProvenDeadlocks).toBe(3);
  });

  it("allows only one active run per owner", async () => {
    const player = await createUser("Active run");
    const ownerKey = `user:${player}`;
    const [gridId, otherGridId] = [await createGrid(), await createGrid()];
    try {
      await prisma.threeOfAKindRun.create({ data: { ownerKey, userId: player, gridId, status: "ACTIVE", snapshot: {}, state: {} } });
      await expect(prisma.threeOfAKindRun.create({ data: {
        ownerKey, userId: player, gridId: otherGridId, status: "ACTIVE", snapshot: {}, state: {},
      } })).rejects.toThrow();
      await prisma.threeOfAKindRun.updateMany({ where: { ownerKey, gridId }, data: { status: "ABANDONED" } });
      await expect(prisma.threeOfAKindRun.create({ data: {
        ownerKey, userId: player, gridId: otherGridId, status: "ACTIVE", snapshot: {}, state: {},
      } })).resolves.toMatchObject({ status: "ACTIVE" });
    } finally {
      await prisma.threeOfAKindRun.deleteMany({ where: { ownerKey } });
    }
  });
});
