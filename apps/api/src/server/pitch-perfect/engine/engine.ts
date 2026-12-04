// Mechanical TypeScript port of research/perfect-turn/engine.mjs; profile behavior is frozen.
import type { BaselineState, RosterState, RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from './runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from './types';
type State = RuntimeState;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
import * as baseline from './phase-2-baseline/engine';
import * as roster from './phase-3/engine';
import {isRoster} from './registry';
export const stable=baseline.stable;
export const totalDamage=baseline.totalDamage;
export const validate=(p: RuntimePuzzle)=>isRoster(p)?roster.validate(p):baseline.validate(p);
export const load=(p: RuntimePuzzle)=>isRoster(p)?roster.load(p):baseline.load(p);
export const legalActions=(s: State): PitchPerfectAction[]=>s.roster?roster.legalActions(s as RosterState):baseline.legalActions(s as BaselineState);
export const step=(s: State,a: RuntimeAction)=>s.roster?roster.step(s as RosterState,a):baseline.step(s as BaselineState,a);
export const replay=(p: RuntimePuzzle,actions: RuntimeAction[])=>actions.reduce(step,load(p));
export const outcome=baseline.outcome;
