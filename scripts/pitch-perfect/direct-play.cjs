// Play-screen Stage B: drives the play screen the way a player does, for the CDP playtests. An action is taken by
// selecting its board object (or its Turn actions entry when it has none), picking its move when the object has
// several, pitching its cards in order, and answering the choices dialog's questions if any are left. The mapping from
// an action to its object and move is written here independently of the app, so a check that uses it also checks
// the app's own mapping. Every function runs inside the page through the caller's `evaluate`.

/** In the page: helpers shared by the expressions below. */
const PAGE = String.raw`
  const canonical = (value) => JSON.stringify(value, (_key, field) => field !== null && typeof field === 'object' && !Array.isArray(field)
    ? Object.fromEntries(Object.entries(field).sort(([a], [b]) => a.localeCompare(b))) : field);
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const until = async (test, label, ms = 15000) => {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(40)) { const value = test(); if (value) return value; }
    throw new Error('timed out waiting for ' + label + ': ' + document.querySelector('main')?.innerText.slice(0, 300));
  };
  /** The board object an action is taken with (null: none, so it is in the panel). */
  const objectKey = (a) => ({ play: 'card:' + a.card, 'io-play': 'card:' + a.card, discard: 'card:' + a.card, uzuri: 'card:' + a.card,
    weapon: 'weapon:' + (a.weapon ?? ''), hero: 'hero', kano: 'hero', kassai: 'hero', puffin: 'hero',
    gold: a.token ? 'token:' + a.token : null, item: a.item ? 'item:' + a.item : null })[a.kind] ?? null;
  /** The move an action belongs to: variants of one move differ only in payment and options. */
  const moveKey = (a) => ({ play: 'card:' + a.card, 'io-play': 'io:' + a.card, discard: 'discard:' + a.card, uzuri: 'uzuri:' + a.card,
    weapon: 'weapon:' + (a.weapon ?? 'weapon') + ':' + (a.ability ?? ''), hero: 'hero:' + (a.card ?? ''), gold: 'gold:' + (a.token ?? ''),
    item: 'item:' + a.item })[a.kind] ?? a.kind;
  /** The run on screen, read through the same API and identity as the page. */
  const current = async () => {
    const puzzle = location.pathname.split('/').pop();
    const key = Object.keys(sessionStorage).find((entry) => entry.startsWith('pitch-perfect-run:') && entry.endsWith(':' + puzzle));
    const headers = { 'x-guest-id': localStorage.getItem('gac-guest-token') ?? '' };
    const token = document.cookie.match(/sb-localhost-auth-token=([^;]+)/);
    if (token) headers.authorization = 'Bearer ' + JSON.parse(atob(decodeURIComponent(token[1]).slice(7).replace(/-/g, '+').replace(/_/g, '/'))).access_token;
    // The page's own fetch, if a check wrapped it to count the app's requests.
    return (await (window.__fetch ?? fetch)('/api/pitch-perfect/runs/' + sessionStorage.getItem(key), { headers })).json();
  };
  const select = (selector) => document.querySelector(selector);
`;

/**
 * Takes `action` through the UI and returns the steps used: "board <object>" or "menu <move>" (Turn actions), "move <move>",
 * "pitch <uid>", "dialog" (one answer in the choices dialog), "confirm". With wait (default) it returns once the server
 * has applied it (or answered a conflict). It never uses a button that sends an action outside the selection.
 */
const perform = (page, action, { wait = true } = {}) => page.evaluate(`(async () => {
  ${PAGE}
  const action = ${JSON.stringify(action)};
  const steps = [];
  await until(() => select('#pitch-perfect-decision') && !select('[aria-labelledby=pitch-perfect-decision] [aria-disabled=true], [aria-labelledby=pitch-perfect-actions] [aria-disabled=true]'), 'the decision');
  if (select('#pitch-perfect-cancel')) throw new Error('a selection is already open');
  const before = ${wait} ? await current() : null;
  const object = objectKey(action), move = moveKey(action);
  const onBoard = object && select('[data-object="' + object + '"][data-mark=legal]');
  if (onBoard) { onBoard.click(); steps.push('board ' + object); }
  else {
    const entry = select('[aria-labelledby=pitch-perfect-actions] [data-subject="' + move + '"]');
    if (!entry) throw new Error('nothing selects ' + canonical(action) + (object ? ' (its object ' + object + ' is not marked)' : ''));
    entry.click(); steps.push('menu ' + move);
  }
  await sleep(60);
  const pick = select('#pitch-perfect-selected') && select('[aria-labelledby=pitch-perfect-decision] [data-subject="' + move + '"]');
  if (pick) { pick.click(); steps.push('move ' + move); await sleep(60); }
  for (const uid of action.pitch ?? []) {
    const card = await until(() => select('[data-object="card:' + uid + '"][data-mark=pay]'), 'card ' + uid + ' marked Can pay');
    card.click(); steps.push('pitch ' + uid); await sleep(60);
  }
  for (let asked = 0; select('#pitch-perfect-choices'); asked++) {
    if (asked > 8) throw new Error('the choices dialog does not end');
    const option = [...document.querySelectorAll('#pitch-perfect-choices [data-option]')].find((b) => JSON.parse(b.dataset.actions).some((a) => canonical(a) === canonical(action)));
    if (!option) throw new Error('no option keeps ' + canonical(action) + ': ' + select('#pitch-perfect-choices').innerText.slice(0, 300));
    option.click(); steps.push('dialog'); await sleep(80);
  }
  if (select('#pitch-perfect-cancel')) throw new Error('still selected after the last step: ' + select('[aria-labelledby=pitch-perfect-decision]').innerText.slice(0, 300));
  if (action.kind === 'finish' || action.kind === 'terra-finish') {
    const confirm = await until(() => [...document.querySelectorAll('[role=dialog] button')].find((b) => b.textContent.trim() === 'Finish the turn'), 'the finish confirmation');
    confirm.click(); steps.push('confirm');
  }
  if (before) for (const end = Date.now() + 20000; ; await sleep(120)) {
    const after = await current();
    if (after.revision > before.revision || after.status !== 'active') break;
    if (Date.now() > end) throw new Error('the server did not apply ' + canonical(action));
  }
  if (before) await until(() => !select('[aria-disabled=true]') || select('#pitch-perfect-result'), 'the screen to settle');
  return steps;
})()`);

/**
 * With nothing selected: the board objects marked Playable must be exactly the objects named by the legal actions
 * (computed here, not by the app), each drawn on screen; Turn actions must hold exactly the moves with no board object
 * (none duplicating the board), sit clear of the board, and send nothing without a selection; the decision panel
 * lists no move by itself.
 */
const coverage = (page) => page.evaluate(`(async () => {
  ${PAGE}
  const run = await current();
  if (run.status !== 'active') return null;
  const expected = [...new Set(run.legalActions.map(objectKey).filter(Boolean))].sort();
  const marked = [...document.querySelectorAll('[data-mark=legal]')].map((e) => e.dataset.object).sort();
  const hidden = [...document.querySelectorAll('[data-mark=legal]')].filter((e) => !e.getClientRects().length).map((e) => e.dataset.object);
  const panelMoves = [...new Set(run.legalActions.filter((a) => !objectKey(a)).map(moveKey))].sort();
  const panel = [...document.querySelectorAll('[aria-labelledby=pitch-perfect-actions] [data-subject]')].map((e) => e.dataset.subject).sort();
  const senders = document.querySelectorAll('[aria-labelledby=pitch-perfect-actions] [data-action], [aria-labelledby=pitch-perfect-decision] [data-action], [aria-labelledby=pitch-perfect-decision] [data-subject]').length;
  // The menu against the board's own box and every zone in it, in page coordinates.
  const box = (e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY }; };
  const menu = select('[aria-labelledby=pitch-perfect-actions]');
  const board = [select('[class*=boardScroll]'), ...document.querySelectorAll('[data-zone]')].filter(Boolean);
  const meets = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const overlaps = menu ? board.filter((e) => meets(box(menu), box(e))).map((e) => e.dataset.zone ?? 'board') : ['no Turn actions menu'];
  return { expected, marked, hidden, panelMoves, panel, senders, overlaps, other: document.querySelectorAll('[data-mark]:not([data-mark=legal])').length };
})()`);

/** Throws unless the marks match the legal actions exactly (see coverage). */
async function assertCoverage(page, label) {
  const view = await coverage(page);
  if (!view) return null;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!same(view.expected, view.marked)) throw new Error(`${label}: marked ${JSON.stringify(view.marked)}, legal actions name ${JSON.stringify(view.expected)}`);
  if (view.hidden.length) throw new Error(`${label}: marked but not drawn: ${JSON.stringify(view.hidden)}`);
  if (!same(view.panelMoves, view.panel)) throw new Error(`${label}: Turn actions ${JSON.stringify(view.panel)}, expected ${JSON.stringify(view.panelMoves)}`);
  if (view.overlaps.length) throw new Error(`${label}: Turn actions overlaps ${JSON.stringify(view.overlaps)}`);
  if (view.senders || view.other) throw new Error(`${label}: with nothing selected, ${view.senders} panel buttons send or list a move by themselves and ${view.other} cards carry another mark`);
  return view;
}

module.exports = { perform, coverage, assertCoverage, PAGE };
