import { beforeAll, describe, expect, it } from "vitest";
import { initCardCatalog } from "@/server/services/card-catalog-service";
import { getThreeOfAKindCatalog } from "./catalog-adapter";
import type { CardVariant } from "./constraint-model";
import { projectLineValue, type LineConstraint } from "./collective-constraints";
import {
  analyzeGrid,
  fingerprintGrid,
  generateGrid,
  GRID_DIFFICULTIES,
  GRID_LINE_COUNTS,
  GRID_SIZES,
  hasInterdependentLine,
  isGridDefinition,
  prepareGridCatalog,
  type GeneratedGrid,
  type GridDefinition,
  type PreparedGridCatalog,
} from "./grid-generator";
import { matchesIndividualCondition } from "./individual-conditions";
import { validateGridAssignment } from "./solver";

const attribute = (value: number) => ({ kind: "number" as const, value });
const synthetic = (nameKey: string, cost: number): CardVariant => ({
  id: `${nameKey}-${cost}`,
  canonicalName: nameKey,
  nameKey,
  pitchLabel: "1",
  pitch: attribute(1),
  classes: ["Ranger"],
  talents: [],
  types: ["Action"],
  subtypes: ["Attack"],
  cost: attribute(cost),
  attack: attribute(3),
  defense: attribute(3),
});

describe("Three of a Kind grid quality", () => {
  it("requires a genuine tradeoff between two cells for a collective rule", () => {
    const first = synthetic("first", 0);
    const second = synthetic("second", 1);
    const domains = [[first, synthetic("first alternative", 1)], [second, synthetic("second alternative", 0)]];
    const witness = [first, second];
    const base = { scope: "LINE", version: 1, cells: [0, 1], attribute: "cost" } as const;
    const line: LineConstraint = { ...base, cells: [...base.cells], type: "exact-sum", target: 1 };
    expect(hasInterdependentLine(line, witness, domains, [])).toBe(true);
    expect(hasInterdependentLine(line, witness, domains, [line])).toBe(false);
    expect(hasInterdependentLine({ ...line, type: "maximum-sum", target: 2 }, witness, domains, [])).toBe(false);
    expect(hasInterdependentLine({
      ...base, cells: [...base.cells], type: "exact-count", value: 0, count: 2,
    }, [first, domains[1]![1]!], domains, [])).toBe(false);
  });

  it("returns an explicit unavailable result for empty catalogs, cancellation and budgets", () => {
    const configuration = { size: 3, difficulty: "EASY", catalog: [], seed: 1 } as const;
    expect(generateGrid({ ...configuration, budget: { maxAttempts: 1 } })).toEqual({
      status: "unavailable", reason: "no-grid", attempts: 1,
    });
    expect(generateGrid({ ...configuration, budget: { timeoutMs: 0 } })).toMatchObject({
      status: "unavailable", reason: "budget", attempts: 0,
    });
    expect(generateGrid({ ...configuration, budget: { shouldCancel: () => true } })).toMatchObject({
      status: "unavailable", reason: "cancelled", attempts: 0,
    });
    expect(isGridDefinition({ size: 3, rows: Array(3), columns: Array(3), lines: [] })).toBe(false);
  });

  it("revalidates scarce playable grids and reports only proven crossings", () => {
    const categories = (attribute: "class" | "subtype") => Array.from({ length: 3 }, (_, index) => ({
      scope: "CELL" as const, version: 1 as const, type: "category" as const, attribute, value: `${attribute} ${index}`,
    }));
    const definition: GridDefinition = { size: 3, rows: categories("class"), columns: categories("subtype"), lines: [] };
    const catalog = definition.rows.flatMap((_, row) => definition.columns.map((_, column) => ({
      ...synthetic(`card ${row} ${column}`, 1), classes: [`class ${row}`], subtypes: [`subtype ${column}`],
    })));
    expect(analyzeGrid({ definition, difficulty: "EASY", catalog, witness: catalog })).toMatchObject({
      status: "generated", grid: { quality: { minimumCandidateCount: 1 }, witness: catalog },
    });
    const lines = [[0, 1, 2], [0, 3, 6]].map((cells): LineConstraint => ({
      scope: "LINE", version: 1, type: "exact-sum", attribute: "cost", target: 3, cells,
    }));
    const choices = [[0, 0, 2], [0, 1, 0], [0, 2, 2], [1, 0, 0], [2, 0, 2]].map(([row, column, cost]) => ({
      ...synthetic(`choice ${row} ${column}`, cost!), classes: [`class ${row}`], subtypes: [`subtype ${column}`],
    }));
    expect(analyzeGrid({ definition: { ...definition, lines }, difficulty: "HARD", catalog: [...catalog, ...choices], witness: catalog })).toMatchObject({
      status: "generated", grid: { quality: { constrainedIntersections: 1 } },
    });
  });

  it("rejects a revalidated Expert grid whose collective rules became redundant", () => {
    const categories = (attribute: "class" | "subtype") => Array.from({ length: 3 }, (_, index) => ({
      scope: "CELL" as const, version: 1 as const, type: "category" as const, attribute, value: `${attribute} ${index}`,
    }));
    const definition: GridDefinition = {
      size: 3,
      rows: categories("class"),
      columns: categories("subtype"),
      lines: [[0, 1, 2], [0, 3, 6], [3, 4, 5]].map((cells): LineConstraint => ({
        scope: "LINE", version: 1, type: "exact-sum", attribute: "cost", target: 3, cells,
      })),
    };
    const catalog = definition.rows.flatMap((_, row) => definition.columns.map((_, column) => ({
      ...synthetic(`fixed ${row} ${column}`, 1), classes: [`class ${row}`], subtypes: [`subtype ${column}`],
    })));
    expect(analyzeGrid({ definition, difficulty: "EXPERT", catalog })).toEqual({
      status: "unavailable", reason: "no-grid", attempts: 1,
    });
  });

  it("rejects a Normal grid whose line rule is not introductory during revalidation", () => {
    const categories = (attribute: "class" | "subtype") => Array.from({ length: 3 }, (_, index) => ({
      scope: "CELL" as const, version: 1 as const, type: "category" as const, attribute, value: `${attribute} ${index}`,
    }));
    const definition: GridDefinition = {
      size: 3, rows: categories("class"), columns: categories("subtype"),
      lines: [{ scope: "LINE", version: 1, type: "all-different", attribute: "cost", cells: [0, 1, 2] }],
    };
    expect(analyzeGrid({ definition, difficulty: "NORMAL", catalog: [] })).toEqual({
      status: "unavailable", reason: "invalid-definition", attempts: 0,
    });
  });
});

let catalog: CardVariant[];
let prepared: PreparedGridCatalog;
beforeAll(() => {
  initCardCatalog();
  catalog = getThreeOfAKindCatalog();
  prepared = prepareGridCatalog(catalog);
});

function countMutableCrossings({ definition, domains, witness }: GeneratedGrid): number {
  let total = 0;
  for (const [index, first] of definition.lines.entries()) {
    for (const second of definition.lines.slice(index + 1)) {
      const crossing = first.cells.find((cell) => second.cells.includes(cell));
      if (crossing === undefined) continue;
      const original = witness[crossing]!;
      if (domains[crossing]!.some((candidate) =>
        witness.every((card, cell) => cell === crossing || card.nameKey !== candidate.nameKey) &&
        [first, second].every((line) => {
          const value = projectLineValue(line, candidate);
          return value !== undefined && value !== projectLineValue(line, original);
        }),
      )) total += 1;
    }
  }
  return total;
}

describe("Three of a Kind real catalog generation", () => {
  const configurations = GRID_SIZES.flatMap((size) => GRID_DIFFICULTIES.map((difficulty) => ({ size, difficulty })));
  it.each(configurations)("produces and validates a $size × $size $difficulty grid", ({ size, difficulty }) => {
    const result = generateGrid({ size, difficulty, catalog, prepared, seed: `catalog-${size}-${difficulty}`, budget: { timeoutMs: 5_000 } });
    expect(result.status, result.status === "unavailable" ? JSON.stringify(result) : undefined).toBe("generated");
    if (result.status !== "generated") return;
    const { definition, domains, quality, witness } = result.grid;
    expect(isGridDefinition(JSON.parse(JSON.stringify(definition)))).toBe(true);
    expect(definition.lines).toHaveLength(GRID_LINE_COUNTS[difficulty]);
    expect(domains).toHaveLength(size ** 2);
    expect(quality.initialCandidateCounts).toHaveLength(size ** 2);
    expect(quality.minimumCandidateCount).toBeGreaterThanOrEqual(difficulty === "EASY" ? 4 : 3);
    expect(validateGridAssignment({ size, domains, lines: definition.lines }, witness)).toBe(true);
    for (const [axis, opposite] of [[definition.rows, definition.columns], [definition.columns, definition.rows]] as const) {
      for (const condition of axis) {
        const clauses = condition.type === "all" ? condition.conditions : [condition];
        for (const clause of clauses) {
          expect(opposite.some((crossing) => catalog.some((card) =>
            !matchesIndividualCondition(clause, card) &&
            matchesIndividualCondition(crossing, card) &&
            clauses.every((other) => other === clause || matchesIndividualCondition(other, card)),
          ))).toBe(true);
        }
      }
    }
    for (const line of definition.lines) {
      expect(hasInterdependentLine(line, witness, domains, definition.lines.filter((other) => other !== line))).toBe(true);
    }
    const mutableCrossings = countMutableCrossings(result.grid);
    expect(quality.constrainedIntersections).toBe(mutableCrossings);
    if (difficulty === "HARD" || difficulty === "EXPERT") expect(mutableCrossings).toBeGreaterThanOrEqual(definition.lines.length - 1);
    if (difficulty === "EXPERT") expect(quality.collectiveFamilies).toBeGreaterThan(1);
    expect(analyzeGrid({ definition, difficulty, catalog, witness, budget: { timeoutMs: 5_000 } }).status).toBe("generated");
  });

  it("generates a Hard board with a legal substitution that changes both crossing projections for review-7", () => {
    const result = generateGrid({ size: 3, difficulty: "HARD", catalog, prepared, seed: "review-7", budget: { timeoutMs: 5_000 } });
    expect(result.status, JSON.stringify(result.status === "unavailable" && result)).toBe("generated");
    if (result.status === "generated") expect(countMutableCrossings(result.grid)).toBe(1);
  });

  it("connects all three Expert rules through mutable crossings for review-0", () => {
    const result = generateGrid({ size: 3, difficulty: "EXPERT", catalog, prepared, seed: "review-0", budget: { timeoutMs: 5_000 } });
    expect(result.status, JSON.stringify(result.status === "unavailable" && result)).toBe("generated");
    if (result.status !== "generated") return;
    expect(countMutableCrossings(result.grid)).toBe(2);
    expect(result.grid.quality.constrainedIntersections).toBe(2);
  });

  it("revalidates the review-11 board with its certified witness and an alternate SAT witness", () => {
    const result = generateGrid({ size: 3, difficulty: "NORMAL", catalog, prepared, seed: "review-11", budget: { timeoutMs: 5_000 } });
    expect(result.status).toBe("generated");
    if (result.status !== "generated") return;
    const { definition, difficulty, fingerprint, witness } = result.grid;
    expect(fingerprint).toBe("a1ba6959ceb934f469f78ed0fbfe547b2bee110e33d37fb20a99061cac29a803");
    const input = { definition, difficulty, catalog, witness, budget: { timeoutMs: 5_000 } };
    const staleFacts = witness.map((card) => ({ ...card, nameKey: "stale" }));
    const preserved = analyzeGrid({ ...input, witness: staleFacts });
    expect(preserved).toMatchObject({ status: "generated", grid: { fingerprint, witness } });
    const changedPrintingCatalog = catalog.filter(({ id }) => id !== witness[0]!.id);
    const rebound = analyzeGrid({ ...input, catalog: changedPrintingCatalog, witness });
    expect(rebound).toMatchObject({ status: "generated", grid: { fingerprint } });
    if (rebound.status === "generated") expect(rebound.grid.witness[0]?.nameKey).toBe(witness[0]?.nameKey);
    const invalidWitness = [{ ...witness[0]!, id: "unavailable" }, ...witness.slice(1)];
    const alternate = analyzeGrid({ ...input, witness: invalidWitness });
    if (alternate.status === "generated") {
      expect(alternate.grid.fingerprint).toBe(fingerprint);
      expect(validateGridAssignment({ size: 3, domains: alternate.grid.domains, lines: definition.lines }, alternate.grid.witness)).toBe(true);
    } else {
      expect(alternate).toMatchObject({ status: "unavailable", reason: "no-grid" });
    }
  });

  it("cancels catalog preparation and rejects prepared indexes from changed catalogs", () => {
    const input = { size: 3, difficulty: "EASY", catalog, seed: "catalog-mismatch" } as const;
    let checkpoints = 0;
    expect(prepareGridCatalog(catalog, () => ++checkpoints >= 10)).toBeUndefined();
    checkpoints = 0;
    expect(generateGrid({ ...input, budget: { shouldCancel: () => ++checkpoints >= 10 } })).toEqual({
      status: "unavailable", reason: "cancelled", attempts: 0,
    });
    expect(generateGrid({ ...input, budget: { timeoutMs: 1 } })).toEqual({ status: "unavailable", reason: "budget", attempts: 0 });
    const changed = [{ ...catalog[0]!, cost: attribute(777) }, ...catalog.slice(1)];
    for (const different of [[], changed]) {
      expect(generateGrid({ ...input, catalog: different, prepared })).toEqual({
        status: "unavailable", reason: "unsupported", attempts: 0,
      });
    }
    expect(generateGrid({ ...input, prepared, catalog: [...catalog].reverse() }).status).toBe("generated");
  });

  it("repeats the same seeded grid and excludes a previously used canonical fingerprint", () => {
    const input = { size: 4, difficulty: "HARD", catalog, prepared, seed: "repeatable", budget: { timeoutMs: 5_000 } } as const;
    const first = generateGrid(input);
    const second = generateGrid(input);
    expect(first.status).toBe("generated");
    expect(second.status).toBe("generated");
    if (first.status !== "generated" || second.status !== "generated") return;
    expect(second.grid.fingerprint).toBe(first.grid.fingerprint);
    expect(second.grid.witness.map(({ id }) => id)).toEqual(first.grid.witness.map(({ id }) => id));
    const unseen = generateGrid({ ...input, excludeFingerprints: new Set([first.grid.fingerprint]) });
    expect(unseen.status).toBe("generated");
    if (unseen.status === "generated") expect(unseen.grid.fingerprint).not.toBe(first.grid.fingerprint);
  });

  it("canonicalizes rows, columns and transposition while preserving rule attachment", () => {
    const result = generateGrid({ size: 3, difficulty: "NORMAL", catalog, prepared, seed: "canonical", budget: { timeoutMs: 5_000 } });
    expect(result.status).toBe("generated");
    if (result.status !== "generated") return;
    const { definition, fingerprint } = result.grid;
    const swappedRows = [2, 0, 1];
    const swappedColumns = [1, 2, 0];
    const oldToNew = (cell: number) => swappedRows.indexOf(Math.floor(cell / 3)) * 3 + swappedColumns.indexOf(cell % 3);
    const shuffled: GridDefinition = {
      size: 3,
      rows: swappedRows.map((row) => definition.rows[row]!),
      columns: swappedColumns.map((column) => definition.columns[column]!),
      lines: definition.lines.map((line) => ({ ...line, cells: line.cells.map(oldToNew) })),
    };
    const transposed: GridDefinition = {
      ...shuffled,
      rows: shuffled.columns,
      columns: shuffled.rows,
      lines: shuffled.lines.map((line) => ({ ...line, cells: line.cells.map((cell) => (cell % 3) * 3 + Math.floor(cell / 3)) })),
    };
    expect(fingerprintGrid(shuffled)).toBe(fingerprint);
    expect(fingerprintGrid(transposed)).toBe(fingerprint);
    const rule = definition.lines[0]!;
    const shiftedCells = rule.cells.map((cell) => rule.cells[1]! - rule.cells[0]! === 1
      ? ((Math.floor(cell / 3) + 1) % 3) * 3 + cell % 3
      : Math.floor(cell / 3) * 3 + ((cell % 3) + 1) % 3);
    expect(fingerprintGrid({ ...definition, lines: [{ ...rule, cells: shiftedCells }] })).not.toBe(fingerprint);

    const extraRuleField = { ...rule, unknown: true };
    const extraRowField = { ...definition.rows[0]!, unknown: true };
    const countWithExtraField = { value: 1, count: 1, unknown: true };
    const distribution: LineConstraint = {
      scope: "LINE", version: 1, type: "required-distribution", attribute: "pitch", cells: [0, 1, 2],
      counts: [{ value: 1, count: 1 }, { value: 2, count: 2 }],
    };
    const extraNestedField = { ...distribution, counts: [countWithExtraField, distribution.counts[1]!] };
    expect(isGridDefinition({ ...definition, metadata: true })).toBe(false);
    expect(isGridDefinition({ ...definition, rows: [extraRowField, ...definition.rows.slice(1)] })).toBe(false);
    expect(isGridDefinition({ ...definition, lines: [extraRuleField] })).toBe(false);
    expect(isGridDefinition({ ...definition, lines: [distribution] })).toBe(true);
    expect(isGridDefinition({ ...definition, lines: [extraNestedField] })).toBe(false);
    expect(fingerprintGrid({ ...definition, lines: [extraRuleField] })).toBe(fingerprint);
    expect(fingerprintGrid({ ...definition, lines: [extraNestedField] }))
      .toBe(fingerprintGrid({ ...definition, lines: [distribution] }));
  });

  it("rebuilds domains from catalog semantics and rejects an unavailable stored board", () => {
    const result = generateGrid({ size: 3, difficulty: "NORMAL", catalog, prepared, seed: "revalidate", budget: { timeoutMs: 5_000 } });
    expect(result.status).toBe("generated");
    if (result.status !== "generated") return;
    const input = { definition: result.grid.definition, difficulty: "NORMAL", catalog, witness: result.grid.witness, budget: { timeoutMs: 5_000 } } as const;
    const revalidated = analyzeGrid(input);
    expect(revalidated.status, revalidated.status === "unavailable" ? JSON.stringify(revalidated) : undefined).toBe("generated");
    if (revalidated.status === "generated") {
      expect(revalidated.grid.fingerprint).toBe(result.grid.fingerprint);
      expect(revalidated.grid.quality.initialCandidateCounts).toEqual(result.grid.quality.initialCandidateCounts);
    }
    expect(analyzeGrid({ ...input, catalog: [] })).toMatchObject({ status: "unavailable", reason: "no-grid" });
  });
});
