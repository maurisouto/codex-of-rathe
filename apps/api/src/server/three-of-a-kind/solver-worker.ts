import { performance } from "node:perf_hooks";
import { parentPort, workerData } from "node:worker_threads";
import type { CardVariant } from "./constraint-model";
import {
  analyzeGrid,
  generateGrid,
  prepareGridCatalog,
  type GeneratedGrid,
  type GridDefinition,
  type GridDifficulty,
  type GridGenerationResult,
  type GridSize,
  type PreparedGridCatalog,
} from "./grid-generator";
import { solveGrid, type GridProblem, type SolverResult } from "./solver";

export type SolveByIdsInput = Omit<GridProblem, "domains"> & {
  domainIds: readonly (readonly string[])[];
};

export type SolveCatalogVersion = { catalogHash: string; variantSnapshots?: readonly CardVariant[] };

export type GenerateInput = {
  size: GridSize;
  difficulty: GridDifficulty;
  seed: string | number;
  excludeFingerprints?: ReadonlySet<string>;
};

export type AnalyzeInput = {
  definition: GridDefinition;
  difficulty: GridDifficulty;
  witnessIds?: readonly string[];
  witnessSnapshots?: readonly CardVariant[];
};

export type SolverWorkerRequest =
  | { kind: "solve"; input: GridProblem | (SolveByIdsInput & SolveCatalogVersion); maxNodes?: number }
  | { kind: "generate"; input: GenerateInput; maxAttempts?: number }
  | { kind: "analyze"; input: AnalyzeInput };

export type SolverWorkerResult =
  | Omit<Extract<SolverResult, { status: "SAT" }>, "assignment">
  | Exclude<SolverResult, { status: "SAT" }>;

type WorkerGrid = Omit<GeneratedGrid, "domains" | "witness"> & { domainIds: string[][]; witnessIds: string[] };
export type WorkerGenerationResult = Exclude<GridGenerationResult, { status: "generated" }> |
  { status: "generated"; grid: WorkerGrid; attempts: number };

export type JobIdentity = { jobId: string; revision: number | string };

export type WorkerJob = SolverWorkerRequest & JobIdentity & {
  timeoutMs: number;
  cancellation: Int32Array<SharedArrayBuffer>;
};

export type WorkerReply = JobIdentity & (
  | { kind: "solve"; result: SolverWorkerResult }
  | { kind: "generate" | "analyze"; result: WorkerGenerationResult }
);

type WorkerCatalog = { cards: readonly CardVariant[]; hash: string };

function indexCards(cards: readonly CardVariant[]) {
  return new Map(cards.map((card) => [card.id, card]));
}

function compactGeneration(result: GridGenerationResult): WorkerGenerationResult {
  if (result.status === "unavailable") return result;
  const { domains, witness, ...grid } = result.grid;
  return {
    status: "generated",
    attempts: result.attempts,
    grid: { ...grid, domainIds: domains.map((domain) => domain.map(({ id }) => id)), witnessIds: witness.map(({ id }) => id) },
  };
}

function runWorker(port: NonNullable<typeof parentPort>, catalog: WorkerCatalog) {
  const cardsById = indexCards(catalog.cards);
  let prepared: PreparedGridCatalog | undefined;

  function resolveDomains(input: SolveByIdsInput & SolveCatalogVersion, shouldStop: () => unknown): CardVariant[][] | undefined {
    // Older runs supply their own authoritative catalog subset, including variants whose IDs still exist.
    const index = input.catalogHash === catalog.hash ? cardsById : input.variantSnapshots && indexCards(input.variantSnapshots);
    if (!index) return undefined;
    const domains: CardVariant[][] = [];
    for (const domain of input.domainIds) {
      const cards: CardVariant[] = [];
      for (const id of domain) {
        const card = index.get(id);
        if (!card) return undefined;
        cards.push(card);
      }
      if (shouldStop()) return undefined;
      domains.push(cards);
    }
    return domains;
  }

  port.on("message", (job: WorkerJob) => {
    const identity = { jobId: job.jobId, revision: job.revision };
    const deadline = performance.now() + job.timeoutMs;
    const remaining = () => Math.max(0, deadline - performance.now());
    const shouldCancel = () => Atomics.load(job.cancellation, 0) !== 0;
    const stop = () => shouldCancel() ? "cancelled" : remaining() === 0 ? "budget" : undefined;
    const reply = (result: WorkerReply["result"]) => port.postMessage({ ...identity, kind: job.kind, result });
    if (job.kind === "solve") {
      const { input, maxNodes } = job;
      const domains = "domainIds" in input ? resolveDomains(input, stop) : input.domains;
      const stopped = stop();
      if (stopped || !domains) return reply({ status: "UNKNOWN", reason: stopped ?? "unsupported", nodes: 0 });
      const result = solveGrid({ size: input.size, lines: input.lines, domains, budget: { timeoutMs: remaining(), shouldCancel, maxNodes } });
      return reply(result.status === "SAT" ? { status: "SAT", nodes: result.nodes } : result);
    }

    const stopped = stop();
    if (stopped) return reply({ status: "unavailable", reason: stopped, attempts: 0 });
    if (job.kind === "generate") {
      if (job.maxAttempts === undefined || (Number.isSafeInteger(job.maxAttempts) && job.maxAttempts > 0)) {
        prepared ??= prepareGridCatalog(catalog.cards, stop);
        const prepStopped = stop();
        if (prepStopped) return reply({ status: "unavailable", reason: prepStopped, attempts: 0 });
      }
      const budget = { timeoutMs: remaining(), shouldCancel, maxAttempts: job.maxAttempts };
      const generated = generateGrid({ ...job.input, catalog: catalog.cards, prepared, budget });
      return reply(compactGeneration(generated));
    }
    const { definition, difficulty, witnessIds, witnessSnapshots } = job.input;
    const witnessIndex = witnessSnapshots ? indexCards(witnessSnapshots) : cardsById;
    const witness = witnessIds?.map((id) => witnessIndex.get(id)).filter((card) => card !== undefined);
    const analyzed = analyzeGrid({ definition, difficulty, witness, catalog: catalog.cards, budget: { timeoutMs: remaining(), shouldCancel } });
    return reply(compactGeneration(analyzed));
  });
}

if (parentPort) runWorker(parentPort, workerData.catalog as WorkerCatalog);
