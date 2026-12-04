// Pitch Perfect browser playtest against the real web app, API and PostgreSQL, over Chrome DevTools.
// Prerequisites:
//   node scripts/future-sight/local-auth.mjs 54329                  # signed-in sessions without Supabase
//   API: DATABASE_URL=<disposable db> SUPABASE_URL=http://localhost:54329 npx tsx apps/api/src/index.ts
//   Web: NEXT_PUBLIC_SUPABASE_URL=http://localhost:54329 NEXT_PUBLIC_SUPABASE_ANON_KEY=playtest npx next dev -p 3100
//   Chrome --headless=new --remote-debugging-port=9333
//   (cd apps/api && npx tsx --tsconfig tsconfig.json ../../scripts/pitch-perfect/oracle.ts \
//     ira-01-finish-last dash-08-neutralized-pressure value-arakni-70-pitch-or-infect \
//     iii-io-56-permission-and-crank ii-kano-37-crucible-or-look) > /tmp/pitch-perfect-oracle.json
// Then: node --experimental-websocket scripts/pitch-perfect/browser-playtest.cjs
// Use localhost (not 127.0.0.1) for the app so Next hydrates and auth cookies match.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const CDP = process.env.PITCH_PERFECT_CDP_URL ?? "http://127.0.0.1:9333";
const APP = process.env.PITCH_PERFECT_APP_URL ?? "http://localhost:3100";
const AUTH = process.env.PITCH_PERFECT_AUTH_URL ?? "http://localhost:54329";
const OUT = process.env.PITCH_PERFECT_SCREENSHOTS ?? "/tmp/pitch-perfect-playtest";
const ORACLE = JSON.parse(fs.readFileSync(process.env.PITCH_PERFECT_ORACLE ?? "/tmp/pitch-perfect-oracle.json", "utf8"));
const VIEWPORTS = [["mobile", 390, 844, true], ["desktop", 1280, 900, false]];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const canonical = (value) => JSON.stringify(value, (_key, field) => field !== null && typeof field === "object" && !Array.isArray(field)
  ? Object.fromEntries(Object.entries(field).sort(([a], [b]) => a.localeCompare(b))) : field);
fs.mkdirSync(OUT, { recursive: true });

class Browser {
  constructor(url) {
    this.ws = new WebSocket(url); this.id = 0; this.pending = new Map();
    this.ws.addEventListener("message", ({ data }) => {
      const message = JSON.parse(data); const entry = message.id && this.pending.get(message.id);
      if (!entry) return; this.pending.delete(message.id);
      message.error ? entry.reject(new Error(`${entry.method}: ${message.error.message}`)) : entry.resolve(message.result);
    });
  }
  ready() { return new Promise((resolve, reject) => { this.ws.addEventListener("open", resolve, { once: true }); this.ws.addEventListener("error", reject, { once: true }); }); }
  send(method, params = {}, sessionId) {
    const id = ++this.id; this.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject, method }));
  }
}

async function openPage(browser, name) {
  const { browserContextId } = await browser.send("Target.createBrowserContext");
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
  for (const domain of ["Page", "Runtime"]) await browser.send(`${domain}.enable`, {}, sessionId);
  await browser.send("Page.bringToFront", {}, sessionId);
  await browser.send("Emulation.setFocusEmulationEnabled", { enabled: true }, sessionId);
  const evaluate = async (expression) => {
    const result = await browser.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (result.exceptionDetails) throw new Error(`${name}: ${result.exceptionDetails.exception?.description ?? expression}`);
    return result.result.value;
  };
  const page = {
    name, evaluate,
    async waitFor(expression, label, timeoutMs = 30_000) {
      const end = Date.now() + timeoutMs;
      while (Date.now() < end) { if (await evaluate(expression).catch(() => false)) return; await sleep(120); }
      throw new Error(`${name}: timed out waiting for ${label}. Page: ${await evaluate("document.querySelector('main')?.innerText.slice(0, 500)").catch(() => "?")}`);
    },
    async viewport(width, height, mobile) { await browser.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }, sessionId); },
    async goto(url) {
      await browser.send("Page.navigate", { url: APP + url }, sessionId);
      await sleep(400);
      await page.waitFor("document.readyState === 'complete' && !document.body.innerText.includes('Loading your session')", `load ${url}`);
      await sleep(500);
    },
    overflow: () => evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"),
    async shot(file) {
      // JPEG keeps tall textured pages under the DevTools message limit (a full-page PNG of the catalog is not) and
      // past WebP's 16383 px height limit.
      const { data } = await browser.send("Page.captureScreenshot", { format: "jpeg", quality: 85, captureBeyondViewport: true }, sessionId);
      fs.writeFileSync(path.join(OUT, `${file}.jpg`), Buffer.from(data, "base64"));
    },
    async key(key) {
      const code = { Tab: 9, Enter: 13 }[key];
      for (const type of ["keyDown", "keyUp"]) await browser.send("Input.dispatchKeyEvent", { type, key, code: key, windowsVirtualKeyCode: code, ...(type === "keyDown" && key === "Enter" ? { text: "\r" } : {}) }, sessionId);
      await sleep(80);
    },
    close: () => browser.send("Target.disposeBrowserContext", { browserContextId }),
  };
  return page;
}

/** The run the play screen shows, read through the same API and identity as the page. */
const runState = (page) => page.evaluate(`(async () => {
  const puzzle = location.pathname.split('/').pop();
  const key = Object.keys(sessionStorage).find((entry) => entry.startsWith('pitch-perfect-run:') && entry.endsWith(':' + puzzle));
  const runId = sessionStorage.getItem(key);
  const headers = { 'x-guest-id': localStorage.getItem('gac-guest-token') ?? '' };
  const token = document.cookie.match(/sb-localhost-auth-token=([^;]+)/);
  if (token) headers.authorization = 'Bearer ' + JSON.parse(atob(decodeURIComponent(token[1]).slice(7).replace(/-/g, '+').replace(/_/g, '/'))).access_token;
  return { runId, headers, run: await (await fetch('/api/pitch-perfect/runs/' + runId, { headers })).json() };
})()`);

/** Clicks the button that sends exactly `action`, opening its decision first when it has several variants. */
async function choose(page, action) {
  const target = canonical(action);
  await page.waitFor("!!document.querySelector('#pitch-perfect-decision') && !document.querySelector('[data-action][aria-disabled=true]')", "decision ready");
  const found = await page.evaluate(`(() => {
    const canonical = ${canonical.toString()};
    const find = () => [...document.querySelectorAll('[data-action]')].find((button) => canonical(JSON.parse(button.dataset.action)) === ${JSON.stringify(target)});
    if (find()) return 'ready';
    for (const toggle of document.querySelectorAll('[aria-expanded=false][aria-controls^=pitch-perfect-variants]')) toggle.click();
    return 'expanded';
  })()`);
  if (found === "expanded") await sleep(150);
  const clicked = await page.evaluate(`(() => {
    const canonical = ${canonical.toString()};
    const button = [...document.querySelectorAll('[data-action]')].find((entry) => canonical(JSON.parse(entry.dataset.action)) === ${JSON.stringify(target)});
    if (!button) return false; button.click(); return true;
  })()`);
  assert.ok(clicked, `${page.name}: no button sends ${target}`);
  if (action.kind === "finish" || action.kind === "terra-finish") {
    await page.waitFor("[...document.querySelectorAll('[role=dialog] button, div[role=presentation] button')].some((b) => b.textContent.trim() === 'Finish the turn')", "finish confirmation");
    await page.evaluate("[...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Finish the turn').at(-1).click()");
  }
}

/** Plays a certified trace through the UI. Kano's look is offered alone first; take it, then continue. */
async function playTrace(page, puzzleId, report, label) {
  const deckBefore = await deckView(page);
  for (const action of ORACLE[puzzleId].trace) {
    const { run } = await runState(page);
    if (run.status === "active" && run.legalActions.length === 1 && run.legalActions[0].kind === "look") {
      const hiddenTop = (await deckView(page))[0];
      await page.shot(`${label}-kano-look-offered`);
      await choose(page, { kind: "look" });
      await page.waitFor("!document.querySelector('[data-action][data-kind=look]')", "look applied");
      report.push(`${label}: Kano look offered alone; top before look = ${hiddenTop}, after = ${(await deckView(page))[0]}`);
      await page.shot(`${label}-kano-after-look`);
    }
    const revision = (await runState(page)).run.revision;
    await choose(page, action);
    await page.waitFor("!document.querySelector('[data-action][aria-disabled=true]')", "action applied");
    await sleep(250);
    const after = (await runState(page)).run;
    assert.ok(after.revision > revision || after.status === "complete", `${label}: revision did not advance for ${canonical(action)}`);
  }
  return deckBefore;
}

const deckView = (page) => page.evaluate("[...document.querySelectorAll('ol[aria-label=\"Deck, top first\"] > li')].map((li) => li.getAttribute('aria-label'))");

async function result(page) {
  await page.waitFor("!!document.querySelector('#pitch-perfect-result')", "result");
  return page.evaluate("(() => { const s = document.querySelector('#pitch-perfect-result').closest('section'); return { badge: s.querySelector('h2').textContent.trim(), text: s.innerText.replace(/\\s+/g, ' ') }; })()");
}

async function main() {
  const version = await (await fetch(`${CDP}/json/version`)).json();
  const browser = new Browser(version.webSocketDebuggerUrl);
  await browser.ready();
  const report = [];

  for (const [viewport, width, height, mobile] of VIEWPORTS) {
    const guest = await openPage(browser, `${viewport}-guest`);
    await guest.viewport(width, height, mobile);

    for (const [name, url] of [["catalog", "/pitch-perfect"], ["help", "/pitch-perfect/help"], ["leaderboard", "/pitch-perfect/leaderboard"]]) {
      await guest.goto(url);
      if (name === "catalog") await guest.waitFor("document.querySelectorAll('[data-puzzle-id]').length === 71", "71 puzzles");
      if (name === "leaderboard") await guest.waitFor("!document.body.innerText.includes('Loading the leaderboard')", "leaderboard");
      assert.equal(await guest.overflow(), 0, `${viewport} ${name}: horizontal overflow`);
      report.push(`${viewport} ${name}: overflow=0`);
      await guest.shot(`${viewport}-${name}`);
    }
    // Hero filter narrows the list.
    await guest.goto("/pitch-perfect");
    await guest.waitFor("document.querySelectorAll('[data-puzzle-id]').length === 71", "71 puzzles");
    const kano = await guest.evaluate(`(async () => {
      const select = document.querySelector('#pitch-perfect-hero');
      const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
      set.call(select, 'kano-dracai-of-aether'); select.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 300));
      return [...document.querySelectorAll('[data-puzzle-id]')].map((li) => li.dataset.puzzleId);
    })()`);
    assert.equal(kano.length, 6); assert.ok(kano.every((id) => id.includes("kano")));
    assert.equal(await guest.evaluate("document.body.innerText.toLowerCase().includes('oldhim')"), false);
    report.push(`${viewport} catalog: hero filter Kano -> ${kano.length} puzzles; no Oldhim`);

    // MAXIMUM_DAMAGE at its certified maximum: PITCH PERFECT.
    await guest.goto("/pitch-perfect/play/ira-01-finish-last");
    await guest.waitFor("!!document.querySelector('#pitch-perfect-decision')", "play screen");
    assert.equal(await guest.overflow(), 0); await guest.shot(`${viewport}-play-max-damage`);
    const active = (await runState(guest)).run;
    assert.equal(JSON.stringify(active).includes("maximum"), false, "an active run must not carry the maximum");
    if (!mobile) {
      // Keyboard: Tab reaches an action button with the gold focus ring; Enter sends it.
      await guest.evaluate("document.querySelector('#pitch-perfect-decision').focus()");
      let focused = "";
      for (let i = 0; i < 12 && !focused.startsWith("BUTTON:"); i++) { await guest.key("Tab"); focused = await guest.evaluate("(() => { const e = document.activeElement; return e.tagName + ':' + (e.dataset.action ?? e.textContent.trim()); })()"); }
      const ring = await guest.evaluate("(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + ' ' + s.outlineColor + ' ' + s.outlineWidth; })()");
      report.push(`desktop keyboard: first stop after the decision heading = ${focused.slice(0, 80)}; ring = ${ring}`);
      assert.match(ring, /solid .*3px/);
      await guest.shot(`${viewport}-play-keyboard-focus`);
    }
    await playTrace(guest, "ira-01-finish-last", report, `${viewport}-max-damage`);
    const perfect = await result(guest);
    assert.match(perfect.badge, /Pitch Perfect/);
    assert.equal(await guest.overflow(), 0);
    report.push(`${viewport} MAXIMUM_DAMAGE: ${perfect.badge} — ${perfect.text.slice(0, 160)}`);
    await guest.shot(`${viewport}-result-pitch-perfect`);

    // Same objective, finished early: TURN COMPLETE, not Pitch Perfect.
    await guest.evaluate("[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Play this puzzle again').click()");
    await guest.waitFor("!!document.querySelector('#pitch-perfect-decision')", "new run");
    await choose(guest, { kind: "finish" });
    const complete = await result(guest);
    assert.match(complete.badge, /Turn complete/);
    report.push(`${viewport} MAXIMUM_DAMAGE finished early: ${complete.badge} — ${complete.text.slice(0, 160)}`);
    await guest.shot(`${viewport}-result-turn-complete`);

    // MINIMUM_DAMAGE: the threshold completes the turn; finishing below it does not.
    await guest.goto("/pitch-perfect/play/dash-08-neutralized-pressure");
    await guest.waitFor("!!document.querySelector('#pitch-perfect-decision')", "play screen");
    await guest.shot(`${viewport}-play-min-damage`);
    await choose(guest, { kind: "finish" });
    const missed = await result(guest);
    assert.match(missed.badge, /Objective not met/);
    report.push(`${viewport} MINIMUM_DAMAGE below threshold: ${missed.badge} — ${missed.text.slice(0, 140)}`);
    await guest.shot(`${viewport}-result-min-missed`);
    await guest.evaluate("[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Play this puzzle again').click()");
    await guest.waitFor("!!document.querySelector('#pitch-perfect-decision')", "new run");
    await playTrace(guest, "dash-08-neutralized-pressure", report, `${viewport}-min-damage`);
    const threshold = await result(guest);
    assert.match(threshold.text, /threshold/);
    report.push(`${viewport} MINIMUM_DAMAGE at the certified line: ${threshold.badge} — ${threshold.text.slice(0, 180)}`);
    await guest.shot(`${viewport}-result-min-met`);

    // MAXIMUM_VALUE: damage and value shown apart.
    await guest.goto("/pitch-perfect/play/value-arakni-70-pitch-or-infect");
    await guest.waitFor("!!document.querySelector('#pitch-perfect-decision')", "play screen");
    assert.ok(await guest.evaluate("document.body.innerText.toLowerCase().includes('tokens generated')"));
    await guest.shot(`${viewport}-play-value`);
    await playTrace(guest, "value-arakni-70-pitch-or-infect", report, `${viewport}-value`);
    const value = await result(guest);
    assert.match(value.text, /Value from damage/i); assert.match(value.text, /Value from tokens/i);
    report.push(`${viewport} MAXIMUM_VALUE: ${value.badge} — ${value.text.slice(0, 220)}`);
    await guest.shot(`${viewport}-result-value`);

    // Dash I/O: only the current top is revealed; the rest stays face down until drawn.
    await guest.goto("/pitch-perfect/play/iii-io-56-permission-and-crank");
    await guest.waitFor("!!document.querySelector('#pitch-perfect-decision')", "play screen");
    const ioDeck = await deckView(guest);
    assert.match(ioDeck[0], /revealed/); assert.match(ioDeck[1], /face down/);
    const ioState = (await runState(guest)).run.state;
    assert.equal(ioState.deck[1], null);
    report.push(`${viewport} Dash I/O start: deck = ${JSON.stringify(ioDeck)}; server deck = ${JSON.stringify(ioState.deck)}`);
    await guest.shot(`${viewport}-play-dash-io`);
    await playTrace(guest, "iii-io-56-permission-and-crank", report, `${viewport}-dash-io`);
    report.push(`${viewport} Dash I/O end: ${(await result(guest)).badge}; deck = ${JSON.stringify(await deckView(guest))}`);
    await guest.shot(`${viewport}-result-dash-io`);

    // Kano: the look is the only offer while the top is unseen; it reveals the top, then the banish choice returns.
    await guest.goto("/pitch-perfect/play/ii-kano-37-crucible-or-look");
    await guest.waitFor("!!document.querySelector('#pitch-perfect-decision')", "play screen");
    const kanoDeck = await deckView(guest);
    assert.ok(kanoDeck.every((label) => /face down/.test(label)), "Kano's deck starts face down");
    report.push(`${viewport} Kano start: deck = ${JSON.stringify(kanoDeck)}`);
    await guest.shot(`${viewport}-play-kano`);
    await playTrace(guest, "ii-kano-37-crucible-or-look", report, `${viewport}-kano`);
    report.push(`${viewport} Kano end: ${(await result(guest)).badge}`);

    // Stale revision: another client acts first; the screen reloads the run and says so.
    await guest.goto("/pitch-perfect/play/ira-02-blue-budget");
    await guest.waitFor("!!document.querySelector('#pitch-perfect-decision')", "play screen");
    const { runId, headers, run } = await runState(guest);
    const elsewhere = run.legalActions.find((action) => action.kind !== "finish");
    const bumped = await guest.evaluate(`fetch('/api/pitch-perfect/runs/${runId}/actions', { method: 'POST', headers: { ...${JSON.stringify(headers)}, 'content-type': 'application/json' }, body: JSON.stringify({ requestId: crypto.randomUUID(), expectedRevision: ${run.revision}, action: ${JSON.stringify(elsewhere)} }) }).then((r) => r.status)`);
    assert.equal(bumped, 200);
    const stale = run.legalActions.find((action) => action.kind !== "finish" && canonical(action) !== canonical(elsewhere)) ?? elsewhere;
    await choose(guest, stale);
    await guest.waitFor("document.body.innerText.includes('The puzzle changed since this screen last updated')", "conflict notice");
    const refreshed = (await runState(guest)).run;
    assert.equal(refreshed.revision, run.revision + 1);
    report.push(`${viewport} stale revision: 409 handled, run reloaded at revision ${refreshed.revision} with ${refreshed.state.history.length} action kept`);
    await guest.shot(`${viewport}-play-conflict`);
    await guest.close();
  }

  // Signed in: catalog progress and the leaderboard.
  const signed = await openPage(browser, "desktop-signed");
  await signed.viewport(1280, 900, false);
  const session = await (await fetch(`${AUTH}/playtest/session`, { method: "POST" })).json();
  const cookie = "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url");
  await signed.goto("/pitch-perfect");
  await signed.evaluate(`document.cookie = ${JSON.stringify(`sb-localhost-auth-token=${cookie}; path=/`)}`);
  await signed.goto("/pitch-perfect/play/ira-01-finish-last");
  await signed.waitFor("!!document.querySelector('#pitch-perfect-decision')", "signed play");
  await playTrace(signed, "ira-01-finish-last", report, "signed");
  const recorded = await result(signed);
  assert.match(recorded.text, /recorded on your progress/);
  await signed.goto("/pitch-perfect/play/ira-02-blue-budget");
  await signed.waitFor("!!document.querySelector('#pitch-perfect-decision')", "signed play 2");
  await choose(signed, { kind: "finish" });
  await result(signed);
  await signed.goto("/pitch-perfect/play/ira-03-borrowed-tempo");
  await signed.waitFor("!!document.querySelector('#pitch-perfect-decision')", "signed play 3");
  await signed.goto("/pitch-perfect");
  await signed.waitFor("document.querySelectorAll('[data-puzzle-id]').length === 71", "signed catalog");
  const tags = await signed.evaluate("Object.fromEntries(['ira-01-finish-last','ira-02-blue-budget','ira-03-borrowed-tempo','ira-04-strike-fork'].map((id) => { const li = document.querySelector(`[data-puzzle-id=\"${id}\"]`); return [id, li.querySelector('[data-tone]')?.textContent.trim() + ' | ' + li.querySelector('a').textContent.trim()]; }))");
  assert.match(tags["ira-01-finish-last"], /Pitch Perfect \| Play again/);
  assert.match(tags["ira-02-blue-budget"], /Turn complete \| Play again/);
  assert.match(tags["ira-03-borrowed-tempo"], /In progress \| Resume puzzle/);
  assert.match(tags["ira-04-strike-fork"], /Not completed \| Start puzzle/);
  report.push(`signed catalog: ${JSON.stringify(tags)}`);
  await signed.shot("desktop-signed-catalog");
  await signed.goto("/pitch-perfect/leaderboard");
  await signed.waitFor("!!document.querySelector('table') || document.body.innerText.includes('No completed puzzles yet')", "leaderboard");
  const board = await signed.evaluate("document.querySelector('table')?.innerText.replace(/\\s+/g, ' ')");
  assert.match(board, /seer \(you\) 1 2 2/);
  report.push(`signed leaderboard: ${board}`);
  await signed.shot("desktop-signed-leaderboard");
  await signed.viewport(390, 844, true);
  await signed.goto("/pitch-perfect/leaderboard");
  await signed.waitFor("!!document.querySelector('table')", "leaderboard mobile");
  assert.equal(await signed.overflow(), 0);
  await signed.shot("mobile-signed-leaderboard");
  await signed.close();

  console.log(report.join("\n"));
  console.log(`Screenshots: ${OUT}`);
  process.exit(0);
}

main().catch((error) => { console.error(error); process.exit(1); });
