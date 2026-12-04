import type { PitchPerfectAction, PitchPerfectPuzzle } from "../engine/types";

/** One certified puzzle as shipped to production, generated from the research collections. */
export type PitchPerfectContentEntry = {
  id: string;
  collection: string;
  /** sha256 of the canonical puzzle definition, as bound by its research certificate. */
  inputHash: string;
  /** Certified optimum (damage, or value for MAXIMUM_VALUE). Never sent to an in-progress session. */
  maximum: number;
  puzzle: PitchPerfectPuzzle;
  /** Certified reference traces. Kept for a later stage; no Stage 2 route exposes them. */
  solutions: PitchPerfectAction[][];
};
