import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// schema.prisma cannot declare the partial unique index that keeps one active run per owner,
// so a generated migration could drop it as drift. Starting a run depends on it.
const migrations = fileURLToPath(new URL("../../../prisma/migrations/", import.meta.url));
const INDEX = "three_of_a_kind_runs_one_active_per_owner";

describe("Three of a Kind migrations", () => {
  it("keep the one-active-run-per-owner partial index", () => {
    const sql = readdirSync(migrations, { withFileTypes: true }).filter((entry) => entry.isDirectory())
      .map(({ name }) => name).sort().map((name) => readFileSync(path.join(migrations, name, "migration.sql"), "utf8"));
    const all = sql.join("\n");
    expect(all).toMatch(new RegExp(`CREATE UNIQUE INDEX "${INDEX}" ON "three_of_a_kind_runs"\\("owner_key"\\) WHERE "status" = 'ACTIVE'`));
    expect(all).not.toMatch(new RegExp(`DROP INDEX[^;]*${INDEX}`));
  });
});
