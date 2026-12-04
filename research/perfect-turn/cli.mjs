import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PUZZLES } from './puzzles.mjs';
import { certify, checkCertificate, similarity } from './initial-tokens/validator.mjs';
import {isInitialTokens} from './initial-tokens/registry.mjs';
import {solve} from './initial-tokens/solver.mjs';
import { stable } from './engine.mjs';
const args=process.argv.slice(2),mode=args.shift()??'validate';
if(!['validate','certify','check'].includes(mode))throw new Error('Use validate [puzzle.json], certify, or check.');
const puzzles=args.length?args.map(file=>JSON.parse(readFileSync(file,'utf8'))):PUZZLES;
const ids=puzzles.filter(p=>typeof p?.id==='string').map(p=>p.id);
if(new Set(ids).size!==ids.length)throw new Error('Duplicate puzzle identifiers in collection.');
const preserved=[...JSON.parse(readFileSync(new URL('./evidence/certificates.json',import.meta.url))),...JSON.parse(readFileSync(new URL('./phase-2/certificates.json',import.meta.url))),...JSON.parse(readFileSync(new URL('./phase-3/certificates.json',import.meta.url))),...JSON.parse(readFileSync(new URL('./value/certificates.json',import.meta.url))),...JSON.parse(readFileSync(new URL('./value-infect/certificates.json',import.meta.url)))];
const saved=mode==='check'?[...preserved,...JSON.parse(readFileSync(new URL('./initial-tokens/certificates.json',import.meta.url)))]:[];
const results=puzzles.map(p=>{
  if(mode==='certify'&&!isInitialTokens(p))return preserved.find(c=>c.id===p.id);
  // Check old proofs by re-solving; never issue or write new certificates for frozen inputs.
  const result=mode==='check'&&!isInitialTokens(p)?{id:p?.id??null,...solve(p)}:certify(p);
  if(mode==='check') {
    const old=saved.find(c=>c.id===p.id),errors=checkCertificate(p,old);
    for(const key of ['maximum','states','leaves','optimalCount','solutions','terminalScores']) if(stable(old?.[key])!==stable(result[key]))errors.push(`Changed search evidence: ${key}`);
    if(errors.length)return {...result,status:'INVALID',errors};
  }
  return result;
});
const nearDuplicates=[];
for(let i=0;i<puzzles.length;i++)for(let j=i+1;j<puzzles.length;j++) {
  if(!puzzles[i]?.cards||!puzzles[j]?.cards)continue;
  const overlap=similarity(puzzles[i],puzzles[j]);if(overlap>=0.7)nearDuplicates.push({a:puzzles[i].id,b:puzzles[j].id,cardIdentityJaccard:overlap,review:'Human quality review required; overlap is not proof of duplication.'});
}
if(mode==='certify') {
  if(args.length)throw new Error('External content: use validate and retain its JSON output; certify writes the development collection only.');
  mkdirSync(new URL('./evidence/',import.meta.url),{recursive:true});
  writeFileSync(new URL('./initial-tokens/certificates.json',import.meta.url),JSON.stringify(results.filter((_,i)=>isInitialTokens(puzzles[i])),null,2)+'\n');
  writeFileSync(new URL('./initial-tokens/quality-signals.json',import.meta.url),JSON.stringify({nearDuplicates},null,2)+'\n');
  mkdirSync(new URL('./initial-tokens/puzzles/',import.meta.url),{recursive:true});
  for(const p of puzzles.filter(isInitialTokens))writeFileSync(new URL(`./initial-tokens/puzzles/${p.id}.json`,import.meta.url),JSON.stringify(p,null,2)+'\n');
}
for(const r of results)console.error(`${r.id}: ${r.status} max=${r.maximum??'unproven'}${r.scoreUnit==='value'?' value':''} states=${r.states??0} time=${r.elapsedMs??0}ms`);
console.log(JSON.stringify({results,nearDuplicates},null,2));
if(results.some(r=>r.status!=='VERIFIED'))process.exitCode=1;
