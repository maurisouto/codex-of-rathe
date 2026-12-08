# Pitch Perfect play screen — board density (follow-up to A–H)

Branch `feat/pitch-perfect-board-density`, from `main` at `81e3939` (PR #37 and PR #38 merged). This is a new task
with its own PR, opened after the owner played real scenarios: on a laptop the board needed constant vertical
scrolling.

Untouched: the engine, the API, the contract (`packages/shared/src/pitch-perfect/contract.ts`),
`research/perfect-turn/`, the position of every playmat zone (Stage A), and the hover-to-enlarge system (Stage A),
which is reused as it is.

PR: not opened from this session (the GitHub connector returned `403 Resource not accessible by integration`). The
branch is pushed; open it from
https://github.com/maurisouto/codex-of-rathe/compare/main...feat/pitch-perfect-board-density?expand=1 ·
Review (rathe-revision): **READY TO MERGE** on `6d614d0`, with no blocking finding. Its one non-blocking finding was
fixed in `248581e`, which it reviewed as a delta and rated **READY TO MERGE** (see [Cross-review](#cross-review)).

## The cause

The `.playmat` grid stacks five rows:
1. the combat chain;
2. head, graveyard and the stack;
3. chest, arms, weapons, hero, pitch and deck;
4. legs, arsenal and banished;
5. the hand.

The information band from Stage E sits above it. Every card on the board was a full card: artwork at `5/7` plus a
caption with name, pitch and note. Every empty position was also a full card-sized frame at `5/7`.

Equipment is empty in all 71 puzzles. Even so, its four empty frames held rows 2 and 4 at a card's height. A graveyard
or banished pile added a full card plus 26px per extra card, and the chain strip was a row of full cards. With the
hand below, the board measured 756 to 1276px at 1280×900. That is taller than the screen, so the hand was below the
fold on almost every step.

## What changed

### 1. Graveyard, banished, combat chain and equipment: art only

These zones now draw **art-only thumbnails** through a new `compact` mode of `BoardCard` (`parts.tsx`):
- **What the thumbnail is.** The card's artwork cropped to its illustration (`4/3`, positioned at the upper part of the
  card), with no caption: no name, pitch or note strip.
- **Revealing the full card.** It uses the **existing** `PreviewProvider` from Stage A: the same figure, the same
  `onMouseEnter`/`onFocus` handlers and the same preview panel. Nothing new was built. Hover or keyboard focus opens
  the full card beside the thumbnail, exactly as for any other board card.
- **Accessibility.** Nothing is lost for assistive technology. The figure keeps its full accessible name: zone, name,
  pitch, note and mark. For example, "Graveyard. Zipper Hit (Blue). Pitch 3 (Blue)" or "Chain link 1. Teklo Plasma
  Pistol. Chain link 1". It also keeps `aria-describedby` to the preview.
- **Layout.** The graveyard and banished piles lay their thumbnails out as a small grid (`.thumbs`), not as an
  overlapping stack of full cards. The chain links are thumbnails 48–72px wide.
- **Equipment** is always empty. Its four positions, and an empty graveyard or banished zone, are a short labelled strip
  (`EmptySlot compact`, 40px high), not a card-sized frame. The labels are unchanged.

### 2. Legal-action marks in a compact zone: checked against the engine, kept in words

I did not assume these zones never act. `scripts/pitch-perfect/compact-zones-survey.ts` walks the same sample as the
Stage B reachability check: 71 puzzles, 37,488 states. In every state it takes the card each **raw** legal action is
taken with (`play`, `io-play`, `discard`, `uzuri`), before the client routes anything onto the board, and looks up the
zone that card is in.

| Zone | Cards with a legal action | Example |
|---|---|---|
| Hand | 12,925 | `ira-01` Head Jab |
| Arsenal | 1,777 | `dash-06` Zero to Sixty |
| **Banished** | **1,628** | `kano-13-beyond-one-action`: Zap, after Kano's look banishes it |
| Deck (revealed top) | 207 | `iii-io-56` Mini Forcefield |
| Graveyard, combat chain, equipment | **0** | — |

**Banished does act.** A card played from the banished zone keeps the full Stage B treatment in compact mode:
- `data-mark="legal"`/`pay`/`selected` with its glow around the art;
- `role="button"`, `tabIndex=0`, Enter/Space/click;
- the written chip (**"Playable"**, **"Can pay"**, **"Selected"**) under the thumbnail, visible without hover, on one
  line. A marked thumbnail takes its zone's full width, so the chip fits.

The graveyard and the chain are not wired for actions at all; that was so before this change, and the survey confirms
the engine never offers one there. If a future puzzle does, the compact card already shows the chip for any mark.

### 3. The hand and the rest: full cards, unchanged

The hand keeps the full card and the fan, uncompressed. So do the hero, weapons, arsenal (with a card), pitch, deck
and items/tokens.

**One minor layout adjustment, needed for the rows to really shrink.** An **empty** arsenal is now the same short strip
as empty equipment. Row 4 holds the legs, the arsenal and banished. If the arsenal's empty frame stayed card-sized, it
would hold that row at a card's height even with banished compact and the legs a strip. A card in the arsenal is still
a full card.

### 4. The grid rows

`.playmat` already sizes its rows to their content (`align-items:start`, no fixed `grid-template-rows` or
`min-height`), so no row rule had to change. Rows 2 and 4 used to be held tall by the full-size equipment frames and
piles. Now that their content is compact, they shrink: row 4 at 1280 goes from 124–311px to 40–188px, depending on
whether the arsenal holds a card or banished holds a marked card. The measurements below read `gridTemplateRows` from the live grid.

## Measured: board height, before and after

The new **`density`** step of `scripts/pitch-perfect/direct-play-check.cjs` plays each certified line by direct play
and measures the board on every step:
- the board region's height;
- its resolved grid rows;
- whether every hand card is inside the viewport once the board is scrolled to its top.

The "before" run is the same script, on the same lines, with the web changes stashed (`PITCH_PERFECT_DENSITY_BASELINE=1`
only measures).

| Puzzle (why) | 1280×900 before | 1280×900 after | 1920×1080 before | 1920×1080 after |
|---|---|---|---|---|
| `ii-fai-40-draw-the-rupture` (graveyard fills) | 901–1219px | 575–874px (**−28%** at the tallest) | 1186–1529px | 653–1042px (−32%) |
| `iii-kassai-51-next-weapon-hit` (4 banished + graveyard) | 952–1276px | 662–760px (**−40%**) | 1237–1532px | 755–868px (−43%) |
| `ii-fai-25-free-at-three` (chain of several links) | 842–1115px | 575–696px (**−38%**) | 1127–1426px | 653–811px (−43%) |
| `kano-13-beyond-one-action` (a Playable card in banished) | 756–1099px | 589–916px (−17%) | 1058–1349px | 699–998px (−26%) |
| `ira-01-finish-last` (graveyard, banished empty) | 756–897px | 572–591px (**−34%**) | 1058–1239px | 714–734px (−41%) |

**The hand.** Before, at 1280×900, with the board scrolled to its top, the bottom of the hand was up to **1207px**
below the board's top, beyond a 900px screen. After, the deepest hand bottom across all five lines is **877px**
(`kano-13`, with two banished cards Playable); at 1920×1080 it is 1032px. The check asserts that **every hand card is
fully inside the viewport, at every step of every line, at both sizes**, and it passes.

### Captures (1280×900, the board scrolled to its top; same step before and after)

| | Before | After |
|---|---|---|
| Kassai: 4 banished, 2 in the graveyard | ![](./board-density/before-1280-banished.jpg) | ![](./board-density/after-1280-banished.jpg) |
| Fai 25: chain of 3 links | ![](./board-density/before-1280-chain.jpg) | ![](./board-density/after-1280-chain.jpg) |
| Fai 40: chain of 4 links, graveyard | ![](./board-density/before-1280-graveyard.jpg) | ![](./board-density/after-1280-graveyard.jpg) |
| Kano 13: two Zap banished, **Playable** under each thumbnail | ![](./board-density/before-1280-banish-play.jpg) | ![](./board-density/after-1280-banish-play.jpg) |
| Ira 01: graveyard and banished empty | ![](./board-density/before-1280-empty.jpg) | ![](./board-density/after-1280-empty.jpg) |
| 1920×1080, Kassai | ![](./board-density/before-1920-banished.jpg) | ![](./board-density/after-1920-banished.jpg) |
| 1920×1080, Ira 01 | ![](./board-density/before-1920-empty.jpg) | ![](./board-density/after-1920-empty.jpg) |

## Defects found along the way

Each fix below has a confirmed root cause and a check that fails without it.

1. **The mark chip on a compact banished card broke letter by letter.** The first version put the chip *beside* the
   thumbnail, in a two-column grid. At 1280 the banished column is about 86px wide. That left the chip about 24px,
   and `overflow-wrap:anywhere` wrapped "Playable" over five lines. The chip now sits *under* the thumbnail, on one
   line (`white-space:nowrap`), and the marked thumbnail takes the zone's full width.
   - **Regression check:** the `density` step asserts that every mark chip in a compact zone is exactly one line. Run
     against the first version, it failed: `1280-density banish-play …: a marked banish card's "Playable" is broken
     over 5 lines`.
2. **A flaky Stage G check: hover on the final board.** This was in the check, not the app, and was already there before
   this branch: on `main`'s code it failed 2 of 4 runs. The check called `scrollIntoView` on a card and read its
   position in the same tick. Two scrolls could still move the page after that read:
   - **The finish scroll.** `globals.css` sets `scroll-behavior:smooth` on `html`, so the Stage H scroll on finish
     (`scrollIntoView({ block: "nearest" })`) is animated, and it could still be running.
   - **The check's own scroll.** It could land a frame later. Instrumented, the only scroll call was the check's; the
     scroll event arrived 15ms later at 462px, while the card had been measured at 310px.

   Either way the page moved after the read (333 → 395 or 476px, for example), and the pointer landed on the hand or
   the arsenal strip instead of the card. Now `assertResult` and the `density` hover scroll the card into view, wait
   until the page has not scrolled for 300ms (`scrollSettled`), and only then measure.

   **Evidence.** Isolated, the max-damage line without the wait failed 3 of 3 runs, and 1 of 3 on a freshly started
   Chrome. With the wait, it passed 12 of 12 hovers, at 1280 and 1920.

### Not a code defect: a degraded test browser

At one point `playmat-check` failed its Stage A hover-travel step ("preview closed while the pointer moved onto it").
It failed the same way on `main`'s code, 3 of 3. The cause was the test browser:
- One helper process of the headless Chrome, which had been running for 37 minutes, was at 100% CPU, with a load
  average of 10–14.
- Each CDP mouse move took 300 to 1,100ms to arrive. So the pointer sat in the 8px gap between the card and the preview
  for longer than the 200ms grace, and the preview closed, which is correct behaviour.

After restarting Chrome, `playmat-check` passed 2 of 2 with no change, and every result below is on a fresh browser.

## What changed in the code

| File | Change |
|---|---|
| `apps/web/src/features/pitch-perfect/parts.tsx` | `BoardCard` gets a `compact` mode: artwork only, no `figcaption`, and a written mark chip under the art when marked. Same handlers, accessible name and preview. `EmptySlot` gets a `compact` mode: a short labelled strip. |
| `apps/web/src/features/pitch-perfect/board.tsx` | Compact cards for the graveyard and banished piles (as a `.thumbs` grid) and for chain links. Compact empty positions for the four equipment slots, an empty arsenal, and an empty graveyard or banished zone. |
| `apps/web/src/features/pitch-perfect/pitch-perfect.module.css` | The thumbnail crop (`4/3`, illustration), the `.thumbs` grid, the marked thumbnail with its chip on one line, the compact empty strip, and narrower chain links. These rules sit before the mark rules, so the legal/pay/selected glow still applies. |
| `apps/web/src/features/pitch-perfect/board.test.ts` | One test: compact zones have art only and no caption. A Playable card in banished keeps its mark, button role, chip and full accessible name. Hand, hero and weapons keep the full card. **It fails without the change** (`expected … to contain 'data-compact="true"'`). |
| `scripts/pitch-perfect/compact-zones-survey.ts` | New: which zones ever hold a card with a legal action, over the catalog. |
| `scripts/pitch-perfect/direct-play-check.cjs` | New `density` step, described above. `assertResult` reads a compact card's name from its artwork's alt text, and waits for scrolling to settle before measuring. |

## Verification

| Check | Result |
|---|---|
| `cd apps/web && npx tsc --noEmit` | 0 errors |
| `cd apps/api && npx tsc --noEmit` | 0 errors |
| `npx eslint src/features/pitch-perfect "src/app/(public)/pitch-perfect"` | clean |
| Root `npm test` | 96 files, 805 tests, all passing |
| Production build (`next build`) from a clean `.next` | exit 0 |
| `git diff main -- research/perfect-turn packages/shared apps/api` | empty |
| `compact-zones-survey.ts` | 71 puzzles, 37,488 states. Actionable cards in banished, none in the graveyard, chain or equipment (table above). |
| `direct-play-check.cjs` (1280 and 1920) | pass: every earlier step (payment, restart, choices, keyboard, menu, effects, verdicts, keyboard play, the ten playthroughs to Pitch Perfect) plus `density` |
| `playmat-check` | pass: 15 zones, no painted overlap, positions unchanged, equipment empty, previews beside the card |
| `browser-playtest`, `fault-playtest` | pass |
| `brand-check` (390, 1280, 1920) | pass: 257 measurements, 0 failures |

**The `density` step, at both sizes:**
- **Compact zones.** At every step of the five lines, no compact-zone card has a caption.
- **Hover and focus.** For each compact zone with a card (graveyard, banished, chain), the real mouse opens the full
  card, with the name expected from the catalog. Keyboard Tab reaches a card in the zone and shows a visible ring (≥2px)
  and the full card: 20 zone checks in all.
- **The Playable card in banished** (`kano-13`, two Zap after Kano's look):
  - it is `data-mark="legal"` and `role="button"`;
  - its chip reads "Playable", visible without hover, on one line;
  - it is played by direct play in the line, which then ends **Pitch Perfect**.
- **The hand** is fully inside the viewport, at every step.

The mark chip under a compact thumbnail is the same `.markChip`, Ivory with a green border. `brand-check` measures it
in a hand card's caption: 11.94:1 for the text and 7.60:1 for the border. Under a compact thumbnail it sits instead on
the playmat's dark background, and `brand-check` does not reach that state, since it needs Kano's look. That position
is not measured separately.

## Cross-review

rathe-revision (Codex) reviewed `6d614d0` and reported **READY TO MERGE**, with no blocking finding. Its own checks:
- **Code.** The compact `BoardCard` keeps the same handlers, accessible name, `aria-describedby`, tab stop and
  activation as the full card.
- **CSS.** The cascade keeps the legal/pay/selected glow over the compact shadow; computed styles were checked in
  Chromium.
- **Unchanged.** `PreviewProvider`, the preview controller, reducer and placement are text-identical to `main`, and so
  are all `grid-template-areas`. The protected diff is empty.
- **Browser.** In an isolated Chromium, on the real `BoardCard` and compiled CSS, the reviewer checked the glows, the
  one-line chips in an 86px column, the button roles, Tab focus opening the preview, Enter activation, and real-mouse
  hover and click.
- **Tests.** 49/49 focused tests pass.
- **The check race fix** is in test tooling, waits before and after its own scroll, and still asserts the preview's
  identity.

**One non-blocking finding, addressed.** The first version of `compact-zones-survey.ts` started from
`decisions().onBoard`. `boardObjects` never offers graveyard or chain cards as board objects, so a graveyard or chain
action would have been routed elsewhere before the survey saw it. On its own, that version could not prove those zones
never act. The reviewer walked the raw legal-action targets independently and got the same counts.

The survey now reads the raw targets itself, as described in §2. Rerun, it gives the same result: hand 12,925,
arsenal 1,777, banished 1,628, deck 207, graveyard and chain 0. No product code changed for this. As the reviewer
notes, the sample is capped and deterministic, not exhaustive.

rathe-revision reviewed that delta (`6d614d0..248581e`) and reported **READY TO MERGE**. Its own rerun of the survey
gave the same counts; product code is unchanged, and the protected diff and diff check are clean.

**What the reviewer did not rerun:** the full-stack scripts, the root suite, the typechecks and the build. Those results
are the author's evidence, above.

## Known limits

- **What still takes height.**
  - **Waiting to resolve** stays a full card. It was not in this task's scope, and it is transient. It is the tallest
    case left: `kano-13` at 1280 reaches 916px for the one step where Zap waits to resolve with an empty hand
    ([capture](./board-density/after-1280-banish-play-tallest.jpg)).
  - **The pitch pile** stays a full-card stack, being one of the interactive zones. With three pitched cards it is the
    tallest thing in row 3.
- **Pitch at a glance in the compact zones.** The thumbnails have no pitch stripe: a stripe with no words would be
  colour alone, which the brief rules out. The pitch is in the accessible name and in the enlarged card.
