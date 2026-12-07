import { useState, type ReactNode, type Ref } from "react";
import type { PitchPerfectJson, PitchPerfectRun, PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import {
  cardName, cardOf, describeAction, groupActions, instanceName, objectiveLabel, variantLabel, type ActionGroup, type DescribedAction,
} from "./format";
import { BoardCard, CardBack, EmptySlot, PreviewProvider } from "./parts";
import styles from "./pitch-perfect.module.css";

type Weapon = { uid?: string; id: string; steam?: number; used?: boolean };
type Token = { uid: string; card: string; steam?: number; controller?: string };
type Item = { uid: string | null; steam?: number };
type Layer = { kind: string; card?: string | null };
type Link = { uid: string | null; card?: string };

const list = <T,>(value: PitchPerfectJson | undefined) => (Array.isArray(value) ? value : []) as unknown as T[];
const number = (value: PitchPerfectJson | undefined) => (typeof value === "number" ? value : null);
const titleCase = (value: string) => value.split("-").map((word) => word[0]!.toUpperCase() + word.slice(1)).join(" ");

/** Numbers the player tracks every step. Each has a written label, never colour alone. */
export function RunStats({ run }: { run: PitchPerfectRun }) {
  const { state } = run;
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
    <li className={styles.stat}><span>Actions taken</span><strong>{run.actionCount}</strong><small>of {run.maxActions} allowed</small></li>
  </ul>;
}

/** A stack of face-up cards (graveyard, banished, pitched): every card stays reachable, newest on top. */
function Pile({ run, uids, label, area }: { run: PitchPerfectRun; uids: (string | null)[]; label: string; area: string }) {
  return <section className={styles.zoneSlot} data-zone={area} style={{ gridArea: area }} aria-label={`${label}: ${uids.length} ${uids.length === 1 ? "card" : "cards"}`}>
    {uids.length === 0 ? <EmptySlot label={label} /> : <>
      <p className={styles.zoneLabel} aria-hidden="true">{label} · {uids.length}</p>
      <ol className={styles.pile}>{uids.map((uid, index) => {
        const card = cardOf(run, uid);
        return <li key={uid ?? `hidden-${index}`}>{card ? <BoardCard card={card} label={label} /> : <CardBack position={index + 1} />}</li>;
      })}</ol>
    </>}
  </section>;
}

/** A single playmat position that holds at most one card (hero, a weapon slot), or its printed label when empty. */
function Slot({ area, label, children }: { area: string; label: string; children?: ReactNode }) {
  return <section className={styles.zoneSlot} data-zone={area} style={{ gridArea: area }} aria-label={children ? label : `${label}: empty`}>
    {children ?? <EmptySlot label={label} />}
  </section>;
}

/**
 * Deck: a face-down pile, top first. A null position is face down: the server sent no identity, and none is guessed.
 * A revealed top card (Dash I/O's top, or Kano's look) is mounted on the pile, peeking out as if about to be drawn;
 * any other revealed position is listed under the pile. Screen readers get every position in order.
 */
export function Deck({ run }: { run: PitchPerfectRun }) {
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
      {top && <div className={styles.deckTop} data-revealed-top="true"><BoardCard card={top} label="Top of the deck, revealed" note="Top of the deck · revealed" /></div>}
    </div>}
    {deeper.length > 0 && <ul className={styles.deckKnown}>{deeper.map(({ card, position }) =>
      <li key={position}><BoardCard card={card!} label={`Deck position ${position}, revealed`} note={`Deck position ${position} · revealed`} /></li>)}</ul>}
  </section>;
}

/**
 * The playmat: combat chain across the top; equipment on the left (Pitch Perfect has no equipment, so its four
 * positions stay empty); arena items and tokens between the equipment and the left weapon; hero between the weapon
 * slots with the arsenal below; pitch, then graveyard / deck / banished on the right; the hand fanned at the bottom.
 */
export function Board({ run }: { run: PitchPerfectRun }) {
  const { state, catalog } = run;
  const hero = catalog[state.hero];
  const weapons = [...list<Weapon>(state.weapons), ...(state.weapon && typeof state.weapon === "object" ? [state.weapon as unknown as Weapon] : [])];
  const items = list<Item>(state.arena);
  const tokens = list<Token>(state.tokens);
  // A chain link names its card (a weapon's instance is not in state.cards); schemas without chainLinks list uids.
  const links = list<Link>(state.chainLinks);
  const chain: Link[] = links.length ? links : state.chain.map((uid) => ({ uid }));
  const weapon = (slot: number) => {
    const entry = weapons[slot];
    const card = entry ? catalog[entry.id] : null;
    if (!entry || !card) return undefined;
    return <BoardCard card={card} label="Weapon" note={[entry.used ? "Used this turn" : "Ready", entry.steam ? `Steam counters: ${entry.steam}` : ""].filter(Boolean).join(" · ")} />;
  };
  const arena = [
    ...items.map((item, index) => ({ key: item.uid ?? `item-${index}`, card: cardOf(run, item.uid), note: `Item · Steam counters: ${item.steam ?? 0}` })),
    ...tokens.map((token) => ({ key: token.uid, card: catalog[token.card] ?? null, note: ["Token", token.steam ? `Steam counters: ${token.steam}` : "", token.controller === "opponent" ? "Opponent controls it" : ""].filter(Boolean).join(" · ") })),
  ];
  return <PreviewProvider>
    <div className={styles.playmat} role="region" aria-label="Board">
      <section className={styles.chainStrip} data-zone="chain" style={{ gridArea: "chain" }} aria-label={`Combat chain: ${chain.length} ${chain.length === 1 ? "link" : "links"}`}>
        <p className={styles.zoneLabel} aria-hidden="true">Combat chain</p>
        {chain.length === 0 ? <p className={styles.chainEmpty}>No attacks on the chain.</p> :
          <ol className={styles.chainLinks}>{chain.map((link, index) => {
            const card = (link.card ? catalog[link.card] : undefined) ?? cardOf(run, link.uid);
            return <li key={link.uid ?? `link-${index}`}>{card ? <BoardCard card={card} label={`Chain link ${index + 1}`} note={`Chain link ${index + 1}`} /> : <CardBack position={index + 1} />}</li>;
          })}</ol>}
      </section>
      {(["head", "chest", "arms", "legs"] as const).map((slot) => <Slot key={slot} area={slot} label={titleCase(slot)} />)}
      <section className={styles.zoneSlot} data-zone="arena" style={{ gridArea: "arena" }} aria-label={`Items and tokens: ${arena.length}`}>
        {arena.length === 0 ? <EmptySlot label="Items and tokens" /> : <>
          <p className={styles.zoneLabel} aria-hidden="true">Items and tokens · {arena.length}</p>
          <ul className={styles.arenaCards}>{arena.map((entry) => <li key={entry.key}>{entry.card ? <BoardCard card={entry.card} note={entry.note} /> : null}</li>)}</ul>
        </>}
      </section>
      <Slot area="weaponLeft" label="Weapon">{weapon(0)}</Slot>
      <Slot area="hero" label="Hero">{hero ? <BoardCard card={hero} label="Hero" note={state.heroUsed === true ? "Ability used this turn" : undefined} /> : undefined}</Slot>
      <Slot area="weaponRight" label="Weapon">{weapon(1)}</Slot>
      <Slot area="arsenal" label="Arsenal">{run.state.arsenal.length ? <ul className={styles.arenaCards}>{run.state.arsenal.map((uid) => {
        const card = cardOf(run, uid);
        return <li key={uid}>{card ? <BoardCard card={card} label="Arsenal" /> : <CardBack position={1} />}</li>;
      })}</ul> : undefined}</Slot>
      <Pile run={run} uids={state.pitch} label="Pitch" area="pitch" />
      <Pile run={run} uids={state.graveyard} label="Graveyard" area="graveyard" />
      <Deck run={run} />
      <Pile run={run} uids={state.banish} label="Banished" area="banish" />
      <Hand run={run} />
    </div>
  </PreviewProvider>;
}

/** The hand, fanned along the bottom of the board. */
export function Hand({ run }: { run: PitchPerfectRun }) {
  const { hand } = run.state;
  return <section className={styles.handZone} data-zone="hand" style={{ gridArea: "hand" }} aria-label={`Hand: ${hand.length} ${hand.length === 1 ? "card" : "cards"}`}>
    {hand.length === 0 ? <p className={styles.chainEmpty}>Your hand is empty.</p> :
      <ol className={styles.fan} style={{ ["--count" as string]: hand.length }}>{hand.map((uid, index) => {
        const card = cardOf(run, uid);
        const offset = index - (hand.length - 1) / 2;
        return <li key={uid} style={{ ["--i" as string]: offset, ["--y" as string]: `${Math.abs(offset) * 6}px` }}>{card ? <BoardCard card={card} label="Hand" /> : <CardBack position={index + 1} />}</li>;
      })}</ol>}
  </section>;
}

/** Every action taken this run, in order. */
export function ActionLog({ run }: { run: PitchPerfectRun }) {
  const { history } = run.state;
  return <section className={styles.panel} aria-labelledby="pitch-perfect-log">
    <h2 id="pitch-perfect-log">Actions so far ({history.length})</h2>
    {history.length === 0 ? <p className={styles.empty}>No actions yet.</p> :
      <ol className={styles.history}>{history.map((entry, index) => {
        const described = describeAction(run, entry.action as PitchPerfectRunAction);
        return <li key={index}>{described.title}{described.details.length ? ` (${variantLabel(described)})` : ""}</li>;
      })}</ol>}
  </section>;
}

function ActionButton({ variant, label, disabled, onAct }: { variant: DescribedAction; label: string; disabled: boolean; onAct: (action: PitchPerfectRunAction) => void }) {
  const verb = { look: "Look", resolve: "Resolve", card: "Play", weapon: "Weapon", hero: "Hero", item: "Item", chain: "Chain", finish: "Finish" }[variant.kind];
  return <button type="button" className={styles.actionButton} data-kind={variant.kind} data-action={JSON.stringify(variant.action)}
    aria-disabled={disabled} onClick={() => !disabled && onAct(variant.action)}>
    <span className={styles.verb} aria-hidden="true">{verb}</span><span>{label}</span>
  </button>;
}

function Group({ group, disabled, open, onToggle, onAct }: { group: ActionGroup; disabled: boolean; open: boolean; onToggle: () => void; onAct: (action: PitchPerfectRunAction) => void }) {
  const id = `pitch-perfect-variants-${group.subject.replace(/[^a-z0-9-]/gi, "-")}`;
  if (group.variants.length === 1) {
    const [variant] = group.variants as [DescribedAction];
    return <li className={styles.group}><div className={styles.groupHead}>
      <ActionButton variant={variant} disabled={disabled} onAct={onAct} label={variant.details.length ? `${group.title} · ${variantLabel(variant)}` : group.title} />
    </div></li>;
  }
  return <li className={styles.group}>
    <div className={styles.groupHead}>
      <span className={styles.groupTitle}>{group.title}</span>
      <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={id} onClick={onToggle}>
        {open ? "Hide" : "Choose"} {group.variants.length} ways
      </button>
    </div>
    {open && <ul id={id} className={styles.variants} aria-label={`Ways to ${group.title[0]!.toLowerCase()}${group.title.slice(1)}`}>{group.variants.map((variant, index) =>
      <li key={index}><ActionButton variant={variant} disabled={disabled} onAct={onAct} label={variantLabel(variant)} /></li>)}</ul>}
  </li>;
}

/**
 * The current decision. Legal actions come from the server and are sent back unchanged; they are
 * grouped by kind so that playing a card, using a weapon, resolving an effect and ending the turn
 * never share one generic button. Decisions with several variants open on request.
 */
export function Decision({ run, disabled, onAct, headingRef }: {
  run: PitchPerfectRun & { status: "active" }; disabled: boolean; onAct: (action: PitchPerfectRunAction) => void; headingRef?: Ref<HTMLHeadingElement>;
}) {
  const sections = groupActions(run, run.legalActions);
  const total = sections.reduce((sum, section) => sum + section.groups.length, 0);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const stack = list<Layer>(run.state.stack);
  const pending = run.state.pendingAttack && typeof run.state.pendingAttack === "object" ? run.state.pendingAttack as { uid?: string | null } : null;
  return <section className={`${styles.panel} ${styles.decision}`} aria-labelledby="pitch-perfect-decision">
    <h2 id="pitch-perfect-decision" ref={headingRef} tabIndex={-1}>Your decision</h2>
    <p className={styles.muted}>{objectiveLabel(run.puzzle.objective)}. {total === 1 ? "One move is available." : `${total} moves are available.`}</p>
    {stack.length > 0 && <p className={styles.notice}>Waiting to resolve: {stack.map((layer) => layer.card ? instanceName(run, layer.card) : titleCase(layer.kind)).join(", then ")}.</p>}
    {pending && <p className={styles.notice}>Attack waiting for reactions: {instanceName(run, pending.uid)}.</p>}
    {sections.map((section) => <div key={section.kind} className={styles.section}>
      <h3>{section.label}</h3>
      <ul className={styles.groups}>{section.groups.map((group) => <Group key={group.subject} group={group} disabled={disabled}
        open={open[group.subject] ?? total <= 2} onToggle={() => setOpen((current) => ({ ...current, [group.subject]: !(current[group.subject] ?? total <= 2) }))} onAct={onAct} />)}</ul>
    </div>)}
  </section>;
}
