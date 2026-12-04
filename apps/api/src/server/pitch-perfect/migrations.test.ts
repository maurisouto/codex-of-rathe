import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const migrations = fileURLToPath(new URL("../../../prisma/migrations/", import.meta.url));
const index = "pitch_perfect_runs_one_active_per_owner_puzzle";

it("adds the Pitch Perfect partial owner/puzzle index and preserves it in later migrations", () => {
  const all = readdirSync(migrations, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => readFileSync(join(migrations, name, "migration.sql"), "utf8")).join("\n");
  expect(all).toContain(`CREATE UNIQUE INDEX "${index}"
ON "pitch_perfect_runs" ("owner_key", "puzzle_id") WHERE "status" = 'active';`);
  expect(all).not.toMatch(new RegExp(`DROP INDEX[^;]*${index}`, "i"));
});

it("serves sessions from the generated snapshot, never from research or build-time modules", () => {
  const root = fileURLToPath(new URL(".", import.meta.url));
  const modules = readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".ts") && !file.endsWith(".test.ts") && !file.startsWith("engine"));
  expect(modules).toEqual(expect.arrayContaining(["routes.ts", "store.ts", "content/index.ts", "content/puzzles.ts"]));
  for (const file of modules) {
    const imports = [...readFileSync(join(root, file), "utf8").matchAll(/from\s+["']([^"']+)["']/g)].map((match) => match[1]);
    for (const specifier of imports) expect(specifier, file).not.toMatch(/research|scripts|node:fs|solver|certificates/);
  }
});
