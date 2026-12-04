import * as legacy from './phase-2-baseline/validator.mjs';
import {isRoster} from './registry.mjs';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { stable, replay, validate, totalDamage } from './engine.mjs';
import { solve } from './solver.mjs';
export const hash=value=>createHash('sha256').update(typeof value==='string'?value:stable(value)).digest('hex');
export function implementationHash(p) {
  if(p&&!isRoster(p))return legacy.implementationHash(p);
  return hash([legacy.implementationHash(),...['engine.mjs','solver.mjs','registry.mjs','validator.mjs','puzzle.schema.json','phase-3/engine.mjs','phase-3/validation.mjs','phase-3/permissions.mjs','phase-3/specs.mjs','phase-3/level-b.mjs','phase-3/catalog-data.mjs','phase-2/primitives.mjs'].map(file=>[file,readFileSync(new URL(file,import.meta.url),'utf8')])]);
}
export function certify(p,limits) {
  if(!isRoster(p))return legacy.certify(p,limits);
  const first=solve(p,limits);
  if(first.status!=='VERIFIED')return {id:p?.id??null,inputHash:hash(p),...first,technical:'NOT_CERTIFIED',approval:'PENDING_PO'};
  const second=solve(p,limits);
  const deterministic=({elapsedMs,...s})=>s;
  if(stable(deterministic(first))!==stable(deterministic(second)))throw new Error('Non-reproducible solver result.');
  for(const actions of first.solutions) {
    const a=replay(p,actions),b=replay(p,actions);
    if(!a.terminal || totalDamage(a)!==first.maximum || stable(a)!==stable(b))throw new Error('Reference replay failed.');
  }
  return {id:p.id,inputHash:hash(p),implementationHash:implementationHash(p),versions:p.versions,...first,determinism:'Two exhaustive searches agree; all saved reference traces replay identically.',technical:'CERTIFIED',approval:'PENDING_PO',quality:{...p.quality,distinctTerminalScores:first.terminalScores.length,bestSuboptimalDamage:first.terminalScores.filter(n=>n<first.maximum).at(-1)??null}};
}
export function checkCertificate(p,c) {
  if(!isRoster(p))return legacy.checkCertificate(p,c);
  const errors=validate(p);
  if(!c||c.technical!=='CERTIFIED'||c.status!=='VERIFIED'||!c.complete)errors.push('No complete technical certificate.');
  if(c?.inputHash!==hash(p)||c?.implementationHash!==implementationHash(p)||stable(c?.versions)!==stable(p.versions))errors.push('Stale certificate: content/implementation/version changed.');
  if(!errors.length) for(const actions of c.solutions) {
    try{const s=replay(p,actions);if(!s.terminal||totalDamage(s)!==c.maximum)errors.push('Bad reference solution.');}catch{errors.push('Illegal reference solution.');}
  }
  if(!c?.solutions?.length)errors.push('Missing reference trace.');
  return errors;
}
export function similarity(a,b) {
  const signature=p=>new Set(Object.values(p.cards));
  const x=signature(a),y=signature(b);
  return [...x].filter(v=>y.has(v)).length/new Set([...x,...y]).size;
}
