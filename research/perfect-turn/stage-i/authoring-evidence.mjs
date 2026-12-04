import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {ROSTER_PUZZLES,puzzle} from '../phase-3/puzzles.mjs';
import {load,step,legalActions,stable,totalDamage} from '../engine.mjs';
import {checkCertificate,similarity} from '../validator.mjs';

const here=new URL('./',import.meta.url);
const certificates=JSON.parse(readFileSync(new URL('../phase-3/certificates.json',import.meta.url)));
function run(p,descriptors){
  let s=load(p);const trace=[];
  for(const [kind,fields={}] of descriptors){
    const action=legalActions(s).find(a=>a.kind===kind&&Object.entries(fields).every(([k,v])=>stable(a[k])===stable(v)));
    assert.ok(action,JSON.stringify({id:p.id,kind,fields}));trace.push(action);s=step(s,action);
  }
  assert.equal(s.terminal,true);return {damage:totalDamage(s),trace};
}
const play=(card,pitch=[],extra={})=>['play',{card,pitch,boost:false,crank:false,...extra}];
const plans=[
 {number:65,maximum:12,losing:9,
  optimum:[play('c3'),play('c5'),['uzuri',{card:'c1'}],['resolve-attack'],play('c2'),play('c4'),['resolve-attack'],['finish']],
  wrong:[play('c2'),play('c3'),play('c5'),['uzuri',{card:'c1'}],['resolve-attack'],play('c4'),['resolve-attack'],['finish']]},
 {number:66,maximum:17,losing:13,
  optimum:[['puffin',{crank:true}],play('c1',[],{crank:true}),play('c2',[],{crank:true}),play('c6'),play('c3'),play('c5',['c4']),['finish']],
  wrong:[play('c6'),play('c1'),play('c2',[],{crank:true}),['puffin',{crank:true}],play('c5',['c4']),['finish']]},
 {number:67,maximum:10,losing:8,
  optimum:[play('c1'),['kassai'],['weapon',{weapon:'w1',pitch:['c4']}],['gold',{pitch:[]}],play('c2'),play('c3',['c5']),['weapon',{weapon:'w2',pitch:[]}],['finish']],
  wrong:[play('c1'),['weapon',{weapon:'w1',pitch:['c4']}],play('c2'),play('c3'),['finish']]},
 {number:68,maximum:13,losing:10,
  optimum:[['discard',{card:'c1'}],['weapon',{weapon:'w1',pitch:['c4']}],play('c2'),play('c6'),play('c3',['c5']),['finish']],
  wrong:[['discard',{card:'c1'}],['weapon',{weapon:'w1',pitch:['c3']}],play('c2'),play('c6'),play('c5'),['finish']]},
];
const rows=plans.map(plan=>{
  const p=ROSTER_PUZZLES.find(p=>p.id.includes(`-${plan.number}-`));
  const c=certificates.find(c=>c.id===p.id);assert.deepEqual(checkCertificate(p,c),[]);
  assert.equal(c.maximum,plan.maximum);
  const optimalWitness=run(p,plan.optimum),losingWitness=run(p,plan.wrong);
  assert.equal(optimalWitness.damage,plan.maximum);assert.equal(losingWitness.damage,plan.losing);
  return {id:p.id,hero:p.hero,accepted:'LEVEL_A_TECHNICAL',quality:'PENDING_PO',inputHash:c.inputHash,implementationHash:c.implementationHash,maximum:c.maximum,states:c.states,elapsedMs:c.elapsedMs,optimalWitness,losingWitness,
    scope:'A complete losing line, not a proof that its first deviation forces a loss.',
    overlapSignals:ROSTER_PUZZLES.filter(q=>q.id!==p.id).map(q=>({id:q.id,jaccard:similarity(p,q)})).filter(r=>r.jaccard>=0.7)};
});
writeFileSync(new URL('authoring.json',here),JSON.stringify({baseline:'4facbd1fc0de3a344696cd0999663188d157c023',independentAuthor:'Codex',puzzleConcepts:4,draftConfigurations:6,accepted:4,rejectedDrafts:2,engineOrRegistryChanges:false,externalAssistance:false,rows},null,2)+'\n');

mkdirSync(new URL('attempts/',here),{recursive:true});
const rejectedPuffin=puzzle('iii-puffin-66-third-crank-is-not-a-draw','puffin',['boom-grenade-red','boom-grenade-red','zero-to-sixty-red','throttle-blue'],['zipper-hit-red','zero-to-sixty-blue'],['lead-the-charge-red'],{gold:1,theme:'Two grenades, one second-Crank draw',explanation:'The Cog and both actual grenades can all Crank, but only the second event draws. Preserve the remaining Mechanologist deck card for Boost, and allocate the blue pitch to the drawn attack and pistol.',difficulty:'advanced'});
const rejectedKayo=puzzle('iii-kayo-68-a-red-draw-bridges-the-cost','kayo',['mighty-windup-yellow','lead-the-charge-red','riled-up-blue','wounding-blow-blue'],['wounding-blow-red'],['snatch-red'],{theme:'A one-resource draw completes the budget',explanation:'Discard Windup for the actual six-power history, preserve a blue pitch, and let Snatch draw the missing red resource before paying for the other attack. Might tokens supply no damage or resources now.',difficulty:'intermediate'});
for(const p of [rejectedPuffin,rejectedKayo])writeFileSync(new URL(`attempts/${p.id}.json`,here),JSON.stringify(p,null,2)+'\n');
console.log(JSON.stringify({accepted:rows.length,maximums:rows.map(r=>r.maximum),losing:rows.map(r=>r.losingWitness.damage),overlaps:rows.map(r=>[r.id,r.overlapSignals])}));
