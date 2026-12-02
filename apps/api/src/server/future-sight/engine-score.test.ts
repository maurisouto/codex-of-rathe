import {
  FUTURE_SIGHT_ANSWERS, type FutureSightAnswer, type FutureSightAnswerReview, type FutureSightHistoryEntry,
  type FutureSightQuestionStep,
} from "@gac/shared/future-sight";
import { futureSightFixtures } from "@gac/shared/future-sight/fixtures";
import { describe, expect, it } from "vitest";
import {
  applyAnswer, chooseNextAction, getFutureSightEngine, initialEngineState, presentCard, presentQuestion,
  rejectGuess, trueAnswer, trueReplay,
} from "./engine";
import { seededRandom } from "./engine-benchmark";
import { reviewAnswer, scoreBreakdown, scoreRun } from "./engine-score";

const engine = getFutureSightEngine();
const cache = new Map();

function step(questionId: string, answer: FutureSightAnswer): FutureSightQuestionStep {
  const index = engine.questionIndex.get(questionId);
  const question = index === undefined ? { questionId, category: "curated_effect" as const, text: questionId } : presentQuestion(engine, index);
  return { kind: "question", step: 1, question, answer };
}

/** Plays the engine for `cardId` with a scripted player and returns the contract transcript. */
function play(cardId: string, answer: (question: number) => FutureSightAnswer): FutureSightHistoryEntry[] {
  const target = engine.cardIndex.get(cardId)!;
  const history: FutureSightHistoryEntry[] = [];
  let state = initialEngineState(engine);
  for (;;) {
    const action = chooseNextAction(engine, state);
    if (action.kind === "choose_card") return history;
    if (action.kind === "guess") {
      const accepted = action.card === target;
      history.push({ kind: "guess", step: history.length + 1, card: presentCard(engine, action.card), accepted });
      if (accepted) return history;
      state = rejectGuess(state, action.card);
      continue;
    }
    const reply = answer(action.index);
    history.push({ kind: "question", step: history.length + 1, question: presentQuestion(engine, action.index), answer: reply });
    state = applyAnswer(engine, state, action.index, reply);
  }
}

describe("Future Sight answer review (master brief §3 penalty table)", () => {
  const snatch = engine.cardIndex.get("snatch-red")!; // Generic, so class:generic is Yes
  const cases: [FutureSightAnswer, string, string, FutureSightAnswerReview["assessment"], number][] = [
    ["yes", "class:generic", "yes", "correct", 0],
    ["no", "class:generic", "yes", "incorrect", 3],
    ["probably_yes", "class:generic", "yes", "correct", 0.5],
    ["probably_no", "class:generic", "yes", "incorrect", 1.5],
    ["dont_know", "class:generic", "yes", "dont_know", 1],
    ["no", "class:wizard", "no", "correct", 0],
    ["yes", "class:wizard", "no", "incorrect", 3],
    ["probably_no", "class:wizard", "no", "correct", 0.5],
    ["probably_yes", "class:wizard", "no", "incorrect", 1.5],
  ];

  it.each(cases)("%s to %s (truth %s) is %s with penalty %d", (answer, questionId, truth, assessment, penalty) => {
    expect(reviewAnswer(engine, snatch, step(questionId, answer))).toMatchObject({ assessment, trueAnswer: truth, penalty });
  });

  it("never penalizes a fact on which the card's printings disagree", () => {
    const mixed = engine.catalog.findIndex((card) => card.printingRarities.includes("Common") && card.printingRarities.includes("Rare")
      && !card.printingRarities.includes("Majestic"));
    for (const answer of FUTURE_SIGHT_ANSWERS) {
      expect(reviewAnswer(engine, mixed, step("rarity:common", answer)))
        .toMatchObject({ assessment: "not_scored", trueAnswer: null, penalty: 0, reason: "conflicting_printings" });
    }
  });

  it("never penalizes an uncurated effect and rejects unknown strict questions", () => {
    expect(reviewAnswer(engine, snatch, step("effect:retired-phrase", "yes")))
      .toMatchObject({ assessment: "not_scored", penalty: 0, reason: "uncurated_effect" });
    expect(() => reviewAnswer(engine, snatch, { ...step("class:generic", "yes"), question: { questionId: "class:nope", category: "class", text: "?" } }))
      .toThrow(/Unknown question/);
  });
});

describe("Future Sight score breakdown", () => {
  it("reproduces the contract fixture: P 10, deductions 4.5, exact 5.5, score 5", () => {
    const { score, answers } = futureSightFixtures.complete.result;
    expect(scoreBreakdown({ replayQuestions: 8, replayFailedGuesses: 1, replayReachedLimit: false }, answers, 30)).toEqual(score);
  });

  it("uses P = Q + 2F without capping, and exactly 30 only when the replay hits the limit", () => {
    expect(scoreBreakdown({ replayQuestions: 26, replayFailedGuesses: 3, replayReachedLimit: false }, [], 30).baseSteps).toBe(32);
    expect(scoreBreakdown({ replayQuestions: 27, replayFailedGuesses: 3, replayReachedLimit: true }, [], 30).baseSteps).toBe(30);
  });

  it("floors once at the end and never goes below zero", () => {
    const review = (assessment: "incorrect" | "correct", answer: FutureSightAnswer, penalty: number): FutureSightAnswerReview =>
      ({ ...step("class:generic", answer), assessment, trueAnswer: "yes", penalty });
    const replay = { replayQuestions: 10, replayFailedGuesses: 0, replayReachedLimit: false };
    expect(scoreBreakdown(replay, [review("correct", "probably_yes", 0.5)], 30)).toMatchObject({ exactScore: 9.5, score: 9 });
    expect(scoreBreakdown(replay, Array.from({ length: 4 }, () => review("incorrect", "no", 3)), 30))
      .toMatchObject({ firmErrors: 4, totalPenalty: 12, exactScore: 0, score: 0 });
  });
});

describe("Future Sight truthful replay", () => {
  it("gives the same P however the player answered", () => {
    for (const cardId of ["snatch-red", "dorinthea-ironsong", "runechant", "clash-of-chests-yellow"]) {
      const target = engine.cardIndex.get(cardId)!;
      const random = seededRandom(31);
      const players: Record<string, (question: number) => FutureSightAnswer> = {
        truthful: (question) => trueAnswer(engine, target, question),
        random: () => FUTURE_SIGHT_ANSWERS[Math.floor(random() * FUTURE_SIGHT_ANSWERS.length)]!,
        dontKnow: () => "dont_know",
        liar: (question) => (trueAnswer(engine, target, question) === "yes" ? "no" : "yes"),
      };
      const expected = trueReplay(engine, cardId, cache);
      for (const [name, player] of Object.entries(players)) {
        const { score } = scoreRun(engine, cardId, play(cardId, player), cache);
        expect(score, `${cardId} ${name}`).toMatchObject(expected);
      }
    }
  });

  it("matches a perfect player's actual run, so a truthful game scores exactly P", () => {
    const cardId = "snatch-red";
    const target = engine.cardIndex.get(cardId)!;
    const history = play(cardId, (question) => trueAnswer(engine, target, question));
    const { score, failedGuesses } = scoreRun(engine, cardId, history, cache);
    const questions = history.filter((entry) => entry.kind === "question").length;
    expect(score).toMatchObject({ replayQuestions: questions, replayFailedGuesses: failedGuesses.length, totalPenalty: 0 });
    expect(score.score).toBe(score.baseSteps);
  });

  it("scores a card chosen at the limit even if it contradicts the answers", () => {
    const history = play("snatch-red", () => "dont_know");
    expect(history).toHaveLength(30);
    const { score, answers } = scoreRun(engine, "dorinthea-ironsong", history, cache);
    expect(answers).toHaveLength(30);
    expect(score.dontKnow + answers.filter((review) => review.assessment === "not_scored").length).toBe(30);
  });
});
