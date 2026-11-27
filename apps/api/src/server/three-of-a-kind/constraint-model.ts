export type AttributeValue =
  | { kind: "number"; value: number }
  | { kind: "special"; label: string }
  | { kind: "missing" };

export type CardVariant = {
  id: string;
  canonicalName: string;
  nameKey: string;
  pitch: AttributeValue;
  pitchLabel: string | null;
  classes: string[];
  talents: string[];
  types: string[];
  subtypes: string[];
  cost: AttributeValue;
  attack: AttributeValue;
  defense: AttributeValue;
};

export type NumericAttribute = "pitch" | "cost" | "attack" | "defense";
export type CategoricalAttribute = "class" | "talent" | "type" | "subtype";
export type ConstraintScope = "CELL" | "LINE" | "BOARD";
export type VersionedConstraint<Scope extends ConstraintScope> = {
  scope: Scope;
  version: 1;
  type: string;
};

export const MAX_GRID_SIZE = 5;

const categoryFields = {
  class: "classes",
  talent: "talents",
  type: "types",
  subtype: "subtypes",
} as const;

export const attributeLabels: Record<NumericAttribute | CategoricalAttribute, string> = {
  pitch: "Pitch",
  cost: "Cost",
  attack: "Attack",
  defense: "Defense",
  class: "Class",
  talent: "Talent",
  type: "Type",
  subtype: "Subtype",
};

export function isNumericAttribute(value: unknown): value is NumericAttribute {
  return value === "pitch" || value === "cost" || value === "attack" || value === "defense";
}

export function isCategoricalAttribute(value: unknown): value is CategoricalAttribute {
  return typeof value === "string" && Object.hasOwn(categoryFields, value);
}

export function normalizeCategory(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function categoryValues(card: CardVariant, attribute: CategoricalAttribute): readonly string[] {
  return card[categoryFields[attribute]];
}

export function hasCategory(card: CardVariant, attribute: CategoricalAttribute, value: string): boolean {
  const key = normalizeCategory(value);
  return categoryValues(card, attribute).some((candidate) => normalizeCategory(candidate) === key);
}

export function numericValue(card: CardVariant, attribute: NumericAttribute): number | undefined {
  const value = card[attribute];
  // Keep all line arithmetic exact, including sums across the largest board.
  if (value.kind !== "number" || !Number.isSafeInteger(value.value) ||
      Math.abs(value.value) > Math.floor(Number.MAX_SAFE_INTEGER / MAX_GRID_SIZE)) return undefined;
  if (attribute === "pitch" && (value.value < 1 || value.value > 3)) return undefined;
  return value.value;
}

export function displayAttribute(card: CardVariant, attribute: NumericAttribute | CategoricalAttribute): string {
  if (isCategoricalAttribute(attribute)) return categoryValues(card, attribute).join(", ") || "None listed";
  const raw = card[attribute];
  const numeric = numericValue(card, attribute);
  if (numeric !== undefined) return String(numeric);
  if (raw.kind === "special") return raw.label;
  return "None listed";
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export const UNIQUE_NAMES_RULE = { scope: "BOARD", version: 1, type: "unique-names" } as const satisfies VersionedConstraint<"BOARD">;

export function hasUniqueBoardNames(assignment: readonly CardVariant[]): boolean {
  return new Set(assignment.map(({ nameKey }) => nameKey)).size === assignment.length;
}
