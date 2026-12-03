// Hand derivations, independently transcribed. No game engine, solver or registry imports.
import assert from 'node:assert/strict';

const cases = [
  {
    id: 'ii-ira-16-weapon-before-finisher',
    upperBound: 1 + 3 + 4 + 1 + 4 + 1 - 1,
    witness: 1 + (3 + 1) + 4 + 4,
    explanation: 'All attacks plus the once weapon and Ira total 14 before payment. A hand card must fund weapon/Leg Tap; the cheapest damage sacrifice is blue Head Jab (1). Pitch its 3 RP, use Edge, red Head Jab second, Leg Tap and Wounding Blow: 13. A weaponless line cannot exceed this bound.',
  },
  {
    id: 'ii-dash-23-bank-extra-actions',
    upperBound: 4 + 3 * 2,
    witness: 4 + 2 + 2 + 2,
    explanation: 'Pitch blue Zipper Hit: two Lead the Charges and Zero to Sixty supply at most three shot AP after the attack. Initial steam plus two 1-RP reloads supply those shots. Keeping Zipper Hit instead leaves only red pitch sources: after its cost at most the initial shot is funded, so 4+3+2=9. Loaded paid no-ops cannot raise either budget.',
  },
  {
    id: 'ii-fai-27-rupture-link',
    upperBound: 3 + 2 + 2 + 1 + 1 + 3 + 3 - 1,
    witness: 3 + 2 + 3 + 1 + (2 + 3),
    explanation: 'All accessible card/weapon base power, maximum Flame power and Rupture sum to 15. Funding the weapon sacrifices at least blue Head Jab (1 power). Play both Ronins, pitch blue for Emberblade (third Draconic link), retrieve the actual Flame for zero, attack with Flame, then Lava Burst at link 5: 14. Omitting the weapon removes 3 power and cannot improve this bound.',
  },
  {
    id: 'ii-briar-33-second-non-attack',
    upperBound: (3 + 1) + 4 + (2 + 2) + 3,
    witness: (3 + 3 + 1) + (2 + 2) + 4,
    explanation: 'Pitch blue Wounding Blow for Rosetta. Nimblism and Lead create Lightning; Crackle consumes it, receives +3, deals 1 arcane and grants enough remaining AP for Rosetta and arsenal Wounding Blow. Keeping blue instead requires pitching an effect/Crackle: losing Nimblism removes 3 bonus; losing Lead strands the turn; losing Crackle costs 4. None beats 15.',
  },
  {
    id: 'ii-kano-38-amplify-flare',
    upperBound: (3 + 1) + (3 + 4),
    witness: 4 + 7,
    explanation: 'Only red Flare from hand and red Zap from deck can form the two-card amplifier line. Resolve Crucible before announcing Flare: 4 damage creates a +4 modifier, then permitted red Zap deals 7. Blue pitches fund 1 Crucible + 1 Flare + 3 Kano. Extra empty/declined looks add no damage; using another normal hand spell loses Flare. Upper bound 11.',
  },
];
const expected = [13, 10, 14, 15, 11];
for (let i = 0; i < cases.length; i++) {
  assert.equal(cases[i].upperBound, expected[i], cases[i].id);
  assert.equal(cases[i].witness, expected[i], cases[i].id);
}
console.log(JSON.stringify({ method: 'Manual resource/AP/card upper bounds and attainable witnesses; arithmetic assertions only, not a shared-engine replay or exhaustive solver', cases }, null, 2));
