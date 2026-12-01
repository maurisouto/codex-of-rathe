import { describe, expect, it } from "vitest";
import type { SnapshotCard } from "./api-catalog";
import { searchRunCatalog } from "./api-view";

const TCG = "https://product-images.tcgplayer.com/fit-in/870x870/1.jpg";
const FAB = "https://storage.googleapis.com/fabmaster/media/images/SFA025.width-450.png";

function card(id: string, cardIdentifier: string, imageUrl: string, pitch: number): SnapshotCard {
  return {
    id, cardIdentifier, imageUrl, printingIdentifier: id, set: "X", canonicalName: "Snatch", nameKey: "snatch",
    pitch: { kind: "number", value: pitch }, pitchLabel: String(pitch), classes: [], talents: [], types: [], subtypes: [],
    cost: { kind: "missing" }, attack: { kind: "missing" }, defense: { kind: "missing" },
  } as unknown as SnapshotCard;
}

describe("searchRunCatalog artwork", () => {
  // Printing ids sort fabmaster-only art first, as SFA025 does for Snatch (red).
  const cards = {
    "a-fab": card("a-fab", "snatch-red", FAB, 1),
    "b-tcg": card("b-tcg", "snatch-red", TCG, 1),
    "c-fab": card("c-fab", "snatch-yellow", FAB, 2),
  };
  const state = { cells: [null], snapshot: { domains: [[]] } } as never;

  it("picks a printing with TCGPlayer art when the first printing only has the fallback URL", () => {
    const [group] = searchRunCatalog(state, cards, 0, "snatch").results;
    expect(group.variants.map((variant) => variant.id)).toEqual(["b-tcg", "c-fab"]);
    expect(group.imageUrl).toBe(TCG);
  });

  it("keeps the fallback printing when no printing has TCGPlayer art", () => {
    const [group] = searchRunCatalog(state, { "c-fab": cards["c-fab"] }, 0, "snatch").results;
    expect(group.variants.map((variant) => variant.id)).toEqual(["c-fab"]);
  });

  it("keeps the placed printing as the current variant", () => {
    const placed = { cells: ["a-fab"], snapshot: { domains: [[]] } } as never;
    const { current } = searchRunCatalog(placed, cards, 0, "");
    expect(current?.currentVariantId).toBe("a-fab");
  });
});
