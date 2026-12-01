import { randomInt, randomUUID } from "node:crypto";
import type { Prisma, ThreeOfAKindGrid } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getApplicationLifecycleState } from "@/server/app-lifecycle";
import { closeThreeOfAKindCatalogWorkers, getCurrentCatalog, readRunCatalog } from "./api-catalog";
import {
  GRID_CONSTRAINT_VERSION,
  GRID_DIFFICULTIES,
  GRID_GENERATOR_VERSION,
  GRID_SIZES,
  type GridDefinition,
  type GridDifficulty,
  type GridSize,
  type StructuralRarity,
} from "./grid-generator";
import type { WorkerGenerationResult } from "./solver-worker";

const requestedTarget = Number(process.env.THREE_OF_A_KIND_POOL_TARGET);
export const THREE_OF_A_KIND_POOL_TARGET = Number.isInteger(requestedTarget) && requestedTarget >= 1 && requestedTarget <= 100
  ? requestedTarget : 10;
// Overflow grids keep replays fresh for a player who has seen the whole pool. The cap bounds pool growth and
// generation work when starts are repeated deliberately; past it, that player waits for catalog or version turnover.
const MAX_GRIDS_PER_CONFIGURATION = 250;
const WARMUP_BUDGET_MS = 120_000;
const WARMUP_EXTRA_ATTEMPTS = 2;
const GENERATION_TIMEOUT_MS = 4_000;
const REVALIDATION_TIMEOUT_MS = 1_000;
const POOL_LOCK_NAMESPACE = 33015;
type ValidatedGrid = Extract<WorkerGenerationResult, { status: "generated" }>["grid"];
export type StoredGridDefinition = {
  definition: GridDefinition;
  domainIds: string[][];
  witnessIds: string[];
  rarity: StructuralRarity[];
};

let closing = false;
type FillStatus = "full" | "filled" | "unavailable";
const fills = new Map<string, Promise<FillStatus>>();
let warmup: Promise<void> | undefined;

function currentGridFilter(size: GridSize, difficulty: GridDifficulty, hash: string) {
  return { size, difficulty, catalogHash: hash, constraintVersion: GRID_CONSTRAINT_VERSION,
    generatorVersion: GRID_GENERATOR_VERSION, status: "ACTIVE" };
}

async function publishGrid(grid: ValidatedGrid, hash: string, allowOverflow: boolean, previous?: ThreeOfAKindGrid) {
  const definition: StoredGridDefinition = {
    definition: grid.definition,
    domainIds: grid.domainIds,
    witnessIds: grid.witnessIds,
    rarity: grid.quality.structuralRarity,
  };
  const key = grid.size * 4 + GRID_DIFFICULTIES.indexOf(grid.difficulty);
  return prisma.$transaction(async (tx): Promise<FillStatus> => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(${POOL_LOCK_NAMESPACE}::int, ${key}::int)`;
    const active = currentGridFilter(grid.size, grid.difficulty, hash);
    if (await tx.threeOfAKindGrid.count({ where: active }) >= gridLimit(allowOverflow)) return "full";
    const data = {
      ...active,
      definition: definition as Prisma.InputJsonValue,
      difficultyRating: grid.difficultyRating,
      lastValidatedAt: new Date(),
    };
    if (previous) {
      // An active run carries its own definition and catalog hash, independent of pool revalidation.
      const { count } = await tx.threeOfAKindGrid.updateMany({
        where: { id: previous.id, catalogHash: previous.catalogHash, generatorVersion: previous.generatorVersion },
        data,
      });
      return count ? "filled" : "unavailable";
    }
    const { count } = await tx.threeOfAKindGrid.createMany({
      data: { fingerprint: grid.fingerprint, ...data }, skipDuplicates: true,
    });
    return count ? "filled" : "unavailable";
  });
}

function gridLimit(allowOverflow: boolean) {
  return allowOverflow ? MAX_GRIDS_PER_CONFIGURATION : THREE_OF_A_KIND_POOL_TARGET;
}

function ensureGrid(size: GridSize, difficulty: GridDifficulty, allowOverflow = false): Promise<FillStatus> {
  if (closing) return Promise.resolve("unavailable");
  const key = `${size}:${difficulty}:${allowOverflow}`;
  const running = fills.get(key);
  if (running) return running;

  const fill = fillGrid(size, difficulty, allowOverflow).finally(() => fills.delete(key));
  fills.set(key, fill);
  return fill;
}

async function fillGrid(size: GridSize, difficulty: GridDifficulty, allowOverflow: boolean): Promise<FillStatus> {
  const { hash, pool, persist } = getCurrentCatalog();
  const where = currentGridFilter(size, difficulty, hash);
  if (await prisma.threeOfAKindGrid.count({ where }) >= gridLimit(allowOverflow)) return "full";
  if (closing) return "unavailable";
  const createdAt = await persist();
  const previous = allowOverflow ? null : await getRevalidationCandidate(size, difficulty, hash, createdAt);
  if (closing) return "unavailable";
  if (previous) {
    const stored = previous.definition as StoredGridDefinition;
    const oldCatalog = await readRunCatalog(previous.catalogHash);
    const witnessSnapshots = stored.witnessIds.map((id) => oldCatalog[id]).filter((card) => card !== undefined);
    const { result } = await pool.analyze({ definition: stored.definition, difficulty, witnessIds: stored.witnessIds, witnessSnapshots },
      { revision: hash, timeoutMs: REVALIDATION_TIMEOUT_MS });
    if (closing) return "unavailable";
    if (result.status === "generated") return publishGrid(result.grid, hash, allowOverflow, previous);
    // A proof of invalidity keeps this grid out of future deals. Unknown validations remain retryable, but move to
    // the back of the revalidation queue so one slow grid cannot consume every fill.
    const invalid = result.reason === "no-grid" || result.reason === "invalid-definition";
    await prisma.threeOfAKindGrid.updateMany({
      where: { id: previous.id, catalogHash: previous.catalogHash, generatorVersion: previous.generatorVersion },
      data: invalid ? { status: "INACTIVE", lastValidatedAt: new Date() } : { lastValidatedAt: new Date() },
    });
  }
  const fingerprints = await prisma.threeOfAKindGrid.findMany({ where: { size }, select: { fingerprint: true } });
  if (closing) return "unavailable";
  const { result } = await pool.generate({
    size, difficulty, seed: randomUUID(), excludeFingerprints: new Set(fingerprints.map(({ fingerprint }) => fingerprint)),
  }, { revision: hash, timeoutMs: GENERATION_TIMEOUT_MS });
  return result.status === "generated" && !closing ? publishGrid(result.grid, hash, allowOverflow) : "unavailable";
}

async function getRevalidationCandidate(size: GridSize, difficulty: GridDifficulty, hash: string, createdAt: Date) {
  return prisma.threeOfAKindGrid.findFirst({
    where: { size, difficulty, constraintVersion: GRID_CONSTRAINT_VERSION, status: "ACTIVE", OR: [
      { catalogSnapshot: { createdAt: { lt: createdAt } } },
      { catalogHash: hash, generatorVersion: { lt: GRID_GENERATOR_VERSION } },
    ] },
    orderBy: { lastValidatedAt: "asc" },
  });
}

export async function takeThreeOfAKindGrid(size: GridSize, difficulty: GridDifficulty, ownerKey: string) {
  const { hash } = getCurrentCatalog();
  const active = currentGridFilter(size, difficulty, hash);
  const where = { ...active, runs: { none: { ownerKey } } };
  const candidates = await prisma.threeOfAKindGrid.findMany({ where, take: THREE_OF_A_KIND_POOL_TARGET, select: { id: true } });
  if (candidates.length) {
    if (candidates.length < THREE_OF_A_KIND_POOL_TARGET) void ensureGrid(size, difficulty).catch(logFillError);
    const { id } = candidates[randomInt(candidates.length)]!;
    return prisma.threeOfAKindGrid.findFirst({ where: { id, ...where } });
  }
  // A configuration may have a full pool whose grids have all been dealt to this actor.
  // Attempt one new grid without the warmup capacity cap so a replay never repeats a prior deal.
  await ensureGrid(size, difficulty, true);
  return prisma.threeOfAKindGrid.findFirst({ where });
}

function logFillError(error: unknown) {
  console.error("[gac-api] Could not fill the Three of a Kind grid pool.", error);
}

export function warmThreeOfAKindPool() {
  return warmup ??= fillStartingPool();
}

async function fillStartingPool() {
  const configurations = GRID_SIZES.flatMap((size) => GRID_DIFFICULTIES.map((difficulty) => ({ size, difficulty })));
  const pending = new Set(configurations);
  const deadline = performance.now() + WARMUP_BUDGET_MS;
  const attemptCap = THREE_OF_A_KIND_POOL_TARGET + WARMUP_EXTRA_ATTEMPTS;
  // Alternate configurations so a slow one cannot monopolize the startup budget.
  for (let attempt = 0; attempt < attemptCap && pending.size > 0; attempt += 1) {
    for (const config of pending) {
      const state = getApplicationLifecycleState();
      if (closing || state === "shutting_down" || state === "stopped") return;
      if (performance.now() >= deadline) break;
      const status = await ensureGrid(config.size, config.difficulty).catch(logFillError);
      if (status === "full") pending.delete(config);
    }
    if (performance.now() >= deadline) break;
  }
  if (!closing && pending.size > 0) {
    const { hash } = getCurrentCatalog();
    const configs = [...pending];
    const counts = await Promise.allSettled(configs.map(({ size, difficulty }) =>
      prisma.threeOfAKindGrid.count({ where: currentGridFilter(size, difficulty, hash) }),
    ));
    const backlog = configs.flatMap((config, index) => {
      const entry = counts[index]!;
      const count = entry.status === "fulfilled" ? entry.value : null;
      return count !== null && count >= THREE_OF_A_KIND_POOL_TARGET ? [] : [{ ...config, count }];
    });
    if (backlog.length) console.info("[gac-api] Three of a Kind warmup finished with configurations below the pool target.", backlog);
  }
}

export async function closeThreeOfAKindRuntime() {
  closing = true;
  await closeThreeOfAKindCatalogWorkers();
  await Promise.allSettled([...fills.values(), warmup]);
}
