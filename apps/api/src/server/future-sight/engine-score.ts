import {
  FUTURE_SIGHT_SCORE_COEFFICIENTS as C,
  type FutureSightAnswerReview,
  type FutureSightGuessStep,
  type FutureSightHistoryEntry,
  type FutureSightQuestionStep,
  type FutureSightScoreBreakdown,
} from "@gac/shared/future-sight";
import { FutureSightEngineError, trueReplay, type FutureSightEngine, type FutureSightEngineAction, type FutureSightReplay } from "./engine";

/** Corrects one answered question against the revealed card (master brief §3 penalty table). */
export function reviewAnswer(engine: FutureSightEngine, cardIndex: number, step: FutureSightQuestionStep): FutureSightAnswerReview {
  const index = engine.questionIndex.get(step.question.questionId);
  if (index === undefined) {
    // Only curated effects may be unknown (e.g. retired from the list); they never penalize.
    if (step.question.category === "curated_effect") return { ...step, assessment: "not_scored", trueAnswer: null, penalty: 0, reason: "uncurated_effect" };
    throw new FutureSightEngineError(`Unknown question ${step.question.questionId}.`);
  }
  const truth = engine.questions[index]!.truth(engine.catalog[cardIndex]!);
  if (truth === null) return { ...step, assessment: "not_scored", trueAnswer: null, penalty: 0, reason: "conflicting_printings" };
  if (step.answer === "dont_know") return { ...step, assessment: "dont_know", trueAnswer: truth, penalty: -C.dontKnow };

  const probable = step.answer === "probably_yes" || step.answer === "probably_no";
  const said = step.answer === "yes" || step.answer === "probably_yes" ? "yes" : "no";
  const correct = said === truth;
  const penalty = probable ? -(correct ? C.probablyCorrect : C.probablyIncorrect) : correct ? 0 : -C.firmError;
  return { ...step, assessment: correct ? "correct" : "incorrect", trueAnswer: truth, penalty };
}

/** exactScore = max(0, P - 3E - N - 0.5A - 1.5B); score is its floor (FUTURE_SIGHT_SCORE_ROUNDING). */
export function scoreBreakdown(replay: FutureSightReplay, answers: readonly FutureSightAnswerReview[], maxSteps: number): FutureSightScoreBreakdown {
  const baseSteps = replay.replayReachedLimit
    ? maxSteps
    : C.question * replay.replayQuestions + C.failedGuess * replay.replayFailedGuesses;
  const count = (predicate: (review: FutureSightAnswerReview) => boolean) => answers.filter(predicate).length;
  const probable = (review: FutureSightAnswerReview) => review.answer === "probably_yes" || review.answer === "probably_no";
  const firmErrors = count((review) => review.assessment === "incorrect" && !probable(review));
  const dontKnow = count((review) => review.assessment === "dont_know");
  const probablyCorrect = count((review) => review.assessment === "correct" && probable(review));
  const probablyIncorrect = count((review) => review.assessment === "incorrect" && probable(review));
  // Every coefficient is a multiple of 0.5, so these sums are exact in floating point.
  const totalPenalty = -(C.firmError * firmErrors + C.dontKnow * dontKnow + C.probablyCorrect * probablyCorrect + C.probablyIncorrect * probablyIncorrect);
  const exactScore = Math.max(C.minimum, baseSteps - totalPenalty);
  return {
    ...replay, baseSteps, firmErrors, dontKnow, probablyCorrect, probablyIncorrect,
    totalPenalty, exactScore, score: Math.floor(exactScore),
  };
}

/**
 * Scores a finished transcript for the revealed card. P comes from the truthful replay only, so
 * lies, unknowns and the player's own failed guesses cannot change it.
 */
export function scoreRun(
  engine: FutureSightEngine,
  cardId: string,
  history: readonly FutureSightHistoryEntry[],
  cache?: Map<string, FutureSightEngineAction>,
) {
  const cardIndex = engine.cardIndex.get(cardId);
  if (cardIndex === undefined) throw new FutureSightEngineError(`Unknown card ${cardId}.`);
  const answers = history.filter((entry): entry is FutureSightQuestionStep => entry.kind === "question")
    .map((step) => reviewAnswer(engine, cardIndex, step));
  const failedGuesses = history.filter((entry): entry is FutureSightGuessStep => entry.kind === "guess" && !entry.accepted);
  return {
    score: scoreBreakdown(trueReplay(engine, cardId, cache), answers, engine.config.maxSteps),
    answers,
    failedGuesses,
  };
}
