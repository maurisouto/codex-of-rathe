import{test}from'node:test';
import assert from'node:assert/strict';
import{readFileSync}from'node:fs';
import{execFileSync}from'node:child_process';
import{PUZZLES}from'../puzzles.mjs';
import{INITIAL_TOKEN_PUZZLES,tokenPuzzle}from'./puzzles.mjs';
import{INITIAL_TOKEN_TYPES,isInitialTokens,requiredMechanics}from'./registry.mjs';
import{expandInitialTokens,validateInitialTokens}from'./initial-tokens.mjs';
import{load,step,legalActions,replay,totalDamage,score,validate,outcome,stable}from'./engine.mjs';
import{solve}from'./solver.mjs';
import{certify,checkCertificate}from'./validator.mjs';
const p=INITIAL_TOKEN_PUZZLES[0],cert=JSON.parse(readFileSync(new URL('./certificates.json',import.meta.url)))[0];
const events=s=>s.history.flatMap(h=>h.events);
function action(s,kind,fields={}){const a=legalActions(s).find(a=>a.kind===kind&&Object.entries(fields).every(([k,v])=>stable(a[k])===stable(v)));assert.ok(a,JSON.stringify({kind,fields}));return a;}
const act=(s,kind,fields={})=>step(s,action(s,kind,fields));
const play=(s,card,pitch=[])=>act(s,'play',{card,pitch,boost:false,crank:false});

test('initial token declaration deterministically expands unique real instances, avoids card/weapon UID collisions and emits no creation',()=>{
 assert.deepEqual(validateInitialTokens([{type:'gold',count:2}]),[]);const entries=[{type:'gold',count:2}],occupied=['initial-token-1','w1','c1'];
 const a=expandInitialTokens(entries,occupied),b=expandInitialTokens(entries,occupied);assert.deepEqual(a,b);assert.equal(new Set(a.map(t=>t.uid)).size,2);assert.ok(a.every(t=>!occupied.includes(t.uid)&&t.card==='gold'&&t.controller==='player'));
 const s=load(p);assert.equal(s.tokens.length,1);assert.equal(s.history.length,0);assert.equal(s.tokenSerial,0);assert.equal(s.drawn,0);assert.equal(totalDamage(s),0);assert.equal(s.valueProfile,undefined);assert.ok(!Object.hasOwn(p.initial,'tokens'));
});

test('Gold setup is reusable across heroes; the draw discount belongs to Kassai, not to Gold',()=>{
 const other=tokenPuzzle('unit-arakni-gold','arakni-solitary-confinement',['wounding-blow-blue'],['wounding-blow-red'],[],[{type:'gold',count:1}]);assert.deepEqual(validate(other),[]);
 let s=load(other);s=act(s,'gold',{pitch:['c1']});assert.equal(s.drawn,1);assert.equal(s.resources,1);assert.ok(!legalActions(s).some(a=>a.kind==='weapon'&&a.pitch.length===0));s=act(s,'weapon',{weapon:'w1',pitch:['c2']});assert.equal(s.resources,0);assert.equal(s.physical,1);
 const q=tokenPuzzle('unit-kassai-gold','kassai',['wounding-blow-blue'],['wounding-blow-red'],[],[{type:'gold',count:1}]);let k=load(q);
 assert.ok(legalActions(k).filter(a=>a.kind==='weapon').every(a=>a.pitch.length===1));k=act(k,'gold',{pitch:['c1']});assert.equal(k.resources,1);assert.equal(k.drawn,1);assert.equal(k.tokens.length,0);
 k=act(k,'weapon',{weapon:'w1',pitch:[]});assert.equal(k.resources,1);assert.equal(k.weapons[0].used,true);assert.equal(k.weapons[1].used,false);assert.ok(!legalActions(k).some(a=>a.kind==='weapon'&&a.weapon==='w1'));
});

test('destroying initial Gold with an empty library pays two but causes no draw and no sword discount',()=>{
 let s=load(tokenPuzzle('unit-no-gold-draw','kassai',['wounding-blow-blue'],[],[],[{type:'gold',count:1}]));s=act(s,'gold',{pitch:['c1']});assert.equal(s.resources,1);assert.equal(s.drawn,0);assert.equal(s.tokens.length,0);
 s=act(s,'weapon',{weapon:'w1',pitch:[]});assert.equal(s.resources,0);assert.equal(totalDamage(s),2);assert.equal(events(s).filter(e=>e.type==='draw').length,0);assert.equal(events(s).filter(e=>e.type==='create-token').length,0);
});

test('winning sequence uses Gold, two independently activated free Swords and a real card attack after both',()=>{
 const r=solve(p);assert.equal(r.status,'VERIFIED');assert.equal(r.maximum,14);assert.equal(r.scoreUnit,'damage');
 for(const t of r.solutions){const s=replay(p,t);assert.equal(score(s),14);assert.equal(s.drawn,1);assert.equal(s.tokens.length,0);assert.equal(s.weapons.filter(w=>w.used).length,2);assert.ok(outcome(p,s,14).success);
  assert.equal(t[0].kind,'gold');const swords=t.map((a,i)=>a.kind==='weapon'&&a.ability==='attack'?i:-1).filter(i=>i>=0);assert.equal(swords.length,2);assert.ok(t.some((a,i)=>i>swords[1]&&a.kind==='play'&&a.card==='c3'));
  assert.deepEqual(events(s).filter(e=>e.type==='damage').map(e=>e.amount),[5,5,4]);assert.equal(events(s).filter(e=>e.type==='create-token').length,0);
 }
});

test('stacking both Driving Blades does not duplicate Go Again; two swords then lose the final attack',()=>{
 let s=load(p);s=act(s,'gold',{pitch:['c4']});s=play(s,'c1',['c5']);s=play(s,'c2');s=act(s,'weapon',{weapon:'w1',pitch:[]});assert.equal(s.physical,8);assert.equal(s.actionPoints,1);
 s=act(s,'weapon',{weapon:'w2',pitch:[]});assert.equal(s.physical,10);assert.equal(s.actionPoints,0);assert.ok(!legalActions(s).some(a=>a.kind==='play'));s=act(s,'finish');assert.equal(totalDamage(s),10);assert.ok(!outcome(p,s,14).success);
});

test('late Gold and spending a Sword before any Go Again are legal but lose continuation',()=>{
 let s=play(load(p),'c1',['c4']);s=act(s,'gold',{pitch:['c3']});s=play(s,'c2',['c5']);s=act(s,'weapon',{weapon:'w1',pitch:[]});s=act(s,'weapon',{weapon:'w2',pitch:[]});assert.equal(totalDamage(act(s,'finish')),10);
 let first=act(load(p),'weapon',{weapon:'w1',pitch:['c4']});assert.equal(first.physical,2);assert.equal(first.actionPoints,0);assert.ok(!legalActions(first).some(a=>a.kind==='gold'));assert.ok(!outcome(p,act(first,'finish'),14).success);
});

test('exhaustive full-tree traversal independently confirms optimum and lower bounds when Gold or extension is omitted',()=>{
 let best=-1,withoutGold=-1,withoutBlade=-1;
 function visit(s){if(s.terminal){const d=totalDamage(s),t=s.history.map(h=>h.action);best=Math.max(best,d);if(!t.some(a=>a.kind==='gold'))withoutGold=Math.max(withoutGold,d);if(!t.some(a=>a.kind==='play'&&['c1','c2'].includes(a.card)))withoutBlade=Math.max(withoutBlade,d);return;}for(const a of legalActions(s))visit(step(s,a));}
 visit(load(p));assert.equal(best,14);assert.ok(withoutGold<best);assert.ok(withoutBlade<best);
});

test('generic format rejects bad counts, duplicate/unknown types, inherited names, extra fields and unresolved startup token mechanics',()=>{
 for(const entries of [null,'gold',[{type:'gold',count:0}],[{type:'gold',count:3}],[{type:'gold',count:1.5}],[{type:'gold',count:'1'}],[{type:'constructor',count:1}],[{type:'might',count:1}],[{type:'golden-cog',count:1}],[{type:'gold',count:1,controller:'opponent'}],[{type:'gold',count:1},{type:'gold',count:1}]]){
  const q=structuredClone(p);q.initialTokens=entries;assert.ok(validate(q).length);assert.equal(solve(q).status,'INVALID');
 }
 const q=structuredClone(p);q.initial.tokens=[];assert.equal(solve(q).status,'INVALID');const v=structuredClone(p);v.objective.type='MAXIMUM_VALUE';assert.equal(solve(v).status,'INVALID');assert.equal(INITIAL_TOKEN_TYPES.might.classification,'UNSUPPORTED');
});

test('token setup remains finite and proof-bound; cutoffs never certify a maximum and forged proofs are rejected',()=>{
 assert.equal(cert.limits.maxDepth,40*Object.keys(p.cards).length+80);assert.deepEqual(checkCertificate(p,cert),[]);
 for(const limits of [{maxStates:1},{maxMs:0},{maxDepth:1}]){const r=certify(p,limits);assert.equal(r.status,'UNKNOWN-INCOMPLETE');assert.equal(r.maximum,null);}
 const c=certify(p);for(const key of['maximum','states','leaves','solutions'])assert.deepEqual(c[key],cert[key]);const altered=structuredClone(p);altered.initialTokens[0].count=2;altered.requiredMechanics=requiredMechanics(altered);assert.ok(checkCertificate(altered,cert).length);
 const bad=structuredClone(cert);bad.maximum++;assert.ok(checkCertificate(p,bad).length);
});

test('only one damage puzzle is added; all 70 previous inputs and five certificate files remain byte-identical',()=>{
 const old=PUZZLES.filter(q=>!isInitialTokens(q));assert.equal(old.length,70);assert.equal(INITIAL_TOKEN_PUZZLES.length,1);assert.equal(PUZZLES.length,old.length+1);
 const paths=['evidence/certificates.json','phase-2/certificates.json','phase-3/certificates.json','value/certificates.json','value-infect/certificates.json'];const cs=paths.flatMap(f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url))));
 const files=[...paths,...cs.map(c=>(c.versions.schema==='6'?'value-infect/puzzles/':c.versions.schema==='5'?'value/puzzles/':c.versions.schema==='4'?'phase-3/puzzles/':c.versions.schema==='3'?'phase-2/puzzles/':'puzzles/')+c.id+'.json')];
 for(const f of files)assert.equal(readFileSync(new URL('../'+f,import.meta.url),'utf8'),execFileSync('git',['show','ea09a37:research/perfect-turn/'+f],{encoding:'utf8'}),f);
 for(const q of old)assert.deepEqual(checkCertificate(q,cs.find(c=>c.id===q.id)),[]);
});
