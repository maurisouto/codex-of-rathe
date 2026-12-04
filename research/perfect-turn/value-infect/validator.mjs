import * as damage from '../value/validator.mjs';
import {readFileSync} from 'node:fs';
import {isInfect} from './registry.mjs';
import {solve} from './solver.mjs';
import {validate,replay,score,stable,breakdown} from './engine.mjs';
export {hash,similarity} from '../value/validator.mjs';
export const implementationHash=p=>!isInfect(p)?damage.implementationHash(p):damage.hash([damage.implementationHash({versions:{schema:'5'},objective:{type:'MAXIMUM_VALUE'}}),...['registry.mjs','catalog-build.mjs','catalog-data.mjs','engine.mjs','physical.mjs','validation.mjs','primitives.mjs','solver.mjs','validator.mjs','puzzle.schema.json'].map(f=>[f,readFileSync(new URL(f,import.meta.url),'utf8')])]);
export function certify(p,limits){
 if(!isInfect(p))return damage.certify(p,limits);
 const first=solve(p,limits);
 if(first.status!=='VERIFIED')return {id:p?.id??null,inputHash:damage.hash(p),...first,technical:'NOT_CERTIFIED',approval:'PENDING_PO'};
 const second=solve(p,limits),withoutTime=({elapsedMs,...r})=>r;
 if(stable(withoutTime(first))!==stable(withoutTime(second)))throw new Error('Non-reproducible value solve.');
 for(const actions of first.solutions){const a=replay(p,actions),b=replay(p,actions);if(!a.terminal||score(a)!==first.maximum||stable(a)!==stable(b))throw new Error('Value replay failed.');}
 return {id:p.id,inputHash:damage.hash(p),implementationHash:implementationHash(p),versions:p.versions,...first,technical:'CERTIFIED',approval:'PENDING_PO',determinism:'Two exhaustive value searches and identical saved replays.',quality:p.quality};
}
export function checkCertificate(p,c){
 if(!isInfect(p))return damage.checkCertificate(p,c);
 const errors=validate(p);
 if(!c||c.technical!=='CERTIFIED'||c.status!=='VERIFIED'||!c.complete)errors.push('No complete value certificate.');
 if(c?.inputHash!==damage.hash(p)||c?.implementationHash!==implementationHash(p)||stable(c?.versions)!==stable(p.versions)||c?.scoreUnit!==(p.objective.type==='MAXIMUM_VALUE'?'value':'damage')||c?.objective!==p.objective.type)errors.push('Stale value certificate/profile.');
 if(!c?.solutions?.length)errors.push('Missing value reference traces.');
 if(!errors.length)for(const [i,t] of c.solutions.entries())try{const s=replay(p,t);if(!s.terminal||score(s)!==c.maximum||stable(breakdown(s))!==stable(c.referenceBreakdowns?.[i]))errors.push('Invalid value reference trace/breakdown.');}catch{errors.push('Illegal value reference trace.');}
 return errors;
}
