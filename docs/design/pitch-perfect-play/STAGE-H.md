# Pitch Perfect play screen redesign — Stage H: final polish, and the eight stages together

Branch `feat/pitch-perfect-playmat`, PR #38, on top of Stage G (`125e4fd`, READY TO MERGE on `7bd4430`). Scope as
approved in [PROPOSAL.md](./PROPOSAL.md) §3, Stage H:
- Stage 4 identity;
- a full contrast and responsive pass over every new screen and state together;
- a final cross-review;
- the items left for Stage H in STAGE-E.md and STAGE-G.md.

This is the last stage of the approved plan.

Untouched: the engine, the API, the contract (`packages/shared/src/pitch-perfect/contract.ts`),
`research/perfect-turn/`, the shared Codex components, Guess, Fragments and every other minigame. F2 is still a
proposal. The formal design record (README, art-direction, acceptance and FREEZE, in the three-of-a-kind format) is
**not** written yet. The brief says that happens after the owner approves the finished screen in person.

Final review (rathe-revision) on `742d325`, covering Stage H and the accumulated A–H changes: **READY TO MERGE**,
with no unresolved findings.

The reviewer's own checks:
- the web and API typechecks pass;
- the finish-scroll component checks pass: focus stays on the result, the links scroll into view, and the heading
  takes priority when the column cannot fit;
- the protected diffs and the diff check are clean;
- 804/804 tests pass with two workers. Its first run, with typechecks running at the same time, had one timeout in
  an unchanged Future Sight test, which passed on the rerun.

The reviewer did not rerun the full browser and build checks; the results below are on the same SHA.

## The eight stages

| Stage | What it did | Verdict |
|---|---|---|
| A | The board as a playmat: a zone grid (head, chest, arms, legs, weapons, items and tokens, hero, arsenal, pitch, deck, graveyard, banished, hand), card art, hover/focus to enlarge | READY TO MERGE (`fcc2be5`, after two correction rounds) |
| B | Direct play: select a card or object on the board, pay by clicking the cards marked Can pay, Cancel/Escape | READY TO MERGE (`3ffc4a0`, after the P2 restart fix) |
| C | The choices dialog: one question per field the variants differ in (mode, boost, crank, banish…), with Back and Cancel | READY TO MERGE (`762f573`) |
| D | Turn actions: the moves with no card on the board (finish, close the chain, Kano's look, resolve…) in their own panel beside the board | READY TO MERGE (`79ce5c7`) |
| E | The information band: objective with progress (hidden maximum never shown), counters, action log | READY TO MERGE (`49604b8`) |
| F | F1: a "Waiting to resolve" zone for non-attacks on the stack. **F2 (an active effects list) is a proposal only** | F1 READY TO MERGE (`3743467`) |
| G | The result beside the board left as the turn ended; the band reads final and follows the server's verdict | READY TO MERGE (`7bd4430`) |
| H | This stage: the items below, a contrast and responsive pass over A–G together, keyboard-only play end to end | READY TO MERGE (`742d325`, A–H as a whole) |

## The three items carried over

### 1. A visible caption on the final board (STAGE-G)

Above the board, once the run is over: **THE BOARD AS THE TURN ENDED**.
- Styled like the other zone labels: Gold, small caps tracking, 0.75rem.
- `aria-hidden`, because the region's accessible name already says the same ("Board, as the turn ended"), so screen
  readers do not hear it twice.
- It sits in the board column only, and moves the board down by its height (about 30px). The result column does not
  move, so the result's top now sits slightly above the board frame (see the captures).

### 2. The result below the fold at 1280×900 (STAGE-E/G): fixed

**Measured before the fix:** when the run ends, focus goes to the result heading. That scrolled the heading into view
but nothing more. At 1280×900, on `ira-01`, the result panel ran from y 421 to 1029, and **Play this puzzle again**
and the links were at 1055–1133, below the fold. The browser check added in this stage failed on this.

**Two changes:**
- **Scroll on finish** (`play.tsx`). When the update that finishes the run arrives, the heading takes focus without
  scrolling. Then the side column's last element (the links) is scrolled into view with `block: "nearest"`. If the
  result and its links cannot all fit, the heading comes first. Scrolling during play is unchanged.
- **A two-column score grid beside the board** (`.side .scoreGrid`). The grid's 150px minimum did not fit two columns
  in the 340px side column, so every score stood alone on its own row. At 128px it takes two columns.

**After the fix,** the result panel and all its links are fully on screen:

| Viewport | Puzzle | Result panel | Last link |
|---|---|---|---|
| 1280×900 | `ira-01` (MAXIMUM_DAMAGE) | y 188–796 | 876–900 |
| 1280×900 | `dash-08` (MINIMUM_DAMAGE) | y 182–796 | 876–900 |
| 1280×900 | `value-arakni-70` (MAXIMUM_VALUE, the tallest panel: value breakdown) | y 40–796 | 876–900 |
| 1920×1080 | the same three | y 220–976 at most | 1056–1080 |

### 3. "Actions taken" counts Kano's looks; the log does not (STAGE-E/G)

Both numbers are right. The server counts every accepted request in `actionCount`, looks included. The log lists the
history, which holds the moves only.

The counter now says so when they differ. Under "of 100 allowed", it reads **"1 is a look at your deck, not in the
log"** (or "N are looks…"). It shows only when `actionCount` exceeds the history length; no other rule moves to the
client. A unit test covers 0, 1 and 2 looks, and fails without the change.

## Contrast and responsive pass, every state together

`brand-check.cjs` now runs over **390×844, 1280×900 and 1920×1080** in one pass. It measures contrast on the rendered
pixels: the text or border is hidden, the region behind it is captured, and the worst pixel counts. It does this for
every route and every new board state:
- **Routes:** hub tile, catalog, How to play, **leaderboard** (new here). Overflow is 0 at every width.
- **Board, active:** marks, move picker, payment (with the Turn actions waiting note), information band, zones, cards,
  preview, face-down deck, focus rings. The board itself is desktop-only by design; at 390 the play route still loads,
  plays, and does not overflow.
- **Board with the choices dialog open** (new): eyebrow, title, prompt, options, option border, Cancel.
- **Board with an ability waiting to resolve**: the Waiting to resolve label and the Resolve entry in Turn actions
  (new).
- **After Kano's look:** the looks note (new).
- **The finish confirmation** (new). See the note under Identity.
- **Result**, for each verdict beside the final board (new): badge, board caption, final note, explanation, score
  labels and numbers, guest note, Play again, links. Plus the PITCH PERFECT badge, with its shine paused across the
  sweep.

**Result: 257 measurements, 0 failures.** The lowest are the Gold 55% borders at 3.40:1, against a 3:1 requirement
(catalog, move picker, dialog options).

One check was corrected rather than the page. Below 700px the leaderboard hides its header row visually (`clip`, 1px)
and labels each cell with `::before`. With rows present, the first run measured the hidden header, sampling whatever
lay under that 1px box, and reported 3.78:1. On mobile the check now measures the visible `::before` label instead:
7.09:1. On desktop the column header measures 6.82:1.

## Stage 4 identity across the screen

Every rule added in A–H uses the Stage 4 palette:

| Kind of rule | What it uses |
|---|---|
| Colours | Tokens or their alpha variants: Gold `217 188 122`, Obsidian `20 24 30`, Graphite `36 43 53`, legal green `111 207 142` |
| Shadows and the dialog backdrop | Black or near-black |
| Fonts | `--font-display` (Cinzel) for headings and the caption, `--font-mono` for figures, the body face elsewhere |

No new raw colour or font appears in the diff against `main`. Seen together, every panel shares the same voice:
- The play screen: header, information band, playmat, Your decision, Turn actions, the choices dialog, the card
  preview, the result.
- They share Graphite panels, Gold eyebrows and Cinzel headings, Ivory text, Gold 55% control borders, and the Ivory
  3px focus ring. See the captures below.

**One seam, left as is: the finish (and restart) confirmation.**
- It is the shared Codex `ConfirmModal` (`components/ui/confirm-modal.tsx`), also used by Guess single-player and
  co-op, and it was on `main` before this redesign.
- So it shows the Codex look: plum panel, parchment text, and the global 2px Gold focus ring instead of Pitch Perfect's
  3px Ivory one. The keyboard check below reports it as the "solid 2px" ring.
- Its contrast passes: title 16.18:1, description 10.68:1, buttons 10.68:1 and 15.09:1.
- Restyling it would change Guess, which is out of scope. A Pitch Perfect confirmation, or a theme prop on the shared
  modal, is a small follow-up if the owner wants one.

## Keyboard only, end to end

New in `direct-play-check.cjs`: **keyboard-play**. It plays the certified line of one puzzle per objective type,
from the first move to the result, using **Tab and Enter only**. There are no clicks and no scripted focus beyond
the starting point. It runs at 1280×900 and at 1920×1080.

For every control the line needs, the check asserts a visible focus ring (outline not `none`, at least 2px). That
covers the board card or object, the move picker, each card that pays, each choices-dialog option, the Turn actions
entry and the finish confirmation.

| Puzzle | Objective | Steps, per action | End |
|---|---|---|---|
| `ira-01-finish-last` | MAXIMUM_DAMAGE | board, board, board, menu+confirm | ★ Pitch Perfect, focus on the result |
| `dash-08-neutralized-pressure` | MINIMUM_DAMAGE | board, board+dialog, board+pitch, menu+confirm | ★ Pitch Perfect, focus on the result |
| `value-arakni-70-pitch-or-infect` | MAXIMUM_VALUE | board+pitch+pitch, menu, board, menu, board, menu+confirm | ★ Pitch Perfect, focus on the result |

The whole flow is exercised: selection, payment, choices, Turn actions, result. Rings seen: solid 3px (Pitch Perfect
controls) and solid 2px (the shared confirmation). At the end, focus is on the result, and the panel and its links
fit the viewport, as in item 2.

## A flaky check found and fixed

The first full run failed on Stage G's hover check: hovering the hero on the final board of `ira-01` did not open the
preview. It failed only on the first play-through after a cold start; repeated runs passed.

**Root cause:** the board's card art is lazy and remote. On a cold cache, art arrived between measuring the card and
moving the pointer, and shifted the layout under it.

**Fix:** the check now waits for the board's images first, and on failure names the card actually under the pointer.
It passed on a fresh Chrome profile at 1280 and 1920, three play-throughs each.

The page was not at fault: once the art has loaded, the preview opens.

## What changed in the code

| File | Change |
|---|---|
| `apps/web/src/features/pitch-perfect/board.tsx` | The final-board caption. The looks note in `RunStats`, from `actionCount − history.length`. |
| `apps/web/src/features/pitch-perfect/play.tsx` | On finish, the result and its links scroll into view together, the heading first if they cannot all fit. |
| `apps/web/src/features/pitch-perfect/pitch-perfect.module.css` | `.boardCaption`; `.side .scoreGrid` in two columns. |
| `apps/web/src/features/pitch-perfect/board.test.ts` | One test for the looks note (0, 1 and 2 looks) and the caption. **It fails without the change** (stash `board.tsx`: 1 failed, 22 passed). |
| `scripts/pitch-perfect/direct-play-check.cjs` | New **keyboard-play** step: Tab/Enter only, focus ring on every control, the result fitting the viewport. **This failed before the scroll fix.** The hover check waits for the card art. `PITCH_PERFECT_ONLY=<step>` runs a single step. |
| `scripts/pitch-perfect/brand-check.cjs` | A 1920 viewport and the leaderboard at every width. On desktop: the choices dialog, waiting to resolve, the looks note, the payment waiting note, the finish confirmation, both finish-at-once results, and the PITCH PERFECT panel. The mobile leaderboard measures its visible `::before` labels. |

## Final verification

| Check | Result |
|---|---|
| `cd apps/web && npx tsc --noEmit` | 0 errors |
| `cd apps/api && npx tsc --noEmit` | 0 errors |
| `npx eslint src/features/pitch-perfect "src/app/(public)/pitch-perfect"` | clean |
| Root `npm test` | 96 files, 804 tests, all passing |
| Production build, from a clean `.next` | exit 0 |
| `git diff main -- apps/api packages/shared research/perfect-turn` and `git diff 125e4fd -- apps/api packages/shared research` | empty |
| `git diff --check` | clean |
| `direct-play-check.cjs` (1280 and 1920) | pass. Every step: payment, restart, choices, keyboard, menu, effects, verdicts and the new keyboard-play. All ten certified lines reach PITCH PERFECT by direct play, with the Stage G result checks at each end. |
| `playmat-check`, `browser-playtest`, `fault-playtest` | pass |
| `brand-check` (390, 1280, 1920) | pass: 257 measurements, 0 failures |

### Captures

| | |
|---|---|
| `value-arakni-70` finished by keyboard at 1280×900: the result, value breakdown and links fit beside the final board | ![](./stage-h/1280-keyboard-play-max-value.jpg) |
| `ira-01` finished by keyboard at 1280×900 | ![](./stage-h/1280-keyboard-play-max-damage.jpg) |
| Objective not met at 1280: the caption, "Final damage 0 of 10", the two-column score | ![](./stage-h/desktop-result-missed.jpg) |
| After Kano's look: "Actions taken 2 … 1 is a look at your deck, not in the log"; Kano waiting to resolve | ![](./stage-h/desktop-play-looks.jpg) |
| The choices dialog over the board | ![](./stage-h/desktop-play-choices.jpg) |
| Turn complete at 1920 | ![](./stage-h/wide-result-complete.jpg) |
| The leaderboard at 390 | ![](./stage-h/mobile-leaderboard.jpg) |

## Still open, for the owner

- **F2 (active effects): proposal only, awaiting owner approval.** Option B, recommended in STAGE-F.md, is a
  server-side `effects` presentation field. It needs an additive API/contract change and leaves the engine untouched.
  Option A, tagging the engine's buffs with their source, is not recommended. Nothing of F2 is implemented.
- **The shared confirmation's Codex look** (see Identity).
- **Two Stage D polish notes,** left as they are:
  - a waiting Turn actions entry uses the screen's existing `aria-disabled` look (dimmed, with a progress cursor);
  - after a click on a card, its enlarged preview stays open while the pointer rests on it, which is Stage A's
    hover behaviour.
- **The formal design record** (README, art-direction, acceptance and FREEZE) is to be written once the owner has
  reviewed the finished screen in person and approved it.
- **Merging PR #38** is the owner's decision.
