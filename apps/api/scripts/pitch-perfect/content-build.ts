import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildContentEntries, buildContentSource } from "./content-source";

// Generation is an explicit offline action: production only imports the written snapshot.
// Usage: tsx apps/api/scripts/pitch-perfect/content-build.ts [--check]
const output = fileURLToPath(new URL("../../src/server/pitch-perfect/content/puzzles.ts", import.meta.url));
const entries = buildContentEntries();
const source = buildContentSource(entries);
if (process.argv.includes("--check")) {
  if (readFileSync(output, "utf8") !== source) throw new Error("content/puzzles.ts is out of date. Run content-build.ts.");
} else {
  writeFileSync(output, source);
}
console.log(JSON.stringify({ puzzles: entries.length, traces: entries.reduce((n, entry) => n + entry.solutions.length, 0) }));
