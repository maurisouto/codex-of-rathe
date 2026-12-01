import {
  attributeLabels,
  displayAttribute,
  hasCategory,
  isCategoricalAttribute,
  isNumericAttribute,
  isRecord,
  normalizeCategory,
  numericValue,
  type CardVariant,
  type CategoricalAttribute,
  type NumericAttribute,
  type VersionedConstraint,
} from "./constraint-model";

export type CategoryCondition = VersionedConstraint<"CELL"> & {
  type: "category";
  attribute: CategoricalAttribute;
  value: string;
};

export type NumberCondition = VersionedConstraint<"CELL"> & {
  type: "number";
  attribute: NumericAttribute;
} & (
  | { operator: "eq" | "min" | "max"; value: number }
  | { operator: "range"; min: number; max: number }
);

export type AtomicCondition = CategoryCondition | NumberCondition;
export type IndividualCondition = AtomicCondition | (VersionedConstraint<"CELL"> & {
  type: "all";
  conditions: AtomicCondition[];
});
type Type = IndividualCondition["type"];

export type ConditionFailure = {
  attribute: NumericAttribute | CategoricalAttribute;
  expected: string;
  actual: string;
  explanation: string;
};

type Definition<K extends Type> = {
  validate: (value: Record<string, unknown>) => boolean;
  label: (condition: Extract<IndividualCondition, { type: K }>) => string;
  description: (condition: Extract<IndividualCondition, { type: K }>) => string;
  matches: (condition: Extract<IndividualCondition, { type: K }>, variant: CardVariant) => boolean;
  complexity: (condition: Extract<IndividualCondition, { type: K }>) => number;
};

const numericOperatorText = { eq: "", min: "at least ", max: "at most " } as const;

function numberLabel(condition: NumberCondition): string {
  const attribute = attributeLabels[condition.attribute];
  if (condition.operator === "range") return `${attribute} ${condition.min}–${condition.max}`;
  return `${attribute} ${numericOperatorText[condition.operator]}${condition.value}`;
}

function matchesNumber(condition: NumberCondition, variant: CardVariant): boolean {
  const actual = numericValue(variant, condition.attribute);
  if (actual === undefined) return false;
  if (condition.operator === "range") return actual >= condition.min && actual <= condition.max;
  if (condition.operator === "min") return actual >= condition.value;
  if (condition.operator === "max") return actual <= condition.value;
  return actual === condition.value;
}

export const individualConditionRegistry: { [K in Type]: Definition<K> } = {
  category: {
    validate: ({ attribute, value }) => isCategoricalAttribute(attribute) &&
      typeof value === "string" && value.length <= 80 && normalizeCategory(value).length > 0,
    label: ({ value }) => value,
    description: ({ attribute, value }) => `${attributeLabels[attribute]} includes ${value}`,
    matches: ({ attribute, value }, variant) => hasCategory(variant, attribute, value),
    complexity: () => 1,
  },
  number: {
    validate: ({ attribute, operator, value, min, max }) => isNumericAttribute(attribute) &&
      (operator === "range"
        ? typeof min === "number" && typeof max === "number" && Number.isSafeInteger(min) && Number.isSafeInteger(max) && min <= max
        : (operator === "eq" || operator === "min" || operator === "max") && Number.isSafeInteger(value)),
    label: numberLabel,
    description: numberLabel,
    matches: matchesNumber,
    complexity: () => 1,
  },
  all: {
    validate: ({ conditions }) => Array.isArray(conditions) && conditions.length >= 2 &&
      conditions.length <= 3 && Array.from(conditions).every(isAtomicCondition),
    label: ({ conditions }) => conditions.map(individualConditionLabel).join(" + "),
    description: ({ conditions }) => conditions.map(individualConditionDescription).join(" and "),
    matches: ({ conditions }, variant) => conditions.every((condition) => matchesIndividualCondition(condition, variant)),
    complexity: ({ conditions }) => conditions.reduce((total, condition) => total + individualConditionComplexity(condition), 0),
  },
};

// Each discriminator is bound to its own definition by the registry's mapped type.
function definition<K extends Type>(type: K): Definition<K> {
  return individualConditionRegistry[type];
}

function isAtomicCondition(value: unknown): value is AtomicCondition {
  return isRecord(value) && (value.type === "category" || value.type === "number") && isIndividualCondition(value);
}

export function isIndividualCondition(value: unknown): value is IndividualCondition {
  return isRecord(value) && value.scope === "CELL" && value.version === 1 &&
    typeof value.type === "string" && Object.hasOwn(individualConditionRegistry, value.type) &&
    definition(value.type as Type).validate(value);
}

export function individualConditionLabel(condition: IndividualCondition): string {
  return definition(condition.type).label(condition);
}

export function individualConditionDescription(condition: IndividualCondition): string {
  return definition(condition.type).description(condition);
}

export function individualConditionComplexity(condition: IndividualCondition): number {
  return definition(condition.type).complexity(condition);
}

export function matchesIndividualCondition(condition: IndividualCondition, variant: CardVariant): boolean {
  return definition(condition.type).matches(condition, variant);
}

export function evaluateIndividualCondition(condition: IndividualCondition, variant: CardVariant) {
  const clauses = condition.type === "all" ? condition.conditions : [condition];
  const failures: ConditionFailure[] = [];
  for (const clause of clauses) {
    if (matchesIndividualCondition(clause, variant)) continue;
    const expected = individualConditionDescription(clause);
    const actual = displayAttribute(variant, clause.attribute);
    failures.push({ attribute: clause.attribute, expected, actual, explanation: `Requires ${expected}. This card has ${actual}.` });
  }
  return { ok: failures.length === 0, failures };
}

export function buildGridDomains(rows: readonly IndividualCondition[], columns: readonly IndividualCondition[], catalog: readonly CardVariant[]): CardVariant[][] {
  const columnMatches = columns.map((condition) => new Set(catalog.filter((card) => matchesIndividualCondition(condition, card))));
  return rows.flatMap((condition) => {
    const rowMatches = catalog.filter((card) => matchesIndividualCondition(condition, card));
    return columnMatches.map((matches) => rowMatches.filter((card) => matches.has(card)));
  });
}
