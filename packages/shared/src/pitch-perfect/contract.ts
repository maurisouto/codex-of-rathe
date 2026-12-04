/** HTTP contract for Pitch Perfect sessions. The server runs every rule; clients render these views. */
export const PITCH_PERFECT_CONTRACT_VERSION = 1 as const;
/** Upper bound on accepted actions per run. Certified lines need at most 15. */
export const PITCH_PERFECT_MAX_RUN_ACTIONS = 100;

export type PitchPerfectJson = null | boolean | number | string | PitchPerfectJson[] | { [key: string]: PitchPerfectJson };
export type PitchPerfectObjective = {
  type: "MAXIMUM_DAMAGE" | "MINIMUM_DAMAGE" | "MAXIMUM_VALUE";
  threshold: number | null;
};

/**
 * One engine action exactly as listed in `legalActions`. Submit it unchanged: omitted, null and
 * false fields are distinct, and the server compares actions by exact value.
 */
export type PitchPerfectEngineAction = {
  kind: string; card?: string; pitch?: string[]; mode?: string | null; bottom?: string | null; boost?: boolean;
  burn?: string | null; ability?: string; weapon?: string; crank?: boolean; token?: string; cards?: string[];
  item?: string; banish?: boolean;
};
/** Kano's top-card look, offered alone before the banish choice; it changes presentation only. */
export type PitchPerfectLookAction = { kind: "look" };
export type PitchPerfectRunAction = PitchPerfectEngineAction | PitchPerfectLookAction;

export type PitchPerfectPublicCard = {
  id: string; name: string; text: string; cost: number | null; pitch: number | null; power: number | null;
  classes: string[]; talents: string[]; types: string[]; subtypes: string[]; art: string | null;
};

/**
 * Redacted engine state. `cards` maps only revealed instance IDs to card IDs; `deck` lists
 * positions top first, with `null` for each face-down card. Any other reference to a face-down
 * instance is replaced by `null`.
 */
export type PitchPerfectPublicState = {
  hero: string;
  cards: Record<string, string>;
  deck: (string | null)[];
  hand: string[]; arsenal: string[]; pitch: string[]; chain: string[]; graveyard: string[]; banish: string[];
  resources: number; actionPoints: number; physical: number; terminal: boolean;
  history: { action: PitchPerfectEngineAction; events: { type: string; [key: string]: PitchPerfectJson }[] }[];
  [field: string]: PitchPerfectJson | undefined;
};

export type PitchPerfectPuzzleBrief = {
  puzzleId: string;
  hero: string;
  objective: PitchPerfectObjective;
  schema: string;
  rulesProfile: string;
  difficulty: string;
  deckSize: number;
  initialTokens: { type: string; count: number }[] | null;
};

/** One authenticated player's standing on a puzzle's active revision. */
export type PitchPerfectPuzzleProgress = {
  /** The player's unfinished run on this puzzle, if any; starting the puzzle resumes it. */
  activeRunId: string | null;
  /** Runs started on this puzzle revision. */
  attempts: number;
  /** TURN COMPLETE at least once. */
  completed: boolean;
  /** PITCH PERFECT at least once. */
  perfect: boolean;
};
export type PitchPerfectPuzzleListing = PitchPerfectPuzzleBrief & {
  /** Null for guests and anonymous requests. */
  progress: PitchPerfectPuzzleProgress | null;
};
/** `GET /puzzles`: the active catalog in content order, with each hero's card text. */
export type PitchPerfectPuzzleListResponse = {
  contentVersion: string;
  heroes: Record<string, PitchPerfectPublicCard>;
  puzzles: PitchPerfectPuzzleListing[];
};

export type PitchPerfectScoreBreakdown = {
  physical: number; arcane?: number; damage: number; total: number;
  damageValue?: number; tokenValue?: number; tokens?: { type: string; count: number; weight: number; value: number }[];
};

export type PitchPerfectResult = {
  runId: string;
  puzzleId: string;
  puzzleKey: string;
  objective: PitchPerfectObjective;
  /** TURN COMPLETE: any Finish, or the threshold met for MINIMUM_DAMAGE. */
  completed: boolean;
  /** PITCH PERFECT: the final score equals the certified maximum. */
  perfect: boolean;
  /** Damage, or value for MAXIMUM_VALUE. */
  score: number;
  damage: number;
  maximum: number;
  breakdown: PitchPerfectScoreBreakdown | null;
  actionCount: number;
  completedAt: string;
  recorded: boolean;
};

export type PitchPerfectRun = {
  runId: string;
  revision: number;
  contractVersion: number;
  createdAt: string;
  puzzle: PitchPerfectPuzzleBrief;
  state: PitchPerfectPublicState;
  /** Card text for every card ID visible in `state`, plus the hero, weapons and tokens. */
  catalog: Record<string, PitchPerfectPublicCard>;
  actionCount: number;
  maxActions: number;
} & (
  | { status: "active"; legalActions: PitchPerfectRunAction[] }
  | { status: "complete"; result: PitchPerfectResult }
  | { status: "abandoned" }
);

export type PitchPerfectStartRequest = { requestId: string; puzzleId: string; restart: boolean };
export type PitchPerfectActionRequest = { requestId: string; expectedRevision: number; action: PitchPerfectRunAction };

export type PitchPerfectLeaderboardEntry = {
  rank: number;
  userId: string;
  displayName: string;
  /** Puzzles finished at their certified maximum (primary key). */
  pitchPerfect: number;
  /** Puzzles completed (secondary key). */
  completed: number;
  /** Runs started on completed puzzles up to each best result (fewer ranks higher). */
  attempts: number;
  /** When the player reached this standing (earlier ranks higher). */
  reachedAt: string;
};
export type PitchPerfectLeaderboardResponse = {
  contentVersion: string;
  entries: PitchPerfectLeaderboardEntry[];
  personalBest: PitchPerfectLeaderboardEntry | null;
};
export type PitchPerfectApiError = {
  error: string;
  code: "invalid_request" | "unauthorized" | "not_found" | "conflict" | "unavailable";
};
