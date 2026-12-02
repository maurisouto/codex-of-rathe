import { FUTURE_SIGHT_SCORE_COEFFICIENTS as C } from "@gac/shared/future-sight";
import type { FutureSightAnswer, FutureSightAnswerReview, FutureSightCardIdentity, FutureSightScoreBreakdown, FutureSightTruth } from "@gac/shared/future-sight";

export const ANSWER_LABELS: Record<FutureSightAnswer, string> = {
  yes: "Yes", probably_yes: "Probably yes", dont_know: "I don't know", probably_no: "Probably no", no: "No",
};
export const ALT_ART_NOTICE = "There may be other versions and artworks; all count as the same card.";

export function truthLabel(truth: FutureSightTruth | null) { return truth === "yes" ? "Yes" : truth === "no" ? "No" : "—"; }
export function pitchLabel(pitch: FutureSightCardIdentity["pitch"]) { return pitch === 1 ? "Red" : pitch === 2 ? "Yellow" : pitch === 3 ? "Blue" : "No pitch"; }
export function pitchColor(pitch: FutureSightCardIdentity["pitch"]) { return pitch === 1 ? "#ce6667" : pitch === 2 ? "#d7ba58" : pitch === 3 ? "#6798cf" : "#a4aaa6"; }
export function cardLabel(card: FutureSightCardIdentity) { return card.pitch === null ? card.name : `${card.name} (${pitchLabel(card.pitch)})`; }

/** Deductions are positive magnitudes in the contract; half points stay exact. */
export function points(value: number) { return Number.isInteger(value) ? String(value) : value.toFixed(1); }
export function deduction(value: number) { return value === 0 ? "0" : `−${points(value)}`; }
export function percent(rate: number | null) { return rate === null ? "—" : `${Math.round(rate * 100)}%`; }
export function shortDate(iso: string) { return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)); }
export function errorStatus(error: unknown) { return typeof error === "object" && error !== null && "status" in error && typeof error.status === "number" ? error.status : null; }
export function errorMessage(error: unknown, fallback: string) { return error instanceof Error && error.message ? error.message : fallback; }

export function reviewOutcome(review: FutureSightAnswerReview): { label: string; tone: "correct" | "incorrect" | "unknown" | "exempt" } {
  if (review.assessment === "not_scored") return { label: review.reason === "conflicting_printings" ? "Not scored · printings differ" : "Not scored", tone: "exempt" };
  if (review.assessment === "dont_know") return { label: `Unknown · ${deduction(review.penalty)}`, tone: "unknown" };
  if (review.assessment === "incorrect") return { label: `Incorrect · ${deduction(review.penalty)}`, tone: "incorrect" };
  return { label: review.penalty > 0 ? `Correct · ${deduction(review.penalty)}` : "Correct", tone: "correct" };
}

export function deductionRows(score: FutureSightScoreBreakdown) {
  return [
    { label: "Firm answers that were wrong", count: score.firmErrors, each: -C.firmError },
    { label: "I don't know", count: score.dontKnow, each: -C.dontKnow },
    { label: "Probably, and right", count: score.probablyCorrect, each: -C.probablyCorrect },
    { label: "Probably, and wrong", count: score.probablyIncorrect, each: -C.probablyIncorrect },
  ].map(row => ({ ...row, total: row.count * row.each }));
}

export function baseStepsExplanation(score: FutureSightScoreBreakdown) {
  if (score.replayReachedLimit) return "A truthful reading of this card reached the step limit.";
  const guesses = score.replayFailedGuesses === 1 ? "1 missed guess" : `${score.replayFailedGuesses} missed guesses`;
  return `A truthful reading needs ${score.replayQuestions} questions and ${guesses} (counted twice).`;
}
