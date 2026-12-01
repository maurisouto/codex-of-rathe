import { performance } from "node:perf_hooks";
import { describe, expect, it, vi } from "vitest";
import type { AttributeValue, CardVariant } from "./constraint-model";
import {
  deriveLineConstraints,
  evaluateLineConstraint,
  evaluateLocalLineFeasibility,
  isLineConstraint,
  presentLineConstraint,
  type LineConstraint,
} from "./collective-constraints";
import {
  buildGridDomains,
  evaluateIndividualCondition,
  individualConditionLabel,
  isIndividualCondition,
  matchesIndividualCondition,
  type IndividualCondition,
} from "./individual-conditions";
import { solveGrid, validateGridAssignment, type GridProblem } from "./solver";

const missing = { kind: "missing" } as const;
const special = { kind: "special", label: "X" } as const;
const numeric = (value: number): AttributeValue => ({ kind: "number", value });

function card(nameKey: string, cost: AttributeValue, pitch: AttributeValue = numeric(1), classes = ["Ranger"]): CardVariant {
  return {
    id: [nameKey, JSON.stringify(cost), JSON.stringify(pitch), ...classes].join(":"),
    canonicalName: nameKey,
    nameKey,
    classes,
    talents: ["Lightning"],
    types: ["Action"],
    subtypes: ["Attack"],
    pitch,
    pitchLabel: pitch.kind === "number" ? String(pitch.value) : null,
    cost,
    attack: numeric(0),
    defense: numeric(3),
  };
}

const cellBase = { scope: "CELL", version: 1 } as const;
const lineBase = { scope: "LINE", version: 1 } as const;
const costExactly = (cells: number[], target: number): LineConstraint => ({ ...lineBase, cells, type: "exact-sum", attribute: "cost", target });
const a = card("a", numeric(0));
const b = card("b", numeric(1));
const c = card("c", numeric(0));
const d = card("d", numeric(1));

describe("Three of a Kind condition registry", () => {
  it("matches one catalog variant and reports each failed clause with the actual value", () => {
    const condition: IndividualCondition = { ...cellBase, type: "all", conditions: [
      { ...cellBase, type: "category", attribute: "class", value: "ranger" },
      { ...cellBase, type: "number", attribute: "cost", operator: "range", min: 0, max: 1 },
    ] };
    expect(isIndividualCondition(JSON.parse(JSON.stringify(condition)))).toBe(true);
    expect(individualConditionLabel(condition)).toBe("ranger + Cost 0–1");
    expect(evaluateIndividualCondition(condition, card("a", numeric(0), numeric(1), ["Warrior", "Ranger"])).ok).toBe(true);
    expect(evaluateIndividualCondition(condition, card("a", special, numeric(1), ["Warrior"]))).toMatchObject({
      ok: false,
      failures: [
        { attribute: "class", expected: "Class includes ranger", actual: "Warrior" },
        { attribute: "cost", expected: "Cost 0–1", actual: "X" },
      ],
    });
    expect(evaluateIndividualCondition(condition, card("a", missing)).failures[0]?.actual).toBe("None listed");
    expect(isIndividualCondition({ ...condition, version: 2 })).toBe(false);
    expect(isIndividualCondition({ ...cellBase, type: "number", attribute: "cost", operator: "range", min: 8, max: 1 })).toBe(false);
  });

  it("intersects row and column conditions on the same variant", () => {
    const withWrongPitch = card("variant", numeric(0), numeric(2));
    const withWrongCost = card("variant", numeric(1), numeric(1));
    const valid = card("other", numeric(0), numeric(1));
    const row: IndividualCondition = { ...cellBase, type: "number", attribute: "cost", operator: "eq", value: 0 };
    const column: IndividualCondition = { ...cellBase, type: "number", attribute: "pitch", operator: "eq", value: 1 };
    expect(buildGridDomains([row], [column], [withWrongPitch, withWrongCost, valid])).toEqual([[valid]]);
  });
});

describe("Three of a Kind collective constraints", () => {
  it("distinguishes cost zero, missing cost, and variable cost in complete and partial lines", () => {
    const rule = costExactly([0, 1], 0);
    const noCost = card("no cost", missing);
    const variableCost = card("variable", special);
    expect(evaluateLineConstraint(rule, [a, c])).toBe(true);
    expect(evaluateLineConstraint(rule, [a, noCost])).toBe(false);
    expect(evaluateLineConstraint(rule, [a, variableCost])).toBe(false);
    expect(evaluateLocalLineFeasibility(rule, [[a], [variableCost, c]])).toBe("feasible");
    expect(evaluateLocalLineFeasibility(rule, [[a], [noCost, variableCost]])).toBe("impossible");
    expect(presentLineConstraint(rule, [noCost, null])).toMatchObject({ state: "impossible", missing: [0], completed: 1 });
    expect(presentLineConstraint(rule, [noCost, c])).toMatchObject({ state: "violated", missing: [0], completed: 2 });
    expect(presentLineConstraint(rule, [a, c])).toMatchObject({ state: "satisfied", progress: "0 now", detail: "Current cost 0, target 0." });
    expect(presentLineConstraint(rule, [a, null], "feasible").state).toBe("meets-target");
    expect(presentLineConstraint(rule, [a, null], "unknown").state).toBe("indeterminate");
  });

  it("shows only known contributions when a placed card has no usable value", () => {
    const rule = costExactly([0, 1, 2], 2);
    expect(presentLineConstraint(rule, [b, card("no cost", missing), null])).toMatchObject({ progress: "1 known", missing: [1] });
    expect(presentLineConstraint(rule, [card("no cost", missing), null, null])).toMatchObject({ progress: "", missing: [0] });
  });

  it("describes count, distribution and all-different progress in words", () => {
    const blue = numeric(3);
    const count: LineConstraint = { ...lineBase, cells: [0, 1, 2], type: "exact-count", attribute: "pitch", value: 3, count: 2 };
    expect(presentLineConstraint(count, [card("x", numeric(0), blue), b, null])).toMatchObject({
      progress: "1 now", detail: "1 card with blue pitch placed, target 2.",
    });
    const mix: LineConstraint = { ...lineBase, cells: [0, 1, 2], type: "required-distribution", attribute: "cost",
      counts: [{ value: 0, count: 1 }, { value: 1, count: 2 }] };
    expect(presentLineConstraint(mix, [a, c, card("two", numeric(2))])).toMatchObject({
      progress: "1/3 fit", detail: "Cost 0: 2 of 1. Cost 1: 0 of 2. Other values: 1.",
    });
    const different: LineConstraint = { ...lineBase, cells: [0, 1, 2], type: "all-different", attribute: "cost" };
    expect(presentLineConstraint(different, [a, c, null])).toMatchObject({
      progress: "1/3 diff", detail: "1 distinct cost value, 3 required. Cost 0 appears twice.",
    });
  });

  it("catches a gap in possible exact sums and keeps large local state spaces indeterminate", () => {
    const costly = card("costly", numeric(2));
    expect(evaluateLocalLineFeasibility(costExactly([0, 1], 1), [[a, costly], [c, costly]])).toBe("impossible");
    const many = Array.from({ length: 100 }, (_, index) => card(String(index), numeric(index * 2)));
    expect(evaluateLocalLineFeasibility(costExactly([0, 1], 199), [many, many])).toBe("unknown");
  });

  it("counts multi-valued attributes once per card and lets each multi-valued card occupy one distribution bucket", () => {
    const rangerWarrior = card("hybrid", numeric(0), numeric(1), ["Ranger", "Warrior"]);
    const ranger = card("ranger", numeric(0));
    const warrior = card("warrior", numeric(0), numeric(1), ["Warrior"]);
    const count: LineConstraint = { ...lineBase, cells: [0, 1], type: "exact-count", attribute: "class", value: "Ranger", count: 1 };
    const distribution: LineConstraint = { ...lineBase, cells: [0, 1], type: "required-distribution", attribute: "class", counts: [
      { value: "Ranger", count: 1 }, { value: "Warrior", count: 1 },
    ] };
    expect(evaluateLineConstraint(count, [rangerWarrior, warrior])).toBe(true);
    expect(evaluateLineConstraint(count, [rangerWarrior, ranger])).toBe(false);
    expect(evaluateLineConstraint(distribution, [rangerWarrior, ranger])).toBe(true);
    expect(evaluateLineConstraint(distribution, [ranger, ranger])).toBe(false);
    expect(evaluateLocalLineFeasibility(distribution, [[ranger], [ranger]])).toBe("impossible");
  });

  it("validates serialized board-size applicability and derives only verified witness rules", () => {
    const witness = [card("one", numeric(0), numeric(1)), card("two", numeric(1), numeric(2)), card("three", numeric(2), numeric(3))];
    const rules = deriveLineConstraints([0, 1, 2], witness);
    expect(new Set(rules.map(({ type }) => type)).size).toBe(6);
    for (const rule of rules) {
      expect(isLineConstraint(JSON.parse(JSON.stringify(rule)))).toBe(true);
      expect(evaluateLineConstraint(rule, witness)).toBe(true);
    }
    expect(isLineConstraint({ ...lineBase, cells: [0, 1, 2, 3], type: "all-different", attribute: "pitch" })).toBe(false);
    expect(isLineConstraint({ ...lineBase, cells: [0, 0], type: "all-different", attribute: "cost" })).toBe(false);
    expect(isLineConstraint({ ...lineBase, cells: [0, 1], type: "required-distribution", attribute: "pitch", counts: [
      { value: 1, count: 1 }, { value: 1, count: 1 },
    ] })).toBe(false);
  });

  it("detects a Hall conflict among all-different values even when each cell has options", () => {
    const rule: LineConstraint = { ...lineBase, cells: [0, 1, 2], type: "all-different", attribute: "cost" };
    expect(evaluateLocalLineFeasibility(rule, [[a, b], [a, b], [c, d]])).toBe("impossible");
  });
});

describe("Three of a Kind hybrid solver", () => {
  it("detects a global canonical name Hall conflict with nonempty cells and preserves valid variants for matching", () => {
    const ambiguous = [a, { ...a, id: "another pitch", pitch: numeric(2) }, b, c];
    const problem: GridProblem = { size: 2, domains: [ambiguous, ambiguous, ambiguous, ambiguous], lines: [] };
    expect(solveGrid(problem).status).toBe("UNSAT");
    const resolved = { ...problem, domains: [[a], ambiguous, ambiguous, [d]] };
    const result = solveGrid(resolved);
    expect(result.status).toBe("SAT");
    if (result.status === "SAT") expect(validateGridAssignment(resolved, result.assignment)).toBe(true);
  });

  it("rejects independently feasible lines that compete for the same canonical name", () => {
    const aLater = card("a", numeric(1), numeric(2));
    const domains = [[a, b], [c], [aLater, d], [card("e", numeric(0))]];
    const first = costExactly([0, 1], 0);
    const second: LineConstraint = { ...lineBase, cells: [2, 3], type: "exact-count", attribute: "pitch", value: 2, count: 1 };
    expect(evaluateLocalLineFeasibility(first, domains)).toBe("feasible");
    expect(evaluateLocalLineFeasibility(second, domains)).toBe("feasible");
    expect(solveGrid({ size: 2, domains, lines: [first, second] }).status).toBe("UNSAT");
  });

  it("permits a locally valid card to create a deadlock and detects recovery after a pitch change", () => {
    const field = card("field", numeric(0), numeric(2));
    const fieldRed = card("field", numeric(0), numeric(1));
    const second = card("second", numeric(0), numeric(1));
    const condition: IndividualCondition = { ...cellBase, type: "category", attribute: "class", value: "Ranger" };
    const line: LineConstraint = { ...lineBase, cells: [0, 1], type: "exact-sum", attribute: "pitch", target: 2 };
    expect(matchesIndividualCondition(condition, field)).toBe(true);
    expect(solveGrid({ size: 2, domains: [[field], [second], [a], [d]], lines: [line] }).status).toBe("UNSAT");
    expect(solveGrid({ size: 2, domains: [[fieldRed], [second], [a], [d]], lines: [line] }).status).toBe("SAT");
  });

  it("returns UNKNOWN when the node budget, elapsed budget, cancellation or schema prevents a proof", () => {
    const problem: GridProblem = {
      size: 2,
      domains: [[a, b], [c, d], [card("e", numeric(0))], [card("f", numeric(0))]],
      lines: [costExactly([0, 1], 1)],
    };
    expect(solveGrid({ ...problem, budget: { maxNodes: 1 } })).toEqual({ status: "UNKNOWN", reason: "budget", nodes: 1 });
    expect(solveGrid({ ...problem, budget: { timeoutMs: 0 } })).toEqual({ status: "UNKNOWN", reason: "budget", nodes: 0 });
    const signal = AbortSignal.abort();
    expect(solveGrid({ ...problem, budget: { signal } })).toEqual({ status: "UNKNOWN", reason: "cancelled", nodes: 0 });
    const shouldCancel = (() => { let checks = 0; return () => ++checks > 2; })();
    expect(solveGrid({ ...problem, budget: { shouldCancel } }).status).toBe("UNKNOWN");
    expect(solveGrid({ ...problem, lines: [costExactly([0, 3], 1)] }).status).toBe("UNKNOWN");
    expect(solveGrid(problem).status).toBe("SAT");
  });

  it("rechecks the deadline and cancellation after validating a matching witness", () => {
    let now = 0;
    const clock = vi.spyOn(performance, "now").mockImplementation(() => now);
    try {
      for (const reason of ["budget", "cancelled"] as const) {
        let reads = 0;
        now = 0;
        const controller = new AbortController();
        const timedCard: CardVariant = {
          ...a,
          get cost() {
            // One read validates the variant, one builds the profile, and the third checks the final witness.
            if (++reads === 3) {
              now = 100;
              if (reason === "cancelled") controller.abort();
            }
            return numeric(0);
          },
        };
        const result = solveGrid({
          size: 2, domains: [[timedCard], [b], [c], [d]], lines: [costExactly([0, 1], 1)],
          budget: { timeoutMs: 10, signal: controller.signal },
        });
        expect(reads).toBe(3);
        expect(result).toEqual({ status: "UNKNOWN", reason, nodes: 1 });
      }
    } finally {
      clock.mockRestore();
    }
  });

  it("rejects sparse arrays and malformed variants as unsupported input", () => {
    const unsupported = { status: "UNKNOWN", reason: "unsupported", nodes: 0 };
    const brokenDomains = [
      Array<CardVariant[]>(4),
      [Array<CardVariant>(1), [b], [c], [d]],
      [[null], [b], [c], [d]],
      [[undefined], [b], [c], [d]],
      [[{ ...a, attack: null }], [b], [c], [d]],
      [[{ ...a, types: Array<string>(1) }], [b], [c], [d]],
    ];
    for (const domains of brokenDomains) {
      expect(solveGrid({ size: 2, domains: domains as CardVariant[][], lines: [] })).toEqual(unsupported);
    }
    expect(solveGrid({ size: 2, domains: [[a], [b], [c], [d]], lines: Array<LineConstraint>(1) })).toEqual(unsupported);
    expect(solveGrid({ size: 2, domains: [[a], [b], [c], [d]], lines: [costExactly(Array<number>(2), 1)] })).toEqual(unsupported);
  });
});

// This deliberately does not use registry projection, matching, discrimination, or propagation.
function oracleLine(rule: LineConstraint, board: readonly CardVariant[]): boolean {
  const cards = rule.cells.map((cell) => board[cell]!);
  if (rule.attribute !== "cost") throw new Error("The oracle fixtures only use cost");
  const values = cards.flatMap(({ cost }) => cost.kind === "number" ? [cost.value] : []);
  if (values.length !== rule.cells.length) return false;
  const total = values.reduce((acc, value) => acc + value, 0);
  switch (rule.type) {
    case "exact-sum": return total === rule.target;
    case "minimum-sum": return total >= rule.target;
    case "maximum-sum": return total <= rule.target;
    case "exact-count": return values.filter((value) => value === rule.value).length === rule.count;
    case "required-distribution": return rule.counts.every(({ value, count }) =>
      values.filter((actual) => actual === value).length === count);
    case "all-different": return values.every((value, index) => values.indexOf(value) === index);
    case "all-equal": return values.every((value) => value === values[0]);
  }
}

function oracle(problem: GridProblem): CardVariant[] | null {
  const board: CardVariant[] = [];
  function recurse(cell: number): CardVariant[] | null {
    if (cell === problem.domains.length) return problem.lines.every((line) => oracleLine(line, board)) ? [...board] : null;
    for (const variant of problem.domains[cell]!) {
      if (board.some(({ nameKey }) => nameKey === variant.nameKey)) continue;
      board.push(variant);
      const solution = recurse(cell + 1);
      board.pop();
      if (solution) return solution;
    }
    return null;
  }
  return recurse(0);
}

it("matches 900 deterministic exhaustive-oracle boards with all six families, variants and overlapping lines", () => {
  let state = 0xc0d3a11;
  const random = (end: number) => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) % end;
  };
  const deck = Array.from({ length: 18 }, (_, index) => card(`name ${index % 6}`,
    index === 16 ? missing : index === 17 ? special : numeric(Math.floor(index / 6) - 1)));
  const availableLines = [[0, 1], [2, 3], [0, 2], [1, 3]];
  const seen = new Set<LineConstraint["type"]>();
  let sat = 0;
  let unsat = 0;
  for (let sample = 0; sample < 900; sample += 1) {
    const domains = Array.from({ length: 4 }, () => Array.from({ length: random(4) + 1 }, () => deck[random(deck.length)]!));
    const lines = availableLines.filter(() => random(4) !== 0).map((cells): LineConstraint => {
      const base = { ...lineBase, cells, attribute: "cost" } as const;
      switch (random(6)) {
        case 0: return { ...base, type: "exact-sum", target: random(5) - 2 };
        case 1: return { ...base, type: "minimum-sum", target: random(5) - 2 };
        case 2: return { ...base, type: "maximum-sum", target: random(5) - 2 };
        case 3: return { ...base, type: "exact-count", value: random(3) - 1, count: random(3) };
        case 4: return { ...base, type: "required-distribution", counts: [{ value: -1, count: 1 }, { value: 0, count: 1 }] };
        default: return { ...base, type: "all-different" };
      }
    });
    for (const { type } of lines) seen.add(type);
    const problem = { size: 2, domains, lines };
    const expected = oracle(problem);
    const actual = solveGrid({ ...problem, budget: { timeoutMs: 2000 } });
    expect(actual.status, `sample ${sample}`).toBe(expected ? "SAT" : "UNSAT");
    if (actual.status === "SAT") {
      sat += 1;
      expect(validateGridAssignment(problem, actual.assignment)).toBe(true);
      expect(lines.every((line) => oracleLine(line, actual.assignment))).toBe(true);
    } else {
      unsat += 1;
    }
  }
  expect(seen.size).toBe(6);
  expect(sat).toBeGreaterThan(0);
  expect(unsat).toBeGreaterThan(0);
});
