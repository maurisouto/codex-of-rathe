// Future Sight browser playtest against the real web app, API and database.
// Prerequisites (see the header of each helper):
//   node scripts/future-sight/local-auth.mjs 54329          # signed-in sessions without Supabase
//   API:  DATABASE_URL=<disposable db> SUPABASE_URL=http://localhost:54329 npx tsx apps/api/src/index.ts
//   Build with NEXT_PUBLIC_SUPABASE_URL=http://localhost:54329 NEXT_PUBLIC_SUPABASE_ANON_KEY=playtest
//   and API_PROXY_TARGET pointing at the isolated API, then serve the production build on port 3100.
//   Chrome --headless=new --remote-debugging-port=9333
//   (cd apps/api && npx tsx --tsconfig tsconfig.json ../../scripts/future-sight/oracle.ts) > /tmp/future-sight-oracle.json
// Then: node --experimental-websocket scripts/future-sight/browser-playtest.cjs
// Use localhost consistently for app/auth cookies. Stage 6 also checks global profiles and keyboard operation.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const checkAccessibility = require("./accessibility.cjs");

const endpoint = process.env.FUTURE_SIGHT_CDP_URL || "http://127.0.0.1:9333";
const appUrl = process.env.FUTURE_SIGHT_APP_URL || "http://localhost:3100";
const authUrl = process.env.FUTURE_SIGHT_AUTH_URL || "http://localhost:54329";
const outDir = process.env.FUTURE_SIGHT_SCREENSHOTS || "/tmp/future-sight-playtest";
const oracle = JSON.parse(fs.readFileSync(process.env.FUTURE_SIGHT_ORACLE || "/tmp/future-sight-oracle.json", "utf8"));
const PITCH = { 1: "Red", 2: "Yellow", 3: "Blue" };
const targetPitch = PITCH[oracle.pitch] ?? "No pitch";
const targetLabel = oracle.pitch ? `${oracle.name} (${targetPitch})` : oracle.name;
const VIEWPORTS = [["mobile", 390, 844, true], ["desktop", 1280, 900, false]];
const accessibility = [];
let activeReport = [];
const answerLabels = { yes: "Yes", no: "No", probably_yes: "Probably yes", probably_no: "Probably no", dont_know: "I don't know" };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class CDP {
  constructor(url) {
    this.socket = new WebSocket(url);
    this.nextId = 0;
    this.pending = new Map();
    this.socket.addEventListener("message", ({ data }) => {
      const message = JSON.parse(data);
      const pending = message.id && this.pending.get(message.id);
      if (!pending) return;
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(message.error.message));
      else pending.resolve(message.result);
    });
  }
  ready() {
    return new Promise((resolve, reject) => {
      this.socket.addEventListener("open", resolve, { once: true });
      this.socket.addEventListener("error", reject, { once: true });
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.nextId;
    this.socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
}

async function openPage(browser, name) {
  const { browserContextId } = await browser.send("Target.createBrowserContext");
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
  for (const domain of ["Page", "Runtime", "Network", "DOM", "CSS"]) await browser.send(`${domain}.enable`, {}, sessionId);
  await browser.send("Page.bringToFront", {}, sessionId);
  // Record run IDs the page creates so abandonment can be checked through the API.
  await browser.send("Page.addScriptToEvaluateOnNewDocument", { source: `const fsFetch = window.fetch;
    window.fetch = async function(input, init) {
      const response = await fsFetch.call(this, input, init);
      if (String(input) === "/api/future-sight/runs" && init?.method === "POST") response.clone().json().then(run => sessionStorage.setItem("fsRuns", JSON.stringify([...JSON.parse(sessionStorage.getItem("fsRuns") || "[]"), run.runId]))).catch(() => {});
      return response;
    };` }, sessionId);

  const evaluate = async (expression) => {
    const result = await browser.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true, timeout: 15_000 }, sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? expression);
    return result.result.value;
  };
  const waitFor = async (expression, label, timeoutMs = 30_000) => {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) { if (await evaluate(expression).catch(() => false)) return; await sleep(120); }
    throw new Error(`${name}: timed out waiting for ${label}. Page: ${await evaluate("document.querySelector('main')?.innerText.slice(0, 600)").catch(() => "?")}`);
  };
  const page = {
    name, evaluate, waitFor, sessionId, keyboard: false,
    auditHub: async () => {
      await browser.send("Emulation.setEmulatedMedia", { features: [{ name: "hover", value: "hover" }, { name: "prefers-reduced-motion", value: "no-preference" }] }, sessionId);
      await evaluate("document.querySelector('[data-hub-cta][href=\"/future-sight\"]').closest('[class*=hubTile]').setAttribute('data-future-sight-hub-audit','')");
      const style = () => evaluate("(()=>{const e=document.querySelector('[data-future-sight-hub-audit]'),s=getComputedStyle(e);return {shadow:s.boxShadow,glow:getComputedStyle(e.querySelector('[data-hub-logo]')).filter,transition:s.transitionDuration,accent:s.getPropertyValue('--hub-rgb').trim(),logo:s.getPropertyValue('--hub-logo-rgb').trim()}})()");
      const before = await style();
      const { root } = await browser.send("DOM.getDocument", {}, sessionId);
      const { nodeId } = await browser.send("DOM.querySelector", { nodeId: root.nodeId, selector: "[data-future-sight-hub-audit]" }, sessionId);
      await browser.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["hover"] }, sessionId);
      await sleep(350);
      const after = await style();
      assert.equal(after.accent, "244 114 150"); assert.equal(after.logo, "26 229 241");
      assert.notEqual(after.shadow, before.shadow); assert.notEqual(after.glow, before.glow);
      await browser.send("Emulation.setEmulatedMedia", { features: [{ name: "hover", value: "hover" }, { name: "prefers-reduced-motion", value: "reduce" }] }, sessionId);
      assert.equal((await style()).transition, "0s");
      await browser.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] }, sessionId);
      await browser.send("Emulation.setEmulatedMedia", { features: [{ name: "hover", value: "hover" }, { name: "prefers-reduced-motion", value: "no-preference" }] }, sessionId);
    },
    capture: (clip) => browser.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip }, sessionId),
    insertText: (text) => browser.send("Input.insertText", { text }, sessionId),
    key: async (key) => {
      const code = { Tab: 9, Enter: 13, Escape: 27 }[key];
      if (key === "Enter") {
        const focus = await evaluate("(()=>{const s=getComputedStyle(document.activeElement);return {color:s.outlineColor,width:parseFloat(s.outlineWidth),style:s.outlineStyle}})()");
        assert.ok(focus.width >= 2 && focus.style !== "none", `${name}: visible keyboard focus ${JSON.stringify(focus)}`);
        assert.equal(focus.color, "rgb(26, 229, 241)", `${name}: Mind Cyan keyboard focus`);
      }
      await browser.send("Input.dispatchKeyEvent", { type: "keyDown", key, code: key, windowsVirtualKeyCode: code, ...(key === "Enter" ? { text: "\r", unmodifiedText: "\r" } : {}) }, sessionId);
      await browser.send("Input.dispatchKeyEvent", { type: "keyUp", key, code: key, windowsVirtualKeyCode: code }, sessionId);
    },
    focusByTab: async (selector) => {
      for (let i = 0; i < 60; i++) {
        if (await evaluate(`document.activeElement?.matches(${JSON.stringify(selector)})`)) return;
        await page.key("Tab");
      }
      throw new Error(`${name}: keyboard could not reach ${selector}`);
    },
    close: () => browser.send("Target.disposeBrowserContext", { browserContextId }),
    viewport: (width, height, mobile) => browser.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }, sessionId),
    goto: async (url) => {
      await browser.send("Page.navigate", { url: `${appUrl}${url}` }, sessionId);
      await waitFor("document.readyState === 'complete' && Boolean(document.querySelector('main')) && !document.body.innerText.includes('Loading your session')", `route ${url}`);
      await sleep(400);
    },
    shot: async (file, full = false) => {
      const { data } = await browser.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: full }, sessionId);
      fs.writeFileSync(path.join(outDir, `${file}.png`), Buffer.from(data, "base64"));
    },
    overflow: () => evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"),
    click: async (text) => {
      await waitFor(`[...document.querySelectorAll('button,a')].some(e => e.textContent.trim() === ${JSON.stringify(text)} && e.getAttribute('aria-disabled') !== 'true')`, `control ${text}`);
      if (page.keyboard) {
        for (let i = 0; i < 60; i++) {
          if (await evaluate(`document.activeElement?.textContent.trim() === ${JSON.stringify(text)}`)) {
            await page.key("Enter"); return;
          }
          await page.key("Tab");
        }
        throw new Error(`${name}: keyboard could not reach ${text}`);
      }
      await evaluate(`[...document.querySelectorAll('button,a')].find(e => e.textContent.trim() === ${JSON.stringify(text)}).click()`);
    },
    // A completed transition always changes the progress label, the heading or the screen.
    screenKey: () => evaluate("[document.querySelector('[class*=progress] p')?.textContent, document.querySelector('h1')?.textContent].join('|')"),
  };
  return page;
}

async function act(page, action) {
  const before = await page.screenKey();
  await action();
  await page.waitFor(`[document.querySelector('[class*=progress] p')?.textContent, document.querySelector('h1')?.textContent].join('|') !== ${JSON.stringify(before)}`, "next step");
}

const current = (page) => page.evaluate(`(() => {
  if (document.querySelector('#future-sight-question')) return { kind: 'question', id: document.querySelector('[data-question-id]')?.dataset.questionId, text: document.querySelector('#future-sight-question').textContent };
  if (document.querySelector('#future-sight-guess')) return { kind: 'guess', name: document.querySelector('#future-sight-guess').textContent.replace(/^Is your card /, '').replace(/\\?$/, ''), pitch: document.querySelector('#future-sight-guess').parentElement.querySelector('[class*=pitch]')?.textContent };
  if (document.querySelector('#future-sight-choose')) return { kind: 'choose' };
  if (document.querySelector('#future-sight-summary')) return { kind: 'summary' };
  return { kind: 'unknown' };
})()`);

/** Plays honestly for the oracle card; rejects any other guess. Returns the number of rejected guesses. */
async function playTruthfully(page, label, report) {
  let rejected = 0, shotQuestion = false;
  for (let step = 0; step < 40; step++) {
    const screen = await current(page);
    if (screen.kind === "summary") return rejected;
    if (screen.kind === "question") {
      const answer = oracle.answers[screen.id];
      assert.ok(answer, `${label}: oracle has no answer for ${screen.id}`);
      if (!shotQuestion) { await page.shot(`${label}-question`); accessibility.push(await checkAccessibility(page, `${label}-question`)); shotQuestion = true; }
      await act(page, () => page.click(answerLabels[answer]));
    } else if (screen.kind === "guess") {
      await page.waitFor("[...document.querySelectorAll('#future-sight-guess ~ * img, [class*=guess] img')].every(img => img.complete)", "guess artwork", 15_000).catch(() => {});
      const isTarget = screen.name === oracle.name && screen.pitch === targetPitch;
      if (!isTarget && rejected === 0) { await page.shot(`${label}-failed-guess`); report.push(`${label}: failed guess ${screen.name} (${screen.pitch}), overflow=${await page.overflow()}`); }
      if (isTarget) await page.shot(`${label}-correct-guess`);
      await act(page, () => page.click(isTarget ? "Yes, that's my card" : "No, keep reading"));
      if (!isTarget) rejected++;
    } else throw new Error(`${label}: unexpected screen ${JSON.stringify(screen)}`);
  }
  throw new Error(`${label}: honest reading did not finish`);
}

async function checkSummary(page, label, report, recorded) {
  await page.waitFor("document.activeElement?.id === 'future-sight-summary'", "summary focus", 8_000)
    .catch(async () => { throw new Error(`${label}: focus on ${await page.evaluate("document.activeElement?.outerHTML.slice(0, 160)")}`); });
  const summary = await page.evaluate(`({
    card: document.querySelector('#future-sight-summary').parentElement.querySelector('h2')?.textContent,
    score: [...document.querySelectorAll('[class*=stat]')].find(s => s.querySelector('span')?.textContent === 'Score')?.querySelector('strong')?.textContent,
    rows: document.querySelectorAll('tbody tr').length,
    strip: [...document.querySelectorAll('p')].find(p => /recorded|Guest result/.test(p.textContent))?.textContent,
  })`);
  assert.equal(summary.card, oracle.name, `${label}: revealed card`);
  assert.match(summary.strip, recorded ? /recorded/ : /Guest result/, `${label}: record notice`);
  assert.equal(await page.overflow(), 0, `${label}: summary overflow`);
  report.push(`${label}: summary card=${summary.card} score=${summary.score} tableRows=${summary.rows} "${summary.strip}"`);
  await page.shot(`${label}-summary`, true);
  accessibility.push(await checkAccessibility(page, `${label}-summary`));
}

async function checkProfile(page, label, own, played, report) {
  await page.waitFor("!document.querySelector('main')?.innerText.includes('Loading Future Sight stats') && document.querySelector('main')?.textContent.includes('Experiences')", "profile experience data");
  const card = await page.evaluate(`(() => {
    const title = [...document.querySelectorAll('main p')].find(e => e.textContent.trim() === 'Future Sight');
    const panel = title?.parentElement.parentElement;
    return { text: panel?.innerText ?? '', links: [...(panel?.querySelectorAll('a') ?? [])].map(a=>({href:a.getAttribute('href'),text:a.textContent})) };
  })()`);
  assert.match(card.text, /Future Sight/);
  assert.doesNotMatch(card.text, /stats are unavailable/);
  if (played) assert.match(card.text, /Readings played:/);
  else assert.match(card.text, /No Future Sight readings yet/);
  assert.ok(card.links.some(a => a.href === '/future-sight/leaderboard'));
  assert.equal(card.links.some(a => a.href === '/future-sight'), own);
  assert.equal(card.links.some(a => a.href === '/future-sight/stats'), own);
  assert.equal(await page.overflow(), 0, `${label}: profile overflow`);
  await page.evaluate("[...document.querySelectorAll('main p')].find(e=>e.textContent.trim()==='Future Sight').parentElement.parentElement.setAttribute('data-future-sight-audit','')");
  accessibility.push(await checkAccessibility(page, label, "[data-future-sight-audit]"));
  await page.shot(label, true);
  report.push(`${label}: ${card.text.replace(/\s+/g,' ')}; archive=${own}`);
}

async function playToLimit(page, label, report, recorded) {
  const unsure = ["dont_know", "probably_no", "probably_yes", "dont_know", "no"];
  for (let step = 0; step < 40; step++) {
    const screen = await current(page);
    if (screen.kind === "choose") break;
    if (screen.kind === "guess") await act(page, () => page.click("No, keep reading"));
    else await act(page, () => page.click(answerLabels[unsure[step % unsure.length]]));
  }
  assert.equal((await current(page)).kind, "choose", `${label}: step limit`);
  assert.match(await page.evaluate("document.body.innerText"), /30 of 30/i);
  await page.focusByTab("#future-sight-search");
  await page.insertText(oracle.name);
  const selector = `[aria-label=${JSON.stringify(`Choose ${targetLabel}`)}]`;
  await page.waitFor(`Boolean(document.querySelector(${JSON.stringify(selector)}))`, "search result");
  assert.equal(await page.overflow(), 0, `${label}: choose overflow`);
  await page.shot(`${label}-step-limit-search`);
  accessibility.push(await checkAccessibility(page, `${label}-search`));
  await page.focusByTab(selector);
  await act(page, () => page.key("Enter"));
  await checkSummary(page, `${label}-limit`, report, recorded);
  assert.match(await page.evaluate("document.body.innerText"), /Chosen at the step limit/i);
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const version = await (await fetch(`${endpoint}/json/version`)).json();
  const browser = new CDP(version.webSocketDebuggerUrl);
  await browser.ready();
  const report = activeReport = [`target: ${targetLabel} · truthful replay ${JSON.stringify(oracle.replay)}`];

  for (const [viewport, width, height, mobile] of VIEWPORTS) {
    // Guest: static surfaces, honest guessed reading with a missed guess, abandonment, step-limit selection.
    const guest = await openPage(browser, `${viewport}-guest`);
    await guest.viewport(width, height, mobile);
    for (const [name, url] of [["hub", "/"], ["intro", "/future-sight"], ["help", "/future-sight/help"], ["leaderboard", "/future-sight/leaderboard"], ["stats", "/future-sight/stats"]]) {
      await guest.goto(url);
      assert.equal(await guest.overflow(), 0, `${viewport} ${name}: horizontal overflow`);
      report.push(`${viewport} guest ${name}: overflow=0${url === "/future-sight" ? ` archiveLink=${await guest.evaluate("[...document.querySelectorAll('header a')].some(a => a.textContent === 'Your archive')")}` : ""}`);
      await guest.shot(`${viewport}-guest-${name}`, name !== "intro");
      if (name === "hub" && !mobile) { await guest.auditHub(); report.push("desktop hub: shared hover glow/shadow, configured colors and reduced motion verified"); }
      if (name !== "hub") accessibility.push(await checkAccessibility(guest, `${viewport}-guest-${name}`));
    }

    await guest.goto("/future-sight");
    guest.keyboard = !mobile;
    await act(guest, () => guest.click("Start reading"));
    const rejected = await playTruthfully(guest, `${viewport}-guest`, report);
    assert.ok(rejected >= 1, `${viewport}: expected a failed guess`);
    await checkSummary(guest, `${viewport}-guest`, report, false);

    // Leaving mid-reading asks first; the reading is abandoned when the next one starts.
    await act(guest, () => guest.click("New reading"));
    await guest.click("Leaderboard");
    await guest.waitFor("document.querySelector('dialog')?.open === true", "leave dialog");
    await guest.shot(`${viewport}-guest-leave-dialog`);
    await guest.click("Leave reading");
    await guest.waitFor("location.pathname === '/future-sight/leaderboard'", "left reading");
    await guest.goto("/future-sight");
    await act(guest, () => guest.click("Start reading"));
    const abandoned = await guest.evaluate(`(async () => {
      const runs = JSON.parse(sessionStorage.getItem('fsRuns'));
      const left = runs.at(-2);
      const response = await fetch('/api/future-sight/runs/' + left, { headers: { 'x-guest-id': localStorage.getItem('gac-guest-token') } });
      return (await response.json()).status;
    })()`);
    assert.equal(abandoned, "abandoned", `${viewport}: left reading should be abandoned`);
    report.push(`${viewport} guest: left reading status after new start = ${abandoned}`);

    await playToLimit(guest, `${viewport}-guest`, report, false);
    report.push(`${viewport} guest: ${guest.keyboard ? "full reading and search by native Tab/Enter, Mind Cyan focus verified" : "pointer reading and native-keyboard final search verified"}`);
    await guest.close();

    // Signed in: a verified session cookie, honest reading, recorded result, leaderboard and archive.
    const signed = await openPage(browser, `${viewport}-signed`);
    await signed.viewport(width, height, mobile);
    const session = await (await fetch(`${authUrl}/playtest/session`)).json();
    // Provision serially before the browser's parallel account/profile requests.
    const provision = await fetch(`${appUrl}/api/profile/me`, { headers: { authorization: `Bearer ${session.access_token}` } });
    assert.equal(provision.status, 200, `${viewport}: signed test user preflight`);
    const cookie = `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`;
    await browser.send("Network.setCookie", { name: "sb-localhost-auth-token", value: cookie, url: appUrl, path: "/" }, signed.sessionId);
    const initialStats = await fetch(`${appUrl}/api/future-sight/stats/${session.user.id}`).then(r => r.json());
    const initiallyPlayed = initialStats.summary.gamesPlayed > 0;
    await signed.goto("/profile");
    await checkProfile(signed, `${viewport}-own-before`, true, initiallyPlayed, report);
    if (mobile && !initiallyPlayed) {
      const emptyPublic = await openPage(browser, "public-empty");
      await emptyPublic.viewport(width, height, mobile);
      await emptyPublic.goto(`/u/${session.user.id}`);
      await checkProfile(emptyPublic, "mobile-public-empty", false, false, report);
      await emptyPublic.close();
      await browser.send("Page.bringToFront", {}, signed.sessionId);
    }
    await signed.goto("/future-sight");
    assert.ok(await signed.evaluate("[...document.querySelectorAll('header a')].some(a => a.textContent === 'Your archive')"), `${viewport}: Your archive with session`);
    await act(signed, () => signed.click("Start reading"));
    await playTruthfully(signed, `${viewport}-signed`, report);
    await checkSummary(signed, `${viewport}-signed`, report, true);
    await act(signed, () => signed.click("New reading"));
    await playToLimit(signed, `${viewport}-signed`, report, true);
    for (const [name, url] of [["leaderboard", "/future-sight/leaderboard"], ["archive", "/future-sight/stats"]]) {
      await signed.goto(url);
      await signed.waitFor("!document.body.innerText.includes('Loading records')", `${name} data`);
      assert.equal(await signed.overflow(), 0, `${viewport} signed ${name}: overflow`);
      report.push(`${viewport} signed ${name}: ${(await signed.evaluate("document.querySelector('main [class*=tableWrap], main [class*=statsGrid]')?.innerText ?? ''")).replace(/\s+/g, " ").slice(0, 160)} | ${await signed.evaluate("document.querySelector('main [class*=strip]')?.innerText ?? ''")}`);
      await signed.shot(`${viewport}-signed-${name}`, true);
      accessibility.push(await checkAccessibility(signed, `${viewport}-signed-${name}`));
    }
    await signed.goto("/profile");
    await checkProfile(signed, `${viewport}-own-played`, true, true, report);
    const publicProfile = await openPage(browser, `${viewport}-public-profile`);
    await publicProfile.viewport(width, height, mobile);
    await publicProfile.goto(`/u/${session.user.id}`);
    await checkProfile(publicProfile, `${viewport}-public-played`, false, true, report);
    await publicProfile.close();
    await signed.close();
  }
  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify({ complete: true, target: targetLabel, report, accessibility }, null, 2) + "\n");
  console.log(report.join("\n"));
  process.exit(0);
}

main().catch((error) => {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "partial-report.json"), JSON.stringify({ complete: false, error: error.message, report: activeReport, accessibility }, null, 2) + "\n");
  console.error(error); process.exit(1);
});
