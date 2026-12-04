// Independent small-state reference: no engine, solver, registry or catalog imports.
import assert from 'node:assert/strict';

function reference({ cards, hand, arsenal = [], hero, fuel = 0 }) {
  let maximum = 0;
  let states = 0;
  function pay(ids, resources, cost, out = [], found = []) {
    if (resources >= cost) return [...found, { ids: out, resources }];
    for (const id of ids) {
      found = pay(ids.filter(x => x !== id), resources + cards[id].pitch, cost, [...out, id], found);
    }
    return found;
  }
  function visit(h, a, resources, ap, attacks, boosts, deckFuel, damage) {
    states++;
    maximum = Math.max(maximum, damage);
    if (ap === 0) return;
    for (const id of [...h, ...a]) {
      const card = cards[id];
      if (card.gate && boosts < 3) continue;
      for (const payment of pay(h.filter(x => x !== id), resources, card.cost)) {
        for (const boost of card.boost && deckFuel > 0 ? [0, 1] : [0]) {
          visit(h.filter(x => x !== id && !payment.ids.includes(x)), a.filter(x => x !== id),
            payment.resources - card.cost, ap - 1 + (card.again || boost ? 1 : 0),
            attacks + 1, boosts + boost, deckFuel - boost,
            damage + card.power + (hero === 'ira' && attacks === 1 ? 1 : 0));
        }
      }
    }
  }
  visit(hand, arsenal, 0, 1, 0, 0, fuel, 0);
  return { maximum, states };
}

// Printed numbers and abilities transcribed independently; all fuel in case 06 is Mechanologist.
const cases = [
  { id: 'ira-01-finish-last', expected: 9, hero: 'ira', hand: ['red', 'blue', 'snatch', 'wound'], cards: {
    red: { pitch: 1, cost: 0, power: 3, again: true }, blue: { pitch: 3, cost: 0, power: 1, again: true },
    snatch: { pitch: 1, cost: 0, power: 4 }, wound: { pitch: 1, cost: 0, power: 4 },
  } },
  { id: 'ira-02-blue-budget', expected: 14, hero: 'ira', hand: ['surge', 'leg', 'blue', 'wound'], cards: {
    surge: { pitch: 1, cost: 2, power: 5, again: true }, leg: { pitch: 1, cost: 1, power: 4, again: true },
    blue: { pitch: 3, cost: 0, power: 1, again: true }, wound: { pitch: 1, cost: 0, power: 4 },
  } },
  { id: 'dash-06-velocity-gate', expected: 22, hero: 'dash', hand: ['zero', 'zip', 'velocity', 'throttle'], arsenal: ['yellow'], fuel: 3, cards: {
    zero: { pitch: 1, cost: 0, power: 4, boost: true }, zip: { pitch: 1, cost: 1, power: 5, boost: true },
    velocity: { pitch: 1, cost: 2, power: 10, gate: true }, throttle: { pitch: 3, cost: 2, power: 4, boost: true },
    yellow: { pitch: 2, cost: 0, power: 3, boost: true },
  } },
];
const results = cases.map(c => {
  const result = reference(c);
  assert.equal(result.maximum, c.expected, c.id);
  return { id: c.id, ...result };
});
console.log(JSON.stringify({ method: 'Independent reference enumerator; no spike semantics imported', results }, null, 2));
