import { FUTURE_SIGHT_MAX_STEPS, FUTURE_SIGHT_VERSIONS } from "./contract";
import type {
  FutureSightAnswerRequest, FutureSightAnswerReview, FutureSightCard, FutureSightGuessStep,
  FutureSightLeaderboardResponse, FutureSightQuestion, FutureSightResult, FutureSightRun,
  FutureSightSearchResponse, FutureSightStatsResponse,
} from "./contract";

// Contract examples only: IDs, questions and replay counts are not engine/catalog evidence.
const card: FutureSightCard = { cardId: "fixture-runes-red", name: "Read the Runes", pitch: 1, imageUrl: null };
const question: FutureSightQuestion = { questionId: "fixture-class-runeblade", category: "class", text: "Is it a Runeblade card?" };
const base = {
  runId: "10000000-0000-4000-8000-000000000001", revision: 0,
  versions: FUTURE_SIGHT_VERSIONS, createdAt: "2026-12-02T12:00:00.000Z",
  stepCount: 0, maxSteps: FUTURE_SIGHT_MAX_STEPS, history: [],
};
const answers: FutureSightAnswerReview[] = [
  { kind: "question", step: 1, question, answer: "no", trueAnswer: "yes", assessment: "incorrect", penalty: 3 },
  { kind: "question", step: 2, question: { questionId: "fixture-pitch-red", category: "pitch", text: "Does it pitch for one resource?" }, answer: "probably_yes", trueAnswer: "yes", assessment: "correct", penalty: 0.5 },
  { kind: "question", step: 4, question: { questionId: "fixture-cost-zero", category: "cost", text: "Does it cost zero resources?" }, answer: "dont_know", trueAnswer: "yes", assessment: "dont_know", penalty: 1 },
  { kind: "question", step: 5, question: { questionId: "fixture-conflicting-rarity", category: "rarity", text: "Is it a rare card?" }, answer: "probably_no", trueAnswer: null, assessment: "not_scored", reason: "conflicting_printings", penalty: 0 },
];
const failedGuess: FutureSightGuessStep = { kind: "guess", step: 3, card: { ...card, cardId: "fixture-runes-yellow", pitch: 2 }, accepted: false };
const result: FutureSightResult = {
  runId: base.runId, versions: FUTURE_SIGHT_VERSIONS, card, completion: "guessed",
  completedAt: "2026-12-02T12:01:00.000Z", stepCount: 6,
  score: { replayQuestions: 8, replayFailedGuesses: 1, replayReachedLimit: false, baseSteps: 10,
    firmErrors: 1, dontKnow: 1, probablyCorrect: 1, probablyIncorrect: 0, totalPenalty: 4.5, exactScore: 5.5, score: 5 },
  answers, failedGuesses: [failedGuess], recorded: false,
};
const answered = answers.map(({ question: q, answer, step }) => ({ kind: "question" as const, step, question: q, answer }));
const completedHistory = [answered[0]!, answered[1]!, failedGuess, answered[2]!, answered[3]!, { kind: "guess" as const, step: 6, card, accepted: true }];

export const futureSightFixtures = {
  question: { ...base, status: "active", next: { kind: "question", question } } satisfies FutureSightRun,
  guess: { ...base, revision: 2, stepCount: 2, history: answered.slice(0, 2), status: "active", next: { kind: "guess", card } } satisfies FutureSightRun,
  selection: { ...base, revision: 30, stepCount: 30, history: Array.from({ length: 30 }, (_, i) => ({ kind: "question" as const, step: i + 1, question: { ...question, questionId: `fixture-limit-${i + 1}` }, answer: "dont_know" as const })), status: "active", next: { kind: "choose_card", reason: "step_limit" } } satisfies FutureSightRun,
  complete: { ...base, revision: 6, stepCount: 6, history: completedHistory, status: "complete", result } satisfies FutureSightRun,
  abandoned: { ...base, revision: 1, status: "abandoned" } satisfies FutureSightRun,
  answer: { requestId: "20000000-0000-4000-8000-000000000001", expectedRevision: 0, questionId: question.questionId, answer: "probably_yes" } satisfies FutureSightAnswerRequest,
  search: { cards: [card, { ...card, cardId: "fixture-runes-yellow", pitch: 2 }, { cardId: "fixture-runechant", name: "Runechant", pitch: null, imageUrl: null }, { cardId: "fixture-dorinthea", name: "Dorinthea Ironsong", pitch: null, imageUrl: null }], nextCursor: null } satisfies FutureSightSearchResponse,
  stats: { versions: FUTURE_SIGHT_VERSIONS, summary: { gamesPlayed: 0, bestScore: null, correctAnswerRate: null, distinctCards: 0 } } satisfies FutureSightStatsResponse,
  leaderboard: { versions: FUTURE_SIGHT_VERSIONS, entries: [], personalBest: null } satisfies FutureSightLeaderboardResponse,
};
