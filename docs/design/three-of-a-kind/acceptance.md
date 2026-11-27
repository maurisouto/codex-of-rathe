# Engineering design-fidelity acceptance criteria

This is the observable implementation contract submitted for owner freeze. It does not assert that prototype checks prove production correctness. Approved gameplay and [decisions.md](decisions.md) override incidental fixture behavior. Final reference identity is recorded in `release.json` and [validation.md](validation.md).

## Platform and visual fidelity

- Existing Codex hub tiles retain their content, navigation, artwork, spacing and individual theme; the new entry follows the same collection/card hierarchy. New game does not change Guess/Fragments/Chronicle/Tome/Runes controls or statistics.
- Codex profile shows Three of a Kind within the established experience-entry/summary structure. Open the game-specific archive without merging other games' rankings or stats.
- Preserve brand-left/navigation/account placement and wrapped mobile navigation; familiar help/FAQ/leaderboard/archive terms, action order and setup/result hierarchy remain. Differences must match `platform-comparison.md`.
- Use only manifest-designated production candidates at intended dimensions; original source and rejected experiments are not silent substitutes. Accepted extraction/tool limitations must be recorded by owner at freeze.
- Forest/emerald, aged silver/ivory and natural materials remain dominant. Shared fonts/primitives and geometry stay recognizable; local tokens do not redesign global components.
- Artwork remains unmodified, undistorted and artifact-free at display size. Artwork-only cells/search thumbnails expose approximately the original source y14–58% through a natural-aspect centered crop, never the full rules/stat frame. Taller mobile cells (aspect .65) and compact overlay padding 3px 3px 4px/line-height 1.1 preserve artwork dominance rather than stretching the image. Full preview contains the original complete card. Missing art has readable identity/pitch fallback.

## Configuration and active board

- All twelve size/difficulty combinations are independently selectable; replay preserves configuration and New game returns to setup with current choices. No speculative modes or score-shopping preview.
- Preparation, unavailable choice and recoverable start error preserve chosen settings and clearly describe the next action. No repeated-start race, fake usable board or silent substitution.
- 3×3, 4×4, 5×5 each have reviewed geometry. HUD appears above the centered board; reserve first, time neutral, costs visible. No permanent side panel or decorative obstruction.
- Row/column labels are understandable without icon guessing. Long/compound/numeric/negative meanings are fully inspectable by keyboard/touch. Selected intersection has full readable context, two subtle header emphases and stable cell geometry.
- Cells support empty, hover/focus, selected, completed, critical when enabled, processing, replacement/removal and terminal states. Invalid submissions never leave a permanent erroneous filled cell.
- Filled cells use mostly artwork, readable name overlay and top pitch strip with explicit pitch text/number or neutral No pitch. No permanent attack/defense/cost/rules metadata.
- Canonical names are unique across the board. Every variant/printing of a used name is excluded from general results. Remove/replace makes that name available again. Same-cell pitch changes use explicit actual-variant actions.

## Search and corrections

- Search is name-only, starts after at least three characters, groups canonical names and exposes only art/name/actual pitch actions. No eligibility flags, attribute filters, candidate list or answer suggestion.
- Pitch action submits immediately once; do not introduce a second confirmation. Single-pitch/no-pitch results still require explicit activation. Conflicting actions are unavailable while processing.
- Correct initial placement closes search, fills the cell, preserves score and returns focus. Error retains useful query/results, identifies submitted card/pitch, explains each requirement, shows actual/expected values as needed and one deduction/remain total.
- Both failed requirements still cost one error. Compound failures are readable clauses, not engine jargon. No feedback identifies other valid cards.
- View/open/cancel are free. Successful direct replace/removal/pitch correction costs one correction. Invalid replacement/variant change keeps the old placement and costs one error only. Replacing is not remove+add with two charges.
- Existing no-op current variant cannot be accidentally charged. Corrections and invalid replacements produce the corresponding chronological event with previous/new variant identity.

## Reserve, global status and terminal outcomes

- Correct first placements do not display gains. Reserve is remaining/max with nominal error/correction costs nearby; error amount exceeds correction amount. Time never reduces score.
- Reserve never displays a negative value. A nominal penalty exceeding reserve ends at zero; the event shows nominal penalty and actual deducted loss, with totals reconciling to final reserve.
- Valid-but-deadlocked placement stays visibly valid. Global notice and persistent board strip explain that the arrangement cannot be completed, play may continue and correction may recover it; no additional score charge or defeat.
- Global notification exists at every difficulty. Extra Easy guidance/critical markers do not reveal an answer. Positive local counts do not promise global solvability.
- Full board plus positive reserve wins. Zero reserve defeats. Perfect Grid requires completion with no errors/corrections and 100% reserve. Abandonment is distinct, nonranked and never counted as a victory.
- Read-only terminal filled cells allow free inspection; all mutation routes (including preview back-navigation) are absent/disabled, and empty cells cannot be no-op controls.
- Opening help leaves the board/timer intact. Starting separate practice or leaving active play follows safe discard/abandon protection. Cancel/Escape preserves active state; practice never writes stats/history/rankings.

## Results, history, ranking and profile

- Outcome copy accurately distinguishes completed, depleted and abandoned boards. Show configuration, score/max, retained percentage, completed cells, errors, corrections and elapsed time; final board remains reviewable.
- Familiar replay/new-game/ranking/hub actions precede review content; mobile order remains logical. Guest/practice states never imply a saved score.
- Optional breakdown shows start, actual error loss, actual correction loss and final reserve. Events include type/cell/card/pitch/time/nominal+actual deduction/reserve, failed requirements or previous/new variant as relevant. No empty event panel for Perfect Grid.
- Historical result restores its displayed size, difficulty, placements/outcome and penalty events. Personal best and ranking notice must correspond to that record/segment, not a universal success banner.
- Leaderboard has independent size/difficulty filters, loading/error/retry/empty/populated/member-unranked states. Rank only score descending then elapsed ascending. Exact score/time ties share rank; row display ordering is not another performance criterion.
- Own position/best agrees with the same segment's table and final result. Profile best score/time is configuration-scoped; win/loss/abandon metrics have explicit production definitions. No invented cross-size “best” or unexpected ranking merge.
- Tutorial explains all core rules with verified metadata, including uniqueness, correction costs, deadlock/recovery and neutral elapsed time. FAQ disclosures use the existing native pattern and do not expose solver internals.

## Responsive and accessibility acceptance

- Validate 1280×900, 768×1024, 390×844 and 320×900, all three sizes and populated 5×5. Use explicit browser viewport configuration and record actual dimensions; do not infer them from a requested screenshot name.
- No default horizontal board scrolling, target shrink below 44×44px or adjacent-cell overlap. Measure actual left/right/top/bottom bounds as well as document overflow and cell width, including a native scrollbar at 320px. At <=360px the row-header column is 44px; cells fill their own tracks at width 100%, with board-size-aware column repetition. Labels may abbreviate only with immediate full inspectability. Long names, short condition labels and pitch cues remain distinguishable at narrow width.
- Search input, pitch actions, close/error/retry, previews and breakdown remain reachable when the OS keyboard reduces visible space. Physical-device keyboard verification is a production acceptance item if unavailable during design.
- Keyboard can complete core flows and reach all full-condition/preview/history content. Focus is visible and stays in native modal; close/success returns it to a meaningful trigger, terminal heading receives focus once and safe exit does not start a destructive action.
- Non-color cues accompany selection, pitch, critical state, error, deadlock and low reserve. Accessible names identify coordinate, both requirements, selected/empty/filled status and card/pitch. Busy/loading semantics and success/error announcements are appropriate; timer ticks/count updates are not noisy live announcements.
- Normal text contrast target 4.5:1, large text 3:1, focus/component contrast 3:1 where applicable, measured against actual rendered surfaces. Name overlays must hold across varied art. Important body copy uses platform-readable type; tiny compact labels have full-size inspection.
- Reduced motion removes incidental movement without hiding meaning. Zoom/reflow/large text and forced-colors retain visible controls/focus. No sound is necessary to understand an event; no nonfunctional audio control ships.
- Actual assistive-technology and supported-device testing is required for production acceptance if not performed during design. Design measurements are not a formal accessibility certification.

## Scope and delivery discipline

- No prototype fixture matching, scripted global status, fake session/record data, artificial errors or review controls become production gameplay logic.
- Engineering owns condition/solver/generator/service/pool/catalog/security/persistence/API/schema/idempotency/recovery/calibration/operations. Design does not choose those algorithms or infrastructure.
- Final candidate commit, assets/spec hashes, screenshot source revision/viewports, independent recheck, known limitations and actual push status are recorded. Exactly one eventual production implementation PR; no design merge or production implementation starts before owner freeze.
