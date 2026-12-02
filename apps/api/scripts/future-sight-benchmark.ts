/**
 * Future Sight stage 1 catalog benchmark (master brief §7).
 *
 * Simulates one run per catalog identity with truthful answers and with 5% / 10% flipped answers,
 * using the stage 1 benchmark heuristic (not the stage 2 engine). Deterministic: seeds derive
 * from the card ID and error rate.
 *
 * Usage (from apps/api):
 *   npx tsx scripts/future-sight-benchmark.ts --out ../../docs/future-sight/catalog-benchmark.json
 */
import { writeFileSync } from "node:fs";
import { FUTURE_SIGHT_CARD_DATA_VERSION } from "@gac/shared/future-sight";
import { buildFutureSightCatalog } from "@/server/future-sight/catalog";
import { buildFutureSightQuestions } from "@/server/future-sight/catalog-questions";
import {
  DEFAULT_BENCHMARK_CONFIG,
  buildTruthMatrix,
  noisyAnswerer,
  simulateRun,
  summarizeRuns,
} from "@/server/future-sight/catalog-benchmark";

const ERROR_RATES = [0, 0.05, 0.1];

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

function countBy<T>(values: readonly T[], key: (value: T) => string) {
  const counts: Record<string, number> = {};
  for (const value of values) counts[key(value)] = (counts[key(value)] ?? 0) + 1;
  return counts;
}

const outIndex = process.argv.indexOf("--out");
const out = outIndex >= 0 ? process.argv[outIndex + 1] : undefined;

const catalog = buildFutureSightCatalog();
const questions = buildFutureSightQuestions(catalog);
const matrix = buildTruthMatrix(catalog, questions);

// Cards sharing every answer can only be told apart by successive guesses.
const signatures = countBy(catalog.map((_, index) => matrix.rows.map((row) => row[index]).join("")), (signature) => signature);
const groups = Object.values(signatures).filter((size) => size > 1);

const results = ERROR_RATES.map((errorRate) => {
  const started = Date.now();
  const cache = new Map();
  const runs = catalog.map((card, index) =>
    simulateRun(matrix, index, noisyAnswerer(matrix, index, errorRate, hashSeed(`${card.cardId}:${errorRate}`)), DEFAULT_BENCHMARK_CONFIG, cache));
  const summary = summarizeRuns(runs, errorRate);
  console.log(`error ${errorRate * 100}%: guessed ${(summary.guessedRate * 100).toFixed(1)}% ` +
    `steps median ${summary.steps.median} p90 ${summary.steps.p90} max ${summary.steps.max} (${Date.now() - started} ms)`);
  return summary;
});

const report = {
  cardDataVersion: FUTURE_SIGHT_CARD_DATA_VERSION,
  config: DEFAULT_BENCHMARK_CONFIG,
  catalog: {
    identities: catalog.length,
    tokens: catalog.filter((card) => card.types.includes("Token")).length,
    heroes: catalog.filter((card) => card.types.includes("Hero")).length,
    cardBacks: catalog.filter((card) => card.isCardBack).length,
    withoutImage: catalog.filter((card) => card.imageUrl === null).length,
  },
  questions: { total: questions.length, byCategory: countBy(questions, (question) => question.category) },
  indistinguishable: { groups: groups.length, cards: groups.reduce((sum, size) => sum + size, 0), largestGroup: Math.max(0, ...groups) },
  results,
};

if (out) writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
else console.log(JSON.stringify(report, null, 2));
