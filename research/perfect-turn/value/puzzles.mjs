import {puzzle} from '../phase-3/puzzles.mjs';
import {VALUE_VERSIONS} from './registry.mjs';
const p=puzzle('value-terra-69-damage-or-might','terra',
 ['lead-the-charge-red','brutal-assault-red','mighty-windup-yellow','earthlore-surge-blue'],[],['wounding-blow-yellow'],{
 theme:'Pitch for the Hammer or discard for future value',difficulty:'advanced',
 explanation:'Pitch Windup for Brutal Assault and Earth for Redwood Hammer: 10 damage. Alternatively discard Windup for Might, use Earth to pay for Brutal Assault, attack with the arsenal Wounding Blow and reserve the last resource for Terra: 9 damage + 2 Might = 11 value.',
});
p.versions=VALUE_VERSIONS;p.objective={type:'MAXIMUM_VALUE',threshold:null};
p.quality.risk='Pitching Windup preserves immediate damage but loses the generated Might and the resource needed for Terra.';
export const VALUE_PUZZLES=[p];
