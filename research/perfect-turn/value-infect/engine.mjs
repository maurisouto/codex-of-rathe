import * as prior from '../value/engine.mjs';
import * as physical from './physical.mjs';
import {powerInZone as priorPower} from '../phase-3/engine.mjs';
import {isInfect,TOKEN_VALUE,DAMAGE_WEIGHT} from './registry.mjs';
export {stable,totalDamage} from '../engine.mjs';
export const validate=p=>isInfect(p)?physical.validate(p):prior.validate(p);
export const load=p=>isInfect(p)?physical.load(p):prior.load(p);
export const legalActions=s=>s.infectProfile?physical.legalActions(s):prior.legalActions(s);
export const step=(s,a)=>s.infectProfile?physical.step(s,a):prior.step(s,a);
export const replay=(p,actions)=>actions.reduce(step,load(p));
export const powerInZone=(s,uid,zone)=>s.infectProfile?physical.powerInZone(s,uid,zone):priorPower(s,uid,zone);
export function breakdown(s){
 if(!s.infectProfile)return prior.breakdown(s);
 const tokens=Object.entries(s.valueGenerated).map(([type,count])=>{if(!Object.hasOwn(TOKEN_VALUE,type)||!Number.isInteger(count)||count<0)throw new Error('Invalid generation ledger.');return {type,count,weight:TOKEN_VALUE[type].weight,value:count*TOKEN_VALUE[type].weight};});
 const damageValue=prior.totalDamage(s)*DAMAGE_WEIGHT,tokenValue=tokens.reduce((n,t)=>n+t.value,0);
 return {physical:s.physical,arcane:s.arcane??0,damage:prior.totalDamage(s),damageValue,tokens,tokenValue,total:damageValue+tokenValue};
}
export const score=s=>s.infectProfile?(s.valueProfile?breakdown(s).total:prior.totalDamage(s)):prior.score(s);
export const outcome=(p,s,maximum)=>isInfect(p)?{success:s.terminal&&score(s)===maximum,score:score(s),breakdown:breakdown(s)}:prior.outcome(p,s,maximum);
