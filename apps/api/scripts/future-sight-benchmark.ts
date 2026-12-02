/**
 * Future Sight engine benchmark (master brief §7).
 *
 * Plays one run per catalog identity with the production engine, using truthful answers and
 * 5% / 10% flipped answers. Deterministic: seeds derive from the card ID and error rate.
 *
 * Usage (from apps/api):
 *   npx tsx scripts/future-sight-benchmark.ts --out ../../docs/future-sight/engine-benchmark.json
 */
import { writeFileSync } from "node:fs";
import { FUTURE_SIGHT_CARD_DATA_VERSION } from "@gac/shared/future-sight";
import { getFutureSightEngine, playRun, trueReplay } from "@/server/future-sight/engine";
import { distribution, noisyPlayer, summarizeRuns } from "@/server/future-sight/engine-benchmark";
import { scoreBreakdown } from "@/server/future-sight/engine-score";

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

const engine = getFutureSightEngine();
const { catalog, questions, rows } = engine;

// Cards sharing every answer can only be told apart by successive guesses.
const signatures = countBy(catalog.map((_, index) => rows.map((row) => row[index]).join("")), (signature) => signature);
const groups = Object.values(signatures).filter((size) => size > 1);

const results = ERROR_RATES.map((errorRate) => {
  const started = Date.now();
  const cache = new Map();
  const runs = catalog.map((card, index) => playRun(engine, index, noisyPlayer(engine, index, errorRate, hashSeed(`${card.cardId}:${errorRate}`)), cache));
  const summary = summarizeRuns(runs, errorRate);
  console.log(`error ${errorRate * 100}%: guessed ${(summary.guessedRate * 100).toFixed(1)}% ` +
    `steps median ${summary.steps.median} p90 ${summary.steps.p90} max ${summary.steps.max} (${Date.now() - started} ms)`);
  return summary;
});

// P for a perfect player: the truthful replay with no deductions.
const replayCache = new Map();
const baseSteps = catalog.map((card) => scoreBreakdown(trueReplay(engine, card.cardId, replayCache), [], engine.config.maxSteps).baseSteps);

const report = {
  engineVersion: engine.version,
  cardDataVersion: FUTURE_SIGHT_CARD_DATA_VERSION,
  config: engine.config,
  catalog: { identities: catalog.length },
  questions: { total: questions.length, byCategory: countBy(questions, (question) => question.category) },
  indistinguishable: { groups: groups.length, cards: groups.reduce((sum, size) => sum + size, 0), largestGroup: Math.max(0, ...groups) },
  truthfulBaseSteps: { ...distribution(baseSteps), reachedLimit: baseSteps.filter((value) => value === engine.config.maxSteps).length },
  results,
};

if (out) writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
else console.log(JSON.stringify(report, null, 2));
