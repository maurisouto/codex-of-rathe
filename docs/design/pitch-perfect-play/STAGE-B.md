# Pitch Perfect play screen redesign — Stage B: select, pay, cancel

Branch `feat/pitch-perfect-playmat`, on top of Stage A (`fcc2be5`, READY TO MERGE), PR #38. Scope as approved in
[PROPOSAL.md](./PROPOSAL.md) §3–§4, Stage B, for [BRIEF.md](./BRIEF.md) §3 (choosing an action), §4 (payment) and §7
(cancel), with the owner's two decisions for this stage: payment marks in **Antique Gold** with the same glow as the
green selection mark, and the **full keyboard baseline** (every object with a legal action reachable with Tab and a
visible focus ring, Enter/Space selects, Escape cancels). The engine, API, contract
(`packages/shared/src/pitch-perfect/contract.ts`) and `research/perfect-turn/` are untouched; so are Guess, Fragments
and every other minigame. Not in this stage: the choices dialog (C), the no-card menu (D), the information area (E),
effects (F), result placement (G).

Review (rathe-revision): first pass on `94fea35` — **CHANGES REQUIRED** (one P2, fixed below in
[Correction after cross-review](#correction-after-cross-review)); second pass on `3ffc4a0` — **READY TO MERGE**. The reviewer independently reproduced the restart: it clears the
previewed payment, and pitching only `c2` sends exactly `[c2]` to the new run. Its focused tests passed 38/38, and so
did its component and recovery reproduction (4/4). It found the protected diff and the diff check clean, and nothing
new. It did not rerun the full browser and build checks; the results above are on the same SHA.

## How it plays

1. **Select.** Every board object with a legal action gets the same green glow around its art and a written
   **Playable** chip; nothing else does. An object is a card in the hand, the arsenal or the banished pile, the revealed
   deck top (Dash I/O), a weapon, the hero, an item or a token. Clicking one, or Enter/Space on it, selects its decision.
   Actions that belong to no board object (finish, close the chain, Kano's look, resolving a layer, pass reactions,
   Terra's pay-and-finish) are listed under **Other actions** in the side panel; selecting one there works the same way.
2. **Pick the move** (only when one object has several): a weapon's Load and Attack, or playing and discarding the
   same card, are listed by name in the panel first.
3. **Pay.** If the decision still has payment variants, the cards that can pay next get the Gold glow and a **Can pay**
   chip. Clicking one moves it from the hand to the pitch zone, marked **Pitched, not sent yet**; the counter over the
   pitch zone becomes **Pool N**. Nothing is sent. The marks are recomputed after each pitch and disappear when no
   variant can take another card.
4. **Send.** As soon as exactly one legal entry is left, it is sent with no extra click, unchanged, as before. If several
   remain that share the payment and differ in something else (boost, mode, a card to put on the bottom, Kano's banish),
   the panel lists only those, with the Stage 3 "Choose N ways" treatment. This is the **provisional** bridge to Stage C's
   choices dialog.
5. **Cancel.** While a decision is selected and not sent (picking a move, paying, or in the provisional list), a
   **Cancel** button is in the panel and Escape does the same. Both only clear client state: pitched cards return to the
   hand and no request is made. A sent action is final.

The panel's old full list of grouped actions is gone as the main way to play. `Decision`, `Group` and `ActionButton`
remain, scoped to the no-card actions, the move picker, the provisional list and Cancel.

## Decisions

- **Narrowing is by ordered prefix, a strict refinement of the subset rule in the assignment.** Read from
  `payments()` (`engine/phase-2/primitives.ts`): payment variants are the engine's pitch **sequences**, each stopping
  as soon as the cost is covered. `["c2"]` and `["c1","c2"]` exist (c1 alone does not cover); `["c2","c1"]` does not.
  When no single card covers the cost, both orders are listed. Plain subset narrowing would therefore:
  - after pitching `c2`, keep marking `c1` as payable, although the cost is already covered. BRIEF §4 forbids
    pitching once the cost is covered.
  - leave `["c1","c2"]` and `["c2","c1"]` as two "different" variants once both are pitched.

  So a variant survives while the cards pitched so far are its first pitches, **in the order clicked**. Every
  prefix-survivor is also a subset-survivor, and each variant is still reached by pitching its cards in its own order
  (proved below for every state walked).
- **Every action is mapped to an object by the field that names it**: `card` for play, io-play, discard and uzuri;
  `weapon` (empty for the single-weapon schemas); the hero for hero, kano, kassai and puffin; `token` for gold; `item`
  for item. Any action whose object is not drawn on the board falls back to the panel, so nothing can become
  unreachable. Decisions are `describeAction`'s subjects, grouped with `groupActions` (reused, not reinvented).
- **Resource counter: no cost arithmetic on the client.** At rest it shows the server's `resources` (what earlier
  payments left). While cards are pitched in preview it shows the **pool**: `resources` plus the printed pitch of the
  previewed cards. It says in words that the cost is not paid yet. The amount left after the cost arrives from the
  server once the action is sent. Computing it earlier would need the action's cost, which only the engine knows
  (surcharges, discounts). Style: Ivory on Graphite, like the stat tiles, with a Gold edge while it is a preview.
- **Colours.** The legal-action green (`--pp-legal: #6FCF8E`) is new to the palette and matches none of the three pitch
  colours. Payment uses Antique Gold (`--pp-gold`). Both are the same glow around the art, and each is always paired
  with a written chip (**Playable**, **Can pay**, **Selected**, **Pitched, not sent yet**), so a mark never depends on
  colour. The chip text is also in the card's accessible name.
- **Escape.** The card preview's Escape (Stage A, WCAG 1.4.13) now runs in the capture phase and marks the key as used.
  With a preview open, the first Escape closes it and a second Escape cancels the selection. One press never does both.
- **Focus.**
  - A selected card keeps focus.
  - Pitching a card moves it out of the hand, so focus moves to the next card that can pay.
  - When the move picker or the provisional list opens, focus moves to the panel's "Selected" heading.
  - After a server update, focus goes to the decision heading, as before.
  - The panel's live region announces the selected decision and what it still needs.
- **Identical labels.** Kassai's variants banish two of several identical copies, so in the provisional list they would
  read the same. Labels that would still be equal also give the graveyard positions the variant names, or else
  "option N". Stage C's dialog should replace this wording.

## Findings fixed during verification

- **A clicked card's preview stayed open over the board.** Clicking a card focuses it (`tabIndex=0`). Focus opens the
  preview (a Stage A source that persists until blur), so after selecting Dash I/O's deck top, its preview sat left of the
  deck, over the hand, and swallowed the click on the card to pitch. The real-mouse check showed it:
  `elementFromPoint` on the hand card returned the preview's card text. Two fixes:
  - Focus opens the preview only when it is `:focus-visible` (keyboard).
  - Activating a card (click, Enter, Space) closes its preview.

  Keyboard previews are unchanged.
- The mark chip carried `data-mark` too, so `[data-mark=pay]` also matched the chip `<span>`, and the app's
  focus-the-next-payer step would have tried to focus it. The chip now uses `data-chip`.
- At 1280 px the at-rest counter ("Resources 0") overflowed the narrow pitch zone into the deck. The counter is now
  stacked like a stat tile (label above the number), and chips wrap instead of truncating.
- While a decision was selected, the panel still said "N cards … are marked Playable". It now says that only with
  nothing selected.

## What changed

| File | Change |
|---|---|
| `apps/web/src/features/pitch-perfect/select.ts` | New, pure: `objectOf` (action → board object), `boardObjects`, `decisions` (decisions on / off the board), `stepOf` (none / pick a move / pay / choose / send), `select`, `pitch`, `marks`, `remainingLabels`. Only filters `legalActions`. |
| `apps/web/src/features/pitch-perfect/board.tsx` | `Board` takes the selection: marks and handlers on every board card, pitched-in-preview cards moved from the hand to the pitch zone, `ResourceCounter`. `Decision` lists the off-board actions or, with a selection, the move picker / payment instruction / provisional list and Cancel. `ActionButton` can be a decision selector (`data-subject`) instead of a sender (`data-action`). |
| `apps/web/src/features/pitch-perfect/parts.tsx` | `BoardCard` takes an `interaction`: `data-object`, `data-mark`, a written chip, `role="button"` with click/Enter/Space when it can be activated; activating closes the preview; focus opens the preview only when focus-visible. `dismissOnEscape` marks the key as used; the preview's listener runs in the capture phase. |
| `apps/web/src/features/pitch-perfect/play.tsx` | Holds the selection (per revision), sends the single remaining legal entry at once, Escape cancels, focus moves as above. Request, 409, retry and recovery paths unchanged. |
| `apps/web/src/features/pitch-perfect/pitch-perfect.module.css` | `--pp-legal`, mark glows and chips, resource counter, selection panel. |
| `apps/web/src/features/pitch-perfect/select.test.ts` | New: marks equal the objects named by the legal actions; every legal action reachable; ordered narrowing on the real Dash I/O variants; non-payable pitches ignored; two orders never offered as a choice; move picker; direct send; provisional list; distinct labels for identical copies; stale revision; rendering of marks, pitched preview, counter, panel and Cancel. |
| `apps/web/src/features/pitch-perfect/board.test.ts` | The Stage 3 "sends each legal action" panel test is replaced by "the panel lists only off-board actions"; the Escape tests pass `preventDefault` and check it. |
| `scripts/pitch-perfect/reachability.ts` | New: every legal action of every walked state of all 71 puzzles is reached through `select.ts`'s own steps. |
| `scripts/pitch-perfect/direct-play.cjs` | New CDP helper: takes an action the way a player does (object or panel entry, move, pitches, list), with its own independent action → object mapping; `assertCoverage` compares the green marks to it. |
| `scripts/pitch-perfect/direct-play-check.cjs` | New real-browser check for this stage (below). |
| `scripts/pitch-perfect/{playmat-check,browser-playtest,fault-playtest,brand-check}.cjs` | Play through direct play instead of the removed full panel; brand-check measures the new chips, counter and selection panel. |

## Verification

| Check | Result |
|---|---|
| `cd apps/web && npx tsc --noEmit` | 0 errors |
| `cd apps/api && npx tsc --noEmit` | 0 errors |
| `npx eslint` on `src/features/pitch-perfect` and `src/app/(public)/pitch-perfect` | clean (the 4 errors `npx eslint .` reports are in files this branch does not touch: public profile, mobile nav, profile, Fragments rail) |
| Root `npm test` | 96 files, 794 tests, all passing (`select.test.ts` new with 14 tests, one of them the restart regression; `board.test.ts` one test replaced, two updated) |
| Production build (`npm run build`) | exit 0 |
| `git diff main -- research/perfect-turn/ packages/shared/src/pitch-perfect/contract.ts apps/api` | empty |
| `scripts/pitch-perfect/reachability.ts` | 71 puzzles, 37,488 states, 95,307 legal actions: **0 unreachable**; every card-, weapon-, hero-, token- and item-tied action is on the board, never in the panel; no provisional list with two equal labels |
| `scripts/pitch-perfect/direct-play-check.cjs` (1280 and 1920) | pass, below |
| `scripts/pitch-perfect/playmat-check.cjs` (Stage A, now playing by direct play) | pass: 15 zones, no painted overlap, positions, hover WCAG cycle, Escape during a switch, five certified lines to PITCH PERFECT, at 1280 and 1920 |
| `scripts/pitch-perfect/browser-playtest.cjs` | pass at 390 and 1280: all three objectives (PITCH PERFECT, finish early, below threshold, threshold met, value), Dash I/O, Kano's look, 409 stale revision, keyboard, signed-in catalog and leaderboard |
| `scripts/pitch-perfect/fault-playtest.cjs` | pass: a move fails at the network, restart, the next move is sent; 503 on restore, retry, no new run |
| `scripts/pitch-perfect/brand-check.cjs` | pass, 105 measurements, 0 failures, including Playable chip 11.9:1 and its green border 7.6:1, Can pay border (Gold) 7.9:1, Selected chip (Obsidian on green) 9.3:1, counter number 11.7:1 and label 7.0:1, move buttons, Cancel and the selection text |

### Direct play in the browser (`direct-play-check.cjs`)

(Results after the correction below; the restart step was added by it.)

Run on the real web app, API and PostgreSQL with headless Chrome, at 1280×900 and 1920×1080, each step a real
mouse click or key press unless noted:

- **Payment narrowing (Dash I/O, `iii-io-56`).** The revealed top `c3` has two variants, `[c1,c2]` and `[c2]`. The
  test computes the expected marks itself from `legalActions`:
  - After selecting the top card, **Can pay** marks `c1` and `c2`, and no other object stays marked Playable.
  - After pitching `c1`, only `c2` can pay. `c1` sits in the pitch zone as "Pitched, not sent yet", and the counter reads
    "1 resources in the pool, cost not paid yet".
- **Cancel and Escape.** Cancel returns `c1` to the hand and the marks equal the legal actions again. Doing it again
  with Escape (one press) gives the same result. **0 requests** were made across select, pitch, Cancel and Escape (the
  page's `fetch` is wrapped and counted).
- **Send without an extra click.** Pitching `c2` alone sends `{"kind":"io-play","card":"c3","pitch":["c2"]}` at once:
  one POST, revision 0 → 1.
- **Restart during payment.** Pitching `c1` in preview and then restarting gives a new run, also at revision 0. It has
  no selection, nothing is pitched and `c1` is back in the hand. Pitching `c2` alone then sends exactly
  `{"kind":"io-play","card":"c3","pitch":["c2"]}`.
- **Move picker.** The Teklo Plasma Pistol asks first between Load and Attack.
- **Provisional list.** Zero to Sixty settles its payment and then lists **No boost** and **Boost**. Cancel sends
  nothing.
- **Keyboard only.**
  1. Tab reaches the Zipper Hit card (Ivory ring, solid 3px). Enter selects it.
  2. Escape cancels, and focus stays on the card.
  3. Space selects it again. Tab reaches the card marked Can pay, and Space pitches it.
  4. Tab reaches the variant in the provisional list, and Enter sends the exact entry.
- **Play-throughs by direct play only** (board, Other actions, move picker, provisional list; never a full action
  list). Before every action, the green marks equalled exactly the objects named by the legal actions, every marked
  card was drawn, the panel listed exactly the off-board moves, and nothing in it sent an action by itself:

  | Puzzle | Objective / why | Actions | Result |
  |---|---|---|---|
  | `ira-01-finish-last` | MAXIMUM_DAMAGE | 4 | PITCH PERFECT |
  | `dash-08-neutralized-pressure` | MINIMUM_DAMAGE | 4 | PITCH PERFECT |
  | `value-arakni-70-pitch-or-infect` | MAXIMUM_VALUE | 6 | PITCH PERFECT |
  | `iii-io-56-permission-and-crank` | Dash I/O's deck top, multi-card payment | 9 | PITCH PERFECT |
  | `ii-kano-37-crucible-or-look` | Kano's look, then the banish choice | 11 (+2 looks) | PITCH PERFECT |
  | `iii-puffin-48-retrieve-or-play` | items | 7 | PITCH PERFECT |
  | `iii-kassai-51-next-weapon-hit` | Kassai's banish choices | 10 | PITCH PERFECT |
  | `iii-terra-53-earth-at-finish` | Terra's pay-and-finish | 3 | PITCH PERFECT |
  | `iii-kayo-59-five-is-six-off-chain` | play or discard the same card | 5 | PITCH PERFECT |
  | `ii-fai-26-burn-or-retrieve` | hero retrieving from the graveyard, banish options | 9 | PITCH PERFECT |

  How the actions were taken, per viewport:
  - 21 by one click on the board.
  - 11 by board + one pitch, and 2 by board + two pitches (multi-card payment).
  - 6 by board + provisional list.
  - 2 by board + move picker.
  - 15 from the panel directly, 3 by panel + provisional list, and 10 by panel + finish confirmation.

### Captures

| | |
|---|---|
| Dash I/O at 1280: Playable marks on the pistol, the deck top and both hand cards; Finish under Other actions | ![](./stage-b/1280-payment-1-marks.jpg) |
| Deck top selected: Can pay (Gold) on both hand cards, Cancel in the panel | ![](./stage-b/1280-payment-2-pay.jpg) |
| After pitching Zero to Sixty: in the pitch zone, Pool 1, only Zipper Hit can pay | ![](./stage-b/1280-payment-3-pitched-preview.jpg) |
| After Cancel: the card back in the hand, nothing sent | ![](./stage-b/1280-payment-4-cancelled.jpg) |
| The pistol's two moves | ![](./stage-b/1280-choices-1-pick-a-move.jpg) |
| Provisional list: No boost / Boost | ![](./stage-b/1280-choices-2-provisional-list.jpg) |
| The same at 1920: marks, pay, pitched preview, list | ![](./stage-b/1920-payment-1-marks.jpg) ![](./stage-b/1920-payment-2-pay.jpg) ![](./stage-b/1920-payment-3-pitched-preview.jpg) ![](./stage-b/1920-choices-2-provisional-list.jpg) |
| Results reached by direct play: Arakni (value) and Kassai at 1280 | ![](./stage-b/1280-max-value-result.jpg) ![](./stage-b/1280-kassai-result.jpg) |

## Correction after cross-review

**P2 (rathe-revision on `94fea35`): an unsent selection survived a restart.** Reproduced by the reviewer:
1. Select Dash I/O's deck top and pitch `c1` in preview.
2. Restart the puzzle.
3. Click `c2`.

The new run sent `pitch: ["c1","c2"]`, mixing in a card pitched in the previous run.

Root cause, confirmed in the code:
- `stepOf` validated a selection only against `run.revision`, and a restarted run starts again at revision 0.
- `show()` in `play.tsx` clears `pending.current` for every run it shows, but did not clear the selection.

Fix (both, as defence in depth):
- `show()` clears the selection exactly as it clears `pending.current`. Any run the server sends (restart, resume,
  reload after a 409, an applied action) drops a decision being prepared and its previewed pitch.
- A `Selection` also carries the `runId` it was made on. `stepOf` and the Escape listener ignore a selection from
  another run, even at the same revision.

Regression tests:
- `select.test.ts`: "drops a selection made on another run, even at the same revision". It pitches `c1` on one run,
  then checks that a run with another `runId` at the same revision shows no step, has only Playable marks, and ignores
  a further pitch. It **fails without the fix** (verified by reverting `select.ts`: 1 failed) and passes with it.
- `direct-play-check.cjs` (new **restart** step, at 1280 and 1920) runs the reviewer's exact scenario in the browser,
  through the real Restart dialog. The new run has a different `runId` at the same revision 0. After the restart there
  is no selection, `c1` is back in the hand and the marks equal the legal actions. Pitching `c2` alone sends exactly
  `{"kind":"io-play","card":"c3","pitch":["c2"]}`.

Reverification after the fix:
- tsc: 0 errors in web and api. ESLint is clean on the Pitch Perfect paths.
- Root `npm test`: 96 files, 794 tests.
- Build: exit 0.
- Reachability: 95,307 actions, 0 unreachable.
- Browser checks: `direct-play-check` (all steps, both viewports), `playmat-check`, `browser-playtest`,
  `fault-playtest` and `brand-check` (105 ok, 0 fail) all pass.
- The protected diff is still empty.

### How to rerun

Same stack as Stage A (disposable database, `scripts/future-sight/local-auth.mjs`, API, `next dev -p 3100`, Chrome on
9333). The oracle needs the ten puzzles above:
`(cd apps/api && npx tsx --tsconfig tsconfig.json ../../scripts/pitch-perfect/oracle.ts <ids>) > /tmp/pitch-perfect-oracle.json`,
then `node --experimental-websocket scripts/pitch-perfect/direct-play-check.cjs`. Reachability needs no stack:
`(cd apps/api && npx tsx --tsconfig tsconfig.json ../../scripts/pitch-perfect/reachability.ts)`.

## Known limits, for later stages

- The provisional list (Stage C replaces it with the choices dialog) and the Other actions list (Stage D's menu) are
  explicitly temporary.
- A pointer that crosses an open preview keeps it open (Stage A's WCAG 1.4.13 "hoverable"); with direct play the
  preview can sit over cards the player wants next. Activating a card now closes its own preview, which covers the
  common path; a broader placement review belongs to Stage H (polish).
