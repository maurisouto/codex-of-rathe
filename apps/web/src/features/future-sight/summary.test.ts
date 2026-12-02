import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { futureSightFixtures } from "@gac/shared/future-sight/fixtures";
import { Summary } from "./summary";

const result = futureSightFixtures.complete.result;
const render = (value = result) => renderToStaticMarkup(createElement(Summary, { result: value }));

describe("Future Sight summary", () => {
  it("reveals the card, the integer score and the base steps with missing-art fallback", () => {
    const html = render();
    expect(html).toContain("Read the Runes");
    expect(html).toContain("Red");
    expect(html).toContain("Artwork unavailable");
    expect(html).toMatch(/<span>Score<\/span><strong>5<\/strong>/);
    expect(html).toMatch(/<span>Exact score<\/span><strong>5.5<\/strong>/);
    expect(html).toMatch(/<span>Base steps<\/span><strong>10<\/strong>/);
  });
  it("lists every question with your answer, the true answer and its deduction", () => {
    const html = render();
    expect(html).toContain("Is it a Runeblade card?");
    expect(html).toContain("Incorrect · −3");
    expect(html).toContain("Correct · −0.5");
    expect(html).toContain("Unknown · −1");
    expect(html).toContain("Not scored · printings differ");
    expect(html.match(/<tr>/g)?.length).toBe(1 + 4 + 1 + 4);
  });
  it("lists missed guesses separately with the card tried", () => {
    expect(render()).toMatch(/Step 3<\/span><strong>Read the Runes \(Yellow\)<\/strong>/);
    expect(render({ ...result, failedGuesses: [] })).toContain("did not miss a guess");
  });
  it("invites guests to sign in and confirms recorded results", () => {
    expect(render()).toContain("Guest result. Sign in");
    expect(render({ ...result, recorded: true })).toContain("Your result has been recorded.");
  });
});
