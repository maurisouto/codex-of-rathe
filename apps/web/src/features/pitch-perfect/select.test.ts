import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { PitchPerfectEngineAction, PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import { Board, Decision } from "./board";
import { dashIoRun } from "./fixtures.test-data";
import { Choices } from "./choices";
import { answer, decisions, marks, objectOf, pitch, select, stepOf, unanswer, type Selection, type Step } from "./select";

const decode = (value: string) => value.replace(/&quot;/g, "\"").replace(/&amp;/g, "&");
const json = (value: unknown) => JSON.stringify(value);

/**
 * Plays the client's own steps towards one legal action: select its object (or its panel entry), pick its decision
 * when the object has several, pitch its cards in order, then answer the choices dialog's questions for it.
 * Returns the action that would be sent, or throws where the path breaks.
 */
function reach(run: typeof dashIoRun, action: PitchPerfectRunAction) {
  const { onBoard, offBoard } = decisions(run);
  const object = objectOf(action);
  const groups = object && onBoard.has(object) ? onBoard.get(object)! : offBoard;
  const group = groups.find((entry) => entry.variants.some((variant) => variant.action === action));
  if (!group) throw new Error(`no decision holds ${json(action)}`);
  let selection: Selection = select(run, groups === offBoard ? null : object, groups === offBoard ? group.subject : null);
  let step: Step = stepOf(run, selection);
  if (step.type === "subject") step = stepOf(run, selection = { ...selection, subject: group.subject });
  for (const uid of (action as PitchPerfectEngineAction).pitch ?? []) {
    if (step.type !== "pay" || !step.payable.includes(uid)) throw new Error(`cannot pitch ${uid} for ${json(action)}`);
    step = stepOf(run, selection = pitch(run, selection, uid));
  }
  while (step.type === "choose") {
    const option = step.question.options.find((entry) => entry.actions.includes(action));
    if (!option) throw new Error(`no option keeps ${json(action)}`);
    step = stepOf(run, selection = answer(run, selection, option.value));
  }
  if (step.type === "send") return step.action;
  throw new Error(`ended in ${step.type} for ${json(action)}`);
}

describe("Pitch Perfect direct play", () => {
  it("marks exactly the board objects that have a legal action, and keeps the rest in the panel", () => {
    expect([...marks(dashIoRun, null)].sort()).toEqual([["card:c1", "legal"], ["card:c2", "legal"], ["card:c3", "legal"], ["weapon:w1", "legal"]]);
    expect(decisions(dashIoRun).offBoard.map((group) => group.subject)).toEqual(["finish"]);
    // The hero has no legal action here, so it gets no mark.
    expect(marks(dashIoRun, null).has("hero")).toBe(false);
  });

  it("reaches every legal action through the board and the panel", () => {
    for (const action of dashIoRun.legalActions) expect(reach(dashIoRun, action)).toBe(action);
  });

  it("narrows payment by the cards pitched so far, in order, and sends once one variant is left", () => {
    // Dash I/O's top card: pitch c2 alone, or c1 then c2.
    const selected = select(dashIoRun, "card:c3");
    const start = stepOf(dashIoRun, selected);
    expect(start).toMatchObject({ type: "pay", payable: ["c1", "c2"], stop: [] });
    expect(marks(dashIoRun, selected)).toEqual(new Map([["card:c3", "selected"], ["card:c1", "pay"], ["card:c2", "pay"]]));
    expect(stepOf(dashIoRun, pitch(dashIoRun, selected, "c2"))).toEqual({ type: "send", action: dashIoRun.legalActions[2] });
    const afterC1 = pitch(dashIoRun, selected, "c1");
    expect(stepOf(dashIoRun, afterC1)).toMatchObject({ type: "pay", payable: ["c2"] });
    expect(stepOf(dashIoRun, pitch(dashIoRun, afterC1, "c2"))).toEqual({ type: "send", action: dashIoRun.legalActions[1] });
  });

  it("ignores a pitch of a card that cannot pay now", () => {
    const selected = select(dashIoRun, "card:c2");
    expect(pitch(dashIoRun, selected, "c2")).toBe(selected);
    expect(pitch(dashIoRun, selected, "c3")).toBe(selected);
    const paid = pitch(dashIoRun, selected, "c1");
    expect(stepOf(dashIoRun, paid)).toEqual({ type: "send", action: dashIoRun.legalActions[7] });
  });

  it("never offers two orders of the same pitched cards as a choice", () => {
    // The engine lists both orders when neither card covers the cost alone; the click order picks one.
    const run = { ...dashIoRun, legalActions: [{ kind: "io-play", card: "c3", pitch: ["c1", "c2"] }, { kind: "io-play", card: "c3", pitch: ["c2", "c1"] }] };
    const first = pitch(run, select(run, "card:c3"), "c2");
    expect(stepOf(run, first)).toMatchObject({ type: "pay", payable: ["c1"] });
    expect(stepOf(run, pitch(run, first, "c1"))).toEqual({ type: "send", action: run.legalActions[1] });
  });

  it("asks which move first when one object has several, then pays or sends", () => {
    const selected = select(dashIoRun, "weapon:w1");
    const step = stepOf(dashIoRun, selected);
    expect(step.type === "subject" && step.groups.map((group) => group.title)).toEqual(["Load Teklo Plasma Pistol", "Attack with Teklo Plasma Pistol"]);
    const [load, attack] = step.type === "subject" ? step.groups : [];
    expect(stepOf(dashIoRun, { ...selected, subject: attack!.subject })).toEqual({ type: "send", action: dashIoRun.legalActions[4] });
    expect(stepOf(dashIoRun, { ...selected, subject: load!.subject })).toMatchObject({ type: "pay", payable: ["c1"] });
  });

  it("sends a decision with one variant and nothing to pay straight away", () => {
    expect(stepOf(dashIoRun, select(dashIoRun, null, "finish"))).toEqual({ type: "send", action: { kind: "finish" } });
  });

  it("asks about a field that differs once payment is settled, one option per value, then sends", () => {
    const selected = select(dashIoRun, "card:c1");
    const step = stepOf(dashIoRun, selected);
    expect(step.type === "choose" && step.question).toEqual({
      field: "boost", prompt: "Boost it?",
      options: [
        { value: "false", label: "Do not boost", actions: [dashIoRun.legalActions[5]] },
        { value: "true", label: "Boost", actions: [dashIoRun.legalActions[6]] },
      ],
    });
    expect(stepOf(dashIoRun, answer(dashIoRun, selected, "true"))).toEqual({ type: "send", action: dashIoRun.legalActions[6] });
    // A value no option offers is ignored.
    expect(answer(dashIoRun, selected, "\"maybe\"")).toBe(selected);
  });

  it("asks one question per differing field, narrowing as it goes, and can step back", () => {
    // Ira's Strike: a mode and a card to put on the bottom (from ira-04-strike-fork's first state).
    const legalActions = ["draw", "power"].flatMap((mode) => ["c2", "c3"].map((bottom) => ({ kind: "play", card: "c1", pitch: [], mode, bottom, boost: false })));
    const run = { ...dashIoRun, state: { ...dashIoRun.state, hand: ["c1", "c2", "c3"] }, legalActions };
    const selected = select(run, "card:c1");
    const first = stepOf(run, selected);
    expect(first.type === "choose" && [first.question.prompt, first.question.options.map((option) => option.label)]).toEqual(["Choose a mode.", ["Draw", "Power"]]);
    const moded = answer(run, selected, "\"power\"");
    const second = stepOf(run, moded);
    expect(second.type === "choose" && [second.question.prompt, second.question.options.map((option) => option.label)])
      .toEqual(["Which card goes on the bottom of your deck?", ["Zipper Hit (Blue)", "Mini Forcefield (Red)"]]);
    expect(stepOf(run, answer(run, moded, "\"c3\""))).toEqual({ type: "send", action: legalActions[3] });
    expect(stepOf(run, unanswer(moded))).toEqual(first);
  });

  it("tells apart options that differ only in which copy of a card they name", () => {
    // Kassai banishes two of several identical copies: the names read alike, so the graveyard positions are given.
    const run = {
      ...dashIoRun,
      state: { ...dashIoRun.state, hand: ["c2"], graveyard: ["c1", "c4", "c5"], cards: { ...dashIoRun.state.cards, c4: "zero-to-sixty-red", c5: "zero-to-sixty-red" } },
      legalActions: [{ kind: "kassai", cards: ["c1", "c4"] }, { kind: "kassai", cards: ["c1", "c5"] }, { kind: "kassai", cards: ["c4", "c5"] }],
    };
    const step = stepOf(run, select(run, "hero"));
    const labels = step.type === "choose" ? step.question.options.map((option) => option.label) : [];
    expect(new Set(labels).size).toBe(3);
    expect(labels[0]).toBe("Zero to Sixty (Red) and Zero to Sixty (Red) (graveyard card 1, graveyard card 2)");
  });

  it("tells an omitted field apart from false, as the server does", () => {
    const run = { ...dashIoRun, legalActions: [{ kind: "play", card: "c1", pitch: [] }, { kind: "play", card: "c1", pitch: [], boost: false }] };
    const step = stepOf(run, select(run, "card:c1"));
    expect(step.type === "choose" && step.question.options.map((option) => [option.value, option.label])).toEqual([["absent", "Not offered"], ["false", "Do not boost"]]);
  });

  it("drops a selection made on an older revision", () => {
    const stale = select(dashIoRun, "card:c3");
    const next = { ...dashIoRun, revision: 1 };
    expect(stepOf(next, stale)).toEqual({ type: "none" });
    expect([...marks(next, stale).values()].every((mark) => mark === "legal")).toBe(true);
  });

  it("drops a selection made on another run, even at the same revision (a restart starts again at 0)", () => {
    // Pitching c1 in preview, then restarting: the new run must not inherit the pitch.
    const old = pitch(dashIoRun, select(dashIoRun, "card:c3"), "c1");
    const restarted = { ...dashIoRun, runId: "0b7c9d1e-2f3a-4b5c-8d6e-7f8091a2b3c4" };
    expect(stepOf(restarted, old)).toEqual({ type: "none" });
    expect([...marks(restarted, old).values()].every((mark) => mark === "legal")).toBe(true);
    expect(stepOf(restarted, pitch(restarted, old, "c2"))).toEqual({ type: "none" });
  });

  describe("rendering", () => {
    const play = (selection: Selection | null) => ({ selection, onSelect: () => {} });

    it("marks legal objects in words as well as colour, and makes them buttons", () => {
      const html = renderToStaticMarkup(createElement(Board, { run: dashIoRun, play: play(null) }));
      const marked = [...html.matchAll(/data-object="([^"]+)" data-mark="legal" role="button"/g)].map((match) => match[1]).sort();
      expect(marked).toEqual(["card:c1", "card:c2", "card:c3", "weapon:w1"]);
      expect(html.match(/>Playable</g)).toHaveLength(4);
      expect(html).toMatch(/data-object="hero"(?! data-mark)/);
    });

    it("moves cards pitched in preview from the hand to the pitch zone, with the resource pool", () => {
      const selection = pitch(dashIoRun, select(dashIoRun, "card:c3"), "c1");
      const html = renderToStaticMarkup(createElement(Board, { run: dashIoRun, play: play(selection) }));
      const zone = (name: string) => html.slice(html.indexOf(`data-zone="${name}"`)).split("data-zone=")[1]!;
      expect(zone("hand")).not.toContain('data-object="card:c1"');
      expect(zone("pitch")).toContain('data-object="card:c1" data-mark="pitched"');
      expect(zone("pitch")).toContain('aria-label="1 resources in the pool, cost not paid yet"');
      expect(zone("hand")).toContain('data-object="card:c2" data-mark="pay" role="button"');
      expect(html).toContain('data-object="card:c3" data-mark="selected"');
    });

    it("puts the question in a dialog with one option per value, Cancel, and Back after an answer", () => {
      const step = stepOf(dashIoRun, select(dashIoRun, "card:c1"));
      if (step.type !== "choose") throw new Error(step.type);
      const props = { title: step.group.title, question: step.question, step: 1, onAnswer: () => {}, onCancel: () => {}, disabled: false };
      const html = renderToStaticMarkup(createElement(Choices, props));
      expect(html).toContain('role="dialog" aria-modal="true"');
      expect(html).toContain(">Play Zero to Sixty (Red)<");
      expect(html).toContain(">Boost it?<");
      const sent = [...html.matchAll(/data-action="([^"]+)"/g)].map((match) => JSON.parse(decode(match[1]!)));
      expect(sent).toEqual([dashIoRun.legalActions[5], dashIoRun.legalActions[6]]);
      expect(html).toContain('id="pitch-perfect-choices-cancel"');
      expect(html).not.toContain(">Back<");
      expect(renderToStaticMarkup(createElement(Choices, { ...props, step: 2, onBack: () => {} }))).toContain(">Back<");
      // The panel keeps the selection and its Cancel; the variants are no longer listed there.
      const panel = renderToStaticMarkup(createElement(Decision, { run: dashIoRun, disabled: false, onAct: () => {}, selection: select(dashIoRun, "card:c1"), onSelect: () => {} }));
      expect(panel).toContain('id="pitch-perfect-cancel"');
      expect(panel).not.toContain("data-action=");
    });
  });
});
