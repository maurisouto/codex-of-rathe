import { FUTURE_SIGHT_MAX_STEPS, FUTURE_SIGHT_VERSIONS } from "@gac/shared/future-sight";
import type {
  FutureSightAnswer, FutureSightAnswerReview, FutureSightCard, FutureSightGuessStep, FutureSightHistoryEntry,
  FutureSightLeaderboardEntry, FutureSightNext, FutureSightQuestion, FutureSightQuestionCategory, FutureSightResult, FutureSightRun,
} from "@gac/shared/future-sight";
import { futureSightFixtures } from "@gac/shared/future-sight/fixtures";
import type { FutureSightApi } from "./api";

// Development mock only: questions, truths and scores below are synthetic, not engine or catalog output.
const QUESTIONS: [FutureSightQuestionCategory, string][] = [
  ["class", "Is it a Runeblade card?"], ["type", "Is it an action card?"], ["pitch", "Does it pitch for one resource?"],
  ["cost", "Does it cost zero resources?"], ["attack", "Does it have 4 or more power?"], ["defense", "Does it have 3 defense?"],
  ["talent", "Does it have a talent?"], ["rarity", "Is it a rare card?"], ["keyword", "Does it have go again?"],
  ["curated_effect", "Does it create Runechant tokens?"],
];
const CARDS: FutureSightCard[] = futureSightFixtures.search.cards;
const PENALTY = { yes: 0, no: 0, probably_yes: 0.5, probably_no: 0.5, dont_know: 1 } as const;

export function mockQuestion(index: number): FutureSightQuestion {
  const [category, text] = QUESTIONS[index % QUESTIONS.length]!;
  return { questionId: `mock-${category}-${index}`, category, text };
}

export function mockReview(entry: Extract<FutureSightHistoryEntry, { kind: "question" }>): FutureSightAnswerReview {
  if (entry.question.category === "rarity") return { ...entry, assessment: "not_scored", trueAnswer: null, penalty: 0, reason: "conflicting_printings" };
  const trueAnswer = entry.step % 3 === 0 ? "no" : "yes";
  if (entry.answer === "dont_know") return { ...entry, assessment: "dont_know", trueAnswer, penalty: 1 };
  const firm = entry.answer === "yes" || entry.answer === "no";
  const correct = (entry.answer === "yes" || entry.answer === "probably_yes") === (trueAnswer === "yes");
  return { ...entry, assessment: correct ? "correct" : "incorrect", trueAnswer, penalty: correct ? PENALTY[entry.answer] : firm ? 3 : 1.5 };
}

export function mockResult(run: FutureSightRun, card: FutureSightCard, completion: FutureSightResult["completion"], recorded: boolean): FutureSightResult {
  const answers = run.history.filter(e => e.kind === "question").map(mockReview);
  const failedGuesses = run.history.filter((e): e is FutureSightGuessStep => e.kind === "guess" && !e.accepted);
  const count = (fn: (r: FutureSightAnswerReview) => boolean) => answers.filter(fn).length;
  const firmErrors = count(r => r.assessment === "incorrect" && (r.answer === "yes" || r.answer === "no"));
  const probablyIncorrect = count(r => r.assessment === "incorrect") - firmErrors;
  const probablyCorrect = count(r => r.assessment === "correct" && r.penalty > 0);
  const dontKnow = count(r => r.assessment === "dont_know");
  const replayQuestions = 12, replayFailedGuesses = 1, baseSteps = replayQuestions + 2 * replayFailedGuesses;
  const totalPenalty = answers.reduce((sum, r) => sum + r.penalty, 0);
  const exactScore = Math.max(0, baseSteps - totalPenalty);
  return {
    runId: run.runId, versions: FUTURE_SIGHT_VERSIONS, card, completion, completedAt: new Date().toISOString(), stepCount: run.stepCount,
    score: { replayQuestions, replayFailedGuesses, replayReachedLimit: false, baseSteps, firmErrors, dontKnow, probablyCorrect, probablyIncorrect, totalPenalty, exactScore, score: Math.floor(exactScore) },
    answers, failedGuesses, recorded,
  };
}

function advance(run: FutureSightRun & { status: "active" }, rejected: Set<string>): FutureSightNext {
  if (run.stepCount >= run.maxSteps) return { kind: "choose_card", reason: "step_limit" };
  const questions = run.history.filter(e => e.kind === "question").length;
  const candidate = CARDS.find(c => !rejected.has(c.cardId));
  if (candidate && questions > 0 && questions % 5 === 0 && run.history.at(-1)?.kind === "question") return { kind: "guess", card: candidate };
  return { kind: "question", question: mockQuestion(questions) };
}

export function createMockApi(options: { delayMs?: number; signedIn?: () => boolean } = {}): FutureSightApi {
  const runs = new Map<string, FutureSightRun>(), rejected = new Map<string, Set<string>>();
  const wait = <T,>(value: T) => new Promise<T>(resolve => setTimeout(() => resolve(structuredClone(value)), options.delayMs ?? 180));
  const fail = (message: string, status: number) => Promise.reject(Object.assign(new Error(message), { status }));
  const active = (runId: string, expectedRevision: number) => {
    const run = runs.get(runId);
    if (!run) throw Object.assign(new Error("Reading not found."), { status: 404 });
    if (run.status !== "active" || run.revision !== expectedRevision) throw Object.assign(new Error("This reading changed. Refresh and try again."), { status: 409 });
    return run;
  };
  const save = (run: FutureSightRun) => { runs.set(run.runId, run); return wait(run); };
  const complete = (run: FutureSightRun & { status: "active" }, card: FutureSightCard, completion: FutureSightResult["completion"]) =>
    save({ ...run, revision: run.revision + 1, status: "complete", result: mockResult(run, card, completion, options.signedIn?.() ?? false) } as FutureSightRun);
  return {
    async start() {
      for (const run of runs.values()) if (run.status === "active") runs.set(run.runId, { ...run, status: "abandoned" } as FutureSightRun);
      const runId = crypto.randomUUID();
      rejected.set(runId, new Set());
      return save({ runId, revision: 0, versions: FUTURE_SIGHT_VERSIONS, createdAt: new Date().toISOString(), stepCount: 0, maxSteps: FUTURE_SIGHT_MAX_STEPS, history: [], status: "active", next: { kind: "question", question: mockQuestion(0) } });
    },
    async run(runId) { const run = runs.get(runId); return run ? wait(run) : fail("Reading not found.", 404); },
    async answer(runId, body) {
      const run = active(runId, body.expectedRevision);
      if (run.next.kind !== "question" || run.next.question.questionId !== body.questionId) return fail("This question is no longer open.", 409);
      const history = [...run.history, { kind: "question" as const, step: run.stepCount + 1, question: run.next.question, answer: body.answer as FutureSightAnswer }];
      const next = { ...run, revision: run.revision + 1, stepCount: history.length, history };
      return save({ ...next, next: advance(next, rejected.get(runId)!) });
    },
    async guess(runId, body) {
      const run = active(runId, body.expectedRevision);
      if (run.next.kind !== "guess") return fail("No guess is open.", 409);
      const step = { kind: "guess" as const, step: run.stepCount + 1, card: run.next.card, accepted: body.accepted };
      const next = { ...run, revision: run.revision, stepCount: step.step, history: [...run.history, step] };
      if (body.accepted) return complete(next, step.card, "guessed");
      rejected.get(runId)!.add(step.card.cardId);
      return save({ ...next, revision: run.revision + 1, next: advance(next, rejected.get(runId)!) });
    },
    async choose(runId, body) {
      const run = active(runId, body.expectedRevision);
      const card = CARDS.find(c => c.cardId === body.cardId);
      if (run.next.kind !== "choose_card" || !card) return fail("This card cannot be chosen now.", 409);
      return complete(run, card, "selected_at_limit");
    },
    async result(runId) {
      const run = runs.get(runId);
      if (run?.status === "complete") return wait(run.result);
      return runId === futureSightFixtures.complete.runId ? wait(futureSightFixtures.complete.result) : fail("Result not found.", 404);
    },
    async search(q) {
      const query = q.trim().toLowerCase();
      return wait({ cards: CARDS.filter(c => c.name.toLowerCase().includes(query)), nextCursor: null });
    },
    async leaderboard() {
      const entries: FutureSightLeaderboardEntry[] = [24, 19, 19, 12].map((score, i) => ({ rank: i === 2 ? 2 : i + 1, userId: `mock-user-${i}`, displayName: `Mock seer ${i + 1}`, runId: `mock-run-${i}`, score, totalPenalty: i * 1.5, completedAt: `2026-12-0${i + 1}T12:00:00.000Z` }));
      return wait({ versions: FUTURE_SIGHT_VERSIONS, entries, personalBest: options.signedIn?.() ? entries[1]! : null });
    },
    async stats() {
      const done = [...runs.values()].flatMap(r => r.status === "complete" ? [r.result] : []);
      if (!done.length) return wait(futureSightFixtures.stats);
      const scored = done.flatMap(r => r.answers).filter(a => a.assessment !== "not_scored");
      return wait({ versions: FUTURE_SIGHT_VERSIONS, summary: { gamesPlayed: done.length, bestScore: Math.max(...done.map(r => r.score.score)), correctAnswerRate: scored.length ? scored.filter(a => a.assessment === "correct").length / scored.length : null, distinctCards: new Set(done.map(r => r.card.cardId)).size } });
    },
  };
}
