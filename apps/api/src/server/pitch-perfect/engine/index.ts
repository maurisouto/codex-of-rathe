/** Server-only Pitch Perfect runtime. No solver, authoring tool or certificate I/O is reachable here. */
import * as runtime from "./initial-tokens/engine";
import type { RuntimeAction, RuntimePuzzle, RuntimeState } from "./runtime-types";
import type { PitchPerfectAction, PitchPerfectOutcome, PitchPerfectPuzzle, PitchPerfectState } from "./types";
export type { PitchPerfectAction, PitchPerfectOutcome, PitchPerfectPuzzle, PitchPerfectState } from "./types";

export function validate(puzzle: unknown): string[] {
  return runtime.validate(puzzle as RuntimePuzzle);
}
export function load(puzzle: PitchPerfectPuzzle): PitchPerfectState {
  return runtime.load(puzzle as RuntimePuzzle);
}
export function legalActions(state: PitchPerfectState): PitchPerfectAction[] {
  return runtime.legalActions(state as RuntimeState);
}
export function step(state: PitchPerfectState, action: PitchPerfectAction): PitchPerfectState {
  return runtime.step(state as RuntimeState, action as RuntimeAction);
}
/** The caller supplies the frozen catalog optimum; runtime never computes an optimum. */
export function outcome(puzzle: PitchPerfectPuzzle, state: PitchPerfectState, maximum: number): PitchPerfectOutcome {
  return runtime.outcome(puzzle as RuntimePuzzle, state as RuntimeState, maximum);
}
