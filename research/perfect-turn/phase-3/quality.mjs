import {readFileSync,writeFileSync} from 'node:fs';
import {ROSTER_PUZZLES} from './puzzles.mjs';
import {load,legalActions,step,totalDamage,stable} from '../engine.mjs';
const certificates=JSON.parse(readFileSync(new URL('./certificates.json',import.meta.url)));
const rows=[];
for(const p of ROSTER_PUZZLES){
 const c=certificates.find(c=>c.id===p.id);let best=null,attempts=0;
 // A bounded collection of legal deviation witnesses, not a second optimality solver.
 let prefix=[],start=load(p);
 for(const reference of c.solutions[0].slice(0,3)){
  for(const alternative of legalActions(start).filter(a=>a.kind!=='finish'&&stable(a)!==stable(reference)).slice(0,20)){
   let s=step(start,alternative),trace=[...prefix,alternative];attempts++;
   for(let i=0;i<40*Object.keys(p.cards).length+80&&!s.terminal;i++){
    const actions=legalActions(s);const next=actions.find(a=>a.kind!=='finish')??actions[0];s=step(s,next);trace.push(next);
   }
   const damage=totalDamage(s);if(s.terminal&&damage<(p.objective.type==='MINIMUM_DAMAGE'?p.objective.threshold:c.maximum)&&trace.length>=3&&(!best||damage>best.damage))best={damage,loss:c.maximum-damage,actions:trace};
  }
  start=step(start,reference);prefix.push(reference);
 }
 const referenceState=c.solutions[0].reduce(step,load(p));
 rows.push({id:p.id,technical:'VERIFIED',quality:'PENDING_PO',theme:p.quality.theme,provisionalDifficulty:p.quality.difficulty,maximum:c.maximum,referenceUsesWeapon:c.solutions[0].some(a=>a.kind==='weapon'),referenceUsesHeroActivation:c.solutions[0].some(a=>['hero','kano','puffin','kassai','terra-finish','io-play','uzuri'].includes(a.kind)),createdTokens:referenceState.history.flatMap(h=>h.events).filter(e=>e.type==='create-token').map(e=>e.card),attemptedDeviationWitnesses:attempts,suboptimalWitness:best,scope:'Witness is a whole losing line, not proof that its first deviation alone forces the loss.'});
}
writeFileSync(new URL('./quality.json',import.meta.url),JSON.stringify(rows,null,2)+'\n');
console.log(`${rows.length} quality records; ${rows.filter(r=>r.suboptimalWitness).length} legal losing-line witnesses. Human quality approval remains pending.`);
