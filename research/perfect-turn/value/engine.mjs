import * as damage from '../engine.mjs';
import {ROSTER_VERSIONS} from '../registry.mjs';
import {isValue,VALUE_VERSIONS,TOKEN_VALUE,DAMAGE_WEIGHT} from './registry.mjs';
export {stable,totalDamage,legalActions} from '../engine.mjs';
const damageInput=p=>({...p,versions:ROSTER_VERSIONS,objective:{type:'MAXIMUM_DAMAGE',threshold:null}});
export function validate(p){
 if(!isValue(p))return damage.validate(p);
 const errors=damage.validate(damageInput(p));
 if(p.hero!=='terra')errors.push('MAXIMUM_VALUE is restricted to the Terra experiment.');
 if(damage.stable(p.versions)!==damage.stable(VALUE_VERSIONS))errors.push('Value profile/weight version mismatch.');
 if(damage.stable(p.objective)!==damage.stable({type:'MAXIMUM_VALUE',threshold:null}))errors.push('Expected MAXIMUM_VALUE with null threshold.');
 return errors;
}
export function load(p){
 if(!isValue(p))return damage.load(p);
 const errors=validate(p);if(errors.length)throw new Error(errors.join('\n'));
 return {...damage.load(damageInput(p)),valueProfile:true,valueGenerated:{might:0,gold:0,'golden-cog':0}};
}
export function step(s,a){
 const next=damage.step(s,a);if(!s.valueProfile)return next;
 for(const e of next.history.at(-1).events)if(e.type==='create-token'){
  if(!Object.hasOwn(TOKEN_VALUE,e.card)||TOKEN_VALUE[e.card].classification!=='ACTIVE')throw new Error(`Unsupported value token ${e.card}`);
  next.valueGenerated[e.card]++;
 }
 return next;
}
export const replay=(p,actions)=>actions.reduce(step,load(p));
export function breakdown(s){
 const tokens=Object.entries(s.valueGenerated??{}).map(([type,count])=>{
  if(!Object.hasOwn(TOKEN_VALUE,type)||!Number.isInteger(count)||count<0)throw new Error('Invalid generation ledger.');
  return {type,count,weight:TOKEN_VALUE[type].weight,value:count*TOKEN_VALUE[type].weight};
 });
 const damageValue=damage.totalDamage(s)*DAMAGE_WEIGHT,tokenValue=tokens.reduce((n,t)=>n+t.value,0);
 return {physical:s.physical,arcane:s.arcane??0,damage:damage.totalDamage(s),damageValue,tokens,tokenValue,total:damageValue+tokenValue};
}
export const score=s=>s.valueProfile?breakdown(s).total:damage.totalDamage(s);
export function outcome(p,s,maximum){
 if(!isValue(p))return damage.outcome(p,s,maximum);
 return {success:s.terminal&&score(s)===maximum,score:score(s),breakdown:breakdown(s)};
}
