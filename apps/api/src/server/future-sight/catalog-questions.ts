import type { FutureSightQuestion, FutureSightTruth } from "@gac/shared/future-sight";
import type { FutureSightCatalogEntry } from "./catalog";
import { FUTURE_SIGHT_CURATED_EFFECTS } from "./catalog-effects";

/** `null` means the card's printings disagree, so the question cannot penalize that card. */
export type FutureSightQuestionTruth = FutureSightTruth | null;

export type FutureSightCatalogQuestion = FutureSightQuestion & {
  truth: (card: FutureSightCatalogEntry) => FutureSightQuestionTruth;
};

/**
 * Promo, Marvel and Token are printing treatments (alternate art, promos, starter/blitz decks),
 * not the rarity a player remembers, so they are never asked and do not count as conflicts.
 */
export const FUTURE_SIGHT_RARITY_VALUES = ["Basic", "Common", "Rare", "Super Rare", "Majestic", "Legendary", "Fabled"] as const;
const PRINTING_TREATMENTS = new Set(["Promo", "Marvel", "Token"]);

export function baseRarities(card: FutureSightCatalogEntry): string[] {
  return card.printingRarities.filter((rarity) => !PRINTING_TREATMENTS.has(rarity));
}

const yesNo = (value: boolean): FutureSightTruth => (value ? "yes" : "no");

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function article(word: string) {
  return /^[aeiou]/i.test(word) ? "an" : "a";
}

function distinct(catalog: readonly FutureSightCatalogEntry[], pick: (card: FutureSightCatalogEntry) => string[]) {
  return [...new Set(catalog.flatMap(pick))].sort();
}

function numericValues(catalog: readonly FutureSightCatalogEntry[], pick: (card: FutureSightCatalogEntry) => number | null) {
  return [...new Set(catalog.map(pick).filter((value): value is number => value !== null))].sort((a, b) => a - b);
}

function numericQuestions(
  catalog: readonly FutureSightCatalogEntry[],
  category: "cost" | "attack" | "defense",
  label: string,
  pick: (card: FutureSightCatalogEntry) => number | null,
): FutureSightCatalogQuestion[] {
  const values = numericValues(catalog, pick);
  // Absent attributes and X/* values are not printed numbers, so every comparison is No.
  const exact = values.map((value) => ({
    questionId: `${category}:eq:${value}`, category, text: `Is its printed ${label} exactly ${value}?`,
    truth: (card: FutureSightCatalogEntry) => yesNo(pick(card) === value),
  }));
  const atLeast = values.slice(1).map((value) => ({
    questionId: `${category}:gte:${value}`, category, text: `Is its printed ${label} ${value} or more?`,
    truth: (card: FutureSightCatalogEntry) => { const own = pick(card); return yesNo(own !== null && own >= value); },
  }));
  return [...exact, ...atLeast];
}

/**
 * Type-line facts are asked as printed. When the package field and the printed type line disagree
 * (derived tags such as an Elemental hero's Ice talent, or typos in the data), the fact is unscored.
 */
function printedAgrees(inField: boolean, printed: boolean): FutureSightQuestionTruth {
  return inField === printed ? yesNo(inField) : null;
}

const wordPatterns = new Map<string, RegExp>();

/** Whole-word match that keeps hyphenated words intact, so "Hero" does not match "Demi-Hero". */
function printedWord(text: string, value: string) {
  let pattern = wordPatterns.get(value);
  if (!pattern) {
    const escaped = value.toLowerCase().replace(/[.*+?^${}()|[\]\\-]/g, "\\$&");
    pattern = new RegExp(`(?:^|[^a-z-])${escaped}(?:$|[^a-z-])`, "i");
    wordPatterns.set(value, pattern);
  }
  return pattern.test(text);
}

const typeLines = new WeakMap<FutureSightCatalogEntry, { main: string; subtypes: string[] }>();

/** Splits "Class Type - Subtype (1H)" into the main part and its subtype words. */
function typeLine(card: FutureSightCatalogEntry) {
  let line = typeLines.get(card);
  if (!line) {
    const [main = "", subtypes = ""] = card.typeText.toLowerCase().split(/\s+-\s+/, 2);
    line = { main, subtypes: subtypes.split(/[\s(),]+/).filter(Boolean) };
    typeLines.set(card, line);
  }
  return line;
}

/**
 * Builds the strict question registry for a catalog. Values come from the versioned card data;
 * order is deterministic (categories first, then curated effects) and is part of the engine version.
 */
export function buildFutureSightQuestions(catalog: readonly FutureSightCatalogEntry[]): FutureSightCatalogQuestion[] {
  const questions: FutureSightCatalogQuestion[] = [];

  const classes = distinct(catalog, (card) => card.classes).filter((value) => value !== "NotClassed");
  const typeLineQuestions: FutureSightCatalogQuestion[] = [
    ...distinct(catalog, (card) => card.classes).map((value): FutureSightCatalogQuestion => ({
      questionId: `class:${slug(value)}`, category: "class",
      text: value === "NotClassed" ? "Is it a card with no class (not even Generic)?" : `Is it ${article(value)} ${value} card?`,
      truth: (card) => printedAgrees(card.classes.includes(value), value === "NotClassed"
        ? !classes.some((name) => printedWord(card.typeText, name))
        : printedWord(card.typeText, value)),
    })),
    ...distinct(catalog, (card) => card.talents).map((value): FutureSightCatalogQuestion => ({
      questionId: `talent:${slug(value)}`, category: "talent", text: `Is it ${article(value)} ${value} card?`,
      truth: (card) => printedAgrees(card.talents.includes(value), printedWord(card.typeText, value)),
    })),
    ...distinct(catalog, (card) => card.types).map((value): FutureSightCatalogQuestion => ({
      questionId: `type:${slug(value)}`, category: "type", text: `Is it ${article(value)} ${value}?`,
      truth: (card) => printedAgrees(card.types.includes(value), printedWord(typeLine(card).main, value)),
    })),
    ...distinct(catalog, (card) => card.subtypes).map((value): FutureSightCatalogQuestion => ({
      questionId: `subtype:${slug(value)}`, category: "type", text: `Does its type line include "${value}"?`,
      truth: (card) => printedAgrees(card.subtypes.includes(value), typeLine(card).subtypes.includes(value.toLowerCase())),
    })),
  ];
  // Drops package-only markers such as the "Non-Attack" subtype, which is never printed.
  questions.push(...typeLineQuestions.filter((question) => catalog.some((card) => question.truth(card) === "yes")));
  for (const value of [1, 2, 3] as const) {
    const color = { 1: "red", 2: "yellow", 3: "blue" }[value];
    questions.push({
      questionId: `pitch:eq:${value}`, category: "pitch", text: `Does it pitch for ${value} (${color})?`,
      truth: (card) => yesNo(card.pitch === value),
    });
  }
  questions.push(...numericQuestions(catalog, "cost", "cost", (card) => card.cost));
  questions.push(...numericQuestions(catalog, "attack", "power", (card) => card.attack));
  questions.push(...numericQuestions(catalog, "defense", "defense", (card) => card.defense));
  for (const value of FUTURE_SIGHT_RARITY_VALUES) {
    questions.push({
      questionId: `rarity:${slug(value)}`, category: "rarity", text: `Is it ${article(value)} ${value} card?`,
      truth: (card) => {
        const rarities = baseRarities(card);
        if (!rarities.includes(value)) return "no";
        return rarities.length === 1 ? "yes" : null;
      },
    });
  }
  for (const value of distinct(catalog, (card) => card.keywords)) {
    questions.push({
      questionId: `keyword:${slug(value)}`, category: "keyword", text: `Does it have the ${value} keyword?`,
      truth: (card) => yesNo(card.keywords.includes(value)),
    });
  }
  for (const effect of FUTURE_SIGHT_CURATED_EFFECTS) {
    questions.push({
      questionId: `effect:${effect.id}`, category: "curated_effect", text: effect.text,
      truth: (card) => yesNo(effect.matches(card.functionalText)),
    });
  }
  return questions;
}
