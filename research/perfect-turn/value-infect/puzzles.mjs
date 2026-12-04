import {puzzle} from '../phase-3/puzzles.mjs';
import {INFECT_VERSIONS,requiredMechanics} from './registry.mjs';
export function infectPuzzle(id,hand,deck=[],arsenal=[],quality={}){
 const p=puzzle(id,'arakni-solitary-confinement',hand,deck,arsenal,quality);
 p.versions=INFECT_VERSIONS;p.setup={assumptions:['bloodrot-no-payment']};p.objective={type:'MAXIMUM_VALUE',threshold:null};p.requiredMechanics=requiredMechanics(p);return p;
}
export const INFECT_PUZZLES=[infectPuzzle('value-arakni-70-pitch-or-infect',
 ['prowl-red','infect-yellow','brutal-assault-red','wounding-blow-blue'],[],[],{
 theme:'A weaker stealth attack buys quantified future value',difficulty:'advanced',
 explanation:'For 10 damage, pitch Infect to Spider’s Bite, play Prowl and pitch blue Wounding Blow for Brutal Assault. For 11 value, fund Spider’s Bite and Brutal Assault with Prowl and the blue card, then play Infect as the first stealth attack: 9 actual damage plus one opponent-controlled Bloodrot Pox worth 2 assumed future damage.',
})];
INFECT_PUZZLES[0].quality.risk='Pitching Infect preserves one immediate damage but forfeits its on-hit Pox and two assumed future-value points.';
