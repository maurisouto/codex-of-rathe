import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";
import { Worker } from "node:worker_threads";
import type { CardVariant } from "./constraint-model";
import type { GridProblem } from "./solver";
import type {
  AnalyzeInput,
  GenerateInput,
  JobIdentity,
  SolveByIdsInput,
  SolveCatalogVersion,
  SolverWorkerRequest,
  SolverWorkerResult,
  WorkerGenerationResult,
  WorkerJob,
  WorkerReply,
} from "./solver-worker";

const MAX_QUEUED_JOBS_PER_QUEUE = 16;
const CANCELLATION_GRACE_MS = 250;
const MAX_TIMEOUT_MS = 2_147_483_647;

type PoolFailure = "queue-full" | "worker-failed" | "closed";
type StopReason = PoolFailure | "budget" | "cancelled" | "unsupported";

export type SolveJobResult = SolverWorkerResult | { status: "UNKNOWN"; reason: PoolFailure; nodes: 0 };
export type GenerationJobResult = WorkerGenerationResult |
  { status: "unavailable"; reason: PoolFailure; attempts: 0 };

// Callers must compare the revision with the authoritative state before applying a reply.
export type SolverJobReply<Result> = JobIdentity & { result: Result };
export type SolverJobOptions = {
  revision: JobIdentity["revision"];
  timeoutMs?: number;
  signal?: AbortSignal;
};

type SolveOptions = SolverJobOptions & { maxNodes?: number };
type SolveRequest = Extract<SolverWorkerRequest, { kind: "solve" }>;

type Job = JobIdentity & {
  request: SolverWorkerRequest;
  deadline: number;
  cancellation: Int32Array<SharedArrayBuffer>;
  onStop: (reason: StopReason) => void;
  onReply: (reply: WorkerReply) => void;
  timer?: ReturnType<typeof setTimeout>;
  stopTimer?: ReturnType<typeof setTimeout>;
  unsubscribe?: () => void;
  slot?: Slot;
};

type Slot = { acceptsBackground: boolean; worker?: Worker; job?: Job; stopping?: boolean };

// Register explicitly inside the worker so extensionless TypeScript imports also work on Node 20.
const workerBootstrap = `
  const { workerData } = require("node:worker_threads");
  import(workerData.loader).then(({ register }) => {
    register();
    return import(workerData.entry);
  }).catch((error) => setImmediate(() => { throw error; }));
`;

export class SolverWorkerPool {
  // Prefer the reserved worker for solves so interactive jobs keep it warm.
  private readonly slots: Slot[] = [{ acceptsBackground: false }, { acceptsBackground: true }];
  private readonly solveQueue: Job[] = [];
  private readonly backgroundQueue: Job[] = [];
  private closing?: Promise<void>;

  constructor(private readonly catalog: readonly CardVariant[], private readonly catalogHash: string) {}

  solve(input: GridProblem, options: SolveOptions): Promise<SolverJobReply<SolveJobResult>> {
    return this.submitSolve(input, options);
  }

  solveByIds(input: SolveByIdsInput, options: SolveOptions & SolveCatalogVersion): Promise<SolverJobReply<SolveJobResult>> {
    const { catalogHash, variantSnapshots } = options;
    return this.submitSolve({ ...input, catalogHash, variantSnapshots }, options);
  }

  generate(input: GenerateInput, options: SolverJobOptions & { maxAttempts?: number }): Promise<SolverJobReply<GenerationJobResult>> {
    return this.submitGeneration({ kind: "generate", input, maxAttempts: options.maxAttempts }, options);
  }

  analyze(input: AnalyzeInput, options: SolverJobOptions): Promise<SolverJobReply<GenerationJobResult>> {
    return this.submitGeneration({ kind: "analyze", input }, options);
  }

  close(): Promise<void> {
    if (this.closing) return this.closing;
    this.closing = Promise.all(this.slots.map((slot) => {
      if (slot.job) this.stop(slot.job, "closed");
      return slot.worker?.terminate();
    })).then(() => undefined);
    for (const job of [...this.solveQueue.splice(0), ...this.backgroundQueue.splice(0)]) {
      this.finish(job, () => job.onStop("closed"));
    }
    return this.closing;
  }

  private submitSolve(input: SolveRequest["input"], options: SolveOptions) {
    return this.submit<SolveJobResult>({ kind: "solve", input, maxNodes: options.maxNodes }, options, 1_000,
      (reason) => ({ status: "UNKNOWN", reason, nodes: 0 }),
      (reply) => reply.kind === "solve" ? reply.result : { status: "UNKNOWN", reason: "worker-failed", nodes: 0 });
  }

  private submitGeneration(request: Exclude<SolverWorkerRequest, { kind: "solve" }>, options: SolverJobOptions) {
    return this.submit<GenerationJobResult>(request, options, 5_000,
      (reason) => ({ status: "unavailable", reason, attempts: 0 }),
      (reply) => reply.kind === "solve" ? { status: "unavailable", reason: "worker-failed", attempts: 0 } : reply.result);
  }

  private submit<Result>(
    request: SolverWorkerRequest,
    options: SolverJobOptions,
    defaultTimeoutMs: number,
    onStop: (reason: StopReason) => Result,
    onReply: (reply: WorkerReply) => Result,
  ): Promise<SolverJobReply<Result>> {
    const identity = { jobId: randomUUID(), revision: options.revision };
    const timeoutMs = options.timeoutMs ?? defaultTimeoutMs;
    const { signal } = options;
    const unavailable = (reason: StopReason) => Promise.resolve({ ...identity, result: onStop(reason) });
    if (this.closing) return unavailable("closed");
    if (signal?.aborted) return unavailable("cancelled");
    if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 0 || timeoutMs > MAX_TIMEOUT_MS) return unavailable("unsupported");
    if (timeoutMs === 0) return unavailable("budget");
    const queue = this.queueFor(request.kind);
    if (queue.length >= MAX_QUEUED_JOBS_PER_QUEUE) return unavailable("queue-full");

    return new Promise((resolve) => {
      const job: Job = {
        ...identity,
        request,
        deadline: performance.now() + timeoutMs,
        cancellation: new Int32Array(new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT)),
        onStop: (reason) => resolve({ ...identity, result: onStop(reason) }),
        onReply: (reply) => resolve({ ...identity, result: onReply(reply) }),
      };
      job.timer = setTimeout(() => this.stop(job, "budget"), timeoutMs);
      if (signal) {
        const abort = () => this.stop(job, "cancelled");
        signal.addEventListener("abort", abort, { once: true });
        job.unsubscribe = () => signal.removeEventListener("abort", abort);
      }
      queue.push(job);
      this.drain();
    });
  }

  private queueFor(kind: SolverWorkerRequest["kind"]) {
    return kind === "solve" ? this.solveQueue : this.backgroundQueue;
  }

  private drain() {
    if (this.closing) return;
    for (const slot of this.slots) {
      while (!slot.job && !slot.stopping) {
        const job = this.solveQueue.shift() ?? (slot.acceptsBackground ? this.backgroundQueue.shift() : undefined);
        if (!job) break;
        if (performance.now() >= job.deadline) {
          this.finish(job, () => job.onStop("budget"));
          continue;
        }
        slot.job = job;
        job.slot = slot;
        try {
          const worker = slot.worker ?? this.startWorker(slot);
          worker.ref();
          worker.postMessage({
            ...job.request,
            jobId: job.jobId,
            revision: job.revision,
            cancellation: job.cancellation,
            timeoutMs: Math.max(0, job.deadline - performance.now()),
          } satisfies WorkerJob);
        } catch (error) {
          console.error("[gac-api] Could not dispatch a Three of a Kind job.", error);
          this.release(slot);
          slot.worker?.unref();
          this.finish(job, () => job.onStop("worker-failed"));
        }
      }
    }
  }

  private startWorker(slot: Slot): Worker {
    const worker = new Worker(workerBootstrap, {
      eval: true,
      execArgv: [],
      workerData: {
        loader: import.meta.resolve("tsx/esm/api"),
        entry: new URL("./solver-worker.ts", import.meta.url).href,
        catalog: { cards: this.catalog, hash: this.catalogHash },
      },
    });
    slot.worker = worker;
    worker.on("message", (reply: WorkerReply) => {
      const job = slot.job;
      if (slot.stopping || !job || reply.jobId !== job.jobId || reply.revision !== job.revision ||
          reply.kind !== job.request.kind) return;
      this.release(slot);
      worker.unref();
      this.finish(job, () => performance.now() >= job.deadline ? job.onStop("budget") : job.onReply(reply));
      this.drain();
    });
    worker.on("error", (error) => {
      console.error("[gac-api] Three of a Kind worker failed.", error);
      slot.stopping = true;
      const job = slot.job;
      if (job) this.finish(job, () => job.onStop("worker-failed"));
    });
    worker.once("exit", () => {
      const job = slot.job;
      this.release(slot);
      slot.worker = undefined;
      slot.stopping = false;
      if (job) this.finish(job, () => job.onStop("worker-failed"));
      this.drain();
    });
    return worker;
  }

  private stop(job: Job, reason: StopReason) {
    if (!job.timer) return;
    const slot = job.slot;
    if (slot) {
      Atomics.store(job.cancellation, 0, 1);
      if (reason !== "closed") {
        // Synchronous search normally sees the shared flag. Bound worker occupancy even if it gets stuck.
        job.stopTimer = setTimeout(() => {
          slot.stopping = true;
          void slot.worker?.terminate();
        }, CANCELLATION_GRACE_MS);
      }
    } else {
      const queue = this.queueFor(job.request.kind);
      const index = queue.indexOf(job);
      if (index !== -1) queue.splice(index, 1);
    }
    this.finish(job, () => job.onStop(reason));
  }

  private finish(job: Job, resolve: () => void) {
    if (!job.timer) return;
    clearTimeout(job.timer);
    job.timer = undefined;
    job.unsubscribe?.();
    resolve();
  }

  private release(slot: Slot) {
    clearTimeout(slot.job?.stopTimer);
    slot.job = undefined;
  }
}
