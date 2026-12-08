// Play-screen Stage B: every legal action stays reachable through direct play. Walks the states of every puzzle in
// the catalog with the real engine (breadth first, a capped sample per depth) and, for each state's redacted view
// and each entry of its legalActions, replays the client's own steps (apps/web .../select.ts): select the object or
// the Turn actions entry, pick the decision, pitch its cards in order, answer the choices dialog. Stage D: in every
// state, Turn actions holds exactly the decisions with no drawn board object, so nothing appears in both places.
// Test tooling only.
// Usage (from apps/api): npx tsx --tsconfig tsconfig.json ../../scripts/pitch-perfect/reachability.ts
import type { PitchPerfectEngineAction, PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import { PITCH_PERFECT_PUZZLES } from "../../apps/api/src/server/pitch-perfect/content/puzzles";
import { applySessionAction, startSession, type PitchPerfectSession } from "../../apps/api/src/server/pitch-perfect/session";
import { canonicalAction, publicLegalActions, toPublicView } from "../../apps/api/src/server/pitch-perfect/presentation";
import { answer, decisions, objectOf, pitch, select, stepOf, type Selection, type Step } from "../../apps/web/src/features/pitch-perfect/select";

const WIDTH = Number(process.env.REACH_WIDTH ?? 200);
const DEPTH = 20;
/** Kinds that name a card, weapon, token or item: they must be taken on the board, never from Turn actions. */
const ON_BOARD = new Set(["play", "io-play", "discard", "uzuri", "weapon", "hero", "kano", "kassai", "puffin", "gold", "item"]);

const tally: Record<string, number> = {};
const count = (key: string) => { tally[key] = (tally[key] ?? 0) + 1; };
const failures: string[] = [];

type Run = Parameters<typeof decisions>[0];

function reach(run: Run, action: PitchPerfectRunAction): string | null {
  const { onBoard, offBoard } = decisions(run);
  const object = objectOf(action);
  const board = object !== null && onBoard.has(object);
  const groups = board ? onBoard.get(object)! : offBoard;
  const group = groups.find((entry) => entry.variants.some((variant) => variant.action === action));
  if (!group) return "no decision holds it";
  if (ON_BOARD.has(action.kind) && !board) return "a card's action is missing from the board (it would be in Turn actions)";
  let selection: Selection = select(run, board ? object : null, board ? null : group.subject);
  let step: Step = stepOf(run, selection);
  if (step.type === "subject") { count("step: pick a move on the object"); step = stepOf(run, selection = { ...selection, subject: group.subject }); }
  for (const uid of (action as PitchPerfectEngineAction).pitch ?? []) {
    if (step.type !== "pay" || !step.payable.includes(uid)) return `cannot pitch ${uid}`;
    if (step.stop.length) count("pay: variants already paid while more can pay");
    step = stepOf(run, selection = pitch(run, selection, uid));
  }
  let asked = 0;
  while (step.type === "choose") {
    const { question } = step;
    const labels = question.options.map((option) => option.label);
    if (question.options.length < 2) return `a question with ${question.options.length} option`;
    if (new Set(labels).size < labels.length) return `two options read alike: ${JSON.stringify(labels)}`;
    count(`question: ${action.kind} ${question.field}`);
    const option = question.options.find((entry) => entry.actions.includes(action));
    if (!option) return `no option of "${question.prompt}" keeps it`;
    step = stepOf(run, selection = answer(run, selection, option.value));
    asked++;
  }
  if (asked) count(`dialog: ${asked} question${asked > 1 ? "s" : ""}`);
  if (step.type === "send") { count(`sent: ${board ? "board" : "Turn actions"}`); return canonicalAction(step.action) === canonicalAction(action) ? null : "sent another action"; }
  return `ended in ${step.type}`;
}

/** Turn actions and the board split the decisions: an entry in the menu has no drawn board object, and back. */
function split(run: Run): string | null {
  const { onBoard, offBoard } = decisions(run);
  const drawn = new Set(onBoard.keys());
  for (const group of offBoard) {
    const objects = group.variants.map((variant) => objectOf(variant.action)).filter((key) => key !== null && drawn.has(key));
    if (objects.length) return `Turn actions entry "${group.title}" duplicates board object ${objects[0]}`;
  }
  const menuSubjects = new Set(offBoard.map((group) => group.subject));
  for (const groups of onBoard.values()) for (const group of groups) if (menuSubjects.has(group.subject)) return `"${group.title}" is both on the board and in Turn actions`;
  return null;
}

let states = 0, actions = 0;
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
      const legalActions = publicLegalActions(session.state, session.lookedAt);
      const run = { ...view, runId: puzzle.id, revision: depth, legalActions };
      const problem = split(run);
      if (problem) failures.push(`${puzzle.id} depth ${depth}: ${problem}`);
      for (const action of legalActions) {
        actions++;
        const problem = reach(run, action);
        if (problem && failures.length < 20) failures.push(`${puzzle.id} depth ${depth}: ${canonicalAction(action)}: ${problem}`);
        else if (problem) failures.push("…");
        if (!ON_BOARD.has(action.kind)) count(`Turn actions kind: ${action.kind}`);
        try { next.push(applySessionAction(puzzle, session, action)); } catch { /* look-only states */ }
      }
    }
    // Deterministic sample: every puzzle is walked the same way on every run.
    frontier = next.length > WIDTH ? next.filter((_, index) => index % Math.ceil(next.length / WIDTH) === 0) : next;
  }
}

console.log(JSON.stringify({ puzzles: PITCH_PERFECT_PUZZLES.length, states, actions, failures: failures.length, tally }, null, 2));
if (failures.length) { console.error(failures.slice(0, 21).join("\n")); process.exit(1); }
