import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {puzzle,EXPANDED_PUZZLES} from '../phase-2/puzzles.mjs';
import {load,legalActions,step,totalDamage,stable,replay} from '../engine.mjs';
import {draconicLinks,faiCost} from '../phase-2/engine.mjs';
import {checkCertificate} from '../validator.mjs';
const certs=JSON.parse(readFileSync(new URL('../phase-2/certificates.json',import.meta.url)));
const act=(s,kind,fields={})=>{
 const a=legalActions(s).find(a=>a.kind===kind&&Object.entries(fields).every(([key,value])=>stable(a[key])===stable(value)));
 assert.ok(a,`Missing ${kind}: ${JSON.stringify(fields)}`);return step(s,a);
};
const play=(s,id,fields={})=>{
 const uid=[...s.hand,...s.arsenal,...s.instantPermissions].find(uid=>s.cards[uid]===id);assert.ok(uid,id);
 return act(s,'play',{card:uid,...fields});
};
function line(p,items){
 let s=load(p);
 for(const item of items){
  if(typeof item==='string')s=play(s,item);
  else{
   const [kind,fields={}]=item;
   const options={...fields};
   if(options.pitchId){options.pitch=[...s.hand].find(uid=>s.cards[uid]===options.pitchId);assert.ok(options.pitch);options.pitch=[options.pitch];delete options.pitchId;}
   if(options.burnFlame){options.burn=s.graveyard.find(uid=>s.cards[uid]==='phoenix-flame-red');assert.ok(options.burn);delete options.burnFlame;}
   if(kind==='play'){const id=options.id;delete options.id;s=play(s,id,options);}else s=act(s,kind,options);
  }
 }
 return act(s,'finish');
}
const examples=[
 {number:40,best:19,bad:16,
  good:['lead-the-charge-red','snatch-red','ronin-renegade-red',['weapon',{pitchId:'head-jab-blue'}],['hero'],'phoenix-flame-red','lava-vein-loyalty-red','lava-burst-red'],
  wrong:['lead-the-charge-red','snatch-red',['hero',{pitchId:'head-jab-blue'}],'ronin-renegade-red','lava-vein-loyalty-red','phoenix-flame-red','lava-burst-red']},
 {number:41,best:16,bad:13,
  good:['lead-the-charge-red','snatch-red',['play',{id:'electrify-red',pitchId:'wounding-blow-blue'}],['weapon'],'lightning-surge-blue','heavens-claws-red'],
  wrong:['lightning-surge-blue',['hero',{pitchId:'wounding-blow-blue'}],'lead-the-charge-red','snatch-red',['weapon'],['play',{id:'heavens-claws-red',pitchId:'electrify-red'}]]},
 {number:42,best:19,bad:15,
  good:[['play',{id:'electrify-red',pitchId:'wounding-blow-blue'}],'nimblism-red','lead-the-charge-red','snatch-red',['weapon'],'heavens-claws-red'],
  wrong:[['play',{id:'electrify-red',pitchId:'lead-the-charge-red'}],'nimblism-red','snatch-red',['play',{id:'heavens-claws-red',pitchId:'wounding-blow-blue'}]]},
 {number:43,best:16,bad:13,
  good:['lead-the-charge-red','ronin-renegade-red',['weapon',{pitchId:'head-jab-blue'}],['hero'],'phoenix-flame-red','lava-burst-red',['close-chain'],['play',{id:'burn-away-red',burnFlame:true}]],
  wrong:['lead-the-charge-red','ronin-renegade-red',['weapon',{pitchId:'head-jab-blue'}],['hero'],'phoenix-flame-red',['close-chain'],['play',{id:'burn-away-red',burnFlame:true}],'lava-burst-red']},
];
for(const example of examples)test(`Level A ${example.number}: full optimal and losing witnesses`,()=>{
 const p=EXPANDED_PUZZLES.find(p=>p.id.includes(`-${example.number}-`)),c=certs.find(c=>c.id===p.id);
 assert.deepEqual(checkCertificate(p,c),[]);assert.equal(c.maximum,example.best);
 const good=line(p,example.good),bad=line(p,example.wrong);
 assert.equal(totalDamage(good),example.best);assert.equal(totalDamage(bad),example.bad);
 assert.equal(stable(line(p,example.good)),stable(good));
 for(const s of [good,bad])assert.deepEqual([...s.hand,...s.arsenal,...s.deck,...s.graveyard,...s.banish,...s.pitch,...s.chain].sort(),Object.keys(p.cards).sort());
});

test('Rupture counts Generic links but Fai discounts count only current Draconic links',()=>{
 const p=puzzle('m-mixed-links','fai-rising-rebellion',['head-jab-red','ronin-renegade-red','ronin-renegade-yellow','lava-burst-red'],[],[],{graveyard:['phoenix-flame-red']});
 let s=play(load(p),'head-jab-red');assert.equal(draconicLinks(s),0);assert.equal(faiCost(s),3);
 s=play(s,'ronin-renegade-red');s=play(s,'ronin-renegade-yellow');assert.equal(s.chainLinks.length,3);assert.equal(draconicLinks(s),2);assert.equal(faiCost(s),1);
 assert.equal(play(s,'lava-burst-red').physical,13);
 const closed=act(s,'close-chain');assert.equal(closed.attacks,3);assert.equal(faiCost(closed),3);assert.equal(play(closed,'lava-burst-red').physical,10);
});

test('Fai can retrieve at AP zero but does not create AP or a new Flame instance',()=>{
 const p=puzzle('m-ap-zero','fai-rising-rebellion',['lava-burst-red','head-jab-blue'],[],[],{graveyard:['phoenix-flame-red']});
 let s=play(load(p),'lava-burst-red');assert.equal(s.actionPoints,0);
 const flame=s.graveyard[0];s=act(s,'hero');assert.equal(s.actionPoints,0);assert.deepEqual(s.hand,[flame]);assert.equal(s.resources,1);
 assert.equal(s.graveyard.includes(flame),false);assert.equal(legalActions(s).some(a=>a.kind==='play'),false);assert.equal(legalActions(s).some(a=>a.kind==='hero'),false);
});

test('Rosetta mixed damage is separate from Lightning consumption and delayed card-play AP',()=>{
 const p=puzzle('m-rosetta-token','briar-warden-of-thorns',['lead-the-charge-red','arcanic-crackle-red','nimblism-red','wounding-blow-blue']);
 let s=play(load(p),'lead-the-charge-red');s=play(s,'arcanic-crackle-red');s=play(s,'nimblism-red');
 assert.equal(s.tokens.filter(t=>t.card==='embodiment-of-lightning').length,1);
 s=act(s,'weapon');assert.equal(s.physical,5);assert.equal(s.arcane,3);
 assert.equal(s.tokens.filter(t=>t.card==='embodiment-of-lightning').length,1);
 assert.equal(s.history.at(-1).events.some(e=>e.type==='consume-token'),false);
 assert.equal(s.tokens.filter(t=>t.card==='embodiment-of-earth').length,1);
});

test('Crucible resolved in response affects only a later announced spell at AP zero',()=>{
 const p=puzzle('m-crucible-response','kano-dracai-of-aether',['zap-red','voltic-bolt-blue','scalding-rain-blue'],['zap-red']);
 let s=play(load(p),'zap-red');s=act(s,'weapon');s=act(s,'resolve');assert.deepEqual(s.arcaneBuffs,[1]);assert.equal(s.actionPoints,0);
 s=act(s,'kano');s=act(s,'resolve',{banish:true});s=play(s,'zap-red');s=act(s,'resolve');assert.equal(s.arcane,4);assert.deepEqual(s.arcaneBuffs,[]);
 s=act(s,'resolve');assert.equal(s.arcane,7);assert.equal(s.weapon.used,true);
});

test('all 39 prior inputs, results and engine/source hashes are preserved',()=>{
 const base='33bf7f103443dcf8b8b179143ce3b8b048dc18ce';
 const old=JSON.parse(execFileSync('git',['show',`${base}:research/perfect-turn/phase-2/certificates.json`],{encoding:'utf8'}));
 for(const c of old){const now=certs.find(x=>x.id===c.id);for(const key of ['inputHash','implementationHash','maximum','states','leaves','solutions','versions'])assert.equal(stable(now[key]),stable(c[key]),`${c.id}: ${key}`);}
 assert.equal(readFileSync(new URL('../evidence/certificates.json',import.meta.url),'utf8'),execFileSync('git',['show',`${base}:research/perfect-turn/evidence/certificates.json`],{encoding:'utf8'}));
});
