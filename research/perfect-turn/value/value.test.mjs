import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as damage from '../engine.mjs';
import {ROSTER_VERSIONS} from '../registry.mjs';
import {DAMAGE_PUZZLES,PUZZLES} from '../puzzles.mjs';
import {VALUE_PUZZLES} from './puzzles.mjs';
import {VALUE_VERSIONS,TOKEN_VALUE,DAMAGE_WEIGHT} from './registry.mjs';
import {load,legalActions,step,replay,score,breakdown,validate,outcome,stable,totalDamage} from './engine.mjs';
import {solve} from './solver.mjs';
import {certify,checkCertificate,hash} from './validator.mjs';
const p=VALUE_PUZZLES[0];
const damagePuzzle=()=>({...structuredClone(p),versions:ROSTER_VERSIONS,objective:{type:'MAXIMUM_DAMAGE',threshold:null}});
const cert=JSON.parse(readFileSync(new URL('./certificates.json',import.meta.url)))[0];

test('Terra has a genuine pitch/weapon versus real discard/boundary tradeoff: 10 damage versus 9 + 2 Might = 11',()=>{
 const pure=solve(damagePuzzle()),value=solve(p);assert.equal(pure.status,'VERIFIED');assert.equal(pure.maximum,10);assert.equal(value.status,'VERIFIED');assert.equal(value.maximum,11);
 for(const t of pure.solutions){const s=damage.replay(damagePuzzle(),t);assert.equal(totalDamage(s),10);assert.equal(s.history.flatMap(h=>h.events).filter(e=>e.type==='create-token').length,0);assert.ok(t.some(a=>a.kind==='weapon'));}
 for(const t of value.solutions){const s=replay(p,t),b=breakdown(s);assert.deepEqual([b.damage,b.tokenValue,b.total],[9,2,11]);assert.equal(b.tokens.find(t=>t.type==='might').count,2);assert.ok(t.some(a=>a.kind==='discard'));assert.ok(t.some(a=>a.kind==='terra-finish'));assert.ok(outcome(p,s,11).success);assert.ok(!outcome(p,s,10).success);}
});

test('independent full tree walk agrees with value solver and ledger is derived only from actual creation events',()=>{
 let best=-1,leaves=0;const frontier=new Map();
 function visit(s){
  const made=s.history.flatMap(h=>h.events).filter(e=>e.type==='create-token');assert.equal(s.valueGenerated.might,made.filter(e=>e.card==='might').length);
  if(s.terminal){leaves++;const actual=totalDamage(s)+made.length;assert.equal(score(s),actual);best=Math.max(best,actual);frontier.set(made.length,Math.max(frontier.get(made.length)??-1,totalDamage(s)));return;}
  for(const a of legalActions(s))visit(step(s,a));
 }
 visit(load(p));assert.ok(leaves>0);assert.equal(best,cert.maximum);assert.deepEqual([...frontier.entries()].sort(),[[0,10],[1,9],[2,9]]);
});

test('value extension adds no legal action, cost, zone or timing change along every saved optimal trace',()=>{
 let d=damage.load(damagePuzzle()),v=load(p);assert.deepEqual(v.valueGenerated,{might:0,gold:0,'golden-cog':0});assert.ok(!outcome(p,v,0).success);
 for(const a of cert.solutions[0]){
  assert.deepEqual(legalActions(v),damage.legalActions(d));v=step(v,a);d=damage.step(d,a);const{valueProfile,valueGenerated,...unchanged}=v;assert.deepEqual(unchanged,d);
 }
 assert.equal(cert.limits.maxDepth,40*Object.keys(p.cards).length+80);
});

test('weights are versioned explicit ACTIVE constants; no residual resources, AP or projected token damage is added',()=>{
 assert.equal(DAMAGE_WEIGHT,1);for(const type of ['might','gold','golden-cog'])assert.deepEqual(TOKEN_VALUE[type],{classification:'ACTIVE',weight:1});assert.ok(Object.isFrozen(TOKEN_VALUE));
 const s=load(p);s.physical=7;s.arcane=2;s.resources=99;s.actionPoints=99;s.valueGenerated={might:1,gold:1,'golden-cog':1};s.tokens=[];
 const b=breakdown(s);assert.equal(b.damage,9);assert.equal(b.tokenValue,3);assert.equal(b.total,12);assert.equal(score(s),12);
 // This is a gross-generation metric: consuming a token does not subtract its creation credit.
 s.tokens=[{uid:'prior',card:'might',steam:0}];s.valueGenerated={might:0,gold:0,'golden-cog':0};assert.equal(score(s),9);
 s.valueGenerated.inertia=1;assert.throws(()=>score(s));
});

test('profile fails closed on other heroes, weight versions, thresholds, malformed identity and unknown effects',()=>{
 for(const change of [q=>q.hero='kayo',q=>q.versions={...VALUE_VERSIONS,registry:'different'},q=>q.objective.threshold=1,q=>q.objective.type='MAXIMUM_DAMAGE',q=>q.id=9,q=>q.cards.c3='inertia']){
  const q=structuredClone(p);change(q);assert.ok(validate(q).length);assert.equal(solve(q).status,'INVALID');
 }
 const old=damagePuzzle();old.objective.type='MAXIMUM_VALUE';assert.equal(solve(old).status,'INVALID');assert.deepEqual(validate(p),[]);
});

test('incomplete value searches never certify an optimum and unreachable minimum damage remains UNSOLVABLE',()=>{
 for(const limits of [{maxStates:1},{maxDepth:1},{maxMs:0}]){const r=certify(p,limits);assert.equal(r.status,'UNKNOWN-INCOMPLETE');assert.equal(r.maximum,null);assert.equal(r.technical,'NOT_CERTIFIED');}
 const q=damagePuzzle();q.objective={type:'MINIMUM_DAMAGE',threshold:99};assert.equal(solve(q).status,'UNSOLVABLE');
});

test('saved value proof includes reproducible score breakdowns and rejects forged score, trace or breakdown',()=>{
 assert.deepEqual(checkCertificate(p,cert),[]);const r=certify(p);for(const key of ['maximum','states','leaves','solutions','referenceBreakdowns','terminalScores'])assert.deepEqual(r[key],cert[key]);
 for(const change of [c=>c.maximum++,c=>c.referenceBreakdowns[0].tokenValue++,c=>c.solutions[0]=[{kind:'finish'}],c=>c.scoreUnit='damage',c=>c.objective='MAXIMUM_DAMAGE']){const c=structuredClone(cert);change(c);assert.ok(checkCertificate(p,c).length);}
 const q=structuredClone(p);q.versions.registry='value-weights-0.2';assert.ok(checkCertificate(q,cert).length);
});

test('exactly one new input; all 68 damage inputs/certificates remain byte-identical and keep their fingerprints',()=>{
 assert.equal(VALUE_PUZZLES.length,1);assert.equal(DAMAGE_PUZZLES.length,68);assert.equal(PUZZLES.filter(p=>Number(p.versions.schema)<=5).length,69);
 const paths=['evidence/certificates.json','phase-2/certificates.json','phase-3/certificates.json'];const cs=paths.flatMap(path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url))));
 const files=[...paths,...cs.map(c=>(c.versions.schema==='4'?'phase-3/puzzles/':c.versions.schema==='3'?'phase-2/puzzles/':'puzzles/')+c.id+'.json')];
 for(const f of files)assert.equal(readFileSync(new URL('../'+f,import.meta.url),'utf8'),execFileSync('git',['show','47a0620:research/perfect-turn/'+f],{encoding:'utf8'}),f);
 for(const q of DAMAGE_PUZZLES){const c=cs.find(c=>c.id===q.id);assert.equal(hash(q),c.inputHash);assert.deepEqual(checkCertificate(q,c),[]);}
});
