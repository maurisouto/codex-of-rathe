import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FutureSightRun } from "@gac/shared/future-sight";
import { futureSightFixtures } from "@gac/shared/future-sight/fixtures";

const state = vi.hoisted(() => ({ run: null as unknown, calls: 0 }));
vi.mock("react", async (importOriginal) => {
  const react = await importOriginal<typeof import("react")>();
  return { ...react, useState: (initial: unknown) => react.useState(state.calls++ === 0 ? state.run : initial) };
});
vi.mock("@/components/auth/auth-context", () => ({ useAuth: () => ({ user: null, isLoading: false }) }));
vi.mock("./fonts", () => ({ cormorant: { variable: "font-cormorant" } }));
vi.mock("./api", () => ({ api: {} }));
import { FutureSightPlay, viewOf } from "./play";

beforeEach(() => { state.calls = 0; state.run = null; });
const render = (run: FutureSightRun | null) => { state.run = run; state.calls = 0; return renderToStaticMarkup(createElement(FutureSightPlay)); };

describe("Future Sight play screen", () => {
  it("derives the screen from the run state", () => {
    expect([null, futureSightFixtures.question, futureSightFixtures.guess, futureSightFixtures.selection, futureSightFixtures.complete, futureSightFixtures.abandoned].map(viewOf))
      .toEqual(["intro", "question", "guess", "choose_card", "complete", "abandoned"]);
  });
  it("explains card identity before the first reading", () => {
    const html = render(null);
    expect(html).toContain("Before the reading");
    expect(html).toContain("A card is its name and its pitch.");
    expect(html).toContain("Marvel is a printing rarity");
    expect(html).toContain("Start reading");
    expect(html).toContain("Guests can play, but their readings do not enter the leaderboard.");
    expect(html).not.toContain("data-answer=");
  });
  it("walks through the true reading of Future Sight (Red) without interactive controls", () => {
    const html = render(null);
    const example = html.slice(html.indexOf('id="future-sight-example"'), html.indexOf("Scoring: the worth of a hidden card"));
    expect([...example.matchAll(/Question (\d+)</g)].map(m => m[1])).toEqual(["1", "9", "11"]);
    expect(example).toContain("Is it a Common card?");
    expect(example).toContain("Does it pitch for 3 (blue)?");
    expect(example).toContain("Does its text create a token?");
    expect([...example.matchAll(/data-chosen="true">([^<]+)/g)].map(m => m[1])).toEqual(["Yes · your answer", "No · your answer", "Yes · your answer", "Yes, that&#x27;s my card · your answer"]);
    expect(example).toContain("<summary>Let Future Sight speak</summary>");
    expect(example).toContain("Future Sight guesses · Step 12 of 30");
    expect(example).toContain('alt="Artwork: Future Sight (Red)"');
    expect(example).not.toMatch(/<button|<input/);
  });
  it("offers the five answers in order for a question", () => {
    const html = render(futureSightFixtures.question);
    expect(html).toContain("Is it a Runeblade card?");
    const answers = [...html.matchAll(/data-answer="([a-z_]+)"[^>]*>([^<]+)</g)].map(m => [m[1], m[2]]);
    expect(answers).toEqual([["yes", "Yes"], ["probably_yes", "Probably yes"], ["dont_know", "I don&#x27;t know"], ["probably_no", "Probably no"], ["no", "No"]]);
    expect(html).toContain("Step 1 of 30");
  });
  it("shows the guessed card with art and the other-versions notice", () => {
    const html = render(futureSightFixtures.guess);
    expect(html).toContain("Is your card Read the Runes?");
    expect(html).toContain("Artwork unavailable");
    expect(html).toContain("There may be other versions and artworks; all count as the same card.");
  });
  it("asks for the card by search at the step limit", () => {
    const html = render(futureSightFixtures.selection);
    expect(html).toContain("Which card were you thinking of?");
    expect(html).toContain('<label for="future-sight-search">Card name</label>');
  });
});
