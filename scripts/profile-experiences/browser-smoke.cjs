// Real API/PostgreSQL profile smoke test. See docs/profile-experiences.md for local setup.
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
const app = process.env.PROFILE_APP_URL ?? "http://localhost:3113";
const auth = process.env.PROFILE_AUTH_URL ?? "http://localhost:54349";
const cdp = process.env.PROFILE_CDP_URL ?? "http://127.0.0.1:9337";
const out = process.env.PROFILE_EVIDENCE_DIR ?? "/tmp/profile-experiences-evidence";
const unified = process.env.PROFILE_UNIFIED === "1", phase = unified ? "unified" : "merged";
const ids = { empty: "11111111-1111-4111-8111-111111111111", played: "22222222-2222-4222-8222-222222222222" };
const titles = ["Chronicle of Rathe", "Tome of Fyendal", "Read the Runes", "Three of a Kind", "Future Sight"];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const version = await fetch(cdp + "/json/version").then(r => r.json());
  const ws = new WebSocket(version.webSocketDebuggerUrl), pending = new Map();
  let nextId = 0;
  const requests = new Map();
  ws.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) { const item = pending.get(message.id); pending.delete(message.id); message.error ? item.reject(new Error(message.error.message)) : item.resolve(message.result); }
    if (message.method === "Network.requestWillBeSent") requests.get(message.sessionId)?.push(new URL(message.params.request.url).pathname);
  };
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++nextId; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  const results = [];
  try {
    for (const width of [390, 1280]) for (const state of ["empty", "played"]) for (const own of [true, false]) {
      const label = `${phase}-${width}-${state}-${own ? "own" : "public"}`;
      const { browserContextId } = await send("Target.createBrowserContext");
      try {
        const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
        const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
        await send("Page.enable", {}, sessionId); await send("Runtime.enable", {}, sessionId); await send("Network.enable", {}, sessionId);
        requests.set(sessionId, []);
        await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width === 390 }, sessionId);
        if (own) {
          const session = await fetch(`${auth}/playtest/session?user=${state}`).then(r => r.json());
          await send("Network.setCookie", { name: "sb-localhost-auth-token", value: "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url"), url: app, path: "/" }, sessionId);
        }
        const evaluate = async expression => {
          const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }, sessionId);
          if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
          return r.result.value;
        };
        await send("Page.navigate", { url: app + (own ? "/profile" : `/u/${ids[state]}`) }, sessionId);
        const deadline = Date.now() + 60_000;
        while (true) {
          if (await evaluate("Boolean(document.querySelector('main')?.textContent.includes('Experiences')) && !document.querySelector('main').textContent.includes('Loading Future Sight stats')")) break;
          if (Date.now() > deadline) throw new Error(`${label}: ${await evaluate("document.querySelector('main')?.innerText")}`);
          await sleep(150);
        }
        await sleep(200);
        const cards = await evaluate(`(${JSON.stringify(titles)}).map(title=>{
          const heading=[...document.querySelectorAll('main p')].find(p=>p.textContent.trim()===title),card=heading?.parentElement.parentElement;
          return {title,text:card?.textContent.replace(/\\s+/g,' ').trim(),links:[...(card?.querySelectorAll('a')??[])].map(a=>a.getAttribute('href'))};
        })`);
        for (const card of cards) assert.ok(card.text, `${label}: missing ${card.title}`);
        const [chronicle, tome, runes, three, future] = cards;
        if (state === "empty") {
          for (const [card, text] of [[chronicle, "No Chronicle records yet"], [tome, "No Tome runs yet"], [runes, "No Runes rounds yet"], [three, "No Three of a Kind grids yet"], [future, "No Future Sight readings yet"]]) assert.ok(card.text.includes(text), `${label}: ${card.text}`);
        } else {
          for (const text of ["Streak best: Level 5", "Timed best: 12.345 s", "Untimed best: 1:02.345"]) assert.ok(chronicle.text.includes(text), `${label}: ${chronicle.text}`);
          assert.ok(tome.text.includes("7 of 8"), `${label}: ${tome.text}`);
          assert.ok(runes.text.includes("2 of 3 rounds correct") && runes.text.includes("1 clue"), `${label}: ${runes.text}`);
          assert.ok(three.text.includes("6 grids") && three.text.includes("3 victories") && three.text.includes("Perfect Grids: 2"), `${label}: ${three.text}`);
          assert.ok(!future.text.includes("No Future Sight readings yet"), `${label}: Future Sight data missing`);
        }
        for (const [card, route] of [[chronicle,"chronicle"],[tome,"tome"],[runes,"runes"],[three,"three-of-a-kind"],[future,"future-sight"]]) {
          assert.ok(card.links.includes(`/${route}/leaderboard`), `${label}: missing leaderboard ${route}`);
          if (route !== "chronicle" && route !== "tome") assert.equal(card.links.includes(`/${route}/stats`), own, `${label}: archive visibility ${route}`);
          if (unified || route !== "future-sight") assert.equal(card.links.includes(`/${route}`), own, `${label}: play visibility ${route}`);
        }
        assert.equal(await evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth"), 0, `${label}: horizontal overflow`);
        const calls = requests.get(sessionId);
        const futureFetches = calls.filter(url => url.startsWith("/api/future-sight/stats")).length;
        assert.ok(unified ? futureFetches === 0 : futureFetches > 0, `${label}: separate Future Sight requests ${futureFetches}`);
        assert.ok(calls.some(url => url.startsWith("/api/fragments/profile/")), `${label}: Fragments fetch missing`);
        const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true }, sessionId);
        fs.writeFileSync(path.join(out, label + ".png"), Buffer.from(data,"base64"));
        results.push({ label, cards, futureFetches });
        requests.delete(sessionId);
      } finally { await send("Target.disposeBrowserContext", { browserContextId }); }
    }
    fs.writeFileSync(path.join(out, phase + ".json"), JSON.stringify({ passed: results.length, results }, null, 2) + "\n");
    console.log(`${phase}: ${results.length} real profile cases passed (own/public × empty/played × 390/1280).`);
  } finally { ws.close(); }
})().catch(error => { console.error(error); process.exit(1); });
