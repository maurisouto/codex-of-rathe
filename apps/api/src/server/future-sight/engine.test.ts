import { FUTURE_SIGHT_ANSWERS, FUTURE_SIGHT_ENGINE_VERSION, type FutureSightAnswer, type FutureSightHistoryEntry } from "@gac/shared/future-sight";
import { describe, expect, it } from "vitest";
import type { FutureSightCatalogEntry } from "./catalog";
import type { FutureSightCatalogQuestion, FutureSightQuestionTruth } from "./catalog-questions";
import {
  FUTURE_SIGHT_ENGINE_CONFIG, applyAnswer, chooseNextAction, createFutureSightEngine, getFutureSightEngine,
  initialEngineState, nextForHistory, playRun, presentCard, presentQuestion, rejectGuess, stateFromHistory,
  trueAnswer, trueReplay, type FutureSightEngine,
} from "./engine";
import { seededRandom } from "./engine-benchmark";

const engine = getFutureSightEngine();
const indexOf = (cardId: string) => engine.cardIndex.get(cardId)!;

function card(cardId: string): FutureSightCatalogEntry {
  return {
    cardId, name: cardId, pitch: null, imageUrl: null, classes: [], talents: [], types: [], subtypes: [], typeText: "",
    cost: null, attack: null, defense: null, printingRarities: [], keywords: [], functionalText: "", isCardBack: false,
  };
}

/** Synthetic engine: `table[question][card]` is "y", "n" or "?" (printings disagree). */
function tinyEngine(table: Record<string, string>, effects: string[] = [], cards = table[Object.keys(table)[0]!]!.length): FutureSightEngine {
  const catalog = Array.from({ length: cards }, (_, index) => card(`c${index}`));
  const questions: FutureSightCatalogQuestion[] = Object.entries(table).map(([questionId, column]) => ({
    questionId, text: questionId, category: effects.includes(questionId) ? "curated_effect" : "class",
    truth: (entry) => ({ y: "yes", n: "no", "?": null } as Record<string, FutureSightQuestionTruth>)[column[Number(entry.cardId.slice(1))]!]!,
  }));
  return createFutureSightEngine(catalog, questions);
}

/** Random mix of all five answers, reproducible from the seed. */
function randomPlayer(seed: number) {
  const random = seededRandom(seed);
  return () => FUTURE_SIGHT_ANSWERS[Math.floor(random() * FUTURE_SIGHT_ANSWERS.length)]!;
}

/** Plays a run and records it as a contract transcript. */
function transcript(target: number, answer: (question: number) => FutureSightAnswer): FutureSightHistoryEntry[] {
  const history: FutureSightHistoryEntry[] = [];
  let state = initialEngineState(engine);
  for (;;) {
    const action = chooseNextAction(engine, state);
    if (action.kind === "choose_card") return history;
    const step = history.length + 1;
    if (action.kind === "guess") {
      const accepted = action.card === target;
      history.push({ kind: "guess", step, card: presentCard(engine, action.card), accepted });
      if (accepted) return history;
      state = rejectGuess(state, action.card);
    } else {
      const reply = answer(action.index);
      history.push({ kind: "question", step, question: presentQuestion(engine, action.index), answer: reply });
      state = applyAnswer(engine, state, action.index, reply);
    }
  }
}

describe("Future Sight engine", () => {
  it("uses the contract version and initial thresholds", () => {
    expect(engine.version).toBe(FUTURE_SIGHT_ENGINE_VERSION);
    expect(FUTURE_SIGHT_ENGINE_CONFIG).toMatchObject({ maxSteps: 30, guessThreshold: 0.6, guessCandidates: 3 });
  });

  it("is deterministic: the same seeded answers give the same sequence", () => {
    for (const seed of [1, 7, 2026]) {
      const target = indexOf("snatch-red");
      const first = transcript(target, randomPlayer(seed));
      expect(transcript(target, randomPlayer(seed))).toEqual(first);
      expect(transcript(target, randomPlayer(seed)).length).toBeGreaterThan(0);
    }
  });

  it("rebuilds the same next prompt from a persisted transcript at every step", () => {
    const target = indexOf("dorinthea-ironsong");
    const history = transcript(target, randomPlayer(99));
    for (let length = 0; length < history.length; length++) {
      const next = nextForHistory(engine, history.slice(0, length));
      const entry = history[length]!;
      if (entry.kind === "question") expect(next).toEqual({ kind: "question", question: entry.question });
      else expect(next).toEqual({ kind: "guess", card: entry.card });
    }
  });

  it("guesses real cards with truthful answers, including the six-card tie groups", () => {
    for (const cardId of ["snatch-red", "dorinthea-ironsong", "runechant", "clash-of-chests-yellow", "aether-flare-blue"]) {
      const target = indexOf(cardId);
      expect(playRun(engine, target, (question) => trueAnswer(engine, target, question)).guessed, cardId).toBe(true);
    }
  });

  it("applies firm, probable and unknown answers without mutating the previous state", () => {
    const tiny = tinyEngine({ q: "yn?" });
    const start = initialEngineState(tiny);
    expect([...applyAnswer(tiny, start, 0, "yes").weights]).toEqual([1, 0.1, 1]);
    expect([...applyAnswer(tiny, start, 0, "probably_yes").weights]).toEqual([1, Math.sqrt(0.1), 1]);
    expect([...applyAnswer(tiny, start, 0, "no").weights]).toEqual([0.1, 1, 1]);
    expect([...applyAnswer(tiny, start, 0, "dont_know").weights]).toEqual([1, 1, 1]);
    expect([...start.weights]).toEqual([1, 1, 1]);
    expect(applyAnswer(tiny, start, 0, "dont_know")).toMatchObject({ steps: 1, asked: new Set([0]) });
  });

  it("two probable mismatches weigh the same as one firm mismatch", () => {
    const tiny = tinyEngine({ a: "yn", b: "yn" });
    const firm = applyAnswer(tiny, initialEngineState(tiny), 0, "yes");
    const probable = applyAnswer(tiny, applyAnswer(tiny, initialEngineState(tiny), 0, "probably_yes"), 1, "probably_yes");
    expect(probable.weights[1]).toBeCloseTo(firm.weights[1]!, 12);
  });

  it("asks the question that best halves the weight, categories before effects", () => {
    const tiny = tinyEngine({ lopsided: "ynnnnnnn", even: "yyyynnnn", effect: "yyyynnnn" }, ["effect"]);
    expect(chooseNextAction(tiny, initialEngineState(tiny))).toEqual({ kind: "question", index: 1 });
    const effectsOnly = tinyEngine({ lopsided: "ynnnnnnnnn", effect: "yyyyynnnnn" }, ["effect"]);
    expect(chooseNextAction(effectsOnly, initialEngineState(effectsOnly))).toEqual({ kind: "question", index: 1 });
  });

  it("guesses at 60% weight or three candidates, and never repeats a rejected card", () => {
    const tiny = tinyEngine({ a: "yyyynnnn", b: "yynnyynn", c: "ynynynyn" });
    let state = applyAnswer(tiny, initialEngineState(tiny), 0, "yes");
    expect(chooseNextAction(tiny, state).kind).toBe("question");
    state = applyAnswer(tiny, state, 1, "yes"); // two candidates left
    expect(chooseNextAction(tiny, state)).toEqual({ kind: "guess", card: 0 });
    state = rejectGuess(state, 0);
    expect(chooseNextAction(tiny, state)).toEqual({ kind: "guess", card: 1 });
    expect(state.weights[0]).toBe(0);
  });

  it("does not eliminate a card after a wrong answer", () => {
    const tiny = tinyEngine({ a: "yyyynnnn", b: "yynnyynn", c: "ynynynyn" });
    const lie = (question: number) => (question === 0 ? "no" : trueAnswer(tiny, 0, question));
    expect(playRun(tiny, 0, lie).guessed).toBe(true);
  });

  it("switches to card selection at the step limit", () => {
    const tiny = createFutureSightEngine(engine.catalog, engine.questions, { ...FUTURE_SIGHT_ENGINE_CONFIG, maxSteps: 2 });
    const history = transcript(0, () => "dont_know").slice(0, 2);
    expect(stateFromHistory(tiny, history).steps).toBe(2);
    expect(nextForHistory(tiny, history)).toEqual({ kind: "choose_card", reason: "step_limit" });
  });

  it("rejects transcripts with unknown questions or cards", () => {
    const bad: FutureSightHistoryEntry = { kind: "question", step: 1, question: { questionId: "class:nope", category: "class", text: "?" }, answer: "yes" };
    expect(() => stateFromHistory(engine, [bad])).toThrow(/Unknown question/);
  });
});

// The "Witness a reading" example in the web How to play guide quotes this true reading. If the engine or card data
// moves the path, update the guide copy and assets (apps/web/src/features/future-sight/help.tsx) with this test.
describe("Future Sight guide example", () => {
  it("keeps the true reading of Future Sight (Red) quoted by How to play", () => {
    const target = indexOf("future-sight-red");
    const asked: [string, FutureSightAnswer][] = [];
    const run = playRun(engine, target, (question) => {
      const answer = trueAnswer(engine, target, question);
      asked.push([presentQuestion(engine, question).text, answer]);
      return answer;
    });
    expect(trueReplay(engine, "future-sight-red")).toEqual({ replayQuestions: 11, replayFailedGuesses: 0, replayReachedLimit: false });
    expect(run).toMatchObject({ questions: 11, failedGuesses: 0, guessed: true });
    expect(asked).toHaveLength(11);
    expect(asked[0]).toEqual(["Is it a Common card?", "yes"]);
    expect(asked[8]).toEqual(["Does it pitch for 3 (blue)?", "no"]);
    expect(asked[10]).toEqual(["Does its text create a token?", "yes"]);
  });
});
