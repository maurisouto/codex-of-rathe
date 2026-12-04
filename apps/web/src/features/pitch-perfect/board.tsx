import { useState, type Ref } from "react";
import type { PitchPerfectJson, PitchPerfectRun, PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import {
  cardName, cardOf, describeAction, groupActions, instanceName, objectiveLabel, variantLabel, type ActionGroup, type DescribedAction,
} from "./format";
import { CardBack, CardView } from "./parts";
import styles from "./pitch-perfect.module.css";

type Weapon = { uid?: string; id: string; steam?: number; used?: boolean };
type Token = { uid: string; card: string; steam?: number; controller?: string };
type Item = { uid: string | null; steam?: number };
type Layer = { kind: string; card?: string | null };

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

function Zone({ title, count, open = false, children }: { title: string; count: number; open?: boolean; children: React.ReactNode }) {
  return <details className={`${styles.panel} ${styles.zone}`} open={open}>
    <summary>{title} ({count})</summary>
    {count === 0 ? <p className={styles.empty}>Empty.</p> : children}
  </details>;
}

function Cards({ run, uids, note }: { run: PitchPerfectRun; uids: (string | null)[]; note?: (uid: string) => string | undefined }) {
  return <ul className={styles.cards}>{uids.map((uid, index) => {
    const card = cardOf(run, uid);
    return <li key={uid ?? `hidden-${index}`}>{card ? <CardView card={card} note={uid ? note?.(uid) : undefined} /> : <CardBack position={index + 1} />}</li>;
  })}</ul>;
}

/** Deck top first. A null position is face down: the server sent no identity, and none is guessed. */
export function Deck({ run }: { run: PitchPerfectRun }) {
  const { deck } = run.state;
  const hidden = deck.filter((uid) => uid === null).length;
  return <Zone title="Deck" count={deck.length} open>
    <p className={styles.muted}>Top card first. {hidden === deck.length ? "Every card is face down until you draw it." : `${deck.length - hidden} revealed, ${hidden} face down.`}</p>
    <ol className={styles.deckList} aria-label="Deck, top first">{deck.map((uid, index) => {
      const card = cardOf(run, uid);
      return <li key={uid ?? `face-down-${index}`} aria-label={card ? `Position ${index + 1}: ${cardName(card)}, revealed` : `Position ${index + 1}: face down`}>
        {card ? <CardView card={card} note={`Position ${index + 1} · revealed`} /> : <CardBack position={index + 1} />}
      </li>;
    })}</ol>
  </Zone>;
}

export function Board({ run }: { run: PitchPerfectRun }) {
  const { state, catalog } = run;
  const hero = catalog[state.hero];
  const weapons = [...list<Weapon>(state.weapons), ...(state.weapon && typeof state.weapon === "object" ? [state.weapon as unknown as Weapon] : [])];
  const items = list<Item>(state.arena);
  const tokens = list<Token>(state.tokens);
  const chain = (list<{ uid: string | null }>(state.chainLinks).length ? list<{ uid: string | null }>(state.chainLinks).map((link) => link.uid) : state.chain);
  return <div className={styles.column}>
    {hero && <section className={styles.panel} aria-labelledby="pitch-perfect-hero"><h2 id="pitch-perfect-hero" className={styles.srOnly}>Hero</h2>
      <CardView card={hero} wide note={state.heroUsed === true ? "Ability used this turn" : undefined} />
    </section>}
    {weapons.length > 0 && <section className={styles.panel} aria-labelledby="pitch-perfect-weapons"><h2 id="pitch-perfect-weapons">Weapons</h2>
      <ul className={styles.cards}>{weapons.map((weapon, index) => {
        const card = catalog[weapon.id];
        const note = [weapon.used ? "Used this turn" : "Ready", weapon.steam ? `Steam counters: ${weapon.steam}` : ""].filter(Boolean).join(" · ");
        return <li key={weapon.uid ?? index}>{card ? <CardView card={card} note={note} /> : null}</li>;
      })}</ul>
    </section>}
    {(items.length > 0 || tokens.length > 0) && <section className={styles.panel} aria-labelledby="pitch-perfect-arena"><h2 id="pitch-perfect-arena">Items and tokens</h2>
      <ul className={styles.cards}>
        {items.map((item, index) => {
          const card = cardOf(run, item.uid);
          return <li key={item.uid ?? `item-${index}`}>{card ? <CardView card={card} note={`Item · Steam counters: ${item.steam ?? 0}`} /> : null}</li>;
        })}
        {tokens.map((token) => {
          const card = catalog[token.card];
          return <li key={token.uid}>{card ? <CardView card={card} note={["Token", token.steam ? `Steam counters: ${token.steam}` : "", token.controller === "opponent" ? "Opponent controls it" : ""].filter(Boolean).join(" · ")} /> : null}</li>;
        })}
      </ul>
    </section>}
    <Zone title="Combat chain" count={chain.length} open={chain.length > 0}><Cards run={run} uids={chain} /></Zone>
    <Deck run={run} />
    <Zone title="Pitched this turn" count={state.pitch.length}><Cards run={run} uids={state.pitch} /></Zone>
    <Zone title="Graveyard" count={state.graveyard.length}><Cards run={run} uids={state.graveyard} /></Zone>
    <Zone title="Banished" count={state.banish.length}><Cards run={run} uids={state.banish} /></Zone>
    <Zone title="Actions so far" count={state.history.length}>
      <ol className={styles.history}>{state.history.map((entry, index) => {
        const described = describeAction(run, entry.action as PitchPerfectRunAction);
        return <li key={index}>{described.title}{described.details.length ? ` (${variantLabel(described)})` : ""}</li>;
      })}</ol>
    </Zone>
  </div>;
}

export function Hand({ run }: { run: PitchPerfectRun }) {
  return <>
    <section className={styles.panel} aria-labelledby="pitch-perfect-hand"><h2 id="pitch-perfect-hand">Hand ({run.state.hand.length})</h2>
      {run.state.hand.length ? <Cards run={run} uids={run.state.hand} /> : <p className={styles.empty}>Your hand is empty.</p>}
    </section>
    {run.state.arsenal.length > 0 && <section className={styles.panel} aria-labelledby="pitch-perfect-arsenal"><h2 id="pitch-perfect-arsenal">Arsenal</h2>
      <Cards run={run} uids={run.state.arsenal} />
    </section>}
  </>;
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
