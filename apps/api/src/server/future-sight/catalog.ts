import { cards as fabCards } from "@flesh-and-blood/cards";
import type { Card, Printing } from "@flesh-and-blood/types";
import type { FutureSightCard } from "@gac/shared/future-sight";
import { isTcgplayerArtUrl, resolveCatalogCardArtUrl } from "@/lib/card-art-url";

/**
 * One logical Future Sight identity (name + pitch). The package already stores one `Card` per
 * identity, so every package entry becomes exactly one catalog entry: nothing is excluded.
 */
export type FutureSightCatalogEntry = FutureSightCard & {
  classes: string[];
  talents: string[];
  types: string[];
  subtypes: string[];
  /** Printed type line, e.g. "Generic Action - Attack"; the fields above are package-derived. */
  typeText: string;
  /** Printed numbers only; X/* special values and absent attributes are both null. */
  cost: number | null;
  attack: number | null;
  defense: number | null;
  /** Distinct printing rarities, including Promo, Marvel and Token printings. */
  printingRarities: string[];
  keywords: string[];
  functionalText: string;
  isCardBack: boolean;
};

function printedNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) ? value : null;
}

function strings(values: readonly unknown[] | null | undefined): string[] {
  return [...new Set((values ?? []).filter((value): value is string => typeof value === "string" && value.trim() !== ""))].sort();
}

/** Prefer TCGplayer art (it resolves reliably), otherwise the first printing with an image key. */
function resolveImageUrl(card: Card): string | null {
  let fallback: string | null = null;
  for (const printing of card.printings ?? []) {
    const key = (printing.image ?? card.defaultImage ?? "").trim();
    if (!key) continue;
    const url = resolveCatalogCardArtUrl(key, printing as Printing);
    if (isTcgplayerArtUrl(url)) return url;
    fallback ??= url;
  }
  return fallback;
}

function toPitch(value: unknown): FutureSightCatalogEntry["pitch"] {
  return value === 1 || value === 2 || value === 3 ? value : null;
}

export function buildFutureSightCatalog(source: readonly Card[] = fabCards): FutureSightCatalogEntry[] {
  return source.map((card) => ({
    // cardIdentifier is the package's slug for one name + pitch identity (e.g. `snatch-red`).
    cardId: card.cardIdentifier,
    name: card.name.trim(),
    pitch: toPitch(card.pitch),
    imageUrl: resolveImageUrl(card),
    classes: strings(card.classes),
    talents: strings(card.talents),
    types: strings(card.types),
    subtypes: strings(card.subtypes),
    typeText: card.typeText ?? "",
    cost: printedNumber(card.cost),
    // The published FAB catalog calls attack power `power`.
    attack: printedNumber(card.power),
    defense: printedNumber(card.defense),
    printingRarities: strings((card.printings ?? []).map((printing) => printing.rarity)),
    keywords: strings(card.keywords),
    functionalText: card.functionalText ?? "",
    isCardBack: Boolean(card.isCardBack),
  })).sort((a, b) => a.cardId.localeCompare(b.cardId));
}

let cached: FutureSightCatalogEntry[] | null = null;

export function getFutureSightCatalog(): FutureSightCatalogEntry[] {
  cached ??= buildFutureSightCatalog();
  return cached;
}
