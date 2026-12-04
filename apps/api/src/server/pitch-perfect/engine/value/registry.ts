// Mechanical TypeScript port of research/perfect-turn/value/registry.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../types';
type State = RuntimeState;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
// Adjustable PO product hypothesis, not a rules claim or future damage estimate.
export const VALUE_VERSIONS=Object.freeze({schema:'5',rules:'pt-value-0.1',engine:'0.4.0+value.1',registry:'value-weights-0.1',catalog:'3.6.239',legality:'catalog-open-partial-3'});
export const TOKEN_VALUE: Readonly<Record<string,{classification: import("../types").Classification;weight:number;assumption?:string}>>=Object.freeze({
 might:Object.freeze({classification:'ACTIVE',weight:1}),
 gold:Object.freeze({classification:'ACTIVE',weight:1}),
 'golden-cog':Object.freeze({classification:'ACTIVE',weight:1}),
});
export const DAMAGE_WEIGHT=1;
export const isValue=(p: RuntimePuzzle | null | undefined)=>p?.versions?.schema==='5'||p?.objective?.type==='MAXIMUM_VALUE';
