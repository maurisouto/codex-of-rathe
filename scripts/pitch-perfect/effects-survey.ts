// Play-screen Stage F1: what the board shows of a played card, over every puzzle in the catalog. Walks the same
// sample as reachability.ts and reads only the redacted view the client receives. It checks that:
// - the combat chain strip only ever draws attacks (an attack action, or a weapon's attack);
// - a played card that is not an attack is never on the chain, and is drawn somewhere on the board once its step
//   settles (the graveyard, or the arena for a permanent such as an item);
// and it tallies where each played card lands, by type. Test tooling only.
// Usage (from apps/api): npx tsx --tsconfig tsconfig.json ../../scripts/pitch-perfect/effects-survey.ts
import type { PitchPerfectEngineAction, PitchPerfectJson } from "@gac/shared/pitch-perfect";
import { PITCH_PERFECT_PUZZLES } from "../../apps/api/src/server/pitch-perfect/content/puzzles";
import { applySessionAction, startSession, type PitchPerfectSession } from "../../apps/api/src/server/pitch-perfect/session";
import { canonicalAction, publicLegalActions, toPublicView } from "../../apps/api/src/server/pitch-perfect/presentation";

const WIDTH = Number(process.env.REACH_WIDTH ?? 200);
const DEPTH = 20;
type View = ReturnType<typeof toPublicView>;
type Keyed = { uid?: string | null; card?: string | null };
const list = (value: PitchPerfectJson | undefined) => (Array.isArray(value) ? value : []) as unknown as Keyed[];

const tally: Record<string, number> = {};
const count = (key: string) => { tally[key] = (tally[key] ?? 0) + 1; };
const failures: string[] = [];
const examples: Record<string, string> = {};

/** A card's printed types and subtypes, from the view's catalog ("Action", "Attack"; "Weapon"; "Instant"…). */
function types(view: View, uid: string | null | undefined, card?: string | null) {
  const id = card ?? (uid ? view.state.cards[uid] : undefined);
  const entry = id ? view.catalog[id] : undefined;
  return entry ? [...entry.types, ...entry.subtypes] : [];
}
/** An attack: an action with the Attack subtype, or a weapon (whose link is its attack). */
const isAttack = (kinds: string[]) => (kinds.includes("Attack") && !kinds.includes("Non-Attack")) || kinds.includes("Weapon");

/** The chain strip exactly as `Board` draws it: chainLinks when the schema has them, otherwise the chain's uids. */
function chainStrip(view: View): Keyed[] {
  const links = list(view.state.chainLinks);
  return links.length ? links : view.state.chain.map((uid) => ({ uid }));
}

/** Where the board draws `uid` (the zones `Board` renders), or "stack"/"nowhere". */
function where(view: View, uid: string) {
  const { state } = view;
  if (chainStrip(view).some((link) => link.uid === uid)) return "chain";
  for (const zone of ["graveyard", "banish", "pitch", "hand", "arsenal"] as const) if (state[zone].includes(uid)) return zone;
  if (state.deck.includes(uid)) return "deck";
  if (list(state.arena).some((item) => item.uid === uid)) return "arena";
  if (list(state.tokens).some((token) => token.uid === uid)) return "tokens";
  if (list(state.stack).some((layer) => layer.card === uid)) return "stack";
  return "nowhere";
}

let states = 0, plays = 0;
for (const entry of PITCH_PERFECT_PUZZLES) {
  const puzzle = entry.puzzle;
  const seen = new Set<string>();
  let frontier: PitchPerfectSession[] = [startSession(puzzle)];
  for (let depth = 0; depth < DEPTH && frontier.length; depth++) {
    const next: PitchPerfectSession[] = [];
    for (const session of frontier) {
      const key = JSON.stringify(session);
      if (seen.has(key) || session.state.terminal) continue;
      seen.add(key);
      states++;
      const view = toPublicView(puzzle, session.state, session.lookedAt);
      for (const link of chainStrip(view)) {
        const kinds = types(view, link.uid, link.card);
        if (!isAttack(kinds)) failures.push(`${puzzle.id} depth ${depth}: the chain draws a non-attack (${kinds.join(" ") || "unknown"})`);
      }
      for (const action of publicLegalActions(session.state, session.lookedAt)) {
        let after: PitchPerfectSession;
        try { after = applySessionAction(puzzle, session, action); } catch { continue; }
        next.push(after);
        const uid = (action as PitchPerfectEngineAction).card;
        if (!uid || !["play", "io-play", "uzuri"].includes(action.kind)) continue;
        plays++;
        const settled = toPublicView(puzzle, after.state, after.lookedAt);
        const kinds = types(settled, uid);
        const place = where(settled, uid);
        const label = `${isAttack(kinds) ? "attack" : "non-attack"} (${kinds.join(" ")}) -> ${place}`;
        count(label);
        examples[label] ??= `${puzzle.id}: ${canonicalAction(action)}`;
        if (!isAttack(kinds) && (place === "chain" || place === "nowhere" || place === "hand"))
          failures.push(`${puzzle.id} depth ${depth}: ${canonicalAction(action)}: a non-attack is ${place === "chain" ? "on the chain" : `in ${place}`}`);
      }
    }
    frontier = next.length > WIDTH ? next.filter((_, index) => index % Math.ceil(next.length / WIDTH) === 0) : next;
  }
}

console.log(JSON.stringify({ puzzles: PITCH_PERFECT_PUZZLES.length, states, plays, failures: failures.length, tally, examples }, null, 2));
if (failures.length) { console.error([...new Set(failures)].slice(0, 20).join("\n")); process.exit(1); }
