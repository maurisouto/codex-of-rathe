import {test} from 'node:test';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {puzzle,EXPANDED_PUZZLES} from './puzzles.mjs';
import {CARDS,HEROES,PAIRS,requiredMechanics} from '../registry.mjs';
import {load,step,legalActions,validate,totalDamage,outcome,replay,stable} from '../engine.mjs';
import {faiCost,draconicLinks} from './engine.mjs';
import {solve} from '../solver.mjs';
import {checkCertificate} from '../validator.mjs';
const ids={ira:'ira-crimson-haze',dash:'dash-inventor-extraordinaire',fai:'fai-rising-rebellion',aurora:'aurora-shooting-star',briar:'briar-warden-of-thorns',kano:'kano-dracai-of-aether'};
const make=(hero,hand=[],deck=[],arsenal=[],opts={})=>puzzle('phase-two-unit',ids[hero],hand,deck,arsenal,{...(hero==='fai'?{graveyard:['phoenix-flame-red']}:{ }),...opts});
const act=(s,kind,options={})=>{const a=legalActions(s).find(a=>a.kind===kind&&Object.entries(options).every(([key,v])=>stable(a[key])===stable(v)));assert.ok(a,`${kind} ${JSON.stringify(options)}`);return step(s,a);};
const play=(s,id,options={})=>act(s,'play',{card:Object.keys(s.cards).find(uid=>s.cards[uid]===id&&[...s.hand,...s.arsenal].includes(uid)),...options});
const events=s=>s.history.flatMap(h=>h.events);
const finish=s=>act(s,'finish');
test('Edge primitive: AP/RP cost, once-per-turn, Go Again and Ira second attack include the weapon',()=>{
 const p=make('ira',['head-jab-red','wounding-blow-red','head-jab-blue']);let s=play(load(p),'head-jab-red');s=act(s,'weapon',{ability:'attack',pitch:['c3']});
 assert.equal(s.resources,2);assert.equal(s.actionPoints,1);assert.equal(s.physical,5);assert.equal(s.attacks,2);assert.ok(s.weapon.used);assert.ok(!legalActions(s).some(a=>a.kind==='weapon'));
 s=play(s,'wounding-blow-red');assert.equal(s.physical,9);assert.equal(s.actionPoints,0);
});
test('next attack-action modifier skips weapon activation and consumes only on a card',()=>{
 let s=play(load(make('ira',['nimblism-red','wounding-blow-red','head-jab-blue'])),'nimblism-red');s=act(s,'weapon',{pitch:['c3']});
 assert.deepEqual(s.buffs,[3]);s=play(s,'wounding-blow-red');assert.equal(s.physical,9);assert.deepEqual(s.buffs,[]);
});
test('Pistol has independent repeatable load/shot actions and no intrinsic shot Go Again',()=>{
 const p=EXPANDED_PUZZLES.find(p=>p.id==='ii-dash-20-load-boost-fire');const solution=solve(p);const s=replay(p,solution.solutions[0]);
 assert.equal(totalDamage(s),13);assert.ok(s.history.filter(h=>h.action.kind==='weapon'&&h.action.ability==='attack').length>=2);
 for(const h of s.history.filter(h=>h.action.kind==='weapon'&&h.action.ability==='attack'))assert.ok(!h.events.some(e=>e.type==='go-again'));
});
test('loading an already-loaded Pistol is a legal paid no-op, not a second counter',()=>{
 let s=load(make('dash',['throttle-blue'],[],[],{steam:1}));s=act(s,'weapon',{ability:'load'});assert.equal(s.weapon.steam,1);assert.equal(s.resources,2);assert.equal(s.actionPoints,1);
 s=act(s,'weapon',{ability:'load'});assert.equal(s.weapon.steam,1);assert.equal(s.resources,1);s=act(s,'weapon',{ability:'attack'});assert.equal(s.weapon.steam,0);assert.equal(s.actionPoints,0);
 assert.ok(!legalActions(s).some(a=>a.kind==='weapon'));assert.throws(()=>step(s,{kind:'weapon',ability:'attack',pitch:[]}));
});
test('Fai explicit initial graveyard and actual identity are mandatory',()=>{
 const p=make('fai',['ronin-renegade-red']);assert.equal(p.initial.graveyard.length,1);assert.equal(p.cards[p.initial.graveyard[0]],'phoenix-flame-red');
 for(const change of [p=>p.initial.graveyard=[],p=>p.initial.graveyard.push(p.initial.graveyard[0]),p=>p.cards[p.initial.graveyard[0]]='ronin-renegade-red']){const q=structuredClone(p);change(q);assert.ok(validate(q).length);}
});
test('Fai cost floors at zero for three or more current Draconic links; retrieval is once and moves the instance',()=>{
 const p=make('fai',['ronin-renegade-red','ronin-renegade-yellow','ronin-renegade-blue']);let s=load(p);
 for(const id of ['ronin-renegade-red','ronin-renegade-yellow','ronin-renegade-blue'])s=play(s,id);
 assert.equal(draconicLinks(s),3);assert.equal(faiCost(s),0);const uid=s.graveyard[0];s=act(s,'hero');assert.equal(s.resources,0);assert.ok(s.heroUsed);assert.ok(s.hand.includes(uid));assert.ok(!s.graveyard.includes(uid));assert.ok(!legalActions(s).some(a=>a.kind==='hero'));
 s.chainLinks.push({...s.chainLinks[0]});assert.equal(faiCost(s),0);
});
test('Emberblade includes its own link; generic attacks do not count as Draconic',()=>{
 let s=play(load(make('fai',['ronin-renegade-red','head-jab-blue'])),'ronin-renegade-red');s=act(s,'weapon');assert.equal(draconicLinks(s),2);assert.equal(s.actionPoints,1);
 let t=play(load(make('fai',['head-jab-red','head-jab-blue'])),'head-jab-red');t=act(t,'weapon');assert.equal(t.attacks,2);assert.equal(draconicLinks(t),1);assert.equal(t.actionPoints,0);
});
test('explicit and non-attack chain closure reset links but preserve turn attack counts',()=>{
 let s=play(load(make('fai',['ronin-renegade-red','ronin-renegade-yellow','lead-the-charge-red'])),'ronin-renegade-red');s=play(s,'ronin-renegade-yellow');assert.equal(faiCost(s),1);
 const closed=act(s,'close-chain');assert.equal(faiCost(closed),3);assert.equal(closed.attacks,2);assert.deepEqual(closed.chainLinks,[]);assert.ok(!legalActions(closed).some(a=>a.kind==='close-chain'));
 s=play(s,'lead-the-charge-red');assert.equal(draconicLinks(s),0);assert.equal(s.attacks,2);
});
test('Phoenix Flame may make a link at zero damage, but only positive damage hits',()=>{
 const p=make('fai',['phoenix-flame-red','ronin-renegade-red']);let s=play(load(p),'phoenix-flame-red');assert.equal(s.physical,0);assert.equal(s.actionPoints,1);assert.ok(!events(s).some(e=>e.type==='hit'));
 let t=play(load(p),'ronin-renegade-red');t=play(t,'phoenix-flame-red');assert.equal(t.physical,4);assert.equal(draconicLinks(t),2);
});
test('a retrieved Flame can later pay Burn Away only after returning to graveyard on chain closure',()=>{
 const p=EXPANDED_PUZZLES.find(p=>p.id==='ii-fai-26-burn-or-retrieve');const result=solve(p),s=replay(p,result.solutions[0]);assert.equal(result.maximum,15);
 const moved=events(s).find(e=>e.type==='retrieve-flame');const burnt=events(s).find(e=>e.type==='banish-flame-cost');assert.equal(moved.card,burnt.card);assert.ok(s.banish.includes(moved.card));assert.equal(s.heroUsed,true);
});
test('Rupture counts all links including its own, and closure removes the bonus',()=>{
 const p=make('fai',['ronin-renegade-red','ronin-renegade-yellow','ronin-renegade-blue','lava-burst-red']);let s=load(p);for(const id of ['ronin-renegade-red','ronin-renegade-yellow','ronin-renegade-blue'])s=play(s,id);
 assert.equal(play(s,'lava-burst-red').physical,11);assert.equal(play(act(s,'close-chain'),'lava-burst-red').physical,8);
});
test('Aurora requires a played Lightning card, not a pitched one, and is once per turn',()=>{
 let s=load(make('aurora',['lightning-surge-blue','wounding-blow-red']));assert.ok(!legalActions(s).some(a=>a.kind==='hero'));s=act(s,'weapon');assert.equal(s.played.lightning,0);assert.ok(!legalActions(s).some(a=>a.kind==='hero'));
 let t=play(load(make('aurora',['wounding-blow-red','wounding-blow-blue'],[],['lightning-surge-red'])),'lightning-surge-red');t=act(t,'hero',{pitch:['c2']});assert.equal(t.resources,1);assert.ok(t.heroUsed);assert.equal(t.tokens.length,1);assert.ok(!legalActions(t).some(a=>a.kind==='hero'));
});
test('Lightning survives Star Fall, then consumes on hand attack-card play; Go Again does not stack',()=>{
 let s=play(load(make('aurora',['wounding-blow-red','wounding-blow-blue'],[],['lightning-surge-red'])),'lightning-surge-red');s=act(s,'hero',{pitch:['c2']});s=act(s,'weapon');assert.equal(s.tokens.length,1);assert.equal(s.actionPoints,1);assert.equal(events(s).filter(e=>e.type==='consume-token').length,0);
 s=play(s,'wounding-blow-red');assert.equal(s.tokens.length,0);assert.equal(s.actionPoints,1);assert.equal(events(s).filter(e=>e.type==='consume-token').length,1);
});
test('Lightning also consumes on arsenal attack-card play',()=>{
 let s=load(make('briar',['nimblism-red','lead-the-charge-red'],[],['arcanic-crackle-red']));s=play(s,'nimblism-red');s=play(s,'lead-the-charge-red');assert.equal(s.tokens.length,1);s=play(s,'arcanic-crackle-red');assert.equal(s.tokens.filter(t=>t.card==='embodiment-of-lightning').length,0);assert.ok(events(s).some(e=>e.type==='consume-token'));
});
test('Briar triggers exactly at second played non-attack; third card does not create another Lightning',()=>{
 let s=load(make('briar',['lead-the-charge-red','lead-the-charge-red','nimblism-red']));s=play(s,'lead-the-charge-red');assert.equal(s.tokens.length,0);s=play(s,'lead-the-charge-red');s=play(s,'nimblism-red');assert.equal(s.played.nonAttack,3);assert.equal(s.tokens.length,1);
 const pitched=act(load(make('briar',['nimblism-red'])),'weapon');assert.equal(pitched.played.nonAttack,0);assert.equal(pitched.tokens.length,0);
});
test('Earth creation is observable once for mixed attack-action damage; a weapon hit never creates it',()=>{
 let s=load(make('briar',['lead-the-charge-red','lead-the-charge-red','arcanic-crackle-red','wounding-blow-blue']));s=play(s,'lead-the-charge-red');s=play(s,'lead-the-charge-red');s=act(s,'weapon',{pitch:['c4']});assert.equal(s.tokens.filter(t=>t.card==='embodiment-of-earth').length,0);
 s=play(s,'arcanic-crackle-red');assert.equal(s.tokens.filter(t=>t.card==='embodiment-of-earth').length,1);assert.equal(events(s).filter(e=>e.type==='create-token'&&e.card==='embodiment-of-earth').length,1);assert.ok(events(s).some(e=>e.type==='neutralized'&&e.ability==='earth-defense'));
});
test('Rosetta checks played card types across chains, not weapon attacks or pitches',()=>{
 let s=load(make('briar',['lead-the-charge-red','lead-the-charge-red','arcanic-crackle-red','wounding-blow-blue']));s=play(s,'lead-the-charge-red');s=play(s,'lead-the-charge-red');const early=act(s,'weapon',{pitch:['c4']});assert.equal(early.arcane,0);
 s=play(s,'arcanic-crackle-red');s=act(s,'close-chain');s=act(s,'weapon',{pitch:['c4']});assert.equal(s.arcane,3);
});
test('Electrify draw is arsenal-only; its next-hit effect skips weapon attacks',()=>{
 const p=make('aurora',['wounding-blow-red','wounding-blow-blue'],['heavens-claws-red'],['electrify-red']);let s=play(load(p),'electrify-red',{pitch:['c2']});assert.ok(s.hand.some(uid=>s.cards[uid]==='heavens-claws-red'));assert.deepEqual(s.nextHit,[3]);s=act(s,'weapon');assert.deepEqual(s.nextHit,[3]);s=play(s,'wounding-blow-red');assert.equal(s.physical,9);assert.deepEqual(s.nextHit,[]);
 const q=make('aurora',['electrify-red','wounding-blow-blue'],['heavens-claws-red']);const t=play(load(q),'electrify-red');assert.equal(t.deck.length,1);
});
test('Lightning Surge gains intrinsic Go Again only from arsenal',()=>{
 const p=make('aurora',['lightning-surge-red']);assert.equal(play(load(p),'lightning-surge-red').actionPoints,0);const q=make('aurora',[],[],['lightning-surge-red']);assert.equal(play(load(q),'lightning-surge-red').actionPoints,1);
});
test('Crucible is a once-per-turn instant and cannot amplify an already-announced spell',()=>{
 let s=load(make('kano',['zap-red','voltic-bolt-blue']));s=act(s,'play',{card:'c1',pitch:[],mode:null,bottom:null,boost:false});s=act(s,'weapon');assert.equal(s.actionPoints,0);assert.equal(s.weapon.used,true);assert.ok(!legalActions(s).some(a=>a.kind==='weapon'));s=act(s,'resolve');assert.deepEqual(s.arcaneBuffs,[1]);s=act(s,'resolve');assert.equal(s.arcane,3);assert.deepEqual(s.arcaneBuffs,[1]);
 let t=load(make('kano',['aether-flare-red','voltic-bolt-blue'],['zap-red']));t=act(t,'weapon',{pitch:['c2']});t=act(t,'resolve');t=act(t,'play',{card:'c1',mode:null,bottom:null,boost:false,pitch:[]});t=act(t,'resolve');assert.equal(t.arcane,4);assert.deepEqual(t.arcaneBuffs,[4]);
});
test('strict validation covers signature policy, talents, unknown text, counters and inherited keys',()=>{
 const p=make('aurora',['lightning-surge-red']);for(const change of [q=>q.id=9,q=>q.hero='constructor',q=>q.initial.weapon.id='rosetta-thorn',q=>q.initial.weapon.steam=2,q=>q.initial.heroUsed=true,q=>q.initial.tokens.push({card:'embodiment-of-earth'}),q=>q.versions={...q.versions,engine:'old'}]){const q=structuredClone(p);change(q);assert.ok(validate(q).length);assert.equal(solve(q).status,'INVALID');}
 for(const id of ['induction-chamber-red','bramble-spark-red','phoenix-flame-red','embodiment-of-lightning','edge-of-autumn'])assert.ok(validate(make('aurora',[id])).length,id);
 const c=CARDS['embodiment-of-lightning'],before=c.status;try{c.status='UNSUPPORTED';assert.ok(validate(p).length);}finally{c.status=before;}
});
test('all six pairings are metadata-compatible; the Runeblade split is curatorial, not exclusivity',()=>{
 for(const [hero,w] of Object.entries(PAIRS))assert.ok(CARDS[w].legalHeroes.includes(HEROES[hero].family));
 assert.ok(CARDS['rosetta-thorn'].legalHeroes.includes('Aurora'));assert.ok(CARDS['star-fall'].legalHeroes.includes('Briar'));
});
test('solver statuses and deduplication agree with an unmerged exhaustive small reference',()=>{
 const p=make('ira',['nimblism-red','wounding-blow-red','head-jab-blue']);let maximum=-1;function visit(s){if(s.terminal){maximum=Math.max(maximum,totalDamage(s));return;}for(const a of legalActions(s))visit(step(s,a));}visit(load(p));assert.equal(maximum,9);assert.equal(solve(p).maximum,maximum);
 const impossible=structuredClone(p);impossible.objective={type:'MINIMUM_DAMAGE',threshold:999};assert.equal(solve(impossible).status,'UNSOLVABLE');
 for(const limits of [{maxStates:1},{maxDepth:0},{maxMs:0}]){const r=solve(p,limits);assert.equal(r.status,'UNKNOWN-INCOMPLETE');assert.equal(r.maximum,null);}
});
test('the original runtime and all fifteen certificates are byte-preserved, not recertified',()=>{
 const base='7874c339487ce7479366847589299ae925ff34dd';
 for(const file of ['engine.mjs','kano-engine.mjs','solver.mjs','registry.mjs','validator.mjs','catalog-data.mjs','puzzle.schema.json'])assert.equal(readFileSync(new URL('../phase-1/'+file,import.meta.url),'utf8'),execFileSync('git',['show',`${base}:research/perfect-turn/${file}`],{encoding:'utf8'}),file);
 assert.equal(readFileSync(new URL('../evidence/certificates.json',import.meta.url),'utf8'),execFileSync('git',['show',`${base}:research/perfect-turn/evidence/certificates.json`],{encoding:'utf8'}));
});
test('expanded references conserve real card instances, finish and use the current certificates',()=>{
 const certificates=JSON.parse(readFileSync(new URL('./certificates.json',import.meta.url)));assert.equal(certificates.length,EXPANDED_PUZZLES.length);assert.equal(new Set(EXPANDED_PUZZLES.map(p=>p.id)).size,EXPANDED_PUZZLES.length);
 for(const p of EXPANDED_PUZZLES){const c=certificates.find(c=>c.id===p.id);assert.equal(c.status,'VERIFIED');assert.deepEqual(checkCertificate(p,c),[]);
  for(const trace of c.solutions){const s=replay(p,trace);assert.equal(s.terminal,true);assert.equal(totalDamage(s),c.maximum);assert.deepEqual([...s.hand,...s.deck,...s.arsenal,...s.graveyard,...s.pitch,...s.banish,...s.chain,...s.stack.filter(l=>l.kind==='spell').map(l=>l.card)].sort(),Object.keys(p.cards).sort());assert.equal(outcome(p,s,c.maximum).success,true);}
 }
});
test('Level B added one exact identity through the registry with unchanged executable engine hashes',()=>{
 const record=JSON.parse(readFileSync(new URL('./level-b.json',import.meta.url)));assert.equal(record.before.status,'INVALID');assert.equal(record.after.status,'VERIFIED');assert.equal(record.after.maximum,14);assert.equal(record.engineChanged,false);for(const [file,hash] of Object.entries(record.frozenEngineHashes))assert.equal(createHash('sha256').update(readFileSync(new URL('../phase-2-baseline/'+file,import.meta.url))).digest('hex'),hash,file);assert.equal(CARDS[record.newIdentity].status,'SUPPORTED');assert.equal(CARDS['raging-onslaught-blue'].status,'UNSUPPORTED');
});
