import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as production from "./index";
import type {
  PitchPerfectAction,
  PitchPerfectOutcome,
  PitchPerfectPuzzle,
  PitchPerfectState,
} from "./types";

type EngineSurface = {
  validate: (input: unknown) => string[];
  load: (puzzle: PitchPerfectPuzzle) => PitchPerfectState;
  legalActions: (state: PitchPerfectState) => PitchPerfectAction[];
  step: (state: PitchPerfectState, action: PitchPerfectAction) => PitchPerfectState;
  outcome: (puzzle: PitchPerfectPuzzle, state: PitchPerfectState, maximum: number) => PitchPerfectOutcome;
};
type Certificate = {
  id: string;
  versions: PitchPerfectPuzzle["versions"];
  technical: string;
  status: string;
  maximum: number;
  inputHash: string;
  solutions: PitchPerfectAction[][];
};
type Fixture = { id: string; puzzle: PitchPerfectPuzzle; certificate: Certificate };
const oracleRoot = new URL("../../../../../../research/perfect-turn/", import.meta.url);
const oracleUrl = new URL("initial-tokens/engine.mjs", oracleRoot);
// A variable URL keeps the frozen JavaScript oracle a test-only native ESM import.
const oracle = await import(oracleUrl.href) as EngineSurface;
const readJson = <T>(relative: string): T => JSON.parse(readFileSync(new URL(relative, oracleRoot), "utf8")) as T;
const collections = [
  { certificates: "evidence/certificates.json", puzzles: "puzzles/", count: 15 },
  { certificates: "phase-2/certificates.json", puzzles: "phase-2/puzzles/", count: 28 },
  { certificates: "phase-3/certificates.json", puzzles: "phase-3/puzzles/", count: 25 },
  { certificates: "value/certificates.json", puzzles: "value/puzzles/", count: 1 },
  { certificates: "value-infect/certificates.json", puzzles: "value-infect/puzzles/", count: 1 },
  { certificates: "initial-tokens/certificates.json", puzzles: "initial-tokens/puzzles/", count: 1 },
];
const certificatesByCollection = collections.map(collection => readJson<Certificate[]>(collection.certificates));
const fixtures: Fixture[] = collections.flatMap((collection, index) => certificatesByCollection[index].map(certificate => ({
  id: certificate.id,
  certificate,
  puzzle: readJson<PitchPerfectPuzzle>(`${collection.puzzles}${certificate.id}.json`),
})));
const canonical = (value: unknown): string => JSON.stringify(value, (_key, current: unknown) => {
  if (current !== null && typeof current === "object" && !Array.isArray(current)) {
    return Object.fromEntries(Object.entries(current).sort(([left], [right]) => left.localeCompare(right)));
  }
  return current;
});
function finalScore(result: PitchPerfectOutcome): number {
  if ("score" in result) return result.score;
  if ("damage" in result) return result.damage;
  throw new Error("A finished reference trace returned a non-terminal outcome.");
}
function capture<T>(operation: () => T): { value: T } | { error: { name: string; message: string } } {
  try {
    return { value: operation() };
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    return { error: { name: error.name, message: error.message } };
  }
}

describe("Pitch Perfect production port / frozen reference equivalence", () => {
  it("loads exactly the 71 certified inputs across all six collections and schemas 1–7", () => {
    expect(certificatesByCollection.map(rows => rows.length)).toStrictEqual(collections.map(collection => collection.count));
    expect(fixtures).toHaveLength(71);
    expect(new Set(fixtures.map(fixture => fixture.id)).size).toBe(71);
    expect([...new Set(fixtures.map(fixture => fixture.puzzle.versions.schema))].sort()).toStrictEqual(["1", "2", "3", "4", "5", "6", "7"]);
    for (const { id, puzzle, certificate } of fixtures) {
      expect(puzzle.id, id).toBe(id);
      expect(puzzle.versions, id).toStrictEqual(certificate.versions);
      expect(certificate.technical, id).toBe("CERTIFIED");
      expect(certificate.status, id).toBe("VERIFIED");
      expect(certificate.solutions.length, id).toBeGreaterThan(0);
      expect(createHash("sha256").update(canonical(puzzle)).digest("hex"), `${id}: certificate/input binding`).toBe(certificate.inputHash);
    }
  });

  it.each(fixtures)("$id: every saved trace matches legal actions, raw states and certified final score", ({ id, puzzle, certificate }) => {
    const untouchedPuzzle = structuredClone(puzzle);
    expect(production.validate(puzzle), `${id}: validate`).toStrictEqual(oracle.validate(puzzle));
    expect(production.validate(puzzle), `${id}: valid frozen input`).toStrictEqual([]);
    for (const [traceIndex, trace] of certificate.solutions.entries()) {
      let actual = production.load(puzzle);
      let reference = oracle.load(puzzle);
      expect(actual, `${id}: trace ${traceIndex} initial state`).toStrictEqual(reference);
      expect(actual.terminal, `${id}: initially non-terminal`).toBe(false);
      for (const [actionIndex, action] of trace.entries()) {
        const context = `${id}: trace ${traceIndex}, action ${actionIndex} (${action.kind})`;
        const beforeActual = structuredClone(actual);
        const beforeReference = structuredClone(reference);
        const newLegal = production.legalActions(actual);
        const oldLegal = oracle.legalActions(reference);
        expect(newLegal, `${context}: complete ordered legal-action list`).toStrictEqual(oldLegal);
        expect(newLegal.some(candidate => canonical(candidate) === canonical(action)), `${context}: saved action is legal`).toBe(true);
        expect(production.outcome(puzzle, actual, certificate.maximum), `${context}: pre-action outcome shape`).toStrictEqual(oracle.outcome(puzzle, reference, certificate.maximum));
        expect(actual, `${context}: enumeration/outcome do not mutate`).toStrictEqual(beforeActual);
        expect(reference, `${context}: oracle enumeration/outcome do not mutate`).toStrictEqual(beforeReference);
        const nextActual = production.step(actual, action);
        const nextReference = oracle.step(reference, action);
        expect(actual, `${context}: step preserves its input state`).toStrictEqual(beforeActual);
        expect(reference, `${context}: oracle step preserves its input state`).toStrictEqual(beforeReference);
        expect(nextActual, `${context}: every state/history field`).toStrictEqual(nextReference);
        actual = nextActual;
        reference = nextReference;
      }
      expect(actual.terminal, `${id}: trace ${traceIndex} finishes`).toBe(true);
      expect(reference.terminal).toBe(true);
      expect(production.legalActions(actual), `${id}: no post-terminal action`).toStrictEqual([]);
      const result = production.outcome(puzzle, actual, certificate.maximum);
      expect(result, `${id}: exact final outcome shape`).toStrictEqual(oracle.outcome(puzzle, reference, certificate.maximum));
      expect(result.success, `${id}: objective met`).toBe(true);
      expect(finalScore(result), `${id}: exact certified damage/value maximum`).toBe(certificate.maximum);
    }
    expect(puzzle, `${id}: validation/load/replay preserve the input definition`).toStrictEqual(untouchedPuzzle);
  });

  it("preserves malformed-input validation and rejection without importing offline certificate validators", () => {
    for (const input of [null, undefined, {}, [], { id: 9 }, { versions: { schema: "7" } }]) {
      expect(capture(() => production.validate(input))).toStrictEqual(capture(() => oracle.validate(input)));
    }
    const schemas = [...new Map(fixtures.map(fixture => [fixture.puzzle.versions.schema, fixture])).values()];
    for (const { puzzle } of schemas) {
      for (const input of [
        { ...structuredClone(puzzle), id: 9 },
        { ...structuredClone(puzzle), hero: "constructor" },
        { ...structuredClone(puzzle), unexpected: true },
        { ...structuredClone(puzzle), objective: { type: "NOT_AN_OBJECTIVE", threshold: null } },
      ]) {
        const actual = capture(() => production.validate(input));
        expect(actual, `schema ${puzzle.versions.schema}: malformed input`).toStrictEqual(capture(() => oracle.validate(input)));
        if ("value" in actual) expect(actual.value.length).toBeGreaterThan(0);
      }
    }
  });

  it("preserves strict illegal-action rejection, including omitted versus null fields", () => {
    for (const { puzzle } of [...new Map(fixtures.map(fixture => [fixture.puzzle.versions.schema, fixture])).values()]) {
      const actual = production.load(puzzle);
      const reference = oracle.load(puzzle);
      const illegal = { kind: "not-an-action" } as unknown as PitchPerfectAction;
      const actualResult = capture(() => production.step(actual, illegal));
      expect(actualResult).toStrictEqual(capture(() => oracle.step(reference, illegal)));
      expect(actualResult).toHaveProperty("error");
      expect(actual).toStrictEqual(reference);
    }
    const legacy = fixtures.find(fixture => fixture.puzzle.versions.schema === "1")!;
    const actual = production.load(legacy.puzzle);
    const reference = oracle.load(legacy.puzzle);
    const legal = production.legalActions(actual).find(action => action.kind === "play")!;
    expect(legal).toHaveProperty("mode", null);
    const omitted = { ...legal };
    delete omitted.mode;
    expect(capture(() => production.step(actual, omitted))).toStrictEqual(capture(() => oracle.step(reference, omitted)));
    expect(capture(() => production.step(actual, omitted))).toHaveProperty("error");
  });
});
