import type { ReactNode, Ref } from "react";
import type { PitchPerfectJson, PitchPerfectRun, PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import {
  cardName, cardOf, describeAction, instanceName, objectiveLabel, variantLabel, type DescribedAction,
} from "./format";
import { BoardCard, CardBack, EmptySlot, PreviewProvider, type Interaction } from "./parts";
import { ChoicesDialog } from "./choices";
import { answer, cardKey, decisions, marks, pitch, select, stepOf, unanswer, weaponKey, type Selection, type Step } from "./select";
import styles from "./pitch-perfect.module.css";

type Weapon = { uid?: string; id: string; steam?: number; used?: boolean };
type Token = { uid: string; card: string; steam?: number; controller?: string };
type Item = { uid: string | null; steam?: number };
type Layer = { kind: string; card?: string | null };
type Link = { uid: string | null; card?: string };

const list = <T,>(value: PitchPerfectJson | undefined) => (Array.isArray(value) ? value : []) as unknown as T[];
const number = (value: PitchPerfectJson | undefined) => (typeof value === "number" ? value : null);
const titleCase = (value: string) => value.split("-").map((word) => word[0]!.toUpperCase() + word.slice(1)).join(" ");

/**
 * The information area (BRIEF §8), outside the playmat: the objective and the progress toward it, the turn counters
 * and the log of actions taken. Progress is only what the redacted view already shows: damage dealt so far (physical
 * plus arcane, as the result counts it), against the public threshold for MINIMUM_DAMAGE. The certified maximum stays
 * hidden until the run ends (Stage 2), so no "X of the best" figure is shown; a value total is weighted by the
 * engine, so the value objective shows its parts (damage, tokens generated) and is totalled in the result.
 */
export function RunInfo({ run }: { run: PitchPerfectRun }) {
  return <section className={styles.info} aria-labelledby="pitch-perfect-info">
    <h2 id="pitch-perfect-info" className={styles.srOnly}>Turn information</h2>
    <ObjectiveProgress run={run} />
    <RunStats run={run} />
    <ActionLog run={run} />
  </section>;
}

/**
 * Once the run is over (Stage G) the same figure is the final one, and the note defers to the result beside the board:
 * whether a threshold was met is the server's `completed`, never re-derived from the damage shown here.
 */
function ObjectiveProgress({ run }: { run: PitchPerfectRun }) {
  const { objective } = run.puzzle;
  const damage = run.state.physical + (number(run.state.arcane) ?? 0);
  const threshold = objective.type === "MINIMUM_DAMAGE" ? objective.threshold : null;
  const result = run.status === "complete" ? run.result : null;
  const label = result ? "Final damage" : "Damage so far";
  const note = result
    ? threshold !== null ? result.completed ? "Threshold reached." : "Below the threshold: see the result."
      : objective.type === "MAXIMUM_VALUE" ? "Final. The value is totalled in the result." : "Final. The result compares it with the certified maximum."
    : threshold !== null
    ? damage >= threshold ? "Threshold reached." : `${threshold - damage} more to reach it.`
    : objective.type === "MAXIMUM_VALUE" ? "Value is this damage plus each token generated at its weight, totalled when you finish."
    : "The best possible total is shown when you finish.";
  return <div className={styles.objective} data-objective={objective.type}>
    <p className={styles.eyebrow}>Objective</p>
    <p className={styles.objectiveText}>{objectiveLabel(objective)}</p>
    <p className={styles.progress} aria-label={`${label}: ${damage}${threshold !== null ? ` of ${threshold}` : ""}`}>
      <span>{label}</span><strong>{damage}{threshold !== null && <small> of {threshold}</small>}</strong>
    </p>
    <p className={styles.muted}>{note}</p>
  </div>;
}

/** Numbers the player tracks every step. Each has a written label, never colour alone. */
function RunStats({ run }: { run: PitchPerfectRun }) {
  const { state } = run;
  const looks = Math.max(0, run.actionCount - state.history.length);
  const arcane = number(state.arcane);
  const value = state.valueProfile === true;
  const generated = Object.entries((state.valueGenerated ?? {}) as Record<string, number>);
  return <ul className={styles.stats} aria-label="Turn status">
    <li className={styles.stat} data-stat="resources"><span>Resources</span><strong>{state.resources}</strong></li>
    <li className={styles.stat}><span>Action points</span><strong>{state.actionPoints}</strong></li>
    <li className={styles.stat}><span>Physical damage</span><strong>{state.physical}</strong></li>
    {arcane !== null && <li className={styles.stat}><span>Arcane damage</span><strong>{arcane}</strong></li>}
    {value && <li className={styles.stat}><span>Tokens generated</span><strong>{generated.reduce((sum, [, count]) => sum + count, 0)}</strong>
      <small>{generated.map(([type, count]) => `${titleCase(type)} ×${count}`).join(", ") || "None yet"}</small></li>}
    <li className={styles.stat}><span>Deck</span><strong>{state.deck.length}</strong><small>{state.deck.length === 1 ? "card" : "cards"}</small></li>
    <li className={styles.stat}><span>Actions taken</span><strong>{run.actionCount}</strong><small>of {run.maxActions} allowed</small>
      {/* The server counts every accepted request, Kano's looks included; the log and the result count moves only. */}
      {looks > 0 && <small data-note="looks">{looks === 1 ? "1 is a look" : `${looks} are looks`} at your deck, not in the log</small>}</li>
  </ul>;
}

/** Direct play on the board: the current selection and how to change it. Absent once the run is over. */
export type BoardPlay = { selection: Selection | null; onSelect: (next: Selection | null) => void };
type Interact = (uid: string) => Interaction | undefined;

/**
 * A stack of face-up cards (graveyard, banished, pitched): every card stays reachable, newest on top. A compact pile
 * (graveyard, banished) lays its cards out as art-only thumbnails, so it takes a fraction of a card's height.
 */
function Pile({ run, uids, label, area, interact, compact = false, children }: {
  run: PitchPerfectRun; uids: (string | null)[]; label: string; area: string; interact?: Interact; compact?: boolean; children?: ReactNode;
}) {
  return <section className={styles.zoneSlot} data-zone={area} style={{ gridArea: area }} aria-label={`${label}: ${uids.length} ${uids.length === 1 ? "card" : "cards"}`}>
    {children}
    {uids.length === 0 ? <EmptySlot label={label} compact={compact} /> : <>
      <p className={styles.zoneLabel} aria-hidden="true">{label} · {uids.length}</p>
      <ol className={compact ? styles.thumbs : styles.pile}>{uids.map((uid, index) => {
        const card = cardOf(run, uid);
        return <li key={uid ?? `hidden-${index}`}>{card ? <BoardCard card={card} label={label} interaction={uid ? interact?.(uid) : undefined} compact={compact} /> : <CardBack position={index + 1} />}</li>;
      })}</ol>
    </>}
  </section>;
}

/**
 * Resources over the pitch zone. Outside payment it is the server's figure (what earlier payments left); while cards
 * are pitched in preview it adds their printed pitch to it, and says that the cost is not paid yet. The amount left
 * after the cost comes back from the server once the action is sent; the client never computes a cost.
 */
function ResourceCounter({ run, pitched }: { run: PitchPerfectRun; pitched: string[] }) {
  const pool = run.state.resources + pitched.reduce((sum, uid) => sum + (cardOf(run, uid)?.pitch ?? 0), 0);
  const label = pitched.length ? `${pool} resources in the pool, cost not paid yet` : `${pool} resources left`;
  return <p className={styles.resourceCounter} data-preview={pitched.length > 0} aria-label={label} role="status">
    <span aria-hidden="true">{pitched.length ? "Pool" : "Resources"}</span><strong aria-hidden="true">{pool}</strong>
  </p>;
}

/**
 * A single playmat position that holds at most one card (hero, a weapon slot), or its printed label when empty. A
 * compact position is a short strip while empty, so its row is not held at a card's height by an empty slot.
 */
function Slot({ area, label, compact = false, children }: { area: string; label: string; compact?: boolean; children?: ReactNode }) {
  return <section className={styles.zoneSlot} data-zone={area} style={{ gridArea: area }} aria-label={children ? label : `${label}: empty`}>
    {children ?? <EmptySlot label={label} compact={compact} />}
  </section>;
}

/**
 * Deck: a face-down pile, top first. A null position is face down: the server sent no identity, and none is guessed.
 * A revealed top card (Dash I/O's top, or Kano's look) is mounted on the pile, peeking out as if about to be drawn;
 * any other revealed position is listed under the pile. Screen readers get every position in order.
 */
export function Deck({ run, interact }: { run: PitchPerfectRun; interact?: Interact }) {
  const { deck } = run.state;
  const hidden = deck.filter((uid) => uid === null).length;
  const top = cardOf(run, deck[0]);
  const deeper = deck.slice(1).map((uid, index) => ({ card: cardOf(run, uid), position: index + 2 })).filter((entry) => entry.card);
  return <section className={styles.zoneSlot} data-zone="deck" style={{ gridArea: "deck" }} aria-labelledby="pitch-perfect-deck">
    <p id="pitch-perfect-deck" className={styles.zoneLabel}>Deck · {deck.length}</p>
    <p className={styles.srOnly}>Top card first. {hidden === deck.length ? "Every card is face down until you draw it." : `${deck.length - hidden} revealed, ${hidden} face down.`}</p>
    <ol className={styles.srOnly} aria-label="Deck, top first">{deck.map((uid, index) => {
      const card = cardOf(run, uid);
      return <li key={uid ?? `face-down-${index}`} aria-label={card ? `Position ${index + 1}: ${cardName(card)}, revealed` : `Position ${index + 1}: face down`} />;
    })}</ol>
    {deck.length === 0 ? <EmptySlot label="Deck" /> : <div className={styles.deckPile} data-depth={Math.min(deck.length, 4)}>
      {/* The topmost face-down positions, drawn bottom-up so the top one is painted last. */}
      {deck.map((uid, index) => (uid === null ? <CardBack key={`back-${index}`} position={index + 1} /> : null)).filter(Boolean).slice(0, 4).reverse()}
      {deck.every((uid) => uid !== null) && <div className={styles.pileBase} aria-hidden="true" />}
      {top && <div className={styles.deckTop} data-revealed-top="true"><BoardCard card={top} label="Top of the deck, revealed" note="Top of the deck · revealed" interaction={interact?.(deck[0]!)} /></div>}
    </div>}
    {deeper.length > 0 && <ul className={styles.deckKnown}>{deeper.map(({ card, position }) =>
      <li key={position}><BoardCard card={card!} label={`Deck position ${position}, revealed`} note={`Deck position ${position} · revealed`} /></li>)}</ul>}
  </section>;
}

/**
 * The playmat: combat chain across the top; equipment on the left (Pitch Perfect has no equipment, so its four
 * positions stay empty); arena items and tokens between the equipment and the left weapon; hero between the weapon
 * slots with the arsenal below; pitch, then graveyard / deck / banished on the right; the hand fanned at the bottom.
 * Layers waiting to resolve (a Kano spell, a Dash I/O item, a hero ability) are drawn above the hero while they wait,
 * apart from the chain, which only ever holds attacks; once resolved the card is in the graveyard or the arena.
 * The graveyard, banished, chain and equipment show art-only thumbnails (the full card opens on hover or focus), and
 * empty equipment and arsenal positions are short strips, so those rows stay well under a card's height; the hand and
 * the zones played from directly keep the full card.
 */
export function Board({ run, play }: { run: PitchPerfectRun; play?: BoardPlay }) {
  const { state, catalog } = run;
  const active = run.status === "active" && play ? { ...run, play } : null;
  const marked = active ? marks(active, active.play.selection) : new Map();
  const step = active ? stepOf(active, active.play.selection) : null;
  const pitched = step && step.type !== "none" ? active!.play.selection!.pitched : [];
  const object = (key: string): Interaction => {
    const mark = marked.get(key);
    if (!active || !mark || mark === "selected") return { object: key, mark };
    const { selection, onSelect } = active.play;
    const uid = key.slice("card:".length);
    return { object: key, mark, onActivate: () => onSelect(mark === "pay" ? pitch(active, selection!, uid) : select(active, key)) };
  };
  const interact = (uid: string) => object(cardKey(uid));
  const hero = catalog[state.hero];
  const weapons = [...list<Weapon>(state.weapons), ...(state.weapon && typeof state.weapon === "object" ? [state.weapon as unknown as Weapon] : [])];
  const items = list<Item>(state.arena);
  const tokens = list<Token>(state.tokens);
  // A chain link names its card (a weapon's instance is not in state.cards); schemas without chainLinks list uids.
  const links = list<Link>(state.chainLinks);
  const chain: Link[] = links.length ? links : state.chain.map((uid) => ({ uid }));
  const stack = list<Layer>(state.stack);
  const weapon = (slot: number) => {
    const entry = weapons[slot];
    const card = entry ? catalog[entry.id] : null;
    if (!entry || !card) return undefined;
    return <BoardCard card={card} label="Weapon" note={[entry.used ? "Used this turn" : "Ready", entry.steam ? `Steam counters: ${entry.steam}` : ""].filter(Boolean).join(" · ")}
      interaction={object(weaponKey(slot < list<Weapon>(state.weapons).length ? entry.uid : null))} />;
  };
  const arena = [
    ...items.map((item, index) => ({ key: item.uid ?? `item-${index}`, object: item.uid ? `item:${item.uid}` : null, card: cardOf(run, item.uid), note: `Item · Steam counters: ${item.steam ?? 0}` })),
    ...tokens.map((token) => ({ key: token.uid, object: `token:${token.uid}`, card: catalog[token.card] ?? null, note: ["Token", token.steam ? `Steam counters: ${token.steam}` : "", token.controller === "opponent" ? "Opponent controls it" : ""].filter(Boolean).join(" · ") })),
  ];
  return <PreviewProvider>
    {run.status === "complete" && <p className={styles.boardCaption} aria-hidden="true">The board as the turn ended</p>}
    <div className={styles.playmat} role="region" aria-label={run.status === "complete" ? "Board, as the turn ended" : "Board"}>
      <section className={styles.chainStrip} data-zone="chain" style={{ gridArea: "chain" }} aria-label={`Combat chain: ${chain.length} ${chain.length === 1 ? "link" : "links"}`}>
        <p className={styles.zoneLabel} aria-hidden="true">Combat chain</p>
        {chain.length === 0 ? <p className={styles.chainEmpty}>No attacks on the chain.</p> :
          <ol className={styles.chainLinks}>{chain.map((link, index) => {
            const card = (link.card ? catalog[link.card] : undefined) ?? cardOf(run, link.uid);
            return <li key={link.uid ?? `link-${index}`}>{card ? <BoardCard card={card} label={`Chain link ${index + 1}`} note={`Chain link ${index + 1}`} compact /> : <CardBack position={index + 1} />}</li>;
          })}</ol>}
      </section>
      {stack.length > 0 && <section className={styles.zoneSlot} data-zone="stack" style={{ gridArea: "stack" }} aria-label={`Waiting to resolve: ${stack.length} ${stack.length === 1 ? "layer" : "layers"}`}>
        <p className={styles.zoneLabel} aria-hidden="true">Waiting to resolve · {stack.length}</p>
        <ol className={styles.stackLayers}>{stack.map((layer, index) => {
          const card = layer.card ? cardOf(run, layer.card) : null;
          return <li key={layer.card ?? `${layer.kind}-${index}`}>{card ? <BoardCard card={card} label="Waiting to resolve" note="Waiting to resolve" />
            : <p className={styles.stackAbility}>{titleCase(layer.kind)}<small>Waiting to resolve</small></p>}</li>;
        })}</ol>
      </section>}
      {(["head", "chest", "arms", "legs"] as const).map((slot) => <Slot key={slot} area={slot} label={titleCase(slot)} compact />)}
      <section className={styles.zoneSlot} data-zone="arena" style={{ gridArea: "arena" }} aria-label={`Items and tokens: ${arena.length}`}>
        {arena.length === 0 ? <EmptySlot label="Items and tokens" /> : <>
          <p className={styles.zoneLabel} aria-hidden="true">Items and tokens · {arena.length}</p>
          <ul className={styles.arenaCards}>{arena.map((entry) => <li key={entry.key}>{entry.card ? <BoardCard card={entry.card} note={entry.note} interaction={entry.object ? object(entry.object) : undefined} /> : null}</li>)}</ul>
        </>}
      </section>
      <Slot area="weaponLeft" label="Weapon">{weapon(0)}</Slot>
      <Slot area="hero" label="Hero">{hero ? <BoardCard card={hero} label="Hero" note={state.heroUsed === true ? "Ability used this turn" : undefined} interaction={object("hero")} /> : undefined}</Slot>
      <Slot area="weaponRight" label="Weapon">{weapon(1)}</Slot>
      <Slot area="arsenal" label="Arsenal" compact>{run.state.arsenal.length ? <ul className={styles.arenaCards}>{run.state.arsenal.map((uid) => {
        const card = cardOf(run, uid);
        return <li key={uid}>{card ? <BoardCard card={card} label="Arsenal" interaction={interact(uid)} /> : <CardBack position={1} />}</li>;
      })}</ul> : undefined}</Slot>
      {/* Cards pitched in preview move here from the hand; nothing is sent until the payment is complete. */}
      <Pile run={run} uids={[...state.pitch, ...pitched]} label="Pitch" area="pitch"
        interact={(uid) => (pitched.includes(uid) ? { object: cardKey(uid), mark: "pitched" } : undefined)}>
        {run.status === "active" && <ResourceCounter run={run} pitched={pitched} />}
      </Pile>
      <Pile run={run} uids={state.graveyard} label="Graveyard" area="graveyard" compact />
      <Deck run={run} interact={interact} />
      <Pile run={run} uids={state.banish} label="Banished" area="banish" interact={interact} compact />
      <Hand run={run} pitched={pitched} interact={interact} />
    </div>
  </PreviewProvider>;
}

/** The hand, fanned along the bottom of the board. */
export function Hand({ run, pitched = [], interact }: { run: PitchPerfectRun; pitched?: string[]; interact?: Interact }) {
  const hand = run.state.hand.filter((uid) => !pitched.includes(uid));
  return <section className={styles.handZone} data-zone="hand" style={{ gridArea: "hand" }} aria-label={`Hand: ${hand.length} ${hand.length === 1 ? "card" : "cards"}`}>
    {hand.length === 0 ? <p className={styles.chainEmpty}>Your hand is empty.</p> :
      <ol className={styles.fan} style={{ ["--count" as string]: hand.length }}>{hand.map((uid, index) => {
        const card = cardOf(run, uid);
        const offset = index - (hand.length - 1) / 2;
        return <li key={uid} style={{ ["--i" as string]: offset, ["--y" as string]: `${Math.abs(offset) * 6}px` }}>{card ? <BoardCard card={card} label="Hand" interaction={interact?.(uid)} /> : <CardBack position={index + 1} />}</li>;
      })}</ol>}
  </section>;
}

/** Every action taken this run, in order. */
function ActionLog({ run }: { run: PitchPerfectRun }) {
  const { history } = run.state;
  return <section className={styles.log} aria-labelledby="pitch-perfect-log">
    <h2 id="pitch-perfect-log">Actions so far ({history.length})</h2>
    {history.length === 0 ? <p className={styles.empty}>No actions yet.</p> :
      <ol className={styles.history} role="list">{history.map((entry, index) => {
        const described = describeAction(run, entry.action as PitchPerfectRunAction);
        return <li key={index}>{described.title}{described.details.length ? ` (${variantLabel(described)})` : ""}</li>;
      })}</ol>}
  </section>;
}

function ActionButton({ variant, label, disabled, onAct, subject }: {
  variant: DescribedAction; label: string; disabled: boolean; onAct: (action: PitchPerfectRunAction) => void; subject?: string;
}) {
  const verb = { look: "Look", resolve: "Resolve", card: "Play", weapon: "Weapon", hero: "Hero", item: "Item", chain: "Chain", finish: "Finish" }[variant.kind];
  // A subject button selects a decision (which may still need payment or a choice); an action button sends its action.
  return <button type="button" className={styles.actionButton} data-kind={variant.kind} data-action={subject === undefined ? JSON.stringify(variant.action) : undefined}
    data-subject={subject} aria-disabled={disabled} onClick={() => !disabled && onAct(variant.action)}>
    <span className={styles.verb} aria-hidden="true">{verb}</span><span>{label}</span>
  </button>;
}

/** What the selected decision needs next, in words: the same text goes to the live region. */
function instruction(step: Step) {
  switch (step.type) {
    case "subject": return "This has more than one move. Choose which one.";
    case "pay": return `Pay for it: pitch a card marked Can pay from your hand (${step.payable.length} ${step.payable.length === 1 ? "card can" : "cards can"} pay now). Nothing is sent until the cost is paid.`;
    case "choose": return `The payment is settled. Choose in the dialog: ${step.question.prompt}`;
    default: return "";
  }
}

/**
 * The current decision. Cards and objects with a legal action are selected on the board, and actions with no board
 * object from the Turn actions menu; while a decision is selected, this panel says what it still needs and offers
 * Cancel. Variants that differ in something other than payment are chosen in the choices dialog.
 */
export function Decision({ run, disabled, onAct, headingRef, selection, onSelect }: {
  run: PitchPerfectRun & { status: "active" }; disabled: boolean; onAct: (action: PitchPerfectRunAction) => void; headingRef?: Ref<HTMLHeadingElement>;
  selection: Selection | null; onSelect: (next: Selection | null) => void;
}) {
  const { onBoard } = decisions(run);
  const step = stepOf(run, selection);
  const stack = list<Layer>(run.state.stack);
  const pending = run.state.pendingAttack && typeof run.state.pendingAttack === "object" ? run.state.pendingAttack as { uid?: string | null } : null;
  const objects = onBoard.size;
  const said = instruction(step);
  const selectedTitle = step.type === "pay" || step.type === "choose" ? step.group.title : "Several moves";
  return <section className={`${styles.panel} ${styles.decision}`} aria-labelledby="pitch-perfect-decision">
    <h2 id="pitch-perfect-decision" ref={headingRef} tabIndex={-1}>Your decision</h2>
    <p className={styles.muted}>{objectiveLabel(run.puzzle.objective)}. {step.type !== "none" ? "" : objects === 0 ? "Nothing on the board can act right now: see Turn actions." : `${objects === 1 ? "One card or object" : `${objects} cards and objects`} on the board ${objects === 1 ? "is" : "are"} marked Playable: select one to act with it.`}</p>
    {stack.length > 0 && <p className={styles.notice}>Waiting to resolve: {stack.map((layer) => layer.card ? instanceName(run, layer.card) : titleCase(layer.kind)).join(", then ")}.</p>}
    {pending && <p className={styles.notice}>Attack waiting for reactions: {instanceName(run, pending.uid)}.</p>}
    <p className={styles.srOnly} role="status" aria-live="polite">{said && `${selectedTitle}. ${said}`}</p>
    {step.type !== "none" && <div className={styles.selection} role="group" aria-labelledby="pitch-perfect-selected">
      <h3 id="pitch-perfect-selected" tabIndex={-1}>Selected: {selectedTitle}</h3>
      <p>{said}</p>
      {step.type === "subject" && <ul className={styles.groups}>{step.groups.map((group) => <li key={group.subject} className={styles.group}><div className={styles.groupHead}>
        <ActionButton variant={group.variants[0]!} subject={group.subject} label={group.title} disabled={disabled} onAct={() => onSelect({ ...selection!, subject: group.subject })} />
      </div></li>)}</ul>}
      {step.type === "pay" && step.stop.length > 0 && <ul className={styles.groups} aria-label="Or stop paying here">
        {step.stop.map((variant, index) => <li key={index} className={styles.group}><div className={styles.groupHead}>
          <ActionButton variant={variant} label={`Stop here: ${variantLabel(variant)}`} disabled={disabled} onAct={onAct} />
        </div></li>)}</ul>}
      {step.type === "choose" && <ChoicesDialog title={step.group.title} question={step.question} step={(selection!.answers?.length ?? 0) + 1} disabled={disabled}
        onAnswer={(value) => onSelect(answer(run, selection!, value))} onBack={selection!.answers?.length ? () => onSelect(unanswer(selection!)) : undefined}
        onCancel={() => onSelect(null)} />}
      <button type="button" id="pitch-perfect-cancel" className={styles.toggle} aria-disabled={disabled} onClick={() => !disabled && onSelect(null)}>Cancel</button>
    </div>}
  </section>;
}

/**
 * Turn actions (BRIEF §6): every legal decision with no board object to select (close the chain, finish, Kano's look,
 * resolving a layer). It sits beside the board, never over it. An entry selects its decision exactly as a board object
 * does, so payment and the choices dialog work the same; one with a single legal entry is sent at once. While a
 * decision is selected, the entries wait until it is sent or cancelled.
 */
export function TurnActions({ run, disabled, selection, onSelect }: {
  run: PitchPerfectRun & { status: "active" }; disabled: boolean; selection: Selection | null; onSelect: (next: Selection | null) => void;
}) {
  const { offBoard } = decisions(run);
  const selecting = stepOf(run, selection).type !== "none";
  return <section className={`${styles.panel} ${styles.turnActions}`} aria-labelledby="pitch-perfect-actions">
    <h2 id="pitch-perfect-actions">Turn actions</h2>
    {offBoard.length === 0 ? <p className={styles.muted}>None right now: every move is on the board.</p> : <>
      <p className={styles.muted} id="pitch-perfect-actions-note">{selecting ? "Send or cancel the selected decision to use these." : "Moves that belong to no card on the board."}</p>
      <ul className={styles.groups}>{offBoard.map((group) => <li key={group.subject}>
        <ActionButton variant={group.variants[0]!} subject={group.subject} label={group.title} disabled={disabled || selecting}
          onAct={() => onSelect(select(run, null, group.subject))} />
      </li>)}</ul>
    </>}
  </section>;
}
