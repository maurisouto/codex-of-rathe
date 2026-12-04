import {puzzle} from '../phase-3/puzzles.mjs';
import {INITIAL_VERSIONS,requiredMechanics} from './registry.mjs';
export function tokenPuzzle(id,hero,hand,deck=[],arsenal=[],initialTokens=[],quality={}){
 const p=puzzle(id,hero,hand,deck,arsenal,quality);p.versions=INITIAL_VERSIONS;delete p.initial.tokens;p.initialTokens=initialTokens;p.requiredMechanics=requiredMechanics(p);return p;
}
export const INITIAL_TOKEN_PUZZLES=[tokenPuzzle('damage-kassai-71-gold-and-blades','kassai',
 ['driving-blade-red','driving-blade-red','wounding-blow-red','wounding-blow-blue'],['wounding-blow-blue'],[],[{type:'gold',count:1}],{
 theme:'Draw first, then alternate buffs and two swords',difficulty:'advanced',
 explanation:'Spend two resources to destroy Gold and draw the blue card; only the successful draw enables Kassai’s sword discount. Alternate each Driving Blade with a different Saber, saving Go Again to play the red finisher after both swords. Stacking both buffs on the first Sword loses the final attack.',
})];
INITIAL_TOKEN_PUZZLES[0].quality.risk='Playing both Driving Blades before the first Sword does not grant Go Again twice; attacking before the draw or pitching the wrong card loses resources or the final action.';
