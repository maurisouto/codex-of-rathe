import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Board, Decision, Deck, RunInfo, TurnActions } from "./board";
import { select } from "./select";
import { dashIoRun, result } from "./fixtures.test-data";
import { ResultPanel, outcome } from "./result";
import { PREVIEW_GRACE_MS, createPreviewController, dismissOnEscape, placePreview, previewReducer, type PreviewEvent, type PreviewState, type PreviewTarget } from "./parts";


describe("Pitch Perfect board", () => {
  it("shows face-down deck positions without any identity, and revealed ones with their card", () => {
    const html = renderToStaticMarkup(createElement(Deck, { run: dashIoRun }));
    expect(html).toContain('aria-label="Position 1: Mini Forcefield (Red), revealed"');
    expect(html).toContain('aria-label="Position 2: face down"');
    expect(html.match(/data-face-down="true"/g)).toHaveLength(1);
    expect(html).toContain("1 revealed, 1 face down.");
  });

  it("lists only the actions with no board object in Turn actions, and none in the decision panel", () => {
    const menu = renderToStaticMarkup(createElement(TurnActions, { run: dashIoRun, disabled: false, selection: null, onSelect: () => {} }));
    expect(menu).toContain('aria-labelledby="pitch-perfect-actions"');
    expect([...menu.matchAll(/data-subject="([^"]+)"/g)].map((match) => match[1])).toEqual(["finish"]);
    expect(menu).not.toContain("data-action=");
    expect(menu).not.toContain('aria-disabled="true"');
    const panel = renderToStaticMarkup(createElement(Decision, { run: dashIoRun, disabled: false, onAct: () => {}, selection: null, onSelect: () => {} }));
    expect(panel).not.toContain("data-subject=");
    expect(panel).not.toContain("data-action=");
    expect(panel).toContain("4 cards and objects on the board are marked Playable");
    expect(panel).not.toContain("Cancel");
  });

  it("keeps Turn actions waiting while a decision is selected, and says so", () => {
    const menu = renderToStaticMarkup(createElement(TurnActions, { run: dashIoRun, disabled: false, selection: select(dashIoRun, "card:c3"), onSelect: () => {} }));
    expect(menu).toContain('data-subject="finish" aria-disabled="true"');
    expect(menu).toContain("Send or cancel the selected decision to use these.");
  });

  it("says when every move is on the board", () => {
    const run = { ...dashIoRun, legalActions: dashIoRun.legalActions.filter((action) => action.kind !== "finish") };
    const menu = renderToStaticMarkup(createElement(TurnActions, { run, disabled: false, selection: null, onSelect: () => {} }));
    expect(menu).not.toContain("data-subject=");
    expect(menu).toContain("None right now: every move is on the board.");
  });

  it("groups objective, progress, counters and the log in one information area", () => {
    const run = { ...dashIoRun, state: { ...dashIoRun.state, physical: 4, arcane: 1, history: [{ action: dashIoRun.legalActions[4]! }] } };
    const html = renderToStaticMarkup(createElement(RunInfo, { run }));
    expect(html).toContain('aria-labelledby="pitch-perfect-info"');
    expect(html).toContain(">Maximum damage<");
    // Damage so far counts arcane, as the result does; no figure is offered against the hidden maximum.
    expect(html).toContain('aria-label="Damage so far: 5"');
    expect(html).toContain("The best possible total is shown when you finish.");
    expect(html).not.toMatch(/maximum of|best possible total is \d|certified/i);
    expect(html).toContain('aria-label="Turn status"');
    expect(html).toContain('id="pitch-perfect-log">Actions so far (1)<');
  });

  it("shows damage against the public threshold for a minimum-damage objective", () => {
    const at = (physical: number) => renderToStaticMarkup(createElement(RunInfo, {
      run: { ...dashIoRun, puzzle: { ...dashIoRun.puzzle, objective: { type: "MINIMUM_DAMAGE", threshold: 6 } }, state: { ...dashIoRun.state, physical } },
    }));
    expect(at(2)).toContain('aria-label="Damage so far: 2 of 6"');
    expect(at(2)).toContain("4 more to reach it.");
    expect(at(7)).toContain("Threshold reached.");
  });

  it("shows the value objective's parts, not a total the client would have to weigh", () => {
    const html = renderToStaticMarkup(createElement(RunInfo, {
      run: { ...dashIoRun, puzzle: { ...dashIoRun.puzzle, objective: { type: "MAXIMUM_VALUE", threshold: null } },
        state: { ...dashIoRun.state, physical: 3, valueProfile: true, valueGenerated: { might: 2, gold: 0, "golden-cog": 0 } } },
    }));
    expect(html).toContain('aria-label="Damage so far: 3"');
    expect(html).toContain("Value is this damage plus each token generated at its weight, totalled when you finish.");
    expect(html).toContain("Tokens generated");
    expect(html).toContain("Might ×2");
    expect(html).not.toContain("Value so far");
  });

  it("reads as final once the run is over, deferring the verdict to the server's result", () => {
    const ended = (fields: object) => ({ ...dashIoRun, legalActions: undefined, status: "complete" as const, result: result(), ...fields });
    const over = (objective: { type: "MAXIMUM_DAMAGE" | "MINIMUM_DAMAGE" | "MAXIMUM_VALUE"; threshold: number | null }, completed: boolean, physical: number) => {
      return renderToStaticMarkup(createElement(RunInfo, { run: ended({ result: result({ objective, completed, perfect: false }),
        puzzle: { ...dashIoRun.puzzle, objective }, state: { ...dashIoRun.state, physical } }) }));
    };
    const damage = over({ type: "MAXIMUM_DAMAGE", threshold: null }, true, 9);
    expect(damage).toContain('aria-label="Final damage: 9"');
    expect(damage).toContain("Final. The result compares it with the certified maximum.");
    expect(damage).not.toContain("Damage so far");
    // The note follows result.completed, not the damage shown: 12 of 10 with completed false says what the server said.
    expect(over({ type: "MINIMUM_DAMAGE", threshold: 10 }, false, 12)).toContain("Below the threshold: see the result.");
    expect(over({ type: "MINIMUM_DAMAGE", threshold: 10 }, true, 12)).toContain("Threshold reached.");
    expect(over({ type: "MAXIMUM_VALUE", threshold: null }, true, 9)).toContain("Final. The value is totalled in the result.");
    expect(renderToStaticMarkup(createElement(Board, { run: ended({}) }))).toContain('aria-label="Board, as the turn ended"');
  });

  it("says which counted actions are looks, and captions the final board", () => {
    // The server counts Kano's looks in actionCount; the log lists only history. Without the note the two disagree.
    const info = (actionCount: number) => renderToStaticMarkup(createElement(RunInfo, { run: { ...dashIoRun, actionCount } }));
    const moves = dashIoRun.state.history.length;
    expect(info(moves)).not.toContain('data-note="looks"');
    expect(info(moves + 1)).toContain("1 is a look at your deck, not in the log");
    expect(info(moves + 2)).toContain("2 are looks at your deck, not in the log");
    const ended = { ...dashIoRun, legalActions: undefined, status: "complete" as const, result: result() };
    expect(renderToStaticMarkup(createElement(Board, { run: ended }))).toContain("The board as the turn ended");
    expect(renderToStaticMarkup(createElement(Board, { run: dashIoRun }))).not.toContain("The board as the turn ended");
  });

  it("draws a card waiting to resolve on the board, apart from the combat chain", () => {
    // A Kano spell or a Dash I/O item leaves the hand onto the stack and reaches the graveyard or arena only once
    // resolved; in between it must still be on the board, and never as a chain link.
    const run = { ...dashIoRun, state: { ...dashIoRun.state, hand: ["c2"], stack: [{ kind: "spell", card: "c1", bonus: 0 }, { kind: "kano" }] } };
    const html = renderToStaticMarkup(createElement(Board, { run }));
    const stack = html.slice(html.indexOf('data-zone="stack"'));
    expect(html).toContain('aria-label="Waiting to resolve: 2 layers"');
    expect(stack.slice(0, stack.indexOf("</section>"))).toContain("Zero to Sixty");
    expect(stack.slice(0, stack.indexOf("</section>"))).toContain(">Kano<");
    const chain = html.slice(html.indexOf('data-zone="chain"'));
    expect(chain.slice(0, chain.indexOf("</section>"))).toContain("No attacks on the chain.");
    expect(renderToStaticMarkup(createElement(Board, { run: dashIoRun }))).not.toContain('data-zone="stack"');
  });

  it("renders the hero and weapons from the redacted view", () => {
    const html = renderToStaticMarkup(createElement(Board, { run: dashIoRun }));
    expect(html).toContain("Dash I/O");
    expect(html).toContain("Teklo Plasma Pistol");
    expect(html).toContain("Steam counters: 1");
  });

  it("lays every playmat zone out once, with the engine's missing equipment as labelled empty positions", () => {
    const html = renderToStaticMarkup(createElement(Board, { run: dashIoRun }));
    const zones = [...html.matchAll(/data-zone="([^"]+)"/g)].map((match) => match[1]);
    expect(zones).toEqual(["chain", "head", "chest", "arms", "legs", "arena", "weaponLeft", "hero", "weaponRight", "arsenal", "pitch", "graveyard", "deck", "banish", "hand"]);
    for (const slot of ["Head", "Chest", "Arms", "Legs"]) expect(html).toContain(`aria-label="${slot}: empty"`);
    expect(html).toContain('aria-label="Weapon: empty"');
  });

  it("shows graveyard, banished, chain and equipment as art only, with marks still in words", () => {
    // A card played from the banished zone (Zap after Kano's look) is the case the engine allows: c1 is Playable there.
    const run = { ...dashIoRun, state: { ...dashIoRun.state, hand: ["c3"], deck: [], graveyard: ["c2"], banish: ["c1"], chainLinks: [{ uid: "w1", card: "teklo-plasma-pistol" }] } };
    const html = renderToStaticMarkup(createElement(Board, { run, play: { selection: null, onSelect: () => {} } }));
    const zone = (name: string) => { const from = html.slice(html.indexOf(`data-zone="${name}"`)); return from.slice(0, from.indexOf("</section>")); };
    for (const name of ["graveyard", "banish", "chain"]) {
      expect(zone(name)).toContain('data-compact="true"');
      expect(zone(name)).not.toContain("<figcaption");
    }
    for (const slot of ["head", "chest", "arms", "legs"]) expect(zone(slot)).toMatch(/class="[^"]*emptySlot[^"]*" data-compact="true"/);
    // The name, pitch and mark stay in the accessible name; the mark is also written beside the art, and it is a button.
    expect(zone("graveyard")).toContain('aria-label="Graveyard. Zipper Hit (Blue). Pitch 3 (Blue)"');
    expect(zone("banish")).toMatch(/data-mark="legal" role="button" aria-label="Banished. Zero to Sixty \(Red\). Pitch 1 \(Red\). Playable"/);
    expect(zone("banish")).toMatch(/data-chip="legal">Playable</);
    expect(zone("chain")).toContain('aria-label="Chain link 1. Teklo Plasma Pistol. Chain link 1"');
    // The hand, hero and weapons keep the full card.
    for (const name of ["hand", "hero", "weaponLeft"]) {
      expect(zone(name)).toContain("<figcaption");
      expect(zone(name)).not.toContain("data-compact");
    }
  });

  it("mounts a revealed top card on the deck pile instead of a separate slot", () => {
    const html = renderToStaticMarkup(createElement(Deck, { run: dashIoRun }));
    expect(html).toMatch(/data-revealed-top="true"><figure[^>]*data-card-id="mini-forcefield-red"/);
    expect(html).toContain("Pitch 1 (Red)");
  });
});

describe("Pitch Perfect combat chain", () => {
  const chainZone = (html: string) => html.slice(html.indexOf('data-zone="chain"'), html.indexOf('data-zone="head"'));

  it("shows a weapon's chain link as the weapon the server names, never as a face-down back", () => {
    // iii-io-56 after attacking with Teklo Plasma Pistol: the link names the weapon; its instance is not in state.cards.
    const run = { ...dashIoRun, state: { ...dashIoRun.state, chain: [], chainLinks: [{ uid: "w1", card: "teklo-plasma-pistol", source: "weapon", controller: "player", talents: [] }] } };
    const chain = chainZone(renderToStaticMarkup(createElement(Board, { run })));
    expect(chain).toContain('data-card-id="teklo-plasma-pistol"');
    expect(chain).toContain("Chain link 1");
    expect(chain).not.toContain("data-face-down");
  });

  it("still resolves plain chain uids for schemas without chain links", () => {
    const run = { ...dashIoRun, state: { ...dashIoRun.state, chain: ["c1"], chainLinks: [] } };
    const chain = chainZone(renderToStaticMarkup(createElement(Board, { run })));
    expect(chain).toContain('data-card-id="zero-to-sixty-red"');
    expect(chain).not.toContain("data-face-down");
  });
});

describe("Pitch Perfect card preview", () => {
  const target = (key: string): PreviewTarget => ({ key, card: dashIoRun.catalog["zipper-hit-blue"]!, anchor: { left: 500, top: 600, right: 588, bottom: 750 } });
  const run = (events: PreviewEvent[], state: PreviewState = { target: null, sources: [] }) => events.reduce(previewReducer, state);

  it("stays open while the pointer moves from the card onto the preview, and closes when it leaves both", () => {
    const onPreview = run([{ type: "enter", source: "card", target: target("a") }, { type: "enter", source: "preview" }, { type: "leave", source: "card", key: "a" }]);
    expect(onPreview.target?.key).toBe("a");
    expect(previewReducer(onPreview, { type: "leave", source: "preview", key: "a" }).target).toBeNull();
  });

  it("does not close on blur while the pointer is still on the card or the preview", () => {
    expect(run([{ type: "enter", source: "focus", target: target("a") }, { type: "enter", source: "card", target: target("a") }, { type: "leave", source: "focus", key: "a" }]).target?.key).toBe("a");
    expect(run([{ type: "enter", source: "focus", target: target("a") }, { type: "enter", source: "preview" }, { type: "leave", source: "focus", key: "a" }]).target?.key).toBe("a");
    expect(run([{ type: "enter", source: "focus", target: target("a") }, { type: "leave", source: "focus", key: "a" }]).target).toBeNull();
    // A late leave from another card does not close this one.
    expect(run([{ type: "enter", source: "card", target: target("b") }, { type: "leave", source: "card", key: "a" }]).target?.key).toBe("b");
  });

  it("closes on Escape whatever holds it open, without needing focus", () => {
    let dismissed = 0;
    let used = 0;
    const onKey = dismissOnEscape(() => dismissed++);
    onKey({ key: "Enter", preventDefault: () => used++ });
    onKey({ key: "Escape", preventDefault: () => used++ });
    expect(dismissed).toBe(1);
    // The press is marked as used, so it does not also cancel a selected action.
    expect(used).toBe(1);
    const open = run([{ type: "enter", source: "card", target: target("a") }, { type: "enter", source: "preview" }, { type: "enter", source: "focus", target: target("a") }]);
    expect(previewReducer(open, { type: "dismiss" }).target).toBeNull();
  });

  describe("timing", () => {
    afterEach(() => { vi.useRealTimers(); });
    /** The provider's wiring without React: the reducer's state, synced back to the controller after each event. */
    const board = () => {
      let state: PreviewState = { target: null, sources: [] };
      const controller = createPreviewController((event) => { state = previewReducer(state, event); controller.sync(state.target?.key ?? null); });
      return { controller, open: () => state.target?.key ?? null };
    };

    it("does not reopen after Escape when a switch to another card was pending", () => {
      vi.useFakeTimers();
      const { controller, open } = board();
      controller.enter("card", target("a"));
      controller.leave("card", "a");
      controller.enter("card", target("b")); // hover intent: the switch to B waits PREVIEW_GRACE_MS
      dismissOnEscape(controller.dismiss)({ key: "Escape", preventDefault: () => {} });
      expect(open()).toBeNull();
      vi.advanceTimersByTime(PREVIEW_GRACE_MS + 50);
      expect(open()).toBeNull();
      vi.advanceTimersByTime(PREVIEW_GRACE_MS * 5);
      expect(open()).toBeNull();
    });

    it("switches to a card the pointer rests on, but not to one it crosses on the way to the preview", () => {
      vi.useFakeTimers();
      const rested = board();
      rested.controller.enter("card", target("a"));
      rested.controller.leave("card", "a");
      rested.controller.enter("card", target("b"));
      expect(rested.open()).toBe("a");
      vi.advanceTimersByTime(PREVIEW_GRACE_MS + 1);
      expect(rested.open()).toBe("b");

      const crossed = board();
      crossed.controller.enter("card", target("a"));
      crossed.controller.leave("card", "a");
      crossed.controller.enter("card", target("b"));
      crossed.controller.enterPreview();
      vi.advanceTimersByTime(PREVIEW_GRACE_MS * 3);
      expect(crossed.open()).toBe("a");
      crossed.controller.leave("preview", "a");
      vi.advanceTimersByTime(PREVIEW_GRACE_MS + 1);
      expect(crossed.open()).toBeNull();
    });
  });

  it("sits beside the card, inside the viewport, never over it", () => {
    for (const [width, height] of [[1280, 900], [1920, 1080]] as const) {
      for (const anchor of [{ left: 60, top: 300, right: 150, bottom: 430 }, { left: 780, top: 640, right: 868, bottom: 790 }, { left: 1100, top: 120, right: 1190, bottom: 250 }]) {
        const place = placePreview(anchor, { width, height }, 380);
        expect(place.left).toBeGreaterThanOrEqual(0);
        expect(place.left + place.width).toBeLessThanOrEqual(width);
        expect(place.top).toBeGreaterThanOrEqual(0);
        expect(place.top + 380).toBeLessThanOrEqual(height);
        expect(place.left + place.width <= anchor.left || place.left >= anchor.right).toBe(true);
        expect(Math.min(Math.abs(place.left - anchor.right), Math.abs(anchor.left - (place.left + place.width)))).toBe(8);
      }
    }
  });
});

describe("Pitch Perfect result", () => {
  it("uses the server's completed and perfect flags without recomputing them", () => {
    expect(outcome(result({ perfect: true, score: 9, maximum: 9 })).badge).toBe("Pitch Perfect");
    expect(outcome(result({ perfect: false, score: 9, maximum: 9 })).badge).toBe("Turn complete");
    expect(outcome(result({ completed: false, perfect: false })).badge).toBe("Objective not met");
  });

  it("never calls a threshold result optimal, and keeps damage and value apart", () => {
    const threshold = renderToStaticMarkup(createElement(ResultPanel, { result: result({ objective: { type: "MINIMUM_DAMAGE", threshold: 10 }, damage: 12, score: 12 }) }));
    expect(threshold).toContain("You reached the threshold of 10 damage. This objective asks only to reach it.");
    expect(threshold).not.toContain("Certified maximum");
    const value = renderToStaticMarkup(createElement(ResultPanel, { result: result({
      objective: { type: "MAXIMUM_VALUE", threshold: null }, score: 11, damage: 7, maximum: 11, perfect: true,
      breakdown: { physical: 7, arcane: 0, damage: 7, damageValue: 7, tokenValue: 4, total: 11, tokens: [{ type: "golden-cog", count: 2, weight: 2, value: 4 }] },
    }) }));
    expect(value).toContain("Value from damage");
    expect(value).toContain("Value from tokens");
    expect(value).toContain("Golden Cog ×2 at 2 each");
  });
});
