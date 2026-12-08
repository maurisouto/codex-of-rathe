# Pitch Perfect play screen redesign — Stage D: the Turn actions menu

Branch `feat/pitch-perfect-playmat`, PR #38, on top of Stage C (`936cf04`, READY TO MERGE on `762f573`). Scope as
approved in [PROPOSAL.md](./PROPOSAL.md) §3, Stage D, for [BRIEF.md](./BRIEF.md) §6. Actions that belong to no card
on the board (closing the combat chain, finishing the turn, Kano's look, resolving a layer, Terra's pay-and-finish) now
have a menu of their own, beside the board and never over it.

Untouched: the engine, the API, the contract (`packages/shared/src/pitch-perfect/contract.ts`), `research/perfect-turn/`,
Guess, Fragments and every other minigame.

Not in this stage: the information area (E), effects (F), result placement (G).

Review (rathe-revision) on `79ce5c7`: **READY TO MERGE**, with no findings. The reviewer's own checks:
- 42/42 focused tests pass.
- 6/6 component checks pass. They include the guards on waiting entries and the focus returning to an off-board
  selection's entry on Cancel; the browser checks below do not cover that focus return.
- Reachability: 95,307 actions, 0 failures.
- The protected diff and the diff check are clean.

The reviewer did not rerun the full browser and build checks; the results below are on the same SHA.

## What changed for the player

- A **Turn actions** panel sits in the right-hand column, between **Your decision** and **Actions so far**. It lists
  every legal decision that has no card or object on the board to select. Each entry reads like Stage B's entries: a
  verb chip (Finish, Chain, Look, Resolve) and its title.
- **Your decision** no longer lists any action. With nothing selected, it says how many cards and objects are marked
  Playable on the board. When none are, it says "Nothing on the board can act right now: see Turn actions."
- An entry **selects its decision**, exactly as clicking a board object does, through the same pipeline:
  - if a single legal entry is left, it is sent at once; Finish still asks for confirmation first;
  - if it has a cost, the cards that can pay are marked in Gold;
  - if its variants differ in something else, the choices dialog asks;
  - Cancel and Escape behave the same way.
- **While a decision is selected, the entries wait.** They are `aria-disabled`, and the note reads "Send or cancel the
  selected decision to use these." A click on one changes nothing.
- When no decision is off the board, the panel stays and says "None right now: every move is on the board.", so the
  column does not jump between moves.

## UI decisions

- **Placement: the right-hand column, under Your decision.** The play grid already gives the board its own column
  (`minmax(0,1fr)`) and the side its own (340px), with a 16px gap. A panel in the side column therefore cannot overlap
  the board at any desktop width. Below 1100px the side column stacks under the board, which is still no overlap.
  - It goes under Your decision so the eye goes from what is selected to what else can be done, then to the history.
  - A dropdown was rejected: it would open over the board at 1280px, and would hide moves that are usually one or two
    entries.
  - Stage E will rework the information area around this column, as the stage notes say.
- **A labelled section of buttons, not an ARIA `role="menu"`.** The ARIA menu pattern means arrow-key navigation and
  a single tab stop. That is a different keyboard model from the rest of the screen, where Tab reaches every control.
  The section is labelled by its heading (`aria-labelledby="pitch-perfect-actions"`). Its buttons are ordinary Tab
  stops with the screen's 3px Ivory focus ring; Enter and Space activate them.
- **Waiting rather than hiding during a selection.** Hiding the entries would make the column jump. Leaving them
  active would allow a second selection to start mid-payment. Waiting entries, with a sentence saying why, keep both
  the layout and the selection stable.
- **Focus.** When a selection started from Turn actions is cancelled, from the dialog or with Escape, focus returns to
  its entry. This is in the code but not exercised separately in the browser; a board selection already returned focus to its card, and that is checked. After every server update, focus still moves to
  the Your decision heading, unchanged from earlier stages.

## What changed in the code

| File | Change |
|---|---|
| `apps/web/src/features/pitch-perfect/board.tsx` | New `TurnActions`, built from `decisions(run).offBoard`. Each entry calls `onSelect(select(run, null, subject))`, the same path a board object takes. `Decision` drops its Other actions section; its idle sentence points to Turn actions when the board has nothing to play. |
| `apps/web/src/features/pitch-perfect/play.tsx` | Renders `TurnActions` in the side column under `Decision`. Cancelling an off-board selection returns focus to its entry. |
| `apps/web/src/features/pitch-perfect/pitch-perfect.module.css` | `.turnActions` spacing. |
| `apps/web/src/features/pitch-perfect/board.test.ts` | The panel test now covers: the menu holds exactly the off-board decisions; the decision panel lists none; entries wait during a selection; the empty state. |
| `scripts/pitch-perfect/reachability.ts` | New `split` check in every state: no menu entry names a board object that is drawn, and no decision is both on the board and in the menu. |
| `scripts/pitch-perfect/direct-play.cjs` | `perform` takes off-board moves from Turn actions. `coverage` now requires: the menu holds exactly the moves with no board object; the menu overlaps neither the board nor any zone; nothing sends or lists a move by itself. These are checked before every action of every play-through. |
| `scripts/pitch-perfect/direct-play-check.cjs` | New **menu** step (below). Play-through tallies now say "menu" instead of "panel". |
| `scripts/pitch-perfect/brand-check.cjs` | Contrast for the Turn actions heading, entry text and note. |
| `playmat-check.cjs`, `browser-playtest.cjs` | Comment wording only. |

## Verification

| Check | Result |
|---|---|
| `cd apps/web && npx tsc --noEmit` | 0 errors |
| `cd apps/api && npx tsc --noEmit` | 0 errors |
| `npx eslint src/features/pitch-perfect "src/app/(public)/pitch-perfect"` | clean |
| Root `npm test` | 96 files, 798 tests, all passing |
| Production build, from a clean `.next` (`rm -rf apps/web/.next && npm run build`) | exit 0 |
| `git diff main -- research/perfect-turn/ packages/shared/src/pitch-perfect/contract.ts apps/api` | empty |
| `scripts/pitch-perfect/reachability.ts` | 71 puzzles, 37,488 states, 95,307 legal actions: **0 failures** (details below) |
| `direct-play-check.cjs` (1280 and 1920) | pass (details below) |
| `playmat-check`, `browser-playtest`, `fault-playtest` | pass |
| `brand-check` | pass: 109 measurements, 0 failures |

Reachability details:
- 52,919 actions are sent from Turn actions and 42,388 from the board.
- No state has a decision in both places.
- No card action is ever routed to the menu.

`brand-check` contrast for the new panel, at 1280:
- heading (Gold): 7.67:1;
- entry text (Ivory): 11.74:1;
- note (Ivory-dim): 6.93:1.

### In the browser (`direct-play-check.cjs`, 1280×900 and 1920×1080)

**Menu step**, with real keys and clicks:

- **Placement.** On Dash I/O, Turn actions is at x 897, y 591 (340×140) at 1280, and at x 1513 at 1920. Both times it
  starts 16px right of the board and sits under the decision panel.
- **Finish by keyboard.** Starting from the decision heading, Tab reaches **Finish the turn** in Turn actions with the
  3px focus ring. Enter opens "Finish the turn?", and **Keep playing** closes it. **0 requests** are sent.
- **Entries wait during a selection.** With the deck top selected (Gold Can pay marks on the hand), the Turn actions
  entries are `aria-disabled` and the waiting note shows. Clicking Finish keeps the selection and does not ask to
  finish. Cancel then sends nothing.
- **Kano's look by keyboard.** On `ii-kano-37`, one move of the certified line is played by direct play, after which
  the look is offered. Tab reaches **Look** in Turn actions (focus ring solid 3px), and Enter sends it: revision 1 → 2,
  the look is no longer offered, and the top card is face up.

**Earlier stages' steps**, unchanged and still passing: payment narrowing, Cancel and Escape with no request,
single-variant direct send, restart during payment, the move picker, the choices dialog with two questions and Back,
and keyboard-only play through the dialog.

**Play-throughs by direct play only.** The ten certified lines all reach **PITCH PERFECT**, among them MAXIMUM_DAMAGE
(`ira-01`), MINIMUM_DAMAGE (`dash-08`) and MAXIMUM_VALUE (`value-arakni-70`). Before every action (and every look),
`assertCoverage` checked that:
- the green marks equal the objects named by the legal actions;
- Turn actions holds exactly the moves with no board object;
- Turn actions overlaps neither the board nor any `[data-zone]`;
- no button sends or lists a move by itself.

Per viewport:
- 21 actions took one board click.
- 11 took one pitch and 2 took two pitches.
- 6 went through the board and the dialog; 2 through the board and the move picker.
- 15 were sent from Turn actions, 3 from Turn actions plus the dialog, and 10 from Turn actions plus the finish
  confirmation.

### Captures

| | |
|---|---|
| Dash I/O at 1280: Turn actions beside the board, Finish focused | ![](./stage-d/1280-menu-1-focus.jpg) |
| The deck top selected: the entries wait, with the note | ![](./stage-d/1280-menu-2-waiting.jpg) |
| Kano after the look sent from Turn actions | ![](./stage-d/1280-menu-3-kano-look.jpg) |
| The same panel at 1920 | ![](./stage-d/1920-menu-1-focus.jpg) |

### How to rerun

Same stack and commands as [STAGE-B.md](./STAGE-B.md#how-to-rerun). The menu step uses the oracle line for
`ii-kano-37-crucible-or-look`, which is already among the ten.

## Known limits, for later stages

- A waiting entry uses the screen's existing `aria-disabled` look: dimmed, with a progress cursor. A distinct "waiting"
  look, if wanted, belongs to Stage H (polish).
- In the waiting capture, the deck top's enlarged preview is still open after the click that selected it. This is Stage
  A's hover behaviour, the limit Stage B already noted, and is left to Stage H.
