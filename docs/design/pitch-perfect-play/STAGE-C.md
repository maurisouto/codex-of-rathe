# Pitch Perfect play screen redesign — Stage C: the choices dialog

Branch `feat/pitch-perfect-playmat`, PR #38, on top of Stage B (`f21aa0c`, READY TO MERGE on `3ffc4a0`). Scope as
approved in [PROPOSAL.md](./PROPOSAL.md) §3, Stage C, for [BRIEF.md](./BRIEF.md) §5 (choices). Once payment has
narrowed a decision, and the legal variants left still differ in something else (boost, crank, a mode, a banish, the
card to put on the bottom, Kassai's cards, an item or hero retrieve), a dialog asks about it. Stage B's provisional
list in the side panel is removed.

Untouched: the engine, the API, the contract (`packages/shared/src/pitch-perfect/contract.ts`),
`research/perfect-turn/`, Guess, Fragments and every other minigame.

Not in this stage: the no-card menu (D), the information area (E), effects (F), result placement (G).

Review (rathe-revision) on `762f573`: **READY TO MERGE**, with no findings. The reviewer's own checks:
- 40/40 focused tests pass.
- Reachability: 95,307 actions, 0 failures.
- The real `Choices` component, run alone in Chromium: initial focus, the Tab and Shift+Tab trap, Back and Cancel all
  pass.
- The protected diff and the diff check are clean.

The reviewer did not rerun the full-stack browser and build checks; the results below are on the same SHA.

## How it plays

1. Select a card or object and pay, as in Stage B.
2. If exactly one legal entry is left, it is sent at once, as before.
3. If several are left, the **choices dialog** opens over the board. It shows:
   - the decision's title (for example "Play Zero to Sixty (Red)");
   - a question (for example "Boost it?");
   - one button per possible answer ("Do not boost", "Boost");
   - **Cancel**, and **Back** from the second question on.
4. Each answer narrows the variants. When one is left, it is sent; otherwise the next question appears.
   - In `ira-04-strike-fork`, Enlightened Strike asks "Choose a mode." (Draw / Power / Go again), then "Which card goes
     on the bottom of your deck?" (three hand cards). That is two questions with three options each, rather than one
     list of nine.
5. **Cancel** or **Escape** closes the dialog and clears the whole selection, including any pitched preview. Nothing is
   sent, and focus returns to the selected card.
6. **Back** withdraws the last answer only.

## Decisions

- **Wording comes from the server's fields, not from card rules** (BRIEF §5). The client looks only at the fields of the
  surviving `legalActions` entries:
  - The first field whose values differ is asked about. Fields follow a fixed order: mode, boost, crank, banish, bottom,
    burn, card, cards. A field the engine adds later is still asked, as "Choose <field>.".
  - The prompt is fixed per field: "Boost it?", "Crank it?", "Banish the top card of your deck?", "Which card goes on
    the bottom of your deck?", "Banish a card from your graveyard?", "Which card?", "Which cards?" and "Choose a mode.".
  - Options are worded from the value:
    - booleans read "Boost" / "Do not boost" (and the same pattern for crank and banish);
    - a card uid reads as its card name;
    - a list of uids reads as names joined with "and";
    - a mode reads as its id capitalised ("go-again" → "Go again").
  - No card text and no cost is read. Each option carries the exact actions it keeps (`data-actions`). The action sent
    is always one of the server's entries, unchanged.
- **One question per differing field, in sequence, rather than one list of every combination.** PROPOSAL §3 says "one
  option per distinct variant". This matches it whenever a single field differs, which is the case in 9,443 of the
  9,497 decisions that reach the dialog in the catalog. In the other 54, mode and bottom both differ (Ira's Strike), and
  asking them in turn keeps each question to a few short options.
- **An omitted field is not the same as `false`.** The server's entries are matched exactly. If the engine ever sent
  one variant without `boost` and another with `boost: false`, the dialog would offer "Not offered" and "Do not boost"
  rather than merge them. This never happens in the catalog today, and a unit test covers it.
- **Identical copies are told apart by position.** Kassai can banish two of several copies of one card. When two
  options read alike, each gets its zone and position, for example "(graveyard card 1, graveyard card 2)".
  Reachability checks that no question in the catalog has two options that read alike.
- **Dialog behaviour.**
  - It is a `role="dialog"` with `aria-modal="true"`, labelled by its title and described by its question. It is
    rendered through a portal into `document.body`, the same pattern as the existing confirm dialogs.
  - It uses the Pitch Perfect palette: Obsidian to Graphite with a Gold edge.
  - Focus moves to the first option of each new question. Tab and Shift+Tab stay inside the dialog.
  - Escape is handled by the selection, so one press clears it, exactly as in Stage B.
- **The side panel no longer lists variants.** While the dialog is open, the panel shows the selected decision with
  "Choose in the dialog: <question>" and its own Cancel. Stage B's `Group` component and `remainingLabels` are removed.
  "Stop here" buttons, for a payment that is already exact while more could be pitched, now use the variant's own label.

## What changed

| File | Change |
|---|---|
| `apps/web/src/features/pitch-perfect/select.ts` | `Selection.answers`. `stepOf` narrows by them after payment, and its `choose` step carries a `Question`. New `question`, `valueKey`, `answer` and `unanswer`. `remainingLabels` removed. |
| `apps/web/src/features/pitch-perfect/choices.tsx` (new) | `ChoicesDialog` (the portal) and `Choices` (the dialog: options, Back, Cancel, focus and focus trap). |
| `apps/web/src/features/pitch-perfect/board.tsx` | `Decision` opens the dialog for a `choose` step. The provisional list and `Group` are removed. |
| `apps/web/src/features/pitch-perfect/play.tsx` | Focus: on Cancel or Escape it returns to the selected object; the dialog focuses its own options. Escape goes through `choose(null)`. |
| `apps/web/src/features/pitch-perfect/pitch-perfect.module.css` | Dialog and backdrop styles. |
| `apps/web/src/features/pitch-perfect/select.test.ts` | The provisional-list tests are replaced by tests for the questions: one field, two fields with Back, identical copies, omitted versus `false`, an invalid answer, and the dialog's markup. |
| `scripts/pitch-perfect/reachability.ts` | Answers the dialog's questions. It fails on a question with fewer than two options or with two options that read alike. |
| `scripts/pitch-perfect/direct-play.cjs`, `direct-play-check.cjs` | `perform` answers the dialog. The choices check covers the dialog, Escape, Cancel, two questions with Back, and keyboard play through the dialog. |

## Verification

| Check | Result |
|---|---|
| `cd apps/web && npx tsc --noEmit` | 0 errors |
| `cd apps/api && npx tsc --noEmit` | 0 errors |
| `npx eslint src/features/pitch-perfect` | clean |
| Root `npm test` | 96 files, 796 tests, all passing |
| Production build (`npm run build`) | exit 0 |
| `git diff main -- research/perfect-turn/ packages/shared/src/pitch-perfect/contract.ts apps/api` | empty |
| `scripts/pitch-perfect/reachability.ts` | 71 puzzles, 37,488 states, 95,307 legal actions: **0 unreachable** (details below) |
| `scripts/pitch-perfect/direct-play-check.cjs` (1280 and 1920) | pass, below |
| `playmat-check`, `browser-playtest`, `fault-playtest`, `brand-check` | all pass; `brand-check` reports 105 measurements and 0 failures |

Reachability details:
- **Dialogs:** 9,443 decisions reach the dialog with one question and 54 with two.
- **Questions by field:**
  - boost 3,966; banish 2,642; crank 1,108; Puffin's crank 780; resolve crank 284;
  - Kassai's cards 413; item card 112;
  - mode 96; burn 96; bottom 54.
- **Option checks:** every question has at least two options, and no question has two options that read alike.

### In the browser (`direct-play-check.cjs`, 1280×900 and 1920×1080)

Each step is a real mouse click or key press:

- **Choices (Zero to Sixty in `iii-io-56`).**
  - Payment settles, then a dialog titled "Play Zero to Sixty (Red)" asks "Boost it?" with **Do not boost** and **Boost**.
    It is `aria-modal`, and focus is on the first option.
  - Escape closes it and clears the selection. The dialog's Cancel does the same. Focus returns to `card:c1`, and
    **0 requests** are sent.
  - Choosing **Boost** sends exactly `{"boost":true,"card":"c1","crank":false,"kind":"play","pitch":[]}`.
- **Two questions (Enlightened Strike in `ira-04-strike-fork`).**
  - "Choose a mode." offers Draw / Power / Go again, with no Back.
  - Then "Which card goes on the bottom of your deck?" offers Nimblism (Red), Head Jab (Red) and Wounding Blow (Blue),
    and Back is offered.
  - Back returns to the mode question. Choosing Go again and then Nimblism sends
    `{"boost":false,"bottom":"c2","card":"c1","kind":"play","mode":"go-again","pitch":[]}`.
- **Keyboard only.** Tab to the card, Enter, Escape, Space, Tab to the card marked Can pay, Space to pitch. The dialog
  takes focus; Tab to the option and Enter sends the exact entry.
- **Stage B checks**, unchanged and still passing: payment narrowing, Cancel and Escape with no request, single-variant
  direct send, restart during payment, and the move picker.
- **Play-throughs by direct play only** (board, Other actions, move picker, choices dialog). The ten certified lines
  from Stage B all reach **PITCH PERFECT**, among them MAXIMUM_DAMAGE (`ira-01`), MINIMUM_DAMAGE (`dash-08`) and
  MAXIMUM_VALUE (`value-arakni-70`). Before every action, the marks equalled exactly the objects the legal actions name.
  Per viewport:
  - 21 actions took one board click, and 2 needed the move picker.
  - 11 took one pitch and 2 took two pitches.
  - **6 went through board + dialog and 3 through panel + dialog.**
  - 15 were sent from the panel, and 10 from the panel + the finish confirmation.

### Captures

| | |
|---|---|
| Zero to Sixty: "Boost it?" at 1280 | ![](./stage-c/1280-choices-2-dialog.jpg) |
| Enlightened Strike, second question, with Back, at 1280 | ![](./stage-c/1280-choices-3-second-question.jpg) |
| The same at 1920 | ![](./stage-c/1920-choices-2-dialog.jpg) ![](./stage-c/1920-choices-3-second-question.jpg) |

### How to rerun

Same stack and commands as [STAGE-B.md](./STAGE-B.md#how-to-rerun). `ira-04-strike-fork` needs no oracle entry.

## Known limits, for later stages

- The Other actions list in the panel remains until Stage D's menu.
- Mode labels are the engine's mode ids, capitalised. If a mode id ever reads poorly, the fix belongs in the shared
  description of actions, not in per-card strings here.
