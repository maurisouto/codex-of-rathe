import { performance } from "node:perf_hooks";
import { hasUniqueBoardNames, isRecord, MAX_GRID_SIZE, type CardVariant } from "./constraint-model";
import {
  evaluateLineConstraint,
  evaluateProjectedLineFeasibility,
  isLineConstraint,
  projectLineValue,
  type LineConstraint,
} from "./collective-constraints";

export type GridProblem = {
  size: number;
  domains: readonly (readonly CardVariant[])[];
  lines: readonly LineConstraint[];
};

export type SolverBudget = {
  maxNodes?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
  shouldCancel?: () => boolean;
};

export type SolverUnknownReason = "budget" | "cancelled" | "unsupported";
export type SolverResult =
  | { status: "SAT"; assignment: CardVariant[]; nodes: number }
  | { status: "UNSAT"; nodes: number }
  | { status: "UNKNOWN"; reason: SolverUnknownReason; nodes: number };

const DEFAULT_NODES = 50_000;
const DEFAULT_TIMEOUT_MS = 250;
const PROPAGATION_PASSES = 2;

type Profile = {
  values: number[];
  names: Map<string, CardVariant>;
};

type CellDomain = {
  profiles: readonly Profile[];
  names?: ReadonlyMap<string, CardVariant>;
};

type IndexedLine = {
  rule: LineConstraint;
  profileSlots: number[];
};

function validGrid(problem: GridProblem): boolean {
  const { size, domains, lines } = problem;
  return Number.isSafeInteger(size) && size >= 1 && size <= MAX_GRID_SIZE &&
    Array.isArray(domains) && domains.length === size ** 2 && Array.from(domains).every(Array.isArray) &&
    Array.isArray(lines) && Array.from(lines).every((line) => {
      if (!isLineConstraint(line) || line.cells.length !== size || line.cells.some((cell) => cell >= domains.length)) return false;
      const first = line.cells[0]!;
      return line.cells.every((cell) => Math.floor(cell / size) === Math.floor(first / size)) ||
        line.cells.every((cell) => cell % size === first % size);
    });
}

export function validateGridAssignment(problem: GridProblem, assignment: readonly CardVariant[]): boolean {
  if (!validGrid(problem) || assignment.length !== problem.domains.length) return false;
  const authoritative: CardVariant[] = [];
  for (const [cell, domain] of problem.domains.entries()) {
    const id = assignment[cell]?.id;
    if (!id) return false;
    const card = domain.find((variant) => variant?.id === id);
    if (!isCardVariant(card)) return false;
    authoritative.push(card);
  }
  return hasUniqueBoardNames(authoritative) && problem.lines.every((line) => evaluateLineConstraint(line, authoritative));
}

function makeBudget(budget: SolverBudget) {
  const maxNodes = budget.maxNodes ?? DEFAULT_NODES;
  const timeoutMs = budget.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const deadline = performance.now() + timeoutMs;
  let reason: SolverUnknownReason | null = null;
  let operations = 0;
  let nodes = 0;

  function check(): boolean {
    if (reason) return false;
    if (budget.signal?.aborted || budget.shouldCancel?.()) reason = "cancelled";
    else if (performance.now() >= deadline) reason = "budget";
    return !reason;
  }

  return {
    check,
    step: () => !reason && (++operations % 256 !== 0 || check()),
    beginNode() {
      if (!check()) return false;
      if (nodes >= maxNodes) {
        reason = "budget";
        return false;
      }
      nodes += 1;
      return true;
    },
    nodes: () => nodes,
    reason: () => reason,
    valid: Number.isSafeInteger(maxNodes) && maxNodes >= 0 && Number.isFinite(timeoutMs) && timeoutMs >= 0,
  };
}
type Budget = ReturnType<typeof makeBudget>;

function isAttribute(value: unknown): boolean {
  if (!isRecord(value)) return false;
  if (value.kind === "missing") return true;
  if (value.kind === "special") return typeof value.label === "string" && value.label.length > 0;
  return value.kind === "number" && Number.isSafeInteger(value.value);
}

function isCardVariant(value: unknown): value is CardVariant {
  if (!isRecord(value) || typeof value.id !== "string" || !value.id ||
      typeof value.nameKey !== "string" || !value.nameKey ||
      typeof value.canonicalName !== "string" || !value.canonicalName ||
      (value.pitchLabel !== null && typeof value.pitchLabel !== "string")) return false;
  const categories = [value.classes, value.talents, value.types, value.subtypes];
  return categories.every((values) => Array.isArray(values) && Array.from(values).every((entry) => typeof entry === "string")) &&
    [value.pitch, value.cost, value.attack, value.defense].every(isAttribute);
}

function profilesForCell(
  cards: readonly CardVariant[],
  lines: readonly LineConstraint[],
  budget: Budget,
  validatedCards: WeakSet<CardVariant>,
): Profile[] | "unsupported" | null {
  const profiles = new Map<string, Profile>();
  for (const card of cards) {
    if (!budget.step()) return null;
    if (!validatedCards.has(card)) {
      if (!isCardVariant(card)) return "unsupported";
      validatedCards.add(card);
    }
    const values = lines.map((line) => projectLineValue(line, card));
    // Such a card remains a valid human placement when its CELL rules allow it.
    // A solver witness cannot use it on this line because the LINE rule would fail.
    if (values.some((value) => value === undefined)) continue;
    const signature = values.join(",");
    let profile = profiles.get(signature);
    if (!profile) {
      profile = { values: values as number[], names: new Map() };
      profiles.set(signature, profile);
    }
    if (!profile.names.has(card.nameKey)) profile.names.set(card.nameKey, card);
  }
  return [...profiles.values()];
}

function namesForCell(domain: CellDomain, budget: Budget): ReadonlyMap<string, CardVariant> | null {
  if (domain.names) return domain.names;
  if (domain.profiles.length === 1) return domain.profiles[0]!.names;
  const names = new Map<string, CardVariant>();
  for (const profile of domain.profiles) {
    for (const [name, card] of profile.names) {
      if (!budget.step()) return null;
      if (!names.has(name)) names.set(name, card);
    }
  }
  domain.names = names;
  return names;
}

function matchGrid(domains: readonly CellDomain[], budget: Budget): CardVariant[] | null {
  const names = domains.map((domain) => namesForCell(domain, budget));
  if (names.some((domain) => !domain?.size)) return null;
  const order = names.map((domain, cell) => ({ cell, count: domain!.size })).sort((a, b) => a.count - b.count);
  const owners = new Map<string, number>();
  const assignment: CardVariant[] = [];

  function augment(cell: number, seen: Set<string>): boolean {
    for (const [name, card] of names[cell]!) {
      if (!budget.step()) return false;
      if (seen.has(name)) continue;
      seen.add(name);
      const owner = owners.get(name);
      if (owner === undefined || augment(owner, seen)) {
        owners.set(name, cell);
        assignment[cell] = card;
        return true;
      }
      if (budget.reason()) return false;
    }
    return false;
  }

  for (const { cell } of order) {
    if (!augment(cell, new Set())) return null;
  }
  return assignment;
}

type PropagationResult = "possible" | "impossible" | "stopped";

function propagate(domains: CellDomain[], lines: readonly IndexedLine[], budget: Budget): PropagationResult {
  for (let pass = 0; pass < PROPAGATION_PASSES; pass += 1) {
    let changed = false;
    for (const { rule, profileSlots } of lines) {
      if (!budget.check()) return "stopped";
      const projected = rule.cells.map((cell, index) => {
        const slot = profileSlots[index]!;
        return [...new Set(domains[cell]!.profiles.map(({ values }) => values[slot]!))];
      });
      const feasibility = evaluateProjectedLineFeasibility(rule, projected, budget.check);
      if (!budget.check()) return "stopped";
      if (feasibility === "impossible") return "impossible";
      for (const [index, cell] of rule.cells.entries()) {
        const values = projected[index]!;
        if (values.length <= 1) continue;
        const narrowed = [...projected];
        const supported = new Set<number>();
        for (const value of values) {
          if (!budget.step()) return "stopped";
          narrowed[index] = [value];
          const feasibility = evaluateProjectedLineFeasibility(rule, narrowed, budget.check);
          if (!budget.check()) return "stopped";
          if (feasibility !== "impossible") supported.add(value);
        }
        if (supported.size === 0) return "impossible";
        if (supported.size < values.length) {
          const slot = profileSlots[index]!;
          domains[cell] = { profiles: domains[cell]!.profiles.filter((profile) => supported.has(profile.values[slot]!)) };
          projected[index] = [...supported];
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
  return "possible";
}

export function solveGrid(problem: GridProblem & { budget?: SolverBudget }): SolverResult {
  const budget = makeBudget(problem.budget ?? {});
  const unknown = (reason: SolverUnknownReason): SolverResult => ({ status: "UNKNOWN", reason, nodes: budget.nodes() });
  const unsat = (): SolverResult => budget.check() ? { status: "UNSAT", nodes: budget.nodes() } : unknown(budget.reason()!);
  if (!budget.valid || !validGrid(problem)) return unknown("unsupported");
  if (!budget.check()) return unknown(budget.reason()!);
  if (problem.budget?.maxNodes === 0) return unknown("budget");

  const linesByCell = Array.from({ length: problem.domains.length }, () => [] as LineConstraint[]);
  const lines: IndexedLine[] = problem.lines.map((rule) => ({
    rule,
    profileSlots: rule.cells.map((cell) => linesByCell[cell]!.push(rule) - 1),
  }));
  const initial: CellDomain[] = [];
  const validatedCards = new WeakSet<CardVariant>();
  for (const [index, cards] of problem.domains.entries()) {
    const profiles = profilesForCell(cards, linesByCell[index]!, budget, validatedCards);
    if (profiles === "unsupported") return unknown("unsupported");
    if (!profiles) return unknown(budget.reason()!);
    initial.push({ profiles });
  }

  function search(domains: CellDomain[]): SolverResult {
    if (!budget.beginNode()) return unknown(budget.reason()!);
    const propagation = propagate(domains, lines, budget);
    if (propagation === "stopped" || !budget.check()) return unknown(budget.reason()!);
    if (propagation === "impossible") return unsat();
    const assignment = matchGrid(domains, budget);
    if (!budget.check()) return unknown(budget.reason()!);
    if (!assignment) return unsat();
    const failed = lines.filter(({ rule }) => !evaluateLineConstraint(rule, assignment));
    if (!budget.check()) return unknown(budget.reason()!);
    if (failed.length === 0) return { status: "SAT", assignment, nodes: budget.nodes() };

    // A violating matching witness is not a proof. Search alternative rule profiles while
    // keeping every equivalent name available to the next exact matching pass.
    const conflicts = new Map<number, number>();
    for (const { rule } of failed) {
      for (const cell of rule.cells) conflicts.set(cell, (conflicts.get(cell) ?? 0) + 1);
    }
    let split: number | undefined;
    for (const cell of conflicts.keys()) {
      const count = domains[cell]!.profiles.length;
      if (count <= 1) continue;
      if (split === undefined || count < domains[split]!.profiles.length ||
          (count === domains[split]!.profiles.length && conflicts.get(cell)! > conflicts.get(split)!)) split = cell;
    }
    if (split === undefined) return unsat();
    for (const profile of domains[split]!.profiles) {
      const branch = [...domains];
      branch[split] = { profiles: [profile] };
      const result = search(branch);
      if (result.status !== "UNSAT") return result;
    }
    return unsat();
  }

  return search(initial);
}
