import type { PitchPerfectEngineAction, PitchPerfectJson, PitchPerfectRun, PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import { groupActions, instanceName, type ActionGroup, type DescribedAction } from "./format";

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
export type Selection = {
  runId: string; revision: number; object: string | null; subject: string | null; pitched: string[];
  /** Answers to the choices dialog's questions so far, in order: the field asked and the value chosen (see valueKey). */
  answers?: { field: string; value: string }[];
};

export type Step =
  | { type: "none" }
  /** The object has several decisions (a weapon's attack and load, playing or discarding a card): pick one. */
  | { type: "subject"; groups: ActionGroup[] }
  /** Pitch one of `payable`; `stop` lists variants that are already paid exactly, if any. */
  | { type: "pay"; group: ActionGroup; payable: string[]; stop: DescribedAction[] }
  /** Payment is settled and several variants remain that differ in something else: ask about one field. */
  | { type: "choose"; group: ActionGroup; variants: DescribedAction[]; question: Question }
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
  const left = (selection.answers ?? []).reduce((variants, { field, value }) => variants.filter((variant) => valueKey(variant, field) === value), exact);
  if (left.length === 1) return { type: "send", action: left[0]!.action };
  if (left.length > 1) return { type: "choose", group, variants: left, question: question(run, left) };
  return { type: "none" };
}

/** The selection after choosing `value` for the current question's field. */
export function answer(run: Run, selection: Selection, value: string): Selection {
  const step = stepOf(run, selection);
  if (step.type !== "choose" || !step.question.options.some((option) => option.value === value)) return selection;
  return { ...selection, answers: [...(selection.answers ?? []), { field: step.question.field, value }] };
}

/** One step back in the choices dialog: the last answer is withdrawn. */
export const unanswer = (selection: Selection): Selection => ({ ...selection, answers: (selection.answers ?? []).slice(0, -1) });

export const select = (run: Run, object: string | null, subject: string | null = null): Selection =>
  ({ runId: run.runId, revision: run.revision, object, subject, pitched: [] });

/** The selection after pitching `uid`, if that card may pay now; otherwise unchanged. */
export function pitch(run: Run, selection: Selection, uid: string): Selection {
  const step = stepOf(run, selection);
  return step.type === "pay" && step.payable.includes(uid) ? { ...selection, pitched: [...selection.pitched, uid] } : selection;
}

/**
 * The choices dialog. Variants left after payment differ in one or more fields of the action the server sent; the
 * dialog asks about one field at a time, with one option per distinct value, worded from the field and its value
 * (never from a card's own text). Fields are asked in a fixed order; any field the engine adds later is still asked.
 */
export type Question = { field: string; prompt: string; options: { value: string; label: string; actions: PitchPerfectRunAction[] }[] };

const FIELD_ORDER = ["mode", "boost", "crank", "banish", "bottom", "burn", "card", "cards"];
const ABSENT = "absent";

/** A field's value as a comparable key; an omitted field differs from false or null, as on the wire. */
export function valueKey(variant: DescribedAction, field: string) {
  const action = variant.action as Record<string, unknown>;
  return field in action ? JSON.stringify(action[field]) : ABSENT;
}

const PROMPTS: Record<string, string> = {
  mode: "Choose a mode.",
  boost: "Boost it?",
  crank: "Crank it?",
  banish: "Banish the top card of your deck?",
  bottom: "Which card goes on the bottom of your deck?",
  burn: "Banish a card from your graveyard?",
  card: "Which card?",
  cards: "Which cards?",
};

const YES_NO: Record<string, [string, string]> = {
  boost: ["Boost", "Do not boost"], crank: ["Crank", "Do not crank"], banish: ["Banish it", "Do not banish"],
};

/** Where a card is, for telling identical copies apart: "graveyard card 2". */
function place(run: Pick<Run, "state">, uid: string) {
  for (const zone of ["hand", "arsenal", "graveyard", "banish", "pitch"] as const) {
    const index = run.state[zone].indexOf(uid);
    if (index >= 0) return `${zone === "banish" ? "banished" : zone} card ${index + 1}`;
  }
  const deck = run.state.deck.indexOf(uid);
  return deck >= 0 ? `deck position ${deck + 1}` : null;
}

function optionLabel(run: Pick<Run, "state" | "catalog">, field: string, raw: string) {
  if (raw === ABSENT) return "Not offered";
  const value = JSON.parse(raw) as unknown;
  if (YES_NO[field] && typeof value === "boolean") return YES_NO[field][value ? 0 : 1];
  if (value === null) return "None";
  if (field === "mode" && typeof value === "string") return value[0]!.toUpperCase() + value.slice(1).replace(/-/g, " ");
  if (typeof value === "string") return instanceName(run, value);
  if (Array.isArray(value)) return value.map((uid) => instanceName(run, String(uid))).join(" and ");
  return String(value);
}

/** The next question for the variants left: the first field, in FIELD_ORDER then by name, whose values differ. */
export function question(run: Pick<Run, "state" | "catalog">, variants: DescribedAction[]): Question {
  const fields = [...new Set(variants.flatMap((variant) => Object.keys(variant.action)))]
    .filter((field) => field !== "kind" && field !== "pitch")
    .sort((a, b) => ((FIELD_ORDER.indexOf(a) + 1 || 99) - (FIELD_ORDER.indexOf(b) + 1 || 99)) || a.localeCompare(b));
  const field = fields.find((name) => new Set(variants.map((variant) => valueKey(variant, name))).size > 1) ?? "kind";
  const values = [...new Set(variants.map((variant) => valueKey(variant, field)))];
  const labels = values.map((value) => optionLabel(run, field, value));
  const options = values.map((value, index) => {
    let label = labels[index]!;
    // Copies of one card read alike: say where each is.
    if (labels.indexOf(label) !== labels.lastIndexOf(label) && value !== ABSENT) {
      const parsed = JSON.parse(value) as unknown;
      const uids = (Array.isArray(parsed) ? parsed : [parsed]).filter((uid): uid is string => typeof uid === "string");
      const places = uids.map((uid) => place(run, uid));
      label += places.every(Boolean) ? ` (${places.join(", ")})` : ` (option ${index + 1})`;
    }
    return { value, label, actions: variants.filter((variant) => valueKey(variant, field) === value).map((variant) => variant.action) };
  });
  return { field, prompt: PROMPTS[field] ?? `Choose ${field}.`, options };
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
