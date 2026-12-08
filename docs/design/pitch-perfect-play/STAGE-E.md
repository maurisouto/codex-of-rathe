# Pitch Perfect play screen redesign — Stage E: the information area

Branch `feat/pitch-perfect-playmat`, PR #38, on top of Stage D (`1bb2210`, READY TO MERGE on `79ce5c7`). Scope as
approved in [PROPOSAL.md](./PROPOSAL.md) §3, Stage E, for [BRIEF.md](./BRIEF.md) §8. The brief asks for a separate
area, outside the playmat, that shows:
- the objective and the progress toward it;
- the turn counters;
- the action log.

Untouched: the engine, the API, the contract (`packages/shared/src/pitch-perfect/contract.ts`), `research/perfect-turn/`,
Guess, Fragments and every other minigame.

Not in this stage: effects (F) and result placement (G). The result panel stays where it was, in the side column.

Review (rathe-revision) on `49604b8`: **READY TO MERGE**, with no findings. The reviewer found that:
- progress matches the server's damage semantics;
- the maximum stays hidden;
- the weighted value is not calculated on the client;
- the counters, the log and the session logic are intact. The `Decision` and `TurnActions` bodies and the
  play/session/selection logic are unchanged.

The reviewer's own checks: 45/45 focused tests pass, and the protected diff and the diff check are clean. It did not
rerun the full browser and build checks; the results below are on the same SHA.

## What was already there, and what was missing

| BRIEF §8 asks for | Before this stage | Gap |
|---|---|---|
| Objective | `Objective: …` in the page header, under the title | Shown, but apart from everything else in this table |
| Progress toward it | Physical and arcane damage as two separate counters, in a row between the header and the board | **No progress at all.** The screen never said "damage so far". For MINIMUM_DAMAGE it never set damage against the threshold, even though the threshold is public. |
| Turn counters | `RunStats`: resources, action points, physical and arcane damage, tokens generated (value puzzles), deck, actions taken X of Y | None: already complete |
| Action log | `ActionLog`, in the side column, right under Turn actions | Present, but it sat with the play controls, not with the rest of the information |

So two things were missing. One was **progress**. The other was **one recognisable area**: the three blocks were
spread across the header, a row of counters, and the side column next to the menu. Nothing is duplicated: `RunStats`
and `ActionLog` are reused unchanged in content.

## What changed for the player

- An **information band** runs across the page between the header and the playmat. It is one framed region,
  labelled "Turn information" for assistive technology, in three parts:
  - **Objective** (left): the objective, then **Damage so far** in large mono figures, then one line of context. For
    MINIMUM_DAMAGE the figure reads **"N of T"**, with "N more to reach it." or "Threshold reached.".
  - **Counters** (top right): `RunStats`, unchanged.
  - **Actions so far** (under the counters): `ActionLog`, now laid out as a numbered list that wraps. The certified
    lines are 3 to 15 actions long, so it takes only a few lines.
- The header no longer repeats "Objective: …".
- The side column now holds only the play controls: Your decision and Turn actions, and the result once the run ends.
- Below 700px the band stacks its three parts.

## Progress and the hidden maximum (Stage 2 policy)

The certified maximum is never in an in-progress response. See [STAGE-2.md](../../pitch-perfect/STAGE-2.md#hidden-information).
Progress is therefore made only from what the redacted view already carries. Nothing is shown "out of" the maximum.

| Objective | Progress shown | Note under it |
|---|---|---|
| MAXIMUM_DAMAGE | Damage so far: physical + arcane, the same sum the engine's `totalDamage` and the result use | "The best possible total is shown when you finish." |
| MINIMUM_DAMAGE | Damage so far **of the threshold**. The threshold is part of the public objective and already appears in the finish confirmation and the result. | "N more to reach it." / "Threshold reached." |
| MAXIMUM_VALUE | Damage so far, with the tokens generated in the counters beside it | "Value is this damage plus each token generated at its weight, totalled when you finish." |

**Why there is no "value so far".** The value score weights each token type. Those weights live in the engine's value
registry, and the redacted view does not carry them. In `value-arakni-70`, Bloodrot Pox is worth 2 per token, so the
run ends at 9 damage + 1 token = **11** value. A client that added damage and token count would show 10. Showing a
running value total would need one of two things:
- a server-provided figure, which is a contract change that needs owner approval;
- the weights copied into the client, which is a rule on the client and is excluded by the brief.

So the value objective shows its parts, and the result totals them. If a live value total is wanted later, the clean
route is a `score`-so-far field in the public view. That would be an engine and contract change for the owner to
approve, like F2.

## What changed in the code

| File | Change |
|---|---|
| `apps/web/src/features/pitch-perfect/board.tsx` | New `RunInfo`, the band, and `ObjectiveProgress`. `RunStats` and `ActionLog` become internal parts of `RunInfo`; their content is unchanged. The log's `<ol>` keeps `role="list"`, because its markers are drawn in CSS. |
| `apps/web/src/features/pitch-perfect/play.tsx` | Renders `RunInfo` where `RunStats` was. The header objective line and the side-column `ActionLog` are removed. |
| `apps/web/src/features/pitch-perfect/pitch-perfect.module.css` | `.info` band grid (objective │ counters over log), `.objective`, `.progress` and `.log`, plus a stacked layout under 700px. |
| `apps/web/src/features/pitch-perfect/board.test.ts` | Three tests: one area with objective, progress (arcane counted), counters and log; the MINIMUM_DAMAGE "N of T" and its notes; the value objective's parts with no client-made value total. |
| `scripts/pitch-perfect/direct-play-check.cjs` | `assertInfo`, run at the start, after every action and at the end of every play-through (details below). |
| `scripts/pitch-perfect/brand-check.cjs` | Contrast for the objective eyebrow and text, the progress number and note, and the log heading. |

## Verification

| Check | Result |
|---|---|
| `cd apps/web && npx tsc --noEmit` | 0 errors |
| `cd apps/api && npx tsc --noEmit` | 0 errors |
| `npx eslint src/features/pitch-perfect "src/app/(public)/pitch-perfect"` | clean |
| Root `npm test` | 96 files, 801 tests, all passing |
| Production build, from a clean `.next` | exit 0 |
| `git diff main -- research/perfect-turn/ packages/shared/src/pitch-perfect/contract.ts apps/api` | empty |
| `direct-play-check.cjs` (1280 and 1920) | pass, every earlier step included (details below) |
| `playmat-check`, `browser-playtest`, `fault-playtest` | pass |
| `brand-check` | pass: 119 measurements, 0 failures |

`brand-check` contrast for the new area, on desktop:
- objective eyebrow (Gold): 7.95:1;
- objective text (Ivory): 12.03:1;
- progress number: 12.03:1;
- progress note (Ivory-dim): 7.19:1;
- log heading (Gold): 9.07:1.

### In the browser: `assertInfo` on every step of the ten certified lines

`assertInfo` runs at the start, after every action and at the end of each play-through, at 1280×900 and 1920×1080.
Each time it checks that:
- the information area is on screen, entirely above the board and clear of it;
- its progress label equals the damage in the server's own view (physical + arcane), with "of T" for MINIMUM_DAMAGE;
- the log has as many entries as the run's history;
- **while the run is active:** the run response contains no `maximum` field, and the page text contains neither
  "Certified maximum" nor a stated best total.

Damage so far, as read on screen (identical at both widths):

| Puzzle | Objective | While active | End | Certified maximum (revealed only in the result) |
|---|---|---|---|---|
| `ira-01-finish-last` | MAXIMUM_DAMAGE | 0, 3, 5, 9 | 9 | 9 |
| `dash-08-neutralized-pressure` | MINIMUM_DAMAGE, threshold 10 | 0 of 10, 0 of 10, 7 of 10, 13 of 10 | 13 of 10 | 13 |
| `value-arakni-70-pitch-or-infect` | MAXIMUM_VALUE | 0, 1, 1, 3, 3, 9 | 9 damage (+ Bloodrot Pox ×1 in the counters) | 11 value |
| the other seven (Dash I/O, Kano, Puffin, Kassai, Terra, Kayo, Fai) | MAXIMUM_DAMAGE | progress equal to the server at every step | | |

All ten still reach **PITCH PERFECT** by direct play. The earlier stages' checks also still pass:
- Stage B: payment narrowing, Cancel and Escape with no request, single-variant send, restart during payment, move
  picker, keyboard;
- Stage C: the choices dialog;
- Stage D: the Turn actions menu, including its "no overlap with the board" assertion before every action.

### Captures

| | |
|---|---|
| Dash I/O at 1280 during payment: the band (Objective, Damage so far 0, counters, empty log) above the board; the side column holds only Your decision and Turn actions | ![](./stage-e/1280-info-max-damage-in-progress.jpg) |
| `dash-08` (MINIMUM_DAMAGE) at the end: "13 of 10", Threshold reached, the four actions | ![](./stage-e/1280-info-min-damage-result.jpg) |
| `value-arakni-70` (MAXIMUM_VALUE) at the end: damage 9, Bloodrot Pox ×1 in the counters, the value note; the result totals 11 | ![](./stage-e/1280-info-max-value-result.jpg) |
| Dash I/O at 1920 | ![](./stage-e/1920-info-max-damage-start.jpg) |

### How to rerun

Same stack and commands as [STAGE-B.md](./STAGE-B.md#how-to-rerun). The information checks run inside the
play-throughs.

## Known limits, for later stages

- **No live value total** (see above). It would need a server field and owner approval.
- **The band moves the board down.** The band is taller than the old counter row because it now holds the log; placing
  the log beside the objective, rather than on its own row, already won back about 65px. A full vertical-fit review at 1280×900, and the
  result's position (Stage G), belong to stages G and H.
- **The Your decision panel still opens with the objective** ("Maximum damage. …"). It is a one-line reminder next to
  the decision, left as it was to keep this stage's diff minimal.
