// Mechanical TypeScript port of research/perfect-turn/phase-2-baseline/phase-2/primitives.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../../types';
type State = RuntimeState<number>;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import {CARDS} from '../registry';
export const card=(s: State,uid: string)=>CARDS[s.cards[uid]] as PlayableCard;
export function payments(s: State,cost: number,excluded: (string|null)[]=[]){
 const out: PitchPerfectAction[] = [];
 function visit(ids: string[],rp: number,chosen: string[]){if(rp>=cost){out.push(chosen);return;}for(const uid of ids)visit(ids.filter((x)=>x!==uid),rp+card(s,uid).pitch,[...chosen,uid]);}
 visit(s.hand.filter((x)=>!excluded.includes(x)),s.resources,[]);return out;
}
export function pay(s: State,pitch: string[],cost: number,emit){
 for(const uid of pitch){s.hand.splice(s.hand.indexOf(uid),1);s.pitch.push(uid);s.resources+=card(s,uid).pitch;emit('pitch',{card:uid,resources:s.resources});}
 s.resources-=cost;emit('pay',{cost,resources:s.resources});
}
