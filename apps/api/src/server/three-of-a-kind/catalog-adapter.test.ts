import { afterEach, describe, expect, it } from "vitest";

import { cards as fabCards } from "@flesh-and-blood/cards";
import type { Card } from "@flesh-and-blood/types";

import {
  __applyCatalogForTests,
  __clearCatalogForTests,
  buildCatalogFromFaBCards,
  getCardsBySets,
  initCardCatalog,
  type CatalogCard,
} from "@/server/services/card-catalog-service";

import {
  getThreeOfAKindCatalog,
  getThreeOfAKindCatalogHash,
  mapCatalogCard,
  toAttributeValue,
} from "./catalog-adapter";

function row(overrides: Partial<Card> = {}, id = "variant::0::printing"): CatalogCard {
  const fabCard = {
    name: "  Test Card  ",
    cardIdentifier: "test-card-red",
    pitch: 1,
    classes: ["Runeblade"],
    talents: ["Shadow"],
    types: ["Action"],
    subtypes: ["Attack Action"],
    cost: 0,
    power: 0,
    defense: 2,
    ...overrides,
  } as unknown as Card;
  return {
    id,
    cardIdentifier: fabCard.cardIdentifier,
    printingIdentifier: "printing",
    printingIndex: 0,
    name: fabCard.name,
    imageUrl: "image-key",
    setKey: "SET",
    fabCard,
    printing: {} as CatalogCard["printing"],
  };
}

afterEach(() => {
  initCardCatalog();
});

describe("three-of-a-kind catalog adapter", () => {
  it("distinguishes numeric zero, special symbols, and missing values", () => {
    expect(toAttributeValue(0)).toEqual({ kind: "number", value: 0 });
    expect(toAttributeValue("0")).toEqual({ kind: "number", value: 0 });
    expect(toAttributeValue("X")).toEqual({ kind: "special", label: "X" });
    expect(toAttributeValue("* ")).toEqual({ kind: "special", label: "*" });
    expect(toAttributeValue(undefined)).toEqual({ kind: "missing" });
    expect(toAttributeValue(null)).toEqual({ kind: "missing" });

    const mapped = mapCatalogCard(row({ pitch: undefined, cost: "X" as unknown as number, power: undefined, defense: 0 }));
    expect(mapped.pitch).toEqual({ kind: "missing" });
    expect(mapped.cost).toEqual({ kind: "special", label: "X" });
    expect(mapped.attack).toEqual({ kind: "missing" });
    expect(mapped.defense).toEqual({ kind: "number", value: 0 });
  });

  it("preserves printing identity while pitch variants share canonical name identity", () => {
    const red = mapCatalogCard(row({ pitch: 1 }, "card-red::4::p1"));
    const blue = mapCatalogCard(row({ pitch: 3 }, "card-blue::7::p2"));

    expect(red.id).not.toBe(blue.id);
    expect(red.pitch).toEqual({ kind: "number", value: 1 });
    expect(blue.pitch).toEqual({ kind: "number", value: 3 });
    expect(red.canonicalName).toBe("Test Card");
    expect(red.nameKey).toBe("test card");
    expect(red.nameKey).toBe(blue.nameKey);
    expect(red).not.toHaveProperty("set");
    expect(red).not.toHaveProperty("rarity");
    expect(red).not.toHaveProperty("artist");
  });

  it("hashes relevant catalog content deterministically and changes when an adapter field changes", () => {
    const first = row();
    const second = row({ cost: 1 }, "other::1::print");
    expect(getThreeOfAKindCatalogHash([first, second])).toBe(
      getThreeOfAKindCatalogHash([second, first]),
    );
    expect(getThreeOfAKindCatalogHash([first])).not.toBe(
      getThreeOfAKindCatalogHash([row({ cost: 1 })]),
    );
  });

  it("uses the shared playable-printing filter and retains non-numeric variants", () => {
    __clearCatalogForTests();
    const playable = buildCatalogFromFaBCards(fabCards as unknown as Card[]);
    const expectedIds = playable.allCards.map(({ id }) => id);
    // Install the exact result of the established catalog filter as initCardCatalog does.
    // The adapter itself reads the service and must not build a parallel catalog.
    __applyCatalogForTests(playable);

    const adapted = getThreeOfAKindCatalog();
    expect(adapted.map(({ id }) => id)).toEqual(expectedIds);
    expect(adapted.length).toBeGreaterThan(0);
    expect(adapted.some(({ cost, pitch, attack, defense }) =>
      [cost, pitch, attack, defense].some((value) => value.kind === "missing" || value.kind === "special"),
    )).toBe(true);
    expect(getThreeOfAKindCatalogHash()).toBe(getThreeOfAKindCatalogHash(getCardsBySets()));
  });
});
