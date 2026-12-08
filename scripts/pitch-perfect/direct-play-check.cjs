// Pitch Perfect play-screen redesign, Stages B-D: direct play (select, pay, cancel, choices, Turn actions), in a real browser.
// Same prerequisites as browser-playtest.cjs, with the oracle JSON written for the puzzles in PLAYTHROUGHS below:
//   (cd apps/api && npx tsx --tsconfig tsconfig.json ../../scripts/pitch-perfect/oracle.ts <the ten ids>) > /tmp/pitch-perfect-oracle.json
// Then: node --experimental-websocket scripts/pitch-perfect/direct-play-check.cjs
// At 1280 and 1920 px:
// - Dash I/O's top card, with the real mouse: the cards marked Can pay are exactly the next pitches of the variants
//   still possible (computed here from legalActions), a pitched card moves to the pitch zone with the resource pool,
//   Cancel and Escape return it to the hand with no request sent, and the last pitch sends the exact action.
// - A move with several variants that differ in something else ends in the choices dialog (Stage C): focus, Escape,
//   Cancel with no request, one question per differing field with Back, the exact action sent; an object with several
//   moves asks which first.
// - Keyboard only: Tab to a marked card, Enter selects, Escape cancels (after closing the preview), Space pitches.
// - Turn actions (Stage D): its own menu beside the board, clear of every zone; Tab reaches its entries with a visible
//   ring; Enter on Finish asks for confirmation (nothing sent until confirmed); its entries wait while a card is
//   selected; Kano's look is sent from it by keyboard alone.
// - Effects (Stage F1): a non-attack (Nimblism; a Kano spell; Dash I/O's item) never on the chain; drawn in Waiting
//   to resolve while it waits, then in the graveyard or the arena; its effect visible in the Stage E counters.
// - Result (Stage G): at the end of every play-through and after finishing at once (all three verdicts), the badge
//   is the server's perfect/completed, the band reads final with the result's damage, the final board has no marks
//   or actions, and hovering one of its cards enlarges it.
// - Information area (Stage E), before and after every action of every play-through: above the board and clear of it,
//   progress equal to the server's damage (and the public threshold), the log as long as the history, and no
//   certified maximum in the page or the run response until the run ends.
// - Ten certified lines played to the end with direct play only (board, Turn actions, choices dialog), one per
//   objective and the structurally special heroes; before every action the green marks equal the objects the legal
//   actions name, Turn actions holds exactly the moves with no board object and overlaps no zone, and nothing sends an
//   action by itself.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { perform, assertCoverage, PAGE } = require("./direct-play.cjs");

const CDP = process.env.PITCH_PERFECT_CDP_URL ?? "http://127.0.0.1:9333";
const APP = process.env.PITCH_PERFECT_APP_URL ?? "http://localhost:3100";
const OUT = process.env.PITCH_PERFECT_SCREENSHOTS ?? "/tmp/pitch-perfect-direct-play";
const ORACLE = JSON.parse(fs.readFileSync(process.env.PITCH_PERFECT_ORACLE ?? "/tmp/pitch-perfect-oracle.json", "utf8"));
const VIEWPORTS = [[1280, 900], [1920, 1080]];
const PLAYTHROUGHS = [
  ["max-damage", "ira-01-finish-last"], ["min-damage", "dash-08-neutralized-pressure"], ["max-value", "value-arakni-70-pitch-or-infect"],
  ["dash-io", "iii-io-56-permission-and-crank"], ["kano", "ii-kano-37-crucible-or-look"], ["puffin", "iii-puffin-48-retrieve-or-play"],
  ["kassai", "iii-kassai-51-next-weapon-hit"], ["terra", "iii-terra-53-earth-at-finish"], ["kayo", "iii-kayo-59-five-is-six-off-chain"],
  ["fai", "ii-fai-26-burn-or-retrieve"],
];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const canonical = (value) => JSON.stringify(value, (_key, field) => field !== null && typeof field === "object" && !Array.isArray(field)
  ? Object.fromEntries(Object.entries(field).sort(([a], [b]) => a.localeCompare(b))) : field);
fs.mkdirSync(OUT, { recursive: true });

async function connect() {
  const { webSocketDebuggerUrl } = await (await fetch(`${CDP}/json/version`)).json();
  const ws = new WebSocket(webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0; const pending = new Map();
  ws.onmessage = ({ data }) => {
    const message = JSON.parse(data); const entry = message.id && pending.get(message.id);
    if (!entry) return; pending.delete(message.id);
    message.error ? entry.reject(new Error(`${entry.method}: ${message.error.message}`)) : entry.resolve(message.result);
  };
  return (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const next = ++id; pending.set(next, { resolve, reject, method }); ws.send(JSON.stringify({ id: next, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
}

async function openPage(send, name, width, height) {
  const { browserContextId } = await send("Target.createBrowserContext");
  const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  for (const domain of ["Page", "Runtime"]) await send(`${domain}.enable`, {}, sessionId);
  // A background tab renders no frames, so lazy card art inserted after an action would never load.
  await send("Page.bringToFront", {}, sessionId);
  await send("Emulation.setFocusEmulationEnabled", { enabled: true }, sessionId);
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false }, sessionId);
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (result.exceptionDetails) throw new Error(`${name}: ${result.exceptionDetails.exception?.description ?? expression}`);
    return result.result.value;
  };
  const page = {
    evaluate,
    async waitFor(expression, label, timeoutMs = 30_000) {
      for (const end = Date.now() + timeoutMs; Date.now() < end; await sleep(120)) if (await evaluate(expression).catch(() => false)) return;
      throw new Error(`${name}: timed out waiting for ${label}. Page: ${await evaluate("document.querySelector('main')?.innerText.slice(0, 400)").catch(() => "?")}`);
    },
    async goto(url) {
      await send("Page.navigate", { url: APP + url }, sessionId); await sleep(400);
      await page.waitFor("document.readyState === 'complete'", `load ${url}`); await sleep(500);
    },
    async mouse(x, y, settle = 200) { await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y }, sessionId); await sleep(settle); },
    /** A real click: the pointer moves there, presses and releases. */
    async click(x, y) {
      await page.mouse(x, y, 60);
      for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }, sessionId);
      await sleep(250);
    },
    async key(key) {
      const codes = { Tab: 9, Enter: 13, Escape: 27, " ": 32 };
      for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key, code: key === " " ? "Space" : key, windowsVirtualKeyCode: codes[key], ...(type === "keyDown" && key === "Enter" ? { text: "\r" } : {}), ...(type === "keyDown" && key === " " ? { text: " " } : {}) }, sessionId);
      await sleep(120);
    },
    async escape() {
      for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }, sessionId);
      await sleep(150);
    },
    async shot(file, full = true) {
      // Card art is lazy and remote: give it a moment so a capture right after an action is not blank.
      await page.waitFor("[...document.querySelectorAll('[data-zone] img, #pitch-perfect-preview img')].every((img) => img.complete)", "card art", 10_000).catch(() => {});
      const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 85, captureBeyondViewport: full }, sessionId);
      fs.writeFileSync(path.join(OUT, `${file}.jpg`), Buffer.from(data, "base64"));
    },
    close: () => send("Target.disposeBrowserContext", { browserContextId }),
  };
  return page;
}


const run = (page) => page.evaluate(`(async () => { ${PAGE} return current(); })()`);
/** What the screen shows of a selection: marks, the hand, the pitch zone, its counter, the panel. */
const view = (page) => page.evaluate(`(() => ({
  pay: [...document.querySelectorAll('[data-mark=pay]')].map((e) => e.dataset.object).sort(),
  selected: [...document.querySelectorAll('[data-mark=selected]')].map((e) => e.dataset.object),
  legal: document.querySelectorAll('[data-mark=legal]').length,
  hand: [...document.querySelectorAll('[data-zone=hand] figure')].map((e) => e.dataset.object),
  pitched: [...document.querySelectorAll('[data-zone=pitch] figure[data-mark=pitched]')].map((e) => e.dataset.object + ' ' + e.querySelector('[class*=markChip]').textContent),
  counter: document.querySelector('[data-zone=pitch] [class*=resourceCounter]')?.getAttribute('aria-label'),
  cancel: !!document.querySelector('#pitch-perfect-cancel'),
  panel: document.querySelector('[aria-labelledby=pitch-perfect-decision]')?.innerText.replace(/\\s+/g, ' ').slice(0, 200),
  requests: window.__requests ?? null,
}))()`);
/** Records every request the page makes from now on. */
const listen = (page) => page.evaluate("(() => { window.__requests = []; const original = window.__fetch = window.fetch; window.fetch = (...args) => { window.__requests.push(String(args[0])); return original(...args); }; })()");
const center = (page, selector) => page.evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null;
  e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 40) }; })()`);
async function click(page, selector) {
  const point = await center(page, selector);
  assert.ok(point, `${selector} not on screen`);
  await page.click(point.x, point.y);
}
/** Moves the pointer off the board first, so an open card preview never sits over the panel being clicked. */
async function clickPanel(page, selector) { await page.mouse(2, 2, 350); await click(page, selector); }

/** Dash I/O's top card with real clicks: narrowing, preview pitch, Cancel and Escape without requests, then the send. */
async function payment(page, label, report) {
  await page.goto("/pitch-perfect/play/iii-io-56-permission-and-crank");
  await page.waitFor("!!document.querySelector('[data-mark=legal]')", "marks");
  await assertCoverage(page, `${label} start`);
  await page.shot(`${label}-1-marks`);
  const start = await run(page);
  const top = start.state.deck[0];
  const variants = start.legalActions.filter((a) => a.kind === "io-play" && a.card === top);
  const next = (pitched) => [...new Set(variants.filter((a) => pitched.every((uid, i) => a.pitch[i] === uid) && a.pitch.length > pitched.length).map((a) => `card:${a.pitch[pitched.length]}`))].sort();
  const first = variants.find((a) => a.pitch.length > 1).pitch[0];
  const alone = variants.find((a) => a.pitch.length === 1).pitch[0];
  await listen(page);

  await click(page, `[data-object="card:${top}"]`);
  let shown = await view(page);
  assert.deepEqual(shown.pay, next([]), `${label}: Can pay marks at the start`);
  assert.deepEqual(shown.selected, [`card:${top}`]);
  assert.equal(shown.legal, 0, `${label}: other objects stay marked while paying`);
  await page.mouse(2, 2, 350);
  await page.shot(`${label}-2-pay`);
  await click(page, `[data-object="card:${first}"]`);
  shown = await view(page);
  const pool = start.state.resources + start.catalog[start.state.cards[first]].pitch;
  assert.deepEqual(shown.pay, next([first]), `${label}: Can pay marks after pitching ${first}`);
  assert.ok(!shown.hand.includes(`card:${first}`) && shown.pitched.includes(`card:${first} Pitched, not sent yet`), `${label}: pitched card moves to the pitch zone`);
  assert.equal(shown.counter, `${pool} resources in the pool, cost not paid yet`);
  await page.mouse(2, 2, 350);
  await page.shot(`${label}-3-pitched-preview`);
  report.push(`${label}: Dash I/O top ${top}: ${variants.length} variants ${JSON.stringify(variants.map((a) => a.pitch))}; Can pay ${JSON.stringify(next([]))} -> after ${first}: ${JSON.stringify(shown.pay)}; pool ${pool}`);

  await clickPanel(page, "#pitch-perfect-cancel");
  shown = await view(page);
  assert.ok(shown.hand.includes(`card:${first}`) && !shown.pitched.length && !shown.cancel, `${label}: Cancel returns the card and clears the selection`);
  assert.deepEqual(shown.requests, [], `${label}: requests during select, pitch and Cancel`);
  await assertCoverage(page, `${label} after Cancel`);
  await page.shot(`${label}-4-cancelled`);

  await click(page, `[data-object="card:${top}"]`);
  await click(page, `[data-object="card:${first}"]`);
  let escapes = 0;
  while ((await view(page)).cancel && escapes < 3) { await page.key("Escape"); escapes++; }
  shown = await view(page);
  assert.ok(!shown.cancel && shown.hand.includes(`card:${first}`), `${label}: Escape cancels`);
  assert.deepEqual(shown.requests, [], `${label}: requests during Escape`);
  report.push(`${label}: Cancel and Escape (${escapes} press${escapes > 1 ? "es: the first closes the card preview" : ""}) return ${first} to the hand; requests sent: 0`);

  await click(page, `[data-object="card:${top}"]`);
  await click(page, `[data-object="card:${alone}"]`);
  await page.waitFor(`!document.querySelector('#pitch-perfect-cancel') && !document.querySelector('[aria-disabled=true]')`, "sent");
  await sleep(300);
  const after = await run(page);
  const sent = after.state.history.at(-1)?.action;
  assert.equal(canonical(sent), canonical({ kind: "io-play", card: top, pitch: [alone] }));
  const posts = (await view(page)).requests.filter((url) => url.endsWith("/actions"));
  assert.equal(posts.length, 1);
  report.push(`${label}: pitching ${alone} alone covers the cost and sends ${canonical(sent)} at once (1 POST, revision ${start.revision} -> ${after.revision})`);
  await page.shot(`${label}-5-sent`);
}

/** A restart during payment: the new run (revision 0 again) inherits neither the selection nor the previewed pitch. */
async function restart(page, label, report) {
  await page.goto("/pitch-perfect/play/iii-io-56-permission-and-crank");
  await page.waitFor("!!document.querySelector('[data-mark=legal]')", "marks");
  const old = await run(page);
  const top = old.state.deck[0];
  const variants = old.legalActions.filter((a) => a.kind === "io-play" && a.card === top);
  const first = variants.find((a) => a.pitch.length > 1).pitch[0], alone = variants.find((a) => a.pitch.length === 1).pitch[0];
  await click(page, `[data-object="card:${top}"]`);
  await click(page, `[data-object="card:${first}"]`);
  assert.ok((await view(page)).pitched.length, `${label}: pitched in preview`);
  await clickPanel(page, "button:not([data-action]):not([data-subject])[class*=toggle]:is(:not(#pitch-perfect-cancel))");
  await page.waitFor("!!document.querySelector('[role=dialog]')", "restart dialog");
  await page.evaluate("[...document.querySelectorAll('[role=dialog] button')].find((b) => b.textContent.trim() === 'Restart puzzle').click()");
  await page.waitFor(`(() => { const k = Object.keys(sessionStorage).find((e) => e.startsWith('pitch-perfect-run:')); return k && sessionStorage.getItem(k) !== ${JSON.stringify(old.runId)}; })() && !document.querySelector('[aria-disabled=true]')`, "the new run");
  await sleep(300);
  const fresh = await run(page);
  assert.equal(fresh.revision, old.revision, `${label}: the new run starts at the same revision`);
  const shown = await view(page);
  assert.ok(!shown.cancel && !shown.pitched.length && shown.hand.includes(`card:${first}`), `${label}: the old selection leaked into the new run`);
  await assertCoverage(page, `${label} after restart`);
  await click(page, `[data-object="card:${top}"]`);
  await click(page, `[data-object="card:${alone}"]`);
  await page.waitFor("!document.querySelector('#pitch-perfect-cancel') && !document.querySelector('[aria-disabled=true]')", "sent");
  await sleep(300);
  const sent = (await run(page)).state.history.at(-1)?.action;
  assert.equal(canonical(sent), canonical({ kind: "io-play", card: top, pitch: [alone] }), `${label}: the new run sent another payment`);
  report.push(`${label}: pitched ${first} in preview, restarted (run ${old.runId.slice(0, 8)} -> ${fresh.runId.slice(0, 8)}, both at revision ${fresh.revision}): no selection, ${first} back in the hand; then ${alone} alone sent ${canonical(sent)}`);
}

/** Several moves on one object, and variants left after payment, on Dash I/O's first state. */
async function choices(page, label, report) {
  await page.goto("/pitch-perfect/play/iii-io-56-permission-and-crank");
  await page.waitFor("!!document.querySelector('[data-mark=legal]')", "marks");
  await listen(page);
  const start = await run(page);
  const weapon = start.legalActions.find((a) => a.kind === "weapon");
  await click(page, `[data-object="weapon:${weapon.weapon ?? ""}"]`);
  const moves = await page.evaluate("[...document.querySelectorAll('[aria-labelledby=pitch-perfect-decision] [data-subject]')].map((b) => b.textContent.trim())");
  assert.ok(moves.length >= 2, `${label}: the weapon asks which move`);
  await page.mouse(2, 2, 350);
  await page.shot(`${label}-1-pick-a-move`);
  await clickPanel(page, "#pitch-perfect-cancel");
  report.push(`${label}: the pistol has ${moves.length} moves -> asked first: ${JSON.stringify(moves)}`);
  const boosted = start.legalActions.filter((a) => a.kind === "play" && "boost" in a);
  const card = boosted.find((a) => boosted.filter((b) => b.card === a.card && canonical(b.pitch) === canonical(a.pitch)).length > 1).card;
  const dialog = () => page.evaluate(`(() => { const d = document.querySelector('#pitch-perfect-choices'); if (!d) return null;
    return { title: d.querySelector('h2').textContent, prompt: d.querySelector('[class*=choicesPrompt]').textContent, modal: d.getAttribute('aria-modal'),
      options: [...d.querySelectorAll('[data-option]')].map((b) => b.textContent.trim()), focused: document.activeElement?.dataset.option ?? document.activeElement?.textContent.trim(),
      back: [...d.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Back') }; })()`);
  await click(page, `[data-object="card:${card}"]`);
  let shown = await dialog();
  assert.ok(shown && shown.options.length >= 2 && shown.modal === "true", `${label}: the choices dialog opens`);
  assert.equal(shown.focused, (await page.evaluate("document.querySelector('#pitch-perfect-choices [data-option]').dataset.option")), `${label}: focus on the first option`);
  await page.shot(`${label}-2-dialog`);
  await page.key("Escape");
  assert.equal(await dialog(), null, `${label}: Escape closes the dialog`);
  assert.ok(!(await view(page)).cancel, `${label}: Escape cancels the selection`);
  const back = await page.evaluate("document.activeElement?.dataset.object ?? null");
  await click(page, `[data-object="card:${card}"]`);
  await click(page, "#pitch-perfect-choices-cancel");
  assert.ok(!(await dialog()) && !(await view(page)).cancel, `${label}: the dialog's Cancel clears the selection`);
  assert.deepEqual((await view(page)).requests, [], `${label}: requests while choosing and cancelling`);
  report.push(`${label}: ${start.catalog[start.state.cards[card]].name}: payment settled -> dialog "${shown.title}" asks "${shown.prompt}" ${JSON.stringify(shown.options)}, focus on the first option; Escape and the dialog's Cancel both clear it (focus back on ${back}); requests sent: 0`);
  await click(page, `[data-object="card:${card}"]`);
  const pick = await page.evaluate("[...document.querySelectorAll('#pitch-perfect-choices [data-option]')].at(-1).dataset.action");
  await click(page, "#pitch-perfect-choices li:last-child [data-option]");
  await page.waitFor("!document.querySelector('#pitch-perfect-choices') && !document.querySelector('[aria-disabled=true]')", "sent");
  await sleep(300);
  const sent = (await run(page)).state.history.at(-1)?.action;
  assert.equal(canonical(sent), canonical(JSON.parse(pick)), `${label}: the option sent its action`);
  report.push(`${label}: choosing "${shown.options.at(-1)}" sent ${canonical(sent)}`);

  // Two questions (Ira's Strike in ira-04: a mode, then the card for the bottom of the deck), with Back.
  await page.goto("/pitch-perfect/play/ira-04-strike-fork");
  await page.waitFor("!!document.querySelector('[data-mark=legal]')", "marks");
  const ira = await run(page);
  const moded = ira.legalActions.find((a) => a.mode && a.bottom);
  await click(page, `[data-object="card:${moded.card}"]`);
  if (!(await dialog())) await clickPanel(page, `[aria-labelledby=pitch-perfect-decision] [data-subject="card:${moded.card}"]`);
  const first = await dialog();
  assert.equal(first.prompt, "Choose a mode.");
  assert.equal(first.back, false);
  await click(page, "#pitch-perfect-choices li:first-child [data-option]");
  const second = await dialog();
  assert.equal(second.prompt, "Which card goes on the bottom of your deck?");
  assert.ok(second.back, `${label}: Back offered on the second question`);
  await page.shot(`${label}-3-second-question`);
  await page.evaluate("[...document.querySelectorAll('#pitch-perfect-choices button')].find((b) => b.textContent.trim() === 'Back').click()");
  await sleep(150);
  assert.equal((await dialog()).prompt, "Choose a mode.", `${label}: Back returns to the first question`);
  await click(page, "#pitch-perfect-choices li:last-child [data-option]");
  const target = await page.evaluate("document.querySelector('#pitch-perfect-choices li:first-child [data-option]').dataset.action");
  await click(page, "#pitch-perfect-choices li:first-child [data-option]");
  await page.waitFor("!document.querySelector('#pitch-perfect-choices') && !document.querySelector('[aria-disabled=true]')", "sent");
  await sleep(300);
  const strike = (await run(page)).state.history.at(-1)?.action;
  assert.equal(canonical(strike), canonical(JSON.parse(target)));
  report.push(`${label}: ira-04: "${first.prompt}" ${JSON.stringify(first.options)} -> "${second.prompt}" ${JSON.stringify(second.options)}; Back returned to the mode; the last mode and first card sent ${canonical(strike)}`);
}

/** Keyboard only, on Dash I/O: Tab to a marked card, Enter selects, Escape cancels, Space pitches; the move is sent. */
async function keyboard(page, label, report) {
  await page.goto("/pitch-perfect/play/iii-io-56-permission-and-crank");
  await page.waitFor("!!document.querySelector('[data-mark=legal]')", "marks");
  const start = await run(page);
  const target = start.legalActions.find((a) => a.kind === "play" && a.pitch.length === 1);
  assert.ok(target, `${label}: a card paid by one pitch`);
  const focused = () => page.evaluate("(() => { const e = document.activeElement; return { object: e.dataset.object ?? null, mark: e.dataset.mark ?? null, action: e.dataset.action ?? null, ring: getComputedStyle(e).outlineStyle + ' ' + getComputedStyle(e).outlineWidth, text: e.textContent.trim().slice(0, 40) }; })()");
  await page.evaluate("document.querySelector('#pitch-perfect-decision').focus()");
  const tabTo = async (test, what) => {
    for (let i = 0; i < 60; i++) { await page.key("Tab"); const f = await focused(); if (test(f)) return f; }
    throw new Error(`${label}: Tab never reached ${what}`);
  };
  // The panel comes after the board in reading order? Either way Tab cycles through the page.
  const reached = await tabTo((f) => f.object === `card:${target.card}`, target.card);
  assert.equal(reached.mark, "legal"); assert.equal(reached.ring, "solid 3px");
  await page.key("Enter");
  assert.ok((await view(page)).cancel, `${label}: Enter selects`);
  let escapes = 0;
  while ((await view(page)).cancel && escapes < 3) { await page.key("Escape"); escapes++; }
  assert.ok(!(await view(page)).cancel, `${label}: Escape cancels`);
  assert.equal((await focused()).object, `card:${target.card}`, `${label}: focus stays on the card after Escape`);
  await page.key(" ");
  assert.ok((await view(page)).cancel, `${label}: Space selects`);
  const payer = await tabTo((f) => f.mark === "pay", "a card that can pay");
  await page.key(" ");
  let listed = "";
  if ((await view(page)).cancel) {
    // Variants that differ in something else (boost): the choices dialog takes focus; Tab to the option, Enter.
    const start = await focused();
    assert.ok(start.text && (await page.evaluate("!!document.activeElement.closest('#pitch-perfect-choices')")), `${label}: focus in the dialog`);
    await tabTo((f) => f.action && canonical(JSON.parse(f.action)) === canonical(target), "the option in the dialog");
    await page.key("Enter");
    listed = ", the dialog took focus, Tab to the option, Enter";
  }
  await page.waitFor("!document.querySelector('#pitch-perfect-cancel') && !document.querySelector('[aria-disabled=true]')", "sent");
  await sleep(300);
  const sent = (await run(page)).state.history.at(-1)?.action;
  assert.equal(canonical(sent), canonical(target));
  report.push(`${label}: keyboard only: Tab to ${target.card} (ring ${reached.ring}), Enter selects, Escape ×${escapes} cancels and keeps focus on the card, Space selects, Tab to ${payer.object} (Can pay), Space pitches${listed}; sent ${canonical(sent)}`);
}

/** Turn actions (Stage D): placement, keyboard, waiting during a selection, and Kano's look sent from it. */
async function menu(page, label, report) {
  await page.goto("/pitch-perfect/play/iii-io-56-permission-and-crank");
  await page.waitFor("!!document.querySelector('[data-mark=legal]')", "marks");
  await assertCoverage(page, `${label} start`);
  const place = await page.evaluate(`(() => { const r = (s) => document.querySelector(s).getBoundingClientRect();
    const m = r('[aria-labelledby=pitch-perfect-actions]'), b = r('[class*=boardScroll]'), d = r('[aria-labelledby=pitch-perfect-decision]');
    return { menu: [Math.round(m.left), Math.round(m.top), Math.round(m.width), Math.round(m.height)], gap: Math.round(m.left - b.right), belowDecision: m.top >= d.bottom }; })()`);
  assert.ok(place.gap >= 0, `${label}: Turn actions sits right of the board (gap ${place.gap})`);
  assert.ok(place.belowDecision, `${label}: Turn actions follows the decision panel`);
  await listen(page);
  const focused = () => page.evaluate("(() => { const e = document.activeElement; return { subject: e.dataset.subject ?? null, inMenu: !!e.closest('[aria-labelledby=pitch-perfect-actions]'), ring: getComputedStyle(e).outlineStyle + ' ' + getComputedStyle(e).outlineWidth }; })()");
  await page.evaluate("document.querySelector('#pitch-perfect-decision').focus()");
  let reached = null;
  for (let i = 0; i < 60 && !reached; i++) { await page.key("Tab"); const f = await focused(); if (f.inMenu && f.subject === "finish") reached = f; }
  assert.ok(reached, `${label}: Tab reaches Finish in Turn actions`);
  assert.equal(reached.ring, "solid 3px", `${label}: visible focus ring on the menu entry`);
  await page.shot(`${label}-1-focus`);
  await page.key("Enter");
  await page.waitFor("[...document.querySelectorAll('[role=dialog]')].some((d) => d.textContent.includes('Finish the turn?'))", "the finish confirmation");
  await page.evaluate("[...document.querySelectorAll('[role=dialog] button')].find((b) => b.textContent.trim() === 'Keep playing').click()");
  await sleep(200);
  assert.deepEqual((await view(page)).requests, [], `${label}: Finish from the menu sends nothing before it is confirmed`);
  const start = await run(page);
  assert.equal(start.revision, 0);
  // While a card is selected, the menu's entries wait.
  await click(page, `[data-object="card:c3"]`);
  const waiting = await page.evaluate("(() => { const m = document.querySelector('[aria-labelledby=pitch-perfect-actions]'); return { disabled: [...m.querySelectorAll('[data-subject]')].every((b) => b.getAttribute('aria-disabled') === 'true'), note: m.querySelector('p').textContent }; })()");
  assert.ok(waiting.disabled, `${label}: menu entries wait during a selection`);
  await page.shot(`${label}-2-waiting`);
  await page.evaluate("document.querySelector('[aria-labelledby=pitch-perfect-actions] [data-subject=finish]').click()");
  await sleep(200);
  assert.ok((await view(page)).cancel, `${label}: clicking a waiting entry keeps the selection`);
  assert.ok(!(await page.evaluate("[...document.querySelectorAll('[role=dialog]')].some((d) => d.textContent.includes('Finish the turn?'))")), `${label}: and does not ask to finish`);
  await clickPanel(page, "#pitch-perfect-cancel");
  assert.deepEqual((await view(page)).requests, [], `${label}: requests`);
  report.push(`${label}: Turn actions at ${JSON.stringify(place.menu)} (x, y, w, h), ${place.gap}px right of the board, under the decision panel; Tab reaches Finish (ring ${reached.ring}); Enter asks "Finish the turn?", Keep playing sends nothing; with a card selected the entries wait ("${waiting.note}") and a click on one changes nothing; requests sent: 0`);

  // Kano's look has no card on the board: Tab to it in the menu, Enter sends it.
  await page.goto("/pitch-perfect/play/ii-kano-37-crucible-or-look");
  await page.waitFor("!!document.querySelector('#pitch-perfect-decision')", "play");
  // Follow the certified line by direct play until the look is offered.
  let kano = await run(page), played = 0;
  for (const action of ORACLE["ii-kano-37-crucible-or-look"].trace) {
    if (kano.legalActions.some((a) => a.kind === "look")) break;
    await perform(page, action); played++;
    kano = await run(page);
  }
  assert.ok(kano.legalActions.some((a) => a.kind === "look"), `${label}: Kano offers a look on the certified line`);
  await assertCoverage(page, `${label} kano`);
  await page.evaluate("document.querySelector('#pitch-perfect-decision').focus()");
  let look = null;
  for (let i = 0; i < 60 && !look; i++) { await page.key("Tab"); const f = await focused(); if (f.inMenu && f.subject === "look") look = f; }
  assert.ok(look, `${label}: Tab reaches Kano's look`);
  await page.key("Enter");
  for (const end = Date.now() + 15000; ; await sleep(150)) { const after = await run(page); if (after.revision > kano.revision) { report.push(`${label}: Kano, after ${played} moves of the certified line: Tab to Look in Turn actions (ring ${look.ring}), Enter sent the look (revision ${kano.revision} -> ${after.revision}; look offered after: ${after.legalActions.some((a) => a.kind === "look")}; the top card is now ${after.state.deck[0] ? "face up" : "still face down"})`);
    assert.ok(!after.legalActions.some((a) => a.kind === "look") && after.state.deck[0], `${label}: the look was applied`); break; } if (Date.now() > end) throw new Error(`${label}: the look was not sent`); }
  await page.shot(`${label}-3-kano-look`);
}

/**
 * The information area (Stage E) against the run on screen: placed above the board and clear of it, its progress
 * equal to the damage in the server's view (physical + arcane) and the public threshold, and nothing anywhere on the
 * page or in the run response that gives the certified maximum before the run ends.
 */
async function assertInfo(page, label, puzzleId) {
  const info = await page.evaluate(`(async () => { ${PAGE}
    const run = await current();
    const area = select('[aria-labelledby=pitch-perfect-info]'), board = select('[class*=boardScroll]');
    if (!area) return { missing: true };
    const a = area.getBoundingClientRect(), b = board.getBoundingClientRect();
    return { status: run.status, physical: run.state.physical, arcane: run.state.arcane ?? 0, objective: run.puzzle.objective,
      progress: area.querySelector('[class*=progress]')?.getAttribute('aria-label'), text: area.innerText,
      above: a.bottom <= b.top, overlaps: a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom,
      responseHasMaximum: JSON.stringify(run).includes('"maximum"'), page: document.querySelector('main').innerText,
      log: area.querySelectorAll('[aria-labelledby=pitch-perfect-log] li').length, history: run.state.history.length }; })()`);
  assert.ok(!info.missing, `${label}: the information area is on screen`);
  assert.ok(info.above && !info.overlaps, `${label}: the information area sits above the board, clear of it`);
  const damage = info.physical + info.arcane;
  const threshold = info.objective.type === "MINIMUM_DAMAGE" ? info.objective.threshold : null;
  assert.equal(info.progress, `${info.status === "complete" ? "Final damage" : "Damage so far"}: ${damage}${threshold !== null ? ` of ${threshold}` : ""}`, `${label}: progress`);
  assert.equal(info.log, info.history, `${label}: the log lists every action taken`);
  if (info.status === "active") {
    assert.ok(!info.responseHasMaximum, `${label}: the run response carries no maximum`);
    assert.ok(!/certified maximum|best possible total is \d/i.test(info.page), `${label}: the page names no maximum before the end`);
  }
  return { damage, threshold, objective: info.objective.type, maximum: ORACLE[puzzleId].maximum, text: info.text.replace(/\s+/g, " ") };
}

/**
 * Stage G, on the screen that ends a run: the badge is the server's verdict (`perfect`, then `completed`) and nothing
 * else; the information band reads final and its damage is the result's; the board left as the turn ended carries no
 * marks and no actions, and the real mouse still enlarges its cards.
 */
async function assertResult(page, label) {
  const shown = await page.evaluate(`(async () => { ${PAGE}
    const run = await current();
    const board = select('[role=region][aria-label^=Board]');
    return { status: run.status, result: run.result, badge: select('[data-tone]')?.textContent.trim(), tone: select('[data-tone]')?.dataset.tone,
      boardLabel: board.getAttribute('aria-label'), marks: document.querySelectorAll('[data-mark]').length, buttons: board.querySelectorAll('[role=button]').length,
      decision: !!select('#pitch-perfect-decision'), menu: !!select('[aria-labelledby=pitch-perfect-actions]'),
      progress: select('[aria-labelledby=pitch-perfect-info] [class*=progress]').getAttribute('aria-label'),
      note: select('[aria-labelledby=pitch-perfect-info] [class*=objective] [class*=muted]').textContent,
      sideResult: !!select('aside #pitch-perfect-result'), focused: document.activeElement?.id }; })()`);
  assert.equal(shown.status, "complete");
  const expected = shown.result.perfect ? ["perfect", "Pitch Perfect"] : shown.result.completed ? ["complete", "Turn complete"] : ["missed", "Objective not met"];
  assert.equal(shown.tone, expected[0], `${label}: badge tone from the server's verdict`);
  assert.ok(shown.badge.includes(expected[1]), `${label}: badge "${shown.badge}"`);
  assert.ok(shown.sideResult && shown.focused === "pitch-perfect-result", `${label}: the result sits beside the board, focused`);
  assert.equal(shown.boardLabel, "Board, as the turn ended");
  assert.ok(!shown.marks && !shown.buttons && !shown.decision && !shown.menu, `${label}: the final board is not playable (${JSON.stringify(shown)})`);
  assert.ok(shown.progress.startsWith(`Final damage: ${shown.result.damage}`), `${label}: final damage ${shown.progress} vs the result's ${shown.result.damage}`);
  // Hover-to-enlarge on the final board, with the real mouse, once the lazy card art has loaded: art arriving between
  // measuring the card and moving the pointer shifts the layout under it.
  await page.waitFor("[...document.querySelectorAll('[data-zone] img')].every((img) => img.complete)", "card art", 10_000).catch(() => {});
  // The card is measured only once the page has stopped scrolling: the finish scrolls the result into view smoothly
  // (the site's scroll-behavior), and this check's own scroll can land a frame later; a card measured before either
  // ends is no longer under the pointer.
  await scrollSettled(page);
  const found = await page.evaluate(`(() => { const f = [...document.querySelectorAll('[role=region][aria-label^=Board] figure[data-card-id]')].find((e) => e.getClientRects().length);
    if (!f) return false; f.setAttribute('data-hover-target', ''); f.scrollIntoView({ block: 'center', behavior: 'instant' }); return true; })()`);
  await scrollSettled(page);
  const target = found && await page.evaluate(`(() => { ${CARD_NAME} const f = document.querySelector('[data-hover-target]'); f.removeAttribute('data-hover-target');
    const r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, name: cardName(f) }; })()`);
  assert.ok(target, `${label}: a card on the final board`);
  await page.mouse(target.x, target.y, 600);
  const preview = await page.evaluate("document.querySelector('[role=tooltip][id=pitch-perfect-preview] strong')?.textContent ?? null");
  const under = await page.evaluate(`document.elementFromPoint(${target.x}, ${target.y})?.closest('figure')?.dataset.cardId ?? null`);
  assert.equal(preview, target.name, `${label}: hovering ${target.name} on the final board enlarges it (under the pointer: ${under})`);
  await page.mouse(2, 2, 400);
  return { ...shown, hovered: target.name };
}

/** Resolves once the page has not scrolled for 300ms (a smooth scroll the app started has ended). */
const scrollSettled = (page) => page.evaluate(`(async () => {
  for (let last = scrollY, still = 0, end = Date.now() + 5000; still < 3 && Date.now() < end; ) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    still = scrollY === last ? still + 1 : 0; last = scrollY;
  }
})()`);
/** In the page: a board card's name, from its caption, or from its artwork's alt text for a compact (art-only) card. */
const CARD_NAME = "const cardName = (f) => f.querySelector('figcaption strong')?.textContent.trim() ?? f.querySelector('img')?.alt.replace(/^Artwork: /, '') ?? null;";
/** What each zone shows: its card names, in order (null when the zone is not drawn). */
const zones = (page) => page.evaluate(`(() => { ${CARD_NAME} return Object.fromEntries(["chain", "stack", "graveyard", "arena", "hand"].map((zone) => {
  const e = document.querySelector('[data-zone=' + zone + ']');
  return [zone, e ? [...e.querySelectorAll('figure')].map((f) => cardName(f) ?? f.textContent.trim().slice(0, 30)).concat([...e.querySelectorAll('[class*=stackAbility]')].map((p) => p.firstChild.textContent)) : null];
})); })()`);
const damageSoFar = (page) => page.evaluate("document.querySelector('[aria-labelledby=pitch-perfect-info] [class*=progress]').getAttribute('aria-label')");

/**
 * Stage F1, on real lines: a non-attack never reaches the combat chain; it is in the graveyard (or the arena, for an
 * item) once resolved, drawn in Waiting to resolve while it waits, and what it did shows in the Stage E counters.
 */
async function effects(page, label, report) {
  const name = (state, uid) => state.catalog[state.state.cards[uid]].name;
  // Nimblism (dash-08): a non-attack action that resolves at once; its +3 goes to the next attack.
  await page.goto("/pitch-perfect/play/dash-08-neutralized-pressure");
  await page.waitFor("!!document.querySelector('[data-mark=legal]')", "marks");
  const [nimblism, zero] = ORACLE["dash-08-neutralized-pressure"].trace;
  await perform(page, nimblism);
  let state = await run(page), seen = await zones(page);
  const n = name(state, nimblism.card);
  assert.ok(state.state.graveyard.includes(nimblism.card), `${label}: Nimblism in the server's graveyard`);
  assert.equal(seen.chain.length, 0, `${label}: the chain draws nothing after a non-attack`);
  assert.ok(seen.graveyard.some((text) => text.includes(n.split(" (")[0])), `${label}: Nimblism drawn in the graveyard: ${JSON.stringify(seen.graveyard)}`);
  assert.equal(seen.stack, null);
  const before = await damageSoFar(page);
  await page.shot(`${label}-1-nimblism-graveyard`);
  await perform(page, zero);
  state = await run(page); seen = await zones(page);
  const zeroCard = state.catalog[state.state.cards[zero.card]];
  assert.ok(seen.chain.length === 1 && seen.graveyard.some((text) => text.includes(n.split(" (")[0])), `${label}: the attack on the chain, Nimblism still in the graveyard`);
  const after = await damageSoFar(page);
  assert.equal(after, `Damage so far: ${state.state.physical} of 10`);
  report.push(`${label}: dash-08: ${n} (non-attack) -> graveyard ${JSON.stringify(seen.graveyard)}, chain empty, ${before}; then ${zeroCard.name} (power ${zeroCard.power}, boosted) on the chain -> ${after}: the counters include Nimblism's bonus, unattributed`);

  // A Kano spell (ii-kano-37): it waits on the stack, drawn in Waiting to resolve, then Resolve sends it to the graveyard.
  await page.goto("/pitch-perfect/play/ii-kano-37-crucible-or-look");
  await page.waitFor("!!document.querySelector('#pitch-perfect-decision')", "play");
  for (const action of ORACLE["ii-kano-37-crucible-or-look"].trace) {
    const current = await run(page);
    if (current.legalActions.length === 1 && current.legalActions[0].kind === "look") await perform(page, { kind: "look" });
    await perform(page, action);
    if (action.kind !== "play") continue;
    state = await run(page); seen = await zones(page);
    const spell = name(state, action.card);
    assert.ok(seen.stack && seen.stack.some((text) => text.includes(spell.split(" (")[0])), `${label}: ${spell} drawn in Waiting to resolve: ${JSON.stringify(seen)}`);
    assert.equal(seen.chain.length, 0, `${label}: a waiting spell is not a chain link`);
    assert.ok(!state.state.graveyard.includes(action.card));
    const waiting = await damageSoFar(page);
    await page.shot(`${label}-2-kano-waiting`);
    await perform(page, state.legalActions.find((a) => a.kind === "resolve" && a.banish === false) ?? state.legalActions.find((a) => a.kind === "resolve"));
    const resolved = await run(page); seen = await zones(page);
    assert.equal(seen.stack, null, `${label}: Waiting to resolve is gone once resolved`);
    assert.ok(seen.graveyard.some((text) => text.includes(spell.split(" (")[0])), `${label}: ${spell} in the graveyard`);
    assert.equal(seen.chain.length, 0);
    const dealt = await damageSoFar(page);
    assert.ok(resolved.state.arcane > state.state.arcane, `${label}: the spell dealt arcane damage`);
    await page.shot(`${label}-3-kano-resolved`);
    report.push(`${label}: ii-kano-37: ${spell} (non-attack) -> Waiting to resolve (chain empty, not in the graveyard, ${waiting}); Resolve from Turn actions -> graveyard, arcane ${state.state.arcane} -> ${resolved.state.arcane}, ${dealt}`);
    break;
  }

  // Dash I/O's item (iii-io-56): it waits on the stack, then resolves into the arena.
  await page.goto("/pitch-perfect/play/iii-io-56-permission-and-crank");
  await page.waitFor("!!document.querySelector('[data-mark=legal]')", "marks");
  const [item, crank] = ORACLE["iii-io-56-permission-and-crank"].trace;
  await perform(page, item);
  state = await run(page); seen = await zones(page);
  const forcefield = name(state, item.card);
  assert.ok(seen.stack && seen.stack.some((text) => text.includes(forcefield.split(" (")[0])) && seen.chain.length === 0, `${label}: the item waits in Waiting to resolve: ${JSON.stringify(seen)}`);
  await perform(page, crank);
  seen = await zones(page);
  assert.equal(seen.stack, null);
  assert.ok(seen.arena.some((text) => text.includes(forcefield.split(" (")[0])) && seen.chain.length === 0, `${label}: the item in the arena: ${JSON.stringify(seen)}`);
  report.push(`${label}: iii-io-56: ${forcefield} (item, non-attack) -> Waiting to resolve, chain empty; Resolve -> arena ${JSON.stringify(seen.arena)}`);
}

/**
 * Stage H: takes `action` through the UI with the keyboard only (Tab, then Enter), the same steps `perform` clicks.
 * Every control reached must show a visible focus ring. Returns the steps and the rings seen.
 */
async function byKeyboard(page, action, label) {
  await page.waitFor("!!document.querySelector('#pitch-perfect-decision') && !document.querySelector('[aria-disabled=true]')", "the decision");
  const before = (await run(page)).revision;
  const { object, move } = await page.evaluate(`(() => { ${PAGE} const a = ${JSON.stringify(action)}; return { object: objectKey(a), move: moveKey(a) }; })()`);
  const steps = [], rings = [];
  const reach = async (test, what) => {
    for (let i = 0; i < 150; i++) {
      await page.key("Tab");
      const hit = await page.evaluate(`(() => { ${PAGE} const e = document.activeElement; if (!e || e === document.body || !(${test})) return null;
        const s = getComputedStyle(e); return { ring: s.outlineStyle + ' ' + s.outlineWidth, width: parseFloat(s.outlineWidth), style: s.outlineStyle }; })()`);
      if (hit) {
        assert.ok(hit.style !== "none" && hit.width >= 2, `${label}: no visible focus on ${what} (${hit.ring})`);
        rings.push(hit.ring); steps.push(what); await page.key("Enter"); await sleep(150); return;
      }
    }
    throw new Error(`${label}: Tab never reached ${what}`);
  };
  const board = object && await page.evaluate(`!!document.querySelector('[data-object="${object}"][data-mark=legal]')`);
  if (board) await reach(`e.matches('[data-object="${object}"][data-mark=legal]')`, `board ${object}`);
  else await reach(`e.matches('[aria-labelledby=pitch-perfect-actions] [data-subject="${move}"]')`, `menu ${move}`);
  if (await page.evaluate(`!!document.querySelector('#pitch-perfect-selected') && !!document.querySelector('[aria-labelledby=pitch-perfect-decision] [data-subject="${move}"]')`))
    await reach(`e.matches('[aria-labelledby=pitch-perfect-decision] [data-subject="${move}"]')`, `move ${move}`);
  for (const uid of action.pitch ?? []) await reach(`e.matches('[data-object="card:${uid}"][data-mark=pay]')`, `pitch ${uid}`);
  for (let asked = 0; await page.evaluate("!!document.querySelector('#pitch-perfect-choices')"); asked++) {
    assert.ok(asked < 8, `${label}: the choices dialog does not end`);
    await reach(`e.matches('#pitch-perfect-choices [data-option]') && JSON.parse(e.dataset.actions).some((a) => canonical(a) === canonical(${JSON.stringify(action)}))`, "dialog option");
  }
  if (action.kind === "finish" || action.kind === "terra-finish") {
    await page.waitFor("[...document.querySelectorAll('[role=dialog] button')].some((b) => b.textContent.trim() === 'Finish the turn')", "the finish confirmation");
    await reach("e.closest('[role=dialog]') && e.textContent.trim() === 'Finish the turn'", "confirm");
  }
  for (const end = Date.now() + 20_000; ; await sleep(150)) {
    const after = await run(page);
    if (after.revision > before || after.status !== "active") break;
    assert.ok(Date.now() < end, `${label}: the server did not apply ${canonical(action)}`);
  }
  await page.waitFor("!document.querySelector('[aria-disabled=true]') || !!document.querySelector('#pitch-perfect-result')", "the screen to settle");
  return { steps, rings };
}

/**
 * Stage H: one certified line per objective type, keyboard only from start to result, with a visible focus ring on
 * every control. At the end the result has focus, and the result panel and its links fit the viewport.
 */
async function keyboardPlay(page, label, report) {
  for (const [kind, puzzleId] of PLAYTHROUGHS.slice(0, 3)) {
    await page.goto(`/pitch-perfect/play/${puzzleId}`);
    await page.waitFor("!!document.querySelector('[data-mark=legal]')", "marks");
    await page.evaluate("document.querySelector('#pitch-perfect-decision').focus()");
    const shapes = [], rings = new Set();
    for (const action of ORACLE[puzzleId].trace) {
      const { steps, rings: seen } = await byKeyboard(page, action, `${label} ${kind}`);
      shapes.push(steps.map((step) => step.split(" ")[0]).join("+")); seen.forEach((ring) => rings.add(ring));
    }
    await page.waitFor("!!document.querySelector('#pitch-perfect-result')", "result");
    await sleep(500);
    const end = await page.evaluate(`(() => { const r = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; };
      const panel = document.querySelector('#pitch-perfect-result').closest('section'), links = [...panel.parentElement.querySelectorAll('a, button')].filter((e) => !panel.contains(e));
      return { focused: document.activeElement.id, badge: document.querySelector('[data-tone]').textContent.trim(), panel: r(panel), links: links.map((e) => [e.textContent.trim(), ...r(e)]), height: innerHeight }; })()`);
    await page.shot(`${label}-${kind}`, false);
    assert.equal(end.focused, "pitch-perfect-result", `${label} ${kind}: focus on the result`);
    assert.match(end.badge, /Pitch Perfect/);
    assert.ok([end.panel, ...end.links.map(([, top, bottom]) => [top, bottom])].every(([top, bottom]) => top >= 0 && bottom <= end.height),
      `${label} ${kind}: the result panel and its links fit the viewport ${JSON.stringify(end)}`);
    report.push(`${label}: ${puzzleId} by keyboard only: ${shapes.join(", ")} -> "${end.badge}", focus on the result; rings ${[...rings].join(" / ")}; result panel y ${end.panel.join("–")} of ${end.height}; ${end.links.map(([t, a, b]) => `${t} y ${a}–${b}`).join("; ")}`);
  }
}

/** Stage G: the two other verdicts, by finishing at once (MAXIMUM_DAMAGE: Turn complete; MINIMUM_DAMAGE: not met). */
async function verdicts(page, label, report) {
  for (const puzzleId of ["ira-01-finish-last", "dash-08-neutralized-pressure", "value-arakni-70-pitch-or-infect"]) {
    await page.goto(`/pitch-perfect/play/${puzzleId}`);
    await page.waitFor("!!document.querySelector('[data-mark=legal]')", "marks");
    await perform(page, { kind: "finish" });
    await page.waitFor("!!document.querySelector('#pitch-perfect-result')", "result");
    await sleep(400);
    const shown = await assertResult(page, `${label} ${puzzleId}`);
    await page.shot(`${label}-${puzzleId}`);
    report.push(`${label}: ${puzzleId}, finished at once: badge "${shown.badge}" (perfect=${shown.result.perfect}, completed=${shown.result.completed}); band "${shown.progress}" / "${shown.note}"`);
  }
}

async function playthrough(page, label, puzzleId, tally, report) {
  await page.goto(`/pitch-perfect/play/${puzzleId}`);
  await page.waitFor("!!document.querySelector('#pitch-perfect-decision')", "play");
  let checks = 0;
  const progress = [(await assertInfo(page, `${label} start`, puzzleId)).damage];
  for (const action of ORACLE[puzzleId].trace) {
    const current = await run(page);
    if (current.status === "active" && current.legalActions.length === 1 && current.legalActions[0].kind === "look") {
      await assertCoverage(page, `${label} look`); checks++;
      const look = (await perform(page, { kind: "look" })).map((step) => step.split(" ")[0]).join(" + ");
      tally[look] = (tally[look] ?? 0) + 1;
    }
    await assertCoverage(page, `${label} before ${canonical(action)}`); checks++;
    const steps = await perform(page, action);
    if ((await run(page)).status === "active") progress.push((await assertInfo(page, `${label} after ${canonical(action)}`, puzzleId)).damage);
    const shape = steps.map((step) => step.split(" ")[0]).join(" + ");
    tally[shape] = (tally[shape] ?? 0) + 1;
    if ((action.pitch ?? []).length > 1) tally["multi-card payment"] = (tally["multi-card payment"] ?? 0) + 1;
  }
  await page.waitFor("!!document.querySelector('#pitch-perfect-result')", "result");
  const badge = await page.evaluate("document.querySelector('[data-tone]')?.textContent.trim()");
  assert.match(badge, /Pitch Perfect/i, `${label}: the certified line ends in PITCH PERFECT`);
  const end = await assertInfo(page, `${label} end`, puzzleId);
  const final = await assertResult(page, label);
  report.push(`${label}: result: badge "${final.badge}" from perfect=${final.result.perfect}, completed=${final.result.completed}; band "${final.progress}" / "${final.note}"; board "${final.boardLabel}" with ${final.marks} marks and no actions; hover on ${final.hovered} enlarges it`);
  report.push(`${label}: ${ORACLE[puzzleId].trace.length} actions by direct play, marks equal the legal actions at all ${checks} steps -> ${badge}`);
  report.push(`${label}: information area (${end.objective}${end.threshold !== null ? `, threshold ${end.threshold}` : ""}): damage so far ${JSON.stringify(progress)} while active, ${end.damage} at the end; certified maximum ${end.maximum}, absent from every in-progress response and page`);
  await page.shot(`${label}-result`);
}

/** Board density: puzzles with the graveyard, banished and combat chain zones full, and one with them empty. */
const DENSITY = [
  ["graveyard", "ii-fai-40-draw-the-rupture"], ["banished", "iii-kassai-51-next-weapon-hit"], ["chain", "ii-fai-25-free-at-three"],
  ["banish-play", "kano-13-beyond-one-action"], ["empty", "ira-01-finish-last"],
];
/** The compact zones: art-only thumbnails, enlarged by the shared preview on hover or focus. */
const COMPACT = ["graveyard", "banish", "chain", "head", "chest", "arms", "legs"];
/** The board's height and rows, the compact zones' cards, and whether the whole hand is in sight once the board is. */
const measure = (page) => page.evaluate(`(() => {
  const board = document.querySelector('[role=region][aria-label^=Board]');
  board.scrollIntoView({ block: 'start', behavior: 'instant' });
  const b = board.getBoundingClientRect();
  const hand = [...document.querySelectorAll('[data-zone=hand] figure')].map((f) => f.getBoundingClientRect());
  const cards = (zone) => [...document.querySelectorAll('[data-zone=' + zone + '] figure')];
  return {
    board: Math.round(b.height), rows: getComputedStyle(board).gridTemplateRows.split(' ').map((v) => Math.round(parseFloat(v))),
    counts: { graveyard: cards('graveyard').length, banish: cards('banish').length, chain: cards('chain').length, hand: hand.length },
    handInSight: hand.every((r) => r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth),
    handBottom: hand.length ? Math.round(Math.max(...hand.map((r) => r.bottom)) - b.top) : null,
    compact: ${JSON.stringify(COMPACT)}.flatMap((zone) => cards(zone).map((f) => ({ zone, captioned: !!f.querySelector('figcaption strong'),
      mark: f.dataset.mark ?? null, chip: (() => { const c = f.querySelector('[class*=markChip]'); return c && c.getClientRects().length && getComputedStyle(c).visibility !== 'hidden' ? c.textContent : null; })(),
      chipLines: (() => { const c = f.querySelector('[class*=markChip]'); return c ? Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(c).lineHeight)) : null; })(),
      button: f.getAttribute('role') === 'button', height: Math.round(f.getBoundingClientRect().height) }))),
  };
})()`);

/**
 * Board density: on real certified lines, the board's height at every step (the graveyard, banished and chain zones
 * at their fullest, and a line that leaves them empty). With PITCH_PERFECT_DENSITY_BASELINE set it only measures,
 * for the before figures; otherwise, at every step: the cards of those zones and of equipment are art only; a marked
 * one still says its mark in words and is a button; the whole hand is in sight once the board is; and the real mouse
 * and keyboard focus both open the full card from every compact zone that has a card.
 */
async function density(page, label, report) {
  const baseline = !!process.env.PITCH_PERFECT_DENSITY_BASELINE;
  for (const [name, puzzleId] of DENSITY) {
    await page.goto(`/pitch-perfect/play/${puzzleId}`);
    await page.waitFor("!!document.querySelector('#pitch-perfect-decision')", "play");
    const heights = [], previewed = new Set(), marked = [];
    let fullest = null, tallest = null;
    const check = async (when) => {
      const shown = await measure(page);
      heights.push(shown.board);
      // Two captures, as the player sees them with the board in view: the step where the three zones are fullest with
      // cards still in hand, and the step where the board is tallest.
      const fill = shown.counts.graveyard + shown.counts.banish + shown.counts.chain;
      const capture = async (file) => { await page.mouse(2, 2, 300); await measure(page); await page.shot(file, false); };
      if (shown.counts.hand && (!fullest || fill >= fullest.fill)) { fullest = { ...shown, fill, when }; await capture(`${label}-density-${name}`); }
      if (!tallest || shown.board > tallest.board) { tallest = { ...shown, when }; await capture(`${label}-density-${name}-tallest`); }
      if (baseline) return;
      assert.ok(shown.handInSight, `${label} ${name} ${when}: the whole hand is in sight once the board is (hand ends ${shown.handBottom}px below the board's top)`);
      for (const card of shown.compact) {
        assert.ok(!card.captioned, `${label} ${name} ${when}: a ${card.zone} card still has its caption`);
        if (card.mark) { assert.ok(card.chip, `${label} ${name} ${when}: a marked ${card.zone} card says nothing in words`);
          assert.equal(card.chipLines, 1, `${label} ${name} ${when}: a marked ${card.zone} card's "${card.chip}" is broken over ${card.chipLines} lines`); marked.push(`${card.zone} ${card.mark}: "${card.chip}"${card.button ? ", a button" : ""}`); }
        if (card.mark && card.mark !== "selected") assert.ok(card.button, `${label} ${name} ${when}: a marked ${card.zone} card is not a button`);
      }
      for (const zone of COMPACT.filter((zone) => !previewed.has(zone) && shown.compact.some((card) => card.zone === zone))) {
        await page.waitFor("[...document.querySelectorAll('[data-zone] img')].every((img) => img.complete)", "card art", 10_000).catch(() => {});
        await page.evaluate(`document.querySelector('[data-zone=${zone}] figure').scrollIntoView({ block: 'center', behavior: 'instant' })`);
        await scrollSettled(page);
        const target = await page.evaluate(`(() => { const f = document.querySelector('[data-zone=${zone}] figure');
          const r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, id: f.dataset.cardId }; })()`);
        const expected = await page.evaluate(`(async () => { ${PAGE} const run = await current(); return run.catalog[${JSON.stringify(target.id)}].name; })()`);
        await page.mouse(target.x, target.y, 600);
        const hovered = await page.evaluate("document.querySelector('#pitch-perfect-preview strong')?.textContent ?? null");
        assert.ok(hovered?.startsWith(expected), `${label} ${name}: hovering a ${zone} card enlarges it (${hovered} vs ${expected})`);
        await page.mouse(2, 2, 400);
        let focused = null;
        for (let i = 0; i < 120 && !focused; i++) {
          await page.key("Tab");
          focused = await page.evaluate(`(() => { const e = document.activeElement; if (!e?.closest('[data-zone=${zone}]') || e.tagName !== 'FIGURE') return null;
            const s = getComputedStyle(e); return { ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2, preview: document.querySelector('#pitch-perfect-preview strong')?.textContent ?? null }; })()`);
        }
        assert.ok(focused, `${label} ${name}: Tab reaches a ${zone} card`);
        assert.ok(focused.ring && focused.preview, `${label} ${name}: keyboard focus on a ${zone} card shows a ring and the full card (${JSON.stringify(focused)})`);
        await page.escape();
        await page.evaluate("document.activeElement?.blur()");
        previewed.add(zone);
        report.push(`${label}-density ${name}: ${zone} card: art only; hover and keyboard focus enlarge ${hovered}`);
      }
    };
    await check("at the start");
    for (const action of ORACLE[puzzleId].trace) {
      const current = await run(page);
      if (current.status === "active" && current.legalActions.length === 1 && current.legalActions[0].kind === "look") await perform(page, { kind: "look" });
      await perform(page, action);
      if ((await run(page)).status === "active") await check(`after ${canonical(action)}`);
    }
    await page.waitFor("!!document.querySelector('#pitch-perfect-result')", "result");
    const at = (entry) => `graveyard ${entry.counts.graveyard}, banished ${entry.counts.banish}, chain ${entry.counts.chain}, hand ${entry.counts.hand} -> board ${entry.board}px, rows ${JSON.stringify(entry.rows)}${entry.handBottom !== null ? `, hand ends ${entry.handBottom}px below the board's top` : ""}`;
    report.push(`${label}-density ${name} (${puzzleId}): board height ${Math.min(...heights)}-${Math.max(...heights)}px over ${heights.length} steps; fullest with a hand ${fullest.when}: ${at(fullest)}; tallest ${tallest.when}: ${at(tallest)}${marked.length ? `; marked compact cards: ${[...new Set(marked)].join("; ")}` : ""}`);
  }
}

async function main() {
  const send = await connect();
  const report = [];
  for (const [width, height] of VIEWPORTS) {
    const tally = {};
    for (const [name, step] of [["payment", payment], ["restart", restart], ["choices", choices], ["keyboard", keyboard], ["menu", menu], ["effects", effects], ["verdicts", verdicts], ["keyboard-play", keyboardPlay], ["density", density]].filter(([name]) => !process.env.PITCH_PERFECT_ONLY || name === process.env.PITCH_PERFECT_ONLY)) {
      const page = await openPage(send, `${width}-${name}`, width, height);
      await step(page, `${width}-${name}`, report);
      await page.close();
    }
    for (const [name, puzzleId] of process.env.PITCH_PERFECT_ONLY ? [] : PLAYTHROUGHS) {
      const page = await openPage(send, `${width}-${name}`, width, height);
      await playthrough(page, `${width}-${name}`, puzzleId, tally, report);
      await page.close();
    }
    if (process.env.PITCH_PERFECT_ONLY) continue;
    report.push(`${width}: how the actions were taken: ${JSON.stringify(tally)}`);
    assert.ok(tally.board, `${width}: no action was sent by one click on the board`);
    assert.ok(Object.keys(tally).some((shape) => shape.endsWith("dialog")), `${width}: no action went through the choices dialog`);
    assert.ok(tally["multi-card payment"], `${width}: no payment pitched two cards`);
  }
  console.log(report.join("\n"));
  console.log(`Screenshots: ${OUT}`);
  process.exit(0);
}

main().catch((error) => { console.error(error); process.exit(1); });
