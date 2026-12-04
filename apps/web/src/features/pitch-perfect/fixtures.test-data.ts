import type { PitchPerfectPublicCard, PitchPerfectResult, PitchPerfectRun } from "@gac/shared/pitch-perfect";

const card = (id: string, name: string, fields: Partial<PitchPerfectPublicCard> = {}): PitchPerfectPublicCard => ({
  id, name, text: "", cost: null, pitch: null, power: null, classes: [], talents: [], types: [], subtypes: [], art: null, ...fields,
});

/** The opening view of `iii-io-56-permission-and-crank` as the server sends it: the top card revealed by Dash I/O, the second face down. */
export const dashIoRun: PitchPerfectRun & { status: "active" } = {
  runId: "6f8c2a50-6f43-4d0b-9c4c-3a2d8a1f0c11", revision: 0, contractVersion: 1, createdAt: "2026-12-04T00:00:00.000Z",
  puzzle: {
    puzzleId: "iii-io-56-permission-and-crank", hero: "dash-io", objective: { type: "MAXIMUM_DAMAGE", threshold: null },
    schema: "4", rulesProfile: "pt-roster-0.4", difficulty: "introductory", deckSize: 2, initialTokens: null,
  },
  state: {
    roster: true, hero: "dash-io", hand: ["c1", "c2"], arsenal: [], graveyard: [], arena: [],
    weapons: [{ uid: "w1", id: "teklo-plasma-pistol", steam: 1, used: false }], tokens: [], pitch: [], banish: [], chain: [], chainLinks: [],
    physical: 0, arcane: 0, actionPoints: 1, resources: 0, heroUsed: false, stack: [], terminal: false, history: [],
    cards: { c1: "zero-to-sixty-red", c2: "zipper-hit-blue", c3: "mini-forcefield-red" },
    deck: ["c3", null],
  },
  catalog: {
    "dash-io": card("dash-io", "Dash I/O", { text: "You may look at the top card of your deck at any time.\n\nIt costs an additional {r} to play.", classes: ["Mechanologist"], types: ["Hero"] }),
    "teklo-plasma-pistol": card("teklo-plasma-pistol", "Teklo Plasma Pistol", { text: "**Action** - {r}{r}: Attack", types: ["Weapon"] }),
    "zero-to-sixty-red": card("zero-to-sixty-red", "Zero to Sixty", { cost: 0, pitch: 1, power: 4, types: ["Action", "Attack"] }),
    "zipper-hit-blue": card("zipper-hit-blue", "Zipper Hit", { cost: 1, pitch: 3, power: 2, types: ["Action", "Attack"] }),
    "mini-forcefield-red": card("mini-forcefield-red", "Mini Forcefield", { cost: 0, pitch: 1, types: ["Action", "Item"] }),
  },
  actionCount: 0, maxActions: 100, status: "active",
  legalActions: [
    { kind: "finish" },
    { kind: "io-play", card: "c3", pitch: ["c1", "c2"] },
    { kind: "io-play", card: "c3", pitch: ["c2"] },
    { kind: "weapon", weapon: "w1", ability: "load", pitch: ["c1"] },
    { kind: "weapon", weapon: "w1", ability: "attack", pitch: [] },
    { kind: "play", card: "c1", pitch: [], boost: false, crank: false },
    { kind: "play", card: "c1", pitch: [], boost: true, crank: false },
    { kind: "play", card: "c2", pitch: ["c1"], boost: false, crank: false },
  ],
};

export const result = (fields: Partial<PitchPerfectResult> = {}): PitchPerfectResult => ({
  runId: dashIoRun.runId, puzzleId: dashIoRun.puzzle.puzzleId, puzzleKey: "k", objective: { type: "MAXIMUM_DAMAGE", threshold: null },
  completed: true, perfect: false, score: 7, damage: 7, maximum: 9, breakdown: null, actionCount: 4, completedAt: "2026-12-04T00:00:00.000Z",
  recorded: true, ...fields,
});
