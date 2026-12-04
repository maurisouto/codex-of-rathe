import { readFileSync } from "node:fs";
import type { PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import { describe, expect, it } from "vitest";
import { buildContentSource } from "../../../scripts/pitch-perfect/content-source";
import { getPitchPerfectPuzzle, PITCH_PERFECT_PUZZLE_KEYS } from "./content";
import { PITCH_PERFECT_PUZZLES } from "./content/puzzles";
import * as engine from "./engine/index";
import type { PitchPerfectAction } from "./engine/types";
import { canonicalAction, publicLegalActions, toPublicView } from "./presentation";
import {
  applySessionAction, PitchPerfectIllegalActionError, scoreSession, startSession, type PitchPerfectSession,
} from "./session";

const entry = (id: string) => PITCH_PERFECT_PUZZLES.find((puzzle) => puzzle.id === id)!;

/** Replays a certified trace through the session layer, looking first whenever Kano requires it. */
function replay(id: string, trace: PitchPerfectAction[], visit: (session: PitchPerfectSession) => void = () => {}) {
  const { puzzle } = entry(id);
  let session = startSession(puzzle);
  visit(session);
  for (const action of trace) {
    if (publicLegalActions(session.state, session.lookedAt)[0]?.kind === "look") {
      session = applySessionAction(puzzle, session, { kind: "look" });
      visit(session);
    }
    session = applySessionAction(puzzle, session, action);
    visit(session);
  }
  return session;
}

/** Fails if a face-down instance, or a card identity only it carries, appears anywhere in the view. */
function expectNoHiddenIdentity(id: string, session: PitchPerfectSession) {
  const { puzzle } = entry(id);
  const view = toPublicView(puzzle, session.state, session.lookedAt);
  const json = JSON.stringify(view);
  const looked = new Set(session.lookedAt);
  const hidden = session.state.deck.filter((uid) => !looked.has(uid) && !Object.hasOwn(view.state.cards, uid));
  const visibleIds = new Set([
    ...Object.values(view.state.cards), puzzle.hero,
    ...JSON.stringify([session.state.weapon, session.state.weapons, session.state.tokens, session.state.chainLinks]).match(/"[a-z0-9-]+"/g) ?? [],
  ].map((value) => value.replaceAll('"', "")));
  for (const uid of hidden) {
    expect(json, `${id}: hidden instance ${uid}`).not.toContain(`"${uid}"`);
    const cardId = session.state.cards[uid]!;
    if (!visibleIds.has(cardId)) expect(json, `${id}: hidden identity ${cardId}`).not.toContain(`"${cardId}"`);
  }
  view.state.deck.forEach((uid, index) => {
    if (uid !== null) expect(looked.has(uid) && session.state.deck[index] === uid, `${id}: deck position ${index}`).toBe(true);
  });
  expect(json).not.toMatch(/"(maximum|solutions|inputHash)"/);
}

describe("Pitch Perfect content snapshot", () => {
  it("matches the certified research collections exactly", () => {
    const file = new URL("./content/puzzles.ts", import.meta.url);
    expect(readFileSync(file, "utf8")).toBe(buildContentSource());
  });

  it("publishes 71 puzzles with distinct IDs and revision keys", () => {
    expect(PITCH_PERFECT_PUZZLES).toHaveLength(71);
    expect(new Set(PITCH_PERFECT_PUZZLES.map(({ id }) => id)).size).toBe(71);
    expect(new Set(PITCH_PERFECT_PUZZLE_KEYS).size).toBe(71);
    expect(getPitchPerfectPuzzle("constructor")).toBeUndefined();
    expect(getPitchPerfectPuzzle("ira-01-finish-last")).not.toHaveProperty("solutions");
  });
});

describe("Pitch Perfect sessions", () => {
  it.each(PITCH_PERFECT_PUZZLES.map(({ id }) => id))("%s: persisted sessions replay every certified trace to the maximum without leaking the deck", (id) => {
    const { puzzle, maximum, solutions } = entry(id);
    for (const trace of solutions) {
      let raw = engine.load(puzzle);
      let session = startSession(puzzle);
      expectNoHiddenIdentity(id, session);
      for (const action of trace) {
        if (publicLegalActions(session.state, session.lookedAt)[0]?.kind === "look") {
          session = applySessionAction(puzzle, session, { kind: "look" });
          expectNoHiddenIdentity(id, session);
        }
        // The JSON-persisted state offers exactly the legal actions of an in-memory engine run.
        expect(engine.legalActions(session.state).map(canonicalAction)).toEqual(engine.legalActions(raw).map(canonicalAction));
        session = applySessionAction(puzzle, session, action);
        raw = engine.step(raw, action);
        expectNoHiddenIdentity(id, session);
      }
      expect(session.state).toEqual(JSON.parse(JSON.stringify(raw)));
      expect(scoreSession(puzzle, session.state, maximum)).toMatchObject({ completed: true, perfect: true, score: maximum });
    }
  });

  it("shows Dash I/O only the current deck top it may inspect", () => {
    const id = "iii-io-56-permission-and-crank";
    const { puzzle } = entry(id);
    const session = startSession(puzzle);
    const [top, second] = puzzle.initial.deck;
    expect(session.lookedAt).toEqual([top]);
    const view = toPublicView(puzzle, session.state, session.lookedAt);
    expect(view.state.deck).toEqual([top, null]);
    expect(view.state.cards).toHaveProperty(top!);
    expect(view.state.cards).not.toHaveProperty(second!);
    expect(JSON.stringify(view)).not.toContain(`"${second}"`);
    expectNoHiddenIdentity(id, session);
  });

  it("requires Kano's look before the banish choice and reveals only the looked-at top", () => {
    const id = "kano-13-beyond-one-action";
    const { puzzle, solutions } = entry(id);
    let checked = 0;
    replay(id, solutions[0]!, (session) => {
      if (session.state.stack?.at(-1)?.kind !== "kano") return;
      const top = session.state.deck[0]!;
      if (!session.lookedAt.includes(top)) {
        expect(publicLegalActions(session.state, session.lookedAt)).toEqual([{ kind: "look" }]);
        expect(toPublicView(puzzle, session.state, session.lookedAt).state.deck[0]).toBeNull();
        const resolve = engine.legalActions(session.state)[0]!;
        const before = structuredClone(session);
        // Regression: only the exact offered action is accepted, never a look with extra fields.
        for (const action of [resolve, { kind: "look", crank: false }, { kind: "look", banish: true }] as PitchPerfectRunAction[]) {
          expect(() => applySessionAction(puzzle, session, action)).toThrow(PitchPerfectIllegalActionError);
        }
        expect(session).toEqual(before);
        expect(applySessionAction(puzzle, session, { kind: "look" }).lookedAt).toEqual([...session.lookedAt, top]);
        checked++;
      } else {
        // After the look, the full engine list returns: both banish choices and any instant response.
        const actions = publicLegalActions(session.state, session.lookedAt);
        expect(actions).toEqual(engine.legalActions(session.state));
        expect(actions).toEqual(expect.arrayContaining([{ kind: "resolve", banish: false }, { kind: "resolve", banish: true }]));
        expect(toPublicView(puzzle, session.state, session.lookedAt).state.deck[0]).toBe(top);
      }
    });
    expect(checked).toBeGreaterThan(0);
  });

  it("rejects illegal, stale-shaped and out-of-turn actions without changing the session", () => {
    const { puzzle } = entry("ira-01-finish-last");
    const session = startSession(puzzle);
    const before = structuredClone(session);
    const play = engine.legalActions(session.state).find((action) => action.kind === "play")!;
    const { mode: _mode, ...omitted } = play;
    for (const action of [{ kind: "not-an-action" }, { kind: "look" }, omitted, { ...play, card: "c99" }, { ...play, extra: 1 }] as PitchPerfectRunAction[]) {
      expect(() => applySessionAction(puzzle, session, action)).toThrow(PitchPerfectIllegalActionError);
    }
    expect(session).toEqual(before);
    const finished = applySessionAction(puzzle, session, { kind: "finish" });
    expect(() => applySessionAction(puzzle, finished, { kind: "finish" })).toThrow(PitchPerfectIllegalActionError);
  });

  it("scores from the engine outcome: TURN COMPLETE, threshold and value tracks", () => {
    const finishNow = (id: string) => {
      const { puzzle, maximum } = entry(id);
      return scoreSession(puzzle, applySessionAction(puzzle, startSession(puzzle), { kind: "finish" }).state, maximum);
    };
    const minimum = PITCH_PERFECT_PUZZLES.find(({ puzzle }) => puzzle.objective.type === "MINIMUM_DAMAGE")!;
    const value = PITCH_PERFECT_PUZZLES.find(({ puzzle }) => puzzle.objective.type === "MAXIMUM_VALUE")!;
    expect(finishNow("ira-01-finish-last")).toEqual({ completed: true, perfect: false, score: 0, damage: 0, breakdown: null });
    expect(finishNow(minimum.id)).toMatchObject({ completed: false, perfect: false, score: 0 });
    expect(finishNow(value.id)).toMatchObject({ completed: true, perfect: false, breakdown: expect.objectContaining({ total: 0 }) });
    const { puzzle } = entry("ira-01-finish-last");
    expect(() => scoreSession(puzzle, startSession(puzzle).state, 1)).toThrow();
  });
});
