// Automated accessibility checks for Three of a Kind (master prompt §39) against the real UI, API and PostgreSQL.
// Usage: node a11y.cjs. Writes a JSON report to $HOME/pt/a11y.json.
const { chromium, devices } = require(process.env.HOME + '/pg/node_modules/playwright-core');
const { AxeBuilder } = require(process.env.HOME + '/pg/node_modules/@axe-core/playwright');
const sp = require(process.env.HOME + '/pg/node_modules/@sparticuz/chromium');
const fs = require('fs');
const { startEnv, sessionCookies } = require('./env.cjs');
const USER = { id: '6f1d2c3b-0000-4000-8000-00000000a11c', email: 'playtester@example.test', username: 'playtester' };
const BASE = 'http://127.0.0.1:3000';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const report = { axe: [], keyboard: {}, reflow: [], reducedMotion: {}, errors: [] };

async function axe(page, name, include) {
  let b = new AxeBuilder({ page }).withTags(TAGS);
  if (include) b = b.include(include);
  const r = await b.analyze();
  report.axe.push({ name, url: page.url(), passes: r.passes.length, incomplete: r.incomplete.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
    violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 6).map((n) => ({ target: n.target.join(' '), summary: n.failureSummary?.slice(0, 300) })) })) });
}
async function reflow(page, name) {
  const m = await page.evaluate(() => ({ vw: innerWidth, sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth,
    clipped: [...document.querySelectorAll('button, a, input, label, h1, h2, p')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).length }));
  report.reflow.push({ name, ...m });
}
async function focusInfo(page) {
  return page.evaluate(() => {
    const e = document.activeElement; if (!e || e === document.body) return { tag: 'body' };
    const s = getComputedStyle(e);
    const visible = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none';
    return { tag: e.tagName.toLowerCase(), name: (e.getAttribute('aria-label') || e.textContent || e.id || '').trim().slice(0, 60), focusVisible: visible, inDialog: Boolean(e.closest('dialog[open]')) };
  });
}
async function tabTo(page, test, max = 60) {
  const stops = [];
  for (let i = 0; i < max; i++) { await page.keyboard.press('Tab'); const f = await focusInfo(page); stops.push(f); if (test(f)) return { found: f, stops }; }
  return { found: null, stops };
}
async function abandonIfActive(page) {
  const abandon = page.getByRole('button', { name: 'Abandon grid' });
  const start = page.getByRole('button', { name: 'Start grid' }), newGame = page.getByRole('button', { name: 'Start a new game' });
  await start.or(abandon).or(newGame).first().waitFor({ timeout: 20000 });
  if (await abandon.count()) { await abandon.click(); await page.locator('dialog[open]').getByRole('button', { name: 'Abandon grid' }).click(); await newGame.waitFor(); }
  if (!(await start.count())) { await newGame.click(); await start.waitFor(); }
}
async function startGrid(page, size, difficulty) {
  await page.getByLabel(`${size} × ${size}`, { exact: true }).check();
  await page.getByLabel(difficulty, { exact: true }).check();
  await page.getByRole('button', { name: 'Start grid' }).click();
  await page.getByRole('region', { name: `${size} by ${size} card grid` }).waitFor({ timeout: 20000 });
  await page.waitForTimeout(800);
}
async function openSearch(page) {
  await page.getByRole('button', { name: /^R1 C1\./ }).click();
  await page.locator('dialog[open]').waitFor();
  await page.locator('#three-card-search').fill('Sna');
  await page.locator('dialog[open]').getByRole('button', { name: /^Submit / }).first().waitFor({ timeout: 30000 });
}

(async () => {
  const env = await startEnv([USER]);
  // This Chromium build runs single-process, so closing the last context ends the browser: launch one per context.
  const browser = { newContext: async (opts) => { const b = await chromium.launch({ executablePath: await sp.executablePath(), args: sp.args, headless: true }); const c = await b.newContext(opts); c.on('close', () => b.close()); return c; } };
  const only = process.argv[2];
  try {
    // 1. Guest desktop: setup, keyboard-only start, board, dialogs, abandoned result.
    if (!only || only === 'guest') {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => report.errors.push(String(e)));
      await page.goto(BASE + '/three-of-a-kind', { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: 'Start grid' }).waitFor({ timeout: 20000 });
      await axe(page, 'setup (guest, desktop)');

      // Keyboard only: choose 3×3 Normal with arrow keys, start, open a cell, search, close with Escape.
      const toSize = await tabTo(page, (f) => f.tag === 'input');
      await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft');
      const toDifficulty = await tabTo(page, (f) => f.tag === 'input');
      await page.keyboard.press('ArrowRight');
      const toStart = await tabTo(page, (f) => /Start grid/.test(f.name));
      await page.keyboard.press('Enter');
      await page.getByRole('region', { name: '3 by 3 card grid' }).waitFor({ timeout: 45000 });
      await page.waitForFunction(() => document.activeElement?.tagName === 'H1', null, { timeout: 2000 }).catch(() => {});
      const afterStart = await focusInfo(page);
      const toCell = await tabTo(page, (f) => /^R1 C1\./.test(f.name));
      await page.keyboard.press('Enter');
      await page.locator('dialog[open]').waitFor();
      const inDialog = await focusInfo(page);
      await page.waitForFunction(() => document.activeElement?.id === 'three-card-search', null, { timeout: 3000 }).catch(() => {});
      const inDialog2 = await focusInfo(page);
      await page.keyboard.type('Sna');
      await page.locator('dialog[open]').getByRole('button', { name: /^Submit / }).first().waitFor({ timeout: 30000 });
      const toSubmit = await tabTo(page, (f) => /^Submit /.test(f.name), 20);
      // Native modal dialogs make the page inert; Tab may move to browser UI (body) but never to page content.
      const trapped = (await tabTo(page, () => false, 25)).stops.every((s) => s.inDialog || s.tag === 'body');
      await page.keyboard.press('Escape');
      await page.locator('dialog[open]').waitFor({ state: 'detached' });
      const afterEscape = await focusInfo(page);
      report.keyboard.guest = {
        tabsToFirstRadio: toSize.stops.length, sizeRadio: toSize.found, difficultyRadio: toDifficulty.found, startButton: toStart.found,
        focusAfterStart: afterStart, tabsToFirstCell: toCell.stops.length, cell: toCell.found, focusOnDialogOpen: inDialog, focusAfterDialogSettles: inDialog2, submit: toSubmit.found,
        focusTrappedInDialog: trapped, focusAfterEscape: afterEscape,
        missingFocusIndicator: [...toSize.stops, ...toDifficulty.stops, ...toStart.stops, ...toCell.stops, ...toSubmit.stops].filter((s) => s.tag !== 'body' && !s.focusVisible),
      };
      await axe(page, 'board 3×3 Normal (guest, desktop)');
      await openSearch(page);
      await axe(page, 'search dialog with results', 'dialog[open]');
      await page.locator('dialog[open]').getByRole('button', { name: /^Submit / }).first().click();
      await page.waitForTimeout(1500);
      if (await page.locator('dialog[open]').count()) { await axe(page, 'search dialog after a submission', 'dialog[open]'); await page.keyboard.press('Escape'); }
      else await axe(page, 'board after a placement');
      await page.getByRole('button', { name: 'How to play' }).click();
      await page.locator('dialog[open]').waitFor();
      await axe(page, 'How to play dialog', 'dialog[open]');
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'Abandon grid' }).click();
      await page.locator('dialog[open]').waitFor();
      report.keyboard.abandonDialogFocus = await focusInfo(page);
      await axe(page, 'abandon dialog', 'dialog[open]');
      await page.locator('dialog[open]').getByRole('button', { name: 'Abandon grid' }).click();
      await page.getByRole('heading', { name: 'Grid abandoned' }).waitFor();
      await page.waitForFunction(() => document.activeElement?.tagName === 'H1', null, { timeout: 2000 }).catch(() => {});
      report.keyboard.focusOnResult = await focusInfo(page);
      await axe(page, 'result (abandoned, guest)');

      // Dark color scheme and reduced motion on a fresh 4×4 Hard board.
      await page.getByRole('button', { name: 'Start a new game' }).click();
      await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
      await startGrid(page, 4, 'Hard');
      await axe(page, 'board 4×4 Hard (dark scheme, reduced motion)');
      report.reducedMotion.reduce = await page.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => { const s = getComputedStyle(e); return parseFloat(s.transitionDuration) > 0.01 || (s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.01); }).map((e) => e.className.toString().slice(0, 40)).slice(0, 10));
      await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
      report.reducedMotion.noPreferenceAnimated = await page.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => { const s = getComputedStyle(e); return parseFloat(s.transitionDuration) > 0.01 || (s.animationName !== 'none' && parseFloat(s.animationDuration) > 0.01); }).length);
      await ctx.close();
    }
    // 2. Guest at 320 CSS px (reflow, equivalent to 400% zoom at 1280 px) and on Pixel 7.
    if (!only || only === 'mobile') for (const [label, opts] of [['320px', { viewport: { width: 320, height: 720 } }], ['Pixel 7', devices['Pixel 7']]]) {
      const ctx = await browser.newContext(opts);
      const page = await ctx.newPage();
      await page.goto(BASE + '/three-of-a-kind', { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: 'Start grid' }).waitFor({ timeout: 20000 });
      await reflow(page, `setup ${label}`);
      await startGrid(page, 5, 'Expert');
      await reflow(page, `board 5×5 Expert ${label}`);
      await axe(page, `board 5×5 Expert (${label})`);
      await openSearch(page);
      await reflow(page, `search dialog ${label}`);
      await axe(page, `search dialog (${label})`, 'dialog[open]');
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: 'Abandon grid' }).click();
      await page.locator('dialog[open]').getByRole('button', { name: 'Abandon grid' }).click();
      await page.getByRole('heading', { name: 'Grid abandoned' }).waitFor();
      await reflow(page, `result ${label}`);
      await ctx.close();
    }
    // 3. Signed-in pages: archive and leaderboard.
    if (!only || only === 'user') {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await ctx.addCookies((await sessionCookies(USER)).cookies);
      const page = await ctx.newPage();
      await page.goto(BASE + '/three-of-a-kind', { waitUntil: 'networkidle' });
      await abandonIfActive(page);
      await axe(page, 'setup (signed in)');
      for (const [name, path] of [['archive', '/three-of-a-kind/stats'], ['leaderboard 3×3 Hard', '/three-of-a-kind/leaderboard?size=3&difficulty=HARD']]) {
        await page.goto(BASE + path, { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
        await axe(page, name);
        await page.setViewportSize({ width: 320, height: 720 }); await reflow(page, `${name} 320px`); await page.setViewportSize({ width: 1280, height: 900 });
      }
      await ctx.close();
    }
  } catch (err) { report.errors.push(err.stack || String(err)); }
  finally {
    fs.writeFileSync(process.env.HOME + `/pt/a11y${only ? '-' + only : ''}.json`, JSON.stringify(report, null, 2));
    await env.stop();
    console.log(JSON.stringify({ axe: report.axe.map((a) => [a.name, a.violations.map((v) => `${v.id}:${v.impact}:${v.nodes.length}`)]), errors: report.errors.map((e) => e.slice(0, 400)) }, null, 1));
    process.exit(0);
  }
})();
