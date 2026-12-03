import catalog from './catalog-data.mjs';
export { catalog };
export const VERSIONS = Object.freeze({schema:'1', rules:'pt-offense-0.1', engine:'0.1.0', registry:'0.1.0', catalog:catalog.catalogVersion, legality:'catalog-open-partial-1'});
export const CARDS = Object.fromEntries(catalog.entries.map(c=>[c.id,c]));
export const HEROES = {
  'ira-crimson-haze': { family:'Ira', class:'Ninja', text:'Your second attack each turn gets +1{p}.', mechanic:'ira-second', classification:'ACTIVE', semantics:'Second attack of this turn gets +1 power, not the second action or second chain link.' },
  'dash-inventor-extraordinaire': { family:'Dash', class:'Mechanologist', text:'You may start the game with a Mechanologist item with cost 2 or less in the arena.', mechanic:'dash-setup', classification:'ASSUMED', semantics:'Author explicitly declines the optional start-of-game item. Runtime item activation unsupported; the ability is not disabled.' },
};
export const MECHANICS = {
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
export function requiredMechanics(p) {
  const found = new Set([...BASE_MECHANICS,HEROES[p.hero]?.mechanic]);
  for(const id of Object.values(p.cards ?? {})) for(const m of CARDS[id]?.mechanics ?? []) found.add(m);
  return [...found].filter(Boolean).sort();
}
