// Mechanical TypeScript port of research/perfect-turn/phase-2-baseline/phase-1/engine.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../../runtime-types';
import type { PitchPerfectOutcome, CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../../types';
type State = RuntimeState<number>;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import { kanoActions, stepKano } from './kano-engine';
import { CARDS, HEROES, versionsFor, isKano, requiredMechanics } from './registry';
export const stable = (value: unknown)=> JSON.stringify(value, (_,v)=>v && typeof v==='object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))) : v);
const exactKeys = (o:unknown,keys: string[]) => o && typeof o==='object' && !Array.isArray(o) && Object.keys(o).sort().join('|')===keys.slice().sort().join('|');
export function validate(p: RuntimePuzzle) {
  const errors=[];
  if(!exactKeys(p,['id','version','versions','hero','setup','cards','initial','objective','requiredMechanics','quality'])) return ['Invalid puzzle object/schema fields.'];
  if(typeof p.id!=='string' || !/^[a-z0-9-]+$/.test(p.id) || !Number.isInteger(p.version) || p.version<1) errors.push('Invalid identity/version.');
  if(stable(p.versions)!==stable(versionsFor(p.hero))) errors.push('Certification version mismatch; revalidation required.');
  const hero=typeof p.hero==='string' && Object.hasOwn(HEROES,p.hero) ? HEROES[p.hero] : undefined;
  const heroCard=typeof p.hero==='string' && Object.hasOwn(CARDS,p.hero) ? CARDS[p.hero] : undefined;
  if(!hero || heroCard?.text!==hero.text || !heroCard?.legalFormats?.includes('Open')) return [...errors,'Unsupported/changed hero or legality.'];
  if(!exactKeys(p.setup,['dashItem']) || p.setup.dashItem!=='declined') errors.push('Explicit optional Dash item decline required; items are unsupported.');
  if(!exactKeys(p.initial,['hand','deck','arsenal','resources','actionPoints'])) return [...errors,'Invalid initial state fields.'];
  const zones: CardZone[] = ['hand','deck','arsenal'];
  if(zones.some((z)=>!Array.isArray(p.initial[z]) || p.initial[z].some((x)=>typeof x!=='string'))) return [...errors,'Invalid zones.'];
  if(p.initial.resources!==0 || p.initial.actionPoints!==1) errors.push('Start-of-action-phase puzzle requires RP=0, AP=1.');
  if(p.initial.hand.length>4 || p.initial.arsenal.length>1) errors.push('Hand/intellect or arsenal capacity exceeded.');
  if(!p.cards || typeof p.cards!=='object' || Array.isArray(p.cards)) return [...errors,'Invalid card instances.'];
  const refs=zones.flatMap((z)=>p.initial[z]);
  if(new Set(refs).size!==refs.length || stable([...refs].sort())!==stable(Object.keys(p.cards).sort())) errors.push('Instances must occur exactly once across zones.');
  const counts: Record<string,number> = {};
  for(const [uid,id] of Object.entries(p.cards)) {
    if(!/^[a-zA-Z0-9-]+$/.test(uid)) errors.push('Invalid instance id.');
    const c=CARDS[id];
    if(!c || c.status!=='SUPPORTED' || c.abilities.some((a)=>a.classification==='UNSUPPORTED')) {errors.push(`Unsupported card: ${id}`);continue;}
    if(!c.legalFormats.includes('Open') || !c.legalHeroes.includes(hero?.family) || c.talents.length || !c.classes.every((x)=>x==='Generic'||x===hero?.class)) errors.push(`Hero/class/talent/format mismatch: ${id}`);
    if(isKano(p) && !c.effects.arcane) errors.push(`Kano profile supports only registered arcane spells: ${id}`);
    counts[id]=(counts[id]??0)+1;
    if(counts[id]>2) errors.push(`Conservative partial-deck copy cap exceeded: ${id}`);
  }
  if(!exactKeys(p.objective,['type','threshold']) || !['MAXIMUM_DAMAGE','MINIMUM_DAMAGE'].includes(p.objective.type) || (p.objective.type==='MAXIMUM_DAMAGE' ? p.objective.threshold!==null : !Number.isInteger(p.objective.threshold)||p.objective.threshold!<=0)) errors.push('Invalid objective.');
  if(!Array.isArray(p.requiredMechanics)||stable(p.requiredMechanics)!==stable(requiredMechanics(p))) errors.push('Mechanics coverage declaration mismatch.');
  if(!exactKeys(p.quality,['theme','difficulty','explanation','risk','approval']) || ['theme','explanation','risk'].some((k)=>typeof p.quality[k]!=='string'||!p.quality[k].trim()) || !['introductory','intermediate','advanced'].includes(p.quality.difficulty) || p.quality.approval!=='PENDING_PO') errors.push('Missing quality assessment; human approval must remain separate.');
  return errors;
}
export function load(p: RuntimePuzzle) {
  const errors=validate(p); if(errors.length) throw new Error(errors.join('\n'));
  return {hero:p.hero,cards:structuredClone(p.cards),hand:[...p.initial.hand],deck:[...p.initial.deck],arsenal:[...p.initial.arsenal],pitch:[],chain:[],graveyard:[],banish:[],resources:0,actionPoints:1,attacks:0,boosts:0,buffs:[],nextActionPoints:0,physical:0,history:[],terminal:false,...(isKano(p)?{arcane:0,stack:[],instantPermissions:[],arcaneBuffs:[]}: {})} as unknown as State;
}
const card=(s: State,uid: string)=>CARDS[s.cards[uid]] as PlayableCard;
// Pitching is not a free-standing action: no speculative resource generation.
function payments(s: State,cost: number,excluded: (string|null)[]) {
  const paths: string[][]=[];
  function visit(remaining: string[],rp: number,chosen: string[]) {
    if(rp>=cost){paths.push(chosen);return;}
    for(const uid of remaining) visit(remaining.filter((x)=>x!==uid),rp+card(s,uid).pitch,[...chosen,uid]);
  }
  visit(s.hand.filter((x)=>!excluded.includes(x)),s.resources,[]);
  return paths;
}
export function legalActions(s: State): PitchPerfectAction[] {
  if(isKano(s)) return kanoActions(s,payments);
  if(s.terminal) return [];
  const actions: PitchPerfectAction[] = [{kind:'finish'}];
  if(s.actionPoints<1) return actions;
  for(const uid of [...s.hand,...s.arsenal]) {
    const c=card(s,uid),fx=c.effects;
    if(fx.minimumBoosts && s.boosts<fx.minimumBoosts) continue;
    for(const mode of fx.modal ? ['draw','power','go-again'] : [null])
      for(const bottom of fx.modal ? s.hand.filter((x)=>x!==uid) : [null])
        for(const pitch of payments(s,c.cost,[uid,bottom]))
          for(const boost of fx.boost && s.deck.length ? [false,true] : [false])
            actions.push({kind:'play',card:uid,pitch,mode,bottom,boost});
  }
  return actions;
}
const remove=(s: State,zone: CardZone,uid: string)=>{s[zone].splice(s[zone].indexOf(uid),1);};
const draw=(s: State)=>{if(s.deck.length)s.hand.push(s.deck.shift()!);};
export function step(state: State,action: RuntimeAction) {
  if(!legalActions(state).some((a)=>stable(a)===stable(action))) throw new Error('Illegal action.');
  if(isKano(state)) return stepKano(state,action);
  const s=structuredClone(state), events: EngineEvent[]=[];
  const emit=(type: string,data={})=>events.push({type,...data});
  if(action.kind==='finish') {
    s.graveyard.push(...s.chain);s.chain=[];s.terminal=true;
    emit('finish',{physical:s.physical});
  } else {
    const c=card(s,action.card),fx=c.effects;
    if(!c.subtypes.includes('Attack')) {s.graveyard.push(...s.chain);s.chain=[];emit('close-chain');}
    remove(s,s.hand.includes(action.card)?'hand':'arsenal',action.card);
    s.actionPoints--;emit('spend-action-point');
    for(const uid of action.pitch) {remove(s,'hand',uid);s.pitch.push(uid);s.resources+=card(s,uid).pitch;emit('pitch',{card:uid,resources:s.resources});}
    s.resources-=c.cost;emit('pay',{cost:c.cost,resources:s.resources});
    if(s.nextActionPoints){s.actionPoints+=s.nextActionPoints;emit('next-action-point',{amount:s.nextActionPoints});s.nextActionPoints=0;}
    if(action.bottom) {remove(s,'hand',action.bottom);s.deck.push(action.bottom);emit('bottom',{card:action.bottom});}
    let goAgain=Boolean(fx.goAgain || action.mode==='go-again');
    if(action.boost) {
      const fuel=s.deck.shift()!;s.banish.push(fuel);s.boosts++;
      const success=card(s,fuel).classes.includes('Mechanologist');goAgain ||= success;
      emit('boost',{card:fuel,success,count:s.boosts});
    }
    if(c.subtypes.includes('Attack')) {
      s.chain.push(action.card);s.attacks++;
      let power=c.power+(action.mode==='power'?2:0);
      if(s.hero==='ira-crimson-haze' && s.attacks===2){power++;emit('ira-second');}
      if(c.cost<=1){power+=s.buffs.reduce((a,b)=>a+b,0);s.buffs=[];}
      emit('attack',{card:action.card,power});
      if(action.mode==='draw'){draw(s);emit('attack-draw');}
      const damage=Math.max(0,power);s.physical+=damage;emit('damage',{amount:damage});
      if(damage>0){emit('hit');if(fx.drawOnHit){draw(s);emit('on-hit-draw');}}
    } else {
      s.graveyard.push(action.card);
      if(fx.nextActionPoint) s.nextActionPoints++;
      if(fx.nextBuff) {s.buffs.push(3);emit('next-power',{amount:3});}
    }
    for(const a of c.abilities.filter((a)=>a.classification==='NEUTRALIZED'))emit('neutralized',{ability:a.id});
    if(goAgain){s.actionPoints++;emit('go-again');}
  }
  s.history.push({action:structuredClone(action),events});return s;
}
export function replay(p: RuntimePuzzle,actions: RuntimeAction[]) {return actions.reduce(step,load(p));}
export const totalDamage = (s: Pick<State,'physical'|'arcane'>)=> s.physical+(s.arcane??0);
export function outcome(p: RuntimePuzzle,s: Pick<State,'terminal'|'physical'|'arcane'>,maximum: number): PitchPerfectOutcome {
  if(!s.terminal)return {complete:false,success:false};
  return {complete:true,damage:totalDamage(s),success:p.objective.type==='MINIMUM_DAMAGE'?totalDamage(s)>=p.objective.threshold!:totalDamage(s)===maximum};
}
