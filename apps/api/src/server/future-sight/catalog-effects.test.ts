import { describe, expect, it } from "vitest";
import { buildFutureSightCatalog } from "./catalog";
import { FUTURE_SIGHT_CURATED_EFFECTS } from "./catalog-effects";

const catalog = buildFutureSightCatalog();
const byId = new Map(catalog.map((card) => [card.cardId, card]));

/**
 * Hand-checked against the printed text: positives contain the phrase, negatives are near misses
 * that must stay No. `count` pins the matches for @flesh-and-blood/cards 3.6.239; review the new
 * matches by hand before updating it.
 */
const curated: Record<string, { yes: string[]; no: string[]; count: number }> = {
  "when-this-hits": { yes: ["lightning-form-red", "annihilate-the-armed-blue"], no: ["aether-crackers", "arakni-tarantula"], count: 468 },
  "when-this-defends": { yes: ["apex-bonebreaker", "infuse-titanium-red"], no: ["attune-with-cosmic-vibrations-blue", "civic-duty"], count: 219 },
  "draw-cards": { yes: ["snatch-red", "not-so-fast-yellow"], no: ["by-the-book-blue", "anka-drag-under-yellow"], count: 279 },
  "gain-life": { yes: ["harvest-season-blue", "arcane-seeds--life-red"], no: ["adrenaline-rush-blue", "snatch-red"], count: 113 },
  "arcane-damage": { yes: ["zap-red", "aether-arc-blue"], no: ["achilles-accelerator", "adaptive-dissolver"], count: 305 },
  "deal-damage": { yes: ["bite-yellow", "money-or-your-life-red"], no: ["absorb-in-aether-blue", "zap-red"], count: 73 },
  "prevent-damage": { yes: ["battlefront-bastion-red", "runebleed-robe"], no: ["batter-to-a-pulp-red", "snatch-red"], count: 76 },
  "create-token": { yes: ["aftershock-blue", "lightning-form-red"], no: ["amnesia-red", "arakni-orb-weaver"], count: 733 },
  banish: { yes: ["ancestral-harmony-blue", "engulfing-shadows-yellow"], no: ["snatch-red", "zap-red"], count: 532 },
  discard: { yes: ["agile-windup-blue", "madcap-muscle-red"], no: ["alluring-inducement-yellow", "snatch-red"], count: 285 },
  destroy: { yes: ["imperial-edict-red", "aether-bindings-of-the-third-age"], no: ["attention-grabbers", "back-alley-breakline-blue"], count: 815 },
  "search-deck": { yes: ["moon-wish-red", "amulet-of-havencall-blue"], no: ["already-dead-red", "arakni"], count: 66 },
  reveal: { yes: ["battering-bolt-red", "pack-call-blue"], no: ["arakni", "arakni-huntsman"], count: 185 },
  graveyard: { yes: ["jack-be-nimble-red", "engulfing-shadows-yellow"], no: ["amethyst-amulet-blue", "angry-bones-blue"], count: 241 },
  arsenal: { yes: ["put-on-ice-red", "marlynn"], no: ["aqua-seeing-shell", "arakni-trap-door"], count: 264 },
  soul: { yes: ["banneret-of-courage-yellow", "illuminate-yellow"], no: ["amulet-of-lightning-blue", "arc-bending-red"], count: 159 },
  counters: { yes: ["alluvion-constellas", "high-current-currency-blue"], no: ["icy-encounter-blue", "snatch-red"], count: 307 },
  dagger: { yes: ["bite-blue", "plunge-blue"], no: ["arakni-black-widow", "arakni-funnel-web"], count: 128 },
  "power-bonus": { yes: ["act-of-glory-yellow", "flex-red"], no: ["a-drop-in-the-ocean-blue", "amplifying-arrow-yellow"], count: 1232 },
  "defense-bonus": { yes: ["rally-the-coast-guard-blue", "infuse-titanium-red"], no: ["arcanite-fortress", "art-of-the-dragon-scale-red"], count: 189 },
  "cost-reduction": { yes: ["amplify-the-arknight-yellow", "heart-of-vengeance"], no: ["adrenaline-rush-blue", "snatch-red"], count: 113 },
  "cant-be-defended": { yes: ["crane-dance-blue", "lay-waste-red"], no: ["agile-engagement-blue", "agile-engagement-red"], count: 17 },
};

describe("Future Sight curated effects", () => {
  it("has hand-checked examples for every registered effect", () => {
    expect(FUTURE_SIGHT_CURATED_EFFECTS.map((effect) => effect.id).sort()).toEqual(Object.keys(curated).sort());
  });

  describe.each(FUTURE_SIGHT_CURATED_EFFECTS.map((effect) => [effect.id, effect] as const))("%s", (id, effect) => {
    const examples = curated[id]!;

    it("matches its positive examples", () => {
      for (const cardId of examples.yes) expect(effect.matches(byId.get(cardId)!.functionalText), cardId).toBe(true);
    });

    it("rejects its near-miss examples", () => {
      for (const cardId of examples.no) expect(effect.matches(byId.get(cardId)!.functionalText), cardId).toBe(false);
    });

    it("keeps its reviewed match count", () => {
      expect(catalog.filter((card) => effect.matches(card.functionalText))).toHaveLength(examples.count);
    });
  });
});
