// Mechanical TypeScript port of research/perfect-turn/value-infect/engine.mjs; profile behavior is frozen.
import type { RosterState, RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../runtime-types';
import type { PitchPerfectOutcome, CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../types';
type State = RuntimeState;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import * as prior from '../value/engine';
import * as physical from './physical';
import {powerInZone as priorPower} from '../phase-3/engine';
import {isInfect,TOKEN_VALUE,DAMAGE_WEIGHT} from './registry';
export {stable,totalDamage} from '../engine';
export const validate=(p: RuntimePuzzle)=>isInfect(p)?physical.validate(p):prior.validate(p);
export const load=(p: RuntimePuzzle)=>isInfect(p)?physical.load(p):prior.load(p);
export const legalActions=(s: State): PitchPerfectAction[]=>s.infectProfile?physical.legalActions(s as RosterState):prior.legalActions(s);
export const step=(s: State,a: RuntimeAction)=>s.infectProfile?physical.step(s as RosterState,a):prior.step(s,a);
export const replay=(p: RuntimePuzzle,actions: RuntimeAction[])=>actions.reduce(step,load(p));
export const powerInZone=(s: State,uid: string,zone: string)=>s.infectProfile?physical.powerInZone(s as RosterState,uid,zone):priorPower(s as RosterState,uid,zone);
export function breakdown(s: State){
 if(!s.infectProfile)return prior.breakdown(s);
 const tokens=Object.entries(s.valueGenerated).map(([type,count])=>{if(!Object.hasOwn(TOKEN_VALUE,type)||!Number.isInteger(count)||count<0)throw new Error('Invalid generation ledger.');return {type,count,weight:TOKEN_VALUE[type].weight,value:count*TOKEN_VALUE[type].weight};});
 const damageValue=prior.totalDamage(s)*DAMAGE_WEIGHT,tokenValue=tokens.reduce((n,t)=>n+t.value,0);
 return {physical:s.physical,arcane:s.arcane??0,damage:prior.totalDamage(s),damageValue,tokens,tokenValue,total:damageValue+tokenValue};
}
export const score=(s: State)=>s.infectProfile?(s.valueProfile?breakdown(s).total:prior.totalDamage(s)):prior.score(s);
export const outcome=(p: RuntimePuzzle,s: State,maximum: number): PitchPerfectOutcome=>isInfect(p)?{success:s.terminal&&score(s)===maximum,score:score(s),breakdown:breakdown(s)}:prior.outcome(p,s,maximum);
