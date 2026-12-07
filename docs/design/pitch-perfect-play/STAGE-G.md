# Pitch Perfect play screen redesign — Stage G: where the result goes

Branch `feat/pitch-perfect-playmat`, PR #38, on top of Stage F1 (`3dbe68b`, READY TO MERGE on `3743467`). Scope as
approved in [PROPOSAL.md](./PROPOSAL.md) §3 and §4, Stage G, for [BRIEF.md](./BRIEF.md) §10. The badge must still
come only from `result.perfect` and `result.completed`. The result must be reachable without leaving the board that
produced it. The task was to confirm and polish, not rebuild.

Untouched: the engine, the API, the contract (`packages/shared/src/pitch-perfect/contract.ts`),
`research/perfect-turn/`, and the result component itself (`result.tsx`). Stage H is not in this stage.

Review (rathe-revision) on `7bd4430`: **READY TO MERGE**, with no findings.
- The final wording follows the server's result flags.
- The badge logic, the placement, the focus and the previews on the final board are intact.
- The reviewer's own checks: 47/47 focused tests pass, the protected diffs against `main` and against the stage base
  are empty, and the diff check is clean.

The reviewer did not rerun the full browser and build checks; the results below are on the same SHA.

## Placement (confirmed, unchanged)

When the run ends (`status: "complete"`):
- The board stays where it is, left as the turn ended.
- The side column swaps Your decision and Turn actions for **`ResultPanel`**: the badge, the explanation and the
  score grid. Below it come Play this puzzle again, Choose another puzzle and Leaderboard.
- Focus moves to the result heading, as before.
- The Stage E information band stays above the board with the final figures.

This meets the acceptance criterion: the result sits beside the board that produced it, with no navigation. Nothing
was moved.

## What was checked, and what changed

### 1. The information band after the end: the wording changed

Before this stage, the band kept its in-play wording on a finished run:
- "Damage so far", which is no longer "so far";
- "The best possible total is shown when you finish", although the run is finished;
- for MINIMUM_DAMAGE, "N more to reach it", worked out from the damage shown.

Now, once `status` is `complete`:

| Objective | Label | Note |
|---|---|---|
| MAXIMUM_DAMAGE | **Final damage: N** | "Final. The result compares it with the certified maximum." |
| MINIMUM_DAMAGE | **Final damage: N of T** | "Threshold reached." if `result.completed`, else "Below the threshold: see the result." |
| MAXIMUM_VALUE | **Final damage: N** | "Final. The value is totalled in the result." |

The MINIMUM_DAMAGE note follows the **server's** `result.completed`, not the damage shown. A unit test pins this: 12
damage against a threshold of 10, with `completed: false`, says what the server said. The figure itself is still the
redacted view's physical + arcane, and the browser check below confirms it equals `result.damage` on every finished
run. The certified maximum stays in the result panel only, as before.

**The log** already shows every action of the finished run, including **Finish the turn**. Its length equals the
history length at the end of every play-through (Stage E's `assertInfo`, now also run on finished runs).

### 2. The badge: confirmed, unchanged

`outcome()` in `result.tsx` reads `result.perfect`, then `result.completed`, and nothing else. `explanation()` uses
only the result's own fields (`damage`, `score`, `maximum`, `objective.threshold`). No client code recomputes either.
The existing unit tests stay. The browser check now compares the shown badge, per run, against the API response's
`perfect`/`completed`:

| Verdict | Puzzle | How |
|---|---|---|
| ★ Pitch Perfect | all ten certified lines (MAXIMUM_DAMAGE, MINIMUM_DAMAGE, MAXIMUM_VALUE, …) | played to the end |
| ✓ Turn complete | `ira-01` (MAXIMUM_DAMAGE), `value-arakni-70` (MAXIMUM_VALUE) | finished at once |
| Objective not met | `dash-08` (MINIMUM_DAMAGE, threshold 10) | finished at once with 0 damage |

### 3. The board left as the turn ended: confirmed, one label added

- **What it shows.**
  - Cards not played stay in the hand.
  - The deck keeps its face-down positions; Stage 2 redaction applies after the end too.
  - The graveyard, arena, banished and pitch piles show where everything went.
  - The chain is empty, because Finish closes it.
  - Read next to the result, this is the turn as it ended.
- **No leftover play state.** There is no Playable/Can pay mark, no `role="button"` card, no Your decision and no Turn
  actions. The resource counter, which only shows while the run is active, is gone.
- **Hover to enlarge still works.** In every finished run of the check, the real mouse is moved onto a card of the
  final board, and the preview opens with that card's name. For example: Ira, Crimson Haze; Bloodrot Pox; Mini
  Forcefield; Golden Cog; Searing Emberblade.
- **Added:** the board region's accessible name becomes **"Board, as the turn ended"**. Visually, the result beside
  it already says the turn is over, so no visible caption was added; that belongs to Stage H.

## What changed in the code

| File | Change |
|---|---|
| `apps/web/src/features/pitch-perfect/board.tsx` | `ObjectiveProgress` has a final wording once `status` is `complete`, and the MINIMUM_DAMAGE note reads `result.completed`. The `Board` region is labelled "Board, as the turn ended" when complete. |
| `apps/web/src/features/pitch-perfect/board.test.ts` | One test covers final wording for the three objectives, the note following `result.completed` rather than the damage, and the board label. **It fails without the change** (verified by stashing `board.tsx`: 1 failed, 21 passed). |
| `scripts/pitch-perfect/direct-play-check.cjs` | New `assertResult`, run at the end of every play-through: badge against the API's `perfect`/`completed`, result beside the board and focused, final band equal to `result.damage`, no marks or actions on the board, real-mouse hover on a final-board card. New **verdicts** step for Turn complete and Objective not met. `assertInfo` accepts the final label. |

## Verification

| Check | Result |
|---|---|
| `cd apps/web && npx tsc --noEmit` | 0 errors |
| `cd apps/api && npx tsc --noEmit` | 0 errors |
| `npx eslint src/features/pitch-perfect "src/app/(public)/pitch-perfect"` | clean |
| Root `npm test` | 96 files, 803 tests, all passing |
| Production build, from a clean `.next` | exit 0 |
| `git diff main -- apps/api packages/shared/src/pitch-perfect/contract.ts research/perfect-turn` and `git diff 3dbe68b -- apps/api packages/shared research` | empty |
| `direct-play-check.cjs` (1280 and 1920) | pass, every earlier step included |
| `playmat-check`, `browser-playtest`, `fault-playtest` | pass |
| `brand-check` | pass: 119 measurements, 0 failures |

From the 1280 run (identical at 1920):

```
1280-verdicts: ira-01, finished at once: "✓ Turn complete" (perfect=false, completed=true); "Final damage: 0" / "Final. The result compares it with the certified maximum."
1280-verdicts: dash-08, finished at once: "Objective not met" (perfect=false, completed=false); "Final damage: 0 of 10" / "Below the threshold: see the result."
1280-verdicts: value-arakni-70, finished at once: "✓ Turn complete" (perfect=false, completed=true); "Final damage: 0" / "Final. The value is totalled in the result."
1280-max-damage: "★ Pitch Perfect" from perfect=true, completed=true; "Final damage: 9"; board "Board, as the turn ended", 0 marks, no actions; hover on Ira, Crimson Haze enlarges it
1280-min-damage: "★ Pitch Perfect"; "Final damage: 13 of 10" / "Threshold reached."; hover on Dash, Inventor Extraordinaire enlarges it
1280-max-value: "★ Pitch Perfect"; "Final damage: 9" / "Final. The value is totalled in the result."; hover on Bloodrot Pox enlarges it
… and the same for Dash I/O, Kano, Puffin, Kassai, Terra, Kayo and Fai.
```

### Captures

| | |
|---|---|
| Objective not met (dash-08, finished at once): "Final damage 0 of 10", the final hand, the result beside it | ![](./stage-g/1280-verdicts-dash-08-neutralized-pressure.jpg) |
| Turn complete (ira-01, finished at once) | ![](./stage-g/1280-verdicts-ira-01-finish-last.jpg) |
| Turn complete (value-arakni-70, finished at once) | ![](./stage-g/1280-verdicts-value-arakni-70-pitch-or-infect.jpg) |
| Pitch Perfect (dash-08 played to the end): "13 of 10", Threshold reached | ![](./stage-g/1280-min-damage-result.jpg) |
| Pitch Perfect at 1920 (ira-01) | ![](./stage-g/1920-max-damage-result.jpg) |

## Known limits, for Stage H

- No visible "final board" caption on the board itself; only the accessible name and the result beside it say so.
- On a short viewport, the result column can sit below the fold next to a tall board. A vertical-fit review at
  1280×900 is Stage H work, as noted in STAGE-E.md.
- Stage F's note still applies: "Actions taken" counts Kano's looks, while the log does not.
