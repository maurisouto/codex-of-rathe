import * as prior from '../value-infect/engine.mjs';
import * as physical from '../engine.mjs';
import {ROSTER_VERSIONS} from '../registry.mjs';
import {INITIAL_VERSIONS,isInitialTokens,requiredMechanics} from './registry.mjs';
import {validateInitialTokens,expandInitialTokens} from './initial-tokens.mjs';
export {stable,totalDamage} from '../engine.mjs';
export {powerInZone} from '../value-infect/engine.mjs';
function physicalInput(p){
 const {initialTokens,...base}=p;const q={...base,versions:ROSTER_VERSIONS,initial:{...p.initial,tokens:[]}};q.requiredMechanics=requiredMechanics(q);return q;
}
export function validate(p){
 if(!isInitialTokens(p))return prior.validate(p);
 const errors=physical.validate(physicalInput(p));
 if(physical.stable(p.versions)!==physical.stable(INITIAL_VERSIONS))errors.push('Initial token profile version mismatch.');
 if(!p.initial||Object.hasOwn(p.initial,'tokens'))errors.push('Schema7 uses top-level initialTokens, not initial.tokens.');
 errors.push(...validateInitialTokens(p.initialTokens));
 if(physical.stable(p.requiredMechanics)!==physical.stable(requiredMechanics(p)))errors.push('Initial token mechanics coverage mismatch.');
 if(physical.stable(p.objective)!==physical.stable({type:'MAXIMUM_DAMAGE',threshold:null}))errors.push('Initial token experiment requires MAXIMUM_DAMAGE.');
 return errors;
}
export function load(p){
 if(!isInitialTokens(p))return prior.load(p);
 const errors=validate(p);if(errors.length)throw new Error(errors.join('\n'));
 const s=physical.load(physicalInput(p));s.initialTokensProfile=true;s.tokens=expandInitialTokens(p.initialTokens,[...Object.keys(s.cards),...s.weapons.map(w=>w.uid)]);return s;
}
export const legalActions=s=>s.initialTokensProfile?physical.legalActions(s):prior.legalActions(s);
export const step=(s,a)=>s.initialTokensProfile?physical.step(s,a):prior.step(s,a);
export const replay=(p,actions)=>actions.reduce(step,load(p));
export const score=s=>s.initialTokensProfile?physical.totalDamage(s):prior.score(s);
export const breakdown=s=>s.initialTokensProfile?{physical:s.physical,arcane:s.arcane??0,damage:physical.totalDamage(s),total:physical.totalDamage(s)}:prior.breakdown(s);
export const outcome=(p,s,maximum)=>isInitialTokens(p)?physical.outcome(p,s,maximum):prior.outcome(p,s,maximum);
