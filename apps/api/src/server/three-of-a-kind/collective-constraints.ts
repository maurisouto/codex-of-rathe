import {
  attributeLabels,
  categoryValues,
  hasCategory,
  isCategoricalAttribute,
  isNumericAttribute,
  isRecord,
  MAX_GRID_SIZE,
  normalizeCategory,
  numericValue,
  type CardVariant,
  type CategoricalAttribute,
  type NumericAttribute,
  type VersionedConstraint,
} from "./constraint-model";

type LineBase = VersionedConstraint<"LINE"> & { cells: number[] };
type SumKind = "exact-sum" | "minimum-sum" | "maximum-sum";
type SumRule<K extends SumKind = SumKind> = LineBase & {
  type: K;
  attribute: NumericAttribute;
  target: number;
};
type CountAttribute = NumericAttribute | CategoricalAttribute;
type CountValue = number | string;
type CountRule = LineBase & { type: "exact-count"; attribute: CountAttribute; value: CountValue; count: number };
type DistributionRule = LineBase & {
  type: "required-distribution";
  attribute: CountAttribute;
  counts: { value: CountValue; count: number }[];
};
type DifferentRule = LineBase & { type: "all-different"; attribute: NumericAttribute };
type EqualRule = LineBase & { type: "all-equal"; attribute: NumericAttribute };

export type LineConstraint =
  | SumRule<"exact-sum">
  | SumRule<"minimum-sum">
  | SumRule<"maximum-sum">
  | CountRule
  | DistributionRule
  | DifferentRule
  | EqualRule;
export type LineConstraintType = LineConstraint["type"];
export type LocalFeasibility = "feasible" | "impossible" | "unknown";
type Rule<K extends LineConstraintType> = Extract<LineConstraint, { type: K }>;

/**
 * One registered LINE family. Generation, solving, validation, feedback and persistence all
 * read this entry, so a new family is added here without changing those subsystems.
 * See docs/three-of-a-kind/extending-collective-constraints.md.
 */
type Definition<T extends LineBase> = {
  /** Experimental families are never derived for generated boards until validated (§14). */
  availability: "production" | "experimental";
  /** Introductory families may appear on Normal boards; the rest start at Hard. */
  introductory: boolean;
  validate: (value: Record<string, unknown>, lineSize: number) => boolean;
  project: (rule: T, card: CardVariant) => number | undefined;
  label: (rule: T) => string;
  describe: (rule: T) => string;
  complete: (rule: T, values: readonly number[]) => boolean;
  partial: (rule: T, domains: readonly (readonly number[])[], checkpoint?: () => boolean) => LocalFeasibility;
  /** Short header progress, such as "4 now" or "3/5 fit". */
  progress: (rule: T, values: readonly number[]) => string;
  /** Full sentence for the inspector and the header's accessible name. */
  detail: (rule: T, values: readonly number[]) => string;
  meetsSoFar?: (rule: T, values: readonly number[]) => boolean;
  complexity: number;
  fromWitness: (base: LineBase, cards: readonly CardVariant[]) => T[];
};

const NUMERIC_ATTRIBUTES = ["pitch", "cost", "attack", "defense"] as const;
const PITCH_COLORS = ["", "red", "yellow", "blue"];
const EXACT_SUM_STATE_LIMIT = 128;

function isSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value);
}

function validCountValue(attribute: unknown, value: unknown): boolean {
  if (isNumericAttribute(attribute)) {
    return isSafeInteger(value) && (attribute !== "pitch" || (value >= 1 && value <= 3));
  }
  return isCategoricalAttribute(attribute) && typeof value === "string" && value.length <= 80 &&
    normalizeCategory(value).length > 0;
}

function countValueKey(value: CountValue): CountValue {
  return typeof value === "string" ? normalizeCategory(value) : value;
}

function matchValue(card: CardVariant, attribute: CountAttribute, value: CountValue): boolean | undefined {
  if (isNumericAttribute(attribute)) {
    const actual = numericValue(card, attribute);
    return actual === undefined ? undefined : actual === value;
  }
  if (categoryValues(card, attribute).length === 0) return undefined;
  return hasCategory(card, attribute, String(value));
}

function attributeValueText(attribute: CountAttribute, value: CountValue): string {
  if (attribute === "pitch") return PITCH_COLORS[Number(value)] || `pitch ${value}`;
  return `${attributeLabels[attribute].toLowerCase()} ${value}`;
}

function countValueDescription(attribute: CountAttribute, value: CountValue): string {
  if (attribute === "pitch") return `${attributeValueText(attribute, value)} pitch`;
  return attributeValueText(attribute, value);
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function times(count: number): string {
  return count === 2 ? "twice" : `${count} times`;
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function sumBounds(domains: readonly (readonly number[])[], checkpoint?: () => boolean): [number, number] | null {
  let low = 0;
  let high = 0;
  let examined = 0;
  for (const values of domains) {
    let min = values[0]!;
    let max = min;
    for (const value of values) {
      if (checkpoint && ++examined % 256 === 0 && !checkpoint()) return null;
      if (value < min) min = value;
      if (value > max) max = value;
    }
    low += min;
    high += max;
  }
  return [low, high];
}

function exactSum(target: number, domains: readonly (readonly number[])[], checkpoint?: () => boolean): LocalFeasibility {
  const bounds = sumBounds(domains, checkpoint);
  if (!bounds) return "unknown";
  const [low, high] = bounds;
  if (target < low || target > high) return "impossible";
  if (target === low || target === high) return "feasible";
  let reachable = new Set([0]);
  let examined = 0;
  for (const values of domains) {
    const next = new Set<number>();
    for (const subtotal of reachable) {
      for (const value of values) {
        if (checkpoint && ++examined % 256 === 0 && !checkpoint()) return "unknown";
        next.add(subtotal + value);
        if (next.size > EXACT_SUM_STATE_LIMIT) return "unknown";
      }
    }
    reachable = next;
  }
  return reachable.has(target) ? "feasible" : "impossible";
}

function witnessNumericValues(cards: readonly CardVariant[], attribute: NumericAttribute): number[] | null {
  const values = cards.map((card) => numericValue(card, attribute));
  return values.every((value) => value !== undefined) ? values : null;
}

function sumDefinition<K extends SumKind>(
  type: K,
  sign: string,
  requirement: string,
  targetWord: string,
  compare: (value: number, target: number) => boolean,
  partial: Definition<SumRule<K>>["partial"],
): Definition<SumRule<K>> {
  return {
    availability: "production",
    introductory: true,
    validate: ({ attribute, target }) => isNumericAttribute(attribute) && isSafeInteger(target),
    project: ({ attribute }, card) => numericValue(card, attribute),
    label: ({ attribute, target }) => `Total ${attribute} ${sign} ${target}`,
    describe: ({ attribute, target }) => `The cards in this line must have a total ${attribute} ${requirement} ${target}.`,
    complete: ({ target }, values) => compare(sum(values), target),
    partial,
    progress: (_, values) => `${sum(values)} now`,
    detail: ({ attribute, target }, values) => `Current ${attribute} ${sum(values)}, ${targetWord} ${target}.`,
    meetsSoFar: ({ target }, values) => compare(sum(values), target),
    complexity: type === "exact-sum" ? 2 : 1,
    fromWitness: (base, cards) => NUMERIC_ATTRIBUTES.flatMap((attribute) => {
      const values = witnessNumericValues(cards, attribute);
      return values ? [{ ...base, type, attribute, target: sum(values) }] : [];
    }),
  };
}

function distributionMask(rule: DistributionRule, card: CardVariant): number | undefined {
  let mask = 0;
  for (const [index, { value }] of rule.counts.entries()) {
    const matches = matchValue(card, rule.attribute, value);
    if (matches === undefined) return undefined;
    if (matches) mask |= 1 << index;
  }
  return mask;
}

// Coverage counts each card toward a required bucket only up to that bucket's target.
function distributionProgress(rule: DistributionRule, masks: readonly number[]): string {
  const fit = rule.counts.reduce((total, { count }, index) =>
    total + Math.min(count, masks.filter((mask) => mask === 1 << index).length), 0);
  return `${fit}/${rule.cells.length} fit`;
}

function distributionDetail(rule: DistributionRule, masks: readonly number[]): string {
  const buckets = rule.counts.map(({ value, count }, index) => {
    const bit = 1 << index;
    const definite = masks.filter((mask) => mask === bit).length;
    const possible = masks.filter((mask) => (mask & bit) !== 0).length;
    const current = definite === possible ? String(definite) : `${definite}–${possible}`;
    return `${capitalize(attributeValueText(rule.attribute, value))}: ${current} of ${count}.`;
  });
  const extra = masks.filter((mask) => mask === 0).length;
  return [...buckets, ...(extra ? [`Other values: ${extra}.`] : [])].join(" ");
}

function distributionPossible(rule: DistributionRule, domains: readonly (readonly number[])[]): boolean {
  const remaining = rule.counts.map(({ count }) => count);
  const masks = domains.map((options) => options.reduce((all, mask) => all | mask, 0));
  // One card occupies one bucket. A card with several matching categories may occupy any one of them.
  const failed = new Set<string>();
  function assign(index: number): boolean {
    if (index === masks.length) return remaining.every((count) => count === 0);
    const state = `${index}:${remaining.join(",")}`;
    if (failed.has(state)) return false;
    const mask = masks[index]!;
    for (const [bucket, needed] of remaining.entries()) {
      if (needed === 0 || (mask & (1 << bucket)) === 0) continue;
      remaining[bucket] = needed - 1;
      if (assign(index + 1)) return true;
      remaining[bucket] = needed;
    }
    failed.add(state);
    return false;
  }
  return assign(0);
}

function distinctValuesPossible(domains: readonly (readonly number[])[]): boolean {
  const owners = new Map<number, number>();
  function augment(index: number, seen: Set<number>): boolean {
    for (const value of domains[index]!) {
      if (seen.has(value)) continue;
      seen.add(value);
      const owner = owners.get(value);
      if (owner === undefined || augment(owner, seen)) {
        owners.set(value, index);
        return true;
      }
    }
    return false;
  }
  return domains.every((_, index) => augment(index, new Set()));
}

export const collectiveConstraintRegistry: { [K in LineConstraintType]: Definition<Rule<K>> } = {
  "exact-sum": sumDefinition("exact-sum", "=", "equal to", "target", (value, target) => value === target,
    ({ target }, domains, checkpoint) => exactSum(target, domains, checkpoint)),
  "minimum-sum": sumDefinition("minimum-sum", "≥", "of at least", "minimum", (value, target) => value >= target,
    ({ target }, domains, checkpoint) => {
      const bounds = sumBounds(domains, checkpoint);
      return bounds ? (bounds[1] >= target ? "feasible" : "impossible") : "unknown";
    }),
  "maximum-sum": sumDefinition("maximum-sum", "≤", "of at most", "maximum", (value, target) => value <= target,
    ({ target }, domains, checkpoint) => {
      const bounds = sumBounds(domains, checkpoint);
      return bounds ? (bounds[0] <= target ? "feasible" : "impossible") : "unknown";
    }),
  "exact-count": {
    availability: "production",
    introductory: true,
    validate: ({ attribute, value, count }, size) => validCountValue(attribute, value) &&
      isSafeInteger(count) && count >= 0 && count <= size,
    project: ({ attribute, value }, card) => {
      const matches = matchValue(card, attribute, value);
      return matches === undefined ? undefined : Number(matches);
    },
    label: ({ attribute, value, count }) => `${count} × ${attributeValueText(attribute, value)}`,
    describe: ({ attribute, value, count }) => `Exactly ${count} ${count === 1 ? "card" : "cards"} with ${countValueDescription(attribute, value)}.`,
    complete: ({ count }, values) => sum(values) === count,
    partial: ({ count }, domains, checkpoint) => {
      const bounds = sumBounds(domains, checkpoint);
      if (!bounds) return "unknown";
      const [low, high] = bounds;
      return count >= low && count <= high ? "feasible" : "impossible";
    },
    progress: (_, values) => `${sum(values)} now`,
    detail: ({ attribute, value, count }, values) => {
      const placed = sum(values);
      return `${placed} ${placed === 1 ? "card" : "cards"} with ${countValueDescription(attribute, value)} placed, target ${count}.`;
    },
    meetsSoFar: ({ count }, values) => sum(values) === count,
    complexity: 1,
    fromWitness: (base, cards) => NUMERIC_ATTRIBUTES.flatMap((attribute) => {
      const values = witnessNumericValues(cards, attribute);
      if (!values) return [];
      return [...new Set(values)].flatMap((value) => {
        const count = values.filter((candidate) => candidate === value).length;
        return count < values.length ? [{ ...base, type: "exact-count", attribute, value, count }] : [];
      });
    }),
  },
  "required-distribution": {
    availability: "production",
    introductory: false,
    validate: ({ attribute, counts }, size) => {
      if (!Array.isArray(counts) || counts.length < 2 || counts.length > size) return false;
      const keys = new Set<CountValue>();
      let total = 0;
      for (const entry of counts as unknown[]) {
        if (!isRecord(entry) || !validCountValue(attribute, entry.value) ||
            !isSafeInteger(entry.count) || entry.count < 1 || entry.count > size) return false;
        keys.add(countValueKey(entry.value as CountValue));
        total += entry.count;
      }
      return keys.size === counts.length && total === size;
    },
    project: distributionMask,
    label: ({ attribute, counts }) => counts.map(({ value, count }) => `${count} × ${attributeValueText(attribute, value)}`).join(" · "),
    describe: ({ attribute, counts }) => `Use ${counts.map(({ value, count }) =>
      `${count} ${count === 1 ? "card" : "cards"} with ${countValueDescription(attribute, value)}`).join(", ")} in this line.`,
    complete: (rule, values) => distributionPossible(rule, values.map((value) => [value])),
    partial: (rule, domains) => distributionPossible(rule, domains) ? "feasible" : "impossible",
    progress: distributionProgress,
    detail: distributionDetail,
    complexity: 3,
    fromWitness: (base, cards) => NUMERIC_ATTRIBUTES.flatMap((attribute) => {
      const values = witnessNumericValues(cards, attribute);
      if (!values) return [];
      const counts = [...new Set(values)].sort((a, b) => a - b)
        .map((value) => ({ value, count: values.filter((candidate) => candidate === value).length }));
      return counts.length > 1 ? [{ ...base, type: "required-distribution", attribute, counts }] : [];
    }),
  },
  "all-different": {
    availability: "production",
    introductory: false,
    validate: ({ attribute }, size) => isNumericAttribute(attribute) && (attribute !== "pitch" || size <= 3),
    project: ({ attribute }, card) => numericValue(card, attribute),
    label: ({ attribute }) => `All ${attribute} values differ`,
    describe: ({ attribute }) => `Each card in this line must have a different ${attribute} value.`,
    complete: (_, values) => new Set(values).size === values.length,
    partial: (_, domains) => distinctValuesPossible(domains) ? "feasible" : "impossible",
    progress: ({ cells }, values) => `${new Set(values).size}/${cells.length} diff`,
    detail: ({ attribute, cells }, values) => {
      const repeated = [...new Set(values)].flatMap((value) => {
        const count = values.filter((candidate) => candidate === value).length;
        return count > 1 ? [`${capitalize(attributeValueText(attribute, value))} appears ${times(count)}.`] : [];
      });
      const distinct = new Set(values).size;
      return [`${distinct} distinct ${attribute} ${distinct === 1 ? "value" : "values"}, ${cells.length} required.`, ...repeated].join(" ");
    },
    complexity: 2,
    fromWitness: (base, cards) => NUMERIC_ATTRIBUTES.flatMap((attribute) => {
      const values = witnessNumericValues(cards, attribute);
      return values && new Set(values).size === base.cells.length ? [{ ...base, type: "all-different", attribute }] : [];
    }),
  },
  // Extension example (docs/three-of-a-kind/extending-collective-constraints.md). Experimental:
  // a shared value is often equivalent to an individual condition, so it is not dealt to players.
  "all-equal": {
    availability: "experimental",
    introductory: false,
    validate: ({ attribute }) => isNumericAttribute(attribute),
    project: ({ attribute }, card) => numericValue(card, attribute),
    label: ({ attribute }) => `All ${attribute} values equal`,
    describe: ({ attribute }) => `Every card in this line must have the same ${attribute} value.`,
    complete: (_, values) => new Set(values).size <= 1,
    // Exact for one line: some value must be available in every cell.
    partial: (_, domains) => {
      const [first = [], ...rest] = domains;
      return first.some((value) => rest.every((options) => options.includes(value))) ? "feasible" : "impossible";
    },
    progress: (_, values) => values.length ? `${new Set(values).size === 1 ? "Matching" : "Different"} · ${[...new Set(values)].join(", ")}` : "No cards yet",
    detail: ({ attribute }, values) => values.length
      ? `Placed ${attribute} values: ${[...new Set(values)].join(", ")}.` : "No cards placed yet.",
    meetsSoFar: (_, values) => new Set(values).size === 1,
    complexity: 1,
    fromWitness: (base, cards) => NUMERIC_ATTRIBUTES.flatMap((attribute) => {
      const values = witnessNumericValues(cards, attribute);
      return values && new Set(values).size === 1 ? [{ ...base, type: "all-equal", attribute }] : [];
    }),
  },
};

function definition<K extends LineConstraintType>(type: K): Definition<Rule<K>> {
  return collectiveConstraintRegistry[type];
}

export function isLineConstraint(value: unknown): value is LineConstraint {
  if (!isRecord(value) || value.scope !== "LINE" || value.version !== 1 ||
      typeof value.type !== "string" || !Object.hasOwn(collectiveConstraintRegistry, value.type) ||
      !Array.isArray(value.cells) || value.cells.length < 2 || value.cells.length > MAX_GRID_SIZE ||
      !Array.from(value.cells).every((cell: unknown) => isSafeInteger(cell) && cell >= 0 && cell < MAX_GRID_SIZE ** 2) ||
      new Set(value.cells).size !== value.cells.length) return false;
  return definition(value.type as LineConstraintType).validate(value, value.cells.length);
}

export function projectLineValue(rule: LineConstraint, card: CardVariant): number | undefined {
  return definition(rule.type).project(rule, card);
}

export function evaluateLineConstraint(rule: LineConstraint, board: readonly (CardVariant | null)[]): boolean {
  const values: number[] = [];
  for (const cell of rule.cells) {
    const card = board[cell];
    const value = card ? projectLineValue(rule, card) : undefined;
    if (value === undefined) return false;
    values.push(value);
  }
  return definition(rule.type).complete(rule, values);
}

export function evaluateProjectedLineFeasibility(
  rule: LineConstraint,
  domains: readonly (readonly number[])[],
  checkpoint?: () => boolean,
): LocalFeasibility {
  if (domains.length !== rule.cells.length) return "unknown";
  if (domains.some((domain) => domain.length === 0)) return "impossible";
  return definition(rule.type).partial(rule, domains, checkpoint);
}

// This evaluates one line's rule in isolation. Name uniqueness and the other lines belong to the grid solver.
export function evaluateLocalLineFeasibility(rule: LineConstraint, gridDomains: readonly (readonly CardVariant[])[]): LocalFeasibility {
  const valuesByCell = rule.cells.map((cell) => {
    const values = new Set<number>();
    for (const card of gridDomains[cell] ?? []) {
      const value = projectLineValue(rule, card);
      if (value !== undefined) values.add(value);
    }
    return [...values];
  });
  return evaluateProjectedLineFeasibility(rule, valuesByCell);
}

export function lineConstraintLabel(rule: LineConstraint): string {
  return definition(rule.type).label(rule);
}

export function lineConstraintDescription(rule: LineConstraint): string {
  return definition(rule.type).describe(rule);
}

export function lineConstraintComplexity(rule: LineConstraint): number {
  return definition(rule.type).complexity;
}

export function isProductionLineConstraint(type: LineConstraintType): boolean {
  return definition(type).availability === "production";
}

export function isIntroductoryLineConstraint(type: LineConstraintType): boolean {
  return definition(type).introductory;
}

export function deriveLineConstraints(
  cells: readonly number[],
  witness: readonly CardVariant[],
  options: { includeExperimental?: boolean } = {},
): LineConstraint[] {
  const cards = cells.map((cell) => witness[cell]);
  if (cards.some((card) => !card)) return [];
  const base: LineBase = { scope: "LINE", version: 1, type: "", cells: [...cells] };
  return Object.values(collectiveConstraintRegistry)
    .filter((entry) => options.includeExperimental || entry.availability === "production")
    .flatMap<LineConstraint>((entry) => entry.fromWitness(base, cards))
    .filter((rule) => isLineConstraint(rule) && evaluateLineConstraint(rule, witness));
}

export type LineProgressState = "incomplete" | "meets-target" | "satisfied" | "impossible" | "violated" | "indeterminate";
export type LineProgress = {
  label: string;
  description: string;
  state: LineProgressState;
  progress: string;
  detail: string;
  completed: number;
  total: number;
  missing: number[];
  explanation: string | null;
};

export function presentLineConstraint(
  rule: LineConstraint,
  board: readonly (CardVariant | null)[],
  local?: LocalFeasibility,
): LineProgress {
  const values: number[] = [];
  const missing: number[] = [];
  let completed = 0;
  for (const cell of rule.cells) {
    const card = board[cell];
    if (!card) continue;
    completed += 1;
    const value = projectLineValue(rule, card);
    if (value === undefined) missing.push(cell);
    else values.push(value);
  }
  const total = rule.cells.length;
  const implementation = definition(rule.type);
  const valid = missing.length === 0 && completed === total && implementation.complete(rule, values);
  let state: LineProgressState;
  if (completed === total) state = valid ? "satisfied" : "violated";
  else if (missing.length > 0 || local === "impossible") state = "impossible";
  else if (local === "unknown") state = "indeterminate";
  else state = completed > 0 && implementation.meetsSoFar?.(rule, values) ? "meets-target" : "incomplete";
  let explanation: string | null = null;
  if (missing.length > 0) explanation = `A placed card has no supported ${rule.attribute} value for this line.`;
  else if (state === "violated") explanation = "The placed cards do not meet this line’s requirement.";
  else if (state === "impossible") explanation = "This line cannot meet its requirement without a change.";
  // With an unusable value, show only what the known cards contribute, or no number when none are known.
  const progress = missing.length === 0 ? implementation.progress(rule, values)
    : values.length ? implementation.progress(rule, values).replace(/ now$/, " known") : "";
  return {
    label: lineConstraintLabel(rule), description: lineConstraintDescription(rule),
    state, progress, detail: implementation.detail(rule, values), completed, total, missing, explanation,
  };
}
