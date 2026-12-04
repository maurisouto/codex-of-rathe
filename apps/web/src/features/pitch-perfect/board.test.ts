import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Board, Decision, Deck } from "./board";
import { dashIoRun, result } from "./fixtures.test-data";
import { ResultPanel, outcome } from "./result";

const decode = (value: string) => value.replace(/&quot;/g, "\"").replace(/&amp;/g, "&");

describe("Pitch Perfect board", () => {
  it("shows face-down deck positions without any identity, and revealed ones with their card", () => {
    const html = renderToStaticMarkup(createElement(Deck, { run: dashIoRun }));
    expect(html).toContain('aria-label="Position 1: Mini Forcefield (Red), revealed"');
    expect(html).toContain('aria-label="Position 2: face down"');
    expect(html.match(/data-face-down="true"/g)).toHaveLength(1);
    expect(html).toContain("1 revealed, 1 face down.");
  });

  it("sends each legal action exactly as the server listed it, labelled by kind", () => {
    const html = renderToStaticMarkup(createElement(Decision, { run: dashIoRun, disabled: false, onAct: () => {} }));
    const sent = [...html.matchAll(/data-action="([^"]+)"/g)].map((match) => JSON.parse(decode(match[1]!)));
    // Groups with several variants stay closed until opened, so only single-variant decisions render buttons.
    expect(sent).toEqual([dashIoRun.legalActions[7], dashIoRun.legalActions[3], dashIoRun.legalActions[4], dashIoRun.legalActions[0]]);
    expect(html).toContain("Play a card");
    expect(html).toContain("Use a weapon");
    expect(html).toContain("End the turn");
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toMatch(/>Play<\/button>/);
  });

  it("renders the hero and weapons from the redacted view", () => {
    const html = renderToStaticMarkup(createElement(Board, { run: dashIoRun }));
    expect(html).toContain("Dash I/O");
    expect(html).toContain("Teklo Plasma Pistol");
    expect(html).toContain("Steam counters: 1");
    expect(html).toContain("2 resources");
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
