import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { PitchPerfectEngineAction, PitchPerfectRunAction } from "@gac/shared/pitch-perfect";
import { Board, Decision } from "./board";
import { dashIoRun } from "./fixtures.test-data";
import { decisions, marks, objectOf, pitch, remainingLabels, select, stepOf, type Selection, type Step } from "./select";

const decode = (value: string) => value.replace(/&quot;/g, "\"").replace(/&amp;/g, "&");
const json = (value: unknown) => JSON.stringify(value);

/**
 * Plays the client's own steps towards one legal action: select its object (or its panel entry), pick its decision
 * when the object has several, pitch its cards in order, then pick it from the remaining variants if any are left.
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
  if (step.type === "send") return step.action;
  if (step.type === "choose" && step.variants.some((variant) => variant.action === action)) return action;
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

  it("lists variants that differ in something other than payment once payment is settled", () => {
    const step = stepOf(dashIoRun, select(dashIoRun, "card:c1"));
    expect(step.type).toBe("choose");
    expect(step.type === "choose" && step.variants.map((variant) => variant.action)).toEqual([dashIoRun.legalActions[5], dashIoRun.legalActions[6]]);
  });

  it("tells apart variants that differ only in which copy of a card they name", () => {
    // Kassai banishes two of several identical copies: the names read alike, so the graveyard positions are given.
    const run = {
      ...dashIoRun,
      state: { ...dashIoRun.state, graveyard: ["c1", "c4", "c5"], cards: { ...dashIoRun.state.cards, c4: "zero-to-sixty-red", c5: "zero-to-sixty-red" } },
      legalActions: [{ kind: "kassai", cards: ["c1", "c4"] }, { kind: "kassai", cards: ["c1", "c5"] }, { kind: "kassai", cards: ["c4", "c5"] }],
    };
    const step = stepOf(run, select(run, "hero"));
    expect(step.type).toBe("choose");
    const labels = step.type === "choose" ? remainingLabels(run, step.variants) : [];
    expect(new Set(labels).size).toBe(3);
    expect(labels[0]).toMatch(/graveyard cards 1, 2$/);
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

    it("shows the remaining variants and Cancel in the panel while a decision is selected", () => {
      const html = renderToStaticMarkup(createElement(Decision, { run: dashIoRun, disabled: false, onAct: () => {}, selection: select(dashIoRun, "card:c1"), onSelect: () => {} }));
      const sent = [...html.matchAll(/data-action="([^"]+)"/g)].map((match) => JSON.parse(decode(match[1]!)));
      expect(sent).toEqual([dashIoRun.legalActions[5], dashIoRun.legalActions[6]]);
      expect(html).toContain(">No boost<");
      expect(html).toContain(">Boost<");
      expect(html).toContain('id="pitch-perfect-cancel"');
      // The off-board actions wait until the selection is cancelled or sent.
      expect(html).not.toContain('data-subject="finish"');
    });
  });
});
