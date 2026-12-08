// Board density: before the graveyard, banished, equipment and combat chain zones show art-only thumbnails, confirm
// on the real engine which of them ever hold a card with a legal action. Walks the same sample as reachability.ts and,
// in every state, looks up where each legal action's card is, from the raw legal actions (not the client's board
// routing, which only draws some zones as selectable and so could hide an action elsewhere). Also
// records the largest each zone gets, to pick representative puzzles for the browser check. Test tooling only.
// Usage (from apps/api): npx tsx --tsconfig tsconfig.json ../../scripts/pitch-perfect/compact-zones-survey.ts
import type { PitchPerfectEngineAction, PitchPerfectJson } from "@gac/shared/pitch-perfect";
import { PITCH_PERFECT_PUZZLES } from "../../apps/api/src/server/pitch-perfect/content/puzzles";
import { applySessionAction, startSession, type PitchPerfectSession } from "../../apps/api/src/server/pitch-perfect/session";
import { publicLegalActions, toPublicView } from "../../apps/api/src/server/pitch-perfect/presentation";

const WIDTH = Number(process.env.REACH_WIDTH ?? 200);
const DEPTH = 20;
const list = (value: PitchPerfectJson | undefined) => (Array.isArray(value) ? value : []) as unknown as { uid?: string | null }[];

const actionable: Record<string, number> = {};
const examples: Record<string, string> = {};
const largest: Record<string, { size: number; puzzle: string }> = {};
let states = 0;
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
      const { state } = view;
      const chain = list(state.chainLinks).length || state.chain.length;
      const sizes = { graveyard: state.graveyard.length, banish: state.banish.length, chain, equipment: list(state.equipment).length };
      for (const [zone, size] of Object.entries(sizes)) if (size > (largest[zone]?.size ?? -1)) largest[zone] = { size, puzzle: puzzle.id };
      // The card each legal action is taken with (a play, Dash I/O's top-card play, a discard, Uzuri's swap), once per state.
      const uids = new Set(publicLegalActions(session.state, session.lookedAt).map((action) => action as PitchPerfectEngineAction)
        .filter((action) => ["play", "io-play", "discard", "uzuri"].includes(action.kind) && action.card).map((action) => action.card!));
      for (const uid of uids) {
        const zone = (["graveyard", "banish", "chain", "hand", "arsenal", "pitch", "deck"] as const).find((name) => (state[name] as (string | null)[]).includes(uid))
          ?? (list(state.chainLinks).some((link) => link.uid === uid) ? "chain" : "other");
        actionable[zone] = (actionable[zone] ?? 0) + 1;
        examples[zone] ??= `${puzzle.id} depth ${depth}: ${state.cards[uid]}`;
      }
      for (const action of publicLegalActions(session.state, session.lookedAt)) {
        try { next.push(applySessionAction(puzzle, session, action)); } catch { /* not applicable */ }
      }
    }
    frontier = next.length > WIDTH ? next.filter((_, index) => index % Math.ceil(next.length / WIDTH) === 0) : next;
  }
}
console.log(JSON.stringify({ puzzles: PITCH_PERFECT_PUZZLES.length, states, actionableCardsByZone: actionable, examples, largest }, null, 2));
