import { createHash } from "node:crypto";
import { PITCH_PERFECT_PUZZLES } from "./puzzles";
import type { PitchPerfectContentEntry } from "./types";

/** A published puzzle without its reference traces. */
export type PitchPerfectCatalogPuzzle = Omit<PitchPerfectContentEntry, "solutions"> & { puzzleKey: string };

/**
 * Identifies one certified revision of a puzzle. Results, stats and bests are keyed by it, so
 * recertifying a puzzle (new definition or maximum) starts a new key without touching others.
 */
export const puzzleKey = (entry: Pick<PitchPerfectContentEntry, "id" | "inputHash" | "maximum">) =>
  `${entry.id}:${entry.inputHash.slice(0, 16)}:${entry.maximum}`;

const catalog = new Map<string, PitchPerfectCatalogPuzzle>(
  PITCH_PERFECT_PUZZLES.map(({ solutions: _solutions, ...entry }) => [entry.id, { ...entry, puzzleKey: puzzleKey(entry) }]),
);

/** The active catalog in content order. */
export function getPitchPerfectPuzzles(): PitchPerfectCatalogPuzzle[] {
  return [...catalog.values()];
}

export function getPitchPerfectPuzzle(id: string): PitchPerfectCatalogPuzzle | undefined {
  return catalog.get(id);
}

/** Puzzle keys of the active catalog; the leaderboard counts only these. */
export const PITCH_PERFECT_PUZZLE_KEYS = [...catalog.values()].map((entry) => entry.puzzleKey);
export const PITCH_PERFECT_CONTENT_VERSION = createHash("sha256").update(PITCH_PERFECT_PUZZLE_KEYS.join("\n")).digest("hex").slice(0, 16);
