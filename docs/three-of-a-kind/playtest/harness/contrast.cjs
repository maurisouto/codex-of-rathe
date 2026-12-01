// Measures text contrast where axe reports color-contrast as "incomplete" (text over images or gradients).
// For each such node the text is hidden, the background under it is captured, and the text color is compared
// against the median and the 95th-percentile worst background pixel. Usage: node contrast.cjs. Writes $HOME/pt/contrast.json.
const { chromium } = require(process.env.HOME + '/pg/node_modules/playwright-core');
const { AxeBuilder } = require(process.env.HOME + '/pg/node_modules/@axe-core/playwright');
const sp = require(process.env.HOME + '/pg/node_modules/@sparticuz/chromium');
const fs = require('fs');
const { startEnv, sessionCookies } = require('./env.cjs');
const USER = { id: '6f1d2c3b-0000-4000-8000-00000000a11c', email: 'playtester@example.test', username: 'playtester' };
const BASE = 'http://127.0.0.1:3000';
const out = [];

async function measure(page, state) {
  const r = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  const nodes = r.incomplete.flatMap((v) => v.nodes);
  for (const n of nodes) {
    const sel = n.target[0];
    const el = page.locator(sel).first();
    if (!(await el.count()) || !(await el.isVisible())) continue;
    const info = await el.evaluate((e) => {
      const s = getComputedStyle(e);
      const original = { color: s.color, size: parseFloat(s.fontSize), weight: Number(s.fontWeight) || 400, text: e.textContent.trim().slice(0, 50) };
      const prev = [e.style.color, e.style.textShadow, e.style.webkitTextFillColor];
      e.dataset.prevStyle = JSON.stringify(prev);
      e.style.setProperty('color', 'transparent', 'important'); e.style.setProperty('text-shadow', 'none', 'important'); e.style.setProperty('-webkit-text-fill-color', 'transparent', 'important');
      for (const c of e.querySelectorAll('*')) { c.style.setProperty('color', 'transparent', 'important'); c.style.setProperty('-webkit-text-fill-color', 'transparent', 'important'); }
      return original;
    });
    let png;
    const box = await el.evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { x: b.x, y: b.y + scrollY, width: b.width, height: b.height }; });
    try { png = box.width >= 1 && box.height >= 1 ? await page.screenshot({ clip: box, fullPage: true, animations: 'disabled', timeout: 5000 }) : null; } catch { png = null; }
    await el.evaluate((e) => { const [c, t, f] = JSON.parse(e.dataset.prevStyle); e.style.color = c; e.style.textShadow = t; e.style.webkitTextFillColor = f; delete e.dataset.prevStyle; for (const c2 of e.querySelectorAll('*')) { c2.style.removeProperty('color'); c2.style.removeProperty('-webkit-text-fill-color'); } });
    if (!png) continue;
    const stats = await page.evaluate(async ({ data, color }) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + data; await img.decode();
      const c = new OffscreenCanvas(img.width, img.height); const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      const px = ctx.getImageData(0, 0, img.width, img.height).data;
      const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      const L = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      const probe = new OffscreenCanvas(1, 1).getContext('2d'); probe.fillStyle = color; probe.fillRect(0, 0, 1, 1);
      const [fr, fgG, fb, fa] = probe.getImageData(0, 0, 1, 1).data; const a = fa / 255;
      const ratios = [];
      for (let i = 0; i < px.length; i += 4) {
        const bg = L(px[i], px[i + 1], px[i + 2]);
        const fg = L(a * fr + (1 - a) * px[i], a * fgG + (1 - a) * px[i + 1], a * fb + (1 - a) * px[i + 2]);
        ratios.push((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05));
      }
      ratios.sort((a, b) => a - b);
      return { median: ratios[ratios.length >> 1], p5: ratios[Math.floor(ratios.length * 0.05)], alpha: +a.toFixed(2) };
    }, { data: png.toString('base64'), color: info.color });
    const large = info.size >= 24 || (info.size >= 18.66 && info.weight >= 700);
    const required = large ? 3 : 4.5;
    out.push({ state, selector: sel, ...info, large, required, median: +stats.median.toFixed(2), worst5pct: +stats.p5.toFixed(2), textAlpha: stats.alpha, pass: stats.p5 >= required });
  }
}

(async () => {
  const env = await startEnv([USER]);
  const b = await chromium.launch({ executablePath: await sp.executablePath(), args: sp.args });
  try {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addCookies((await sessionCookies(USER)).cookies);
    const page = await ctx.newPage();
    if (process.argv[2] === 'leaderboard') throw new Error('skip');
    await page.goto(BASE + '/three-of-a-kind', { waitUntil: 'networkidle' });
    const start = page.getByRole('button', { name: 'Start grid' }), abandon = page.getByRole('button', { name: 'Abandon grid' }), newGame = page.getByRole('button', { name: 'Start a new game' });
    await start.or(abandon).or(newGame).first().waitFor({ timeout: 30000 });
    if (await abandon.count()) { await abandon.click(); await page.locator('dialog[open]').getByRole('button', { name: 'Abandon grid' }).click(); await newGame.waitFor(); }
    if (!(await start.count())) { await newGame.click(); await start.waitFor(); }
    await measure(page, 'setup');
    await page.getByLabel('4 × 4', { exact: true }).check(); await page.getByLabel('Expert', { exact: true }).check();
    await start.click();
    await page.getByRole('region', { name: '4 by 4 card grid' }).waitFor({ timeout: 45000 });
    await page.waitForTimeout(800);
    await measure(page, 'board 4×4 Expert');
    await page.getByRole('button', { name: 'How to play' }).click(); await page.locator('dialog[open]').waitFor();
    await measure(page, 'How to play dialog');
    await page.keyboard.press('Escape');
    await abandon.click(); await page.locator('dialog[open]').getByRole('button', { name: 'Abandon grid' }).click();
    await page.getByRole('heading', { name: 'Grid abandoned' }).waitFor();
    await measure(page, 'result');
  } catch (e) { out.push({ error: e.stack || String(e) }); }
  await b.close().catch(() => {});
  for (const [name, path] of [...(process.argv[2] === 'leaderboard' ? [] : [['archive', '/three-of-a-kind/stats']]), ['leaderboard', '/three-of-a-kind/leaderboard?size=3&difficulty=HARD']]) {
    const b2 = await chromium.launch({ executablePath: await sp.executablePath(), args: sp.args });
    try {
      const ctx = await b2.newContext({ viewport: { width: 1280, height: 900 } });
      await ctx.addCookies((await sessionCookies(USER)).cookies);
      const page = await ctx.newPage();
      await page.goto(BASE + path, { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
      await measure(page, name);
    } catch (e) { out.push({ error: name + ': ' + (e.stack || String(e)) }); }
    await b2.close().catch(() => {});
  }
  fs.writeFileSync(process.env.HOME + `/pt/contrast${process.argv[2] ? '-' + process.argv[2] : ''}.json`, JSON.stringify(out, null, 2));
  const fails = out.filter((o) => o.pass === false);
  console.log(JSON.stringify({ measured: out.filter((o) => 'pass' in o).length, fails, errors: out.filter((o) => o.error) }, null, 1).slice(0, 6000));
  await env.stop(); process.exit(0);
})();
