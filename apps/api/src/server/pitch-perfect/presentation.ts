import type {
  PitchPerfectJson, PitchPerfectPublicCard, PitchPerfectPublicState, PitchPerfectPuzzleBrief, PitchPerfectRunAction,
} from "@gac/shared/pitch-perfect";
import * as engine from "./engine/index";
import { CARDS } from "./engine/initial-tokens/registry";
import type { PitchPerfectAction, PitchPerfectPuzzle, PitchPerfectState } from "./engine/types";

const ZONES = ["hand", "arsenal", "graveyard", "pitch", "chain", "banish"] as const;

/**
 * Server-side port of `updatePresentation()` in research/perfect-turn/prototype.mjs. An instance
 * is known once it legitimately reached a public zone, appeared in an action or event, or was
 * looked at. `lookedAt` is the run's presentation memory: Kano looks, look events and every
 * deck top Dash I/O could inspect at priority. Returns the updated memory and the known set.
 */
export function present(puzzle: PitchPerfectPuzzle, state: PitchPerfectState, previous: readonly string[]) {
  const lookedAt = new Set(previous);
  const known = new Set<string>();
  const remember = (uid: unknown) => {
    if (typeof uid === "string" && Object.hasOwn(state.cards, uid)) known.add(uid);
  };
  const initial = puzzle.initial as Partial<Record<(typeof ZONES)[number], string[]>>;
  for (const zone of ZONES) for (const uid of [...(initial[zone] ?? []), ...(state[zone] ?? [])]) remember(uid);
  for (const item of [...(puzzle.initial.arena ?? []), ...(state.arena ?? [])]) remember(item.uid);
  for (const layer of state.stack ?? []) remember(layer.card);
  for (const { action, events } of state.history) {
    for (const uid of [action.card, action.bottom, action.burn, ...(action.pitch ?? []), ...(action.cards ?? [])]) remember(uid);
    for (const event of events) {
      remember(event.card);
      remember(event.old);
      if (event.type === "look" && typeof event.card === "string") lookedAt.add(event.card);
    }
  }
  // Dash I/O may inspect only the current top at priority, not the next top during item resolution.
  if (state.hero === "dash-io" && !state.stack?.length && state.deck[0]) lookedAt.add(state.deck[0]);
  for (const uid of lookedAt) remember(uid);
  return { lookedAt: [...lookedAt], known };
}

/** Kano resolves look-then-banish atomically; the player must look before the banish choice is offered. */
export function needsKanoLook(state: PitchPerfectState, lookedAt: readonly string[]) {
  const top = state.deck[0];
  return state.stack?.at(-1)?.kind === "kano" && top !== undefined && !lookedAt.includes(top);
}

export function publicLegalActions(state: PitchPerfectState, lookedAt: readonly string[]): PitchPerfectRunAction[] {
  return needsKanoLook(state, lookedAt) ? [{ kind: "look" }] : engine.legalActions(state);
}

export function publicCard(id: string): PitchPerfectPublicCard {
  const { name, text, cost, pitch, power, classes, talents, types, subtypes, art } = CARDS[id]!;
  return { id, name, text, cost, pitch, power, classes, talents, types, subtypes, art };
}

/**
 * Port of `publicReport()`: every reference to a face-down instance becomes `null`, the
 * instance map keeps only known instances and the deck shows only looked-at positions. The raw
 * engine state never leaves the server; this is the only state a response carries.
 */
export function toPublicView(puzzle: PitchPerfectPuzzle, state: PitchPerfectState, lookedAt: readonly string[]) {
  const { known } = present(puzzle, state, lookedAt);
  const looked = new Set(lookedAt);
  const redact = (value: unknown): PitchPerfectJson => {
    if (typeof value === "string") return Object.hasOwn(state.cards, value) && !known.has(value) ? null : value;
    if (Array.isArray(value)) return value.map(redact);
    if (value !== null && typeof value === "object") {
      return Object.fromEntries(Object.entries(value).filter(([, field]) => field !== undefined).map(([key, field]) => [key, redact(field)]));
    }
    return value as PitchPerfectJson;
  };
  const { cards, deck, ...rest } = state;
  const view = {
    ...(redact(rest) as Record<string, PitchPerfectJson>),
    cards: Object.fromEntries(Object.entries(cards).filter(([uid]) => known.has(uid))),
    deck: deck.map((uid) => (looked.has(uid) ? uid : null)),
  } as PitchPerfectPublicState;
  const catalog: Record<string, PitchPerfectPublicCard> = {};
  const collect = (value: PitchPerfectJson | undefined) => {
    if (typeof value === "string" && Object.hasOwn(CARDS, value)) catalog[value] ??= publicCard(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value !== null && typeof value === "object") Object.values(value).forEach(collect);
  };
  collect(view as PitchPerfectJson);
  return { state: view, catalog };
}

export function puzzleBrief(puzzle: PitchPerfectPuzzle): PitchPerfectPuzzleBrief {
  return {
    puzzleId: puzzle.id, hero: puzzle.hero, objective: puzzle.objective, schema: puzzle.versions.schema,
    rulesProfile: puzzle.versions.rules, difficulty: puzzle.quality.difficulty, deckSize: puzzle.initial.deck.length,
    initialTokens: puzzle.initialTokens ?? null,
  };
}

/** Exact action equality, matching the engine's legality check (sorted keys; omitted, null and false differ). */
export const canonicalAction = (action: PitchPerfectAction | PitchPerfectRunAction) =>
  JSON.stringify(action, (_key, value: unknown) => value !== null && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).sort(([left], [right]) => left.localeCompare(right)))
    : value);
