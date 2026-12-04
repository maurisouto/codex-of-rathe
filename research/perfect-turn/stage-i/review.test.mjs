import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ROSTER_PUZZLES,puzzle} from '../phase-3/puzzles.mjs';
import {load,legalActions,step,totalDamage,stable} from '../engine.mjs';
import {checkCertificate} from '../validator.mjs';

const p = number => ROSTER_PUZZLES.find(p => p.id.includes(`-${number}-`));
function act(s,kind,fields={}) {
  const action=legalActions(s).find(a=>a.kind===kind&&Object.entries(fields).every(([k,v])=>stable(a[k])===stable(v)));
  assert.ok(action,JSON.stringify({kind,fields}));
  return step(s,action);
}
const play=(s,uid,pitch=[])=>act(s,'play',{card:uid,pitch,boost:false,crank:false});

test('independent Kayo 59 accounting: 3+6, printed combat power, real discard',()=>{
  let s=load(p(59));s=act(s,'discard',{card:'c1'});
  assert.deepEqual(s.graveyard,['c1']);assert.equal(s.tokens.length,2);
  s=act(s,'weapon',{weapon:'w1',pitch:['c3']});
  assert.deepEqual([s.physical,s.resources,s.actionPoints],[3,1,1]);
  s=play(s,'c2',['c4']);assert.deepEqual([s.physical,s.resources,s.actionPoints],[9,1,0]);
  assert.equal(totalDamage(act(s,'finish')),9);
});

test('independent Kassai 52 accounting: actual draw, two free swords, 5+5+2',()=>{
  let s=play(load(p(52)),'c1',['c3']);assert.deepEqual(s.hand,['c2','c4','c5']);
  s=play(s,'c4');s=act(s,'weapon',{weapon:'w1',pitch:[]});
  assert.deepEqual([s.physical,s.resources,s.actionPoints],[5,0,1]);
  s=play(s,'c2');s=act(s,'weapon',{weapon:'w2',pitch:[]});
  assert.deepEqual([s.physical,s.resources,s.actionPoints],[10,0,1]);
  s=play(s,'c5');assert.equal(totalDamage(act(s,'finish')),12);
});

test('independent Uzuri 62 accounting: paid opener then real replacement, 6+4',()=>{
  let s=play(load(p(62)),'c3');s=play(s,'c1');
  assert.deepEqual([s.physical,s.actionPoints,s.resources],[0,1,0]);
  s=act(s,'uzuri',{card:'c2'});
  assert.deepEqual(s.deck,['c1']);assert.deepEqual(s.chain,['c2']);
  assert.equal(s.chainLinks.length,1);assert.equal(s.played.attack,1);
  s=act(s,'resolve-attack');assert.equal(s.physical,6);
  s=play(s,'c4');s=act(s,'resolve-attack');assert.equal(totalDamage(act(s,'finish')),10);
});

test('independent Uzuri 64 swap line is optimal at 11; buffing the old attacker loses 3',()=>{
  function line(earlyBuff) {
    let s=act(load(p(64)),'weapon',{weapon:'w1',pitch:['c4']});
    s=play(s,'c1');if(earlyBuff)s=play(s,'c5');
    s=play(s,'c2');assert.equal(s.physical,1);
    s=act(s,'uzuri',{card:'c3'});assert.deepEqual(s.deck,['c2']);
    assert.equal(s.pendingAttack.bonus,0);s=act(s,'resolve-attack');
    assert.deepEqual(s.deck,[]);assert.ok(s.hand.includes('c2'));assert.equal(s.drawn,1);
    if(!earlyBuff)s=play(s,'c5');s=play(s,'c2');
    assert.ok(!legalActions(s).some(a=>a.kind==='uzuri'));
    s=act(s,'resolve-attack');return act(s,'finish');
  }
  assert.equal(totalDamage(line(false)),11);assert.equal(totalDamage(line(true)),8);
});

test('Uzuri cost-three failure spends the real card and allowance without moving the opener',()=>{
  const q=puzzle('stage-i-ineligible-three','uzuri',['isolate-red','raging-onslaught-red']);
  let s=play(load(q),'c1');s=act(s,'uzuri',{card:'c2'});
  assert.deepEqual(s.banish,['c2']);assert.deepEqual(s.chain,['c1']);assert.deepEqual(s.deck,[]);
  assert.equal(s.heroUsed,true);assert.deepEqual(legalActions(s),[{kind:'resolve-attack'}]);
  s=act(s,'resolve-attack');assert.equal(s.physical,3);
});

test('Puffin second Crank draws once even across a Cog and three real item entries',()=>{
  const q=puzzle('stage-i-four-cranks','puffin',['boom-grenade-red','boom-grenade-red','backup-protocol-blu-blue'],['wounding-blow-red','wounding-blow-yellow'],[],{gold:1});
  let s=act(load(q),'play',{card:'c1',crank:true});
  s=act(s,'puffin',{crank:true});assert.deepEqual(s.deck,['c5']);assert.equal(s.drawn,1);
  s=act(s,'play',{card:'c2',crank:true});s=act(s,'play',{card:'c3',crank:true});
  assert.equal(s.counters.crank,4);assert.equal(s.drawn,1);assert.deepEqual(s.deck,['c5']);
  assert.ok(s.arena.every(a=>a.steam===0));assert.equal(s.actionPoints,1);
});

test('reviewed certificates reject modified objective, zones, score or reference trace',()=>{
  const q=p(62),c=JSON.parse(readFileSync(new URL('../phase-3/certificates.json',import.meta.url))).find(c=>c.id===q.id);
  const objective=structuredClone(q);objective.objective={type:'MINIMUM_DAMAGE',threshold:1};
  assert.ok(checkCertificate(objective,c).length);
  const zone=structuredClone(q);zone.initial.hand.pop();assert.ok(checkCertificate(zone,c).length);
  const score=structuredClone(c);score.maximum++;assert.ok(checkCertificate(q,score).length);
  const trace=structuredClone(c);trace.solutions=[[{kind:'uzuri',card:'c2'}]];
  assert.ok(checkCertificate(q,trace).length);
});
