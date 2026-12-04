import * as physical from '../registry.mjs';
import {MECHANICS as previousMechanics} from '../value-infect/registry.mjs';
export * from '../value-infect/registry.mjs';
export const INITIAL_VERSIONS=Object.freeze({schema:'7',rules:'pt-initial-tokens-0.1',engine:'0.4.0+initial-tokens.1',registry:'initial-tokens-0.1',catalog:'3.6.239',legality:'catalog-open-partial-3'});
export const MAX_INITIAL_TOKENS=2;
export const INITIAL_TOKEN_TYPES=Object.freeze({
 gold:Object.freeze({classification:'ACTIVE',controller:'player',steam:0}),
 might:Object.freeze({classification:'UNSUPPORTED',reason:'Existing start-of-turn Might destruction/buff must be resolved before an action-phase snapshot; not implemented here.'}),
 'golden-cog':Object.freeze({classification:'UNSUPPORTED',reason:'Existing Cog upkeep must be resolved before an action-phase snapshot; not implemented here.'}),
});
export const MECHANICS={...previousMechanics,'initial-tokens':['ACTIVE',['zones'],'Validated counted setup assets expand to unique player-controlled instances before the action phase; no creation event or free action.']};
export const isInitialTokens=p=>p?.versions?.schema==='7';
export function requiredMechanics(p){
 if(!isInitialTokens(p))return physical.requiredMechanics(p);
 const mechanics=physical.requiredMechanics({...p,versions:physical.ROSTER_VERSIONS});
 return [...new Set([...mechanics,'initial-tokens',...(Array.isArray(p.initialTokens)?p.initialTokens:[]).map(t=>t?.type).filter(t=>typeof t==='string')])].sort();
}
