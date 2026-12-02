import {
  FUTURE_SIGHT_ENGINE_VERSION,
  FUTURE_SIGHT_INITIAL_GUESS_CANDIDATES,
  FUTURE_SIGHT_INITIAL_GUESS_THRESHOLD,
  FUTURE_SIGHT_MAX_STEPS,
  type FutureSightAnswer,
  type FutureSightHistoryEntry,
  type FutureSightNext,
} from "@gac/shared/future-sight";
import { getFutureSightCatalog, type FutureSightCatalogEntry } from "./catalog";
import { buildFutureSightQuestions, type FutureSightCatalogQuestion } from "./catalog-questions";

/**
 * Future Sight engine: pure, deterministic functions over a versioned catalog and question
 * registry. Same catalog, configuration and answers always give the same sequence. Any change to
 * these values or to the selection rules below requires a new FUTURE_SIGHT_ENGINE_VERSION.
 */
export type FutureSightEngineConfig = {
  maxSteps: number;
  guessThreshold: number;
  guessCandidates: number;
  /** Weight multiplier for a firm mismatch. Never zero: a wrong answer does not eliminate. */
  mismatchFactor: number;
  /** Curated effects are only asked when no categorical question splits off this much weight. */
  effectFallbackBalance: number;
  /** Cards below this fraction of the top weight are ignored when scoring questions (speed only). */
  negligibleRatio: number;
};

export const FUTURE_SIGHT_ENGINE_CONFIG: Readonly<FutureSightEngineConfig> = {
  maxSteps: FUTURE_SIGHT_MAX_STEPS,
  guessThreshold: FUTURE_SIGHT_INITIAL_GUESS_THRESHOLD,
  guessCandidates: FUTURE_SIGHT_INITIAL_GUESS_CANDIDATES,
  mismatchFactor: 0.1,
  effectFallbackBalance: 0.2,
  negligibleRatio: 1e-6,
};

const YES = 1;
const NO = 0;
const CONFLICT = -1;

export type FutureSightEngine = {
  version: string;
  config: Readonly<FutureSightEngineConfig>;
  catalog: readonly FutureSightCatalogEntry[];
  questions: readonly FutureSightCatalogQuestion[];
  /** rows[question][card]: 1 yes, 0 no, -1 printings disagree. */
  rows: readonly Int8Array[];
  isEffect: readonly boolean[];
  questionIndex: ReadonlyMap<string, number>;
  cardIndex: ReadonlyMap<string, number>;
};

export function createFutureSightEngine(
  catalog: readonly FutureSightCatalogEntry[] = getFutureSightCatalog(),
  questions: readonly FutureSightCatalogQuestion[] = buildFutureSightQuestions(catalog),
  config: Readonly<FutureSightEngineConfig> = FUTURE_SIGHT_ENGINE_CONFIG,
): FutureSightEngine {
  return {
    version: FUTURE_SIGHT_ENGINE_VERSION,
    config,
    catalog,
    questions,
    rows: questions.map((question) => Int8Array.from(catalog, (card) => {
      const truth = question.truth(card);
      return truth === null ? CONFLICT : truth === "yes" ? YES : NO;
    })),
    isEffect: questions.map((question) => question.category === "curated_effect"),
    questionIndex: new Map(questions.map((question, index) => [question.questionId, index])),
    cardIndex: new Map(catalog.map((card, index) => [card.cardId, index])),
  };
}

let cached: FutureSightEngine | null = null;

export function getFutureSightEngine(): FutureSightEngine {
  cached ??= createFutureSightEngine();
  return cached;
}

export type FutureSightEngineState = {
  /** Rejected identities have weight 0; every other card keeps a positive weight. */
  weights: Float64Array;
  asked: ReadonlySet<number>;
  steps: number;
};

export type FutureSightEngineAction =
  | { kind: "question"; index: number }
  | { kind: "guess"; card: number }
  | { kind: "choose_card" };

export function initialEngineState(engine: FutureSightEngine): FutureSightEngineState {
  return { weights: new Float64Array(engine.catalog.length).fill(1), asked: new Set(), steps: 0 };
}

/** "Probably" applies half of a firm answer's effect, i.e. the square root of the multiplier. */
function answerEffect(answer: FutureSightAnswer): { value: number; strength: number } | null {
  switch (answer) {
    case "yes": return { value: YES, strength: 1 };
    case "probably_yes": return { value: YES, strength: 0.5 };
    case "probably_no": return { value: NO, strength: 0.5 };
    case "no": return { value: NO, strength: 1 };
    case "dont_know": return null;
  }
}

export function applyAnswer(
  engine: FutureSightEngine,
  state: FutureSightEngineState,
  questionIndex: number,
  answer: FutureSightAnswer,
): FutureSightEngineState {
  const weights = Float64Array.from(state.weights);
  const effect = answerEffect(answer);
  if (effect) {
    const factor = engine.config.mismatchFactor ** effect.strength;
    const row = engine.rows[questionIndex]!;
    for (let card = 0; card < weights.length; card++) {
      const truth = row[card]!;
      // A card whose printings disagree on this fact is never penalized by it.
      if (truth !== CONFLICT && truth !== effect.value) weights[card]! *= factor;
    }
  }
  return { weights, asked: new Set(state.asked).add(questionIndex), steps: state.steps + 1 };
}

export function rejectGuess(state: FutureSightEngineState, cardIndex: number): FutureSightEngineState {
  const weights = Float64Array.from(state.weights);
  weights[cardIndex] = 0;
  return { weights, asked: state.asked, steps: state.steps + 1 };
}

/**
 * Picks the next action. Ties resolve to the lowest catalog index (cards sorted by cardId) and
 * the lowest registry index (questions in registry order), so the result is deterministic.
 */
export function chooseNextAction(engine: FutureSightEngine, state: FutureSightEngineState): FutureSightEngineAction {
  const { config, rows, isEffect } = engine;
  if (state.steps >= config.maxSteps) return { kind: "choose_card" };

  const { weights } = state;
  let top = -1;
  let total = 0;
  for (let card = 0; card < weights.length; card++) {
    total += weights[card]!;
    if (top < 0 || weights[card]! > weights[top]!) top = card;
  }
  if (top < 0 || weights[top]! === 0) return { kind: "choose_card" };
  const max = weights[top]!;

  // Candidates: cards less than one firm mismatch behind the leader.
  const candidates: number[] = [];
  const relevant: number[] = [];
  for (let card = 0; card < weights.length; card++) {
    if (weights[card]! > max * config.mismatchFactor) candidates.push(card);
    if (weights[card]! >= max * config.negligibleRatio) relevant.push(card);
  }
  if (max / total >= config.guessThreshold || candidates.length <= config.guessCandidates) return { kind: "guess", card: top };

  let bestCategory = -1, bestCategoryBalance = 0, bestAny = -1, bestAnyBalance = 0;
  for (let q = 0; q < rows.length; q++) {
    if (state.asked.has(q)) continue;
    const row = rows[q]!;
    // A question that cannot tell the candidates apart only reshuffles unlikely cards.
    if (!candidates.some((card) => row[card] === YES) || !candidates.some((card) => row[card] === NO)) continue;
    let yes = 0, no = 0;
    for (const card of relevant) {
      if (row[card] === YES) yes += weights[card]!;
      else if (row[card] === NO) no += weights[card]!;
    }
    const balance = Math.min(yes, no) / total;
    if (balance > bestAnyBalance) { bestAny = q; bestAnyBalance = balance; }
    if (!isEffect[q] && balance > bestCategoryBalance) { bestCategory = q; bestCategoryBalance = balance; }
  }
  if (bestCategory >= 0 && bestCategoryBalance >= config.effectFallbackBalance) return { kind: "question", index: bestCategory };
  if (bestAny >= 0) return { kind: "question", index: bestAny };
  return { kind: "guess", card: top };
}

export class FutureSightEngineError extends Error {}

/** Rebuilds engine state from a persisted transcript. Accepted guesses end a run and are ignored. */
export function stateFromHistory(engine: FutureSightEngine, history: readonly FutureSightHistoryEntry[]): FutureSightEngineState {
  let state = initialEngineState(engine);
  for (const entry of history) {
    if (entry.kind === "question") {
      const index = engine.questionIndex.get(entry.question.questionId);
      if (index === undefined) throw new FutureSightEngineError(`Unknown question ${entry.question.questionId}.`);
      state = applyAnswer(engine, state, index, entry.answer);
    } else if (!entry.accepted) {
      const index = engine.cardIndex.get(entry.card.cardId);
      if (index === undefined) throw new FutureSightEngineError(`Unknown card ${entry.card.cardId}.`);
      state = rejectGuess(state, index);
    }
  }
  return state;
}

export function presentCard(engine: FutureSightEngine, cardIndex: number) {
  const { cardId, name, pitch, imageUrl } = engine.catalog[cardIndex]!;
  return { cardId, name, pitch, imageUrl };
}

export function presentQuestion(engine: FutureSightEngine, questionIndex: number) {
  const { questionId, category, text } = engine.questions[questionIndex]!;
  return { questionId, category, text };
}

/** Next prompt for an active run's transcript, in contract shape. */
export function nextForHistory(engine: FutureSightEngine, history: readonly FutureSightHistoryEntry[]): FutureSightNext {
  const action = chooseNextAction(engine, stateFromHistory(engine, history));
  if (action.kind === "question") return { kind: "question", question: presentQuestion(engine, action.index) };
  if (action.kind === "guess") return { kind: "guess", card: presentCard(engine, action.card) };
  return { kind: "choose_card", reason: "step_limit" };
}

export type FutureSightPlayedRun = {
  guessed: boolean;
  steps: number;
  questions: number;
  failedGuesses: number;
};

/**
 * Plays a run against a known target. `cache` may memoize actions by answer history, which is
 * valid because the next action is a pure function of that history.
 */
export function playRun(
  engine: FutureSightEngine,
  target: number,
  answer: (questionIndex: number) => FutureSightAnswer,
  cache?: Map<string, FutureSightEngineAction>,
): FutureSightPlayedRun {
  let state = initialEngineState(engine);
  let key = "";
  let questions = 0, failedGuesses = 0;
  for (;;) {
    let action = cache?.get(key);
    if (!action) {
      action = chooseNextAction(engine, state);
      cache?.set(key, action);
    }
    if (action.kind === "choose_card") return { guessed: false, steps: state.steps, questions, failedGuesses };
    if (action.kind === "guess") {
      if (action.card === target) return { guessed: true, steps: state.steps + 1, questions, failedGuesses };
      failedGuesses += 1;
      state = rejectGuess(state, action.card);
      key += `g${action.card};`;
      continue;
    }
    const reply = answer(action.index);
    questions += 1;
    state = applyAnswer(engine, state, action.index, reply);
    key += `${action.index}:${reply};`;
  }
}

/** The answer a fully truthful player gives; disagreeing printings get "don't know". */
export function trueAnswer(engine: FutureSightEngine, target: number, questionIndex: number): FutureSightAnswer {
  const truth = engine.rows[questionIndex]![target]!;
  return truth === CONFLICT ? "dont_know" : truth === YES ? "yes" : "no";
}

export type FutureSightReplay = {
  replayQuestions: number;
  replayFailedGuesses: number;
  replayReachedLimit: boolean;
};

/** Truthful replay of the revealed card: depends only on the card and the engine version. */
export function trueReplay(engine: FutureSightEngine, cardId: string, cache?: Map<string, FutureSightEngineAction>): FutureSightReplay {
  const target = engine.cardIndex.get(cardId);
  if (target === undefined) throw new FutureSightEngineError(`Unknown card ${cardId}.`);
  const run = playRun(engine, target, (question) => trueAnswer(engine, target, question), cache);
  return { replayQuestions: run.questions, replayFailedGuesses: run.failedGuesses, replayReachedLimit: !run.guessed };
}
