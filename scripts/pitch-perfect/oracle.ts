// Playtest oracle: prints the first certified reference trace of each requested puzzle, so the browser
// playtest can reach PITCH PERFECT through the real UI. Test tooling only; no route serves these traces.
// Usage (from apps/api): npx tsx --tsconfig tsconfig.json ../../scripts/pitch-perfect/oracle.ts <puzzleId>... > /tmp/pitch-perfect-oracle.json
import { PITCH_PERFECT_PUZZLES } from "../../apps/api/src/server/pitch-perfect/content/puzzles";

const ids = process.argv.slice(2);
const traces = Object.fromEntries(ids.map((id) => {
  const entry = PITCH_PERFECT_PUZZLES.find((puzzle) => puzzle.id === id);
  if (!entry) throw new Error(`Unknown puzzle ${id}.`);
  return [id, { maximum: entry.maximum, trace: entry.solutions[0] }];
}));
console.log(JSON.stringify(traces));
