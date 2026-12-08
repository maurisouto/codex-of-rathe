// Pitch Perfect session-recovery playtest in a real browser, with network faults injected through the
// DevTools Fetch domain. Same prerequisites as browser-playtest.cjs (web, API, local auth, Chrome on 9333).
// Then: node --experimental-websocket scripts/pitch-perfect/fault-playtest.cjs
//   1. An action fails at the network; the player restarts instead of retrying; a move on the new run is sent.
//   2. Restoring the tab's saved run gets a transient 503; the screen offers to retry that GET and never
//      starts a new run; the retry shows the saved run.
const assert = require("node:assert/strict");
const { perform, PAGE } = require("./direct-play.cjs");

const CDP = process.env.PITCH_PERFECT_CDP_URL ?? "http://127.0.0.1:9333";
const APP = process.env.PITCH_PERFECT_APP_URL ?? "http://localhost:3100";
const PUZZLE = "ira-01-finish-last";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  const { webSocketDebuggerUrl } = await (await fetch(`${CDP}/json/version`)).json();
  const ws = new WebSocket(webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let next = 0; const pending = new Map(); const paused = [];
  ws.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === "Fetch.requestPaused") return paused.push(message.params);
    const entry = message.id && pending.get(message.id);
    if (entry) { pending.delete(message.id); message.error ? entry.reject(new Error(message.error.message)) : entry.resolve(message.result); }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++next; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const { browserContextId } = await send("Target.createBrowserContext");
  const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Runtime.enable", {}, sessionId);
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }, sessionId);
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? expression);
    return result.result.value;
  };
  const waitFor = async (expression, label) => {
    for (const end = Date.now() + 30_000; Date.now() < end; await sleep(120)) if (await evaluate(expression).catch(() => false)) return;
    throw new Error(`Timed out waiting for ${label}: ${await evaluate("document.querySelector('main')?.innerText.slice(0, 400)").catch(() => "?")}`);
  };
  const click = (text) => evaluate(`[...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === ${JSON.stringify(text)}).at(-1).click()`);
  const goto = async (path) => { await send("Page.navigate", { url: APP + path }, sessionId); await sleep(500); await waitFor("document.readyState === 'complete'", path); };
  const requests = [];
  /** Pauses every Pitch Perfect API request; `fault` decides which ones fail and how, the rest continue. */
  let fault = () => null;
  const pump = setInterval(async () => {
    for (const request of paused.splice(0)) {
      const { requestId, request: { method, url } } = request;
      requests.push(`${method} ${new URL(url).pathname}`);
      const action = fault(method, url);
      if (action === "network") await send("Fetch.failRequest", { requestId, errorReason: "InternetDisconnected" }, sessionId);
      else if (action === 503) await send("Fetch.fulfillRequest", { requestId, responseCode: 503, responseHeaders: [{ name: "content-type", value: "application/json" }], body: Buffer.from('{"error":"Service unavailable."}').toString("base64") }, sessionId);
      else await send("Fetch.continueRequest", { requestId }, sessionId);
    }
  }, 20);
  await send("Fetch.enable", { patterns: [{ urlPattern: "*/api/pitch-perfect/*" }] }, sessionId);
  const report = [];

  // 1. Network failure on an action, then restart.
  await goto(`/pitch-perfect/play/${PUZZLE}`);
  await waitFor("!!document.querySelector('[data-mark=legal]')", "decision");
  let failed = false;
  fault = (method, url) => (method === "POST" && url.endsWith("/actions") && !failed ? ((failed = true), "network") : null);
  // A move taken on the board (direct play): the first legal action that is not Finish.
  const move = () => evaluate(`(async () => { ${PAGE} return (await current()).legalActions.find((action) => action.kind !== 'finish'); })()`);
  await perform({ evaluate }, await move(), { wait: false });
  await waitFor("!!document.querySelector('[role=alert]') && document.body.innerText.includes('Try again')", "network error");
  const firstRun = await evaluate(`sessionStorage.getItem('pitch-perfect-run:guest:${PUZZLE}') ?? Object.values(sessionStorage)[0]`);
  await click("Restart puzzle");
  await waitFor("[...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Restart puzzle' && b.closest('[role=dialog],[role=alertdialog]'))", "restart dialog");
  await evaluate("[...document.querySelectorAll('[role=dialog] button,[role=alertdialog] button')].find((b) => b.textContent.trim() === 'Restart puzzle').click()");
  await waitFor(`Object.values(sessionStorage).some((id) => id !== ${JSON.stringify(firstRun)}) && !!document.querySelector('[data-mark=legal]') && !document.querySelector('[aria-disabled=true]')`, "restarted run");
  const before = requests.filter((entry) => entry.endsWith("/actions")).length;
  await perform({ evaluate }, await move(), { wait: false });
  await waitFor("/Actions taken\\s*1/i.test(document.body.innerText)", "move applied on the new run");
  const after = requests.filter((entry) => entry.endsWith("/actions")).length;
  assert.equal(after, before + 1, "the move on the restarted run was sent");
  report.push(`bug 1: network failure on an action, then restart -> new run accepted the next move (action POSTs ${before} -> ${after}); alert cleared: ${!(await evaluate("!!document.querySelector('[role=alert]')"))}`);

  // 2. Transient 503 restoring the saved run (completed first, so a start would count a new attempt).
  await waitFor("!!document.querySelector('[data-subject=finish]')", "finish");
  await evaluate("document.querySelector('[data-subject=finish]').click()");
  await waitFor("[...document.querySelectorAll('[role=dialog] button, div[role=presentation] button')].some((b) => b.textContent.trim() === 'Finish the turn')", "finish dialog");
  await click("Finish the turn");
  await waitFor("!!document.querySelector('#pitch-perfect-result')", "completed run");
  const savedRun = await evaluate(`Object.entries(sessionStorage).find(([key]) => key.endsWith(':${PUZZLE}'))[1]`);
  let outage = true;
  fault = (method, url) => (method === "GET" && url.endsWith(`/runs/${savedRun}`) && outage ? 503 : null);
  requests.length = 0;
  await goto(`/pitch-perfect/play/${PUZZLE}`);
  await waitFor("!!document.querySelector('[role=alert]') && document.body.innerText.includes('Try again')", "restore error");
  await sleep(800);
  assert.deepEqual(requests.filter((entry) => entry.startsWith("POST")), [], "no run was started");
  report.push(`bug 2: GET of the saved completed run -> 503; requests: ${JSON.stringify(requests)}; error with Try again shown, no POST /runs`);
  outage = false;
  await click("Try again");
  await waitFor("!!document.querySelector('#pitch-perfect-result')", "saved run restored");
  assert.deepEqual(requests.filter((entry) => entry.startsWith("POST")), []);
  report.push(`bug 2: Try again repeated the GET (${JSON.stringify(requests)}) and showed the saved completed run; still no POST /runs`);

  clearInterval(pump);
  await send("Target.disposeBrowserContext", { browserContextId });
  console.log(report.join("\n"));
  process.exit(0);
}

main().catch((error) => { console.error(error); process.exit(1); });
