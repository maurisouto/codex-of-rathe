import { VERSIONS, requiredMechanics } from './registry.mjs';
import missionC09 from './puzzles/ira-09-empty-library-refund.json' with { type: 'json' };
import missionC10 from './puzzles/ira-10-buff-beyond-the-toll.json' with { type: 'json' };
import missionC11 from './puzzles/dash-11-clear-the-draw.json' with { type: 'json' };
import missionC12 from './puzzles/ira-12-draw-fuel-late.json' with { type: 'json' };
const red=n=>`${n}-red`,blue=n=>`${n}-blue`;
export function puzzle(id,hero,hand,deck,arsenal,theme,explanation,{threshold=null,difficulty='intermediate',risk='Losing tempo or pitching a key attack lowers damage.'}={}) {
  const cards={};let i=0;
  const instances=ids=>ids.map(card=>{const uid=`c${++i}`;cards[uid]=card;return uid;});
  const initial={hand:instances(hand),deck:instances(deck),arsenal:instances(arsenal),resources:0,actionPoints:1};
  const p={id,version:1,versions:VERSIONS,hero,setup:{dashItem:'declined'},cards,initial,objective:{type:threshold===null?'MAXIMUM_DAMAGE':'MINIMUM_DAMAGE',threshold},requiredMechanics:[],quality:{theme,difficulty,explanation,risk,approval:'PENDING_PO'}};
  p.requiredMechanics=requiredMechanics(p);return p;
}
const ira='ira-crimson-haze',dash='dash-inventor-extraordinaire';
export const PUZZLES = [
  puzzle('ira-01-finish-last',ira,[red('head-jab'),blue('head-jab'),red('snatch'),red('wounding-blow')],[],[],
    'Preserve the action chain','Use both go-again attacks before a finisher. Ira counts attacks, not the cards remaining in hand.',{difficulty:'introductory'}),
  puzzle('ira-02-blue-budget',ira,[red('surging-strike'),red('leg-tap'),blue('head-jab'),red('wounding-blow')],[],[],
    'Pitch versus damage','One blue pitch funds both paid attacks. Keeping the blue attack sacrifices stronger attacks.'),
  puzzle('ira-03-borrowed-tempo',ira,[red('lead-the-charge'),red('snatch'),red('head-jab'),blue('wounding-blow')],[blue('head-jab')],[],
    'Make an on-hit draw playable','Lead the Charge provides tempo after Snatch; its on-hit draw adds another attack rather than an unusable hand card.'),
  puzzle('ira-04-strike-fork',ira,[red('enlightened-strike'),red('nimblism'),red('head-jab'),blue('wounding-blow')],[red('snatch')],[],
    'Additional cost and modal payoff','Choose which hand card to bottom and when to spend Nimblism. Compare all three Enlightened Strike modes.'),
  puzzle('dash-05-mixed-fuel',dash,[red('zero-to-sixty'),red('zipper-hit'),blue('throttle'),red('wounding-blow')],[blue('zero-to-sixty'),blue('wounding-blow')],[],
    'Boost is not guaranteed go again','The second fuel card is Generic. Paying boost still counts but does not grant go again.'),
  puzzle('dash-06-velocity-gate',dash,[red('zero-to-sixty'),red('zipper-hit'),red('maximum-velocity'),blue('throttle')],[blue('zero-to-sixty'),red('throttle'),blue('zipper-hit')],['zero-to-sixty-yellow'],
    'Three boosts unlock a payoff','Preserve Maximum Velocity, fund its cost and complete three boosts before playing it.',{difficulty:'advanced'}),
  puzzle('dash-07-draw-or-burn',dash,[red('lead-the-charge'),red('snatch'),red('zero-to-sixty'),blue('throttle')],[red('zipper-hit'),blue('zero-to-sixty')],[],
    'Draw or banish the top card','Use on-hit draw to obtain a valuable attack instead of consuming it as boost fuel.',{difficulty:'advanced'}),
  puzzle('dash-08-neutralized-pressure',dash,[red('nimblism'),red('zero-to-sixty'),red('command-and-conquer'),blue('throttle')],[blue('zero-to-sixty')],[],
    'Threshold and neutralized text','Use existing offensive effects to meet the threshold. Opponent defense and arsenal text cannot modify the player state.',{threshold:10}),
  missionC09, missionC10, missionC11, missionC12,
];
