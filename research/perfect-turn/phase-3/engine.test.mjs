import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {puzzle,ROSTER_PUZZLES} from './puzzles.mjs';
import {load,legalActions,step,validate,replay,totalDamage,stable,outcome} from '../engine.mjs';
import {powerInZone,takeSteam} from './engine.mjs';
import {CARDS,ROSTER_WEAPONS,WEAPONS} from '../registry.mjs';
import {solve} from '../solver.mjs';
import {checkCertificate} from '../validator.mjs';
import {matchesPermission,IO_PERMISSION,KANO_PERMISSION} from './permissions.mjs';
const arakni='arakni-solitary-confinement';
const make=(hero,hand=[],deck=[],arsenal=[],opts={})=>puzzle('phase-three-unit',hero,hand,deck,arsenal,opts);
function act(s,kind,options={}){
 const fields={...options};if(fields.pitchIds){const remaining=[...s.hand];fields.pitch=fields.pitchIds.map(id=>{const idx=remaining.findIndex(u=>s.cards[u]===id);assert.ok(idx>=0,id);return remaining.splice(idx,1)[0];});delete fields.pitchIds;}
 const action=legalActions(s).find(a=>a.kind===kind&&Object.entries(fields).every(([k,v])=>stable(a[k])===stable(v)));assert.ok(action,`${kind} ${JSON.stringify(fields)}`);return step(s,action);
}
const play=(s,id,fields={})=>act(s,'play',{card:[...s.hand,...s.arsenal].find(u=>s.cards[u]===id),...fields});
const es=s=>s.history.flatMap(h=>h.events);
const finish=s=>act(s,'finish');
test('Arakni counts first stealth attack across actions and chains, not weapons or first action',()=>{
 let s=load(make(arakni,['isolate-red','isolate-blue','wounding-blow-blue']));s=act(s,'weapon',{weapon:'w1',pitchIds:['wounding-blow-blue']});assert.equal(s.counters.stealth,0);s=play(s,'isolate-red');assert.equal(s.actionPoints,1);assert.equal(s.counters.stealth,1);s=act(s,'close-chain');s=play(s,'isolate-blue');assert.equal(s.actionPoints,0);assert.equal(s.counters.stealth,2);assert.ok(es(s).some(e=>e.type==='neutralized'));
});
test('Prowl applies to the next stealth card in this chain; a non-attack expires the buff',()=>{
 const p=make(arakni,['prowl-red','isolate-red','lead-the-charge-red']);let s=play(load(p),'prowl-red');s=play(s,'isolate-red');assert.equal(s.physical,7);
 let t=play(load(p),'prowl-red');t=play(t,'lead-the-charge-red');t=play(t,'isolate-red');assert.equal(t.physical,6);assert.equal(t.counters.stealth,2);
});
test('Crank is an entering steam choice, not a free later activation; second crank draws once',()=>{
 const p=make('puffin',['boom-grenade-red'],['zero-to-sixty-red'],[],{gold:1});let s=play(load(p),'boom-grenade-red',{crank:true});assert.equal(s.arena[0].steam,0);assert.equal(s.actionPoints,1);assert.equal(s.drawn,0);
 s=act(s,'puffin',{crank:true});assert.equal(s.counters.crank,2);assert.equal(s.drawn,1);assert.equal(s.actionPoints,1);assert.ok(s.heroTapped);assert.ok(!legalActions(s).some(a=>a.kind==='puffin'));assert.ok(!legalActions(s).some(a=>a.kind==='crank'));
 const counter={steam:1};takeSteam(counter);assert.equal(counter.steam,0);assert.throws(()=>takeSteam(counter));
});
test('Puffin may decline Cog Crank: no invented intrinsic Go Again',()=>{
 const s=act(load(make('puffin',[],[],[],{gold:1})),'puffin',{crank:false});assert.equal(s.actionPoints,0);assert.equal(s.tokens[0].card,'golden-cog');assert.equal(s.tokens[0].steam,1);assert.equal(s.counters.crank,0);
});
test('Boom Grenade survives a zero-steam Crank, triggers only on a Mechanologist attack action hit and moves to grave',()=>{
 const p=make('puffin',['zero-to-sixty-red'],[],[],{steam:1,arena:[{id:'boom-grenade-red',steam:0}]});let s=act(load(p),'weapon',{weapon:'w1',ability:'attack'});assert.equal(s.physical,2);assert.equal(s.arena.length,1);
 const t=play(load(p),'zero-to-sixty-red');assert.equal(t.physical,8);assert.equal(t.arena.length,0);assert.ok(t.graveyard.includes(p.initial.arena[0].uid));
});
test('Gold costs two resources and an action, destroys the token, draws and grants Go Again',()=>{
 const p=make('kassai',['wounding-blow-blue'],['wounding-blow-red'],[],{gold:1});let s=act(load(p),'gold',{pitchIds:['wounding-blow-blue']});assert.equal(s.resources,1);assert.equal(s.actionPoints,1);assert.equal(s.drawn,1);assert.equal(s.tokens.length,0);
 s=act(s,'weapon',{weapon:'w1'});assert.equal(s.resources,1);assert.ok(s.weapons[0].used);assert.ok(!s.weapons[1].used);
});
test('a failed empty-deck draw does not discount Kassai swords',()=>{
 let s=act(load(make('kassai',['wounding-blow-blue'],[],[],{gold:1})),'gold',{pitchIds:['wounding-blow-blue']});assert.equal(s.drawn,0);s=act(s,'weapon',{weapon:'w1'});assert.equal(s.resources,0);
});
test('Kassai banishes exact real grave colors; delayed Gold waits for a weapon hit, not a card hit',()=>{
 const grave=['wounding-blow-red','wounding-blow-red','wounding-blow-yellow','wounding-blow-yellow'];let s=load(make('kassai',['lead-the-charge-red','snatch-red','hit-and-run-red','wounding-blow-blue'],[],[],{graveyard:grave}));
 s=act(s,'kassai');assert.equal(s.banish.length,4);assert.equal(s.graveyard.length,0);assert.equal(s.actionPoints,1);s=play(s,'lead-the-charge-red');s=play(s,'snatch-red');assert.equal(s.tokens.length,0);assert.ok(s.goldPending);s=play(s,'hit-and-run-red');s=act(s,'weapon',{weapon:'w1',pitchIds:['wounding-blow-blue']});assert.equal(s.tokens.length,1);assert.equal(s.goldPending,false);assert.ok(!legalActions(s).some(a=>a.kind==='kassai'));
});
test('Kassai cannot use pitch cards as graveyard cost; swords have independent once flags',()=>{
 const p=make('kassai',['hit-and-run-red','wounding-blow-blue']);let s=play(load(p),'hit-and-run-red');assert.ok(!legalActions(s).some(a=>a.kind==='kassai'));s=act(s,'weapon',{weapon:'w1'});assert.ok(!legalActions(s).some(a=>a.kind==='weapon'&&a.weapon==='w1'));s=act(s,'weapon',{weapon:'w2'});assert.equal(s.actionPoints,0);assert.equal(s.physical,4);
});
test('Reprise is rejected even if a registry entry is accidentally marked supported',()=>{
 const c=CARDS['ironsong-response-red'],status=c.status;try{c.status='SUPPORTED';const p=make('kassai',['ironsong-response-red']);assert.ok(validate(p).some(x=>x.includes('Reprise')));}finally{c.status=status;}
});
test('Terra boundary mapping preserves condition and cost, then permits only Finish; Might does not buff the current turn',()=>{
 let s=load(make('terra',['earthlore-surge-blue','wounding-blow-red']));assert.ok(!legalActions(s).some(a=>a.kind==='terra-finish'));s=act(s,'weapon',{weapon:'w1',pitchIds:['earthlore-surge-blue']});assert.equal(s.physical,4);s=act(s,'terra-finish',{pitchIds:['wounding-blow-red']});assert.equal(s.physical,4);assert.equal(s.tokens[0].card,'might');assert.deepEqual(legalActions(s),[{kind:'finish'}]);assert.ok(es(s).some(e=>e.type==='assumed-prefinish'));assert.equal(totalDamage(finish(s)),4);
});
test('Redwood checks the actual attack payment, not merely Earth somewhere in pitch',()=>{
 let s=load(make('terra',['lead-the-charge-red','brutal-assault-red','earthlore-surge-blue','wounding-blow-blue']));s=play(s,'lead-the-charge-red');s=play(s,'brutal-assault-red',{pitchIds:['earthlore-surge-blue']});s=act(s,'weapon',{weapon:'w1',pitchIds:['wounding-blow-blue']});assert.equal(s.physical,9);
});
test('Dash I/O type/cost permission preserves AP, pays the surcharge, and only grants Crank AP on resolution',()=>{
 const p=make('dash-io',['zipper-hit-blue'],['mini-forcefield-red']);let s=act(load(p),'io-play',{pitchIds:['zipper-hit-blue']});assert.equal(s.resources,1);assert.equal(s.actionPoints,1);assert.ok(s.heroUsed);assert.equal(s.arena.length,0);assert.ok(legalActions(s).every(a=>a.kind==='resolve'));s=act(s,'resolve',{crank:true});assert.equal(s.actionPoints,2);assert.equal(s.arena[0].steam,3);assert.ok(es(s).some(e=>e.type==='neutralized'&&e.ability==='ward-defense'));assert.ok(!legalActions(s).some(a=>a.kind==='io-play'));
 assert.ok(matchesPermission(CARDS['mini-forcefield-red'],IO_PERMISSION));assert.ok(!matchesPermission(CARDS['zero-to-sixty-red'],IO_PERMISSION));assert.ok(matchesPermission(CARDS['zap-red'],KANO_PERMISSION));
});
test('Dash I/O excludes grenade hit-window interactions and unknown items, not their timing by omission',()=>{
 assert.ok(validate(make('dash-io',[],['boom-grenade-red'])).length);assert.ok(validate(make('dash-io',['induction-chamber-red'])).length);
});
test('Backup Protocol destroys the actual arena item and retrieves only the stated color/class/type from grave',()=>{
 const p=make('dash-io',['zipper-hit-blue'],[],[],{graveyard:['zero-to-sixty-red','throttle-blue'],arena:[{id:'backup-protocol-red-red',steam:0}]});let s=load(p);const actions=legalActions(s).filter(a=>a.kind==='item');assert.ok(actions.length);assert.ok(actions.every(a=>s.cards[a.card]==='zero-to-sixty-red'));const uid=s.graveyard[0],item=s.arena[0].uid;s=act(s,'item',{card:uid,pitchIds:['zipper-hit-blue']});assert.ok(s.hand.includes(uid));assert.ok(s.graveyard.includes(item));assert.equal(s.arena.length,0);
});
test('Kayo effective +1 applies off-chain, including grave/pitch, but never to combat damage',()=>{
 const p=make('kayo',['mighty-windup-blue','brutal-assault-blue']);let s=load(p);assert.equal(CARDS['mighty-windup-blue'].power,5);for(const zone of ['hand','arsenal','deck','graveyard','pitch','banish'])assert.equal(powerInZone(s,'c1',zone),6);
 s=play(s,'mighty-windup-blue',{pitchIds:['brutal-assault-blue']});assert.equal(powerInZone(s,'c1','chain'),5);assert.equal(s.physical,5);s=finish(s);assert.equal(powerInZone(s,'c1','graveyard'),6);
});
test('real Windup discard triggers Kayo once at effective six; pitch is never a discard',()=>{
 let s=load(make('kayo',['mighty-windup-blue','mighty-windup-yellow']));s=act(s,'discard',{card:'c1'});assert.equal(s.tokens.length,2);assert.ok(s.discardedSix);s=act(s,'discard',{card:'c2'});assert.equal(s.tokens.length,3);assert.equal(es(s).filter(e=>e.type==='discard').length,2);
 const t=act(load(make('kayo',['mighty-windup-blue'])),'weapon',{weapon:'w1'});assert.equal(t.tokens.length,0);assert.equal(t.discardedSix,false);assert.equal(t.actionPoints,0);assert.ok(!legalActions(load(make('kayo',['wounding-blow-red']))).some(a=>a.kind==='discard'));
});
test('Might creation never grants immediate damage or an extra AP; Kayo has one legal weapon zone',()=>{
 let s=act(load(make('kayo',['mighty-windup-blue'])),'discard');assert.equal(s.physical,0);assert.equal(s.actionPoints,1);assert.ok(!legalActions(s).some(a=>a.kind==='token'));const p=make('kayo');p.initial.weapons.push({uid:'w2',id:'mandible-claw',steam:0,used:false});assert.ok(validate(p).length);
});
test('Uzuri opens a real reaction window after announcement and cost payment, before damage',()=>{
 let s=load(make('uzuri',['isolate-red','brutal-assault-red']));s=play(s,'isolate-red');assert.equal(s.actionPoints,0);assert.equal(s.physical,0);assert.equal(s.pendingAttack.uid,'c1');assert.ok(!legalActions(s).some(a=>['finish','play','weapon','close-chain'].includes(a.kind)));s=act(s,'uzuri',{card:'c2'});assert.deepEqual(s.deck,['c1']);assert.deepEqual(s.chain,['c2']);assert.equal(s.chainLinks.length,1);assert.equal(s.played.attack,1);assert.equal(s.attacks,1);assert.equal(s.resources,0);s=act(s,'resolve-attack');assert.equal(s.physical,6);
});
test('Uzuri failed reveal pays the banish cost, keeps the original attacker and spends the once allowance',()=>{
 let s=play(load(make('uzuri',['isolate-red','nimblism-red'])),'isolate-red');s=act(s,'uzuri',{card:'c2'});assert.deepEqual(s.banish,['c2']);assert.deepEqual(s.chain,['c1']);assert.equal(s.heroUsed,true);assert.ok(!legalActions(s).some(a=>a.kind==='uzuri'));s=act(s,'resolve-attack');assert.equal(s.physical,3);
});
test('Uzuri replacement drops card-bound modifiers and does not replay on-play effects',()=>{
 let s=load(make('uzuri',['nimblism-red','isolate-red','brutal-assault-red']));s=play(s,'nimblism-red');s=play(s,'isolate-red');assert.equal(s.pendingAttack.bonus,3);s=act(s,'uzuri',{card:'c3'});assert.equal(s.pendingAttack.bonus,0);assert.equal(s.played.attack,1);s=act(s,'resolve-attack');assert.equal(s.physical,6);assert.equal(s.actionPoints,0);
});
test('Uzuri installs Snatch as a real attacker with on-hit text, drawing the bottomed original; second substitution is impossible',()=>{
 let s=load(make('uzuri',['lead-the-charge-red','isolate-red','snatch-red']));s=play(s,'lead-the-charge-red');s=play(s,'isolate-red');s=act(s,'uzuri',{card:'c3'});assert.deepEqual(s.deck,['c2']);s=act(s,'resolve-attack');assert.deepEqual(s.hand,['c2']);assert.equal(s.drawn,1);s=play(s,'isolate-red');assert.ok(!legalActions(s).some(a=>a.kind==='uzuri'));s=act(s,'resolve-attack');assert.equal(s.physical,7);assert.equal(s.chainLinks.length,2);
});
test('Uzuri cannot target a non-stealth attacker, use a general reaction card or import unsupported on-attack text',()=>{
 const s=play(load(make('uzuri',['wounding-blow-red','brutal-assault-red'])),'wounding-blow-red');assert.deepEqual(legalActions(s),[{kind:'resolve-attack'}]);assert.ok(validate(make('uzuri',['prowl-red'])).length);assert.ok(validate(make('uzuri',['pummel-red'])).length);
});
test('strict validation rejects variants, inherited IDs, duplicates and unaccounted token/weapon text',()=>{
 for(const hero of ['oldhim','kayo-berserker-runt','kayo-strong-arm','kassai-cintari-sellsword','constructor']){const p=make('kayo');p.hero=hero;assert.equal(solve(p).status,'INVALID');}
 const p=make(arakni,['isolate-red']);p.id=9;assert.equal(solve(p).status,'INVALID');
 const q=make('puffin');q.initial.tokens=[{uid:'w1',card:'gold',steam:0}];assert.ok(validate(q).length);
 const c=CARDS.gold,before=c.status;try{c.status='UNSUPPORTED';assert.ok(validate(make('kassai')).length);}finally{c.status=before;}
});
test('partial multi-class legality accepts a Brute/Guardian card for Kayo via actual catalog membership',()=>{
 assert.deepEqual(CARDS['mighty-windup-blue'].classes,['Brute','Guardian']);assert.deepEqual(validate(make('kayo',['mighty-windup-blue'])),[]);assert.deepEqual(validate(make('terra',['mighty-windup-blue'])),[]);assert.ok(validate(make(arakni,['mighty-windup-blue'])).length);
});
test('solver cutoffs do not certify optimums, including a reaction-step depth truncation',()=>{
 const p=make('uzuri',['isolate-red','brutal-assault-red']);assert.equal(solve(p).maximum,6);for(const limits of [{maxDepth:1},{maxStates:1},{maxMs:0}]){const r=solve(p,limits);assert.equal(r.status,'UNKNOWN-INCOMPLETE');assert.equal(r.maximum,null);}
 const impossible=structuredClone(p);impossible.objective={type:'MINIMUM_DAMAGE',threshold:99};assert.equal(solve(impossible).status,'UNSOLVABLE');assert.equal(solve(null).status,'INVALID');
});
test('all 43 original certificate and input files remain byte-identical to the baseline',()=>{
 const base='01fa00e18fb69035383b28fda0a2bfe0bc13d081';const paths=['evidence/certificates.json','phase-2/certificates.json'];const cs=paths.flatMap(path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url))));
 for(const path of [...paths,...cs.map(c=>(c.versions.schema==='3'?'phase-2/puzzles/':'puzzles/')+c.id+'.json')])assert.equal(readFileSync(new URL('../'+path,import.meta.url),'utf8'),execFileSync('git',['show',base+':research/perfect-turn/'+path],{encoding:'utf8'}),path);
});
test('every new certificate is current, every saved trace terminates, and real card zones are conserved',()=>{
 const certs=JSON.parse(readFileSync(new URL('./certificates.json',import.meta.url)));assert.equal(certs.length,ROSTER_PUZZLES.length);assert.equal(new Set(ROSTER_PUZZLES.map(p=>p.id)).size,ROSTER_PUZZLES.length);
 for(const p of ROSTER_PUZZLES){const c=certs.find(c=>c.id===p.id);assert.deepEqual(checkCertificate(p,c),[]);for(const trace of c.solutions){const s=replay(p,trace);assert.equal(s.terminal,true);assert.equal(totalDamage(s),c.maximum);assert.equal(s.pendingAttack,null);assert.deepEqual([...s.hand,...s.deck,...s.arsenal,...s.graveyard,...s.pitch,...s.banish,...s.chain,...s.arena.map(a=>a.uid),...s.stack.map(a=>a.card)].sort(),Object.keys(p.cards).sort());assert.ok(outcome(p,s,c.maximum).success);}}
});

test('Level B adds yellow Isolate using the frozen existing engine and solver',()=>{
 const e=JSON.parse(readFileSync(new URL('./level-b.json',import.meta.url)));assert.equal(e.before.status,'INVALID');assert.equal(e.after.status,'VERIFIED');assert.equal(e.engineChanged,false);
 for(const [file,hash] of Object.entries(e.frozenEngineHashes))assert.equal(createHash('sha256').update(readFileSync(new URL('../'+file,import.meta.url))).digest('hex'),hash,file);
 assert.equal(CARDS[e.newIdentity].status,'SUPPORTED');assert.ok(ROSTER_PUZZLES.some(p=>Object.values(p.cards).includes(e.newIdentity)));
});
