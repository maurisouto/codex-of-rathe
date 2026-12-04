// Mechanical TypeScript port of research/perfect-turn/phase-3/permissions.mjs; profile behavior is frozen.
import type { RuntimePuzzle, RuntimeAction, RuntimeState, PlayableCard } from '../runtime-types';
import type { CatalogCard, HeroDefinition, WeaponDefinition, MechanicDefinition, FilteredBuff, PitchPerfectAction, EngineEvent, JsonValue, InitialTokenDeclaration } from '../types';
type State = RuntimeState;
type CardZone = 'hand'|'deck'|'arsenal'|'pitch'|'chain'|'graveyard'|'banish';
type Emit = (type: string, data?: Record<string, JsonValue | undefined>) => void;
type Payments = (s: State, cost: number, excluded: (string|null)[]) => string[][];
type Permission = {class?:string;subtype?:string;minimumCost?:number;maximumCost?:number;surcharge?:number;zone?:string;asInstant?:boolean};
// Generalizes Kano's source/type predicate and AP-free play semantics without editing frozen profiles.
export const IO_PERMISSION=Object.freeze({zone:'deck',class:'Mechanologist',subtype:'Item',minimumCost:0,maximumCost:1,surcharge:1,asInstant:true});
export function matchesPermission(card: PlayableCard | null | undefined,permission: Permission){return Boolean(card&&(!permission.class||card.classes.includes(permission.class))&&(!permission.subtype||card.subtypes.includes(permission.subtype))&&card.cost>=(permission.minimumCost??0)&&card.cost<=(permission.maximumCost??Infinity));}
export const KANO_PERMISSION=Object.freeze({zone:'banish',subtype:'Non-Attack',asInstant:true});
