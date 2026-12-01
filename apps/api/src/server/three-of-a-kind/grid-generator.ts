import { createHash } from "node:crypto";
import { performance } from "node:perf_hooks";
import {
  categoryValues,
  isRecord,
  normalizeCategory,
  numericValue,
  type CardVariant,
  type CategoricalAttribute,
  type NumericAttribute,
} from "./constraint-model";
import {
  deriveLineConstraints,
  evaluateLineConstraint,
  isIntroductoryLineConstraint,
  isLineConstraint,
  lineConstraintComplexity,
  projectLineValue,
  type LineConstraint,
} from "./collective-constraints";
import {
  buildGridDomains,
  individualConditionComplexity,
  isIndividualCondition,
  matchesIndividualCondition,
  type AtomicCondition,
  type IndividualCondition,
} from "./individual-conditions";
import { solveGrid, validateGridAssignment, type SolverUnknownReason } from "./solver";

export type GridSize = 3 | 4 | 5;
export type GridDifficulty = "EASY" | "NORMAL" | "HARD" | "EXPERT";
export type GridDefinition = {
  size: GridSize;
  rows: IndividualCondition[];
  columns: IndividualCondition[];
  lines: LineConstraint[];
};

export const GRID_CONSTRAINT_VERSION = 1;
export const GRID_GENERATOR_VERSION = 1;
export const GRID_SIZES = [3, 4, 5] as const satisfies readonly GridSize[];
export const GRID_DIFFICULTIES = ["EASY", "NORMAL", "HARD", "EXPERT"] as const satisfies readonly GridDifficulty[];
export const GRID_LINE_COUNTS: Record<GridDifficulty, number> = { EASY: 0, NORMAL: 1, HARD: 2, EXPERT: 3 };

/** Provisional candidate-count bands pending gameplay calibration. */
export type StructuralRarity = "common" | "uncommon" | "rare";
export type GridQuality = {
  initialCandidateCounts: number[];
  structuralRarity: StructuralRarity[];
  minimumCandidateCount: number;
  distinctNames: number;
  sharedNameShare: number;
  individualComplexity: number;
  collectiveComplexity: number;
  /** Crossings with a legal witness substitution that changes both LINE projections. */
  constrainedIntersections: number;
  collectiveFamilies: number;
};

export type GeneratedGrid = {
  definition: GridDefinition;
  size: GridSize;
  difficulty: GridDifficulty;
  constraintVersion: number;
  generatorVersion: number;
  fingerprint: string;
  /** Provisional structural estimate pending gameplay calibration. */
  difficultyRating: number;
  quality: GridQuality;
  domains: CardVariant[][];
  witness: CardVariant[];
};

export type GenerationBudget = { maxAttempts?: number; timeoutMs?: number; shouldCancel?: () => boolean };
type Unavailable = {
  status: "unavailable";
  reason: "no-grid" | "invalid-definition" | "quality-unverified" | SolverUnknownReason;
  attempts: number;
};
export type GridGenerationResult = { status: "generated"; grid: GeneratedGrid; attempts: number } | Unavailable;

type IndexedCondition = {
  rule: IndividualCondition;
  key: string;
  indexes: number[];
};

export type PreparedGridCatalog = {
  catalogHash: string;
  category: readonly IndexedCondition[];
  numeric: readonly IndexedCondition[];
};

type WorkingBudget = {
  stop: () => SolverUnknownReason | null;
  remaining: () => number;
  maxAttempts: number;
};

const DEFAULT_GENERATION_MS = 2_000;
const DEFAULT_ATTEMPTS = 32;
const NUMERIC_ATTRIBUTES = ["cost", "defense", "attack", "pitch"] as const satisfies readonly NumericAttribute[];
const CATEGORY_ATTRIBUTES = ["class", "talent", "type", "subtype"] as const satisfies readonly CategoricalAttribute[];
const EXCLUDED_CATEGORIES = new Set(["generic", "notclassed", "non-attack", "none"]);
const STEP_LIMIT_PER_LINE = 160;

function compareStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function sortByKey<T>(values: readonly T[], key: (value: T) => string): T[] {
  return [...values].sort((a, b) => compareStrings(key(a), key(b)));
}

function conditionKey(rule: IndividualCondition): string {
  if (rule.type === "all") return JSON.stringify(["all", rule.version, rule.conditions.map(conditionKey).sort()]);
  if (rule.type === "category") return JSON.stringify(["category", rule.version, rule.attribute, normalizeCategory(rule.value)]);
  if (rule.operator === "range") return JSON.stringify(["number", rule.version, rule.attribute, rule.operator, rule.min, rule.max]);
  return JSON.stringify(["number", rule.version, rule.attribute, rule.operator, rule.value]);
}

function orderedJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(orderedJson);
  if (value !== null && typeof value === "object") {
    const row = value as Record<string, unknown>;
    return Object.fromEntries(Object.keys(row).sort().map((key) => [key, orderedJson(row[key])]));
  }
  return value;
}

function normalizeLineValue(value: number | string): number | string {
  return typeof value === "string" ? normalizeCategory(value) : value;
}

function lineKey(rule: LineConstraint): string {
  const { scope, version, type, attribute } = rule;
  const base = { scope, version, type, attribute };
  let parameters: Record<string, unknown> = base;
  if (type === "required-distribution") {
    const counts = rule.counts.map(({ value, count }) => ({ value: normalizeLineValue(value), count }))
      .sort((a, b) => compareStrings(JSON.stringify(a.value), JSON.stringify(b.value)));
    parameters = { ...base, counts };
  } else if (type === "exact-count") {
    parameters = { ...base, value: normalizeLineValue(rule.value), count: rule.count };
  } else if (type !== "all-different" && type !== "all-equal") {
    parameters = { ...base, target: rule.target };
  }
  return JSON.stringify(orderedJson(parameters));
}

function lineLocation(size: GridSize, cells: readonly number[]): { axis: "rows" | "columns"; index: number } | undefined {
  if (cells.length !== size || new Set(cells).size !== size ||
      Array.from(cells).some((cell) => !Number.isSafeInteger(cell) || cell < 0 || cell >= size ** 2)) return undefined;
  const first = cells[0]!;
  const row = Math.floor(first / size);
  if (cells.every((cell) => Math.floor(cell / size) === row)) return { axis: "rows", index: row };
  const column = first % size;
  if (cells.every((cell) => cell % size === column)) return { axis: "columns", index: column };
  return undefined;
}

export function fingerprintGrid(definition: GridDefinition): string {
  const signatures = {
    rows: definition.rows.map((rule) => [conditionKey(rule)]),
    columns: definition.columns.map((rule) => [conditionKey(rule)]),
  };
  // All registered v1 LINE families ignore order. Directional families need a new canonicalization.
  for (const line of definition.lines) {
    const location = lineLocation(definition.size, line.cells);
    if (!location) throw new Error("Cannot fingerprint a collective rule outside a full row or column.");
    signatures[location.axis][location.index]!.push(lineKey(line));
  }
  const rows = signatures.rows.map((line) => JSON.stringify(line)).sort();
  const columns = signatures.columns.map((line) => JSON.stringify(line)).sort();
  const direct = JSON.stringify([definition.size, rows, columns]);
  const transposed = JSON.stringify([definition.size, columns, rows]);
  return createHash("sha256").update(String(GRID_CONSTRAINT_VERSION)).update(direct < transposed ? direct : transposed).digest("hex");
}

function seededRandom(seed: string | number) {
  let state = createHash("sha256").update(String(seed)).digest().readUInt32LE(0);
  return (end: number) => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return Math.floor((((value ^ (value >>> 14)) >>> 0) / 0x100000000) * end);
  };
}

function shuffle<T>(values: readonly T[], random: (end: number) => number): T[] {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = random(i + 1);
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function setupBudget(input: GenerationBudget = {}): WorkingBudget {
  const timeout = input.timeoutMs ?? DEFAULT_GENERATION_MS;
  const deadline = performance.now() + timeout;
  const maxAttempts = input.maxAttempts ?? DEFAULT_ATTEMPTS;
  let stopped: SolverUnknownReason | null = null;
  return {
    stop() {
      if (stopped) return stopped;
      if (!Number.isFinite(timeout) || timeout < 0 || !Number.isSafeInteger(maxAttempts) || maxAttempts < 0) stopped = "unsupported";
      else if (input.shouldCancel?.()) stopped = "cancelled";
      else if (performance.now() >= deadline) stopped = "budget";
      return stopped;
    },
    remaining: () => Math.max(0, deadline - performance.now()),
    maxAttempts,
  };
}

function conditionCandidates(catalog: readonly CardVariant[], stop: () => unknown): AtomicCondition[] | undefined {
  const rules = new Map<string, AtomicCondition>();
  const numericObservations = new Map<NumericAttribute, Set<number>>(NUMERIC_ATTRIBUTES.map((attribute) => [attribute, new Set()]));
  function add(rule: AtomicCondition) {
    const key = conditionKey(rule);
    if (!rules.has(key) && isIndividualCondition(rule)) rules.set(key, rule);
  }
  for (const [index, card] of catalog.entries()) {
    if (index % 128 === 0 && stop()) return undefined;
    for (const attribute of CATEGORY_ATTRIBUTES) {
      for (const value of categoryValues(card, attribute)) {
        if (EXCLUDED_CATEGORIES.has(normalizeCategory(value))) continue;
        add({ scope: "CELL", version: 1, type: "category", attribute, value });
      }
    }
    for (const attribute of NUMERIC_ATTRIBUTES) {
      const value = numericValue(card, attribute);
      if (value !== undefined) numericObservations.get(attribute)!.add(value);
    }
  }
  for (const [attribute, values] of numericObservations) {
    let minimum = Infinity;
    let maximum = -Infinity;
    for (const value of values) {
      minimum = Math.min(minimum, value);
      maximum = Math.max(maximum, value);
    }
    for (const value of values) {
      if (stop()) return undefined;
      add({ scope: "CELL", version: 1, type: "number", attribute, operator: "eq", value });
      if (attribute === "pitch") continue;
      if (minimum < value) {
        add({ scope: "CELL", version: 1, type: "number", attribute, operator: "max", value });
      }
      if (maximum > value) {
        add({ scope: "CELL", version: 1, type: "number", attribute, operator: "min", value });
      }
    }
  }
  return [...rules.entries()].sort(([a], [b]) => compareStrings(a, b)).map(([, rule]) => rule);
}

function readGridCatalog(catalog: readonly CardVariant[], stop: () => unknown) {
  if (stop()) return undefined;
  const cards = sortByKey(catalog, ({ id }) => id);
  const hash = createHash("sha256");
  for (const [index, card] of cards.entries()) {
    if (index % 128 === 0 && stop()) return undefined;
    const { id, canonicalName, nameKey, pitchLabel, classes, talents, types, subtypes } = card;
    const values = NUMERIC_ATTRIBUTES.map((attribute) => {
      const value = card[attribute];
      if (value.kind === "missing") return [value.kind];
      return [value.kind, value.kind === "number" ? value.value : value.label];
    });
    hash.update(JSON.stringify([id, canonicalName, nameKey, pitchLabel, classes, talents, types, subtypes, values]));
  }
  return stop() ? undefined : { cards, catalogHash: hash.digest("hex") };
}

function indexGridCatalog(cards: readonly CardVariant[], catalogHash: string, stop: () => unknown): PreparedGridCatalog | undefined {
  const rules = conditionCandidates(cards, stop);
  if (!rules || stop()) return undefined;
  const category: IndexedCondition[] = [];
  const numeric: IndexedCondition[] = [];
  const membership = new Set<string>();
  for (const rule of rules) {
    const indexes: number[] = [];
    const names = new Set<string>();
    for (const [index, card] of cards.entries()) {
      if (index % 128 === 0 && stop()) return undefined;
      if (!matchesIndividualCondition(rule, card)) continue;
      indexes.push(index);
      names.add(card.nameKey);
    }
    if (names.size < 4) continue;
    const axis = rule.type === "category" ? category : numeric;
    const signature = `${rule.type}:${indexes.join(",")}`;
    if (membership.has(signature)) continue;
    membership.add(signature);
    axis.push({ rule, indexes, key: conditionKey(rule) });
  }
  return stop() ? undefined : { catalogHash, category, numeric };
}

export function prepareGridCatalog(catalog: readonly CardVariant[]): PreparedGridCatalog;
export function prepareGridCatalog(catalog: readonly CardVariant[], stop: () => unknown): PreparedGridCatalog | undefined;
export function prepareGridCatalog(catalog: readonly CardVariant[], stop: () => unknown = () => false): PreparedGridCatalog | undefined {
  const source = readGridCatalog(catalog, stop);
  return source && indexGridCatalog(source.cards, source.catalogHash, stop);
}

function intersect(first: readonly number[], second: readonly number[]): number[] {
  const result: number[] = [];
  let left = 0;
  let right = 0;
  while (left < first.length && right < second.length) {
    const a = first[left]!;
    const b = second[right]!;
    if (a <= b) left += 1;
    if (b <= a) right += 1;
    if (a === b) result.push(a);
  }
  return result;
}

function compatible(first: IndexedCondition, second: IndexedCondition, cards: readonly CardVariant[], minimum: number): boolean {
  if (first.key === second.key) return false;
  const names = new Set<string>();
  let left = 0;
  let right = 0;
  while (left < first.indexes.length && right < second.indexes.length) {
    const a = first.indexes[left]!;
    const b = second.indexes[right]!;
    if (a <= b) left += 1;
    if (b <= a) right += 1;
    if (a !== b) continue;
    names.add(cards[a]!.nameKey);
    if (names.size >= minimum) return true;
  }
  return false;
}

function excludesVariant(domain: readonly number[], allowed: readonly number[]): boolean {
  let cursor = 0;
  for (const index of domain) {
    while (cursor < allowed.length && allowed[cursor]! < index) cursor += 1;
    if (allowed[cursor] !== index) return true;
  }
  return false;
}

function hasEffectiveAxes(axis: readonly IndexedCondition[], opposite: readonly IndexedCondition[]): boolean {
  return axis.every((condition) => opposite.some((crossing) => excludesVariant(crossing.indexes, condition.indexes)));
}

function preferDifferentColumns(columns: readonly IndexedCondition[], size: GridSize): IndexedCondition[] {
  const selected: IndexedCondition[] = [];
  const attributes = new Set<string>();
  for (const column of columns) {
    if (column.rule.type === "all" || attributes.has(column.rule.attribute)) continue;
    attributes.add(column.rule.attribute);
    selected.push(column);
    if (selected.length === size) return selected;
  }
  for (const column of columns) {
    if (selected.includes(column)) continue;
    selected.push(column);
    if (selected.length === size) break;
  }
  return selected;
}

function cellMinimum(difficulty: GridDifficulty): number {
  return difficulty === "EASY" ? 4 : 3;
}

function dealIndividualRows(
  prepared: PreparedGridCatalog,
  cards: readonly CardVariant[],
  size: GridSize,
  difficulty: GridDifficulty,
  random: (end: number) => number,
  budget: WorkingBudget,
): { rows: IndexedCondition[]; columns: IndexedCondition[] } | undefined {
  const { category, numeric } = prepared;
  const rowPool = shuffle([...category, ...numeric], random);
  let columns = shuffle(numeric.length >= size ? numeric : [...numeric, ...category], random);
  const rows: IndexedCondition[] = [];
  for (const candidate of rowPool) {
    const surviving: IndexedCondition[] = [];
    for (const column of columns) {
      if (budget.stop()) return undefined;
      if (compatible(candidate, column, cards, cellMinimum(difficulty))) surviving.push(column);
    }
    if (surviving.length < size) continue;
    rows.push(candidate);
    columns = surviving;
    if (rows.length === size) break;
  }
  if (rows.length !== size) return undefined;
  const selectedColumns = preferDifferentColumns(columns, size);
  if (!hasEffectiveAxes(rows, selectedColumns) || !hasEffectiveAxes(selectedColumns, rows) || budget.stop()) return undefined;
  // Removing either clause must admit a variant to at least one crossing.
  if (difficulty === "HARD" || difficulty === "EXPERT") {
    for (const index of shuffle(rows.map((_, row) => row), random)) {
      const row = rows[index]!;
      if (row.rule.type === "all") continue;
      for (const extra of shuffle(numeric, random)) {
        if (budget.stop()) return undefined;
        if (extra.rule.type === "all" || extra.key === row.key || selectedColumns.some(({ key }) => key === extra.key)) continue;
        const indexes = intersect(row.indexes, extra.indexes);
        if (indexes.length < 4 || indexes.length === row.indexes.length || indexes.length === extra.indexes.length) continue;
        if (![row, extra].every((clause) => selectedColumns.some((column) =>
          excludesVariant(intersect(clause.indexes, column.indexes), indexes),
        ))) continue;
        const rule: IndividualCondition = { scope: "CELL", version: 1, type: "all", conditions: [row.rule, extra.rule] };
        const compound = { rule, indexes, key: conditionKey(rule) };
        if (!selectedColumns.every((column) => compatible(compound, column, cards, cellMinimum(difficulty)))) continue;
        rows[index] = compound;
        if (hasEffectiveAxes(selectedColumns, rows)) return { rows, columns: selectedColumns };
        rows[index] = row;
      }
    }
  }
  return { rows, columns: selectedColumns };
}

function passesOtherLines(board: readonly CardVariant[], lines: readonly LineConstraint[], changedCell: number): boolean {
  return lines.every((line) => !line.cells.includes(changedCell) || evaluateLineConstraint(line, board));
}

/**
 * A constructive independence test: find two satisfying corners and a violating corner in a
 * rectangle of two cells' variants. All compared boards preserve CELL/BOARD rules and every
 * other LINE rule. A family that only filters individual cards cannot exhibit this relation.
 */
export function hasInterdependentLine(
  rule: LineConstraint,
  witness: readonly CardVariant[],
  domains: readonly (readonly CardVariant[])[],
  others: readonly LineConstraint[],
  stop: () => unknown = () => false,
): boolean {
  if (!evaluateLineConstraint(rule, witness)) return false;
  const grid = [...witness];
  const used = new Set(witness.map(({ nameKey }) => nameKey));
  const alternatives = rule.cells.map((cell) => {
    const original = witness[cell]!;
    const originalValue = projectLineValue(rule, original);
    const options = new Map<number, CardVariant[]>();
    for (const [index, card] of domains[cell]!.entries()) {
      if (index % 128 === 0 && stop()) break;
      const value = projectLineValue(rule, card);
      if (value === undefined || value === originalValue || (card.nameKey !== original.nameKey && used.has(card.nameKey))) continue;
      const bucket = options.get(value) ?? [];
      if (bucket.length === 2 || bucket.some(({ nameKey }) => nameKey === card.nameKey)) continue;
      grid[cell] = card;
      if (passesOtherLines(grid, others, cell)) {
        options.set(value, [...bucket, card]);
      }
      grid[cell] = original;
    }
    return [...options.values()].flat();
  });
  if (stop()) return false;
  let examined = 0;
  for (let a = 0; a < rule.cells.length - 1; a += 1) {
    const firstCell = rule.cells[a]!;
    for (let b = a + 1; b < rule.cells.length; b += 1) {
      const secondCell = rule.cells[b]!;
      for (const first of alternatives[a]!) {
        grid[firstCell] = first;
        const firstAlone = evaluateLineConstraint(rule, grid);
        for (const second of alternatives[b]!) {
          if (examined++ >= STEP_LIMIT_PER_LINE || stop()) return false;
          if (first.nameKey === second.nameKey) continue;
          grid[secondCell] = second;
          const otherLinesStillHold = passesOtherLines(grid, others, secondCell);
          const both = evaluateLineConstraint(rule, grid);
          grid[firstCell] = witness[firstCell]!;
          const secondAlone = evaluateLineConstraint(rule, grid);
          grid[firstCell] = first;
          grid[secondCell] = witness[secondCell]!;
          if (!otherLinesStillHold) continue;
          if ((both && (!firstAlone || !secondAlone)) || (firstAlone && secondAlone && !both)) return true;
        }
        grid[firstCell] = witness[firstCell]!;
      }
    }
  }
  return false;
}

function hasMutableLineCrossing(
  line: LineConstraint,
  other: LineConstraint,
  witness: readonly CardVariant[],
  domains: readonly (readonly CardVariant[])[],
  used: ReadonlySet<string>,
  stop: () => unknown,
): boolean {
  const cell = line.cells.find((candidate) => other.cells.includes(candidate));
  if (cell === undefined) return false;
  const original = witness[cell]!;
  const firstValue = projectLineValue(line, original);
  const secondValue = projectLineValue(other, original);
  for (const [offset, candidate] of domains[cell]!.entries()) {
    if (offset % 128 === 0 && stop()) return false;
    if (candidate.nameKey !== original.nameKey && used.has(candidate.nameKey)) continue;
    const first = projectLineValue(line, candidate);
    const second = projectLineValue(other, candidate);
    if (first !== undefined && second !== undefined && first !== firstValue && second !== secondValue) return true;
  }
  return false;
}

function chooseLineRules(
  size: GridSize,
  difficulty: GridDifficulty,
  witness: readonly CardVariant[],
  domains: readonly (readonly CardVariant[])[],
  random: (end: number) => number,
  budget: WorkingBudget,
): LineConstraint[] | undefined {
  const required = GRID_LINE_COUNTS[difficulty];
  if (required === 0) return [];
  const scopes = Array.from({ length: size * 2 }, (_, index) =>
    Array.from({ length: size }, (_, offset) => index < size ? index * size + offset : offset * size + index - size));
  const candidateScopes = shuffle(scopes, random).map((cells) => {
    const proposals = deriveLineConstraints(cells, witness).filter(({ type }) =>
      difficulty !== "NORMAL" || isIntroductoryLineConstraint(type));
    return shuffle(proposals, random);
  });
  const selected: LineConstraint[] = [];
  const used = new Set(witness.map(({ nameKey }) => nameKey));
  function pickDistinctLine(): LineConstraint | undefined {
    const families = new Set(selected.map(({ type }) => type));
    const axes = new Set(selected.map((rule) => lineLocation(size, rule.cells)?.axis));
    const favorCrossing = axes.size === 1;
    const candidates = candidateScopes.flat()
      .filter((rule) => !selected.some((existing) => existing.cells[0] === rule.cells[0] && existing.cells[1] === rule.cells[1]))
      .filter((rule) => !favorCrossing || !axes.has(lineLocation(size, rule.cells)?.axis))
      .sort((a, b) => Number(families.has(a.type)) - Number(families.has(b.type)));
    for (const rule of candidates) {
      if (budget.stop()) return undefined;
      // Each new rule must connect to the selected rules through at least one mutable crossing.
      if (selected.length && !selected.some((prior) => hasMutableLineCrossing(rule, prior, witness, domains, used, budget.stop))) continue;
      if (!hasInterdependentLine(rule, witness, domains, selected, budget.stop)) continue;
      if (selected.every((prior) => hasInterdependentLine(
        prior, witness, domains, [...selected.filter((item) => item !== prior), rule], budget.stop,
      ))) return rule;
    }
    return undefined;
  }
  while (selected.length < required) {
    const rule = pickDistinctLine();
    if (!rule) return undefined;
    selected.push(rule);
  }
  if (difficulty === "EXPERT" && new Set(selected.map(({ type }) => type)).size < 2) return undefined;
  return selected;
}

function summarizeGrid(
  definition: GridDefinition,
  domains: readonly (readonly CardVariant[])[],
  witness: readonly CardVariant[],
  stop: () => unknown,
): GridQuality | undefined {
  const names = new Map<string, number>();
  const initialCandidateCounts: number[] = [];
  let shared = 0;
  for (const domain of domains) {
    if (stop()) return undefined;
    const cellNames = new Set<string>();
    for (const [index, { nameKey }] of domain.entries()) {
      if (index % 128 === 0 && stop()) return undefined;
      if (cellNames.has(nameKey)) continue;
      cellNames.add(nameKey);
      const count = names.get(nameKey) ?? 0;
      if (count === 1) shared += 1;
      names.set(nameKey, count + 1);
    }
    initialCandidateCounts.push(cellNames.size);
  }
  const used = new Set(witness.map(({ nameKey }) => nameKey));
  let constrainedIntersections = 0;
  for (const [index, line] of definition.lines.entries()) {
    for (const other of definition.lines.slice(index + 1)) {
      if (hasMutableLineCrossing(line, other, witness, domains, used, stop)) constrainedIntersections += 1;
    }
  }
  if (stop()) return undefined;
  return {
    initialCandidateCounts,
    structuralRarity: initialCandidateCounts.map((count) => count <= 8 ? "rare" : count <= 25 ? "uncommon" : "common"),
    minimumCandidateCount: Math.min(...initialCandidateCounts),
    distinctNames: names.size,
    sharedNameShare: names.size ? Math.round((shared / names.size) * 1000) / 1000 : 0,
    individualComplexity: [...definition.rows, ...definition.columns].reduce((total, rule) => total + individualConditionComplexity(rule), 0),
    collectiveComplexity: definition.lines.reduce((total, rule) => total + lineConstraintComplexity(rule), 0),
    constrainedIntersections,
    collectiveFamilies: new Set(definition.lines.map(({ type }) => type)).size,
  };
}

function satisfiesCollectiveDifficulty(
  definition: GridDefinition,
  difficulty: GridDifficulty,
  witness: readonly CardVariant[],
  domains: readonly (readonly CardVariant[])[],
  stop: () => unknown,
): boolean {
  const { lines } = definition;
  if (lines.length !== GRID_LINE_COUNTS[difficulty]) return false;
  if (difficulty === "EASY") return true;
  if (difficulty === "EXPERT" && new Set(lines.map(({ type }) => type)).size < 2) return false;
  for (const [index, line] of lines.entries()) {
    if (stop()) return false;
    if (!hasInterdependentLine(line, witness, domains, lines.filter((_, other) => other !== index), stop)) return false;
  }
  if (lines.length < 2) return !stop();

  const connected = new Set<number>([0]);
  const pending = [0];
  const used = new Set(witness.map(({ nameKey }) => nameKey));
  while (pending.length) {
    const index = pending.pop()!;
    for (const [other, line] of lines.entries()) {
      if (connected.has(other) || !hasMutableLineCrossing(lines[index]!, line, witness, domains, used, stop)) continue;
      connected.add(other);
      pending.push(other);
    }
  }
  return !stop() && connected.size === lines.length;
}

function difficultyRating(difficulty: GridDifficulty, quality: GridQuality, size: GridSize): number {
  const tier = GRID_DIFFICULTIES.indexOf(difficulty);
  const compound = Math.max(0, quality.individualComplexity - size * 2);
  const collective = quality.collectiveComplexity + quality.constrainedIntersections + quality.collectiveFamilies;
  const scarcity = quality.structuralRarity.filter((rarity) => rarity === "rare").length / (size ** 2);
  return tier * 25 + Math.min(24, Math.round(5 * quality.sharedNameShare + 7 * scarcity + collective + compound));
}

function outputGrid(
  definition: GridDefinition,
  difficulty: GridDifficulty,
  domains: CardVariant[][],
  witness: CardVariant[],
  quality: GridQuality,
): GeneratedGrid {
  return {
    definition, size: definition.size, difficulty, domains, witness, quality,
    constraintVersion: GRID_CONSTRAINT_VERSION, generatorVersion: GRID_GENERATOR_VERSION,
    fingerprint: fingerprintGrid(definition),
    difficultyRating: difficultyRating(difficulty, quality, definition.size),
  };
}

function hasOnlyKeys(value: object, keys: readonly string[]): boolean {
  return Reflect.ownKeys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

const RULE_KEYS = ["scope", "version", "type"] as const;

function hasOnlyIndividualFields(rule: IndividualCondition): boolean {
  if (rule.type === "all") {
    return hasOnlyKeys(rule, [...RULE_KEYS, "conditions"]) && rule.conditions.every(hasOnlyIndividualFields);
  }
  if (rule.type === "category") return hasOnlyKeys(rule, [...RULE_KEYS, "attribute", "value"]);
  const keys = [...RULE_KEYS, "attribute", "operator"];
  return hasOnlyKeys(rule, rule.operator === "range" ? [...keys, "min", "max"] : [...keys, "value"]);
}

function hasOnlyLineFields(rule: LineConstraint): boolean {
  const keys = [...RULE_KEYS, "attribute", "cells"];
  if (rule.type === "exact-count") return hasOnlyKeys(rule, [...keys, "value", "count"]);
  if (rule.type === "required-distribution") {
    return hasOnlyKeys(rule, [...keys, "counts"]) && rule.counts.every((entry) => hasOnlyKeys(entry, ["value", "count"]));
  }
  return hasOnlyKeys(rule, rule.type === "all-different" || rule.type === "all-equal" ? keys : [...keys, "target"]);
}

export function isGridDefinition(definition: unknown): definition is GridDefinition {
  if (!isRecord(definition) || !hasOnlyKeys(definition, ["size", "rows", "columns", "lines"]) ||
      !GRID_SIZES.includes(definition.size as GridSize) ||
      !Array.isArray(definition.rows) || !Array.isArray(definition.columns) || !Array.isArray(definition.lines)) return false;
  const { size, rows, columns, lines } = definition;
  if (rows.length !== size || columns.length !== size) return false;
  for (const axis of [rows, columns]) {
    if (!Array.from(axis).every((rule) => isIndividualCondition(rule) && hasOnlyIndividualFields(rule)) ||
        new Set(axis.map(conditionKey)).size !== size) return false;
  }
  const scopeKeys = new Set<string>();
  for (const line of lines) {
    if (!isLineConstraint(line) || !hasOnlyLineFields(line)) return false;
    const scope = lineLocation(size as GridSize, line.cells);
    if (!scope) return false;
    scopeKeys.add(`${scope.axis}:${scope.index}`);
  }
  return scopeKeys.size === lines.length;
}

function buildCurrentDomains(definition: GridDefinition, catalog: readonly CardVariant[], stop: () => unknown): CardVariant[][] | undefined {
  const domains: CardVariant[][] = Array.from({ length: definition.size ** 2 }, () => []);
  for (let offset = 0; offset < catalog.length; offset += 128) {
    if (stop()) return undefined;
    const matches = buildGridDomains(definition.rows, definition.columns, catalog.slice(offset, offset + 128));
    for (const [cell, cards] of matches.entries()) domains[cell]!.push(...cards);
  }
  return domains;
}

export function analyzeGrid(input: {
  definition: GridDefinition;
  difficulty: GridDifficulty;
  catalog: readonly CardVariant[];
  witness?: readonly CardVariant[];
  budget?: GenerationBudget;
}): GridGenerationResult {
  const { definition, difficulty, catalog } = input;
  if (!isGridDefinition(definition) || !GRID_DIFFICULTIES.includes(difficulty) ||
      definition.lines.length !== GRID_LINE_COUNTS[difficulty] ||
      (difficulty === "NORMAL" && !definition.lines.every(({ type }) => isIntroductoryLineConstraint(type)))) {
    return { status: "unavailable", reason: "invalid-definition", attempts: 0 };
  }
  const budget = setupBudget(input.budget);
  const reason = budget.stop();
  if (reason) return { status: "unavailable", reason, attempts: 0 };
  const domains = buildCurrentDomains(definition, catalog, budget.stop);
  if (!domains) return { status: "unavailable", reason: budget.stop()!, attempts: 1 };
  const problem = { size: definition.size, domains, lines: definition.lines };
  const preferred = input.witness;
  let witness: CardVariant[] | undefined;
  if (preferred?.length === domains.length) {
    const current = domains.map((domain, cell) => {
      const saved = preferred[cell];
      return domain.find(({ id }) => id === saved?.id) ?? domain.find((candidate) =>
        candidate.nameKey === saved?.nameKey && definition.lines
          .filter((line) => line.cells.includes(cell))
          .every((line) => projectLineValue(line, candidate) === projectLineValue(line, saved!)));
    });
    if (current.every((card): card is CardVariant => card !== undefined) && validateGridAssignment(problem, current)) witness = current;
  }
  if (!witness) {
    const result = solveGrid({ ...problem, budget: { timeoutMs: budget.remaining(), shouldCancel: input.budget?.shouldCancel } });
    if (result.status !== "SAT") return {
      status: "unavailable", reason: budget.stop() ?? (result.status === "UNKNOWN" ? result.reason : "no-grid"), attempts: 1,
    };
    if (!validateGridAssignment(problem, result.assignment)) return { status: "unavailable", reason: "unsupported", attempts: 1 };
    witness = result.assignment;
  }
  const quality = summarizeGrid(definition, domains, witness, budget.stop);
  if (!quality) return { status: "unavailable", reason: budget.stop()!, attempts: 1 };
  if (difficulty === "EXPERT" && new Set(definition.lines.map(({ type }) => type)).size < 2) {
    return { status: "unavailable", reason: "no-grid", attempts: 1 };
  }
  if (!satisfiesCollectiveDifficulty(definition, difficulty, witness, domains, budget.stop)) {
    return { status: "unavailable", reason: budget.stop() ?? "quality-unverified", attempts: 1 };
  }
  const grid = outputGrid(definition, difficulty, domains, witness, quality);
  const stopped = budget.stop();
  return stopped ? { status: "unavailable", reason: stopped, attempts: 1 } : { status: "generated", grid, attempts: 1 };
}

export function generateGrid(input: {
  size: GridSize;
  difficulty: GridDifficulty;
  catalog: readonly CardVariant[];
  prepared?: PreparedGridCatalog;
  seed: string | number;
  excludeFingerprints?: ReadonlySet<string>;
  budget?: GenerationBudget;
}): GridGenerationResult {
  const { size, difficulty, seed } = input;
  if (!GRID_SIZES.includes(size) || !GRID_DIFFICULTIES.includes(difficulty)) {
    return { status: "unavailable", reason: "unsupported", attempts: 0 };
  }
  const budget = setupBudget(input.budget);
  const reason = budget.stop();
  if (reason || budget.maxAttempts === 0) return { status: "unavailable", reason: reason ?? "budget", attempts: 0 };
  const source = readGridCatalog(input.catalog, budget.stop);
  if (!source) return { status: "unavailable", reason: budget.stop()!, attempts: 0 };
  const { cards, catalogHash } = source;
  if (input.prepared && input.prepared.catalogHash !== catalogHash) {
    return { status: "unavailable", reason: "unsupported", attempts: 0 };
  }
  const prepared = input.prepared ?? indexGridCatalog(cards, catalogHash, budget.stop);
  if (!prepared) return { status: "unavailable", reason: budget.stop()!, attempts: 0 };
  const random = seededRandom(seed);
  let attempts = 0;
  let unknown: SolverUnknownReason | undefined;
  while (attempts < budget.maxAttempts) {
    const stopped = budget.stop();
    if (stopped) return { status: "unavailable", reason: stopped, attempts };
    attempts += 1;
    const axes = dealIndividualRows(prepared, cards, size, difficulty, random, budget);
    if (!axes) continue;
    const domains = axes.rows.flatMap((row) => axes.columns.map((column) =>
      intersect(row.indexes, column.indexes).map((index) => cards[index]!)));
    const randomizedDomains = domains.map((domain) => shuffle(domain, random));
    const base = solveGrid({ size, domains: randomizedDomains, lines: [], budget: {
      timeoutMs: Math.min(250, budget.remaining()), shouldCancel: input.budget?.shouldCancel,
    } });
    if (base.status === "UNKNOWN") {
      if (base.reason !== "budget") return { status: "unavailable", reason: base.reason, attempts };
      unknown = base.reason;
    }
    if (base.status !== "SAT") continue;
    const lines = chooseLineRules(size, difficulty, base.assignment, domains, random, budget);
    if (!lines) continue;
    const definition = {
      size,
      rows: axes.rows.map(({ rule }) => rule),
      columns: axes.columns.map(({ rule }) => rule),
      lines,
    };
    const problem = { size, domains, lines };
    if (!isGridDefinition(definition) || !validateGridAssignment(problem, base.assignment)) continue;
    const quality = summarizeGrid(definition, domains, base.assignment, budget.stop);
    if (!quality) break;
    const grid = outputGrid(definition, difficulty, domains, base.assignment, quality);
    if (input.excludeFingerprints?.has(grid.fingerprint)) continue;
    const finished = budget.stop();
    return finished ? { status: "unavailable", reason: finished, attempts } : { status: "generated", grid, attempts };
  }
  return { status: "unavailable", reason: budget.stop() ?? unknown ?? "no-grid", attempts };
}
