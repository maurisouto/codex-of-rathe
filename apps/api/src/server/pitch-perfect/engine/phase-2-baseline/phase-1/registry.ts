// Mechanical TypeScript port of research/perfect-turn/phase-2-baseline/phase-1/registry.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../../types';
type State = RuntimeState<number>;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import catalog from './catalog-data';
export { catalog };
export const VERSIONS = Object.freeze({schema:'1', rules:'pt-offense-0.1', engine:'0.1.0', registry:'0.1.0', catalog:catalog.catalogVersion, legality:'catalog-open-partial-1'});
export const KANO_VERSIONS = Object.freeze({...VERSIONS,schema:'2',rules:'pt-offense-kano-0.2',engine:'0.2.0',registry:'0.2.0'});
export const isKano = (p: {hero?:string})=> p.hero==='kano-dracai-of-aether';
export const versionsFor = (hero: string)=> hero==='kano-dracai-of-aether' ? KANO_VERSIONS : VERSIONS;
export const CARDS: Record<string,CatalogCard> = Object.fromEntries(catalog.entries.map((c)=>[c.id,c]));
export const HEROES: Record<string,HeroDefinition> = {
  'kano-dracai-of-aether': {family:'Kano',class:'Wizard',text:"**Instant** - {r}{r}{r}: Look at the top card of your deck. If it's a 'non-attack' action card, you may banish it. If you do, you may play it this turn as though it were an instant.",mechanic:'kano-instant',classification:'ACTIVE',semantics:'Pay three RP, resolve a look at the current top card, optionally banish a non-attack action and grant that instance instant play permission this turn.'},
  'ira-crimson-haze': { family:'Ira', class:'Ninja', text:'Your second attack each turn gets +1{p}.', mechanic:'ira-second', classification:'ACTIVE', semantics:'Second attack of this turn gets +1 power, not the second action or second chain link.' },
  'dash-inventor-extraordinaire': { family:'Dash', class:'Mechanologist', text:'You may start the game with a Mechanologist item with cost 2 or less in the arena.', mechanic:'dash-setup', classification:'ASSUMED', semantics:'Author explicitly declines the optional start-of-game item. Runtime item activation unsupported; the ability is not disabled.' },
};
export const MECHANICS: Record<string,MechanicDefinition> = {
  'arcane': ['ACTIVE', ['zones'], 'Single arcane damage event to the abstract opposing destination; separate from physical, no hit event.'],
  'next-arcane': ['ACTIVE', ['arcane'], 'Aether Flare creates a next-card replacement after damage; capture and consume pending bonuses when a qualifying card is announced, not when it resolves.'],
  'kano-instant': ['ACTIVE', ['pitch-payment','zones'], 'LIFO card/ability stack, three-RP instant activation, look on resolution, optional banish, per-instance permission; no AP for permitted plays.'],
  'action-points': ['ACTIVE', [], 'Spend one AP per action; independent of resources.'],
  'pitch-payment': ['ACTIVE', [], 'Pitch from hand only during cost payment, stop when cost is funded.'],
  'attack': ['ASSUMED', ['action-points'], 'Resolve unopposed: damage=max(0,power); hit iff positive. No opponent decisions.'],
  'zones': ['ACTIVE', [], 'Hand, ordered remaining deck, arsenal, pitch, combat chain, graveyard, banish.'],
  'go-again': ['ACTIVE', ['action-points'], 'One AP on resolution; duplicate grants do not stack.'],
  'on-hit-draw': ['ACTIVE', ['attack','zones'], 'Draw top remaining card only after a positive hit.'],
  'attack-draw': ['ACTIVE', ['attack','zones'], 'Draw chosen mode on attack, before damage.'],
  'bottom-cost': ['ACTIVE', ['zones'], 'Move another hand card to bottom as an additional cost.'],
  'modal': ['ACTIVE', ['bottom-cost'], 'Declare one fixed mode together with payment; no intervening decisions.'],
  'next-action-point': ['ACTIVE', ['action-points'], 'Lead the Charge grants one AP when the next action is played, including a non-attack action.'],
  'next-power': ['ACTIVE', ['attack'], 'Nimblism buffs the next cost<=1 attack action; ineligible attacks do not consume it.'],
  'boost': ['ACTIVE', ['zones','go-again'], 'Optional additional cost banishes top card; always increments turn boost count; only Mechanologist fuel grants go again.'],
  'boost-gate': ['ACTIVE', ['boost'], 'Requires at least three boosts this turn before announcement.'],
  'ira-second': ['ACTIVE', ['attack'], HEROES['ira-crimson-haze'].semantics],
  'dash-setup': ['ASSUMED', [], HEROES['dash-inventor-extraordinaire'].semantics],
  'opponent-defense-restriction': ['NEUTRALIZED', [], 'Command and Conquer prohibits defense reactions; none exist in this profile.'],
  'opponent-arsenal': ['NEUTRALIZED', [], 'Command and Conquer destroys only opposing arsenal; cannot affect own resources/cards.'],
};
export const BASE_MECHANICS = ['action-points','pitch-payment','attack','zones'];
export function requiredMechanics(p: RuntimePuzzle) {
  const base = isKano(p) ? BASE_MECHANICS.filter((m)=>m!=='attack') : BASE_MECHANICS;
  const found = new Set([...base,HEROES[p.hero]?.mechanic]);
  for(const id of Object.values(p.cards ?? {})) for(const m of CARDS[id]?.mechanics ?? []) found.add(m);
  return [...found].filter(Boolean).sort() as string[];
}
