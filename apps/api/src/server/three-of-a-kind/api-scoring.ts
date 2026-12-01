import type { ThreeOfAKindSnapshot } from "./game-engine";
import type { StructuralRarity } from "./grid-generator";

const RARITY_WEIGHT: Record<StructuralRarity, number> = { common: 0, uncommon: 1, rare: 2 };
const SCORING_VERSION = 1;
const ERROR_PENALTY = 200;
const CORRECTION_PENALTY = 100;

type ScoringRules = Pick<ThreeOfAKindSnapshot, "scoringVersion" | "maximumScore" | "errorPenalty" | "correctionPenalty">;

export function scoringRulesForGrid(rarity: readonly StructuralRarity[]): ScoringRules {
  // Mean scarcity keeps the tier thresholds comparable across sizes. Difficulty already segments collective rules.
  const scarcity = rarity.reduce((total, band) => total + RARITY_WEIGHT[band], 0) / rarity.length;
  let maximumScore = 3_000;
  if (scarcity >= 1) maximumScore = 3_050;
  else if (scarcity >= 0.5) maximumScore = 3_025;
  // A higher tier rewards a scarcer grid without outweighing even one correction on the same leaderboard.
  return { scoringVersion: SCORING_VERSION, maximumScore, errorPenalty: ERROR_PENALTY, correctionPenalty: CORRECTION_PENALTY };
}
