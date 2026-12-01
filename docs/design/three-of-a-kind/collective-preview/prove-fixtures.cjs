const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || "playwright-core");
const { getCardsBySets, initCardCatalog } = require("../../../../apps/api/src/server/services/card-catalog-service.ts");
const { getThreeOfAKindCatalog } = require("../../../../apps/api/src/server/three-of-a-kind/catalog-adapter.ts");
const { buildGridDomains } = require("../../../../apps/api/src/server/three-of-a-kind/individual-conditions.ts");
const { solveGrid, validateGridAssignment } = require("../../../../apps/api/src/server/three-of-a-kind/solver.ts");

const checkout = process.argv[2];
if (!checkout) throw new Error("Pass the path to the verified frozen design checkout.");
const { CARDS, BOARDS } = require(path.resolve(checkout, "apps/web/src/design/three-of-a-kind/fixtures.ts"));
assert.equal(require("@flesh-and-blood/cards/package.json").version, "3.6.239");

initCardCatalog();
const catalog = getThreeOfAKindCatalog();
const variants = new Map(catalog.map((variant) => [variant.id, variant]));
const sourceRows = getCardsBySets();
const correctionCells = { 3: "R1/C3", 4: "R3/C4", 5: "R2/C4" };
const witnessTail = { 3: "biting-blade:3", 4: "enlightened-strike:1", 5: "enlightened-strike:1" };

function lookup(ref) {
  const [card, pitch] = ref.split(":");
  const source = CARDS.find(({ id }) => id === card)?.variants.find((variant) => variant.pitch === Number(pitch));
  assert(source, `Missing frozen card fixture: ${ref}`);
  const row = sourceRows.find((row) =>
    row.cardIdentifier === source.cardIdentifier && row.printingIdentifier === source.printingIdentifier);
  assert(row, `The production adapter excludes the pinned printing: ${ref}`);
  const variant = variants.get(row.id);
  assert(variant, `No production variant for the pinned printing: ${ref}`);
  return variant;
}

function cellCondition(condition) {
  const { attribute, expected } = condition;
  const base = { scope: "CELL", version: 1, attribute };
  if (attribute === "class") return { ...base, type: "category", value: expected };
  return { ...base, type: "number", operator: "eq", value: Number(expected) };
}

function lineConditions(size) {
  const line = (type, attribute, cells, params) => ({ scope: "LINE", version: 1, type, attribute, cells, ...params });
  const row = (r) => Array.from({ length: size }, (_, c) => r * size + c);
  const col = (c) => Array.from({ length: size }, (_, r) => r * size + c);
  const rules = [
    line("exact-sum", "cost", row(0), { target: size === 5 ? 3 : 2 }),
    line("minimum-sum", "defense", col(1), { target: size * 3 - 1 }),
  ];
  if (size === 3) return [...rules, line("all-different", "cost", col(2))];
  if (size === 5) rules.push(line("maximum-sum", "cost", row(2), { target: 17 }));
  rules.push(
    line("exact-count", "pitch", col(3), { value: 3, count: 2 }),
    line("required-distribution", "defense", row(size === 5 ? 3 : 2), { counts: [{ value: 3, count: size - 1 }, { value: 4, count: 1 }] }),
  );
  return rules;
}

function fixedDomains(domains, refs) {
  const used = new Set();
  return refs.map((ref, cell) => {
    if (!ref) return domains[cell];
    const card = lookup(ref);
    assert(domains[cell].some(({ id }) => id === card.id), `Individual conditions fail for ${ref} in cell ${cell}`);
    assert(!used.has(card.nameKey), `Duplicate canonical name: ${card.nameKey}`);
    used.add(card.nameKey);
    return [card];
  });
}

async function readRefs(page) {
  return page.locator("[data-cell]").evaluateAll((cells) => cells.map((cell) => cell.dataset.fixtureVariant ?? null));
}

async function main() {
  const browser = await chromium.connectOverCDP(process.env.CHROMIUM_CDP_URL || "http://127.0.0.1:9222");
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto(process.env.COLLECTIVE_PREVIEW_URL || "http://127.0.0.1:3051");
    await page.locator("[data-cell]").first().waitFor();
    for (const size of [3, 4, 5]) {
      await page.locator("#board-size").selectOption(String(size));
      await page.locator("#scenario").selectOption("deadlock");
      const deadlock = await readRefs(page);
      const board = BOARDS[size];
      const lines = lineConditions(size);
      const domains = buildGridDomains(board.rows.map(cellCondition), board.columns.map(cellCondition), catalog);
      const actualFixedDomains = fixedDomains(domains, deadlock);
      const open = deadlock.reduce((cells, ref, index) => ref ? cells : [...cells, index], []);
      assert.equal(open.length, 1);

      // Exhaustive one-cell oracle over the whole production domain.
      const exhausted = domains[open[0]].filter((candidate) =>
        validateGridAssignment({ size, domains: actualFixedDomains, lines },
          actualFixedDomains.map((domain, index) => index === open[0] ? candidate : domain[0])));
      assert.equal(exhausted.length, 0);
      assert.equal(solveGrid({ size, domains: actualFixedDomains, lines, budget: { timeoutMs: 1000 } }).status, "UNSAT");
      assert.match(await page.locator("#announcement").textContent(), /Board cannot currently be completed/);

      await page.locator(`[data-cell="${correctionCells[size]}"]`).click();
      await page.getByRole("button", { name: "Apply sample correction · −100" }).click();
      assert.match(await page.locator("#announcement").textContent(), /The board can be completed again/);
      const recovered = await readRefs(page);
      assert.equal(recovered[open[0]], null);
      assert.equal(recovered.filter((ref, index) => ref !== deadlock[index]).length, 1);
      const repairedDomains = fixedDomains(domains, recovered);
      const completed = recovered.map((ref) => lookup(ref ?? witnessTail[size]));
      assert(validateGridAssignment({ size, domains: repairedDomains, lines }, completed));
      assert.equal(solveGrid({ size, domains: repairedDomains, lines, budget: { timeoutMs: 1000 } }).status, "SAT");
      console.log(`${size}×${size} checked ${domains[open[0]].length} eligible catalog printings for the final cell. UNSAT before correction, SAT after correction. ${completed[open[0]].canonicalName} is a verified completion witness.`);
    }
  } finally {
    await context.close();
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
