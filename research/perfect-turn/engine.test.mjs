import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARDS, requiredMechanics } from './registry.mjs';
import { load, step, legalActions, replay, outcome, validate, stable } from './engine.mjs';
import { solve } from './solver.mjs';
import { certify, checkCertificate } from './validator.mjs';
import { LEGACY_PUZZLES as PUZZLES, puzzle } from './puzzles.mjs';
const byId=id=>{const p=PUZZLES.find(p=>p.id===id);assert.ok(p,`Missing regression fixture: ${id}`);return p;};
const simple=(hand,deck=[],arsenal=[],hero='ira-crimson-haze')=>puzzle('unit-fixture',hero,hand,deck,arsenal,'Unit fixture','Small hand-derived reference case.');
const play=(s,predicate)=>{const a=legalActions(s).find(a=>a.kind==='play'&&predicate(a,CARDS[s.cards[a.card]]));assert.ok(a,'Expected legal action');return step(s,a);};
const finish=s=>step(s,{kind:'finish'});
const red='head-jab-red',blue='head-jab-blue';
test('hand-derived two attacks: 3 then (4+Ira1) = 8; reverse order stops at 4',()=>{
 const p=simple([red,'wounding-blow-red']);
 const a=play(load(p),(_,c)=>c.id===red);assert.equal(a.actionPoints,1);assert.equal(a.physical,3);
 const b=play(a,(_,c)=>c.id==='wounding-blow-red');assert.equal(b.physical,8);assert.equal(b.actionPoints,0);
 assert.equal(solve(p).maximum,8);assert.deepEqual(solve(p).terminalScores,[0,3,4,8]);
});
test('AP and RP are independent; blue pitch leaves change and removes the pitched card',()=>{
 const p=simple(['surging-strike-red',blue]);const s=play(load(p),a=>a.pitch[0]==='c2');
 assert.equal(s.resources,1);assert.equal(s.actionPoints,1);assert.deepEqual(s.pitch,['c2']);assert.deepEqual(s.hand,[]);
});
test('reject free pitch, insufficient resources, duplicate payment and overpitch',()=>{
 const p=simple(['leg-tap-red',blue,red]);const s=load(p),a=legalActions(s).find(a=>a.kind==='play'&&a.card==='c1');
 for(const bad of [{kind:'pitch',card:'c2'},{...a,pitch:[]},{...a,pitch:['c2','c2']},{...a,pitch:['c2','c3']},{...a,pitch:['c1']}])assert.throws(()=>step(s,bad),/Illegal/);
 assert.equal(s.physical,0);assert.deepEqual(s.hand,['c1','c2','c3']);
});
test('arsenal is playable but cannot pay resource or additional hand costs',()=>{
 const p=simple(['leg-tap-red'],[],[blue]);assert.ok(!legalActions(load(p)).some(a=>a.card==='c1'));
 assert.ok(legalActions(load(p)).some(a=>a.card==='c2'));
 const q=simple(['enlightened-strike-red'],[],[red]);assert.ok(!legalActions(load(q)).some(a=>a.card==='c1'));
});
test('pitch ordering enumerated only until funded',()=>{
 const p=simple(['surging-strike-red',red,blue,'wounding-blow-red']);const actions=legalActions(load(p)).filter(a=>a.card==='c1');
 assert.ok(actions.some(a=>stable(a.pitch)===stable(['c2','c3'])));
 assert.ok(actions.some(a=>stable(a.pitch)===stable(['c3'])));
 assert.ok(!actions.some(a=>stable(a.pitch)===stable(['c3','c2'])));
});
test('Snatch draws on hit; draw does not restore an AP by itself',()=>{
 const p=simple(['snatch-red'],[red]);const s=play(load(p),()=>true);
 assert.deepEqual(s.hand,['c2']);assert.equal(s.actionPoints,0);assert.equal(s.physical,4);
 assert.ok(s.history[0].events.some(e=>e.type==='hit'));assert.equal(legalActions(s).length,1);
});
test('zero power does not hit or fire on-hit draw (synthetic primitive boundary)',()=>{
 const c=CARDS['snatch-red'],saved=c.power;
 try {c.power=0;const s=play(load(simple(['snatch-red'],[red])),()=>true);assert.equal(s.physical,0);assert.deepEqual(s.hand,[]);assert.ok(!s.history[0].events.some(e=>e.type==='hit'));} finally {c.power=saved;}
});
test('Lead the Charge triggers on the next action including a non-attack',()=>{
 const p=simple(['lead-the-charge-red','nimblism-red',red]);let s=play(load(p),(_,c)=>c.effects.nextActionPoint);
 s=play(s,(_,c)=>c.effects.nextBuff);assert.equal(s.actionPoints,2);assert.equal(s.nextActionPoints,0);
 s=play(s,()=>true);assert.equal(s.physical,6);assert.equal(s.attacks,1);assert.equal(s.actionPoints,2);
});
test('ES bottom is paid before attack-draw; bottom can be drawn from empty deck',()=>{
 const p=simple(['enlightened-strike-red',red]);const s=play(load(p),a=>a.mode==='draw');
 assert.deepEqual(s.hand,['c2']);assert.deepEqual(s.deck,[]);assert.equal(s.physical,5);
 const events=s.history[0].events.map(e=>e.type);assert.ok(events.indexOf('bottom')<events.indexOf('attack-draw'));
});
test('ES supports exactly three modes; power and go again do not combine',()=>{
 const p=simple(['enlightened-strike-red',red]);const actions=legalActions(load(p)).filter(a=>a.kind==='play'&&a.card==='c1');
 assert.deepEqual(actions.map(a=>a.mode),['draw','power','go-again']);
 assert.equal(step(load(p),actions[1]).physical,7);assert.equal(step(load(p),actions[2]).actionPoints,1);
 assert.throws(()=>step(load(p),{...actions[0],mode:'power-and-go-again'}));
});
test('Nimblism persists past ineligible attacks, stacks and consumes once',()=>{
 const p=simple(['lead-the-charge-red','nimblism-red','command-and-conquer-red',blue],[red]);
 let s=play(load(p),(_,c)=>c.effects.nextActionPoint);s=play(s,(_,c)=>c.effects.nextBuff);
 s=play(s,(_,c)=>c.id==='command-and-conquer-red');assert.deepEqual(s.buffs,[3]);assert.equal(s.physical,6);
 // Registry primitive stacking independent of card identity; no per-puzzle exception.
 const q=simple(['nimblism-red','nimblism-red',red]);let t=play(load(q),(_,c)=>c.effects.nextBuff);t=play(t,(_,c)=>c.effects.nextBuff);t=play(t,()=>true);
 assert.equal(t.physical,9);assert.deepEqual(t.buffs,[]);
});
test('Boost counts failed Generic fuel, grants go again only for Mechanologist',()=>{
 const p=simple(['zero-to-sixty-red'],['wounding-blow-red'],[],'dash-inventor-extraordinaire');const s=play(load(p),a=>a.boost);
 assert.equal(s.boosts,1);assert.equal(s.actionPoints,0);assert.deepEqual(s.banish,['c2']);
 const q=simple(['zero-to-sixty-red'],['zipper-hit-blue'],[],'dash-inventor-extraordinaire');assert.equal(play(load(q),a=>a.boost).actionPoints,1);
 assert.ok(!legalActions(load(simple(['zero-to-sixty-red'],[],[],'dash-inventor-extraordinaire'))).some(a=>a.boost));
});
test('Maximum Velocity gate and arsenal support resolve three boosts before payoff',()=>{
 const p=byId('dash-06-velocity-gate');assert.ok(!legalActions(load(p)).some(a=>CARDS[p.cards[a.card]]?.effects.minimumBoosts));
 const result=solve(p);const s=replay(p,result.solutions[0]);assert.equal(s.boosts,3);assert.equal(s.physical,22);assert.ok(s.history.some(h=>h.action.card===p.initial.arsenal[0]));
});
test('neutralized effects are explicit events and have no offensive side effects',()=>{
 const p=simple(['command-and-conquer-red',blue]);const s=play(load(p),(_,c)=>c.id==='command-and-conquer-red');
 assert.equal(s.physical,6);assert.equal(s.history[0].events.filter(e=>e.type==='neutralized').length,2);assert.deepEqual(s.banish,[]);
});
test('combat cards stay on chain until non-attack or finish; graveyard transitions conserve instances',()=>{
 const p=simple([red,'nimblism-red','snatch-red']);let s=play(load(p),(_,c)=>c.id===red);assert.deepEqual(s.chain,['c1']);
 s=play(s,(_,c)=>c.effects.nextBuff);assert.deepEqual(s.chain,[]);assert.deepEqual(s.graveyard,['c1','c2']);
 s=finish(play(s,()=>true));assert.equal(s.graveyard.length,3);assert.deepEqual(s.chain,[]);assert.deepEqual(legalActions(s),[]);assert.throws(()=>step(s,{kind:'finish'}));
});
test('schema rejects unknown, incompatible, unresolved or inconsistent data in every zone',()=>{
 for(const change of [p=>p.versions.engine='future',p=>p.initial.resources=-1,p=>p.initial.hand.push('missing'),p=>p.initial.arsenal.push('c1'),p=>p.setup.dashItem='ignored',p=>p.objective.threshold=5,p=>p.extra=true,p=>p.requiredMechanics=[],p=>p.quality.approval='APPROVED']){
  const p=structuredClone(byId('ira-01-finish-last'));change(p);assert.ok(validate(p).length);
 }
 for(const id of ['scar-for-a-scar-red','pummel-red','demolition-crew-red','overblast-red','unknown-card','zero-to-sixty-red']) {
  const p=simple([id]);assert.ok(validate(p).length,id);assert.equal(solve(p).status,'INVALID');
 }
 assert.ok(validate(simple([red,red,red])).length);assert.ok(validate(null).length);
});
test('solver differentiates invalid, unreachable and truncated from complete verification',()=>{
 const p=structuredClone(byId('ira-01-finish-last'));p.objective={type:'MINIMUM_DAMAGE',threshold:100};
 assert.equal(solve(p).status,'UNSOLVABLE');assert.equal(solve(null).status,'INVALID');
 for(const limits of [{maxStates:1},{maxMs:0},{maxDepth:0}]) {const s=solve(p,limits);assert.equal(s.status,'UNKNOWN-INCOMPLETE');assert.equal(s.maximum,null);assert.equal(s.complete,false);}
});
test('minimum accepts any qualifying sequence, not only a saved optimum',()=>{
 const p=structuredClone(byId('ira-01-finish-last'));p.objective={type:'MINIMUM_DAMAGE',threshold:3};
 const s=finish(play(load(p),(_,c)=>c.id===red));assert.equal(outcome(p,s,9).success,true);
 p.objective={type:'MAXIMUM_DAMAGE',threshold:null};assert.equal(outcome(p,s,9).success,false);
});
test('development minimum puzzle accepts a legal non-optimal ten-damage route',()=>{
 const p=byId('dash-08-neutralized-pressure');let s=play(load(p),(a,c)=>c.id==='zero-to-sixty-red'&&a.boost);
 s=finish(play(s,(_,c)=>c.id==='command-and-conquer-red'));assert.equal(s.physical,10);assert.equal(outcome(p,s,13).success,true);
});
test('every collection certificate replays deterministically and matches fresh exhaustive searches',()=>{
 const saved=JSON.parse(readFileSync(new URL('./evidence/certificates.json',import.meta.url)));
 assert.equal(saved.length,PUZZLES.length);
 assert.equal(new Set(PUZZLES.map(p=>p.id)).size,PUZZLES.length);
 for(const p of PUZZLES) {
  const certificate=saved.find(c=>c.id===p.id);assert.ok(certificate,`Missing certificate: ${p.id}`);
  assert.deepEqual(validate(p),[]);assert.equal(solve(p).maximum,certificate.maximum);assert.deepEqual(checkCertificate(p,certificate),[]);
  const cert=certify(p);assert.equal(cert.status,'VERIFIED');assert.equal(cert.maximum,certificate.maximum);
  assert.equal(stable(replay(p,cert.solutions[0])),stable(replay(p,cert.solutions[0])));
 }
});
test('development maxima stay fixed independently of collection size and ordering',()=>{
 const expected={
  'ira-01-finish-last':9,'ira-02-blue-budget':14,'ira-03-borrowed-tempo':11,'ira-04-strike-fork':14,
  'dash-05-mixed-fuel':9,'dash-06-velocity-gate':22,'dash-07-draw-or-burn':13,'dash-08-neutralized-pressure':13,
 };
 for(const [id,maximum] of Object.entries(expected))assert.equal(solve(byId(id)).maximum,maximum,id);
});
test('numeric IDs fail schema validation and cannot receive a certificate',()=>{
 const p=structuredClone(byId('ira-01-finish-last'));p.id=9;
 assert.ok(validate(p).includes('Invalid identity/version.'));
 assert.equal(solve(p).status,'INVALID');assert.equal(certify(p).status,'INVALID');
});
test('inherited hero keys return INVALID instead of throwing',()=>{
 for(const hero of ['constructor','__proto__','toString',null,9]) {
  const p=structuredClone(byId('ira-01-finish-last'));p.hero=hero;
  assert.ok(validate(p).length);assert.equal(solve(p).status,'INVALID');assert.equal(certify(p).status,'INVALID');
 }
});
test('behavior or puzzle changes invalidate certificates; copied claims cannot certify',()=>{
 const p=byId('ira-01-finish-last'),c=certify(p);assert.deepEqual(checkCertificate(p,c),[]);
 const changed=structuredClone(p);changed.initial.hand.reverse();assert.ok(checkCertificate(changed,c).length);
 assert.ok(checkCertificate(p,{...c,implementationHash:'stale'}).length);
 assert.ok(checkCertificate(p,{...c,maximum:999}).length);
 assert.ok(checkCertificate(p,{...c,complete:false}).length);
});
