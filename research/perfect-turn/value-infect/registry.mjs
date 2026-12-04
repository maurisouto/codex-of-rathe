import * as prior from '../registry.mjs';
import {TOKEN_VALUE as previousWeights} from '../value/registry.mjs';
import entries from './catalog-data.mjs';
export * from '../registry.mjs';
export const CARDS={...prior.CARDS,...Object.fromEntries(entries.map(c=>[c.id,c]))};
export const INFECT_VERSIONS=Object.freeze({schema:'6',rules:'pt-value-infect-0.2',engine:'0.4.0+infect.1',registry:'value-weights-0.2',catalog:'3.6.239',legality:'catalog-open-partial-3'});
export const TOKEN_VALUE=Object.freeze({...previousWeights,'bloodrot-pox':Object.freeze({classification:'ACTIVE',assumption:'opponent-does-not-pay',weight:2})});
export {DAMAGE_WEIGHT} from '../value/registry.mjs';
export const isInfect=p=>p?.versions?.schema==='6';
export const MECHANICS={...prior.MECHANICS,'bloodrot-on-hit':['ACTIVE',['stealth'],'Positive card hit creates one Bloodrot Pox under opponent control.'],'bloodrot-valuation':['ASSUMED',[],'Count two future damage as value only, assuming the opponent does not pay.']};
export function requiredMechanics(p){
 if(!isInfect(p))return prior.requiredMechanics(p);
 const found=new Set(['action-points','pitch-payment','zones','weapons','first-stealth','bloodrot-valuation']);
 for(const id of Object.values(p.cards??{}))for(const m of CARDS[id]?.mechanics??[])found.add(m);
 return [...found].sort();
}
