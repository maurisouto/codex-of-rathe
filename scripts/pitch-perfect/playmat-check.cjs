// Pitch Perfect play-screen redesign, Stage A: playmat layout and hover-to-enlarge, checked in a real browser.
// Same prerequisites as browser-playtest.cjs (web on 3100, API, local auth, Chrome on 9333, oracle JSON for the
// five puzzles below). Then: node --experimental-websocket scripts/pitch-perfect/playmat-check.cjs
// At 1280 and 1920 px, for one puzzle per representative hero, it checks that every zone is present once, that no
// zone's painted content overlaps another's, the playmat's relative positions, the empty equipment positions, the
// revealed deck top mounted on the deck, real mouse hover on board cards, and plays the certified line to the end.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const CDP = process.env.PITCH_PERFECT_CDP_URL ?? "http://127.0.0.1:9333";
const APP = process.env.PITCH_PERFECT_APP_URL ?? "http://localhost:3100";
const OUT = process.env.PITCH_PERFECT_SCREENSHOTS ?? "/tmp/pitch-perfect-playmat";
const ORACLE = JSON.parse(fs.readFileSync(process.env.PITCH_PERFECT_ORACLE ?? "/tmp/pitch-perfect-oracle.json", "utf8"));
const VIEWPORTS = [[1280, 900], [1920, 1080]];
const PUZZLES = [
  ["ira", "ira-01-finish-last"], ["dash", "dash-08-neutralized-pressure"], ["arakni", "value-arakni-70-pitch-or-infect"],
  ["dash-io", "iii-io-56-permission-and-crank"], ["kano", "ii-kano-37-crucible-or-look"],
];
const ZONES = ["chain", "head", "chest", "arms", "legs", "arena", "weaponLeft", "hero", "weaponRight", "arsenal", "pitch", "graveyard", "deck", "banish", "hand"];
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

const runState = (page) => page.evaluate(`(async () => {
  const puzzle = location.pathname.split('/').pop();
  const key = Object.keys(sessionStorage).find((entry) => entry.startsWith('pitch-perfect-run:') && entry.endsWith(':' + puzzle));
  const headers = { 'x-guest-id': localStorage.getItem('gac-guest-token') ?? '' };
  return (await fetch('/api/pitch-perfect/runs/' + sessionStorage.getItem(key), { headers })).json();
})()`);

/** Clicks the decision-panel button that sends exactly `action` (the Stage 3 panel, unchanged in Stage A). */
async function choose(page, action) {
  const target = canonical(action);
  await page.waitFor("!!document.querySelector('#pitch-perfect-decision') && !document.querySelector('[data-action][aria-disabled=true]')", "decision ready");
  const clicked = await page.evaluate(`(async () => {
    const canonical = ${canonical.toString()};
    const find = () => [...document.querySelectorAll('[data-action]')].find((button) => canonical(JSON.parse(button.dataset.action)) === ${JSON.stringify(target)});
    if (!find()) { for (const toggle of document.querySelectorAll('[aria-expanded=false][aria-controls^=pitch-perfect-variants]')) toggle.click(); await new Promise((r) => setTimeout(r, 150)); }
    const button = find(); if (!button) return false; button.click(); return true;
  })()`);
  assert.ok(clicked, `no button sends ${target}`);
  if (action.kind === "finish" || action.kind === "terra-finish") {
    await page.waitFor("[...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Finish the turn' && b.closest('[role=dialog],[role=alertdialog],div[role=presentation]'))", "finish confirmation");
    await page.evaluate("[...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Finish the turn').at(-1).click()");
  }
  await page.waitFor("!document.querySelector('[data-action][aria-disabled=true]')", "action applied");
  await sleep(250);
}

/** Layout of the board as painted: each zone's box and the union of everything drawn inside it (transforms included). */
const layout = (page) => page.evaluate(`(() => {
  const box = (r) => ({ left: r.left + scrollX, top: r.top + scrollY, right: r.right + scrollX, bottom: r.bottom + scrollY });
  const zones = {};
  for (const zone of document.querySelectorAll('[data-zone]')) {
    const name = zone.dataset.zone;
    if (zones[name]) { zones[name].duplicate = true; continue; }
    const painted = [zone, ...zone.querySelectorAll('*')].filter((el) => !el.closest('[class*=srOnly]')).map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height);
    const union = painted.reduce((a, r) => ({ left: Math.min(a.left, r.left), top: Math.min(a.top, r.top), right: Math.max(a.right, r.right), bottom: Math.max(a.bottom, r.bottom) }), { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity });
    zones[name] = { box: box(zone.getBoundingClientRect()), painted: box(union), cards: zone.querySelectorAll('figure').length, faceDown: zone.querySelectorAll('[data-face-down]').length, empty: !!zone.querySelector('[class*=emptySlot]'), label: zone.innerText.replace(/\\s+/g, ' ').trim().slice(0, 40) };
  }
  const top = document.querySelector('[data-revealed-top]');
  return { zones, revealedTop: top ? box(top.getBoundingClientRect()) : null, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    boardScroll: (() => { const s = document.querySelector('[class*=boardScroll]'); return s.scrollWidth - s.clientWidth; })() };
})()`);

const overlap = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
const inside = (a, b) => a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;

function checkLayout(view, label, report) {
  const { zones: z } = view;
  assert.deepEqual(Object.keys(z).sort(), [...ZONES].sort(), `${label}: zones present`);
  for (const name of ZONES) assert.ok(!z[name].duplicate, `${label}: ${name} rendered twice`);
  const overlaps = [];
  for (let i = 0; i < ZONES.length; i++) for (let j = i + 1; j < ZONES.length; j++) {
    const [a, b] = [ZONES[i], ZONES[j]];
    if (overlap(z[a].painted, z[b].painted)) overlaps.push(`${a}/${b} ${JSON.stringify([z[a].painted, z[b].painted])}`);
  }
  assert.deepEqual(overlaps, [], `${label}: painted zones overlap`);
  assert.equal(z.chain.faceDown, 0, `${label}: a chain link is drawn face down`);
  for (const slot of ["head", "chest", "arms", "legs"]) assert.ok(z[slot].empty && z[slot].cards === 0, `${label}: ${slot} must be an empty labelled position`);
  const b = (name) => z[name].box;
  assert.ok(b("chain").bottom <= Math.min(...ZONES.slice(1).map((name) => b(name).top)) + 1, `${label}: chain above the board`);
  assert.ok(b("head").bottom <= b("chest").top && b("chest").bottom <= b("legs").top && b("chest").right <= b("arms").left, `${label}: equipment column`);
  assert.ok(b("arms").right <= b("arena").left && b("arena").right <= b("weaponLeft").left && b("arena").top >= b("chain").bottom, `${label}: items/tokens left of the hero group, below the chain`);
  assert.ok(b("weaponLeft").right <= b("hero").left && b("hero").right <= b("weaponRight").left, `${label}: hero between the weapons`);
  assert.ok(b("arsenal").top >= b("hero").bottom && b("arsenal").left < b("hero").right && b("arsenal").right > b("hero").left, `${label}: arsenal under the hero`);
  assert.ok(b("weaponRight").right <= b("pitch").left && b("pitch").right <= b("deck").left, `${label}: pitch left of the deck`);
  assert.ok(b("graveyard").bottom <= b("deck").top && b("deck").bottom <= b("banish").top, `${label}: graveyard / deck / banished`);
  assert.ok(b("hand").top >= Math.max(b("arsenal").bottom, b("legs").bottom, b("banish").bottom) - 1, `${label}: hand at the bottom`);
  assert.equal(view.overflow, 0, `${label}: page overflows horizontally`);
  assert.equal(view.boardScroll, 0, `${label}: board needs horizontal scrolling`);
  if (view.revealedTop) assert.ok(inside(view.revealedTop, { ...b("deck"), top: b("deck").top - 30 }), `${label}: revealed top sits on the deck pile ${JSON.stringify([view.revealedTop, b("deck")])}`);
  report.push(`${label}: 15 zones, no painted overlap, positions ok, equipment empty, overflow 0${z.chain.cards ? `, chain shows ${z.chain.cards} card(s) face up` : ""}${view.revealedTop ? ", revealed top on the deck pile" : ""}`);
}

/** Moves the real mouse onto a board card and checks the enlarged preview. */
async function hover(page, selector, label, report) {
  const target = await page.evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null;
    el.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 40), rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom }, id: el.dataset.cardId }; })()`);
  assert.ok(target, `${label}: ${selector} not found`);
  await page.mouse(target.x, target.y);
  const preview = await page.evaluate(`(() => { const p = document.querySelector('[role=tooltip][id=pitch-perfect-preview]'); if (!p) return null;
    const r = p.getBoundingClientRect(); const text = p.querySelector('[class*=cardText]');
    return { rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom }, font: parseFloat(getComputedStyle(text).fontSize), lineHeight: getComputedStyle(text).lineHeight,
      text: p.innerText.replace(/\\s+/g, ' ').slice(0, 160), name: p.querySelector('strong')?.textContent, vw: innerWidth, vh: innerHeight, artWidth: p.querySelector('[class*=cardArt]').getBoundingClientRect().width }; })()`);
  assert.ok(preview, `${label}: no preview on hover`);
  assert.ok(preview.rect.left >= 0 && preview.rect.top >= 0 && preview.rect.right <= preview.vw && preview.rect.bottom <= preview.vh, `${label}: preview leaves the viewport`);
  assert.ok(!overlap(preview.rect, target.rect), `${label}: preview covers the hovered card`);
  assert.ok(preview.font >= 15, `${label}: preview text ${preview.font}px`);
  report.push(`${label}: hover ${target.id} -> preview "${preview.name}", text ${preview.font}px/${preview.lineHeight}, art ${Math.round(preview.artWidth)}px wide, inside the viewport, clear of the card`);
  await page.shot(`${label}-hover`, false);

  // WCAG 1.4.13. Hoverable: the pointer travels from the card onto the preview and rests there; it stays open.
  const open = () => page.evaluate("document.querySelector('#pitch-perfect-preview')?.querySelector('strong')?.textContent ?? null");
  const y = Math.max(preview.rect.top + 20, Math.min(target.y, preview.rect.bottom - 20));
  const x = (preview.rect.left + preview.rect.right) / 2;
  for (let step = 1; step <= 8; step++) await page.mouse(target.x + ((x - target.x) * step) / 8, target.y + ((y - target.y) * step) / 8, 30);
  await sleep(500);
  assert.equal(await open(), preview.name, `${label}: preview closed while the pointer moved onto it`);
  await page.mouse(1, 1, 450);
  assert.equal(await open(), null, `${label}: preview stays after the pointer leaves the card and the preview`);
  // Persistent: blur does not close it while the pointer is on the card.
  await page.evaluate(`document.querySelector(${JSON.stringify(selector)}).focus({ preventScroll: true })`);
  await page.mouse(target.x, target.y);
  await page.evaluate("document.activeElement.blur()");
  await sleep(300);
  assert.equal(await open(), preview.name, `${label}: blur closed the preview with the pointer still on the card`);
  // Dismissible: Escape closes it with nothing focused.
  assert.equal(await page.evaluate("document.activeElement === document.body"), true);
  await page.escape();
  assert.equal(await open(), null, `${label}: Escape without focus left the preview open`);
  await page.mouse(1, 1, 450);
  report.push(`${label}: preview beside the card (${Math.round(preview.rect.left)}-${Math.round(preview.rect.right)} px vs card ${Math.round(target.rect.left)}-${Math.round(target.rect.right)}), stays open card -> preview, closes on leave, survives blur under the pointer, Escape closes it unfocused`);
}

/** Escape while hover intent is about to switch to a neighbouring card: nothing reopens afterwards. */
async function escapeDuringSwitch(page, label, report) {
  const cards = await page.evaluate(`[...document.querySelectorAll('[data-zone=hand] figure')].slice(0, 2).map((el) => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 30 }; })`);
  if (cards.length < 2) return;
  const open = () => page.evaluate("document.querySelector('#pitch-perfect-preview strong')?.textContent ?? null");
  await page.mouse(cards[0].x, cards[0].y);
  const first = await open();
  await page.mouse(cards[1].x, cards[1].y, 20);
  await page.escape();
  assert.equal(await open(), null, `${label}: Escape left the preview open`);
  await sleep(600);
  assert.equal(await open(), null, `${label}: a pending switch reopened the preview after Escape`);
  report.push(`${label}: Escape during a pending switch from ${first} to the next card closes it, nothing reopens after 600 ms`);
  await page.mouse(1, 1, 450);
}

async function main() {
  const send = await connect();
  const report = [];
  for (const [width, height] of VIEWPORTS) {
    for (const [hero, puzzleId] of PUZZLES) {
      const label = `${width}-${hero}`;
      const page = await openPage(send, label, width, height);
      await page.goto(`/pitch-perfect/play/${puzzleId}`);
      await page.waitFor("!!document.querySelector('#pitch-perfect-decision') && !!document.querySelector('[data-zone=hand]')", "board");
      await sleep(600);
      checkLayout(await layout(page), `${label} start`, report);
      await page.shot(`${label}-start`);
      await hover(page, "[data-zone=hand] figure", `${label} hand`, report);
      await escapeDuringSwitch(page, `${label} hand`, report);
      if (width === 1280) await hover(page, "[data-zone=hero] figure", `${label} hero`, report);
      if (hero === "dash-io") await hover(page, "[data-revealed-top] figure", `${label} deck top`, report);
      for (const action of ORACLE[puzzleId].trace) {
        const run = await runState(page);
        if (run.status === "active" && run.legalActions.length === 1 && run.legalActions[0].kind === "look") {
          await choose(page, { kind: "look" });
          const view = await layout(page);
          assert.ok(view.revealedTop, `${label}: Kano's look shows the top card on the deck`);
          checkLayout(view, `${label} after look`, report);
          await page.shot(`${label}-after-look`);
        }
        await choose(page, action);
        const view = await layout(page);
        if ((await runState(page)).status === "active") checkLayout(view, `${label} after ${action.kind}`, report);
        if (view.zones.chain.cards && action.kind === "weapon") await page.shot(`${label}-weapon-on-chain`);
      }
      await page.waitFor("!!document.querySelector('#pitch-perfect-result')", "result");
      const badge = await page.evaluate("document.querySelector('#pitch-perfect-result').closest('section').querySelector('h2').textContent.trim()");
      report.push(`${label}: played the certified line to the end -> ${badge}`);
      await page.shot(`${label}-result`);
      await page.close();
    }
  }
  console.log([...new Set(report)].join("\n"));
  console.log(`Screenshots: ${OUT}`);
  process.exit(0);
}

main().catch((error) => { console.error(error); process.exit(1); });
