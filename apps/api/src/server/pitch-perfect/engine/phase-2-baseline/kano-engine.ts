// Mechanical TypeScript port of research/perfect-turn/phase-2-baseline/kano-engine.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../types';
type State = RuntimeState<number>;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import { CARDS } from './registry';
const card = (s: State, uid: string) => CARDS[s.cards[uid]] as PlayableCard;
const canBanish = (s: State)=> {
  const top = card(s, s.deck[0]);
  return top?.types.includes('Action') && top.subtypes.includes('Non-Attack');
};

// Only the opt-in Kano profile uses explicit priority windows. Legacy transactions stay atomic.
export function kanoActions(s: State, payments: Payments): PitchPerfectAction[] {
  if (s.terminal) return [];
  const actions: PitchPerfectAction[] = s.stack.length ? [] : [{kind:'finish'}];
  if(s.weapon && !s.weapon.used)for(const pitch of payments(s,1,[]))actions.push({kind:'weapon',ability:'amplify',pitch});
  if (s.stack.length) {
    actions.push({kind:'resolve',banish:false});
    if (s.stack.at(-1)!.kind==='kano' && canBanish(s)) actions.push({kind:'resolve',banish:true});
  }
  for (const pitch of payments(s,3,[])) actions.push({kind:'kano',pitch});
  const normal = s.stack.length===0 && s.actionPoints>0 ? [...s.hand,...s.arsenal] : [];
  for (const uid of [...normal,...s.instantPermissions]) {
    const c=card(s,uid);
    for (const pitch of payments(s,c.cost,[uid])) {
      actions.push({kind:'play',card:uid,pitch,mode:null,bottom:null,boost:false});
    }
  }
  return actions;
}

export function stepKano(state: State, action: RuntimeAction) {
  const s=structuredClone(state),events: EngineEvent[] = [];
  const emit=(type: string,data={})=>events.push({type,...data});
  const pay=(cost: number)=>{
    for (const uid of action.pitch) {
      s.hand.splice(s.hand.indexOf(uid),1);s.pitch.push(uid);
      s.resources+=card(s,uid).pitch;emit('pitch',{card:uid,resources:s.resources});
    }
    s.resources-=cost;emit('pay',{cost,resources:s.resources});
  };
  if (action.kind==='finish') {
    s.terminal=true;emit('finish',{physical:s.physical,arcane:s.arcane,total:s.physical+s.arcane});
  } else if (action.kind==='weapon') {
    pay(1);s.weapon.used=true;s.stack.push({kind:'crucible'});emit('activate-crucible');
  } else if (action.kind==='kano') {
    pay(3);s.stack.push({kind:'kano'});emit('activate-kano');
  } else if (action.kind==='play') {
    const uid=action.card,c=card(s,uid),asInstant=s.instantPermissions.includes(uid);
    if (asInstant) {
      s.banish.splice(s.banish.indexOf(uid),1);
      s.instantPermissions.splice(s.instantPermissions.indexOf(uid),1);
    } else {
      const zone=s.hand.includes(uid)?'hand':'arsenal';s[zone].splice(s[zone].indexOf(uid),1);
      s.actionPoints--;emit('spend-action-point');
    }
    pay(c.cost);
    // CR 5.1.2a: next-card replacements attach on announcement, never retroactively on resolution.
    const bonus=s.arcaneBuffs.reduce((a,b)=>a+b,0);s.arcaneBuffs=[];
    s.stack.push({kind:'spell',card:uid,bonus});emit('announce-spell',{card:uid,asInstant,bonus});
  } else {
    const layer=s.stack.pop()!;
    if(layer.kind==='crucible'){s.arcaneBuffs.push(1);emit('next-arcane',{amount:1});}
    else if (layer.kind==='kano') {
      emit('look',{card:s.deck[0]??null});
      if (action.banish) {
        const uid=s.deck.shift()!;s.banish.push(uid);s.instantPermissions.push(uid);
        emit('banish-permission',{card:uid});
      }
    } else {
      const c=card(s,layer.card!),amount=c.effects.arcane!+layer.bonus!;
      s.arcane+=amount;emit('arcane-damage',{card:layer.card!,amount});
      if (c.effects.arcaneAmplifier) {s.arcaneBuffs.push(amount);emit('next-arcane',{amount});}
      s.graveyard.push(layer.card!);emit('resolve-spell',{card:layer.card!});
    }
  }
  s.history.push({action:structuredClone(action),events});return s;
}
