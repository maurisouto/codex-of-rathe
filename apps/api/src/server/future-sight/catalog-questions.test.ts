import { cards } from "@flesh-and-blood/cards";
import type { Card } from "@flesh-and-blood/types";
import { describe, expect, it } from "vitest";
import { buildFutureSightCatalog } from "./catalog";
import { buildFutureSightQuestions, type FutureSightQuestionTruth } from "./catalog-questions";

const catalog = buildFutureSightCatalog();
const questions = buildFutureSightQuestions(catalog);
const rawById = new Map(cards.map((card) => [card.cardIdentifier, card]));

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const yesNo = (value: boolean): FutureSightQuestionTruth => (value ? "yes" : "no");
const listHas = (values: readonly unknown[] | undefined, wanted: string) =>
  (values ?? []).some((value) => typeof value === "string" && slug(value) === wanted);
const printed = (value: unknown) => (typeof value === "number" ? value : null);

const CLASS_SLUGS = new Set(cards.flatMap((card) => card.classes).filter((value) => value !== "NotClassed").map(slug));

/** Slugs of every word and adjacent word pair, e.g. "Defense Reaction" → "defense-reaction". */
function phrases(words: string[]) {
  return new Set(words.flatMap((word, index) => [slug(word), ...(index > 0 ? [slug(`${words[index - 1]} ${word}`)] : [])]));
}

/** The printed type line ("Generic Action - Attack"), tokenized independently of the registry. */
function printedTypeLine(raw: Card) {
  const words = raw.typeText.split(/[\s,()/]+/).filter(Boolean);
  const dash = words.indexOf("-");
  const main = dash < 0 ? words : words.slice(0, dash);
  const sub = dash < 0 ? [] : words.slice(dash + 1);
  return { all: phrases([...main, ...sub]), main: phrases(main), sub: phrases(sub) };
}

/**
 * Type-line questions are judged against the printed type line. A package field that disagrees
 * with the print (derived tags, data typos) must leave the fact unscored, never penalize it.
 */
function typeLineTruth(inField: boolean, printed: boolean): FutureSightQuestionTruth {
  return inField === printed ? yesNo(printed) : null;
}

/** Independent oracle: answers each strict question ID from the raw package card and its print. */
function expectedTruth(raw: Card, line: ReturnType<typeof printedTypeLine>, questionId: string): FutureSightQuestionTruth {
  const [kind, first, second] = questionId.split(":") as [string, string, string | undefined];
  switch (kind) {
    case "class": return typeLineTruth(listHas(raw.classes, first), first === "notclassed"
      ? ![...line.all].some((phrase) => CLASS_SLUGS.has(phrase))
      : line.all.has(first));
    case "talent": return typeLineTruth(listHas(raw.talents, first), line.all.has(first));
    case "type": return typeLineTruth(listHas(raw.types, first), line.main.has(first));
    case "subtype": return typeLineTruth(listHas(raw.subtypes, first), line.sub.has(first));
    case "keyword": return yesNo(listHas(raw.keywords, first));
    case "pitch": return yesNo(raw.pitch === Number(second));
    case "cost":
    case "attack":
    case "defense": {
      const value = printed(kind === "cost" ? raw.cost : kind === "attack" ? raw.power : raw.defense);
      if (value === null) return "no";
      return yesNo(first === "eq" ? value === Number(second) : value >= Number(second));
    }
    case "rarity": {
      const rarities = new Set(raw.printings.map((printing) => String(printing.rarity))
        .filter((rarity) => !["Promo", "Marvel", "Token"].includes(rarity)));
      if (![...rarities].some((rarity) => slug(rarity) === first)) return "no";
      return rarities.size === 1 ? "yes" : null;
    }
    default: throw new Error(`No oracle for ${questionId}`);
  }
}

describe("Future Sight strict questions", () => {
  it("have unique IDs and cover only contract categories", () => {
    expect(new Set(questions.map((question) => question.questionId)).size).toBe(questions.length);
    const allowed = new Set(["class", "talent", "type", "pitch", "cost", "attack", "defense", "rarity", "keyword", "curated_effect"]);
    expect(questions.every((question) => allowed.has(question.category))).toBe(true);
  });

  it("match the printed type line and raw package data for every card and every strict question", () => {
    const mismatches: string[] = [];
    for (const card of catalog) {
      const raw = rawById.get(card.cardId)!;
      const line = printedTypeLine(raw);
      for (const question of questions) {
        if (question.category === "curated_effect") continue;
        const expected = expectedTruth(raw, line, question.questionId);
        const actual = question.truth(card);
        if (actual !== expected) mismatches.push(`${card.cardId} ${question.questionId}: ${actual} != ${expected}`);
      }
    }
    expect(mismatches).toEqual([]);
  });

  it("never ask a type-line fact that no card prints, such as the package's Non-Attack marker", () => {
    expect(questions.some((question) => question.questionId === "subtype:non-attack")).toBe(false);
    const readTheRunes = catalog.find((card) => card.cardId === "read-the-runes-red")!;
    expect(readTheRunes).toMatchObject({ typeText: "Runeblade Action", subtypes: ["Non-Attack"] });
    const typeLine = questions.filter((question) => ["class", "talent", "type"].includes(question.category));
    expect(typeLine.filter((question) => question.truth(readTheRunes) === "yes").map((question) => question.questionId).sort())
      .toEqual(["class:runeblade", "type:action"]);
  });

  it("leave unscored only the reviewed field/print disagreements", () => {
    // Pinned for @flesh-and-blood/cards 3.6.239: Elemental heroes' derived Earth/Ice/Lightning
    // talents, tokens tagged Generic, the Spider lairs' printed Action, and type-line typos
    // ("Gaurdian", "Warror", "Warior", "Nina"). Review new entries by hand before updating.
    const unscored: Record<string, number> = {};
    for (const card of catalog) {
      for (const question of questions) {
        if (["class", "talent", "type"].includes(question.category) && question.truth(card) === null) {
          unscored[question.questionId] = (unscored[question.questionId] ?? 0) + 1;
        }
      }
    }
    expect(unscored).toMatchInlineSnapshot(`
      {
        "class:generic": 4,
        "class:guardian": 1,
        "class:ninja": 1,
        "class:notclassed": 8,
        "class:warrior": 2,
        "talent:earth": 11,
        "talent:ice": 8,
        "talent:lightning": 9,
        "type:action": 2,
      }
    `);
  });

  it("split the catalog: every question has at least one yes and one no", () => {
    for (const question of questions) {
      const truths = new Set(catalog.map((card) => question.truth(card)));
      expect(truths.has("yes") && truths.has("no"), question.questionId).toBe(true);
    }
  });

  it("answer No for absent and X/* numeric values instead of treating them as zero", () => {
    const germinate = catalog.find((card) => card.name === "Germinate")!; // printed cost XX
    const sword = catalog.find((card) => card.name === "Dawnblade")!; // weapon without defense
    for (const question of questions.filter((q) => q.category === "cost")) expect(question.truth(germinate)).toBe("no");
    for (const question of questions.filter((q) => q.category === "defense")) expect(question.truth(sword)).toBe("no");
    for (const question of questions.filter((q) => q.category === "pitch")) expect(question.truth(sword)).toBe("no");
  });

  it("leave rarity unscored only when the card's printings disagree", () => {
    const rarity = (id: string) => questions.find((question) => question.questionId === id)!;
    const snatch = catalog.find((card) => card.cardId === "snatch-red")!; // Rare, plus Promo printings
    expect(rarity("rarity:rare").truth(snatch)).toBe("yes");
    expect(rarity("rarity:common").truth(snatch)).toBe("no");
    const mixed = catalog.find((card) => card.printingRarities.includes("Common") && card.printingRarities.includes("Rare") && !card.printingRarities.includes("Majestic"))!;
    expect(rarity("rarity:common").truth(mixed)).toBeNull();
    expect(rarity("rarity:rare").truth(mixed)).toBeNull();
    expect(rarity("rarity:majestic").truth(mixed)).toBe("no");
  });
});
