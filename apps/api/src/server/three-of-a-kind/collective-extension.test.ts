import { describe, expect, it } from "vitest";
import type { AttributeValue, CardVariant } from "./constraint-model";
import {
  collectiveConstraintRegistry,
  deriveLineConstraints,
  evaluateLineConstraint,
  evaluateLocalLineFeasibility,
  isIntroductoryLineConstraint,
  isLineConstraint,
  isProductionLineConstraint,
  presentLineConstraint,
  type LineConstraint,
  type LineConstraintType,
} from "./collective-constraints";
import { solveGrid } from "./solver";

// Covers the extension contract in docs/three-of-a-kind/extending-collective-constraints.md
// through its worked example, the experimental `all-equal` family.

const numeric = (value: number): AttributeValue => ({ kind: "number", value });
function card(nameKey: string, cost: number): CardVariant {
  return {
    id: `${nameKey}:${cost}`,
    canonicalName: nameKey,
    nameKey,
    classes: ["Ranger"],
    talents: [],
    types: ["Action"],
    subtypes: [],
    pitch: numeric(1),
    pitchLabel: "1",
    cost: numeric(cost),
    attack: numeric(0),
    defense: numeric(3),
  };
}

const allEqual = (cells: number[]): LineConstraint =>
  ({ scope: "LINE", version: 1, type: "all-equal", attribute: "cost", cells });

describe("Three of a Kind collective extension contract", () => {
  it("declares availability and difficulty tier for every family without changing production families", () => {
    const flags = Object.fromEntries(Object.entries(collectiveConstraintRegistry)
      .map(([type, entry]) => [type, [entry.availability, entry.introductory]]));
    expect(flags).toEqual({
      "exact-sum": ["production", true],
      "minimum-sum": ["production", true],
      "maximum-sum": ["production", true],
      "exact-count": ["production", true],
      "required-distribution": ["production", false],
      "all-different": ["production", false],
      "all-equal": ["experimental", false],
    });
    for (const type of Object.keys(collectiveConstraintRegistry) as LineConstraintType[]) {
      expect(isProductionLineConstraint(type)).toBe(flags[type]![0] === "production");
      expect(isIntroductoryLineConstraint(type)).toBe(flags[type]![1]);
    }
  });

  it("never derives an experimental family for generation unless explicitly requested", () => {
    const witness = [card("a", 2), card("b", 2), card("c", 2)];
    const derived = deriveLineConstraints([0, 1, 2], witness);
    expect(derived.length).toBeGreaterThan(0);
    expect(derived.some(({ type }) => type === "all-equal")).toBe(false);
    expect(deriveLineConstraints([0, 1, 2], witness, { includeExperimental: true }))
      .toContainEqual(allEqual([0, 1, 2]));
    expect(deriveLineConstraints([0, 1, 2], [card("a", 2), card("b", 1), card("c", 2)], { includeExperimental: true }))
      .not.toContainEqual(allEqual([0, 1, 2]));
  });

  it("validates, evaluates and presents the example family through the shared registry", () => {
    const rule = allEqual([0, 1, 2]);
    expect(isLineConstraint(JSON.parse(JSON.stringify(rule)))).toBe(true);
    expect(isLineConstraint({ ...rule, attribute: "class" })).toBe(false);
    expect(evaluateLineConstraint(rule, [card("a", 1), card("b", 1), card("c", 1)])).toBe(true);
    expect(evaluateLineConstraint(rule, [card("a", 1), card("b", 2), card("c", 1)])).toBe(false);

    const sharedDomains = [[card("a", 1), card("a", 2)], [card("b", 2)], [card("c", 2), card("c", 0)]];
    expect(evaluateLocalLineFeasibility(rule, sharedDomains)).toBe("feasible");
    expect(evaluateLocalLineFeasibility(rule, [[card("a", 1)], [card("b", 2)], [card("c", 2)]])).toBe("impossible");

    expect(presentLineConstraint(rule, [card("a", 1), null, null])).toMatchObject({
      label: "All cost values equal", state: "meets-target", progress: "Matching · 1", completed: 1, total: 3,
    });
    expect(presentLineConstraint(rule, [card("a", 1), card("b", 2), null]).state).toBe("incomplete");
    expect(presentLineConstraint(rule, [card("a", 1), card("b", 2), card("c", 1)]).state).toBe("violated");
  });

  it("is solved exactly: SAT with a shared value and UNSAT without one", () => {
    const filler = Array.from({ length: 6 }, (_, cell) => [card(`filler-${cell}`, 0)]);
    const shared = [[card("a", 1), card("a", 2)], [card("b", 2), card("b", 3)], [card("c", 2)]];
    const sat = solveGrid({ size: 3, domains: [...shared, ...filler], lines: [allEqual([0, 1, 2])] });
    expect(sat.status).toBe("SAT");
    if (sat.status === "SAT") expect(sat.assignment.slice(0, 3).map(({ cost }) => cost)).toEqual([numeric(2), numeric(2), numeric(2)]);

    const disjoint = [[card("a", 1)], [card("b", 2)], [card("c", 2)]];
    expect(solveGrid({ size: 3, domains: [...disjoint, ...filler], lines: [allEqual([0, 1, 2])] }).status).toBe("UNSAT");
  });
});
