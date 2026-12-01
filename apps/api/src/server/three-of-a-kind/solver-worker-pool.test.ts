import { Worker } from "node:worker_threads";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initCardCatalog } from "@/server/services/card-catalog-service";
import { getThreeOfAKindCatalog } from "./catalog-adapter";
import type { CardVariant } from "./constraint-model";
import type { GridProblem } from "./solver";
import { SolverWorkerPool } from "./solver-worker-pool";
import type { AnalyzeInput, WorkerJob } from "./solver-worker";

const empty = { kind: "missing" } as const;
const card: CardVariant = {
  id: "catalog-card", canonicalName: "Catalog Card", nameKey: "catalog card", pitchLabel: null,
  classes: [], talents: [], types: [], subtypes: [], pitch: empty, cost: empty, attack: empty, defense: empty,
};
const input: GridProblem = { size: 1, domains: [[card]], lines: [] };
const ids = { size: 1, domainIds: [[card.id]], lines: [] };
const catalogHash = "catalog";
const generation = { size: 3, difficulty: "EASY", seed: "worker-test" } as const;
const analysis: AnalyzeInput = {
  difficulty: "EASY",
  definition: {
    size: 3,
    rows: [0, 1, 2].map((value) => ({ scope: "CELL", version: 1, type: "number", attribute: "cost", operator: "eq", value })),
    columns: [1, 2, 3].map((value) => ({ scope: "CELL", version: 1, type: "number", attribute: "pitch", operator: "eq", value })),
    lines: [],
  },
};
const timeoutMs = 5_000;
let pool: SolverWorkerPool | undefined;

afterEach(async () => {
  await pool?.close();
  pool = undefined;
  vi.restoreAllMocks();
});

describe("Three of a Kind worker pool", () => {
  it("uses boot catalog IDs and historical variants without exposing a SAT witness", async () => {
    pool = new SolverWorkerPool([card], catalogHash);
    const [sat, historical] = await Promise.all([
      pool.solveByIds(ids, { catalogHash, revision: 11, timeoutMs }),
      pool.solve({ ...input, domains: [[{ ...card, id: "old-printing" }]] }, { revision: 12, timeoutMs }),
    ]);
    expect(sat).toEqual({ jobId: expect.any(String), revision: 11, result: { status: "SAT", nodes: 1 } });
    expect(historical).toMatchObject({ revision: 12, result: { status: "SAT" } });
    expect(historical.jobId).not.toEqual(sat.jobId);
    const absent = await pool.solveByIds({ ...ids, domainIds: [["missing"]] }, { catalogHash, revision: 13, timeoutMs });
    expect(absent.result).toMatchObject({ status: "UNKNOWN", reason: "unsupported" });
    const impossible = await pool.solve({ ...input, domains: [[]] }, { revision: 14, timeoutMs });
    expect(impossible.result.status).toBe("UNSAT");
  });

  it("requires historical variants for a different catalog hash", async () => {
    const cards = Array.from({ length: 4 }, (_, index) => ({
      ...card, id: `card-${index}`, nameKey: `name-${index}`,
    }));
    pool = new SolverWorkerPool(cards, catalogHash);
    const job = { size: 2, domainIds: cards.map(({ id }) => [id]), lines: [] };
    expect(await pool.solveByIds(job, { catalogHash, revision: 15, timeoutMs })).toMatchObject({ result: { status: "SAT" } });
    const historical = { catalogHash: "old-catalog", revision: 15, timeoutMs };
    expect(await pool.solveByIds(job, historical)).toMatchObject({ result: { status: "UNKNOWN", reason: "unsupported" } });
    const variantSnapshots = cards.map((entry) => ({ ...entry, nameKey: "old-shared-name" }));
    expect(await pool.solveByIds(job, { ...historical, variantSnapshots })).toMatchObject({ result: { status: "UNSAT" } });
  });

  it("queues at most 16 solves behind two workers and frees a cancelled queue entry", async () => {
    pool = new SolverWorkerPool([card], catalogHash);
    const post = vi.spyOn(Worker.prototype, "postMessage").mockImplementation(() => undefined);
    const cancelQueued = new AbortController();
    const jobs = Array.from({ length: 18 }, (_, revision) => pool!.solve(input, {
      revision, timeoutMs, signal: revision === 2 ? cancelQueued.signal : undefined,
    }));
    expect(post).toHaveBeenCalledTimes(2);
    const saturated = await pool.solve(input, { revision: 18, timeoutMs });
    expect(saturated).toEqual({
      jobId: expect.any(String), revision: 18, result: { status: "UNKNOWN", reason: "queue-full", nodes: 0 },
    });
    cancelQueued.abort();
    expect(await jobs[2]).toMatchObject({ revision: 2, result: { status: "UNKNOWN", reason: "cancelled" } });
    const replacement = pool.solve(input, { revision: 19, timeoutMs });
    await pool.close();
    expect(await replacement).toMatchObject({ revision: 19, result: { status: "UNKNOWN", reason: "closed" } });
    expect((await Promise.all(jobs)).every(({ result }) => result.status === "UNKNOWN")).toBe(true);
  });

  it("allows a real solve while the serialized background queue is full", async () => {
    pool = new SolverWorkerPool([card], catalogHash);
    const realPost = Worker.prototype.postMessage;
    const post = vi.spyOn(Worker.prototype, "postMessage").mockImplementation(function (this: Worker, job: WorkerJob) {
      if (job.kind === "solve") realPost.call(this, job);
    });
    const running = pool.generate(generation, { revision: 100, timeoutMs });
    const revalidation = pool.analyze(analysis, { revision: 101, timeoutMs });
    const controller = new AbortController();
    const queued = Array.from({ length: 15 }, (_, index) => pool!.generate(generation, {
      revision: 102 + index, timeoutMs, signal: index === 0 ? controller.signal : undefined,
    }));
    expect(post).toHaveBeenCalledTimes(1);
    expect(await pool.generate(generation, { revision: 117, timeoutMs })).toMatchObject({
      revision: 117, result: { status: "unavailable", reason: "queue-full" },
    });

    const solved = await pool.solveByIds(ids, { catalogHash, revision: 1, timeoutMs });
    expect(solved).toMatchObject({ revision: 1, result: { status: "SAT" } });
    expect(post).toHaveBeenCalledTimes(2);
    expect(post.mock.contexts[1]).not.toBe(post.mock.contexts[0]);

    const worker = post.mock.contexts[0] as Worker;
    const [job] = post.mock.calls[0]!;
    worker.emit("message", { ...job, result: { status: "unavailable", reason: "budget", attempts: 1 } });
    expect(await running).toMatchObject({ revision: 100, result: { status: "unavailable", reason: "budget" } });
    expect(post).toHaveBeenCalledTimes(3);
    expect(post.mock.calls[2]?.[0]).toMatchObject({ kind: "analyze", revision: 101 });
    expect(post.mock.contexts[2]).toBe(worker);

    controller.abort();
    expect(await queued[0]).toMatchObject({ revision: 102, result: { status: "unavailable", reason: "cancelled" } });
    await pool.close();
    expect(await revalidation).toMatchObject({ revision: 101, result: { status: "unavailable", reason: "closed" } });
    expect((await Promise.all(queued.slice(1))).every(({ result }) => result.status === "unavailable" && result.reason === "closed")).toBe(true);
  });

  it("dispatches a waiting solve before background work on the shared worker", async () => {
    pool = new SolverWorkerPool([card], catalogHash);
    const post = vi.spyOn(Worker.prototype, "postMessage").mockImplementation(() => undefined);
    const reserved = pool.solve(input, { revision: 1, timeoutMs });
    const running = pool.generate(generation, { revision: 2, timeoutMs });
    const background = pool.analyze(analysis, { revision: 3, timeoutMs });
    const solve = pool.solve(input, { revision: 4, timeoutMs });
    expect(post).toHaveBeenCalledTimes(2);

    const worker = post.mock.contexts[1] as Worker;
    const [backgroundJob] = post.mock.calls[1]!;
    worker.emit("message", { ...backgroundJob, result: { status: "unavailable", reason: "budget", attempts: 1 } });
    expect(post).toHaveBeenCalledTimes(3);
    expect(post.mock.contexts[2]).toBe(worker);
    expect(post.mock.calls[2]?.[0]).toMatchObject({ kind: "solve", revision: 4 });

    const [solveJob] = post.mock.calls[2]!;
    worker.emit("message", { ...solveJob, result: { status: "SAT", nodes: 1 } });
    expect(await solve).toMatchObject({ revision: 4, result: { status: "SAT" } });
    expect(post.mock.calls[3]?.[0]).toMatchObject({ kind: "analyze", revision: 3 });
    await pool.close();
    await Promise.all([reserved, running, background]);
  });

  it("signals running jobs through shared memory on cancellation and timeout", async () => {
    pool = new SolverWorkerPool([card], catalogHash);
    const post = vi.spyOn(Worker.prototype, "postMessage").mockImplementation(() => undefined);
    const controller = new AbortController();
    const cancelled = pool.solve(input, { revision: 20, timeoutMs, signal: controller.signal });
    const expired = pool.solve(input, { revision: 21, timeoutMs: 50 });
    controller.abort();
    expect(await cancelled).toMatchObject({ revision: 20, result: { status: "UNKNOWN", reason: "cancelled" } });
    expect(await expired).toMatchObject({ revision: 21, result: { status: "UNKNOWN", reason: "budget" } });
    for (const [job] of post.mock.calls as [WorkerJob][]) {
      expect(job.cancellation.buffer).toBeInstanceOf(SharedArrayBuffer);
      expect(Atomics.load(job.cancellation, 0)).toBe(1);
    }
  });

  it("replaces a worker that fails to return after its cancellation grace period", async () => {
    pool = new SolverWorkerPool([card], catalogHash);
    vi.spyOn(Worker.prototype, "postMessage").mockImplementationOnce(() => undefined).mockImplementationOnce(() => undefined);
    const expired = pool.solve(input, { revision: 25, timeoutMs: 50 });
    const held = pool.solve(input, { revision: 26, timeoutMs });
    const queued = pool.solve(input, { revision: 27, timeoutMs });
    expect(await expired).toMatchObject({ revision: 25, result: { status: "UNKNOWN", reason: "budget" } });
    expect(await queued).toMatchObject({ revision: 27, result: { status: "SAT" } });
    await pool.close();
    expect(await held).toMatchObject({ revision: 26, result: { status: "UNKNOWN", reason: "closed" } });
  });

  it("ignores an out-of-revision reply and observes worker-side cancellation", async () => {
    pool = new SolverWorkerPool([card], catalogHash);
    const realPost = Worker.prototype.postMessage;
    vi.spyOn(Worker.prototype, "postMessage").mockImplementationOnce(function (this: Worker, job: WorkerJob) {
      this.emit("message", { ...job, revision: 999, result: { status: "UNSAT", nodes: 1 } });
      this.emit("message", { ...job, jobId: "other-job", result: { status: "UNSAT", nodes: 1 } });
      Atomics.store(job.cancellation, 0, 1);
      realPost.call(this, job);
    });
    const reply = await pool.solve(input, { revision: 22, timeoutMs });
    expect(reply).toMatchObject({ revision: 22, result: { status: "UNKNOWN", reason: "cancelled" } });
  });

  it("resolves an in-flight exit as UNKNOWN and replaces the worker for the next job", async () => {
    pool = new SolverWorkerPool([card], catalogHash);
    vi.spyOn(Worker.prototype, "postMessage").mockImplementationOnce(function (this: Worker) {
      void this.terminate();
    });
    expect(await pool.solve(input, { revision: 23, timeoutMs })).toMatchObject({
      revision: 23, result: { status: "UNKNOWN", reason: "worker-failed" },
    });
    const generated = await pool.generate(generation, { revision: "catalog", timeoutMs, maxAttempts: 1 });
    expect(generated).toMatchObject({
      revision: "catalog", result: { status: "unavailable", reason: "no-grid", attempts: 1 },
    });
    expect(await pool.solve(input, { revision: 24, timeoutMs })).toMatchObject({ revision: 24, result: { status: "SAT" } });
  });

  it("returns compact seeded generation and revalidation data", async () => {
    initCardCatalog();
    pool = new SolverWorkerPool(getThreeOfAKindCatalog(), catalogHash);
    const options = { revision: catalogHash, timeoutMs: 10_000 };
    const [generated, repeated] = await Promise.all([pool.generate(generation, options), pool.generate(generation, options)]);
    expect(generated.result.status).toBe("generated");
    if (generated.result.status !== "generated") return;
    const { grid } = generated.result;
    expect(repeated.result).toEqual(generated.result);
    expect(grid).not.toHaveProperty("domains");
    expect(grid).not.toHaveProperty("witness");
    expect(grid.witnessIds).toHaveLength(9);
    expect(grid.witnessIds.every((id, cell) => grid.domainIds[cell]?.includes(id))).toBe(true);
    const analyzed = await pool.analyze({ definition: grid.definition, difficulty: grid.difficulty, witnessIds: grid.witnessIds }, options);
    expect(analyzed.result).toMatchObject({ status: "generated", grid: { fingerprint: grid.fingerprint } });
  }, 15_000);

  it("revalidates a stored witness through the worker when its printing disappeared", async () => {
    initCardCatalog();
    const catalog = getThreeOfAKindCatalog();
    pool = new SolverWorkerPool(catalog, "old-catalog");
    const generated = await pool.generate({ size: 3, difficulty: "NORMAL", seed: "review-11" }, {
      revision: "old-catalog", timeoutMs: 10_000,
    });
    expect(generated.result.status).toBe("generated");
    if (generated.result.status !== "generated") return;
    const { grid } = generated.result;
    const witnessSnapshots = grid.witnessIds.map((id) => catalog.find((candidate) => candidate.id === id)!);
    const missingId = grid.witnessIds[0]!;
    const missingWitness = witnessSnapshots[0]!;
    const revisedCatalog = catalog.filter((candidate) => candidate.id !== missingId);
    expect(revisedCatalog.some((candidate) => candidate.nameKey === missingWitness.nameKey &&
      candidate.pitchLabel === missingWitness.pitchLabel)).toBe(true);

    await pool.close();
    pool = new SolverWorkerPool(revisedCatalog, "new-catalog");
    const revalidated = await pool.analyze({
      definition: grid.definition,
      difficulty: grid.difficulty,
      witnessIds: grid.witnessIds,
      witnessSnapshots,
    }, { revision: "new-catalog", timeoutMs: 10_000 });
    expect(revalidated.result).toMatchObject({ status: "generated", grid: { fingerprint: grid.fingerprint } });
  }, 20_000);
});
