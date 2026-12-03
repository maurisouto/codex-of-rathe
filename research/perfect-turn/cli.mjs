import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PUZZLES } from './puzzles.mjs';
import { certify, checkCertificate, similarity } from './validator.mjs';
import { stable } from './engine.mjs';
const args=process.argv.slice(2),mode=args.shift()??'validate';
if(!['validate','certify','check'].includes(mode))throw new Error('Use validate [puzzle.json], certify, or check.');
const puzzles=args.length?args.map(file=>JSON.parse(readFileSync(file,'utf8'))):PUZZLES;
const saved=mode==='check'?JSON.parse(readFileSync(new URL('./evidence/certificates.json',import.meta.url))):[];
const results=puzzles.map(p=>{
  const result=certify(p);
  if(mode==='check') {
    const old=saved.find(c=>c.id===p.id),errors=checkCertificate(p,old);
    for(const key of ['maximum','states','leaves','optimalCount','solutions','terminalScores']) if(stable(old?.[key])!==stable(result[key]))errors.push(`Changed search evidence: ${key}`);
    if(errors.length)return {...result,status:'INVALID',errors};
  }
  return result;
});
const nearDuplicates=[];
for(let i=0;i<puzzles.length;i++)for(let j=i+1;j<puzzles.length;j++) {
  const overlap=similarity(puzzles[i],puzzles[j]);if(overlap>=0.7)nearDuplicates.push({a:puzzles[i].id,b:puzzles[j].id,cardIdentityJaccard:overlap,review:'Human quality review required; overlap is not proof of duplication.'});
}
if(mode==='certify') {
  if(args.length)throw new Error('External content: use validate and retain its JSON output; certify writes the development collection only.');
  mkdirSync(new URL('./evidence/',import.meta.url),{recursive:true});
  writeFileSync(new URL('./evidence/certificates.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
  writeFileSync(new URL('./evidence/quality-signals.json',import.meta.url),JSON.stringify({nearDuplicates},null,2)+'\n');
  for(const p of puzzles)writeFileSync(new URL(`./puzzles/${p.id}.json`,import.meta.url),JSON.stringify(p,null,2)+'\n');
}
for(const r of results)console.error(`${r.id}: ${r.status} max=${r.maximum??'unproven'} states=${r.states??0} time=${r.elapsedMs??0}ms`);
console.log(JSON.stringify({results,nearDuplicates},null,2));
if(results.some(r=>r.status!=='VERIFIED'))process.exitCode=1;
