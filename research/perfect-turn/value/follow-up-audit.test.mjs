import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {CARDS} from '../registry.mjs';
import {puzzle,ROSTER_PUZZLES} from '../phase-3/puzzles.mjs';
import {load,step,legalActions,validate,totalDamage,stable} from '../engine.mjs';
import {PUZZLES} from '../puzzles.mjs';
const events=s=>s.history.flatMap(h=>h.events);
const made=(s,type)=>events(s).filter(e=>e.type==='create-token'&&e.card===type).length;
function act(s,kind,fields={}){
 const a=legalActions(s).find(a=>a.kind===kind&&Object.entries(fields).every(([k,v])=>stable(a[k])===stable(v)));
 assert.ok(a,JSON.stringify({kind,fields}));return step(s,a);
}
const play=(s,card,pitch=[])=>act(s,'play',{card,pitch,boost:false,crank:false});

test('Terra spends exactly one RP and creates one hero Might even with surplus RP; repeats and extra-payment fields are illegal',()=>{
 const p=puzzle('audit-terra-surplus','terra',['earthlore-surge-red','earthlore-surge-blue','brutal-assault-red','wounding-blow-blue']);
 let s=play(load(p),'c1',['c2']);s=play(s,'c3',['c4']);assert.equal(s.resources,2);assert.equal(s.actionPoints,0);
 const a=legalActions(s).find(a=>a.kind==='terra-finish');assert.deepEqual(a,{kind:'terra-finish',pitch:[]});
 for(const resources of [2,99]){
  // 2 RP is reached by the real line above; 99 is an adversarial state-only stress check, not a puzzle setup.
  const before={...structuredClone(s),resources},after=step(before,a);assert.equal(after.resources,resources-1);assert.equal(made(after,'might'),1);
  assert.deepEqual(after.history.at(-1).events.filter(e=>e.type==='pay').map(e=>e.cost),[1]);assert.equal(after.heroUsed,true);assert.equal(after.ending,true);
  assert.deepEqual(legalActions(after),[{kind:'finish'}]);assert.throws(()=>step(after,a));assert.throws(()=>step(before,{...a,count:2}));assert.throws(()=>step(before,{...a,cost:2}));
  assert.equal(made(act(after,'finish'),'might'),1);
 }
});

test('Terra multiple legal pitch choices are alternatives for one payment, never repeatable trigger resolutions',()=>{
 const p=puzzle('audit-terra-payment-alternatives','terra',['earthlore-surge-blue','wounding-blow-red','wounding-blow-yellow','wounding-blow-blue']);
 const s=act(load(p),'weapon',{weapon:'w1',pitch:['c1']});assert.equal(s.resources,0);
 const choices=legalActions(s).filter(a=>a.kind==='terra-finish');assert.equal(choices.length,3);
 for(const a of choices){const after=step(s,a);assert.equal(after.resources,CARDS[s.cards[a.pitch[0]]].pitch-1);assert.equal(made(after,'might'),1);assert.deepEqual(legalActions(after),[{kind:'finish'}]);}
 assert.equal(made(s,'might'),0);
});

test('two independent Windup discards remain legal and distinct from Terra single hero trigger',()=>{
 let s=load(puzzle('audit-terra-independent-sources','terra',['mighty-windup-blue','mighty-windup-yellow','earthlore-surge-blue','wounding-blow-blue']));
 s=act(s,'discard',{card:'c1'});s=act(s,'discard',{card:'c2'});assert.equal(made(s,'might'),2);assert.equal(s.heroUsed,false);assert.equal(s.ending,false);
 s=act(s,'weapon',{weapon:'w1',pitch:['c3']});s=act(s,'terra-finish',{pitch:['c4']});assert.equal(made(s,'might'),3);
 assert.equal(events(s).filter(e=>e.type==='discard').length,2);assert.equal(events(s).filter(e=>e.type==='assumed-prefinish').length,1);assert.deepEqual(legalActions(s),[{kind:'finish'}]);
});

test('Kassai cannot rearm despite enough grave cards for two costs; two weapon hits create at most one Gold',()=>{
 const graveyard=['wounding-blow-red','wounding-blow-red','brutal-assault-red','brutal-assault-red','wounding-blow-yellow','wounding-blow-yellow','brutal-assault-yellow','brutal-assault-yellow'];
 let s=load(puzzle('audit-kassai-once','kassai',['hit-and-run-red','wounding-blow-blue'],[],[],{graveyard}));const a=legalActions(s).find(a=>a.kind==='kassai');s=step(s,a);
 assert.equal(s.heroUsed,true);assert.equal(s.goldPending,true);assert.equal(s.resources,0);assert.equal(s.actionPoints,1);
 assert.equal(s.banish.length,4);for(const color of [1,2]){assert.equal(s.banish.filter(u=>CARDS[s.cards[u]].pitch===color).length,2);assert.equal(s.graveyard.filter(u=>CARDS[s.cards[u]].pitch===color).length,2);}
 assert.ok(!legalActions(s).some(a=>a.kind==='kassai'));assert.throws(()=>step(s,{kind:'kassai',cards:[...s.graveyard]}));
 s=play(s,'c1');s=act(s,'weapon',{weapon:'w1',pitch:['c2']});assert.equal(made(s,'gold'),1);assert.equal(s.goldPending,false);
 s=act(s,'weapon',{weapon:'w2',pitch:[]});assert.equal(made(s,'gold'),1);assert.ok(!legalActions(s).some(a=>a.kind==='kassai'));assert.equal(made(act(s,'finish'),'gold'),1);
});

function legalPool(hero){return Object.values(CARDS).filter(c=>c.status==='SUPPORTED'&&c.types.includes('Action')&&!validate(puzzle('audit-current-pool',hero,[c.id])).length);}
function frontier(p){
 const seen=new Set(),best=new Map();function visit(s){const{history,...state}=s,key=stable(state);if(seen.has(key))return;seen.add(key);
  if(s.terminal){const n=made(s,'gold');assert.ok(n<=1,'More than one Kassai Gold');best.set(n,Math.max(best.get(n)??-1,totalDamage(s)));return;}
  for(const a of legalActions(s))visit(step(s,a));
 }visit(load(p));return [...best.entries()].sort();
}
test('current legal Arakni/Kassai pools contain no card token sources; existing Kassai frontiers do not demonstrate a damage sacrifice for greater value',()=>{
 for(const [hero,count] of [['arakni-solitary-confinement',19],['kassai',22]]){
  const pool=legalPool(hero);assert.equal(pool.length,count);assert.deepEqual(pool.filter(c=>c.effects.windup||c.effects.item||/create.*token/i.test(c.text)).map(c=>c.id),[]);
 }
 const expected={50:[[0,10]],51:[[0,8],[1,10]],52:[[0,12]],67:[[0,8],[1,10]]};
 for(const [number,rows] of Object.entries(expected)){const p=ROSTER_PUZZLES.find(p=>p.id.includes('-'+number+'-'));assert.deepEqual(frontier(p),rows,p.id);}
});

test('all 69 existing inputs and all four certificate files remain byte-identical to 3d708b5',()=>{
 assert.equal(PUZZLES.filter(p=>Number(p.versions.schema)<=5).length,69);const paths=['evidence/certificates.json','phase-2/certificates.json','phase-3/certificates.json','value/certificates.json'];
 const cs=paths.flatMap(f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url))));assert.equal(cs.length,69);
 const files=[...paths,...cs.map(c=>(c.versions.schema==='5'?'value/puzzles/':c.versions.schema==='4'?'phase-3/puzzles/':c.versions.schema==='3'?'phase-2/puzzles/':'puzzles/')+c.id+'.json')];
 for(const f of files)assert.equal(readFileSync(new URL('../'+f,import.meta.url),'utf8'),execFileSync('git',['show','3d708b5:research/perfect-turn/'+f],{encoding:'utf8'}),f);
});
