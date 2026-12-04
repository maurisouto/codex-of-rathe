/** Versioned raw engine contracts. Views and session validation belong to later stages. */
export type Classification = "ACTIVE" | "ASSUMED" | "NEUTRALIZED" | "UNSUPPORTED";
export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };
export type ProfileVersions = { schema: string; rules: string; engine: string; registry: string; catalog: string; legality: string };
export type FilteredBuff = { filter: string; power?: number; goAgain?: boolean; chain?: boolean };
export type CardEffects = Partial<Record<
  "goAgain" | "nextActionPoint" | "nextBuff" | "drawOnHit" | "modal" | "boost" | "arcaneAmplifier" |
  "rupture" | "flame" | "draconicGoAgain" | "lightningBonus" | "arsenalGoAgain" | "arsenalDraw" |
  "burnFlame" | "stealth" | "prowl" | "item" | "ward" | "windup" | "discardPower" | "draw" | "bloodrot", boolean>> &
  Partial<Record<"minimumBoosts" | "arcane" | "attackArcane" | "mixedArcane" | "nextHit" | "steam" | "retrieve" | "grenade" | "hitRun" | "driving" | "warriorBuff" | "earthBuff", number>>;
export type CatalogCard = {
  id: string; name: string; text: string; cost: number | null; pitch: number | null; power: number | null;
  classes: string[]; talents: string[]; types: string[]; subtypes: string[]; legalHeroes: string[]; legalFormats: string[];
  art: string | null; status: string; effects: CardEffects; mechanics: string[];
  abilities: { id: string; classification: Classification }[];
  printings?: number; reason?: string;
};
export type CatalogSnapshot = { catalogVersion: string; scope?: string; counts: Record<string, number>; entries: CatalogCard[] };
export type HeroDefinition = {family: string; class: string; classes?: string[]; talents?: string[]; text: string; mechanic: string; classification: Classification; semantics: string};
export type WeaponDefinition = {cost: number; power?: number; once: boolean; attack?: boolean; goAgain?: boolean; steam?: boolean; draconicGoAgain?: boolean; lightningBonus?: boolean; mixedArcane?: number; instant?: boolean; amplifier?: number; neutralDefense?: boolean; sword?: boolean; earthPayment?: boolean; discardGoAgain?: boolean};
/** Card effects or a weapon definition read by the shared attack code; `steam` is a count on items and a flag on weapons. */
export type AttackEffects = Omit<CardEffects,"steam"> & Omit<Partial<WeaponDefinition>,"steam"> & {steam?: number | boolean};
export type MechanicDefinition = [Classification, string[], string];
export type WeaponInstance = {id: string; steam: number; used: boolean; uid?: string};
export type TokenInstance = {uid: string; card: string; steam?: number; controller?: "player" | "opponent"};
export type ItemInstance = {uid: string; steam: number};
export type InitialTokenDeclaration = {type: string; count: number};
export type PitchPerfectPuzzle = {
  id: string; version: number; versions: ProfileVersions; hero: string;
  setup: {dashItem?: string; assumptions?: string[]}; cards: Record<string, string>;
  initial: {hand: string[]; deck: string[]; arsenal: string[]; resources: number; actionPoints: number;
    graveyard?: string[]; arena?: ItemInstance[]; weapon?: WeaponInstance; weapons?: WeaponInstance[];
    heroUsed?: boolean; heroTapped?: boolean; tokens?: TokenInstance[]};
  initialTokens?: InitialTokenDeclaration[];
  objective: {type: "MAXIMUM_DAMAGE" | "MINIMUM_DAMAGE" | "MAXIMUM_VALUE"; threshold: number | null};
  requiredMechanics: string[];
  quality: {theme: string; difficulty: string; explanation: string; risk: string; approval: string};
};
export type ActionKind = "finish" | "close-chain" | "play" | "weapon" | "hero" | "kano" | "resolve" | "terra-finish" | "discard" | "io-play" | "item" | "puffin" | "kassai" | "gold" | "uzuri" | "resolve-attack";
/** Omitted, null and false fields are intentionally distinct in legal action comparisons. */
export type PitchPerfectAction = {
  kind: ActionKind; card?: string; pitch?: string[]; mode?: string | null; bottom?: string | null; boost?: boolean;
  burn?: string | null; ability?: string; weapon?: string; crank?: boolean; token?: string; cards?: string[]; item?: string; banish?: boolean;
};
export type EngineEvent = {type: string; [key: string]: JsonValue | undefined};
export type HistoryEntry = {action: PitchPerfectAction; events: EngineEvent[]};
export type ChainLink = {uid: string; card: string; source: string; controller: string; talents: string[]};
export type StackLayer = {kind: string; card?: string; bonus?: number};
export type PendingAttack = {uid: string; bonus: number; goAgain: boolean; position: number};
export type PitchPerfectState = {
  hero: string; cards: Record<string,string>; hand: string[]; deck: string[]; arsenal: string[];
  pitch: string[]; chain: string[]; graveyard: string[]; banish: string[]; resources: number; actionPoints: number;
  physical: number; attacks: number; weaponAttacks?: number; boosts: number; buffs: (number | FilteredBuff)[]; nextActionPoints: number;
  history: HistoryEntry[]; terminal: boolean;
  expanded?: boolean; roster?: boolean; valueProfile?: boolean; infectProfile?: boolean; initialTokensProfile?: boolean;
  arcane?: number; weapon?: WeaponInstance; weapons?: WeaponInstance[]; arena?: ItemInstance[]; tokens?: TokenInstance[];
  stack?: StackLayer[]; instantPermissions?: string[]; arcaneBuffs?: number[]; chainLinks?: ChainLink[];
  heroUsed?: boolean; heroTapped?: boolean; earthMade?: boolean; tokenSerial?: number; nextHit?: number[];
  played?: {attack: number; nonAttack: number; lightning: number}; counters?: {stealth: number; crank: number};
  drawn?: number; discardedSix?: boolean; discardTriggerUsed?: boolean; valueGenerated?: Record<string,number>;
  goldPending?: boolean; pendingAttack?: PendingAttack | null; ending?: boolean;
};
export type ScoreBreakdown = {physical: number; arcane?: number; damage: number; total: number; damageValue?: number; tokenValue?: number; tokens?: {type:string;count:number;weight:number;value:number}[]};
export type PitchPerfectOutcome = {complete: false; success: false} | {complete: true; damage: number; success: boolean} | {success: boolean; score: number; breakdown: ScoreBreakdown};
