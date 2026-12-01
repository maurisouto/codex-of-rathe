/**
 * Three of a Kind feasibility benchmark (Master Implementation Prompt §18).
 *
 * Reproducible, seeded measurements against the production catalog adapter and solver:
 *   boards       generate boards for one configuration and replay successive moves
 *   concurrency  load the production worker pool and measure latency, event loop and memory
 *   summarize    aggregate JSONL output into a summary JSON document
 *
 * Usage (from apps/api):
 *   npx tsx scripts/three-of-a-kind-benchmark.ts boards --size 3 --difficulty EASY --start 0 --count 100 --out out/3-EASY.jsonl
 *   npx tsx scripts/three-of-a-kind-benchmark.ts concurrency --out out/concurrency.json
 *   npx tsx scripts/three-of-a-kind-benchmark.ts summarize --in out --out summary.json
 *
 * Soundness checks deliberately avoid the production evaluators: the independent checker below
 * re-implements individual conditions, name uniqueness and every LINE family from their
 * player-facing definitions.
 */
import { appendFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { monitorEventLoopDelay, performance } from "node:perf_hooks";
import { initCardCatalog } from "@/server/services/card-catalog-service";
import { getThreeOfAKindCatalog, getThreeOfAKindCatalogHash } from "@/server/three-of-a-kind/catalog-adapter";
import type { CardVariant } from "@/server/three-of-a-kind/constraint-model";
import type { LineConstraint } from "@/server/three-of-a-kind/collective-constraints";
import {
  GRID_DIFFICULTIES,
  GRID_SIZES,
  generateGrid,
  prepareGridCatalog,
  type GeneratedGrid,
  type GridDefinition,
  type GridDifficulty,
  type GridSize,
} from "@/server/three-of-a-kind/grid-generator";
import type { IndividualCondition } from "@/server/three-of-a-kind/individual-conditions";
import { solveGrid, type SolverResult } from "@/server/three-of-a-kind/solver";
import { SolverWorkerPool } from "@/server/three-of-a-kind/solver-worker-pool";

// Production budgets (api-store.ts FEASIBILITY_TIMEOUT_MS, api-pool.ts GENERATION_TIMEOUT_MS).
const FEASIBILITY_TIMEOUT_MS = 1_000;
const GENERATION_TIMEOUT_MS = 4_000;
const NAIVE_NODE_CAP = 250_000;
const NAIVE_MAX_EMPTY = 3;
// Exhaustive confirmations per board; later UNSAT states rely on the solution-consistency check.
const NAIVE_PER_BOARD = 3;

type Args = Record<string, string>;
function parseArgs(argv: string[]): { mode: string; args: Args } {
  const [mode = "", ...rest] = argv;
  const args: Args = {};
  for (let index = 0; index < rest.length; index += 2) args[rest[index]!.replace(/^--/, "")] = rest[index + 1] ?? "";
  return { mode, args };
}

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

function rng(seed: string) {
  let state = hashSeed(seed) || 1;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, int: (end: number) => Math.floor(next() * end), pick: <T>(items: readonly T[]) => items[Math.floor(next() * items.length)]! };
}

// ---------------------------------------------------------------------------
// Independent checker. Mirrors the documented semantics, not the production code.

function value(card: CardVariant, attribute: "pitch" | "cost" | "attack" | "defense"): number | undefined {
  const raw = card[attribute];
  if (raw.kind !== "number" || !Number.isInteger(raw.value)) return undefined;
  if (attribute === "pitch" && (raw.value < 1 || raw.value > 3)) return undefined;
  return raw.value;
}

const fields = { class: "classes", talent: "talents", type: "types", subtype: "subtypes" } as const;
const norm = (text: string) => text.trim().toLowerCase().replace(/\s+/g, " ");

function meets(condition: IndividualCondition, card: CardVariant): boolean {
  if (condition.type === "all") return condition.conditions.every((part) => meets(part, card));
  if (condition.type === "category") return card[fields[condition.attribute]].some((entry) => norm(entry) === norm(condition.value));
  const actual = value(card, condition.attribute);
  if (actual === undefined) return false;
  if (condition.operator === "range") return actual >= condition.min && actual <= condition.max;
  if (condition.operator === "min") return actual >= condition.value;
  if (condition.operator === "max") return actual <= condition.value;
  return actual === condition.value;
}

function matchesCount(card: CardVariant, attribute: string, wanted: number | string): boolean | undefined {
  if (attribute === "pitch" || attribute === "cost" || attribute === "attack" || attribute === "defense") {
    const actual = value(card, attribute);
    return actual === undefined ? undefined : actual === wanted;
  }
  const values = card[fields[attribute as keyof typeof fields]];
  if (values.length === 0) return undefined;
  return values.some((entry) => norm(entry) === norm(String(wanted)));
}

function lineHolds(rule: LineConstraint, cards: readonly CardVariant[]): boolean {
  switch (rule.type) {
    case "exact-sum":
    case "minimum-sum":
    case "maximum-sum": {
      const values = cards.map((card) => value(card, rule.attribute));
      if (values.some((entry) => entry === undefined)) return false;
      const total = (values as number[]).reduce((a, b) => a + b, 0);
      return rule.type === "exact-sum" ? total === rule.target : rule.type === "minimum-sum" ? total >= rule.target : total <= rule.target;
    }
    case "exact-count": {
      const hits = cards.map((card) => matchesCount(card, rule.attribute, rule.value));
      if (hits.some((entry) => entry === undefined)) return false;
      return hits.filter(Boolean).length === rule.count;
    }
    case "required-distribution": {
      // Each card fills exactly one bucket it matches; bucket counts total the line length.
      const options = cards.map((card) => rule.counts.flatMap(({ value: wanted }, bucket) => {
        const hit = matchesCount(card, rule.attribute, wanted);
        return hit === undefined ? [-1] : hit ? [bucket] : [];
      }));
      if (options.some((list) => list.includes(-1))) return false;
      const left = rule.counts.map(({ count }) => count);
      const place = (index: number): boolean => {
        if (index === options.length) return left.every((count) => count === 0);
        for (const bucket of options[index]!) {
          if (left[bucket]! === 0) continue;
          left[bucket]! -= 1;
          if (place(index + 1)) return true;
          left[bucket]! += 1;
        }
        return false;
      };
      return place(0);
    }
    case "all-different": {
      const values = cards.map((card) => value(card, rule.attribute));
      return !values.some((entry) => entry === undefined) && new Set(values).size === values.length;
    }
    case "all-equal": {
      const values = cards.map((card) => value(card, rule.attribute));
      return !values.some((entry) => entry === undefined) && new Set(values).size <= 1;
    }
  }
}

function independentValid(definition: GridDefinition, board: readonly CardVariant[]): boolean {
  const { size } = definition;
  if (board.length !== size * size) return false;
  for (const [cell, card] of board.entries()) {
    if (!meets(definition.rows[Math.floor(cell / size)]!, card) || !meets(definition.columns[cell % size]!, card)) return false;
  }
  if (new Set(board.map((card) => norm(card.canonicalName))).size !== board.length) return false;
  return definition.lines.every((rule) => lineHolds(rule, rule.cells.map((cell) => board[cell]!)));
}

/** Consistent when every placed card matches the solution at that cell by name and line projections. */
function consistentWith(definition: GridDefinition, placed: readonly (CardVariant | null)[], solution: readonly CardVariant[]): boolean {
  return placed.every((card, cell) => {
    if (!card) return true;
    const other = solution[cell]!;
    if (card.id === other.id) return true;
    if (norm(card.canonicalName) !== norm(other.canonicalName)) return false;
    const lines = definition.lines.filter((rule) => rule.cells.includes(cell));
    const swapped = solution.map((entry, index) => index === cell ? card : entry);
    return lines.every((rule) => lineHolds(rule, rule.cells.map((index) => swapped[index]!)));
  });
}

type NaiveResult = "SAT" | "UNSAT" | "INCONCLUSIVE";
/** Plain backtracking over the empty cells with complete-line checks only. */
function naiveSearch(definition: GridDefinition, domains: readonly (readonly CardVariant[])[], placed: readonly (CardVariant | null)[]): NaiveResult {
  const empty = placed.flatMap((card, cell) => card ? [] : [cell]);
  const board = [...placed];
  const used = new Set(placed.flatMap((card) => card ? [norm(card.canonicalName)] : []));
  let nodes = 0;
  const ordered = empty.map((cell) => {
    const seen = new Set<string>();
    // Variants with the same name and identical numeric/category values are interchangeable here.
    const options = domains[cell]!.filter((card) => {
      const key = JSON.stringify([norm(card.canonicalName), card.pitch, card.cost, card.attack, card.defense, card.classes, card.talents, card.types, card.subtypes]);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return { cell, options };
  }).sort((a, b) => a.options.length - b.options.length);
  const fullLinesOk = (cell: number) => definition.lines.every((rule) => !rule.cells.includes(cell) ||
    rule.cells.some((index) => !board[index]) || lineHolds(rule, rule.cells.map((index) => board[index]!)));
  function search(depth: number): NaiveResult {
    if (depth === ordered.length) return independentValid(definition, board as CardVariant[]) ? "SAT" : "UNSAT";
    const { cell, options } = ordered[depth]!;
    let inconclusive = false;
    for (const card of options) {
      if (++nodes > NAIVE_NODE_CAP) return "INCONCLUSIVE";
      const key = norm(card.canonicalName);
      if (used.has(key)) continue;
      board[cell] = card;
      used.add(key);
      const result = fullLinesOk(cell) ? search(depth + 1) : "UNSAT";
      used.delete(key);
      board[cell] = null;
      if (result === "SAT") return "SAT";
      if (result === "INCONCLUSIVE") inconclusive = true;
      if (nodes > NAIVE_NODE_CAP) return "INCONCLUSIVE";
    }
    return inconclusive ? "INCONCLUSIVE" : "UNSAT";
  }
  return search(0);
}

// ---------------------------------------------------------------------------
// Board replay

type Phase = "initial" | "strategic" | "harmful" | "pitch-change" | "removal" | "recovery" | "late-adversarial";
type SolveRecord = {
  phase: Phase;
  empty: number;
  status: SolverResult["status"];
  reason?: string;
  ms: number;
  retried: boolean;
  nodes: number;
  baselineMs?: number;
  verdict?: "sound-sat" | "unsound-sat" | "false-deadlock" | "confirmed-unsat" | "unverified-unsat" | "witness-unknown";
};

function feasibility(grid: GeneratedGrid, placed: readonly (CardVariant | null)[]) {
  const domains = grid.domains.map((domain, cell) => placed[cell] ? [placed[cell]!] : domain);
  const run = () => {
    const started = performance.now();
    const result = solveGrid({ size: grid.size, domains, lines: grid.definition.lines, budget: { timeoutMs: FEASIBILITY_TIMEOUT_MS } });
    return { result, ms: performance.now() - started };
  };
  let { result, ms } = run();
  let retried = false;
  // Production retries a budget UNKNOWN once (api-store.ts verifyFeasibility).
  if (result.status === "UNKNOWN" && result.reason === "budget") {
    retried = true;
    const second = run();
    result = second.result;
    ms += second.ms;
  }
  let baselineMs: number | undefined;
  if (grid.definition.lines.length) {
    const started = performance.now();
    solveGrid({ size: grid.size, domains, lines: [], budget: { timeoutMs: FEASIBILITY_TIMEOUT_MS } });
    baselineMs = performance.now() - started;
  }
  return { result, ms, retried, baselineMs, domains };
}

function replayBoard(grid: GeneratedGrid, seed: string) {
  const random = rng(`${seed}:moves`);
  const { definition, witness, domains, size } = grid;
  const cells = size * size;
  const placed: (CardVariant | null)[] = Array(cells).fill(null);
  const solutions: CardVariant[][] = [witness];
  const records: SolveRecord[] = [];
  const last: { status: SolverResult["status"] } = { status: "SAT" };
  let victory = false;
  let naiveRuns = 0;

  const usedNames = () => new Set(placed.flatMap((card) => card ? [norm(card.canonicalName)] : []));
  const record = (phase: Phase) => {
    const { result, ms, retried, baselineMs } = feasibility(grid, placed);
    const empty = placed.filter((card) => !card).length;
    const entry: SolveRecord = { phase, empty, status: result.status, ms: Math.round(ms * 1000) / 1000, retried, nodes: result.nodes };
    if (baselineMs !== undefined) entry.baselineMs = Math.round(baselineMs * 1000) / 1000;
    if (result.status === "UNKNOWN") entry.reason = result.reason;
    const witnessConsistent = consistentWith(definition, placed, witness);
    if (result.status === "SAT") {
      const ok = independentValid(definition, result.assignment) && placed.every((card, cell) => !card || card.id === result.assignment[cell]!.id);
      entry.verdict = ok ? "sound-sat" : "unsound-sat";
      if (ok && solutions.length < 64) solutions.push(result.assignment);
    } else if (result.status === "UNSAT") {
      if (solutions.some((solution) => consistentWith(definition, placed, solution))) entry.verdict = "false-deadlock";
      else if (empty <= NAIVE_MAX_EMPTY && naiveRuns++ < NAIVE_PER_BOARD) {
        const naive = naiveSearch(definition, domains, placed);
        entry.verdict = naive === "SAT" ? "false-deadlock" : naive === "UNSAT" ? "confirmed-unsat" : "unverified-unsat";
      } else entry.verdict = "unverified-unsat";
    } else if (witnessConsistent) entry.verdict = "witness-unknown";
    records.push(entry);
    last.status = result.status;
    if (empty === 0 && independentValid(definition, placed as CardVariant[])) victory = true;
  };

  record("initial");
  const maxMoves = cells * 3;
  for (let move = 0; move < maxMoves && !victory; move += 1) {
    const empties = placed.flatMap((card, cell) => card ? [] : [cell]);
    const filled = placed.flatMap((card, cell) => card ? [cell] : []);
    const offWitness = filled.filter((cell) => placed[cell]!.id !== witness[cell]!.id);
    const roll = random.next();
    if ((last.status === "UNSAT" || empties.length === 0) && offWitness.length) {
      const cell = random.pick(offWitness);
      if (roll < 0.25 && last.status === "UNSAT") {
        placed[cell] = null;
        record("removal");
      } else {
        // Recovery is only legal when the witness name is not already used elsewhere.
        const name = norm(witness[cell]!.canonicalName);
        const clash = placed.findIndex((card, index) => index !== cell && card && norm(card.canonicalName) === name);
        if (clash >= 0) placed[clash] = null;
        placed[cell] = witness[cell]!;
        record("recovery");
      }
      continue;
    }
    if (filled.length && roll < 0.08) {
      const cell = random.pick(filled);
      const current = placed[cell]!;
      const alternatives = domains[cell]!.filter((card) => card.nameKey === current.nameKey && card.pitchLabel !== current.pitchLabel);
      if (alternatives.length) {
        placed[cell] = random.pick(alternatives);
        record("pitch-change");
        continue;
      }
    }
    if (!empties.length) break;
    const cell = random.pick(empties);
    const used = usedNames();
    const witnessCard = witness[cell]!;
    if (roll < 0.55 && !used.has(norm(witnessCard.canonicalName))) {
      placed[cell] = witnessCard;
      record("strategic");
    } else {
      const options = domains[cell]!.filter((card) => !used.has(norm(card.canonicalName)) && card.nameKey !== witnessCard.nameKey);
      if (!options.length) continue;
      placed[cell] = random.pick(options);
      record("harmful");
    }
  }

  // Adversarial late-game states: one constrained line differs from the witness with few cells left.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const board: (CardVariant | null)[] = [...witness];
    const line = definition.lines.length ? random.pick(definition.lines) : undefined;
    const target = line ? random.pick(line.cells) : random.int(cells);
    const others = Array.from({ length: cells }, (_, cell) => cell).filter((cell) => cell !== target);
    for (let blank = 0; blank < 2; blank += 1) board[others.splice(random.int(others.length), 1)[0]!] = null;
    const used = new Set(board.flatMap((card, cell) => card && cell !== target ? [norm(card.canonicalName)] : []));
    const options = domains[target]!.filter((card) => !used.has(norm(card.canonicalName)) && card.nameKey !== witness[target]!.nameKey);
    if (!options.length) continue;
    board[target] = random.pick(options);
    placed.splice(0, cells, ...board);
    record("late-adversarial");
  }
  return { records, victory };
}

function percentile(values: number[], p: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)]!;
}

async function boardsMode(args: Args) {
  const size = Number(args.size) as GridSize;
  const difficulty = args.difficulty as GridDifficulty;
  const start = Number(args.start ?? 0);
  const count = Number(args.count ?? 100);
  const out = args.out!;
  if (!GRID_SIZES.includes(size) || !GRID_DIFFICULTIES.includes(difficulty) || !out) throw new Error("Invalid arguments.");
  mkdirSync(dirname(out), { recursive: true });
  initCardCatalog();
  const catalog = getThreeOfAKindCatalog();
  const prepared = prepareGridCatalog(catalog);
  for (let index = start; index < start + count; index += 1) {
    const seed = `bench-v1-${size}-${difficulty}-${index}`;
    const started = performance.now();
    const generated = generateGrid({ size, difficulty, catalog, prepared, seed, budget: { timeoutMs: GENERATION_TIMEOUT_MS } });
    const generationMs = performance.now() - started;
    if (generated.status !== "generated") {
      appendFileSync(out, `${JSON.stringify({ seed, size, difficulty, generated: false, reason: generated.reason, attempts: generated.attempts, generationMs })}\n`);
      continue;
    }
    const { grid } = generated;
    const { records, victory } = replayBoard(grid, seed);
    const memory = process.memoryUsage();
    appendFileSync(out, `${JSON.stringify({
      seed, size, difficulty, generated: true, attempts: generated.attempts, generationMs: Math.round(generationMs * 1000) / 1000,
      fingerprint: grid.fingerprint, rating: grid.difficultyRating, lines: grid.definition.lines.map((rule) => rule.type),
      rarity: grid.quality.structuralRarity, minCandidates: grid.quality.minimumCandidateCount,
      victory, rssMb: Math.round(memory.rss / 1048576), heapMb: Math.round(memory.heapUsed / 1048576), records,
    })}\n`);
  }
}

// ---------------------------------------------------------------------------
// Concurrency through the production worker pool

async function concurrencyMode(args: Args) {
  const out = args.out!;
  initCardCatalog();
  const catalog = getThreeOfAKindCatalog();
  const prepared = prepareGridCatalog(catalog);
  const hash = getThreeOfAKindCatalogHash();
  // Mid-game states on the densest configurations: harmful placements on half the board.
  const states: { size: number; domains: CardVariant[][]; lines: LineConstraint[] }[] = [];
  for (const difficulty of ["HARD", "EXPERT"] as const) {
    for (const size of [4, 5] as const) {
      for (let index = 0; index < 8; index += 1) {
        const generated = generateGrid({ size, difficulty, catalog, prepared, seed: `bench-load-${size}-${difficulty}-${index}`, budget: { timeoutMs: GENERATION_TIMEOUT_MS } });
        if (generated.status !== "generated") continue;
        const { grid } = generated;
        const random = rng(`load-${index}`);
        const used = new Set<string>();
        const domains = grid.domains.map((domain, cell) => {
          if (random.next() > 0.5) return domain;
          const options = domain.filter((card) => !used.has(card.nameKey));
          if (!options.length) return domain;
          const card = random.pick(options);
          used.add(card.nameKey);
          return [card];
        });
        states.push({ size: grid.size, domains, lines: grid.definition.lines });
      }
    }
  }
  const results: Record<string, unknown>[] = [];
  for (const concurrency of [1, 4, 16, 32, 64]) {
    const pool = new SolverWorkerPool(catalog, hash);
    // Warm both workers before measuring.
    await Promise.all([0, 1].map((revision) => pool.solve(states[revision]!, { revision, timeoutMs: FEASIBILITY_TIMEOUT_MS })));
    const loop = monitorEventLoopDelay({ resolution: 10 });
    loop.enable();
    const before = process.memoryUsage().rss;
    const latencies: number[] = [];
    const statuses: Record<string, number> = {};
    let revision = 10;
    const rounds = 4;
    const wallStarted = performance.now();
    for (let round = 0; round < rounds; round += 1) {
      await Promise.all(Array.from({ length: concurrency }, async (_, index) => {
        const state = states[(round * concurrency + index) % states.length]!;
        const started = performance.now();
        const { result } = await pool.solve(state, { revision: revision++, timeoutMs: FEASIBILITY_TIMEOUT_MS });
        latencies.push(performance.now() - started);
        const key = result.status === "UNKNOWN" ? `UNKNOWN:${result.reason}` : result.status;
        statuses[key] = (statuses[key] ?? 0) + 1;
      }));
    }
    const wallMs = performance.now() - wallStarted;
    loop.disable();
    const after = process.memoryUsage().rss;
    await pool.close();
    results.push({
      concurrency, requests: latencies.length, wallMs: Math.round(wallMs),
      latencyMs: { p50: percentile(latencies, 50), p95: percentile(latencies, 95), p99: percentile(latencies, 99), max: Math.max(...latencies) },
      statuses,
      eventLoopDelayMs: { p50: loop.percentile(50) / 1e6, p99: loop.percentile(99) / 1e6, max: loop.max / 1e6 },
      rssBeforeMb: Math.round(before / 1048576), rssAfterMb: Math.round(after / 1048576),
    });
  }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify({ catalogHash: hash, states: states.length, timeoutMs: FEASIBILITY_TIMEOUT_MS, node: process.version, results }, null, 2)}\n`);
}

// ---------------------------------------------------------------------------
// Summary

type BoardLine = {
  size: number; difficulty: string; generated: boolean; reason?: string; attempts: number; generationMs: number;
  victory?: boolean; rssMb?: number; records?: SolveRecord[]; lines?: string[]; rarity?: string[]; rating?: number;
};

function summarizeMode(args: Args) {
  const input = args.in!;
  const boards: BoardLine[] = readdirSync(input).filter((file) => file.endsWith(".jsonl")).flatMap((file) =>
    readFileSync(join(input, file), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line) as BoardLine));
  const round = (value: number) => Math.round(value * 100) / 100;
  const stats = (values: number[]) => ({ n: values.length, p50: round(percentile(values, 50)), p95: round(percentile(values, 95)), p99: round(percentile(values, 99)), max: round(values.length ? Math.max(...values) : 0) });
  const configurations = GRID_SIZES.flatMap((size) => GRID_DIFFICULTIES.map((difficulty) => {
    const subset = boards.filter((board) => board.size === size && board.difficulty === difficulty);
    const generated = subset.filter((board) => board.generated);
    const records = generated.flatMap((board) => board.records ?? []);
    const count = (predicate: (record: SolveRecord) => boolean) => records.filter(predicate).length;
    const families: Record<string, number> = {};
    for (const board of generated) for (const type of board.lines ?? []) families[type] = (families[type] ?? 0) + 1;
    const tiers: Record<string, number> = {};
    for (const board of generated) {
      const weights = { common: 0, uncommon: 1, rare: 2 } as Record<string, number>;
      const scarcity = (board.rarity ?? []).reduce((total, band) => total + weights[band]!, 0) / Math.max(1, board.rarity?.length ?? 1);
      const tier = scarcity >= 1 ? "3050" : scarcity >= 0.5 ? "3025" : "3000";
      tiers[tier] = (tiers[tier] ?? 0) + 1;
    }
    return {
      size, difficulty,
      attempted: subset.length,
      generated: generated.length,
      generationFailures: subset.filter((board) => !board.generated).map((board) => board.reason),
      generationMs: stats(generated.map((board) => board.generationMs)),
      feasibilityChecks: records.length,
      sat: count((r) => r.status === "SAT"), unsat: count((r) => r.status === "UNSAT"), unknown: count((r) => r.status === "UNKNOWN"),
      unknownReasons: records.filter((r) => r.status === "UNKNOWN").reduce<Record<string, number>>((all, r) => ({ ...all, [r.reason ?? "?"]: (all[r.reason ?? "?"] ?? 0) + 1 }), {}),
      retried: count((r) => r.retried),
      feasibilityMs: stats(records.map((r) => r.ms)),
      matchingBaselineMs: stats(records.flatMap((r) => r.baselineMs === undefined ? [] : [r.baselineMs])),
      verdicts: records.reduce<Record<string, number>>((all, r) => r.verdict ? { ...all, [r.verdict]: (all[r.verdict] ?? 0) + 1 } : all, {}),
      phases: records.reduce<Record<string, number>>((all, r) => ({ ...all, [r.phase]: (all[r.phase] ?? 0) + 1 }), {}),
      unsatByPhase: records.filter((r) => r.status === "UNSAT").reduce<Record<string, number>>((all, r) => ({ ...all, [r.phase]: (all[r.phase] ?? 0) + 1 }), {}),
      boardsReachingVictory: generated.filter((board) => board.victory).length,
      lineFamilies: families,
      maximumScoreTiers: tiers,
      difficultyRating: stats(generated.map((board) => board.rating ?? 0)),
      peakRssMb: Math.max(0, ...generated.map((board) => board.rssMb ?? 0)),
    };
  }));
  const all = boards.filter((board) => board.generated).flatMap((board) => board.records ?? []);
  const totals = {
    boardsAttempted: boards.length,
    boardsGenerated: boards.filter((board) => board.generated).length,
    feasibilityChecks: all.length,
    sat: all.filter((r) => r.status === "SAT").length,
    unsat: all.filter((r) => r.status === "UNSAT").length,
    unknown: all.filter((r) => r.status === "UNKNOWN").length,
    falseDeadlocks: all.filter((r) => r.verdict === "false-deadlock").length,
    unsoundSat: all.filter((r) => r.verdict === "unsound-sat").length,
    confirmedUnsat: all.filter((r) => r.verdict === "confirmed-unsat").length,
    unverifiedUnsat: all.filter((r) => r.verdict === "unverified-unsat").length,
    witnessConsistentUnknown: all.filter((r) => r.verdict === "witness-unknown").length,
    feasibilityMs: stats(all.map((r) => r.ms)),
    collectiveFeasibilityMs: stats(boards.filter((board) => board.generated && board.difficulty !== "EASY").flatMap((board) => (board.records ?? []).map((r) => r.ms))),
    matchingBaselineMs: stats(all.flatMap((r) => r.baselineMs === undefined ? [] : [r.baselineMs])),
  };
  writeFileSync(args.out!, `${JSON.stringify({ node: process.version, totals, configurations }, null, 2)}\n`);
  console.log(JSON.stringify(totals, null, 2));
}

const { mode, args } = parseArgs(process.argv.slice(2));
const modes: Record<string, (args: Args) => unknown> = { boards: boardsMode, concurrency: concurrencyMode, summarize: summarizeMode };
const handler = modes[mode];
if (!handler) {
  console.error("Usage: three-of-a-kind-benchmark.ts <boards|concurrency|summarize> [--options]");
  process.exit(1);
}
await handler(args);
process.exit(0);
