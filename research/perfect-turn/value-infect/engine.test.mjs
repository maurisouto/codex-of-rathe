import{test}from'node:test';
import assert from'node:assert/strict';
import{readFileSync}from'node:fs';
import{execFileSync}from'node:child_process';
import{cards as catalog}from'@flesh-and-blood/cards';
import * as prior from'../engine.mjs';
import{ROSTER_PUZZLES}from'../phase-3/puzzles.mjs';
import{PUZZLES}from'../puzzles.mjs';
import{CARDS,TOKEN_VALUE,requiredMechanics,isInfect}from'./registry.mjs';
import{INFECT_PUZZLES,infectPuzzle}from'./puzzles.mjs';
import{load,step,legalActions,replay,totalDamage,score,breakdown,validate,outcome,stable}from'./engine.mjs';
import{solve}from'./solver.mjs';
import{certify,checkCertificate}from'./validator.mjs';
const p=INFECT_PUZZLES[0],cert=JSON.parse(readFileSync(new URL('./certificates.json',import.meta.url)))[0];
const allEvents=s=>s.history.flatMap(h=>h.events);
function act(s,kind,fields={}){const a=legalActions(s).find(a=>a.kind===kind&&Object.entries(fields).every(([k,v])=>stable(a[k])===stable(v)));assert.ok(a,JSON.stringify({kind,fields}));return step(s,a);}
const play=(s,card)=>act(s,'play',{card,pitch:[],boost:false,crank:false});

test('Infect variants match exact pinned functionalText and stats; Bloodrot is opponent-future ASSUMED value',()=>{
 for(const [id,pitch,power]of[['infect-red',1,3],['infect-yellow',2,2],['infect-blue',3,1]]){
  const c=CARDS[id],source=catalog.find(c=>c.cardIdentifier===id);assert.equal(c.text,source.functionalText);assert.deepEqual([c.cost,c.pitch,c.power],[0,pitch,power]);assert.ok(c.classes.includes('Assassin'));assert.ok(c.legalHeroes.includes('Arakni'));assert.equal(c.effects.bloodrot,true);assert.equal(c.status,'SUPPORTED');
 }
 assert.equal(CARDS['bloodrot-pox'].text,catalog.find(c=>c.cardIdentifier==='bloodrot-pox').functionalText);assert.equal(CARDS['bloodrot-pox'].abilities[0].classification,'ASSUMED');assert.equal(TOKEN_VALUE['bloodrot-pox'].weight,2);assert.equal(TOKEN_VALUE['bloodrot-pox'].assumption,'opponent-does-not-pay');
 for(const type of['might','gold','golden-cog'])assert.equal(TOKEN_VALUE[type].weight,1);assert.ok(!Object.hasOwn(CARDS,'bloodroot-pox'));
});

test('each positive Infect hit creates one opponent-controlled Pox, never immediate damage or own-turn resolution',()=>{
 for(const id of['infect-red','infect-yellow','infect-blue']){
  let s=play(load(infectPuzzle('unit-infect',[id])),'c1');assert.equal(totalDamage(s),CARDS[id].power);assert.equal(score(s),CARDS[id].power+2);assert.equal(s.actionPoints,1);assert.equal(s.tokens.length,1);assert.equal(s.tokens[0].controller,'opponent');assert.equal(s.tokens[0].card,'bloodrot-pox');assert.equal(s.valueGenerated['bloodrot-pox'],1);
  assert.equal(allEvents(s).filter(e=>e.type==='create-token').length,1);assert.equal(allEvents(s).filter(e=>e.type==='assumed-future-damage').length,1);assert.ok(!legalActions(s).some(a=>/pox|opponent/.test(a.kind)));
  s=act(s,'finish');assert.equal(totalDamage(s),CARDS[id].power);assert.equal(score(s),CARDS[id].power+2);assert.equal(s.tokens.length,1);
 }
});

test('zero-power hit failure creates no Pox; multiple actual hits have independent tokens but first-stealth GA remains once',()=>{
 let zero=load(infectPuzzle('unit-zero',['infect-red']));zero.buffs=[{filter:'any',power:-3}];zero=play(zero,'c1');assert.equal(totalDamage(zero),0);assert.equal(zero.tokens.length,0);assert.equal(zero.valueGenerated['bloodrot-pox'],0);
 let s=load(infectPuzzle('unit-two',['infect-red','infect-red']));s=play(s,'c1');assert.equal(s.actionPoints,1);s=play(s,'c2');assert.equal(s.actionPoints,0);assert.equal(s.tokens.length,2);assert.equal(new Set(s.tokens.map(t=>t.uid)).size,2);assert.equal(score(s),10);assert.equal(totalDamage(s),6);
});

test('canonical tradeoff is strict: 10 pure damage without Pox versus 9 damage + one Pox = 11 value',()=>{
 const d=solve({...p,objective:{type:'MAXIMUM_DAMAGE',threshold:null}}),v=solve(p);assert.equal(d.status,'VERIFIED');assert.equal(d.maximum,10);assert.equal(v.maximum,11);assert.equal(v.status,'VERIFIED');assert.equal(d.scoreUnit,'damage');
 for(const t of d.solutions){const s=replay({...p,objective:{type:'MAXIMUM_DAMAGE',threshold:null}},t);assert.equal(totalDamage(s),10);assert.equal(s.valueGenerated['bloodrot-pox'],0);assert.ok(t.some(a=>a.kind==='weapon'));}
 for(const t of v.solutions){const s=replay(p,t);assert.deepEqual([totalDamage(s),breakdown(s).tokenValue,score(s)],[9,2,11]);assert.ok(outcome(p,s,11).success);assert.ok(!outcome(p,s,10).success);assert.equal(s.tokens[0].controller,'opponent');}
});

test('complete tree enumeration independently checks frontier, creation ledger and absence of duplicated projected damage',()=>{
 const best=new Map();let max=-1;
 function visit(s){const actualPox=allEvents(s).filter(e=>e.type==='create-token'&&e.card==='bloodrot-pox').length;assert.equal(s.valueGenerated['bloodrot-pox'],actualPox);if(s.terminal){const damage=totalDamage(s);assert.equal(score(s),damage+2*actualPox);best.set(actualPox,Math.max(best.get(actualPox)??-1,damage));max=Math.max(max,score(s));return;}for(const a of legalActions(s))visit(step(s,a));}
 visit(load(p));assert.deepEqual([...best.entries()].sort(),[[0,10],[1,9]]);assert.equal(max,cert.maximum);
});

test('shared Arakni behavior agrees with frozen Phase III on all saved old Arakni solutions',()=>{
 const saved=JSON.parse(readFileSync(new URL('../phase-3/certificates.json',import.meta.url)));
 for(const old of ROSTER_PUZZLES.filter(p=>p.hero==='arakni-solitary-confinement')){
  const q={...structuredClone(old),versions:p.versions,setup:p.setup,objective:{type:'MAXIMUM_DAMAGE',threshold:null}};q.requiredMechanics=requiredMechanics(q);
  for(const t of saved.find(c=>c.id===old.id).solutions){let a=load(q),b=prior.load(old);for(const action of t){assert.deepEqual(legalActions(a),prior.legalActions(b));a=step(a,action);b=prior.step(b,action);const{infectProfile,valueProfile,valueGenerated,...same}=a;assert.deepEqual(same,b);}}
 }
});

test('new profile rejects other heroes, missing opponent-no-payment assumption, old weights, initial Pox and unsupported cards',()=>{
 for(const change of[q=>q.hero='uzuri',q=>q.hero='kassai',q=>q.setup.assumptions=[],q=>q.versions={...q.versions,registry:'value-weights-0.1'},q=>q.initial.tokens=[{uid:'t1',card:'bloodrot-pox',steam:0,controller:'opponent'}],q=>q.cards.c2='bloodroot-pox',q=>q.objective.threshold=1]){const q=structuredClone(p);change(q);assert.ok(validate(q).length);assert.equal(solve(q).status,'INVALID');}
 const old={...structuredClone(p),versions:ROSTER_PUZZLES[0].versions,setup:{assumptions:[]}};assert.ok(prior.validate(old).length);assert.deepEqual(validate(p),[]);
});

test('cutoff value proofs remain incomplete; current proofs bind weights, assumptions, traces and score breakdowns',()=>{
 for(const limits of[{maxStates:1},{maxMs:0},{maxDepth:1}]){const r=certify(p,limits);assert.equal(r.status,'UNKNOWN-INCOMPLETE');assert.equal(r.maximum,null);assert.equal(r.technical,'NOT_CERTIFIED');}
 assert.deepEqual(checkCertificate(p,cert),[]);const c=certify(p);for(const k of['maximum','states','leaves','solutions','referenceBreakdowns'])assert.deepEqual(c[k],cert[k]);
 for(const change of[c=>c.maximum++,c=>c.referenceBreakdowns[0].tokenValue++,c=>c.scoreUnit='damage',c=>c.solutions[0]=[{kind:'finish'}]]){const bad=structuredClone(cert);change(bad);assert.ok(checkCertificate(p,bad).length);}
});

test('only one Infect puzzle is added; all 69 old JSON inputs and four certificate files remain byte-identical',()=>{
 const old=PUZZLES.filter(q=>Number(q.versions.schema)<=5);assert.equal(old.length,69);assert.equal(INFECT_PUZZLES.length,1);assert.equal(PUZZLES.filter(q=>Number(q.versions.schema)<=6).length,old.length+INFECT_PUZZLES.length);
 const paths=['evidence/certificates.json','phase-2/certificates.json','phase-3/certificates.json','value/certificates.json'];const cs=paths.flatMap(f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url))));
 const files=[...paths,...cs.map(c=>(c.versions.schema==='5'?'value/puzzles/':c.versions.schema==='4'?'phase-3/puzzles/':c.versions.schema==='3'?'phase-2/puzzles/':'puzzles/')+c.id+'.json')];
 for(const f of files)assert.equal(readFileSync(new URL('../'+f,import.meta.url),'utf8'),execFileSync('git',['show','c5989ad:research/perfect-turn/'+f],{encoding:'utf8'}),f);
 for(const q of old)assert.deepEqual(checkCertificate(q,cs.find(c=>c.id===q.id)),[]);
});
