// Agent-driven playtest of Three of a Kind through the real UI, API and PostgreSQL.
// Usage: node play.cjs <scenario> [...]. Writes screenshots and a JSON log per scenario.
const { chromium, devices } = require(process.env.HOME + '/pg/node_modules/playwright-core');
const sp = require(process.env.HOME + '/pg/node_modules/@sparticuz/chromium');
const { Client } = require(process.env.HOME + '/work/node_modules/pg');
const fs = require('fs');
const { startEnv, sessionCookies } = require('./env.cjs');
const OUT = process.env.HOME + '/mnt/rathe-three-of-a-kind-impl/docs/three-of-a-kind/playtest';
const LOG = process.env.HOME + '/pt/logs';
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(LOG, { recursive: true });
const USER = { id: '6f1d2c3b-0000-4000-8000-00000000a11c', email: 'playtester@example.test', username: 'playtester' };
const BASE = 'http://127.0.0.1:3000';
const title = (d) => d[0] + d.slice(1).toLowerCase();
let db, variants;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pitchName = (v) => (v.pitch?.kind === 'number' ? ['Red', 'Yellow', 'Blue'][v.pitch.value - 1] : undefined) ?? v.pitchLabel ?? 'No pitch';
// Search offers one printing per card identifier; equivalent reprints count as the same card.
const same = (id, v) => Boolean(id) && variants.get(id)?.cardIdentifier === v.cardIdentifier;
const num = (v, a) => v[a]?.kind === 'number' ? v[a].value : undefined;

async function latestRun(owner) {
  const q = owner === 'user' ? "where user_id = $1" : "where user_id is null and $1::text is not null";
  return (await db.query(`select * from three_of_a_kind_runs ${q} order by started_at desc limit 1`, [USER.id])).rows[0];
}
async function runById(id) { return (await db.query('select * from three_of_a_kind_runs where id = $1', [id])).rows[0]; }
async function settled(id) {
  for (let i = 0; i < 60; i++) { const r = await runById(id); if (r.status !== 'ACTIVE' || r.state.feasibility !== 'PENDING') return r; await sleep(100); }
  return runById(id);
}
async function witnessFor(run) {
  const g = (await db.query('select definition from three_of_a_kind_grids where id = $1', [run.grid_id])).rows[0];
  return g.definition.witnessIds.map((id) => variants.get(id));
}

async function openGame(page, size, difficulty) {
  await page.goto(BASE + '/three-of-a-kind', { waitUntil: 'networkidle' });
  const start = page.getByRole('button', { name: 'Start grid' });
  const abandon = page.getByRole('button', { name: 'Abandon grid' });
  const newGame = page.getByRole('button', { name: 'Start a new game' });
  await start.or(abandon).or(newGame).first().waitFor({ timeout: 20000 });
  if (await abandon.count()) {
    // A previous scenario left this account with an active grid: end it through the UI.
    await abandon.click();
    await page.locator('dialog[open]').getByRole('button', { name: 'Abandon grid' }).click();
  }
  // A signed-in player returns to their most recent result first.
  if (!(await start.count())) { await newGame.click(); await start.waitFor(); }
  await page.getByLabel(`${size} × ${size}`, { exact: true }).check();
  await page.getByLabel(title(difficulty), { exact: true }).check();
  await page.getByRole('button', { name: 'Start grid' }).click();
  await page.getByRole('region', { name: `${size} by ${size} card grid` }).waitFor({ timeout: 20000 });
}
function cellButton(page, size, cell) { return page.getByRole('button', { name: new RegExp(`^R${Math.floor(cell / size) + 1} C${cell % size + 1}\\.`) }); }

/** Submit a variant through the cell's search dialog. Returns { kind, ms, run }. */
async function place(page, run, cell, v) {
  const size = run.snapshot.size;
  const fresh = await runById(run.id);
  if (same(fresh.state.cells[cell], v)) return { kind: 'skipped', ms: 0, run: fresh };
  const started = Date.now();
  await cellButton(page, size, cell).click();
  const dialog = page.locator('dialog[open]');
  await dialog.waitFor();
  const replace = dialog.getByRole('button', { name: /^Replace/ });
  if (await replace.count()) await replace.click();
  await page.locator('#three-card-search').fill(v.canonicalName);
  const submit = dialog.getByRole('button', { name: `Submit ${v.canonicalName}, ${pitchName(v)}`, exact: true });
  await submit.waitFor({ timeout: 10000 });
  await submit.click();
  await page.waitForFunction(() => !document.querySelector('dialog[open]') || document.querySelector('dialog[open] [role="alert"]') || !document.querySelector('dialog[open] [aria-busy="true"]') && document.querySelector('dialog[open] .error, dialog[open] [class*="error"]'), null, { timeout: 15000 }).catch(() => {});
  await sleep(150);
  const open = await dialog.count();
  const kind = open ? 'invalid' : 'accepted';
  const after = await settled(run.id);
  return { kind, ms: Date.now() - started, run: after };
}
async function closeDialog(page) { const d = page.locator('dialog[open]'); if (await d.count()) { await d.getByRole('button', { name: 'Close' }).click(); await d.waitFor({ state: 'detached' }).catch(() => {}); } }
async function shot(page, name) { await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true }); return `playtest/${name}.png`; }

/** A catalog card that fails this cell's row or column condition (an incorrect answer). */
function wrongFor(run, witness, cell) {
  const domain = new Set(run.snapshot.domains[cell]);
  const placed = new Set(run.state.cells.filter(Boolean).map((id) => variants.get(id).nameKey));
  return witness.find((v, i) => i !== cell && !domain.has(v.id) && !placed.has(v.nameKey));
}
function lineValue(v, attribute) { return num(v, attribute); }
/** A valid individual placement in a line cell whose line value differs from the witness. */
function harmfulCandidate(run, witness, used) {
  for (const line of run.snapshot.lines) for (const cell of line.cells) {
    if (run.state.cells[cell]) continue;
    const w = witness[cell];
    for (const id of run.snapshot.domains[cell]) {
      const v = variants.get(id);
      if (!v || used.has(v.nameKey) || witness.some((x) => x.nameKey === v.nameKey)) continue;
      const a = lineValue(v, line.attribute);
      if (a !== undefined && a !== lineValue(w, line.attribute)) return { cell, v, line };
    }
  }
}

async function playConfig(browser, { size, difficulty, account, mobile, extra = [] }) {
  const ctx = await browser.newContext(mobile ? { ...devices['Pixel 7'] } : { viewport: { width: 1280, height: 900 } });
  if (account === 'user') await ctx.addCookies((await sessionCookies(USER)).cookies.map((c) => ({ ...c, url: BASE, domain: undefined, path: undefined })));
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on('pageerror', (e) => consoleErrors.push(String(e.message)));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|tcgplayer|ERR_|net::/.test(m.text())) consoleErrors.push(m.text()); });
  const tag = `${size}x${size}-${difficulty.toLowerCase()}-${account}${mobile ? '-mobile' : ''}${extra.includes('defeat') ? '-defeat' : extra.includes('abandon') ? '-abandon' : ''}`;
  const log = { tag, size, difficulty, account, mobile: Boolean(mobile), moves: [], screenshots: [], notes: [] };
  let run;
  try {
  await openGame(page, size, difficulty);
  run = await latestRun(account);
  const witness = await witnessFor(run);
  log.runId = run.id; log.lines = run.snapshot.lines.map((l) => `${l.type}:${l.attribute}`); log.maximumScore = run.snapshot.maximumScore;
  log.screenshots.push(await shot(page, `${tag}-start`));
  const used = new Set();
  const record = (label, res) => { log.moves.push({ label, kind: res.kind, ms: res.ms, feasibility: res.run.state.feasibility, score: res.run.state.score, status: res.run.status }); run = res.run; };

  // 1. Correct placement, then an incorrect answer (fails a cell condition) in another cell.
  let r = await place(page, run, 0, witness[0]); record('witness 0', r); used.add(witness[0].nameKey);
  const wrong = wrongFor(run, witness, 1);
  r = await place(page, run, 1, wrong); record('incorrect answer in cell 1', r);
  if (r.kind === 'invalid') { if (extra.includes('shots')) log.screenshots.push(await shot(page, `${tag}-incorrect`)); await closeDialog(page); }

  if (extra.includes('defeat')) {
    while (run.status === 'ACTIVE') { r = await place(page, run, 1, wrong); record('repeat error', r); if (r.kind === 'invalid' && run.status === 'ACTIVE') await closeDialog(page); else break; }
    await closeDialog(page); await page.waitForTimeout(500);
    log.screenshots.push(await shot(page, `${tag}-defeat`));
    return finish();
  }
  if (extra.includes('abandon')) {
    await page.getByRole('button', { name: 'Abandon grid' }).click();
    await page.locator('dialog[open]').getByRole('button', { name: 'Abandon grid' }).click();
    await page.waitForTimeout(800);
    run = await runById(run.id);
    log.screenshots.push(await shot(page, `${tag}-abandoned`));
    return finish();
  }

  // 2. Harmful but valid placement on a line (collective configurations).
  const harm = run.snapshot.lines.length ? harmfulCandidate(run, witness, used) : undefined;
  if (harm) {
    const t0 = Date.now();
    r = await place(page, run, harm.cell, harm.v); record(`harmful ${harm.line.type} cell ${harm.cell}`, r);
    if (run.state.feasibility === 'UNSAT') {
      await page.getByText('Board cannot currently be completed').waitFor({ timeout: 6000 }).catch(() => {});
      log.deadlockBannerMs = Date.now() - t0; log.submitToSettledMs = r.ms;
    }
    if (r.kind === 'accepted') used.add(harm.v.nameKey);
    if (run.state.feasibility === 'UNSAT') { log.notes.push('Global deadlock shown after a valid harmful placement.'); log.screenshots.push(await shot(page, `${tag}-deadlock`)); }
  }
  // 3. Pitch change: replace a placed witness with another pitch of the same name, if eligible.
  const alt = run.snapshot.domains[0].map((id) => variants.get(id)).find((v) => v && v.nameKey === witness[0].nameKey && v.id !== witness[0].id);
  if (alt) { r = await place(page, run, 0, alt); record('pitch change cell 0', r); if (r.kind === 'invalid') await closeDialog(page); }

  // 4. Fill the rest with the witness, keeping the harmful card to reach a full board.
  for (let cell = 0; cell < size * size && run.status === 'ACTIVE'; cell++) {
    if (run.state.cells[cell] || (harm && cell === harm.cell && run.state.cells[cell])) continue;
    if (cell === 0 && run.state.cells[0]) continue;
    r = await place(page, run, cell, witness[cell]); record(`witness ${cell}`, r);
    if (r.kind === 'invalid') await closeDialog(page);
  }
  if (run.status === 'ACTIVE' && run.state.cells.every(Boolean)) {
    log.notes.push(`Full board not complete (feasibility ${run.state.feasibility}).`);
    log.screenshots.push(await shot(page, `${tag}-full-invalid`));
  }
  // 5. Recover: replace every off-witness card with the witness card.
  for (let cell = 0; cell < size * size && run.status === 'ACTIVE'; cell++) {
    if (same(run.state.cells[cell], witness[cell])) continue;
    r = await place(page, run, cell, witness[cell]); record(`recover ${cell}`, r);
    if (r.kind === 'invalid') await closeDialog(page);
  }
  await page.waitForTimeout(800);
  log.screenshots.push(await shot(page, `${tag}-result`));
  return finish();
  } catch (e) {
    log.error = e.stack;
    log.errorShot = await shot(page, `${tag}-error`).catch(() => null);
    if (!run) { await ctx.close(); return log; }
    return finish();
  }

  async function finish() {
    run = await runById(run.id);
    const res = run.state.result;
    Object.assign(log, { outcome: run.status, score: run.state.score, errors: run.state.errors, corrections: run.state.corrections,
      provenDeadlocks: run.state.provenDeadlocks, resultProvenDeadlocks: res?.provenDeadlocks, consoleErrors,
      heading: await page.locator('h1').first().textContent().catch(() => null),
      horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth) });
    const ms = log.moves.map((m) => m.ms).sort((a, b) => a - b);
    log.moveMs = { n: ms.length, p50: ms[Math.floor(ms.length / 2)], max: ms.at(-1) };
    await ctx.close();
    return log;
  }
}

async function records(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addCookies((await sessionCookies(USER)).cookies.map((c) => ({ ...c, url: BASE, domain: undefined, path: undefined })));
  const page = await ctx.newPage();
  const out = { tag: 'records', screenshots: [] };
  await page.goto(BASE + '/three-of-a-kind/stats', { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
  out.archiveText = (await page.locator('main, body').first().innerText()).slice(0, 1500);
  out.screenshots.push(await shot(page, 'registered-archive'));
  await page.goto(BASE + '/three-of-a-kind/leaderboard?size=3&difficulty=HARD', { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
  out.leaderboardText = (await page.locator('main, body').first().innerText()).slice(0, 1200);
  out.screenshots.push(await shot(page, 'registered-leaderboard-3x3-hard'));
  const stat = (await db.query('select * from three_of_a_kind_stats where user_id = $1', [USER.id])).rows[0];
  out.stat = stat; await ctx.close(); return out;
}

const SCENARIOS = {
  '3': [{ size: 3, difficulty: 'EASY', account: 'guest', extra: ['shots'] }, { size: 3, difficulty: 'NORMAL', account: 'guest' }, { size: 3, difficulty: 'HARD', account: 'user', extra: ['shots'] }, { size: 3, difficulty: 'EXPERT', account: 'user' }],
  '3u': [{ size: 3, difficulty: 'HARD', account: 'user', extra: ['shots'] }],
  '4': [{ size: 4, difficulty: 'EASY', account: 'guest' }, { size: 4, difficulty: 'NORMAL', account: 'guest' }, { size: 4, difficulty: 'HARD', account: 'user' }, { size: 4, difficulty: 'EXPERT', account: 'user' }],
  '5a': [{ size: 5, difficulty: 'EASY', account: 'guest', mobile: true }, { size: 5, difficulty: 'NORMAL', account: 'guest', mobile: true }],
  '5b': [{ size: 5, difficulty: 'HARD', account: 'user', mobile: true }, { size: 5, difficulty: 'EXPERT', account: 'user', mobile: true }],
  'end': [{ size: 3, difficulty: 'EASY', account: 'guest', extra: ['defeat'] }, { size: 4, difficulty: 'NORMAL', account: 'user', extra: ['abandon'] }, 'records'],
};

(async () => {
  const names = process.argv.slice(2);
  const env = await startEnv([USER]);
  db = new Client({ connectionString: 'postgresql://postgres:postgres@127.0.0.1:54329/codex' }); await db.connect();
  variants = new Map((await db.query('select variants from three_of_a_kind_catalog_snapshots order by created_at desc limit 1')).rows[0].variants.map((v) => [v.id, v]));
  const launch = async () => chromium.launch({ executablePath: await sp.executablePath(), args: sp.args.filter((a) => !a.startsWith('--single-process')), headless: true });
  try {
    const parse = (a) => { const [size, difficulty, account, ...rest] = a.split(':'); return { size: Number(size), difficulty, account, mobile: rest.includes('mobile'), extra: rest }; };
    for (const name of names) for (const s of SCENARIOS[name] ?? [name === 'records' ? 'records' : parse(name)]) {
      const t = Date.now();
      let log;
      const browser = await launch();
      try { log = s === 'records' ? await records(browser) : await playConfig(browser, s); }
      catch (e) { log = { scenario: s, error: e.stack }; }
      finally { await browser.close().catch(() => {}); }
      log.wallMs = Date.now() - t;
      fs.writeFileSync(`${LOG}/${log.tag ?? JSON.stringify(s).replace(/\W+/g, '_')}.json`, JSON.stringify(log, null, 1));
      console.log(JSON.stringify({ banner: log.deadlockBannerMs, settled: log.submitToSettledMs, moves: log.moves?.map((m) => `${m.label}:${m.kind}:${m.feasibility}`).join(' | '), tag: log.tag, outcome: log.outcome, score: log.score, errors: log.errors, corrections: log.corrections, deadlocks: log.provenDeadlocks, notes: log.notes, err: log.error?.slice(0, 400), wall: log.wallMs }));
    }
  } finally { await db.end(); await env.stop(); }
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
