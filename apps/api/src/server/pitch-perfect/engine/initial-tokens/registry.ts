// Mechanical TypeScript port of research/perfect-turn/initial-tokens/registry.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../types';
type State = RuntimeState;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import * as physical from '../registry';
import {MECHANICS as previousMechanics} from '../value-infect/registry';
export * from '../value-infect/registry';
export const INITIAL_VERSIONS=Object.freeze({schema:'7',rules:'pt-initial-tokens-0.1',engine:'0.4.0+initial-tokens.1',registry:'initial-tokens-0.1',catalog:'3.6.239',legality:'catalog-open-partial-3'});
export const MAX_INITIAL_TOKENS=2;
export const INITIAL_TOKEN_TYPES: Readonly<Record<string,{classification: import("../types").Classification;controller?:"player"|"opponent";steam?:number;reason?:string}>>=Object.freeze({
 gold:Object.freeze({classification:'ACTIVE',controller:'player',steam:0}),
 might:Object.freeze({classification:'UNSUPPORTED',reason:'Existing start-of-turn Might destruction/buff must be resolved before an action-phase snapshot; not implemented here.'}),
 'golden-cog':Object.freeze({classification:'UNSUPPORTED',reason:'Existing Cog upkeep must be resolved before an action-phase snapshot; not implemented here.'}),
});
export const MECHANICS: Record<string,MechanicDefinition> ={...previousMechanics,'initial-tokens':['ACTIVE',['zones'],'Validated counted setup assets expand to unique player-controlled instances before the action phase; no creation event or free action.']};
export const isInitialTokens=(p: RuntimePuzzle | null | undefined)=>p?.versions?.schema==='7';
export function requiredMechanics(p: RuntimePuzzle){
 if(!isInitialTokens(p))return physical.requiredMechanics(p);
 const mechanics=physical.requiredMechanics({...p,versions:physical.ROSTER_VERSIONS});
 return [...new Set([...mechanics,'initial-tokens',...(Array.isArray(p.initialTokens)?p.initialTokens:[]).map((t)=>t?.type).filter((t)=>typeof t==='string')])].sort();
}
