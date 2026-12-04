// Mechanical TypeScript port of research/perfect-turn/value-infect/physical.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../runtime-types';
import type { TokenInstance, AttackEffects, CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../types';
type State = RuntimeState<FilteredBuff>;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
// Isolated schema-6 fork of Phase III executor; old schemas and source fingerprints remain frozen.
import {CARDS,WEAPONS,TOKEN_VALUE} from './registry';
import {stable} from '../phase-2-baseline/engine';
import {payments,pay} from './primitives';
import {IO_PERMISSION,matchesPermission} from '../phase-3/permissions';
import {validate} from './validation';
export {validate};
const card=(s: State,uid: string)=>CARDS[s.cards[uid]] as PlayableCard;
export const powerInZone=(s: State,uid: string,zone: string)=>{const c=card(s,uid);return (c.power??0)+(s.hero==='kayo'&&zone!=='chain'&&c.subtypes.includes('Attack')?1:0);};
export function load(p: RuntimePuzzle){
 const errors=validate(p);if(errors.length)throw new Error(errors.join('\n'));
 return {infectProfile:true,valueProfile:p.objective.type==='MAXIMUM_VALUE',valueGenerated:Object.fromEntries(Object.keys(TOKEN_VALUE).map((t)=>[t,0])),roster:true,hero:p.hero,cards:structuredClone(p.cards),hand:[...p.initial.hand],deck:[...p.initial.deck],arsenal:[...p.initial.arsenal],graveyard:[...p.initial.graveyard],arena:structuredClone(p.initial.arena),weapons:structuredClone(p.initial.weapons),tokens:structuredClone(p.initial.tokens),pitch:[],banish:[],chain:[],chainLinks:[],physical:0,arcane:0,boosts:0,actionPoints:1,resources:0,attacks:0,weaponAttacks:0,played:{attack:0,nonAttack:0,lightning:0},counters:{stealth:0,crank:0},drawn:0,discardedSix:false,discardTriggerUsed:false,heroUsed:false,heroTapped:false,tokenSerial:0,buffs:[],nextActionPoints:0,goldPending:false,pendingAttack:null,stack:[],ending:false,terminal:false,history:[]} as unknown as State;
}
export const takeSteam=(obj: {steam:number},n: number=1)=>{if(obj.steam<n)throw new Error('Insufficient steam.');obj.steam-=n;};
const chooseTwo=(ids: string[])=>ids.flatMap((a,i)=>ids.slice(i+1).map((b)=>[a,b]));
const weaponCost=(s: State,w: State["weapon"])=>Math.max(0,WEAPONS[w.id].cost-(s.hero==='kassai'&&s.drawn>0&&CARDS[w.id].subtypes.includes('Sword')?1:0));
function itemInstants(s: State,out: PitchPerfectAction[]){
 for(const a of s.arena){const c=card(s,a.uid);if(c.effects.retrieve)for(const uid of s.graveyard.filter((uid)=>card(s,uid).classes.includes('Mechanologist')&&card(s,uid).subtypes.includes('Attack')&&card(s,uid).pitch===c.effects.retrieve))for(const pitch of payments(s,2))out.push({kind:'item',item:a.uid,card:uid,pitch});}
}
export function legalActions(s: State): PitchPerfectAction[]{
 if(s.terminal)return [];
 if(s.ending)return [{kind:'finish'}];
 if(s.pendingAttack){
  const out: PitchPerfectAction[] = [{kind:'resolve-attack'}];
  if(s.hero==='uzuri'&&!s.heroUsed&&card(s,s.pendingAttack.uid).effects.stealth)for(const uid of s.hand)out.push({kind:'uzuri',card:uid});
  return out;
 }
 if(s.stack.length)return [{kind:'resolve',crank:false},{kind:'resolve',crank:true}];
 const out: PitchPerfectAction[] = [{kind:'finish'}];if(s.chainLinks.length)out.push({kind:'close-chain'});
 if(s.hero==='terra'&&!s.heroUsed&&s.pitch.some((uid)=>card(s,uid).talents.includes('Earth')))for(const pitch of payments(s,1))out.push({kind:'terra-finish',pitch});
 for(const uid of s.hand.filter((uid)=>card(s,uid).effects.windup))out.push({kind:'discard',card:uid});
 itemInstants(s,out);
 if(s.hero==='dash-io'&&!s.heroUsed&&s.deck.length){const uid=s.deck[0],c=card(s,uid);if(matchesPermission(c,IO_PERMISSION)&&!c.effects.grenade)for(const pitch of payments(s,c.cost+IO_PERMISSION.surcharge))out.push({kind:'io-play',card:uid,pitch});}
 if(s.actionPoints<1)return out;
 if(s.hero==='puffin'&&!s.heroTapped)for(const t of s.tokens.filter((t)=>t.card==='gold'))for(const crank of [false,true])out.push({kind:'puffin',token:t.uid,crank});
 if(s.hero==='kassai'&&!s.heroUsed){const red=s.graveyard.filter((u)=>card(s,u).pitch===1),yellow=s.graveyard.filter((u)=>card(s,u).pitch===2);for(const r of chooseTwo(red))for(const y of chooseTwo(yellow))out.push({kind:'kassai',cards:[...r,...y]});}
 for(const t of s.tokens.filter((t)=>t.card==='gold'))for(const pitch of payments(s,2))out.push({kind:'gold',token:t.uid,pitch});
 for(const w of s.weapons){if(WEAPONS[w.id].steam){for(const pitch of payments(s,1))out.push({kind:'weapon',weapon:w.uid,ability:'load',pitch});if(w.steam)out.push({kind:'weapon',weapon:w.uid,ability:'attack',pitch:[]});}else if(!w.used)for(const pitch of payments(s,weaponCost(s,w)))out.push({kind:'weapon',weapon:w.uid,ability:'attack',pitch});}
 for(const uid of [...s.hand,...s.arsenal]){const c=card(s,uid),fx=c.effects;if(fx.minimumBoosts&&s.boosts<fx.minimumBoosts)continue;for(const pitch of payments(s,c.cost,[uid]))for(const boost of fx.boost&&s.deck.length?[false,true]:[false])for(const crank of fx.item?[false,true]:[false])out.push({kind:'play',card:uid,pitch,boost,crank});}
 return out;
}
export function step(state: State,action: RuntimeAction){
 if(!legalActions(state).some((a)=>stable(a)===stable(action)))throw new Error('Illegal action.');
 const s=structuredClone(state),events: EngineEvent[] = [],emit=(type: string,data={})=>events.push({type,...data});
 const remove=(zone: CardZone,uid: string)=>s[zone].splice(s[zone].indexOf(uid),1);
 const close=()=>{s.graveyard.push(...s.chain);s.chain=[];s.chainLinks=[];s.buffs=s.buffs.filter((b)=>!b.chain);emit('close-chain');};
 const draw=()=>{if(s.deck.length){const uid=s.deck.shift()!;s.hand.push(uid);s.drawn++;emit('draw',{card:uid});}};
 const token=(type: string,steam: number=0)=>{let uid: string;do{uid=`token-${++s.tokenSerial}`;}while(s.tokens.some((t)=>t.uid===uid)||Object.hasOwn(s.cards,uid)||s.weapons.some((w)=>w.uid===uid));const t={uid,card:type,steam,controller:type==='bloodrot-pox'?'opponent':'player'} satisfies TokenInstance;if(!Object.hasOwn(TOKEN_VALUE,type))throw new Error('Unsupported token value '+type);s.valueGenerated[type]++;s.tokens.push(t);emit('create-token',t);return t;};
 const nth=(key: keyof State['counters'],n: number)=>{s.counters[key]=(s.counters[key]??0)+1;return s.counters[key]===n;};
 const crank=(obj: {uid:string;steam:number},choice: boolean)=>{if(choice){takeSteam(obj);s.actionPoints++;emit('crank',{item:obj.uid,steam:obj.steam});if(nth('crank',2)&&s.hero==='puffin')draw();}};
 const enter=(uid: string,choice: boolean)=>{const c=card(s,uid),a={uid,steam:c.effects.steam!};s.arena.push(a);emit('enter-item',{card:uid,steam:a.steam});if(c.effects.ward)emit('neutralized',{ability:'ward-defense'});crank(a,choice);};
 const goldHit=()=>{if(s.goldPending){s.goldPending=false;token('gold');emit('consume-delayed',{ability:'next-weapon-hit-gold'});}};
 function modifiers(c: PlayableCard,weapon: boolean){let bonus=0,goAgain=false;const keep=[];for(const b of s.buffs){const match=b.filter==='any'||b.filter==='weapon'&&weapon||b.filter==='card'&&!weapon||b.filter==='cheap-card'&&!weapon&&c.cost<=1||b.filter==='warrior'&&c.classes.includes('Warrior')||b.filter==='stealth'&&c.effects.stealth;if(match){bonus+=b.power??0;goAgain ||= Boolean(b.goAgain);}else keep.push(b);}s.buffs=keep;return {bonus,goAgain};}
 function resolveAttack(uid: string,bonus: number,goAgain: boolean,weapon: boolean=false,extra: Record<string,JsonValue>={}){
  const c=weapon?CARDS[uid]:card(s,uid),fx: AttackEffects=weapon?WEAPONS[uid]:c.effects;
  const power=(c.power??fx.power??0)+bonus+(fx.discardPower&&s.discardedSix?1:0);
  const amount=Math.max(0,power);s.physical+=amount;emit('damage',{card:uid,power,amount,weapon});
  if(amount>0){emit('hit',{card:uid,weapon});if(weapon)goldHit();else{if(fx.drawOnHit)draw();if(fx.bloodrot){token('bloodrot-pox');emit('assumed-future-damage',{amount:2,assumption:'opponent-does-not-pay',controller:'opponent'});}if(c.classes.includes('Mechanologist')){for(const a of [...s.arena])if(card(s,a.uid).effects.grenade){s.arena.splice(s.arena.indexOf(a),1);s.graveyard.push(a.uid);s.physical+=card(s,a.uid).effects.grenade!;emit('grenade-damage',{card:a.uid,amount:card(s,a.uid).effects.grenade});}}}}
  if(goAgain){s.actionPoints++;emit('go-again');}
  for(const a of c.abilities??[])if(a.classification==='NEUTRALIZED')emit('neutralized',{ability:a.id});
 }
 function announce(uid: string,fromArsenal: boolean,boostGA: boolean=false){
  const c=card(s,uid),m=modifiers(c,false);s.attacks++;s.chain.push(uid);s.chainLinks.push({uid,card:c.id,source:'card',controller:'player',talents:c.talents});
  let ga=Boolean(c.effects.goAgain||m.goAgain||boostGA);if(c.effects.stealth&&nth('stealth',1)&&s.hero==='arakni-solitary-confinement')ga=true;
  if(c.effects.prowl)s.buffs.push({filter:'stealth',power:1,chain:true});
  emit('attack',{card:uid,bonus:m.bonus});
  if(s.hero==='uzuri'){s.pendingAttack={uid,bonus:m.bonus,goAgain:ga,position:s.chainLinks.length-1};emit('open-reaction-step',{card:uid});}
  else resolveAttack(uid,m.bonus,ga);
 }
 if(action.kind==='finish'){close();s.terminal=true;emit('finish',{physical:s.physical,arcane:s.arcane});}
 else if(action.kind==='close-chain')close();
 else if(action.kind==='terra-finish'){pay(s,action.pitch,1,emit);s.heroUsed=true;s.ending=true;token('might');emit('assumed-prefinish',{ability:'terra-end-phase-mapping'});}
 else if(action.kind==='discard'){
  const power=powerInZone(s,action.card,'hand');remove('hand',action.card);s.graveyard.push(action.card);emit('discard',{card:action.card,power});token('might');
  if(power>=6){s.discardedSix=true;if(s.hero==='kayo'&&!s.discardTriggerUsed){s.discardTriggerUsed=true;token('might');}}
 }else if(action.kind==='io-play'){
  pay(s,action.pitch,card(s,action.card).cost+1,emit);remove('deck',action.card);s.heroUsed=true;s.stack.push({kind:'item',card:action.card});s.played.nonAttack++;if(s.nextActionPoints){s.actionPoints+=s.nextActionPoints;s.nextActionPoints=0;}emit('play-as-instant',{card:action.card,permission:IO_PERMISSION});
 }else if(action.kind==='resolve'){const layer=s.stack.pop()!;enter(layer.card!,action.crank);}
 else if(action.kind==='item'){pay(s,action.pitch,2,emit);const a=s.arena.find((a)=>a.uid===action.item)!;s.arena.splice(s.arena.indexOf(a),1);s.graveyard.push(a.uid);remove('graveyard',action.card);s.hand.push(action.card);emit('retrieve-item-card',{item:a.uid,card:action.card});}
 else if(action.kind==='puffin'){close();s.actionPoints--;s.heroTapped=true;const t=s.tokens.find((t)=>t.uid===action.token)!;s.tokens.splice(s.tokens.indexOf(t),1);emit('destroy-token',t);const cog=token('golden-cog',1);crank(cog,action.crank);}
 else if(action.kind==='kassai'){close();s.actionPoints--;for(const uid of action.cards){remove('graveyard',uid);s.banish.push(uid);}s.heroUsed=true;s.goldPending=true;s.actionPoints++;emit('install-delayed',{ability:'next-weapon-hit-gold',cards:action.cards});}
 else if(action.kind==='gold'){close();s.actionPoints--;pay(s,action.pitch,2,emit);const t=s.tokens.find((t)=>t.uid===action.token)!;s.tokens.splice(s.tokens.indexOf(t),1);emit('destroy-token',t);draw();s.actionPoints++;}
 else if(action.kind==='uzuri'){
  s.heroUsed=true;const uid=action.card;remove('hand',uid);s.banish.push(uid);emit('banish-face-down',{card:uid});emit('reveal',{card:uid});const c=card(s,uid);
  if(c.subtypes.includes('Attack')&&c.cost<=2){const old=s.pendingAttack!.uid;remove('chain',old);s.deck.push(old);remove('banish',uid);s.chain.push(uid);s.chainLinks[s.pendingAttack!.position]={uid,card:c.id,source:'card',controller:'player',talents:c.talents};s.pendingAttack={uid,bonus:0,goAgain:Boolean(c.effects.goAgain),position:s.pendingAttack!.position};emit('replace-attacker',{old,card:uid,oldDestination:'deck-bottom'});}
 }else if(action.kind==='resolve-attack'){const p=s.pendingAttack!;s.pendingAttack=null;resolveAttack(p.uid,p.bonus,p.goAgain);}
 else if(action.kind==='weapon'){
  const w=s.weapons.find((w)=>w.uid===action.weapon)!,fx=WEAPONS[w.id];s.actionPoints--;pay(s,action.pitch,action.ability==='load'?1:weaponCost(s,w),emit);
  if(action.ability==='load'){close();if(w.steam===0)w.steam=1;s.actionPoints++;emit('load',{weapon:w.uid,steam:w.steam});}
  else{if(fx.steam)takeSteam(w);else w.used=true;s.attacks++;s.weaponAttacks++;s.chainLinks.push({uid:w.uid,card:w.id,source:'weapon',controller:'player',talents:CARDS[w.id].talents});const m=modifiers(CARDS[w.id] as PlayableCard,true);const bonus=m.bonus+(fx.earthPayment&&action.pitch.some((uid)=>card(s,uid).talents.includes('Earth'))?1:0);resolveAttack(w.id,bonus,Boolean(fx.goAgain||m.goAgain||fx.discardGoAgain&&s.discardedSix),true);}
 }else{
  const uid=action.card,c=card(s,uid),fx=c.effects,isAttack=c.subtypes.includes('Attack'),fromArsenal=s.arsenal.includes(uid);if(!isAttack)close();remove(fromArsenal?'arsenal':'hand',uid);s.actionPoints--;pay(s,action.pitch,c.cost,emit);s.played[isAttack?'attack':'nonAttack']++;
  if(s.nextActionPoints){s.actionPoints+=s.nextActionPoints;emit('next-action-point',{amount:s.nextActionPoints});s.nextActionPoints=0;}
  let boostGA=false;
  if(action.boost){const fuel=s.deck.shift()!;s.banish.push(fuel);s.boosts=(s.boosts??0)+1;boostGA=card(s,fuel).classes.includes('Mechanologist');emit('boost',{card:fuel,boosts:s.boosts});}
  if(isAttack)announce(uid,fromArsenal,boostGA);
  else if(fx.item)enter(uid,action.crank);
  else{
   s.graveyard.push(uid);if(fx.nextActionPoint)s.nextActionPoints++;
   if(fx.nextBuff)s.buffs.push({filter:'cheap-card',power:3});
   if(fx.hitRun){s.buffs.push({filter:'weapon',goAgain:true});if(s.weaponAttacks>0)s.buffs.push({filter:'any',power:fx.hitRun});}
   if(fx.driving)s.buffs.push({filter:'weapon',power:fx.driving,goAgain:true});
   if(fx.warriorBuff)s.buffs.push({filter:'warrior',power:fx.warriorBuff});
   if(fx.earthBuff)s.buffs.push({filter:'card',power:fx.earthBuff});
   if(fx.draw)draw();if(fx.goAgain){s.actionPoints++;emit('go-again');}
  }
 }
 s.history.push({action:structuredClone(action),events});return s;
}
