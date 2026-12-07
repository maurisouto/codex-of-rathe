# Pitch Perfect play screen redesign — Stage A: board layout and card hover

Branch `feat/pitch-perfect-playmat`, based on `main` at `969817a` (PR #37 merged). Scope as approved in
[PROPOSAL.md](./PROPOSAL.md) §3, Stage A, for the brief in [BRIEF.md](./BRIEF.md) §1 and §2. Spatial layout and hover
only: no new interaction. The engine, API, contract (`packages/shared/src/pitch-perfect/contract.ts`) and
`research/perfect-turn/` are untouched; so are Guess, Fragments and every other minigame.

PR: not opened yet — this session could not create it (`gh` is not installed and the GitHub connector returned
`403 Resource not accessible by integration`). The branch is pushed; open it from
https://github.com/maurisouto/codex-of-rathe/compare/main...feat/pitch-perfect-playmat?expand=1 ·
Review (rathe-revision): first pass on `df8e4ee` — **CHANGES REQUIRED** (three bugs, fixed below in
[Correction after cross-review](#correction-after-cross-review)); second pass on `4a64f9f` — **CHANGES REQUIRED** (one
P2, fixed in [Second correction](#second-correction-escape-during-a-pending-switch)); third pass on `20002bf` —
**READY TO MERGE**. The reviewer confirmed the Escape fix with its own provider-level reproduction: closed right after
Escape and still closed 250 ms later. It also confirmed that the focused tests pass (28/28); that the decision,
request, 409 and recovery code and the leaderboard's `.table` rules are unchanged from `main`; that the protected
paths have no diff; and that there were no new findings. It did not independently rerun the browser and build checks
(results above, on the same SHA). This line is the only change after `20002bf`.

## What changed

| File | Change |
|---|---|
| `apps/web/src/features/pitch-perfect/board.tsx` | `Board` is now the playmat (a CSS grid with named areas). `Deck` is a face-down pile with the revealed top mounted on it. `Hand` is the fanned bottom row of the board. New `Pile`, `Slot` and `ActionLog` (the history, moved out of the board). `RunStats`, `Decision`, `Group` and `ActionButton` are unchanged. |
| `apps/web/src/features/pitch-perfect/parts.tsx` | New `BoardCard` (artwork + name, pitch and note in text), `EmptySlot` (labelled empty position) and `PreviewProvider` (hover-to-enlarge), with the pure `previewReducer`, `createPreviewController` (timers), `placePreview` and `dismissOnEscape` it is built on. `CardView`, `CardBack`, `CardArt`, `CardText` and `Pitch` are unchanged. |
| `apps/web/src/features/pitch-perfect/play.tsx` | The board sits left, the unchanged decision panel (or the result) and the action log right. Top block, counters, notices, modals and every session/request path are unchanged. |
| `apps/web/src/app/(public)/pitch-perfect/play/[puzzleId]/page.tsx` | Adds `playRoot` so the play page can use more width than the site frame. |
| `apps/web/src/features/pitch-perfect/pitch-perfect.module.css` | Playmat (`.playGrid` for the board + side column), board card, pile, deck, fan and preview styles in the Stage 4 palette and fonts; the leaderboard's `.table` is untouched; removes the now-unused `.layout`, `.column`, `.zone`, `.deckList`, `.chain` and `.cards` rules. |
| `apps/web/src/features/pitch-perfect/board.test.ts` | The hero/weapons test no longer expects the hero's card text inside the board (it is in the preview now). New tests: every playmat zone rendered once in order, equipment as labelled empty positions, revealed top mounted on the deck pile; a weapon chain link shown as the weapon, plain chain uids still resolved; the preview's open/close rules, Escape, and placement. |
| `scripts/pitch-perfect/playmat-check.cjs` | New real-browser check for this stage (see Verification). |
| `scripts/pitch-perfect/brand-check.cjs` | Play-screen selectors moved from the old `details`/`article` zones to the board; adds the preview, zone labels, empty positions and board card focus ring. |

## Layout

The board follows `references/playmat-template.jpg`, position for position, plus the two owner-confirmed
positions (PROPOSAL §6.3 and §6.4):

```
┌────────────────────────── COMBAT CHAIN (attacks, link 1 → n) ──────────────────────────┐
│ HEAD    ·        ITEMS AND   ·        ·        ·              ·        GRAVEYARD       │
│ CHEST   ARMS     TOKENS      WEAPON   HERO     WEAPON         PITCH    DECK (+ top)    │
│ LEGS    ·        (new zone)  ·        ARSENAL  ·              ·        BANISHED        │
│                  ───────────── HAND, fanned ─────────────                              │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Combat chain**: a strip across the top, one card per chain link, left to right; "No attacks on the chain." when empty.
- **Equipment**: the engine does not model equipment (`apps/api/src/server/pitch-perfect/engine/types.ts`), so
  Head, Chest, Arms and Legs are always empty, labelled positions, like every other empty zone (`board-clean.png`).
  No data is looked up for them.
- **Items and tokens** (new zone): between the equipment column and the left weapon, below the chain strip,
  vertically centred on the hero row. Arena items and generic tokens keep their notes (steam counters, "Opponent controls it").
- **Hero** between the two weapon slots; a hero with one weapon shows the right slot as an empty "Weapon" position.
  **Arsenal** directly below the hero.
- **Right block**: Pitch left of the deck; Graveyard above, Banished below. Pitch, graveyard and banished are face-up
  piles, newest on top, each card still reachable.
- **Deck**: a face-down pile; backs never carry a pitch colour. A revealed top card (Dash I/O's top, Kano's looked-at
  card) is mounted on the pile, slightly tilted, as if about to be drawn — no separate slot. A revealed card deeper
  in the deck (not produced by today's puzzles) would be listed under the pile. Screen readers keep the ordered
  "Deck, top first" list with every position.
- **Hand**: fanned along the bottom of the board, centred.
- **Outside the board** (until Stages B and E): the decision panel, unchanged and still the only way to act, and the
  action log in a column on the right; the result panel replaces the decision in place, as before. The counters and the
  hero ability stay above the board, where they were.
- No HUD from the reference screenshot (life total, priority button, name tag).

Every card on the board shows its name and, for a known card, "Pitch N (Colour)" in text over a stripe in its pitch
colour; pitch is never colour alone. Zone labels and empty positions use the Stage 4 Gold/Ivory-dim on Graphite.

## Hover to enlarge

Hovering any card on the board (any zone) opens one enlarged preview: the artwork at 250 px wide beside the full
`CardView` — name, type line, cost, pitch in text, the board note and the card text at 16 px / 24 px. It opens
beside the card, 8 px away on the side with more room, vertically centred on it and clamped to the viewport, so it
never covers the card and never leaves the screen. Board cards are focusable (Tab) and focus opens the same preview,
so keyboard users get the same reading. Under 900 px (out of scope for the redesign) the preview becomes a bottom
sheet rather than breaking.

It meets WCAG 2.2 SC 1.4.13 (content on hover or focus):

- **Hoverable**: the preview takes the pointer. Leaving the card or the preview starts a 200 ms grace period, long
  enough to cross the 8 px gap, so the pointer can move from the card onto the preview and rest there. While a
  preview is open, crossing another card (a fanned hand is contiguous) only takes over after the pointer rests on
  it for the same 200 ms; reaching the preview or leaving that card first cancels the switch. With nothing open,
  hover opens at once.
- **Persistent**: whether it is open comes from one reducer (`previewReducer`). It stays open while any of these
  holds: the pointer is on the card, the pointer is on the preview, or the card has keyboard focus. Blur does not
  close it while the pointer is still on the card or the preview, and mouse-leave does not close it while the card
  has focus. Each leave carries the card's key, so a late leave from one card never closes another card's preview.
- **Dismissible**: while the preview is open, a `keydown` listener on the document closes it on Escape, wherever
  focus is (including nothing focused, for mouse-only use). Escape also cancels every pending timer (a hover-intent
  switch, a pointer leave), so nothing scheduled before it can reopen the preview afterwards.

The timers live in `createPreviewController`, a plain function around the reducer (no React), so they are tested
with fake timers; `PreviewProvider` creates one per board.

## Verification

All run on the branch against a disposable PostgreSQL database, local auth, the API and `next dev`, with headless
Chrome over CDP, at the final state of the branch.

| Check | Result |
|---|---|
| `cd apps/web && npx tsc --noEmit` | 0 errors |
| `cd apps/api && npx tsc --noEmit` | 0 errors |
| `npx eslint` on the Pitch Perfect feature and routes | clean |
| Root `npm test` | 95 files, 780 tests, all passing (`board.test.ts`: one assertion replaced, ten tests added across Stage A and its two corrections) |
| `apps/web` production build | succeeds (one run returned exit 1 right after a previous build in the same `.next` with no error printed; two clean reruns exited 0 with no errors or warnings) |
| `git diff origin/main -- research/perfect-turn/ packages/shared/src/pitch-perfect/contract.ts` | empty (also empty for all of `apps/api` and `packages`) |
| `scripts/pitch-perfect/playmat-check.cjs` | pass, below |
| `scripts/pitch-perfect/browser-playtest.cjs` (Stage 3 regression) | pass: all objectives, finish-early, below-threshold, Dash I/O, Kano, 409, keyboard, signed-in |
| `scripts/pitch-perfect/fault-playtest.cjs` | pass: network failure then restart; 503 restore with retry, no new run |
| `scripts/pitch-perfect/brand-check.cjs` | pass, 0 contrast failures; face-down backs free of pitch colours; Ivory focus ring on board cards and buttons |

`playmat-check.cjs` runs at **1280 × 900** and **1920 × 1080**, on one puzzle per representative hero — Ira
(`ira-01-finish-last`, maximum damage), Dash (`dash-08-neutralized-pressure`, minimum damage), Arakni
(`value-arakni-70-pitch-or-infect`, maximum value, creates a token), Dash I/O (`iii-io-56-permission-and-crank`) and
Kano (`ii-kano-37-crucible-or-look`). At the start and after every action of the certified line it asserts, from
the painted boxes (union of every rendered descendant, transforms included):

- all 15 zones present once (chain, head, chest, arms, legs, items/tokens, both weapons, hero, arsenal, pitch,
  graveyard, deck, banished, hand), and no zone's painted content overlapping another's;
- the playmat relations: chain above everything; equipment column; items/tokens right of the equipment, left of the
  left weapon and below the chain; hero between the weapons; arsenal under the hero; pitch left of the deck;
  graveyard above and banished below the deck; hand at the bottom;
- Head, Chest, Arms and Legs empty and labelled, with no card;
- no horizontal overflow of the page or of the board;
- when the server reveals the deck top (Dash I/O from the start, Kano after each look), the card sits inside the
  deck position.

The chain also holds no face-down back: every link shows its card, including weapon attacks.

It also moves the real mouse (`Input.dispatchMouseEvent`) onto a hand card at both sizes, the hero at 1280 and Dash
I/O's revealed deck top at both sizes. Each time the preview must:

- appear with the card's name and its text at 16 px, inside the viewport and clear of the hovered card;
- stay open while the pointer travels from the card onto the preview in 8 steps and rests there for 500 ms;
- close once the pointer leaves both;
- stay open on blur while the pointer is on the card;
- close on Escape with nothing focused.

Finally the script plays the certified line through the current decision panel to the result. Totals after the
correction: 52 layout states, 17 hover cycles, 10 play-throughs, all **★ Pitch Perfect**.

### Findings fixed during verification

- At 1280 the board column is 852 px; a fixed 860 px minimum made the board scroll by 8 px. The minimum is now 800 px.
- A token's grid used implicit `auto` columns and painted 153 px into an 88 px column, over the left weapon; the
  items/tokens, arsenal and known-deck grids are now `minmax(0, 1fr)`.
- The tilted revealed top reached 5 px past the deck position; it is inset and the pile padded so the card stays
  inside its own position.
- Long zone labels ("Items and tokens", "Graveyard" with a count) were truncated at 1280; they wrap now.
- On narrow deck positions the face-down label wrapped onto the back's star; the deck backs use a compact label.
- Not a product issue: art inserted after an action stayed blank in a background CDP tab (Chrome does not render
  frames there, so lazy images never start). The new script brings its tab to the front, as `browser-playtest.cjs`
  already did; a reload of the same state showed the art.

### Captures

| | |
|---|---|
| Dash I/O at 1280: revealed Mini Forcefield on the deck, equipment empty | ![](./stage-a/1280-dash-io-start.jpg) |
| Dash I/O at 1920 | ![](./stage-a/1920-dash-io-start.jpg) |
| Ira at 1920: full hand fanned, face-down deck | ![](./stage-a/1920-ira-start.jpg) |
| Kano at 1280 after the look: Zap (Yellow) on the deck, pitched and banished piles | ![](./stage-a/1280-kano-after-look.jpg) |
| Hover on Kano's hero card at 1280 (preview beside the card) | ![](./stage-a/1280-kano-hero-hover.jpg) |
| Hover on a card in Kano's fanned hand at 1280 | ![](./stage-a/1280-kano-hand-hover.jpg) |
| Hover on Dash I/O's revealed deck top at 1920 | ![](./stage-a/1920-dash-io-deck-top-hover.jpg) |
| Arakni at 1280: Bloodrot Pox token in the items/tokens zone; result in place of the decision | ![](./stage-a/1280-arakni-token-and-result.jpg) |
| Dash I/O at 1280 after the second pistol attack: Teklo Plasma Pistol on the chain as link 1 | ![](./stage-a/1280-dash-io-weapon-on-chain.jpg) |
| Leaderboard at 1280 after the `.table` fix: a normal HTML table | ![](./stage-a/1280-leaderboard.jpg) |

### How to rerun

Prerequisites and commands are in the header of `scripts/pitch-perfect/browser-playtest.cjs` (oracle for the same
five puzzles). Then:

```bash
node --experimental-websocket scripts/pitch-perfect/playmat-check.cjs   # PITCH_PERFECT_SCREENSHOTS=<dir> for captures
node --experimental-websocket scripts/pitch-perfect/browser-playtest.cjs
node --experimental-websocket scripts/pitch-perfect/fault-playtest.cjs
node --experimental-websocket scripts/pitch-perfect/brand-check.cjs
```

## Correction after cross-review

rathe-revision reviewed `df8e4ee` and returned **CHANGES REQUIRED** with three bugs. All three were real, and all are
fixed on this branch.

1. **`.table` defined twice in the CSS module.** The playmat's new two-column grid reused `.table`, which the
   leaderboard already uses for its HTML table (`leaderboard.tsx`). CSS Modules compiles both rules to the same
   class, so the leaderboard table got `display:grid`. The grid is now `.playGrid` (rule and media query; its only
   use is `play.tsx`). `.table` is byte-identical to `main`, and no other class added in this stage existed in
   `main`'s module. Verified in the browser: the leaderboard table computes `display: table` with no grid columns
   (capture above).
2. **Preview not hoverable, persistent or dismissible (WCAG 1.4.13).** The preview had `pointer-events:none`;
   `onMouseLeave` and `onBlur` each closed it on their own; and Escape only worked while the card had focus. It is
   now one reducer over pointer-on-card, pointer-on-preview and card focus, with a pointer grace period, hover intent
   between cards and a document-level Escape listener while open. The preview also moved beside the card, so the
   pointer can reach it without crossing the board (see Hover to enlarge). The real-browser check first failed twice
   and drove two fixes:
   - In Kano's fanned hand, the path to the preview crosses the next card, which took the preview over. Fixed with
     hover intent.
   - Crossing that card cancelled the first card's pending leave, because timers were keyed by source, not by
     card, so the preview never closed. The switch now leaves that leave scheduled.
3. **The combat chain dropped the card identity it already had.** `Board` mapped `chainLinks` to bare uids and
   resolved them through `state.cards`. A weapon's instance uid is not there, so a weapon attack (Dash I/O's or
   Arakni's) was drawn as a face-down back. Each link now keeps `{uid, card}`, and the render uses `catalog[link.card]`.
   It falls back to `cardOf(run, uid)` only for schemas that send plain `state.chain` uids. This uses data the server
   already sends, with no engine or API change. The line came from Stage 3 and was carried into the board.

Regression tests (`board.test.ts`, no DOM environment, so the rules are tested as pure functions and the browser
behaviour by `playmat-check.cjs`):

- the weapon chain link from `iii-io-56` (`{uid: "w1", card: "teklo-plasma-pistol", source: "weapon"}` with an
  empty `state.chain`) renders the pistol and no face-down back. It fails on `df8e4ee` and passes now;
- plain chain uids still resolve;
- the pointer moving from the card onto the preview keeps it open, and leaving both closes it;
- blur does not close it while the pointer is on the card or the preview, and a stale leave from another card is
  ignored;
- Escape closes it whatever holds it open, through the same handler the document listener uses;
- placement sits 8 px beside the card, inside the viewport and never over the card, at 1280 and 1920.

`playmat-check.cjs` now also asserts no face-down back on the chain after every action, and runs the full
hoverable / persistent / dismissible cycle on every hover with the real mouse and keyboard (see Verification).

Reverification after the correction, all green:

- `tsc --noEmit` reports 0 errors in web and api; ESLint is clean.
- 778 tests pass.
- The production build exits 0 with no errors or warnings.
- `playmat-check`: 52 states, 17 hover cycles and 10 play-throughs.
- `browser-playtest`, `fault-playtest` and `brand-check` all pass, `brand-check` with 83 measurements ok and 0
  failing.
- The protected diff (research, contract, api, packages) is empty.

## Second correction: Escape during a pending switch

rathe-revision reviewed the full diff `969817a..4a64f9f` and returned **CHANGES REQUIRED** with one P2. It was a real
race. With a preview open on card A, moving onto card B schedules the hover-intent `switch` timer (200 ms). When it
fired, it dispatched `enter` for B without checking whether the preview had been closed in the meantime.
`dismissOnEscape` only dispatched `dismiss` and never cancelled a timer. So A open, then B, then Escape closed the
preview, but about 200 ms later B opened by itself.

Fix:

- The timer logic moved out of the hook into `createPreviewController(dispatch)`, a plain function. It holds the
  `card`/`preview`/`focus` leave timers and the `switch` timer.
- Its `dismiss()` cancels every pending timer (`cancelAll`) and then dispatches `dismiss`.
- `dismissOnEscape` now takes that `dismiss` callback instead of `dispatch`, and the document listener in
  `PreviewProvider` passes `controller.dismiss`.
- The provider tells the controller which card is open via `sync(key)` from an effect. That replaces a ref read,
  which `react-hooks/refs` rejects.
- Behaviour is otherwise unchanged.

Regression tests (`board.test.ts`, `vi.useFakeTimers`, the reducer and controller wired as the provider wires them):

- **The exact scenario.** Open A, leave A, enter B (switch pending), Escape. The preview is closed, still closed
  after 250 ms, and still closed after another 1 s. With `cancelAll` removed from `dismiss` the test fails with
  `expected 'b' to be null`, which reproduces the report.
- **Hover intent.** Resting on B switches after 200 ms. Crossing B and reaching the preview keeps A, and leaving the
  preview then closes it.

`playmat-check.cjs` adds the same scenario in the browser, with the real mouse and keyboard on two adjacent hand
cards in every puzzle at both sizes: hover the first, move onto the second, Escape at once. The preview is closed, and
still closed 600 ms later (10 of 10).

Reverification on the fix:

- `tsc --noEmit` reports 0 errors in web and api; ESLint is clean.
- 780 tests pass.
- The production build exits 0 with no errors or warnings.
- `playmat-check`: 52 layout states, 17 hover cycles, 10 Escape-during-switch checks, 10 play-throughs.
- `browser-playtest`, `fault-playtest` and `brand-check` all pass, `brand-check` with 83 measurements ok and 0
  failing.
- The protected diff (research, contract, api, packages) is empty.

## Not in this stage

Per the approved staging: no click-to-select on cards, green frames, payment mode or Cancel (Stage B); no choices
modal (C); no no-card action menu (D); no new information area (E); nothing for effects (F); the result stays in
place of the decision panel until Stage G. The decision panel is the Stage 3 one, repositioned only.

## Notes for Stage B

- Every board card is a `figure[data-card-id]` inside a `[data-zone]` section; zones are stable hooks for selection
  frames and the payment colour.
- The preview is a context provider around the board; selection state can live beside it.
- Equipment positions exist and are empty; if the engine ever models equipment, they take cards with no layout change.
