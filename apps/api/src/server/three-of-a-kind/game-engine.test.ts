import { describe, expect, it } from "vitest";
import type { CardVariant } from "./constraint-model";
import type { LineConstraint } from "./collective-constraints";
import {
  abandonThreeOfAKindRun,
  applyBoardAction,
  applyFeasibilityResult,
  createThreeOfAKindRun,
  type ThreeOfAKindSnapshot,
} from "./game-engine";

function card(id: string, cost: number, pitch = 1, cardClass = "Ranger"): CardVariant {
  return {
    id, canonicalName: id, nameKey: id.toLowerCase(), pitch: { kind: "number", value: pitch }, pitchLabel: String(pitch),
    classes: [cardClass], talents: [], types: ["Action"], subtypes: ["Attack"],
    cost: { kind: "number", value: cost }, attack: { kind: "number", value: 1 }, defense: { kind: "number", value: 3 },
  };
}

const variants = Object.fromEntries(Array.from({ length: 13 }, (_, index) => {
  const id = `card-${index}`;
  const pitch = [8, 10, 11].includes(index) ? 2 : 1;
  const cost = index === 9 ? 2 : index === 12 ? 0 : 1;
  return [id, card(id, cost, pitch, index === 7 ? "Warrior" : "Ranger")];
}));
const rows = Array.from({ length: 3 }, () => ({ scope: "CELL", version: 1, type: "category", attribute: "class", value: "Ranger" }) as const);
const columns = Array.from({ length: 3 }, (_, index) => ({
  scope: "CELL", version: 1, type: "number", attribute: "pitch", operator: "eq", value: 1 + Number(index === 2),
}) as const);
const line: LineConstraint = { scope: "LINE", version: 1, cells: [0, 1, 2], type: "exact-sum", attribute: "cost", target: 2 };

function snapshot(overrides: Partial<ThreeOfAKindSnapshot> = {}): ThreeOfAKindSnapshot {
  return {
    gridId: "grid-1", size: 3, difficulty: "NORMAL", difficultyRating: 42, rows: [...rows], columns: [...columns], lines: [line],
    variants, domains: Array.from({ length: 9 }, (_, cell) => Object.keys(variants).filter((id) =>
      cell % 3 === 2 ? ["card-8", "card-10", "card-11"].includes(id) : !["card-8", "card-10", "card-11", "card-7"].includes(id))),
    catalogHash: "catalog-1", constraintVersion: 1, scoringVersion: 1,
    maximumScore: 3000, errorPenalty: 200, correctionPenalty: 100,
    rarity: Array(9).fill("common"),
    assistance: { initialCounts: true, updatedCounts: true, criticalCells: false, deadlockLocalization: false },
    ...overrides,
  };
}

function run(options: { now?: number; snapshot?: ThreeOfAKindSnapshot } = {}) {
  return createThreeOfAKindRun({ runId: "run-1", ownerKey: "guest:test", userId: null, snapshot: options.snapshot ?? snapshot(), now: options.now ?? 1_000 });
}

function fillBoard(state: ReturnType<typeof run>, now = 1_001) {
  const ids = ["card-9", "card-0", "card-8", "card-1", "card-2", "card-10", "card-3", "card-4", "card-11"];
  for (const [cell, variantId] of ids.entries()) {
    const transition = applyBoardAction(state, { type: "submit", cell, variantId }, now + cell);
    expect(transition.feedback.kind).toBe("accepted");
  }
}

describe("Three of a Kind authoritative game engine", () => {
  it("accepts correct placements without deduction and charges one error while preserving invalid replacement", () => {
    const state = run();
    expect(applyBoardAction(state, { type: "submit", cell: 0, variantId: "card-0" }).feedback).toMatchObject({ kind: "accepted", scoreAfter: 3000 });
    const invalid = applyBoardAction(state, { type: "submit", cell: 0, variantId: "card-7" }, 1_010);
    expect(invalid).toMatchObject({
      accepted: false,
      state: { cells: ["card-0", null, null, null, null, null, null, null, null], score: 2800, errors: 1 },
      feedback: { kind: "invalid", reason: "variant-not-eligible", nominalPenalty: 200, actualDeduction: 200 },
    });
    expect(invalid.feedback.failures).toEqual([expect.objectContaining({ attribute: "class", condition: "row" })]);
    expect(state.events[0]).toMatchObject({ type: "ERROR", previousVariantId: "card-0", remainingScore: 2800 });
  });

  it("enforces board-wide canonical names and prices a same-name pitch change once", () => {
    const state = run();
    const red = card("pitch-red", 1, 1);
    const yellow = { ...card("pitch-yellow", 1, 2), canonicalName: "Pitch card", nameKey: "pitch card" };
    const redVariant = { ...red, canonicalName: "Pitch card", nameKey: "pitch card" };
    const other = card("other", 1);
    const variants = { "pitch-red": red, "pitch-yellow": yellow, other };
    const rules = [{ scope: "CELL", version: 1, type: "category", attribute: "class", value: "Ranger" }] as const;
    const broad = snapshot({
      variants: { "pitch-red": redVariant, "pitch-yellow": yellow, other },
      domains: Array.from({ length: 9 }, () => Object.keys(variants)),
      rows: [...rules, ...rules, ...rules],
      columns: Array.from({ length: 3 }, () => ({ scope: "CELL", version: 1, type: "number", attribute: "pitch", operator: "min", value: 1 } as const)),
      lines: [],
    });
    const board = run({ snapshot: broad });
    applyBoardAction(board, { type: "submit", cell: 0, variantId: redVariant.id });
    applyBoardAction(board, { type: "submit", cell: 1, variantId: other.id });
    const duplicate = applyBoardAction(board, { type: "submit", cell: 1, variantId: yellow.id });
    expect(duplicate).toMatchObject({ accepted: false, feedback: { kind: "invalid", reason: "name-already-used" } });
    const change = applyBoardAction(board, { type: "submit", cell: 0, variantId: yellow.id });
    expect(change).toMatchObject({ accepted: true, feedback: { kind: "accepted", nominalPenalty: 100 } });
    expect(board.cells[0]).toBe("pitch-yellow");
    expect(board.corrections).toBe(1);
  });

  it("keeps a full board with a violated collective line active and wins only after every rule is met", () => {
    const state = run();
    fillBoard(state);
    expect(state.status).toBe("ACTIVE");
    expect(state.score).toBe(3000);
    expect(state.feasibility).toBe("PENDING");
    const corrected = applyBoardAction(state, { type: "submit", cell: 0, variantId: "card-5" }, 2_000);
    expect(corrected).toMatchObject({ accepted: true, feedback: { nominalPenalty: 100, actualDeduction: 100 } });
    // The final cell of the row must also be corrected to make the exact sum 3.
    expect(state.status).toBe("ACTIVE");
    applyBoardAction(state, { type: "submit", cell: 1, variantId: "card-12" }, 2_010);
    expect(state.status).toBe("WON");
    expect(state.result).toMatchObject({ outcome: "WON", score: 2800, errors: 0, corrections: 2, perfectGrid: false });
  });

  it("gives score depletion precedence over a newly completed valid grid", () => {
    const tiny = snapshot({ maximumScore: 100, correctionPenalty: 100, errorPenalty: 200 });
    const state = run({ snapshot: tiny });
    // Occupy the two cost-1 cells; the last cost-2 entry is not a victory under the exact-sum rule.
    fillBoard(state);
    expect(state.status).toBe("ACTIVE");
    const correction = applyBoardAction(state, { type: "submit", cell: 0, variantId: "card-8" }, 3_000);
    expect(correction.state.status).toBe("LOST");
    expect(correction.state.score).toBe(0);
    expect(correction.state.result?.outcome).toBe("LOST");
  });

  it("prevents stale feasibility responses from overwriting a newer revision", () => {
    const state = run();
    applyBoardAction(state, { type: "submit", cell: 0, variantId: "card-0" });
    const revision = state.revision;
    applyBoardAction(state, { type: "submit", cell: 1, variantId: "card-1" });
    expect(applyFeasibilityResult(state, revision, "UNSAT")).toBe(false);
    expect(state.feasibility).toBe("PENDING");
    expect(applyFeasibilityResult(state, state.revision, "SAT")).toBe(true);
  });

  it("keeps Easy localization with its proven revision and clears it after a board change", () => {
    const state = run({ snapshot: snapshot({ assistance: { initialCounts: true, updatedCounts: true, criticalCells: true, deadlockLocalization: true } }) });
    applyBoardAction(state, { type: "submit", cell: 0, variantId: "card-0" });
    const revision = state.revision;
    expect(applyFeasibilityResult(state, revision, "UNSAT", [0])).toBe(true);
    expect(state.deadlockCells).toEqual([0]);
    const invalid = applyBoardAction(state, { type: "submit", cell: 0, variantId: "card-7" });
    expect(invalid.accepted).toBe(false);
    expect(state.deadlockCells).toEqual([0]);
    applyBoardAction(state, { type: "submit", cell: 0, variantId: "card-9" });
    expect(state.deadlockCells).toEqual([]);
    expect(applyFeasibilityResult(state, revision, "SAT", [0])).toBe(false);
  });

  it("counts each proven deadlock episode once and records the total in the result", () => {
    const state = run();
    const prove = (cell: number, variantId: string, result: "SAT" | "UNSAT" | "UNKNOWN") => {
      applyBoardAction(state, { type: "submit", cell, variantId });
      expect(applyFeasibilityResult(state, state.revision, result)).toBe(true);
    };
    prove(0, "card-0", "UNSAT");
    prove(1, "card-1", "UNSAT");
    prove(1, "card-2", "UNKNOWN");
    prove(1, "card-3", "UNSAT");
    expect(state.provenDeadlocks).toBe(1);
    prove(0, "card-9", "SAT");
    prove(1, "card-4", "UNSAT");
    expect(state.provenDeadlocks).toBe(2);
    expect(abandonThreeOfAKindRun(state).result?.provenDeadlocks).toBe(2);
  });

  it("records abandonment as a distinct outcome and clamps oversized penalties", () => {
    const state = run({ snapshot: snapshot({ maximumScore: 100 }) });
    applyBoardAction(state, { type: "submit", cell: 0, variantId: "card-0" });
    const error = applyBoardAction(state, { type: "submit", cell: 0, variantId: "card-7" });
    expect(error).toMatchObject({ feedback: { actualDeduction: 100, scoreAfter: 0 }, state: { status: "LOST" } });
    expect(error.state.events[0]).toMatchObject({ nominalPenalty: 200, actualDeduction: 100, remainingScore: 0 });

    const abandoned = abandonThreeOfAKindRun(run());
    expect(abandoned.status).toBe("ABANDONED");
    expect(abandoned.result?.outcome).toBe("ABANDONED");
    expect(abandoned.result?.perfectGrid).toBe(false);
  });
});
