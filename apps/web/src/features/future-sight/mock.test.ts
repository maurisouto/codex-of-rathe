import { describe, expect, it } from "vitest";
import type { FutureSightRun } from "@gac/shared/future-sight";
import { createMockApi } from "./mock";

const ids = () => ({ requestId: crypto.randomUUID() });
type Active = Extract<FutureSightRun, { status: "active" }>;
const asActive = (run: FutureSightRun) => { if (run.status !== "active") throw new Error(`expected active, got ${run.status}`); return run as Active; };

describe("Future Sight development mock", () => {
  it("walks question, guess, rejection and step-limit selection to a consistent result", async () => {
    const api = createMockApi({ delayMs: 0 });
    let run = asActive(await api.start(ids()));
    let sawGuess = false;
    while (run.next.kind !== "choose_card") {
      const base = { ...ids(), expectedRevision: run.revision };
      const next: FutureSightRun = run.next.kind === "question"
        ? await api.answer(run.runId, { ...base, questionId: run.next.question.questionId, answer: "probably_yes" })
        : (sawGuess = true, await api.guess(run.runId, { ...base, accepted: false }));
      run = asActive(next);
    }
    expect(sawGuess).toBe(true);
    expect(run.stepCount).toBe(run.maxSteps);
    expect(run.history.map(e => e.step)).toEqual(Array.from({ length: run.maxSteps }, (_, i) => i + 1));
    const done = await api.choose(run.runId, { ...ids(), expectedRevision: run.revision, cardId: "fixture-runechant" });
    if (done.status !== "complete") throw new Error("expected completion");
    const { score } = done.result;
    expect(done.result.completion).toBe("selected_at_limit");
    expect(score.exactScore).toBe(Math.max(0, score.baseSteps - score.totalPenalty));
    expect(score.score).toBe(Math.floor(score.exactScore));
    expect(await api.result(run.runId)).toEqual(done.result);
  });
  it("rejects a stale revision and abandons the open reading on a new start", async () => {
    const api = createMockApi({ delayMs: 0 });
    const first = asActive(await api.start(ids()));
    if (first.next.kind !== "question") throw new Error("expected question");
    await expect(api.answer(first.runId, { ...ids(), expectedRevision: 5, questionId: first.next.question.questionId, answer: "yes" })).rejects.toMatchObject({ status: 409 });
    await api.start(ids());
    expect((await api.run(first.runId)).status).toBe("abandoned");
  });
});
