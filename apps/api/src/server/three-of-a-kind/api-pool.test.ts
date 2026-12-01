import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GRID_CONSTRAINT_VERSION, GRID_GENERATOR_VERSION } from "./grid-generator";

type Grid = {
  id: string; fingerprint: string; size: number; difficulty: string; catalogHash: string; constraintVersion: number;
  generatorVersion: number; status: string; lastValidatedAt: Date; seenBy: Set<string>; definition: unknown;
};
type Where = Record<string, unknown> & { runs?: { none: { ownerKey: string } }; OR?: unknown; id?: string };

const fake = vi.hoisted(() => ({
  grids: [] as Grid[],
  candidate: null as Grid | null,
  generate: vi.fn(),
  analyze: vi.fn(),
  updateMany: vi.fn(),
}));

function matches(grid: Grid, where: Where) {
  return Object.entries(where).every(([key, value]) => {
    if (key === "runs") return !grid.seenBy.has((value as { none: { ownerKey: string } }).none.ownerKey);
    return grid[key as keyof Grid] === value;
  });
}

vi.mock("@/lib/prisma", () => {
  const threeOfAKindGrid = {
    count: async ({ where }: { where: Where }) => fake.grids.filter((grid) => matches(grid, where)).length,
    findMany: async ({ where, take }: { where: Where; take?: number }) =>
      fake.grids.filter((grid) => matches(grid, where)).slice(0, take ?? Infinity).map(({ id, fingerprint }) => ({ id, fingerprint })),
    findFirst: async ({ where }: { where: Where }) => where.OR ? fake.candidate : fake.grids.find((grid) => matches(grid, where)) ?? null,
    updateMany: async ({ where, data }: { where: Where; data: Partial<Grid> }) => {
      fake.updateMany(where, data);
      const grid = fake.grids.find(({ id }) => id === where.id);
      if (grid) Object.assign(grid, data);
      return { count: grid ? 1 : 0 };
    },
    createMany: async ({ data }: { data: Omit<Grid, "id" | "seenBy"> }) => {
      if (fake.grids.some(({ fingerprint }) => fingerprint === data.fingerprint)) return { count: 0 };
      fake.grids.push({ ...data, id: randomUUID(), seenBy: new Set() });
      return { count: 1 };
    },
  };
  const tx = { threeOfAKindGrid, $executeRaw: async () => 0 };
  return { prisma: { ...tx, $transaction: <T>(operation: (client: typeof tx) => Promise<T>) => operation(tx) } };
});

vi.mock("./api-catalog", () => ({
  getCurrentCatalog: () => ({ hash: "catalog", pool: { generate: fake.generate, analyze: fake.analyze }, persist: async () => new Date() }),
  readRunCatalog: async () => ({}),
  closeThreeOfAKindCatalogWorkers: async () => {},
}));

const { takeThreeOfAKindGrid, THREE_OF_A_KIND_POOL_TARGET } = await import("./api-pool");

const owner = "guest:pool-owner";
function seed(count: number, seenByOwner: boolean) {
  for (let index = 0; index < count; index += 1) fake.grids.push({
    id: randomUUID(), fingerprint: randomUUID(), size: 3, difficulty: "NORMAL", catalogHash: "catalog",
    constraintVersion: GRID_CONSTRAINT_VERSION, generatorVersion: GRID_GENERATOR_VERSION, status: "ACTIVE",
    lastValidatedAt: new Date(0), seenBy: new Set(seenByOwner ? [owner] : []),
    definition: { definition: {}, domainIds: [], witnessIds: [], rarity: [] },
  });
}
const seenByOwner = (id?: string) => fake.grids.find((grid) => grid.id === id)?.seenBy.has(owner);
const generated = () => ({ result: { status: "generated", grid: {
  size: 3, difficulty: "NORMAL", fingerprint: randomUUID(), difficultyRating: 30,
  definition: {}, domainIds: [], witnessIds: [], quality: { structuralRarity: [] },
} } });

beforeEach(() => {
  fake.grids = [];
  fake.candidate = null;
  vi.clearAllMocks();
  fake.generate.mockImplementation(async () => generated());
});

describe("Three of a Kind grid pool", () => {
  it("deals a grid this player has not seen without generating when the pool is full", async () => {
    seed(THREE_OF_A_KIND_POOL_TARGET, false);
    seed(3, true);
    const grid = await takeThreeOfAKindGrid(3, "NORMAL", owner);
    expect(seenByOwner(grid?.id)).toBe(false);
    expect(fake.generate).not.toHaveBeenCalled();
  });

  it("generates one overflow grid when the player has seen the whole pool", async () => {
    seed(THREE_OF_A_KIND_POOL_TARGET, true);
    const grid = await takeThreeOfAKindGrid(3, "NORMAL", owner);
    expect(fake.generate).toHaveBeenCalledTimes(1);
    expect(fake.grids).toHaveLength(THREE_OF_A_KIND_POOL_TARGET + 1);
    expect(grid).toMatchObject({ status: "ACTIVE" });
    expect(seenByOwner(grid?.id)).toBe(false);
  });

  it("stops growing a configuration at the overflow cap", async () => {
    seed(250, true);
    expect(await takeThreeOfAKindGrid(3, "NORMAL", owner)).toBeNull();
    expect(fake.generate).not.toHaveBeenCalled();
    expect(fake.grids).toHaveLength(250);
  });

  it("moves an inconclusive revalidation to the back of the queue without retiring the grid", async () => {
    seed(1, false);
    const [stale] = fake.grids;
    fake.candidate = stale!;
    fake.analyze.mockResolvedValue({ result: { status: "unavailable", reason: "budget" } });
    await takeThreeOfAKindGrid(3, "NORMAL", owner);
    await vi.waitFor(() => expect(fake.generate).toHaveBeenCalled());
    expect(fake.updateMany).toHaveBeenCalledWith(expect.objectContaining({ id: stale!.id }), { lastValidatedAt: expect.any(Date) });
    expect(stale).toMatchObject({ status: "ACTIVE" });
    expect(stale!.lastValidatedAt.getTime()).toBeGreaterThan(0);
  });

  it("retires a grid that revalidation proves invalid", async () => {
    seed(1, false);
    const [stale] = fake.grids;
    fake.candidate = stale!;
    fake.analyze.mockResolvedValue({ result: { status: "unavailable", reason: "no-grid" } });
    await takeThreeOfAKindGrid(3, "NORMAL", owner);
    await vi.waitFor(() => expect(stale).toMatchObject({ status: "INACTIVE" }));
  });
});
