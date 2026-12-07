import type { PitchPerfectEngineAction, PitchPerfectJson, PitchPerfectRun, PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import { groupActions, type ActionGroup, type DescribedAction } from "./format";

/**
 * Direct play on the board. Every legal action belongs to one board object (a card, a weapon, the hero, a token or
 * an item), or to none (close the chain, finish, Kano's look, resolving a layer). Selecting an object or a no-card
 * action picks its decision (grouped by `describeAction`'s subject); payment variants then narrow by the cards
 * pitched so far, and the exact legal entry is sent once one remains. Nothing here knows a rule or a cost: it only
 * filters the server's `legalActions`.
 */
type Run = Pick<PitchPerfectRun, "state" | "catalog" | "runId" | "revision"> & { legalActions: PitchPerfectRunAction[] };
type Keyed = { uid?: string | null };

const list = <T,>(value: PitchPerfectJson | undefined) => (Array.isArray(value) ? value : []) as unknown as T[];

/** Board keys: `card:<uid>`, `weapon:<uid>` (empty for the single-weapon schemas), `hero`, `token:<uid>`, `item:<uid>`. */
export const cardKey = (uid: string) => `card:${uid}`;
export const weaponKey = (uid: string | null | undefined) => `weapon:${uid ?? ""}`;

/** The objects the board draws face up and can act with. */
export function boardObjects(run: Pick<Run, "state">) {
  const { state } = run;
  const keys = new Set<string>(["hero"]);
  for (const uid of [...state.hand, ...state.arsenal, ...state.banish]) if (uid && state.cards[uid]) keys.add(cardKey(uid));
  const top = state.deck[0];
  if (top && state.cards[top]) keys.add(cardKey(top));
  for (const weapon of list<Keyed>(state.weapons)) keys.add(weaponKey(weapon.uid));
  if (state.weapon && typeof state.weapon === "object") keys.add(weaponKey(null));
  for (const token of list<Keyed>(state.tokens)) if (token.uid) keys.add(`token:${token.uid}`);
  for (const item of list<Keyed>(state.arena)) if (item.uid) keys.add(`item:${item.uid}`);
  return keys;
}

/** The board object an action is taken with, by the field that names it; null when it names none. */
export function objectOf(runAction: PitchPerfectRunAction): string | null {
  const action = runAction as PitchPerfectEngineAction;
  switch (action.kind) {
    case "play": case "io-play": case "discard": case "uzuri": return action.card ? cardKey(action.card) : null;
    case "weapon": return weaponKey(action.weapon);
    case "hero": case "kano": case "kassai": case "puffin": return "hero";
    case "gold": return action.token ? `token:${action.token}` : null;
    case "item": return action.item ? `item:${action.item}` : null;
    default: return null;
  }
}

export type Decisions = { onBoard: Map<string, ActionGroup[]>; offBoard: ActionGroup[] };

/** Legal decisions by the board object they are taken with; anything whose object is not drawn stays off the board. */
export function decisions(run: Run): Decisions {
  const objects = boardObjects(run);
  const onBoard = new Map<string, ActionGroup[]>();
  const offBoard: ActionGroup[] = [];
  for (const group of groupActions(run, run.legalActions).flatMap((section) => section.groups)) {
    // Variants of one decision share their subject, and so their object.
    const key = objectOf(group.variants[0]!.action);
    if (key && objects.has(key)) onBoard.set(key, [...(onBoard.get(key) ?? []), group]);
    else offBoard.push(group);
  }
  return { onBoard, offBoard };
}

/**
 * A selection exists only on the client, for the run and revision it was made on (a restarted run starts again at
 * revision 0, so the revision alone does not identify it); nothing is sent until `send`.
 */
export type Selection = { runId: string; revision: number; object: string | null; subject: string | null; pitched: string[] };

export type Step =
  | { type: "none" }
  /** The object has several decisions (a weapon's attack and load, playing or discarding a card): pick one. */
  | { type: "subject"; groups: ActionGroup[] }
  /** Pitch one of `payable`; `stop` lists variants that are already paid exactly, if any. */
  | { type: "pay"; group: ActionGroup; payable: string[]; stop: DescribedAction[] }
  /** Payment is settled and several variants remain that differ in something else. */
  | { type: "choose"; group: ActionGroup; variants: DescribedAction[] }
  | { type: "send"; action: PitchPerfectRunAction };

const paid = (variant: DescribedAction) => (variant.action as PitchPerfectEngineAction).pitch ?? [];

/**
 * Where a selection stands. Payment variants are the engine's pitch sequences in order, each ending as soon as the
 * cost is covered (`["c2"]` and `["c1","c2"]`, never `["c2","c1"]`), so a variant survives while the cards pitched so
 * far are its first pitches, in the order clicked. A card may be pitched only while a surviving variant pitches it
 * next, which also stops pitching once the cost is covered.
 */
export function stepOf(run: Run, selection: Selection | null): Step {
  if (!selection || selection.runId !== run.runId || selection.revision !== run.revision) return { type: "none" };
  const { onBoard, offBoard } = decisions(run);
  const groups = selection.object === null ? offBoard : onBoard.get(selection.object) ?? [];
  const group = selection.subject === null ? (groups.length === 1 ? groups[0] : undefined) : groups.find((entry) => entry.subject === selection.subject);
  if (!group) return groups.length > 1 && selection.subject === null && selection.object !== null ? { type: "subject", groups } : { type: "none" };
  const { pitched } = selection;
  const survivors = group.variants.filter((variant) => pitched.every((uid, index) => paid(variant)[index] === uid));
  const exact = survivors.filter((variant) => paid(variant).length === pitched.length);
  const payable = [...new Set(survivors.filter((variant) => paid(variant).length > pitched.length).map((variant) => paid(variant)[pitched.length]!))];
  if (payable.length) return { type: "pay", group, payable, stop: exact };
  if (exact.length === 1) return { type: "send", action: exact[0]!.action };
  if (exact.length > 1) return { type: "choose", group, variants: exact };
  return { type: "none" };
}

export const select = (run: Run, object: string | null, subject: string | null = null): Selection =>
  ({ runId: run.runId, revision: run.revision, object, subject, pitched: [] });

/** The selection after pitching `uid`, if that card may pay now; otherwise unchanged. */
export function pitch(run: Run, selection: Selection, uid: string): Selection {
  const step = stepOf(run, selection);
  return step.type === "pay" && step.payable.includes(uid) ? { ...selection, pitched: [...selection.pitched, uid] } : selection;
}

/**
 * Words for the variants left once payment is settled: they share the payment, so each says what else differs, and
 * its own title when titles differ (a different card retrieved or banished). Copies of the same card read alike, so
 * labels that would still be equal also give the graveyard positions the variant names, or else its number.
 */
export function remainingLabels(view: Pick<Run, "state">, variants: DescribedAction[]) {
  const titles = new Set(variants.map((variant) => variant.title));
  const labels = variants.map((variant) => [titles.size > 1 ? variant.title : "", ...variant.details.filter((detail) => !detail.startsWith("Pitch "))]
    .filter(Boolean).join(" · ") || "No choices to make");
  return labels.map((label, index) => {
    if (labels.indexOf(label) === labels.lastIndexOf(label)) return label;
    const cards = (variants[index]!.action as PitchPerfectEngineAction).cards ?? [];
    const positions = cards.map((uid) => view.state.graveyard.indexOf(uid) + 1);
    return positions.length && positions.every((position) => position > 0) ? `${label} · graveyard cards ${positions.join(", ")}` : `${label} · option ${index + 1}`;
  });
}

export type Mark = "legal" | "pay" | "selected";

/**
 * How each board object is marked: with nothing selected, every object with a legal decision; while one is selected,
 * that object and the cards that can pay for it. Pitched cards in preview are listed in `pitched`.
 */
export function marks(run: Run, selection: Selection | null): Map<string, Mark> {
  const step = stepOf(run, selection);
  if (step.type === "none") return new Map([...decisions(run).onBoard.keys()].map((key) => [key, "legal" as const]));
  const marked = new Map<string, Mark>();
  if (selection?.object) marked.set(selection.object, "selected");
  if (step.type === "pay") for (const uid of step.payable) marked.set(cardKey(uid), "pay");
  return marked;
}
