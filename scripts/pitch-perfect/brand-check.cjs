// Pitch Perfect Stage 4 identity checks in a real browser (same prerequisites as browser-playtest.cjs).
// Then: node --experimental-websocket scripts/pitch-perfect/brand-check.cjs
// - Codex hub: 8 tiles, the Pitch Perfect tile, no horizontal overflow at 390 and 1280.
// - Contrast measured on the rendered pixels: for each element the text (or the border, stripe or dot) is hidden,
//   the exact region behind it is captured, and the worst ratio against every backdrop pixel must reach 4.5:1 for
//   text (3:1 for 24 px, or 18.66 px bold) and 3:1 for borders, pitch stripes and dots.
// - Face-down deck positions carry no pitch colour; revealed and pitched cards carry the stripe and chip.
// - Tab icons, logo alt text, and the Ivory focus ring.
// - Stage H, at 390, 1280 and 1920: the leaderboard too; on desktop, the board's other states together: the choices
//   dialog, a Turn actions entry waiting to resolve, the looks note, the waiting note during payment, and both
//   finish-at-once results beside the final board (caption, final note, explanation, score, links).
// - The PITCH PERFECT shine, paused across its sweep: it must never cover the letters, and the badge text must keep
//   its contrast at every point. Reaching PITCH PERFECT uses ira-01's certified trace from the oracle file
//   (see browser-playtest.cjs for how to write /tmp/pitch-perfect-oracle.json).
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { perform, PAGE } = require("./direct-play.cjs");

const CDP = process.env.PITCH_PERFECT_CDP_URL ?? "http://127.0.0.1:9333";
const APP = process.env.PITCH_PERFECT_APP_URL ?? "http://localhost:3100";
const OUT = process.env.PITCH_PERFECT_SCREENSHOTS ?? "/tmp/pitch-perfect-brand";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
fs.mkdirSync(OUT, { recursive: true });

const sharp = require(path.join(__dirname, "../../node_modules/sharp"));
const mix = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);
const luminance = ([r, g, b]) => {
  const channel = (value) => { const c = value / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const over = (top, bottom) => mix(bottom, top.slice(0, 3), top[3]);

const MEASURE_CSS = `
[data-pp-measure=text][data-pp-measure],[data-pp-measure=text][data-pp-measure] *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;border-color:transparent!important;transition:none!important}
[data-pp-measure=text][data-pp-measure] img,[data-pp-measure=text][data-pp-measure] *::before,[data-pp-measure=text][data-pp-measure] *::after,[data-pp-measure=text][data-pp-measure]::before,[data-pp-measure=text][data-pp-measure]::after{visibility:hidden!important}
[data-pp-measure=textOnly][data-pp-measure]{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}
[data-pp-measure=borderTopColor][data-pp-measure]{border-top-color:transparent!important;transition:none!important}
[data-pp-measure=borderLeftColor][data-pp-measure]{border-left-color:transparent!important;transition:none!important}
[data-pp-measure=pseudo][data-pp-measure]::before{visibility:hidden!important}`;

/** In the page: marks the element, and returns its colour, size class and the region to capture. */
const PREPARE = `((check) => {
  if (!document.getElementById('pp-measure')) document.head.append(Object.assign(document.createElement('style'), { id: 'pp-measure', textContent: ${JSON.stringify(MEASURE_CSS)} }));
  // A previous measurement's restored colours may still be transitioning back; settle them before reading.
  document.getAnimations().filter((animation) => animation instanceof CSSTransition).forEach((animation) => animation.finish());
  const element = [...document.querySelectorAll(check.selector)].find((e) => e.getClientRects().length);
  if (!element) return null;
  element.scrollIntoView({ block: 'center', behavior: 'instant' });
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const parse = (value) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = 'rgba(0,0,0,0)'; ctx.fillStyle = value; ctx.fillRect(0, 0, 1, 1); const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
  const style = getComputedStyle(element);
  const property = check.property ?? 'color';
  let fg, rect, mode;
  if (check.pseudo) {
    fg = parse(getComputedStyle(element, '::before').backgroundColor); mode = 'pseudo';
    const box = element.getBoundingClientRect(); const size = parseFloat(getComputedStyle(element, '::before').width);
    rect = { x: box.x, y: box.y + (box.height - size) / 2, width: size, height: size };
  } else if (property === 'color') {
    // keepPseudo: hide only the letters, so a ::before/::after layer (the badge shine) stays in the measured backdrop.
    // labelBefore: the element's ::before text (a stacked table's column label) is what is measured.
    fg = parse(check.labelBefore ? getComputedStyle(element, '::before').color : style.color); mode = check.keepPseudo ? 'textOnly' : 'text';
    const range = document.createRange(); range.selectNodeContents(element); rect = range.getBoundingClientRect();
  } else {
    fg = parse(style[property]); mode = property;
    const box = element.getBoundingClientRect();
    rect = property === 'borderLeftColor' ? { x: box.x, y: box.y + 8, width: parseFloat(style.borderLeftWidth), height: box.height - 16 }
      : { x: box.x + 8, y: box.y, width: box.width - 16, height: parseFloat(style.borderTopWidth) };
  }
  element.setAttribute('data-pp-measure', mode);
  // An inline !important declaration outranks any stylesheet's, including a tile's own !important border colour.
  if (mode.startsWith('border')) { element.style.setProperty('transition', 'none', 'important'); element.style.setProperty(mode === 'borderTopColor' ? 'border-top-color' : 'border-left-color', 'transparent', 'important'); }
  // Only what is on screen can be captured: clamp the region to the viewport.
  const x0 = Math.max(rect.x, 0), y0 = Math.max(rect.y, 0), x1 = Math.min(rect.x + rect.width, innerWidth), y1 = Math.min(rect.y + rect.height, innerHeight);
  rect = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  const fontSize = parseFloat(style.fontSize), bold = Number(style.fontWeight) >= 700;
  return { fg, large: fontSize >= 24 || (bold && fontSize >= 18.66), clip: { x: rect.x + scrollX, y: rect.y + scrollY, width: Math.max(1, rect.width), height: Math.max(1, rect.height), scale: 1 } };
})`;

async function main() {
  const { webSocketDebuggerUrl } = await (await fetch(`${CDP}/json/version`)).json();
  const ws = new WebSocket(webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  ws.onclose = () => { console.error("DevTools connection closed."); process.exit(1); };
  let next = 0; const pending = new Map();
  ws.onmessage = ({ data }) => {
    const message = JSON.parse(data); const entry = message.id && pending.get(message.id);
    if (entry) { pending.delete(message.id); message.error ? entry.reject(new Error(message.error.message)) : entry.resolve(message.result); }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++next; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const { browserContextId } = await send("Target.createBrowserContext");
  const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Runtime.enable", {}, sessionId);
  await send("Emulation.setFocusEmulationEnabled", { enabled: true }, sessionId);
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? expression);
    return result.result.value;
  };
  const waitFor = async (expression, label) => {
    for (const end = Date.now() + 30_000; Date.now() < end; await sleep(120)) if (await evaluate(expression).catch(() => false)) return;
    throw new Error(`Timed out waiting for ${label}.`);
  };
  const goto = async (url) => { await send("Page.navigate", { url: APP + url }, sessionId); await sleep(500); await waitFor("document.readyState === 'complete' && !document.body.innerText.includes('Loading your session')", url); await sleep(600); };
  const viewport = (width, height, mobile) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }, sessionId);
  const shot = async (file, full = true) => {
    const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 88, captureBeyondViewport: full }, sessionId);
    fs.writeFileSync(path.join(OUT, `${file}.jpg`), Buffer.from(data, "base64"));
  };
  const overflow = () => evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth");
  const report = [];
  const failures = [];
  const contrast = async (where, checks) => {
    for (const check of checks) {
      const item = await evaluate(`${PREPARE}(${JSON.stringify(check)})`);
      if (!item) { assert.ok(check.optional, `${where}: ${check.label} not rendered`); continue; }
      await sleep(120);
      const { data } = await send("Page.captureScreenshot", { format: "png", clip: item.clip, captureBeyondViewport: false }, sessionId)
        .catch((error) => { throw new Error(`${where} · ${check.label}: ${error.message} ${JSON.stringify(item.clip)}`); });
      await evaluate("document.querySelectorAll('[data-pp-measure]').forEach((e) => { e.removeAttribute('data-pp-measure'); ['transition', 'border-top-color', 'border-left-color'].forEach((p) => e.style.removeProperty(p)); })");
      const { data: pixels, info } = await sharp(Buffer.from(data, "base64")).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      let worst = Infinity, lightest = 0, darkest = 1;
      for (let index = 0; index < pixels.length; index += info.channels) {
        const backdrop = [pixels[index], pixels[index + 1], pixels[index + 2]];
        worst = Math.min(worst, ratio(over(item.fg, backdrop), backdrop));
        const l = luminance(backdrop); lightest = Math.max(lightest, l); darkest = Math.min(darkest, l);
      }
      const need = check.need ?? (item.large ? 3 : 4.5);
      report.push(`  ${worst >= need ? "ok  " : "FAIL"} ${where} · ${check.label}: ${worst.toFixed(2)}:1 (needs ${need}; ${info.width}×${info.height} px, backdrop luminance ${darkest.toFixed(3)}–${lightest.toFixed(3)})`);
      if (worst < need) failures.push(`${where} · ${check.label}: ${worst.toFixed(2)} < ${need}`);
    }
  };

  for (const [name, width, height, mobile] of [["mobile", 390, 844, true], ["desktop", 1280, 900, false], ["wide", 1920, 1080, false]]) {
    await viewport(width, height, mobile);
    // Hub
    await goto("/");
    const tiles = await evaluate("document.querySelectorAll('[data-hub-cta]').length");
    assert.equal(tiles, 8);
    const tile = await evaluate("(() => { const a = [...document.querySelectorAll('[data-hub-cta] , a[data-hub-cta]')].find((e) => e.textContent.includes('Pitch Perfect')); const link = a.tagName === 'A' ? a : a.querySelector('a'); return { href: link.getAttribute('href'), target: link.target, h3: a.closest('[class*=hubTile]').querySelector('h3').textContent }; })()");
    assert.deepEqual(tile, { href: "/pitch-perfect", target: "_blank", h3: "Pitch Perfect" });
    assert.equal(await overflow(), 0);
    report.push(`${name} hub: ${tiles} tiles, Pitch Perfect tile ${JSON.stringify(tile)}, overflow 0`);
    await evaluate("document.querySelector('[class*=hubTile] h3')?.closest('[class*=hubTile]') && [...document.querySelectorAll('h3')].find((h) => h.textContent === 'Pitch Perfect').scrollIntoView({ block: 'center' })");
    await shot(`${name}-hub`);
    await contrast(`${name} hub tile`, [
      { label: "title (Gold)", selector: "[class*=pitch-perfect-module][class*=hubTile] h3.font-codex" },
      { label: "description (Ivory-dim)", selector: "[class*=pitch-perfect-module][class*=hubTile] p" },
      { label: "CTA text (Ivory)", selector: "[class*=pitch-perfect-module][class*=hubTile] [data-hub-cta]" },
      { label: "CTA border (Gold)", selector: "[class*=pitch-perfect-module][class*=hubTile] [data-hub-cta]", property: "borderTopColor", need: 3 },
    ]);

    // Catalog
    await goto("/pitch-perfect");
    await waitFor("document.querySelectorAll('[data-puzzle-id]').length === 71", "catalog");
    const hero = await evaluate("(() => { const img = document.querySelector('h1 img'); return { alt: img.alt, width: Math.round(img.getBoundingClientRect().width), src: img.currentSrc.includes('logo-hero') }; })()");
    assert.equal(hero.alt, "Pitch Perfect"); assert.equal(hero.width, mobile ? 260 : 400); assert.ok(hero.src);
    const icons = await evaluate("[...document.querySelectorAll('link[rel~=icon], link[rel=apple-touch-icon]')].map((l) => l.rel + ' ' + l.getAttribute('href').split('?')[0])");
    assert.ok(icons.some((entry) => entry.endsWith("/design/pitch-perfect/icon-32.png")));
    assert.ok(icons.some((entry) => entry.startsWith("apple-touch-icon") && entry.endsWith("/design/pitch-perfect/icon-180.png")));
    const header = await evaluate("(() => { const brand = document.querySelector('header a[href=\"/pitch-perfect\"]'); const img = brand.querySelector('img'); return { name: brand.textContent.trim(), alt: img.alt, height: Math.round(img.getBoundingClientRect().height) }; })()");
    assert.deepEqual(header, { name: "Pitch Perfect", alt: "", height: mobile ? 36 : 40 });
    assert.equal(await overflow(), 0);
    report.push(`${name} catalog: hero logo ${JSON.stringify(hero)}; header mark ${JSON.stringify(header)}; icons ${JSON.stringify(icons)}; overflow 0`);
    await shot(`${name}-catalog-hero`, false);
    await contrast(`${name} catalog`, [
      { label: "header nav (Ivory-dim)", selector: "header nav a:not([aria-current])", optional: true },
      { label: "eyebrow (Gold)", selector: "[class*=eyebrow]" },
      { label: "lead (Ivory-dim)", selector: "[class*=heroLead]" },
      { label: "h2 (Gold)", selector: "main h2" },
      { label: "puzzle h3 (Ivory)", selector: "[data-puzzle-id] h3" },
      { label: "tag (Ivory)", selector: "[data-puzzle-id] [class*=tag]" },
      { label: "select border (Gold 55%)", selector: "select", property: "borderTopColor", need: 3 },
      { label: "Start puzzle text", selector: "[data-puzzle-id] a[class*=actionButton]" },
      { label: "Start puzzle border (Gold 55%)", selector: "[data-puzzle-id] a[class*=actionButton]", property: "borderTopColor", need: 3 },
    ]);

    // Help masthead
    await goto("/pitch-perfect/help");
    const masthead = await evaluate("(() => { const img = document.querySelector('main img[class*=masthead]'); return { alt: img.alt, width: Math.round(img.getBoundingClientRect().width), h1: document.querySelector('main h1').textContent }; })()");
    assert.deepEqual(masthead, { alt: "", width: mobile ? 260 : 360, h1: "How to play" });
    assert.equal(await overflow(), 0);
    report.push(`${name} help: masthead ${JSON.stringify(masthead)}, overflow 0`);
    await shot(`${name}-help-masthead`, false);

    // Leaderboard (Stage H): the route still reads and fits at every width.
    await goto("/pitch-perfect/leaderboard");
    await waitFor("!document.querySelector('[role=status]')", "leaderboard");
    assert.equal(await overflow(), 0);
    report.push(`${name} leaderboard: overflow 0`);
    await shot(`${name}-leaderboard`, false);
    await contrast(`${name} leaderboard`, [
      { label: "eyebrow (Gold)", selector: "main [class*=eyebrow]" },
      { label: "h1 (Gold)", selector: "main h1" },
      { label: "note (Ivory-dim)", selector: "main p[class*=muted]" },
      // Below 700px the header row is visually hidden and each cell carries its column as a ::before label.
      mobile ? { label: "row label (Ivory-dim, ::before)", selector: "main td[data-label]", labelBefore: true, optional: true }
        : { label: "column header (Ivory-dim)", selector: "main th", optional: true },
      { label: "row text", selector: "main td", optional: true },
    ]);

    // Play: a revealed top card and a face-down position, then a pitched card.
    // A fresh guest and run per viewport: the tab would otherwise resume the previous viewport's run, already played.
    await evaluate("sessionStorage.clear(); localStorage.removeItem('gac-guest-token')");
    await goto("/pitch-perfect/play/iii-io-56-permission-and-crank");
    await waitFor("!!document.querySelector('#pitch-perfect-decision')", "play");
    const before = await evaluate(`(() => {
      const backs = [...document.querySelectorAll('[data-face-down]')];
      return backs.map((back) => { const s = getComputedStyle(back), b = getComputedStyle(back, '::before');
        return { text: back.innerText.replace(/\\s+/g, ' '), hasPitchAttr: back.hasAttribute('data-pitch') || !!back.closest('[data-pitch]'), border: s.borderTopColor, borderLeft: s.borderLeftColor, background: s.backgroundColor, star: b.backgroundColor, shadow: s.boxShadow }; });
    })()`);
    assert.equal(before.length, 1);
    const pitchColours = ["rgb(210, 91, 85)", "rgb(229, 191, 87)", "rgb(86, 141, 206)"];
    for (const back of before) {
      assert.equal(back.hasPitchAttr, false);
      for (const value of [back.border, back.borderLeft, back.background, back.star, back.shadow]) assert.ok(!pitchColours.some((colour) => value.includes(colour)), `face-down back uses a pitch colour: ${value}`);
    }
    report.push(`${name} play: face-down back ${JSON.stringify(before[0])} — no pitch colour`);
    const revealed = await evaluate("(() => { const li = [...document.querySelectorAll('ol[aria-label=\"Deck, top first\"] > li')][0]; const card = document.querySelector('[data-zone=deck] [data-revealed-top] figure'); return { label: li.getAttribute('aria-label'), pitch: card.dataset.pitch, stripe: getComputedStyle(card.querySelector('figcaption')).borderTopColor, chip: card.querySelector('[data-pitch]')?.textContent }; })()");
    assert.deepEqual(revealed, { label: "Position 1: Mini Forcefield (Red), revealed", pitch: "1", stripe: "rgb(210, 91, 85)", chip: "Pitch 1 (Red)" });
    report.push(`${name} play: revealed top ${JSON.stringify(revealed)}`);
    // Direct play (play-screen Stage B): the board marks, then load the pistol: select it, pick Load, pitch the card.
    await contrast(`${name} play: marks`, [
      { label: "Playable chip (Ivory)", selector: "[data-zone=hand] [data-mark=legal] [class*=markChip]" },
      { label: "Playable chip border (green)", selector: "[data-zone=hand] [data-mark=legal] [class*=markChip]", property: "borderTopColor", need: 3 },
    ]);
    const load = await evaluate(`(async () => { ${PAGE} return (await current()).legalActions.find((a) => a.kind === 'weapon' && a.ability === 'load' && a.pitch.length); })()`);
    await evaluate(`document.querySelector('[data-object="weapon:${load.weapon}"]').click()`);
    await waitFor("!!document.querySelector('[aria-labelledby=pitch-perfect-decision] [data-subject^=weapon]')", "the pistol's moves");
    await contrast(`${name} play: pick a move`, [
      { label: "selection heading", selector: "#pitch-perfect-selected" },
      { label: "selection text (Ivory)", selector: "[class*=selection] > p" },
      { label: "move text (Ivory)", selector: "[aria-labelledby=pitch-perfect-decision] button[data-subject]" },
      { label: "move border (Gold 55%)", selector: "[aria-labelledby=pitch-perfect-decision] button[data-subject]", property: "borderTopColor", need: 3 },
      { label: "verb chip (Gold)", selector: "[aria-labelledby=pitch-perfect-decision] button[data-subject] [class*=verb]" },
      { label: "Cancel (Ivory)", selector: "#pitch-perfect-cancel" },
      { label: "Selected chip (Obsidian on green)", selector: "[data-mark=selected] [class*=markChip]" },
    ]);
    await evaluate(`document.querySelector('[aria-labelledby=pitch-perfect-decision] [data-subject="weapon:${load.weapon}:load"]').click()`);
    await waitFor("!!document.querySelector('[data-mark=pay]')", "Can pay");
    await contrast(`${name} play: pay`, [
      { label: "Turn actions waiting note (Ivory-dim)", selector: "#pitch-perfect-actions-note" },
      { label: "Can pay chip (Ivory)", selector: "[data-mark=pay] [class*=markChip]" },
      { label: "Can pay chip border (Gold)", selector: "[data-mark=pay] [class*=markChip]", property: "borderTopColor", need: 3 },
    ]);
    await shot(`${name}-play-pay`);
    await evaluate(`document.querySelector('[data-object="card:${load.pitch[0]}"][data-mark=pay]').click()`);
    await waitFor("!!document.querySelector('[data-zone=pitch] figure')", "pitched card");
    await sleep(300);
    const pitched = await evaluate("(() => { const card = document.querySelector('[data-zone=pitch] figure'); return { name: card.querySelector('strong').textContent, stripe: getComputedStyle(card.querySelector('figcaption')).borderTopColor, chip: card.querySelector('[data-pitch]').textContent }; })()");
    report.push(`${name} play: pitched ${JSON.stringify(pitched)}`);
    assert.equal(await overflow(), 0);
    await shot(`${name}-play-pitched-and-face-down`);
    await contrast(`${name} play`, [
      { label: "hero ability text (Ivory)", selector: "[class*=heroAbility] [class*=cardText]" },
      { label: "stat label (Ivory-dim)", selector: "[class*=stat] span" },
      { label: "Resources number (Gold, mono)", selector: "[data-stat=resources] strong" },
      { label: "stat number (Ivory, mono)", selector: "[class*=stat]:not([data-stat]) strong" },
      { label: "decision h2 (Gold)", selector: "#pitch-perfect-decision" },
      { label: "objective eyebrow (Gold)", selector: "[class*=objective] [class*=eyebrow]" },
      { label: "objective text (Ivory)", selector: "[class*=objectiveText]" },
      { label: "progress number (Ivory, mono)", selector: "[class*=progress] strong" },
      { label: "progress note (Ivory-dim)", selector: "[class*=objective] [class*=muted]" },
      { label: "log heading (Gold)", selector: "#pitch-perfect-log" },
      { label: "Turn actions h2 (Gold)", selector: "#pitch-perfect-actions" },
      { label: "Turn actions entry text (Ivory)", selector: "[aria-labelledby=pitch-perfect-actions] button[data-subject]" },
      { label: "Turn actions note (Ivory-dim)", selector: "#pitch-perfect-actions-note" },
      { label: "Finish border (Ivory)", selector: "button[data-subject][data-kind=finish]", property: "borderTopColor", need: 3 },
      { label: "resource counter number (Ivory)", selector: "[data-zone=pitch] [class*=resourceCounter] strong" },
      { label: "resource counter label (Ivory-dim)", selector: "[data-zone=pitch] [class*=resourceCounter] span" },
      { label: "zone label (Gold)", selector: "[data-zone] [class*=zoneLabel]" },
      { label: "empty position label (Ivory-dim)", selector: "[data-zone=head] [class*=emptySlot] span" },
      // Board cards are measured where they sit square (the pitch zone, a one-card hand): the revealed deck top is
      // tilted and the fanned hand is rotated, so a pixel box around them would sample neighbouring art.
      { label: "board card name (Ivory)", selector: "[data-zone=pitch] figure figcaption strong" },
      { label: "board card note (Ivory-dim)", selector: "[data-zone=weaponLeft] figure figcaption small" },
      { label: "symbol (Gold)", selector: "[class*=symbol]" },
      { label: "Red stripe", selector: "[data-zone=pitch] figure[data-pitch='1'] figcaption", property: "borderTopColor", need: 3 },
      { label: "Blue stripe", selector: "[data-zone=hand] figure[data-pitch='3'] figcaption", property: "borderTopColor", need: 3 },
      { label: "Red dot", selector: "[data-zone=pitch] figure [data-pitch='1']", pseudo: "::before", property: "backgroundColor", need: 3 },
      { label: "Blue dot", selector: "[data-zone=hand] figure [data-pitch='3']", pseudo: "::before", property: "backgroundColor", need: 3 },
    ]);

    // Enlarged card (hover or focus): the same identity, at reading size.
    await evaluate("document.querySelector('figure[data-pitch=\"3\"]').focus()");
    await waitFor("!!document.querySelector('#pitch-perfect-preview')", "card preview");
    await contrast(`${name} card preview`, [
      { label: "preview name (Gold)", selector: "#pitch-perfect-preview [class*=cardBody] strong" },
      { label: "preview meta (Ivory-dim)", selector: "#pitch-perfect-preview [class*=cardMeta]" },
      { label: "preview text (Ivory)", selector: "#pitch-perfect-preview [class*=cardText]" },
      { label: "preview Blue dot", selector: "#pitch-perfect-preview span[data-pitch='3']", pseudo: "::before", property: "backgroundColor", need: 3 },
    ]);
    const cardRing = await evaluate("(() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.outlineOffset].join(' '); })()");
    assert.equal(cardRing, "solid 3px rgb(242, 232, 213) 3px");
    report.push(`${name} board card focus ring: ${cardRing}`);

    // Face-down backs, on a deck with nothing revealed on top (Dash I/O's revealed top covers its back by design).
    await goto("/pitch-perfect/play/ii-kano-37-crucible-or-look");
    await waitFor("!!document.querySelector('[data-zone=deck] [data-face-down]')", "face-down deck");
    await contrast(`${name} face-down deck`, [
      { label: "face-down label (Ivory)", selector: "[data-zone=deck] [data-face-down]:last-child strong" },
      { label: "face-down position (Ivory-dim)", selector: "[data-zone=deck] [data-face-down]:last-child small" },
    ]);
    await goto("/pitch-perfect/play/iii-io-56-permission-and-crank");
    await waitFor("!!document.querySelector('#pitch-perfect-decision')", "play");

    // Focus ring: Ivory, distinct from the Gold borders.
    await evaluate("document.querySelector('button[data-subject]').focus()");
    const ring = await evaluate("(() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.outlineOffset].join(' '); })()");
    assert.equal(ring, "solid 3px rgb(242, 232, 213) 3px");
    report.push(`${name} focus ring: ${ring}`);
    if (mobile) continue;

    // Stage H, the board's other states together. The choices dialog: dash-08's second move has a boost to choose.
    await evaluate("sessionStorage.clear()");
    const dash = JSON.parse(fs.readFileSync(process.env.PITCH_PERFECT_ORACLE ?? "/tmp/pitch-perfect-oracle.json", "utf8"))["dash-08-neutralized-pressure"].trace;
    await goto("/pitch-perfect/play/dash-08-neutralized-pressure");
    await perform({ evaluate }, dash[0]);
    await evaluate(`document.querySelector('[data-object="card:${dash[1].card}"][data-mark=legal]').click()`);
    await waitFor("!!document.querySelector('#pitch-perfect-choices')", "the choices dialog");
    await sleep(300);
    await shot(`${name}-play-choices`, false);
    await contrast(`${name} choices dialog`, [
      { label: "eyebrow (Gold)", selector: "#pitch-perfect-choices [class*=eyebrow]" },
      { label: "title (Gold)", selector: "#pitch-perfect-choices h2" },
      { label: "prompt (Ivory)", selector: "#pitch-perfect-choices [class*=choicesPrompt]" },
      { label: "option text", selector: "#pitch-perfect-choices [data-option]" },
      { label: "option border", selector: "#pitch-perfect-choices [data-option]", property: "borderTopColor", need: 3 },
      { label: "Cancel", selector: "#pitch-perfect-choices-cancel" },
    ]);
    await evaluate("document.querySelector('#pitch-perfect-choices-cancel').click()");
    // Kano: an ability waiting on the stack, then a look, which "Actions taken" counts and the log does not.
    const kano = JSON.parse(fs.readFileSync(process.env.PITCH_PERFECT_ORACLE ?? "/tmp/pitch-perfect-oracle.json", "utf8"))["ii-kano-37-crucible-or-look"].trace;
    await goto("/pitch-perfect/play/ii-kano-37-crucible-or-look");
    await perform({ evaluate }, kano[0]);
    await contrast(`${name} play: waiting to resolve`, [
      { label: "stack zone label (Gold)", selector: "[data-zone=stack] [class*=zoneLabel]", optional: true },
      { label: "Resolve entry (Ivory)", selector: "[aria-labelledby=pitch-perfect-actions] button[data-subject]" },
    ]);
    await perform({ evaluate }, { kind: "look" });
    await waitFor("!!document.querySelector('[data-note=looks]')", "the looks note");
    await contrast(`${name} play: looks`, [{ label: "looks note (Ivory-dim)", selector: "[data-note=looks]" }]);
    report.push(`${name} play: after Kano's look, "Actions taken" reads ${JSON.stringify(await evaluate("document.querySelector('[data-note=looks]').closest('li').innerText.replace(/\\s+/g, ' ')"))}`);
    await shot(`${name}-play-looks`, false);

    // The finish confirmation: the shared Codex ConfirmModal (also Guess's), measured here because play goes through it.
    await evaluate("sessionStorage.clear()");
    await goto("/pitch-perfect/play/ira-04-strike-fork");
    await waitFor("!!document.querySelector('[aria-labelledby=pitch-perfect-actions] [data-subject=finish]')", "Finish in Turn actions");
    await evaluate("document.querySelector('[aria-labelledby=pitch-perfect-actions] [data-subject=finish]').click()");
    await waitFor("[...document.querySelectorAll('[role=dialog] h2')].some((h) => h.textContent === 'Finish the turn?')", "the finish confirmation");
    await sleep(300);
    await contrast(`${name} finish confirmation (shared Codex modal)`, [
      { label: "title", selector: "[role=dialog] h2" },
      { label: "description", selector: "[role=dialog] p" },
      { label: "Keep playing", selector: "[role=dialog] button" },
      { label: "Finish the turn", selector: "[role=dialog] button:last-child" },
    ]);
    await shot(`${name}-finish-confirmation`, false);
    await evaluate("[...document.querySelectorAll('[role=dialog] button')].find((b) => b.textContent.trim() === 'Keep playing').click()");

    // The result beside the board left as the turn ended, for the two verdicts reached by finishing at once.
    for (const [puzzle, tone] of [["ira-04-strike-fork", "complete"], ["dash-08-neutralized-pressure", "missed"]]) {
      await evaluate("sessionStorage.clear()");
      await goto(`/pitch-perfect/play/${puzzle}`);
      await perform({ evaluate }, { kind: "finish" });
      await waitFor(`!!document.querySelector('[data-tone=${tone}]')`, tone);
      await sleep(400);
      await shot(`${name}-result-${tone}`, false);
      await contrast(`${name} result ${tone}`, [
        { label: "badge", selector: `[data-tone=${tone}]` },
        { label: "board caption (Gold)", selector: "[class*=boardCaption]" },
        { label: "final damage note (Ivory-dim)", selector: "[class*=objective] [class*=muted]" },
        { label: "explanation (Ivory)", selector: "[data-result] > p:not([class])" },
        { label: "score label (Ivory-dim)", selector: "[data-result] [class*=scoreGrid] span" },
        { label: "score number (Ivory)", selector: "[data-result] [class*=scoreGrid] strong" },
        { label: "guest note (Ivory-dim)", selector: "[data-result] > p[class*=muted]", optional: true },
        { label: "Play again (Ivory)", selector: "aside [class*=actions] button" },
        { label: "link (Gold)", selector: "aside [class*=actions] a" },
      ]);
    }
    await evaluate("sessionStorage.clear()");
  }

  // PITCH PERFECT at 1920 (the last viewport): the certified line, then the shine paused across its sweep.
  const trace = JSON.parse(fs.readFileSync(process.env.PITCH_PERFECT_ORACLE ?? "/tmp/pitch-perfect-oracle.json", "utf8"))["ira-01-finish-last"].trace;
  await goto("/pitch-perfect/play/ira-01-finish-last");
  for (const action of trace) await perform({ evaluate }, action);
  await waitFor("!!document.querySelector('[data-tone=perfect]')", "PITCH PERFECT");
  await sleep(1200);
  await contrast("wide result perfect", [
    { label: "ornament (Gold)", selector: "[class*=ornament] span" },
    { label: "explanation (Ivory)", selector: "[data-result] > p:not([class])" },
    { label: "score label (Ivory-dim)", selector: "[data-result] [class*=scoreGrid] span" },
    { label: "score number (Ivory)", selector: "[data-result] [class*=scoreGrid] strong" },
    { label: "board caption (Gold)", selector: "[class*=boardCaption]" },
  ]);
  await evaluate("document.querySelector('[data-tone=perfect]').scrollIntoView({ block: 'center', behavior: 'instant' })");
  const badgeClip = await evaluate("(() => { const r = document.querySelector('[data-tone=perfect]').getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height, scale: 1 }; })()");
  const raw = async () => { const { data } = await send("Page.captureScreenshot", { format: "png", clip: badgeClip }, sessionId); return sharp(Buffer.from(data, "base64")).removeAlpha().raw().toBuffer({ resolveWithObject: true }); };
  await evaluate("document.head.append(Object.assign(document.createElement('style'), { id: 'pp-no-shine', media: 'not all', textContent: '[data-tone=perfect]::after{visibility:hidden!important}' }))");
  const setShine = (on) => evaluate(`document.getElementById('pp-no-shine').media = ${on ? "'not all'" : "'all'"}`);
  const shine = "document.getAnimations().find((a) => a.effect?.pseudoElement === '::after' && a.effect.target.matches('[data-tone=perfect]'))";
  assert.ok(await evaluate(`!!${shine}`), "the shine animation exists");
  let worstText = Infinity, coveredPixels = 0;
  for (const time of [250, 350, 450, 550, 650, 750, 850]) {
    await evaluate(`(() => { const a = ${shine}; a.pause(); a.currentTime = ${time}; })()`);
    await setShine(true); await sleep(80); const withShine = await raw();
    if (time === 450) { const { data } = await send("Page.captureScreenshot", { format: "png", clip: { ...badgeClip, x: badgeClip.x - 24, y: badgeClip.y - 140, width: badgeClip.width + 48, height: badgeClip.height + 200 } }, sessionId); fs.writeFileSync(path.join(OUT, "pitch-perfect-badge-shine-peak.png"), Buffer.from(data, "base64")); }
    await setShine(false); await sleep(80); const without = await raw();
    await setShine(true);
    // Core letter pixels (luminance < 0.02; Obsidian is 0.009) must be untouched by the shine. Antialiased glyph edges
    // blend with the fill behind them, so they shift slightly as the shine passes behind; they are not counted.
    for (let i = 0; i < without.data.length; i += without.info.channels) {
      const base = [without.data[i], without.data[i + 1], without.data[i + 2]];
      if (luminance(base) < 0.02 && Math.max(...base.map((v, c) => Math.abs(v - withShine.data[i + c]))) > 12) coveredPixels++;
    }
    const before = report.length;
    await contrast(`PITCH PERFECT badge, shine paused at ${time} ms`, [{ label: "text (Obsidian on Gold→Yellow + shine)", selector: "[data-tone=perfect]", keepPseudo: true }]);
    worstText = Math.min(worstText, Number(report[before].match(/: ([0-9.]+):1/)[1]));
  }
  assert.equal(coveredPixels, 0, `the shine covers ${coveredPixels} letter pixels`);
  report.push(`PITCH PERFECT shine: letter pixels changed by the shine across 7 paused frames = ${coveredPixels}; worst text contrast during the sweep ${worstText.toFixed(2)}:1`);

  await send("Target.disposeBrowserContext", { browserContextId });
  console.log(report.join("\n"));
  if (failures.length) { console.error(`Contrast failures:\n${failures.join("\n")}`); process.exit(1); }
  console.log(`Screenshots: ${OUT}`);
  process.exit(0);
}

main().catch((error) => { console.error(error); process.exit(1); });
