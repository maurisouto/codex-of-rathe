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

/** Independent oracle: answers each strict question ID straight from the raw package card. */
function expectedTruth(raw: Card, questionId: string): FutureSightQuestionTruth {
  const [kind, first, second] = questionId.split(":") as [string, string, string | undefined];
  switch (kind) {
    case "class": return yesNo(listHas(raw.classes, first));
    case "talent": return yesNo(listHas(raw.talents, first));
    case "type": return yesNo(listHas(raw.types, first));
    case "subtype": return yesNo(listHas(raw.subtypes, first));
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

  it("match the raw package data for every card and every strict question", () => {
    const mismatches: string[] = [];
    for (const card of catalog) {
      const raw = rawById.get(card.cardId)!;
      for (const question of questions) {
        if (question.category === "curated_effect") continue;
        const expected = expectedTruth(raw, question.questionId);
        const actual = question.truth(card);
        if (actual !== expected) mismatches.push(`${card.cardId} ${question.questionId}: ${actual} != ${expected}`);
      }
    }
    expect(mismatches).toEqual([]);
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
