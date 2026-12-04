import type {
  PitchPerfectEngineAction, PitchPerfectObjective, PitchPerfectPublicCard, PitchPerfectPuzzleBrief, PitchPerfectRun, PitchPerfectRunAction,
} from "@gac/shared/pitch-perfect";

/** The parts of a run the labels read: the redacted state and its card catalog. Never the engine. */
export type RunView = Pick<PitchPerfectRun, "state" | "catalog">;

export const PITCH_NAMES: Record<number, string> = { 1: "Red", 2: "Yellow", 3: "Blue" };

export function pitchName(pitch: number | null) {
  return pitch === null ? null : PITCH_NAMES[pitch] ?? `Pitch ${pitch}`;
}

/** "Zipper Hit (Blue)": the name and, when it has one, the pitch that tells same-named cards apart. */
export function cardName(card: PitchPerfectPublicCard) {
  const pitch = pitchName(card.pitch);
  return pitch ? `${card.name} (${pitch})` : card.name;
}

/** The card behind an instance ID, or null while it is face down. */
export function cardOf(view: RunView, uid: string | null | undefined): PitchPerfectPublicCard | null {
  if (!uid) return null;
  const id = view.state.cards[uid];
  return id ? view.catalog[id] ?? null : null;
}

export function instanceName(view: RunView, uid: string | null | undefined) {
  const card = cardOf(view, uid);
  return card ? cardName(card) : "a face-down card";
}

export function objectiveLabel(objective: PitchPerfectObjective) {
  if (objective.type === "MINIMUM_DAMAGE") return `Deal at least ${objective.threshold} damage`;
  if (objective.type === "MAXIMUM_VALUE") return "Maximum value: damage plus generated tokens";
  return "Maximum damage";
}

export function objectiveShort(objective: PitchPerfectObjective) {
  if (objective.type === "MINIMUM_DAMAGE") return `Reach ${objective.threshold} damage`;
  if (objective.type === "MAXIMUM_VALUE") return "Maximum value";
  return "Maximum damage";
}

export function difficultyLabel(difficulty: string) {
  return difficulty ? difficulty[0]!.toUpperCase() + difficulty.slice(1) : "Unrated";
}

/** "Puzzle 37 · Crucible or Look" from an ID such as `ii-kano-37-crucible-or-look`. */
export function puzzleTitle(puzzle: Pick<PitchPerfectPuzzleBrief, "puzzleId">) {
  const match = /(?:^|-)(\d+)-(.+)$/.exec(puzzle.puzzleId);
  if (!match) return puzzle.puzzleId;
  const words = match[2]!.split("-").map((word, index) => (index > 0 && ["or", "and", "the", "to", "a", "is", "of", "at", "then", "not", "before", "after", "beyond"].includes(word) ? word : word[0]!.toUpperCase() + word.slice(1)));
  return `Puzzle ${Number(match[1])} · ${words.join(" ")}`;
}

export function puzzleNumber(puzzle: Pick<PitchPerfectPuzzleBrief, "puzzleId">) {
  return Number(/(?:^|-)(\d+)-/.exec(puzzle.puzzleId)?.[1] ?? 0);
}

/** Card text as plain segments: `**bold**` keywords and `{r}`-style symbols become readable words. */
export type TextSegment = { text: string; strong?: boolean; symbol?: boolean };
const SYMBOLS: Record<string, [string, string]> = {
  r: ["resource", "resources"], p: ["power", "power"], d: ["defense", "defense"], h: ["life", "life"], t: ["tap", "tap"],
};

export function textSegments(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  for (const [index, part] of text.split("**").entries()) {
    if (!part) continue;
    const strong = index % 2 === 1;
    let last = 0;
    for (const match of part.matchAll(/(?:\{([rpdht])\})+/g)) {
      if (match.index > last) segments.push({ text: part.slice(last, match.index), strong });
      const count = match[0].length / 3;
      const [one, many] = SYMBOLS[match[1]!]!;
      // "+2{p}" reads "+2 power": a symbol after a number gets a space.
      const spaced = /[\d+]$/.test(part.slice(0, match.index)) ? " " : "";
      segments.push({ text: `${spaced}${count > 1 ? `${count} ${many}` : one}`, strong, symbol: true });
      last = match.index + match[0].length;
    }
    if (last < part.length) segments.push({ text: part.slice(last), strong });
  }
  return segments;
}

export const plainText = (text: string) => textSegments(text).map((segment) => segment.text).join("");

/** What kind of decision an action is. Each kind gets its own wording and section, never a generic "Play". */
export type ActionKind = "look" | "resolve" | "card" | "weapon" | "hero" | "item" | "chain" | "finish";

export const ACTION_KIND_LABELS: Record<ActionKind, string> = {
  look: "Look at a card",
  resolve: "Resolve a pending effect",
  card: "Play a card",
  weapon: "Use a weapon",
  hero: "Hero ability",
  item: "Item or token",
  chain: "Combat chain",
  finish: "End the turn",
};

/** Sections in the order a player meets the decision: pending effects first, ending the turn last. */
export const ACTION_KIND_ORDER: ActionKind[] = ["look", "resolve", "card", "weapon", "hero", "item", "chain", "finish"];

export type DescribedAction = {
  action: PitchPerfectRunAction;
  kind: ActionKind;
  /** Groups variants of the same decision, such as one card played with different payments. */
  subject: string;
  /** The decision, e.g. "Play Zero to Sixty (Red)". */
  title: string;
  /** How this variant differs: payment, modes and options. Empty when there is nothing to choose. */
  details: string[];
};

function heroName(view: RunView) {
  return view.catalog[view.state.hero]?.name.split(",")[0] ?? "Hero";
}

function weaponName(view: RunView, weapon: string | undefined) {
  const weapons = (view.state.weapons ?? []) as { uid?: string; id?: string }[];
  const single = view.state.weapon as { id?: string } | null | undefined;
  const id = weapons.find((entry) => entry.uid === weapon)?.id ?? single?.id;
  return (id && view.catalog[id]?.name) || "your weapon";
}

function payment(view: RunView, action: PitchPerfectEngineAction) {
  if (!action.pitch) return [];
  if (!action.pitch.length) return ["Pitch nothing"];
  return [`Pitch ${action.pitch.map((uid) => {
    const card = cardOf(view, uid);
    return card?.pitch ? `${cardName(card)}, +${card.pitch}` : instanceName(view, uid);
  }).join(" and ")}`];
}

function options(view: RunView, action: PitchPerfectEngineAction) {
  const details: string[] = [];
  if (action.mode) details.push(`Mode: ${action.mode.replace(/-/g, " ")}`);
  if (action.bottom) details.push(`Put ${instanceName(view, action.bottom)} on the bottom of your deck`);
  if (action.burn) details.push(`Banish ${instanceName(view, action.burn)} from your graveyard`);
  if (action.boost === true) details.push("Boost");
  if (action.boost === false && "boost" in action) details.push("No boost");
  if (action.crank === true) details.push("Crank");
  if (action.crank === false) details.push("No crank");
  if (action.banish === true) details.push("Banish the top card of your deck");
  if (action.banish === false) details.push("Do not banish");
  return details;
}

/**
 * Words for one legal action, read from the action and the redacted view only. The server decides
 * what is legal and what it does; this never infers rules or face-down identities.
 */
export function describeAction(view: RunView, runAction: PitchPerfectRunAction): DescribedAction {
  // `look` has no other fields, so reading them as optional engine fields is safe.
  const action = runAction as PitchPerfectEngineAction;
  const details = [...payment(view, action), ...options(view, action)];
  const base = { action: runAction, details };
  const hero = heroName(view);
  switch (action.kind) {
    case "look":
      return { ...base, kind: "look", subject: "look", title: `${hero}: look at the top card of your deck`, details: [] };
    case "resolve":
      return { ...base, kind: "resolve", subject: "resolve", title: "Resolve the top layer" };
    case "resolve-attack":
      return { ...base, kind: "resolve", subject: "resolve-attack", title: "Pass reactions and resolve the attack" };
    case "play":
      return { ...base, kind: "card", subject: `card:${action.card}`, title: `Play ${instanceName(view, action.card)}` };
    case "io-play":
      return { ...base, kind: "card", subject: `io:${action.card}`, title: `${hero}: play ${instanceName(view, action.card)} from the top of your deck` };
    case "discard":
      return { ...base, kind: "card", subject: `discard:${action.card}`, title: `Discard ${instanceName(view, action.card)}` };
    case "uzuri":
      return { ...base, kind: "hero", subject: `uzuri:${action.card}`, title: `${hero}: banish and reveal ${instanceName(view, action.card)}` };
    case "weapon": {
      const name = weaponName(view, action.weapon);
      const verb = action.ability === "attack" ? `Attack with ${name}` : action.ability === "load" ? `Load ${name}` : `Activate ${name}${action.ability ? `: ${action.ability.replace(/-/g, " ")}` : ""}`;
      return { ...base, kind: "weapon", subject: `weapon:${action.weapon ?? "weapon"}:${action.ability ?? ""}`, title: verb };
    }
    case "hero":
      return { ...base, kind: "hero", subject: `hero:${action.card ?? ""}`, title: action.card ? `${hero}: retrieve ${instanceName(view, action.card)}` : `Activate ${hero}` };
    case "kano":
    case "puffin":
    case "kassai":
      return {
        ...base, kind: "hero", subject: `${action.kind}`,
        title: action.cards?.length ? `Activate ${hero}: banish ${action.cards.map((uid) => instanceName(view, uid)).join(" and ")}` : `Activate ${hero}`,
      };
    case "gold":
      return { ...base, kind: "item", subject: `gold:${action.token ?? ""}`, title: "Use a Gold token" };
    case "item":
      return { ...base, kind: "item", subject: `item:${action.item}`, title: `Destroy ${instanceName(view, action.item)} to retrieve ${instanceName(view, action.card)}` };
    case "close-chain":
      return { ...base, kind: "chain", subject: "close-chain", title: "Close the combat chain" };
    case "terra-finish":
      return { ...base, kind: "finish", subject: "terra-finish", title: `${hero}: pay at the end of the turn, then finish` };
    case "finish":
      return { ...base, kind: "finish", subject: "finish", title: "Finish the turn" };
    default:
      return { ...base, kind: "card", subject: `other:${action.kind}`, title: action.kind.replace(/-/g, " ") };
  }
}

const NEGATIVES: Record<string, string> = { "No boost": "Boost", "No crank": "Crank", "Do not banish": "Banish the top card of your deck" };

export type ActionGroup = { kind: ActionKind; subject: string; title: string; variants: DescribedAction[] };
export type ActionSection = { kind: ActionKind; label: string; groups: ActionGroup[] };

/** Legal actions grouped into sections by kind, then into decisions with their variants, in server order. */
export function groupActions(view: RunView, actions: PitchPerfectRunAction[]): ActionSection[] {
  const groups = new Map<string, ActionGroup>();
  for (const action of actions) {
    const described = describeAction(view, action);
    const group = groups.get(described.subject) ?? { kind: described.kind, subject: described.subject, title: described.title, variants: [] };
    group.variants.push(described);
    groups.set(described.subject, group);
  }
  // A declined option ("No boost") says something only when another way to make the same decision takes it.
  for (const group of groups.values()) {
    const all = new Set(group.variants.flatMap((variant) => variant.details));
    for (const variant of group.variants) variant.details = variant.details.filter((detail) => !NEGATIVES[detail] || all.has(NEGATIVES[detail]));
  }
  return ACTION_KIND_ORDER
    .map((kind) => ({ kind, label: ACTION_KIND_LABELS[kind], groups: [...groups.values()].filter((group) => group.kind === kind) }))
    .filter((section) => section.groups.length > 0);
}

export function variantLabel(variant: DescribedAction) {
  return variant.details.length ? variant.details.join(" · ") : "No choices to make";
}

export function shortDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
}
