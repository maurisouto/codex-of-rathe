import type {CatalogCard, PitchPerfectAction, PitchPerfectPuzzle, PitchPerfectState, FilteredBuff, WeaponInstance} from "./types";
/**
 * Internal compatibility annotations for the frozen JS profiles. Validated profile branches
 * guarantee the fields they read. These assertions do not add absent fields to old snapshots;
 * the public state retains that optionality and equivalence tests compare the exact raw shape.
 */
export type RuntimePuzzle = PitchPerfectPuzzle & {initial: Required<PitchPerfectPuzzle["initial"]> & Record<"pitch"|"chain"|"banish",string[]>; quality: PitchPerfectPuzzle["quality"] & Record<string,string>};
export type RuntimeAction = Required<PitchPerfectAction>;
export type RuntimeState<B = number | FilteredBuff> = Required<Omit<PitchPerfectState,"buffs" | "weapon" | "weapons">> & {
 buffs: B[]; weapon: WeaponInstance & {uid:string}; weapons: (WeaponInstance & {uid:string})[];
};
export type PlayableCard = CatalogCard & {cost: number; pitch: number; power: number};
