# Independent design review — working prototype

Reviewer: independent Review agent. Date: 2026-11-25. Branch `design/three-of-a-kind`, baseline `1cd93b8`; review covers the uncommitted isolated prototype and documentation, not a delivery PR or production implementation.

**Verdict: changes required before final design freeze.** The prototype is suitable for continued owner exploration, with the qualifications below. Final assets, complete scenario fidelity and specification parity are not certified.

## Actual inspection and checks

- Read `prototype.tsx`, `prototype.module.css`, fixture definitions, isolated dev-only route, design specification and relevant existing sources.
- Directly compared Three navigation order with `components/layout/runes-header.tsx` and `tome-header.tsx`, HUD with `features/fragments/components/fragments-hud.tsx`, and results/actions with Tome/Rune source references. Existing screenshot family was available in `references/`.
- Used actual local Next application at `http://localhost:3040/design/three-of-a-kind`, Chrome via Playwright/CDP. Inspected 390px and 320px browser layouts and full-page screenshots.
- 5×5 fits at 390px and 320px without horizontal document overflow. Measured cell targets about 59×66px and 47×53px respectively.
- Made a successful Three of a Kind/Pitch 1 placement in R1/C1: score remained 3,000; opened completed-cell actions and full-card preview. Preview preserves original unmodified card and is readable on mobile.
- Search receives focus; Escape from replacement search returns focus to original cell. Native modal behavior supports the tested path.
- Opened penalty breakdown: 400 error losses + 300 correction losses = 700 total, final 2,300. Perfect Grid has no empty penalty-history panel.
- Leaderboard data visibly orders equal 3,000 scores by 2:12 then 2:43, then lower scores. Entries are simulated and no API writes were made.
- No uncaught browser errors in the exercised first-placement/preview/results route.

Screenshots inspected: `/tmp/three-review-mobile5.png`, `/tmp/three-review-mobile-preview.png`, `/tmp/three-review-results.png`, `/tmp/three-review-320-filled.png`. These are review evidence, not approved visual regression baselines. The parent is actively refining source during review; initial defects below must be rechecked after correction.

## Findings communicated to coordinator

1. **Mobile reserve hierarchy:** at 390px the primary reserve splits `3,000 /` and `3,000 points` across lines while competing with timer/completed/settings. At 320px settings also occupies its own row. Give reserve a stable full-width position at narrow widths, then secondary metrics/actions. This is the primary resource and must remain immediately readable.
2. **Unreadable header mark:** the complete horizontal artwork is scaled to 54×54px as an icon beside live title text. It cannot function as a recognizable emblem at this size. Replace with the approved compact emblem once prepared. This is an acknowledged asset dependency, not a final asset.
3. **Search artwork-only treatment:** search thumbnails use the full-card URL with object-fit, exposing a miniature complete frame/text/stat region. Use an artwork crop viewport; search must not reveal answer attributes. Full frames are appropriate only in preview/results review.
4. **Small-screen condition scanning:** all row/column text is hidden at <=540px, leaving R/C codes and one selected intersection. Tap-to-inspect is accessible but imposes repeated inspection to plan a 25-cell board. Add short unambiguous labels or a compact condition key, and document/evaluate the smallest necessary deviation. No mobile stress fixture contains compound/long condition labels yet.
5. **Pitch representation:** small screens hide the visible P1/P2/P3 label in completed cells; the accessible name includes pitch, but a sighted player who cannot distinguish pitch colors must open a cell. Keep a compact non-color cue visible where practical.
6. **Scripted scenario accuracy (initial source):** neither invalid-answer scenario reliably loaded the promised failure; no placement created deadlock, and any successful placement/removal cleared it. Parent has started replacing these with explicit fixture transitions. Recheck against the corrected revision; a scripted deadlock is acceptable, but arbitrary recovery is not a faithful simulation.
7. **Result history fidelity:** initial Penalty breakdown scenario uses solved cards as the submitted errors and same-card/same-pitch replacements, with generic details rather than failed conditions. Aggregates balance, but event examples are not internally consistent evidence of the promised detailed history. Use explicit plausible events, previous pitch where relevant and verified failure explanations; do not describe this initial history as final.
8. **Supporting-screen completeness:** no representative loading/failure state is exposed for leaderboard; compound/negative labels, virtual keyboard viewport, and interruption/recovery are not fully validated. The final board disables all cells, so no full-name/card review is available from tiny final cells. Either provide inspection without correction actions or explicitly resolve that review limitation.

## Cross-minigame consistency assessment

- Navigation keeps brand left, familiar help/FAQ/ranking/archive order and account at the far end; mobile wraps links beneath. This is aligned structurally with recent Tome/Runes. Prototype-only review controls are clearly separated.
- Shared Button/Input/Panel are directly imported with local color treatment. Global tokens and existing routes are untouched. Native dialog follows the stronger recent Rune help pattern instead of introducing a new drawer system.
- Configuration separates size and difficulty using established selection controls. Results use heading/summary metrics and replay/setup/ranking/hub actions before final-board review, consistent in hierarchy with Fragments and recent results.
- Material deviations remain: header uses placeholder small full logo; hub is a composition recreation with generic tile treatment rather than actual existing cards, so it does not establish final visual balance; settings has a demonstrated sound switch whose audio is explicitly unavailable. These must not be passed to engineering as approved final shared-component behavior.

## Scope limits

Not a mathematical solvability, scoring-calibration, security or production integration review. No formal GitHub approval or merge authorization. No screen-reader run, comprehensive contrast measurement, all-twelve-config traversal, OS virtual keyboard or exhaustive race/error test was completed in this independent pass. Final freeze still requires resolved findings, refined assets, reconciled actual prototype/specification, screenshots of the corrected design and owner freeze approval.

## Incremental recheck after coordinator refinement

Rechecked changed source and the actual browser again at 390/320px, refreshing against the updated local prototype.

Resolved in the checked revision:

- Reserve now has a stable full-width first row on narrow screens; timer/completed/settings follow. Inspected `/tmp/three-review-refined-390.png` and `-320.png`: no horizontal overflow; 5×5 cells remain approximately 59×65px and 49×54px.
- Compact emblem draft replaces the unreadable full horizontal lockup as header icon. Its final edge cleanup remains an asset dependency.
- Short row/column labels appear beneath codes; the mobile stress intersection now includes a longer compound Ranger/Action condition. This materially improves planning without abandoning full-label disclosure.
- Search thumbnails use the same artwork viewport as cells rather than full-frame thumbnails (source verified).
- One-condition scenario now loads R1/C5 and explains Ranger satisfied / Defense 3 failed, actual 2. Both-condition scenario loads R1/C1 and Art of War/Pitch 2: Ranger failed (Generic), pitch failed (2). Each deducts exactly one 200-point penalty and retains search context.
- Strategic placement now exposes Remorseless/Pitch 1 in R1/C1, creates the persistent deadlock strip while retaining 3,000 points, and closes search with focus returned to that cell. A temporary missing-result defect from a pre-used Remorseless was found and corrected before this successful check.
- Removing R1/C1 from the loaded Deadlocked state clears the strip for one 100-point correction. Corrected source limits restoration to the scripted recovery cell rather than any arbitrary placement/removal.
- Penalty breakdown now has five plausible explicit events with actual failed-condition values and previous-card/pitch context; loss total remains 700 and final 2,300.
- Filled final-board cells open full-card preview without Remove/Replace actions. Read-only review is now possible.

Remaining small interaction/a11y fixes communicated to coordinator: empty terminal cells are still enabled no-op buttons; final-cell accessible names still say “View or correct” despite being read-only; visible pitch text is declared in mobile CSS but its absolute position above the bottom-name overlay clips many labels (inspect screenshots). Prefer anchoring its non-color cue to a stable cell corner. These must be corrected/rechecked before calling cell states final.

The earlier issues are retained above as the refinement record, not assertions that every initial defect is still present. Verdict remains **changes required before design freeze**, primarily because final brand assets/edge quality, the remaining cell-state issues and completeness verification are unresolved. No claim of actual global solvability is made.

### Final targeted cell-state recheck

At 320px in the actual refreshed browser, terminal empty cells are now disabled; a populated terminal cell announces “View full card. Read-only.”; the mobile P1 badge is visibly inside its cell (bounding rectangle verified), with no horizontal overflow. The narrower guest badge fits the header, and short Defense label reads “Def 3”. Inspected `/tmp/three-review-final320.png`.

One remaining terminal-state defect was found: the final full-card preview still includes **Back to card actions**, which navigates to correction controls. `remove()` has no terminal guard, so the read-only preview has a route to mutate a finished board. Coordinator notified to hide that action for terminal results and guard terminal removal. This is the only newly found blocker in this narrow recheck, aside from the already disclosed final-asset and completeness limits. A corrected version needs its affected path rechecked; the tests above do not claim final freeze readiness.

### Terminal-preview bypass resolved

Final focused recheck confirms the affected correction: source now guards `remove()` with `game.outcome`, and terminal preview renders no Back to card actions. In the actual browser, a Perfect Grid final cell opens its full card; counts for Back to card actions and Remove/Replace controls are both zero. Closing preserves the Perfect Grid result.

**Current scoped verdict:** no remaining actionable core-interaction blocker was found in the exercised/refined paths. Suitable to preserve and present this design milestone for owner exploration. This is not final freeze approval: draft brand edge quality, outstanding completeness/audit/accessibility limits and explicit owner freeze remain as documented. Initial “changes required” findings above are historical and their corrected states are recorded in these incremental sections.
