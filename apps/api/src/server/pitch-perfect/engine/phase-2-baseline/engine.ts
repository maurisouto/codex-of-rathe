// Mechanical TypeScript port of research/perfect-turn/phase-2-baseline/engine.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../types';
type State = RuntimeState<number>;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import * as legacy from './phase-1/engine';
import {isExpanded} from './registry';
import * as expanded from './phase-2/engine';
export const stable=legacy.stable;
export const totalDamage=legacy.totalDamage;
export const validate=(p: RuntimePuzzle)=>isExpanded(p)?expanded.validate(p):legacy.validate(p);
export const load=(p: RuntimePuzzle)=>isExpanded(p)?expanded.load(p):legacy.load(p);
export const legalActions=(s: State): PitchPerfectAction[]=>s.expanded?expanded.legalActions(s):legacy.legalActions(s);
export const step=(s: State,a: RuntimeAction)=>s.expanded?expanded.step(s,a):legacy.step(s,a);
export const replay=(p: RuntimePuzzle,actions: RuntimeAction[])=>actions.reduce(step,load(p));
export const outcome=legacy.outcome;
