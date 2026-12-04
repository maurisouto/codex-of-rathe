// Mechanical TypeScript port of research/perfect-turn/phase-2-baseline/phase-2/engine.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../../types';
type State = RuntimeState<number>;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import {CARDS,WEAPONS} from '../registry';
import {stable} from '../phase-1/engine';
import {kanoActions,stepKano} from '../kano-engine';
import {card,payments,pay} from './primitives';
import {validate} from './validation';
export {validate};
export const draconicLinks=(s: State)=>s.chainLinks.filter((l)=>l.controller==='player'&&l.talents.includes('Draconic')).length;
export const faiCost=(s: State)=>Math.max(0,3-draconicLinks(s));
export function load(p: RuntimePuzzle){
 const errors=validate(p);if(errors.length)throw new Error(errors.join('\n'));
 return {expanded:true,hero:p.hero,cards:structuredClone(p.cards),hand:[...p.initial.hand],deck:[...p.initial.deck],arsenal:[...p.initial.arsenal],graveyard:[...p.initial.graveyard],pitch:[],banish:[],chain:[],chainLinks:[],resources:0,actionPoints:1,physical:0,arcane:0,attacks:0,boosts:0,buffs:[],nextHit:[],nextActionPoints:0,played:{attack:0,nonAttack:0,lightning:0},weapon:structuredClone(p.initial.weapon),heroUsed:false,earthMade:false,tokens:[],tokenSerial:0,stack:[],instantPermissions:[],arcaneBuffs:[],history:[],terminal:false} as unknown as State;
}
export function legalActions(s: State): PitchPerfectAction[]{
 if(s.hero==='kano-dracai-of-aether')return kanoActions(s,payments);
 if(s.terminal)return [];
 const out: PitchPerfectAction[] = [{kind:'finish'}],w=WEAPONS[s.weapon.id];
 if(s.chainLinks.length)out.push({kind:'close-chain'});
 if(!s.heroUsed&&s.hero==='fai-rising-rebellion'){
  for(const uid of s.graveyard.filter((uid)=>s.cards[uid]==='phoenix-flame-red'))for(const pitch of payments(s,faiCost(s)))out.push({kind:'hero',card:uid,pitch});
 }
 if(!s.heroUsed&&s.hero==='aurora-shooting-star'&&s.played.lightning>0)for(const pitch of payments(s,2))out.push({kind:'hero',pitch});
 if(s.actionPoints<1)return out;
 if(w.steam){
  for(const pitch of payments(s,1))out.push({kind:'weapon',ability:'load',pitch});
  if(s.weapon.steam>0)out.push({kind:'weapon',ability:'attack',pitch:[]});
 }else if(!s.weapon.used)for(const pitch of payments(s,w.cost))out.push({kind:'weapon',ability:'attack',pitch});
 for(const uid of [...s.hand,...s.arsenal]){
  const c=card(s,uid),fx=c.effects;if(fx.minimumBoosts&&s.boosts<fx.minimumBoosts)continue;
  for(const mode of fx.modal?['draw','power','go-again']:[null])
   for(const bottom of fx.modal?s.hand.filter((x)=>x!==uid):[null])
    for(const pitch of payments(s,c.cost,[uid,bottom]))
     for(const boost of fx.boost&&s.deck.length?[false,true]:[false])
      for(const burn of fx.burnFlame?[null,...s.graveyard.filter((u)=>s.cards[u]==='phoenix-flame-red')]:[null])
       out.push({kind:'play',card:uid,pitch,mode,bottom,boost,burn});
 }
 return out;
}
export function step(state: State,action: RuntimeAction){
 if(!legalActions(state).some((a)=>stable(a)===stable(action)))throw new Error('Illegal action.');
 if(state.hero==='kano-dracai-of-aether')return stepKano(state,action);
 const s=structuredClone(state),events: EngineEvent[] = [],emit=(type: string,data={})=>events.push({type,...data});
 const remove=(zone: CardZone,uid: string)=>s[zone].splice(s[zone].indexOf(uid),1);
 const draw=()=>{if(s.deck.length){const uid=s.deck.shift();s.hand.push(uid);emit('draw',{card:uid});}};
 const close=()=>{s.graveyard.push(...s.chain);s.chain=[];s.chainLinks=[];emit('close-chain');};
 const token=(type: string)=>{const instance={uid:`token-${++s.tokenSerial}`,card:type};s.tokens.push(instance);emit('create-token',instance);if(type==='embodiment-of-earth')emit('neutralized',{ability:'earth-defense'});};
 const earth=()=>{if(s.hero==='briar-warden-of-thorns'&&!s.earthMade){s.earthMade=true;token('embodiment-of-earth');}};
 function attack(c: CatalogCard,uid: string,weapon: boolean,fx: CatalogCard["effects"] & Partial<WeaponDefinition>,goAgain: boolean,mode: string|null){
  s.attacks++;s.chainLinks.push({source:weapon?'weapon':'card',card:c.id,uid,controller:'player',talents:[...c.talents]});if(!weapon)s.chain.push(uid);
  let power=c.power??0;
  if(mode==='power')power+=2;
  if(s.hero==='ira-crimson-haze'&&s.attacks===2){power++;emit('ira-second');}
  if(!weapon&&c.cost<=1){power+=s.buffs.reduce((a,b)=>a+b,0);s.buffs=[];}
  if(fx.rupture&&s.chainLinks.length>=4)power+=3;
  if(fx.flame&&draconicLinks(s)>=2)power++;
  if(fx.draconicGoAgain&&draconicLinks(s)>=2)goAgain=true;
  if(fx.lightningBonus&&s.played.lightning>0){power++;goAgain=true;}
  emit('attack',{card:uid,weapon,power,draconicLinks:draconicLinks(s)});
  if(mode==='draw')draw();
  const arcane=fx.attackArcane??(weapon&&fx.mixedArcane&&s.played.attack>0&&s.played.nonAttack>0?fx.mixedArcane:0);
  if(arcane){s.arcane+=arcane;emit('arcane-damage',{amount:arcane,source:uid});if(!weapon)earth();}
  const damage=Math.max(0,power);s.physical+=damage;emit('damage',{amount:damage,source:uid});
  if(damage>0){emit('hit',{source:uid});if(!weapon){earth();if(fx.drawOnHit)draw();if(s.nextHit.length){const amount=s.nextHit.reduce((a,b)=>a+b,0);s.nextHit=[];s.physical+=amount;emit('hit-effect-damage',{amount});}}}
  if(goAgain){s.actionPoints++;emit('go-again');}
 }
 if(action.kind==='finish'){close();s.terminal=true;emit('finish',{physical:s.physical,arcane:s.arcane});}
 else if(action.kind==='close-chain')close();
 else if(action.kind==='hero'){
  const cost=s.hero==='fai-rising-rebellion'?faiCost(s):2;pay(s,action.pitch,cost,emit);s.heroUsed=true;
  if(s.hero==='fai-rising-rebellion'){remove('graveyard',action.card);s.hand.push(action.card);emit('retrieve-flame',{card:action.card,cost});}
  else token('embodiment-of-lightning');
 }else if(action.kind==='weapon'){
  const w=WEAPONS[s.weapon.id];s.actionPoints--;emit('spend-action-point');
  if(action.ability==='load'){
   close();pay(s,action.pitch,1,emit);const before=s.weapon.steam;if(before===0)s.weapon.steam=1;emit('load',{before,after:s.weapon.steam});s.actionPoints++;emit('go-again');
  }else{
   pay(s,action.pitch,w.cost,emit);if(w.steam)s.weapon.steam--;else s.weapon.used=true;
   const c=CARDS[s.weapon.id];attack(c,'equipped-weapon',true,w,Boolean(w.goAgain),null);
  }
 }else{
  const uid=action.card,c=card(s,uid),fx=c.effects,fromArsenal=s.arsenal.includes(uid),isAttack=c.subtypes.includes('Attack');
  if(!isAttack)close();remove(fromArsenal?'arsenal':'hand',uid);s.actionPoints--;emit('spend-action-point');pay(s,action.pitch,c.cost,emit);
  if(action.bottom){remove('hand',action.bottom);s.deck.push(action.bottom);emit('bottom',{card:action.bottom});}
  if(action.burn){remove('graveyard',action.burn);s.banish.push(action.burn);emit('banish-flame-cost',{card:action.burn});}
  s.played[isAttack?'attack':'nonAttack']++;if(c.talents.includes('Lightning'))s.played.lightning++;
  if(s.nextActionPoints){s.actionPoints+=s.nextActionPoints;emit('next-action-point',{amount:s.nextActionPoints});s.nextActionPoints=0;}
  if(s.hero==='briar-warden-of-thorns'&&!isAttack&&s.played.nonAttack===2)token('embodiment-of-lightning');
  let goAgain=Boolean(fx.goAgain||action.mode==='go-again'||(fx.arsenalGoAgain&&fromArsenal)||action.burn);
  if(isAttack){
   const consumed=s.tokens.filter((t)=>t.card==='embodiment-of-lightning');if(consumed.length){goAgain=true;s.tokens=s.tokens.filter((t)=>t.card!=='embodiment-of-lightning');for(const t of consumed)emit('consume-token',t);}
  }
  if(action.boost){const fuel=s.deck.shift();s.banish.push(fuel);s.boosts++;const success=card(s,fuel).classes.includes('Mechanologist');goAgain ||=success;emit('boost',{card:fuel,success,count:s.boosts});}
  if(isAttack)attack({...c,power:(c.power??0)+(action.burn?2:0)},uid,false,fx,goAgain,action.mode);
  else{
   s.graveyard.push(uid);if(fx.nextActionPoint)s.nextActionPoints++;if(fx.nextBuff){s.buffs.push(3);emit('next-power',{amount:3});}if(fx.nextHit)s.nextHit.push(fx.nextHit);if(fx.arsenalDraw&&fromArsenal)draw();
   if(goAgain){s.actionPoints++;emit('go-again');}
  }
  for(const a of c.abilities.filter((a)=>a.classification==='NEUTRALIZED'))emit('neutralized',{ability:a.id});
 }
 s.history.push({action:structuredClone(action),events});return s;
}
