import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const migrations = fileURLToPath(new URL("../../../prisma/migrations/", import.meta.url));
const index = "future_sight_runs_one_active_per_owner";

it("adds the Future Sight partial owner index and preserves it in later migrations", () => {
  const all = readdirSync(migrations, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => readFileSync(join(migrations, name, "migration.sql"), "utf8")).join("\n");
  expect(all).toContain(`CREATE UNIQUE INDEX "${index}"
ON "future_sight_runs" ("owner_key") WHERE "status" = 'active';`);
  expect(all).not.toMatch(new RegExp(`DROP INDEX[^;]*${index}`, "i"));
});
