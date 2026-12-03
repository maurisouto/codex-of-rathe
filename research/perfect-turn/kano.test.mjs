import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { puzzle, LEGACY_PUZZLES as PUZZLES } from './puzzles.mjs';
import { load, step, legalActions, replay, totalDamage, outcome, validate, stable } from './engine.mjs';
import { solve } from './solver.mjs';
const make=(hand,deck=[],arsenal=[])=>puzzle('kano-unit','kano-dracai-of-aether',hand,deck,arsenal,'Focused timing','Hand-derived, bounded reference.');
const act=(s,kind,fields={})=>{
  const action=legalActions(s).find(a=>a.kind===kind&&Object.entries(fields).every(([key,v])=>stable(a[key])===stable(v)));
  assert.ok(action,`${kind}: ${JSON.stringify(fields)}`);return step(s,action);
};
test('Kano is instant: responds to a pending action at AP0, LIFO resolution, arcane is not a hit',()=>{
 const p=make(['zap-red','voltic-bolt-blue'],['zap-red']);let s=act(load(p),'play',{card:'c1'});
 assert.equal(s.actionPoints,0);assert.equal(s.arcane,0);assert.ok(!legalActions(s).some(a=>a.kind==='finish'));
 s=act(s,'kano');assert.equal(s.resources,0);assert.equal(s.stack.length,2);
 s=act(s,'resolve',{banish:true});assert.deepEqual(s.instantPermissions,['c3']);
 s=act(s,'play',{card:'c3'});assert.equal(s.actionPoints,0);assert.ok(!s.banish.includes('c3'));assert.deepEqual(s.instantPermissions,[]);
 s=act(s,'resolve');assert.equal(s.arcane,3);assert.equal(s.stack.length,1);
 s=act(s,'resolve');assert.equal(s.arcane,6);assert.equal(s.physical,0);assert.equal(totalDamage(s),6);
 assert.ok(!s.history.flatMap(h=>h.events).some(e=>e.type==='hit'));
 assert.ok(!legalActions(s).some(a=>a.card==='c3'));assert.equal(solve(p).maximum,6);
});
test('Kano looks on resolution, may decline and grants no permission for an empty deck',()=>{
 const p=make(['zap-blue','scalding-rain-blue'],['zap-red','zap-yellow']);let s=act(load(p),'kano');s=act(s,'kano');
 s=act(s,'resolve',{banish:false});assert.deepEqual(s.deck,['c3','c4']);assert.deepEqual(s.instantPermissions,[]);
 s=act(s,'resolve',{banish:true});assert.deepEqual(s.banish,['c3']);assert.deepEqual(s.deck,['c4']);
 let empty=act(load(make(['zap-blue'])),'kano');assert.ok(!legalActions(empty).some(a=>a.kind==='resolve'&&a.banish));empty=act(empty,'resolve');
 assert.deepEqual(empty.instantPermissions,[]);assert.equal(empty.resources,0);
});
test('non-attack check is enforced at ability resolution (synthetic unsupported-combat boundary)',()=>{
 let s=load(make(['zap-blue'],['zap-red']));s.cards.c2='wounding-blow-red';s=act(s,'kano');
 assert.ok(!legalActions(s).some(a=>a.kind==='resolve'&&a.banish));s=act(s,'resolve');assert.deepEqual(s.deck,['c2']);
});
test('instant permission does not waive printed RP cost or allow hand cards at instant speed',()=>{
 let s=act(load(make(['zap-blue'],['voltic-bolt-red'])),'kano');s=act(s,'resolve',{banish:true});
 assert.ok(!legalActions(s).some(a=>a.card==='c2'));
 let paid=act(load(make(['zap-blue','scalding-rain-blue'],['voltic-bolt-red'])),'kano',{pitch:['c1']});paid=act(paid,'resolve',{banish:true});
 paid=act(paid,'play',{card:'c3'});assert.equal(paid.resources,1);assert.equal(paid.actionPoints,1);
 const hand=act(load(make(['zap-red','zap-yellow'])),'play',{card:'c1'});
 assert.ok(!legalActions(hand).some(a=>a.card==='c2'));
});
test('Aether Flare attaches only to a card announced after the amplifier resolves',()=>{
 const p=make(['aether-flare-red','voltic-bolt-blue','scalding-rain-blue'],['zap-red']);
 function line(early){let s=act(load(p),'play',{card:'c1',pitch:['c2']});if(!early)s=act(s,'resolve');s=act(s,'kano',{pitch:['c3']});s=act(s,'resolve',{banish:true});s=act(s,'play',{card:'c4'});s=act(s,'resolve');if(early)s=act(s,'resolve');return s;}
 assert.equal(line(true).arcane,6);assert.deepEqual(line(true).arcaneBuffs,[3]);
 assert.equal(line(false).arcane,9);assert.deepEqual(line(false).arcaneBuffs,[]);
});
test('banked permissions can reverse deck order; casting too soon does not retroactively gain a buff',()=>{
 const p=PUZZLES.find(p=>p.id==='kano-15-bank-the-permission');let s=act(load(p),'kano',{pitch:['c2']});s=act(s,'resolve',{banish:true});
 s=act(s,'kano',{pitch:['c3']});s=act(s,'resolve',{banish:true});assert.deepEqual(s.instantPermissions,['c5','c6']);
 s=act(s,'play',{card:'c5',pitch:['c4']});s=act(s,'play',{card:'c6'});s=act(s,'resolve');s=act(s,'resolve');
 assert.equal(s.arcane,4);assert.deepEqual(s.arcaneBuffs,[3,1]);s=act(s,'play',{card:'c1'});s=act(s,'resolve');assert.equal(s.arcane,11);
});
test('separate damage pools sum for both objectives, not physical-only comparison',()=>{
 const p=make(['zap-red']);const s={...load(p),physical:4,arcane:6,terminal:true};assert.equal(totalDamage(s),10);
 assert.equal(outcome(p,s,10).success,true);p.objective={type:'MINIMUM_DAMAGE',threshold:10};assert.equal(outcome(p,s,999).success,true);
});
test('Kano profile rejects unsupported spells, combat cards and mismatched versions',()=>{
 for(const id of ['aether-wildfire-red','wounding-blow-red','nimblism-red'])assert.ok(validate(make([id])).length,id);
 const p=make(['zap-red']);p.versions={...p.versions,schema:'1'};assert.equal(solve(p).status,'INVALID');
});
test('all twelve previous puzzle inputs, maxima and action traces remain unchanged',()=>{
 const before=JSON.parse(execFileSync('git',['show','0b4088ec4a74189abd48cf706f72e642e205f281:research/perfect-turn/evidence/certificates.json'],{encoding:'utf8'}));
 const current=JSON.parse(readFileSync(new URL('./evidence/certificates.json',import.meta.url)));
 for(const old of before){const now=current.find(c=>c.id===old.id);for(const key of ['inputHash','maximum','states','leaves','solutions'])assert.equal(stable(now[key]),stable(old[key]),`${old.id}: ${key}`);}
});
test('optional maxima match independent hand sums and all reference replays terminate',()=>{
 // 13: 3+3+2=8. 14: 3+(3+3)+(3+6)=18. 15: 3+(1+3)+(3+4)=14.
 const expected={'kano-13-beyond-one-action':8,'kano-14-flare-cascade':18,'kano-15-bank-the-permission':14};
 const certs=JSON.parse(readFileSync(new URL('./evidence/certificates.json',import.meta.url)));
 for(const [id,maximum] of Object.entries(expected)){
  const p=PUZZLES.find(p=>p.id===id),c=certs.find(c=>c.id===id);assert.equal(c.maximum,maximum);
  for(const actions of c.solutions){const s=replay(p,actions);assert.equal(totalDamage(s),maximum);assert.equal(s.terminal,true);assert.equal(s.stack.length,0);}
 }
 const p=PUZZLES.find(p=>p.id==='kano-13-beyond-one-action');const truncated=solve(p,{maxDepth:2});assert.equal(truncated.status,'UNKNOWN-INCOMPLETE');assert.equal(truncated.maximum,null);
});
