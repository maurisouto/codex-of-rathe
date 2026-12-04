// Mechanical TypeScript port of research/perfect-turn/value-infect/registry.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../types';
type State = RuntimeState;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import * as prior from '../registry';
import {TOKEN_VALUE as previousWeights} from '../value/registry';
import entries from './catalog-data';
export * from '../registry';
export const CARDS: Record<string,CatalogCard> ={...prior.CARDS,...Object.fromEntries(entries.map((c)=>[c.id,c]))};
export const INFECT_VERSIONS=Object.freeze({schema:'6',rules:'pt-value-infect-0.2',engine:'0.4.0+infect.1',registry:'value-weights-0.2',catalog:'3.6.239',legality:'catalog-open-partial-3'});
export const TOKEN_VALUE: Readonly<Record<string,{classification: import("../types").Classification;weight:number;assumption?:string}>>=Object.freeze({...previousWeights,'bloodrot-pox':Object.freeze({classification:'ACTIVE',assumption:'opponent-does-not-pay',weight:2})});
export {DAMAGE_WEIGHT} from '../value/registry';
export const isInfect=(p: RuntimePuzzle | null | undefined)=>p?.versions?.schema==='6';
export const MECHANICS: Record<string,MechanicDefinition> ={...prior.MECHANICS,'bloodrot-on-hit':['ACTIVE',['stealth'],'Positive card hit creates one Bloodrot Pox under opponent control.'],'bloodrot-valuation':['ASSUMED',[],'Count two future damage as value only, assuming the opponent does not pay.']};
export function requiredMechanics(p: RuntimePuzzle){
 if(!isInfect(p))return prior.requiredMechanics(p);
 const found=new Set(['action-points','pitch-payment','zones','weapons','first-stealth','bloodrot-valuation']);
 for(const id of Object.values(p.cards??{}))for(const m of CARDS[id]?.mechanics??[])found.add(m);
 return [...found].sort();
}
