import { createHash } from "node:crypto";
import { createRequire } from "node:module";

import type { Card } from "@flesh-and-blood/types";

import { normalizeGuessText } from "@/lib/game/guess-normalize";
import { getCardsBySets, type CatalogCard } from "@/server/services/card-catalog-service";

import type { AttributeValue, CardVariant } from "./constraint-model";

export const CATALOG_ADAPTER_VERSION = 1;

const require = createRequire(import.meta.url);
const cardPackage = require("@flesh-and-blood/cards/package.json") as { version: string };

function rawValueLabel(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return text.length > 0 ? text : null;
}

/** Keep special FAB symbols distinct from missing values and numeric zero. */
export function toAttributeValue(value: unknown): AttributeValue {
  if (value === null || value === undefined) return { kind: "missing" };
  if (typeof value === "number") {
    return Number.isSafeInteger(value)
      ? { kind: "number", value }
      : { kind: "special", label: String(value) };
  }

  if (typeof value === "string") {
    const label = value.trim();
    if (!label) return { kind: "missing" };
    if (/^[+-]?\d+$/.test(label)) {
      const parsed = Number(label);
      if (Number.isSafeInteger(parsed)) return { kind: "number", value: parsed };
    }
    return { kind: "special", label };
  }

  return { kind: "special", label: String(value) };
}

function stringValues(values: readonly unknown[] | null | undefined): string[] {
  if (!values) return [];
  return values.flatMap((value) => {
    if (typeof value !== "string") return [];
    const text = value.trim();
    return text ? [text] : [];
  });
}

export function mapCatalogCard(row: CatalogCard): CardVariant {
  const card = row.fabCard as Card;
  const canonicalName = row.name.trim();
  const rawPitch = card.pitch as unknown;

  return {
    // CatalogCard.id is a stable specific-printing identity, not a logical-name identity.
    id: row.id,
    canonicalName,
    nameKey: normalizeGuessText(canonicalName),
    pitch: toAttributeValue(rawPitch),
    pitchLabel: rawValueLabel(rawPitch),
    classes: stringValues(card.classes),
    talents: stringValues(card.talents),
    types: stringValues(card.types),
    subtypes: stringValues(card.subtypes),
    cost: toAttributeValue(card.cost as unknown),
    // The published FAB catalog calls attack power `power`.
    attack: toAttributeValue(card.power as unknown),
    defense: toAttributeValue(card.defense as unknown),
  };
}

/** Return eligible catalog printings, retaining variants with incomplete numeric data. */
export function getThreeOfAKindCatalog(selectedSets?: readonly string[]): CardVariant[] {
  return getCardsBySets(selectedSets).map(mapCatalogCard);
}

type HashRow = {
  variant: CardVariant;
  cardIdentifier: string;
  printingIdentifier: string;
  imageUrl: string;
};

function hashRow(row: CatalogCard): HashRow {
  return {
    variant: mapCatalogCard(row),
    cardIdentifier: row.cardIdentifier,
    printingIdentifier: row.printingIdentifier,
    imageUrl: row.imageUrl,
  };
}

/** Hash only fields that affect identity, artwork selection, or enabled condition semantics. */
export function getThreeOfAKindCatalogHash(rows: readonly CatalogCard[] = getCardsBySets()): string {
  const content = rows.map(hashRow).sort((a, b) => a.variant.id.localeCompare(b.variant.id));
  return createHash("sha256")
    .update(JSON.stringify({
      adapterVersion: CATALOG_ADAPTER_VERSION,
      cardDataPackageVersion: cardPackage.version,
      content,
    }))
    .digest("hex");
}
