export const FUTURE_SIGHT_CONTRACT_VERSION = 1 as const;
export const FUTURE_SIGHT_ENGINE_VERSION = "1" as const;
export const FUTURE_SIGHT_SCORING_VERSION = "1" as const;
export const FUTURE_SIGHT_CARD_DATA_VERSION = "3.6.239" as const;
export const FUTURE_SIGHT_MAX_STEPS = 30;
export const FUTURE_SIGHT_INITIAL_GUESS_THRESHOLD = 0.6;
export const FUTURE_SIGHT_INITIAL_GUESS_CANDIDATES = 3;
export const FUTURE_SIGHT_SCORE_ROUNDING = "floor" as const;
export const FUTURE_SIGHT_SCORE_COEFFICIENTS = {
  question: 1,
  failedGuess: 2,
  firmError: -3,
  dontKnow: -1,
  probablyCorrect: -0.5,
  probablyIncorrect: -1.5,
  minimum: 0,
} as const;

export const FUTURE_SIGHT_ANSWERS = ["yes", "probably_yes", "dont_know", "probably_no", "no"] as const;
export type FutureSightAnswer = typeof FUTURE_SIGHT_ANSWERS[number];
export type FutureSightTruth = "yes" | "no";
export type FutureSightVersions = {
  contractVersion: number;
  engineVersion: string;
  scoringVersion: string;
  cardDataVersion: string;
};
export const FUTURE_SIGHT_VERSIONS: FutureSightVersions = {
  contractVersion: FUTURE_SIGHT_CONTRACT_VERSION,
  engineVersion: FUTURE_SIGHT_ENGINE_VERSION,
  scoringVersion: FUTURE_SIGHT_SCORING_VERSION,
  cardDataVersion: FUTURE_SIGHT_CARD_DATA_VERSION,
};

export type FutureSightCardIdentity = { name: string; pitch: 1 | 2 | 3 | null };
export type FutureSightCard = FutureSightCardIdentity & {
  cardId: string;
  imageUrl: string | null;
};
export type FutureSightQuestionCategory =
  | "class" | "talent" | "type" | "pitch" | "cost" | "attack" | "defense"
  | "rarity" | "keyword" | "curated_effect";
export type FutureSightQuestion = {
  questionId: string;
  category: FutureSightQuestionCategory;
  text: string;
};
export type FutureSightQuestionStep = {
  kind: "question";
  step: number;
  question: FutureSightQuestion;
  answer: FutureSightAnswer;
};
export type FutureSightGuessStep = {
  kind: "guess";
  step: number;
  card: FutureSightCard;
  accepted: boolean;
};
export type FutureSightHistoryEntry = FutureSightQuestionStep | FutureSightGuessStep;
export type FutureSightNext =
  | { kind: "question"; question: FutureSightQuestion }
  | { kind: "guess"; card: FutureSightCard }
  | { kind: "choose_card"; reason: "step_limit" };

export type FutureSightAnswerReview = FutureSightQuestionStep & (
  | { assessment: "correct" | "incorrect" | "dont_know"; trueAnswer: FutureSightTruth; penalty: number }
  | { assessment: "not_scored"; trueAnswer: null; penalty: 0; reason: "conflicting_printings" | "uncurated_effect" }
);
export type FutureSightScoreBreakdown = {
  replayQuestions: number;
  replayFailedGuesses: number;
  replayReachedLimit: boolean;
  baseSteps: number;
  firmErrors: number;
  dontKnow: number;
  probablyCorrect: number;
  probablyIncorrect: number;
  totalPenalty: number;
  exactScore: number;
  score: number;
};
export type FutureSightResult = {
  runId: string;
  versions: FutureSightVersions;
  card: FutureSightCard;
  completion: "guessed" | "selected_at_limit";
  completedAt: string;
  stepCount: number;
  score: FutureSightScoreBreakdown;
  answers: FutureSightAnswerReview[];
  failedGuesses: FutureSightGuessStep[];
  recorded: boolean;
};
export type FutureSightRun = {
  runId: string;
  revision: number;
  versions: FutureSightVersions;
  createdAt: string;
  stepCount: number;
  maxSteps: number;
  history: FutureSightHistoryEntry[];
} & (
  | { status: "active"; next: FutureSightNext }
  | { status: "complete"; result: FutureSightResult }
  | { status: "abandoned" }
);

export type FutureSightMutation = { requestId: string; expectedRevision: number };
export type FutureSightStartRequest = { requestId: string };
export type FutureSightAnswerRequest = FutureSightMutation & {
  questionId: string;
  answer: FutureSightAnswer;
};
export type FutureSightGuessRequest = FutureSightMutation & { accepted: boolean };
export type FutureSightChooseCardRequest = FutureSightMutation & { cardId: string };
export type FutureSightSearchResponse = { cards: FutureSightCard[]; nextCursor: string | null };

export type FutureSightSummary = {
  gamesPlayed: number;
  bestScore: number | null;
  correctAnswerRate: number | null;
  distinctCards: number;
};
export type FutureSightStatsResponse = {
  versions: FutureSightVersions;
  summary: FutureSightSummary;
};
export type FutureSightLeaderboardEntry = {
  rank: number;
  userId: string;
  displayName: string;
  runId: string;
  score: number;
  totalPenalty: number;
  completedAt: string;
};
export type FutureSightLeaderboardResponse = {
  versions: FutureSightVersions;
  entries: FutureSightLeaderboardEntry[];
  personalBest: FutureSightLeaderboardEntry | null;
};
export type FutureSightApiError = {
  error: string;
  code: "invalid_request" | "unauthorized" | "not_found" | "conflict" | "unavailable";
};
