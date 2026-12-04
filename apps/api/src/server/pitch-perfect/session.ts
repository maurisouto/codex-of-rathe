import type { PitchPerfectResult, PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import * as engine from "./engine/index";
import type { PitchPerfectAction, PitchPerfectPuzzle, PitchPerfectState } from "./engine/types";
import { canonicalAction, needsKanoLook, present } from "./presentation";

/** What a run persists: the full engine state (server-only) and its presentation memory. */
export type PitchPerfectSession = { state: PitchPerfectState; lookedAt: string[] };

export class PitchPerfectIllegalActionError extends Error {
  constructor() { super("This action is not legal in the current state."); }
}

/** Persisted state is JSON; the engine state is plain JSON data, so a round trip is exact. */
const persisted = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export function startSession(puzzle: PitchPerfectPuzzle): PitchPerfectSession {
  const state = persisted(engine.load(puzzle));
  return { state, lookedAt: present(puzzle, state, []).lookedAt };
}

/**
 * Applies one player action. Engine actions must equal an entry of `legalActions` exactly;
 * `look` is accepted only while Kano's banish choice waits on an unseen top card. Throws without
 * returning a new session when the action is not legal, so callers never persist a partial change.
 */
export function applySessionAction(
  puzzle: PitchPerfectPuzzle, session: PitchPerfectSession, action: PitchPerfectRunAction,
): PitchPerfectSession {
  const { state, lookedAt } = session;
  if (state.terminal) throw new PitchPerfectIllegalActionError();
  if (needsKanoLook(state, lookedAt)) {
    // `look` is the only offered action here; it must match exactly, like any engine action.
    if (canonicalAction(action) !== canonicalAction({ kind: "look" })) throw new PitchPerfectIllegalActionError();
    return { state, lookedAt: [...lookedAt, state.deck[0]!] };
  }
  const wanted = canonicalAction(action);
  const legal = engine.legalActions(state).find((candidate) => canonicalAction(candidate) === wanted);
  if (!legal) throw new PitchPerfectIllegalActionError();
  const next = persisted(engine.step(state, legal as PitchPerfectAction));
  return { state: next, lookedAt: present(puzzle, next, lookedAt).lookedAt };
}

export type PitchPerfectScore = Pick<PitchPerfectResult, "completed" | "perfect" | "score" | "damage" | "breakdown">;

/** Final result from the engine's `outcome` and the maximum pinned when the run started. */
export function scoreSession(puzzle: PitchPerfectPuzzle, state: PitchPerfectState, maximum: number): PitchPerfectScore {
  if (!state.terminal) throw new Error("Only a finished run has a result.");
  const outcome = engine.outcome(puzzle, state, maximum);
  if ("score" in outcome) {
    return { completed: true, perfect: outcome.score === maximum, score: outcome.score, damage: outcome.breakdown.damage, breakdown: outcome.breakdown };
  }
  if (!outcome.complete) throw new Error("A finished run returned an incomplete outcome.");
  // MINIMUM_DAMAGE completes only at its threshold; every other Finish is TURN COMPLETE.
  const completed = puzzle.objective.type === "MINIMUM_DAMAGE" ? outcome.success : true;
  return { completed, perfect: completed && outcome.damage === maximum, score: outcome.damage, damage: outcome.damage, breakdown: null };
}
