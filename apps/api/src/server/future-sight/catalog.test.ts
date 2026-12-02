import { cards } from "@flesh-and-blood/cards";
import { describe, expect, it } from "vitest";
import { buildFutureSightCatalog } from "./catalog";

const catalog = buildFutureSightCatalog();

describe("Future Sight catalog", () => {
  it("has one entry per package card, with no exclusions", () => {
    // @flesh-and-blood/cards 3.6.239 stores each name + pitch once: 4,560 cards, matching the brief.
    expect(cards).toHaveLength(4560);
    expect(catalog).toHaveLength(cards.length);
    expect(new Set(catalog.map((card) => card.cardId))).toEqual(new Set(cards.map((card) => card.cardIdentifier)));
  });

  it("keys identities by name + pitch without duplicates", () => {
    expect(new Set(catalog.map((card) => card.cardId)).size).toBe(catalog.length);
    expect(new Set(catalog.map((card) => `${card.name}|${card.pitch}`)).size).toBe(catalog.length);
  });

  it("keeps tokens, heroes, equipment, weapons and double-faced backs", () => {
    expect(catalog.filter((card) => card.types.includes("Token"))).toHaveLength(41);
    expect(catalog.filter((card) => card.types.includes("Hero"))).toHaveLength(143);
    expect(catalog.filter((card) => card.isCardBack)).toHaveLength(26);
    expect(catalog.some((card) => card.types.includes("Equipment"))).toBe(true);
    expect(catalog.some((card) => card.types.includes("Weapon"))).toBe(true);
  });

  it("separates pitch variants and keeps pitchless cards as name only", () => {
    const snatch = catalog.filter((card) => card.name === "Snatch").map((card) => card.pitch).sort();
    expect(snatch).toEqual([1, 2, 3]);
    expect(catalog.find((card) => card.name === "Dorinthea Ironsong")?.pitch).toBeNull();
  });

  it("maps fields from the package and keeps special values out of numbers", () => {
    expect(catalog.find((card) => card.cardId === "snatch-red")).toMatchObject({
      name: "Snatch", pitch: 1, classes: ["Generic"], types: ["Action"], subtypes: ["Attack"],
      cost: 0, attack: 4, defense: 2, printingRarities: ["Promo", "Rare"],
      functionalText: "When this hits, draw a card.",
    });
    const germinate = catalog.find((card) => card.name === "Germinate");
    expect(germinate?.cost).toBeNull();
  });

  it("resolves at least one artwork per identity, preferring TCGplayer", () => {
    expect(catalog.filter((card) => card.imageUrl === null)).toEqual([]);
    const withTcgplayer = cards.find((card) => card.printings.some((printing) => printing.tcgplayer?.productId))!;
    expect(catalog.find((card) => card.cardId === withTcgplayer.cardIdentifier)?.imageUrl)
      .toMatch(/^https:\/\/product-images\.tcgplayer\.com\//);
  });
});
