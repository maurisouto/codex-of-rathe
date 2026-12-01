# Three of a Kind — product and interaction specification

Status: consolidated design candidate; final freeze is **not approved**. Read [HANDOFF.md](HANDOFF.md) for authority, [decisions.md](decisions.md) for working defaults and [acceptance.md](acceptance.md) for observable criteria. This is the contract submitted for final approval; actual execution/review evidence is in validation.md and the final independent review, not inferred from this document.

## Authority, scope and approval record

Affected experience: the new Three of a Kind single-player minigame inside Codex of Rathe. Player problem: identify a card for each pair of conditions, understand the consequences of errors/corrections and recover from an unsolvable arrangement without learning a different surrounding interface. Expected outcome: a familiar, readable and efficient desktop/mobile experience, demonstrated with scripted gameplay before production engineering.

Confirmed by the owner: official name and tagline; the supplied Forest Crest logo as identity reference; Ranger/forest/silver/ivory direction; all gameplay rules in the Design Master Prompt; design-only work; isolated branch; no delivery PR, merge or deployment. The owner approved the design shown so far, then authorized continuing through stages without intermediate approval unless genuinely necessary. That authorization does not certify unfinished artifacts or final assets. Explicit final design freeze remains required; do not reinterpret absence of feedback as freeze approval.

Confirmed constraints: three sizes (3×3, 4×4, 5×5), four independent difficulties (Easy, Normal, Hard, Expert), one canonical card name per board, name-only search, single-action pitch submission, score reserve, global deadlock notification in every difficulty, elapsed time only as ranking tie-breaker. No multiplayer, daily, challenges, answer suggestions, alternate-solution explorer, full replay or strategic recommendations.

Detailed design decisions below are submitted as a consolidated candidate for final owner approval; the initial approved direction and product rules remain fixed. Configurable values and unresolved engineering dependencies are explicitly identified. No real evaluation, solver, generation, persistence, API, database, score calibration or leaderboard/statistics writes belong to the prototype.

## Screen map and navigation

| Surface | Purpose and hierarchy | Existing reference | Actions and transitions |
|---|---|---|---|
| Isolated hub preview | Existing collection, then sixth game tile; logo, title, tagline/short description, entry action | Codex hub `app/(public)/page.tsx` | Enter Three of a Kind → setup. Existing experiences keep their actual links/context. Prototype preview does not modify the production hub. |
| Setup | Familiar game header; compact identity/description; Board size; Difficulty; Start grid; help and FAQ below | Tome compact hero, Fragments configuration groups, Runes header | Both groups independent; start → preparing → active, retry on failure. No redundant single-player mode picker or score-shopping preview. |
| Active grid | Header; configuration/HUD; board-status strip; selected-cell conditions; board; local help/actions | Fragments HUD/centered board, Runes game heading/help | Select empty cell → search. Select completed cell → actions. No permanent search sidebar or new settings architecture. |
| Search | Selected cell identity and full row/column conditions; name input; grouped results and pitch actions; inline feedback | Guess three-character autocomplete and Runes dialog | Pitch action submits immediately. Success closes; error preserves query/results and displays precise explanation. |
| Completed-cell actions | Full-card preview; card/name/pitch; Replace and Remove with visible costs | Existing full-card presentation, Runes dialog, inline action rows | View is free. Replace opens search in correction context. Remove applies one correction. Close/cancel free. |
| Results | Outcome, score retained/configuration, summary metrics, account/record notice, familiar action row; final board; optional breakdown | Runes results, Fragments result metrics, Guess history disclosure | Play again uses same configuration; New game returns setup; Leaderboard retains segment; Return to hub. |
| Leaderboard | Title/description; size/difficulty filters; own best/position where applicable; table; paging/empty/error | Fragments filter/pagination and Runes/Chronicle numeric table | Score descending, time ascending only; filter changes local fixture segment. Guest can view but does not receive a saved rank. |
| Archive/profile preview | Existing summary metric tiles; records by configuration; compact recent game history | Runes archive and Fragments profile structures | Inspect representative past result; no new unrelated dashboard. Global Codex integration is a game tile/section, not merged ranking. |
| How to play / tutorial | Concise steps plus small scripted example; same help content available in active-game dialog | Runes/Tome landing help and native dialog | Practice is clearly isolated and writes no stats/history. Opening help does not pause elapsed time. |
| FAQ | Native disclosures with concise questions/answers | Recent Runes/Tome FAQ | Keyboard, touch and screen-reader operation follow native details/summary. |

Header placement: identity on left, existing-style navigation next, account control on right. Mobile keeps identity/account first row and wrapped links below. Use Back to Codex hub, How to play, FAQ, Leaderboard and Your archive. Do not borrow Fragments-only restoration/Hall terminology. Existing game routes and headers remain untouched.

Prototype entry is `/design/three-of-a-kind`, outside the public minigame layout. The server route returns notFound() when NODE_ENV is production; it is unlinked from production navigation. Do not remove that boundary as an incidental engineering shortcut. Scenario controls and simulated account switching live in a visibly separate **Design review only** area, never in depicted gameplay chrome.

## Primary flow and alternatives

1. Discover game tile; enter setup; optionally read help.
2. Choose size and difficulty independently. Defaults: 3×3 / Normal. Prototype may remember these only in current in-memory session; cross-session preferences are not promised.
3. Start grid. Prevent repeated starts while preparing. Board preparation has visible text; score appears once the actual simulated board is shown.
4. Select any empty cell. Its coordinate and both full conditions remain visible while search is open.
5. Type at least three characters; choose an actual pitch action from one canonical-name result.
6. On success populate cell, preserve initial-placement score, close search and return focus to the cell. On failure retain search context and expose one error deduction with condition-specific facts.
7. Complete cells in any order. Completed-cell preview, replacement, removal and pitch change are available without a fee for opening/cancelling.
8. A valid placement may trigger a separate board deadlock warning. The card remains placed and valid. Player can continue or correct a placement; recovery clears persistent warning and announces restored solvability.
9. Full board and positive reserve → victory; no error/correction events → Perfect Grid. Zero reserve → defeat immediately; never allow further submissions or negative displayed reserve.
10. Review results, final board and optional penalty history; replay, reconfigure, inspect segment ranking or return to hub.

Abandonment: use the existing-style safe confirmation when an active game would be discarded, including starting separate practice. Stay/Close/Escape preserves the active board and ongoing timer; explicit Abandon ends it as a distinct, nonranked outcome. Never label abandonment a victory or silently add it to defeats. Existing games do not establish one universal abandonment statistics denominator; the production persisted/aggregate contract must be explicit and may display a separate abandoned count. A representative fixture is not production persistence.

Navigation away from active play and starting separate practice use the same discard protection. Opening help itself is free and preserves the board/timer. The candidate uses a confirmation for a separate practice/new destination; cancelling preserves play. Actual navigation destinations and practice continuation are tested in validation, rather than inferred from an unused state variable.

## Core board and conditions

Game content shell is max 1040px with board max 900px. Current candidate gutters are 24px desktop, 16px below 768px and 12px at <=540px; the smaller narrow gutter is a documented game-specific adaptation preserving five >=44px cell targets. HUD stays above the board, not beside it. Board uses stable cell geometry for each size (desktop aspect ratio 1.1; <=540px aspect ratio .65 for taller artwork-led cells, explicit cell width 100%); the square NxN arrangement does not require artwork distortion. Conditions occupy row headers left and column headers above. Do not replace readable conditions with unidentified icons.

Each condition has a concise visible label, complete accessible description and a way to inspect it. Simple examples: Ranger; Pitch 1; Defense 3. Complex label example for layout stress only: Attack action and printed cost at most 1. Use actual catalog facts in final tutorial/fixtures; a visual label must not imply engineering support for every category.

Selected condition row/column headers gain subtle border/weight emphasis, not a whole-row glow. Selected cell has a distinct outline and coordinate/selected text available to assistive technology. Selection does not alter cell dimensions. No layout shifts when the assistance configuration changes.

Completed cell: unmodified artwork shown without distortion, top pitch strip, dark semitransparent bottom name overlay and restrained thematic border. Crop only to fit the display window and retain original aspect ratio; full card remains available. No permanent card frame, attack, defense, cost or rules text. Top strip includes visible 1, 2, 3 or — and accessible Pitch N / No pitch wording. Artwork alt is not repeated redundantly if the cell's accessible label already identifies the card.

Cells expose coordinate, row condition, column condition, empty/filled status, card/pitch when filled and candidate/critical status when allowed. A cell is one coherent activation target; avoid nested buttons. Condition inspection is a separate header action. Tab order follows visual reading order; arrows may supplement traversal if implemented accessibly, but native keyboard access must remain complete without them.

### Mobile and all three sizes

Validation targets: 320×900, 390×844, 768×1024 and 1280×900, plus constrained height/zoom. Actual completed dimensions and results are recorded in validation.md; physical OS-keyboard testing is not claimed when unavailable. Production acceptance still requires supported-device keyboard coverage.

| Size | Desktop treatment | Narrow treatment and constraints |
|---|---|---|
| 3×3 | Full readable headers, generous artwork/name surface | Full headers wherever feasible; labels wrap before truncation; single selected-cell summary above board |
| 4×4 | Same hierarchy with independently evaluated cell dimensions | Condensed headers, coordinate labels; full conditions in selected summary/inspection; cells never below 44px activation area |
| 5×5 | Independently sized board, no excessive empty margins | At <=360px, use a 44px row-header column and repeat the selected board size through the --board-size CSS custom property, with 3px gaps and explicit 100% cell width. This retains five >=44px targets at 320px even when a native scrollbar consumes layout width. Wider narrow layouts retain the normal 58px minimum row-header treatment. Use compact header codes with visible meaning in inspectable legend/selected summary; never squeeze full prose into tiny headers. Name overlay may clamp visually to two lines; full card name remains in selected summary/actions and accessible label. |

Do not use horizontal scrolling as the default. First reduce nonessential gaps and ornament, wrap HUD, condense condition presentation and expose full context in selection. At high zoom/reflow or exceptionally large text, document the smallest accessible overflow fallback rather than making targets illegible. A code like R1/C3 identifies position, not the entire condition; the full selected requirements must remain immediately available.

Score/timer remain above board and visible in the normal flow. No sticky obstruction over cells or virtual keyboard. Search may cover the board on a small viewport, but its selected coordinate/full conditions remain visible inside the dialog. Mobile search uses a scrollable result area with input, close and feedback reachable; rely on dynamic viewport sizing, not a fixed screen-height assumption.

## Search and pitch submission contract

Reuse `Input` and the existing three-character name-only search convention; approximately 240ms debounce is the established reference. Query fewer than three characters: “Type at least 3 characters to search by name.” Do not reveal counts of condition-eligible answers, filter chips or recommendations.

Result row: artwork thumbnail, canonical card name and actual available pitch buttons only. No class/talent/type/cost/attack/defense/text/eligibility metadata appears in search. One row per name; no printing duplicates. Display pitch text with color, not unlabeled colored circles. Actions have at least 44×44px effective targets and sufficient separation; label “Submit [name], pitch 2” for assistive technology. No separate confirm button or double tap.

Names placed elsewhere are excluded. While replacing a card, the current card must remain available as an explicit **Change pitch** context for its current cell, even though it is excluded from general results. This is the narrow necessary exception to canonical-name exclusion. Only actual variants appear, with no-op current variant identified and non-penalized/inactive; selecting a different available variant submits once.

Success closes search and restores focus to the selected cell. Incorrect submission keeps useful query/results and input available, announces the error without moving focus unnecessarily, and leaves board unchanged. Avoid moving/reflowing pitch targets under the pointer during submission. Disable only conflicting actions while processing. Escape/Close cancels free; returning to the same cell may retain query in current session, but does not imply saved server search state.

## Score, feedback and deadlock

Prototype values: maximum 3,000, error 200, correction 100. They are illustrative, configurable and never a production calibration. Error must remain greater than correction. Reserve display: `2,800 / 3,000`, with “Incorrect −200 · Correction −100” visible near it. Use tabular numerals; tolerate larger magnitudes, wrapping at unit boundaries rather than clipping. Correct first placement shows no fake score gain. Timer is elapsed m:ss / h:mm:ss, labeled Time, no countdown or urgency styling.

| Event | Board change | Reserve change |
|---|---|---|
| Correct first placement | Fill empty cell | 0 |
| Incorrect submission, one or both failed conditions | None | One error penalty |
| Valid direct replacement | Old card replaced atomically | One correction, not remove + add |
| Invalid replacement | Original stays | One error only |
| Remove valid card | Empty cell; name reusable | One correction |
| Valid pitch change | Variant changes in same cell | One correction |
| Invalid pitch change | Original stays | One error only |
| Open/close/search/preview/cancel | None | 0 |
| Deadlock created | Locally valid placement retained | No extra deduction |
| Defeat-triggering event | Apply documented event then terminal state | Clamp displayed reserve at zero |

Error detail stays inline within the open search context at every difficulty; it never opens an additional error modal. Title identifies actual points deducted (normally 200 in the sample). If nominal 200 exceeds remaining 100, show both nominal 200 and actual 100 deducted with zero remaining. Identify submitted name/pitch and remaining score. Each condition row includes required value, satisfied/not satisfied and actual fact where relevant. Compound requirements get separate understandable clauses; one error penalty applies across all failures. Do not reveal other answers. Long explanations are readable in a disclosure within the same feedback area; never dismiss essential information on a short timeout. Board returns to its prior stable state, with no persistent incorrect marker on an unchanged cell.

Placement success is a brief confirmation (about 150–200ms settle). Deduction is noticeable in score and text, never a blocking toast. Low reserve uses wording and icon/border, not color only. No sound is required for comprehension.

Deadlock initial copy: “Card placed. The current arrangement cannot be completed. Remove or replace a placed card to continue toward a solution. No extra points deducted.” Distinguish valid placement confirmation from global state. Persistent strip: “Board cannot currently be completed”; it remains until a scripted correction restores solvability. Do not call it incorrect/defeat, prevent continued local play, auto-correct or suggest a specific answer. Recovery: “The board can be completed again.” Easy may add localized attention hints without naming valid cards. Positive candidate counts never imply global solvability.

### Provisional assistance

| Assistance | Easy | Normal | Hard | Expert |
|---|---|---|---|---|
| Initial distinct-name candidate counts | Yes | Yes | Yes | No |
| Updated candidate counts | Yes | Yes | No | No |
| Critical-cell marker | Yes | No | No | No |
| Extra deadlock localization | Yes | No | No | No |
| Global deadlock notification | Yes | Yes | Yes | Yes |
| Specific failed-condition explanation | Yes | Yes | Yes | Yes |
| Specific answer suggestions | No | No | No | No |

Hard counts must be identified as initial counts, not imply a live value. Easy/Normal identify available/current counts. Exact compact wording may use the persistent assistance label, but the meaning cannot be ambiguous. Candidate labels are compact secondary assistance, not the main cell identity. Expert removes assistance content cleanly, without vacant badges/panels. Catalog-dependent count values are scripted prototype data, not verified combinatorial analysis.

## Completed-card actions

Open cell actions at no cost; show coordinate/full requirements and chosen card/pitch identity, with a free full-card action (contain, never stretched). Preview is free. Replace displays “Replace card · −100 if valid”; Remove displays “Remove card · −100”. An invalid replacement clearly says original card remains. Same-cell pitch change shows actual variants and the same correction/error rules.

Do not add repetitive confirmation for each known correction. Clear visible cost on the action is the protection; explicit abandon confirmation follows existing irreversible exit convention. If a correction would deplete the reserve, retain the displayed cost and immediate terminal transition; do not silently waive cost or add an undisclosed special rule.

Native dialog behavior follows Runes: accessible title and description; initial focus on appropriate input/close or safe action; focus contained; Escape closes; return focus to invoking cell. Opening a second context must not create nested dialogs. Use one compositional dialog and swap search/preview/action content, or close before opening the next.

## Results, records and penalty history

Outcome heading receives focus once, with polite summary announcement. Victory, Defeat, Perfect Grid and Abandoned are distinct. Show size, difficulty, final/max score and retained percentage; completed cells n/N, incorrect submissions, corrections and elapsed time. Perfect Grid requires a full board, positive reserve, zero incorrect submissions and zero corrections; no independent achievement system is introduced.

Actions retain familiar order: Play again (same configuration), New game / Back to setup, Leaderboard, Back to Codex hub. On small screens stack without changing logical order. Final board stays available in results, no answer alternatives or recommendations. Cell preview remains available; penalty-producing actions are disabled/absent after terminal state.

Guest notice communicates that this fixture is not saved to real records/statistics/rankings; production guest behavior must follow the approved platform contract. Simulated signed-in notice is explicitly a preview, not “saved” to a real account. Personal best/qualification banners must correspond to that fixture score, time and configuration. Own position agrees with the segment table; not every victory is automatically a personal best.

Score breakdown is optional native disclosure. Aggregate: starting reserve, loss to errors, loss to corrections, final reserve. Chronological penalty events show elapsed time, type, coordinate, name/pitch, failed conditions or previous card where relevant, deduction and remaining reserve. Cover incorrect submission, removal, replacement, incorrect replacement and pitch correction. Use stacked rows/cards on mobile, not a horizontally scrolling table. No penalties → concise retained-full-score message; omit empty event list for Perfect Grid. Aggregates must reconcile with displayed reserve; for a terminal event larger than the remaining reserve, distinguish nominal penalty and actual charged loss if applicable.

Leaderboard segments are exactly the 12 size/difficulty combinations. Ranking uses score descending then elapsed time ascending. Exact equal score/time shares rank; do not invent third tie-break criterion. Pagination ordering for tied rows is a technical display concern, not a ranking advantage. Show Rank, Player, Score, Time and optional Perfect Grid indicator with text alternative. Own best/position is separate from general table. Guest, member unranked, empty, loading and retry states are required. No fixture connects to production rankings.

Archive uses familiar metric groups: games played, victories, defeats, win rate, Perfect Grids, segmented best score and best time, compact recent games. Define “best completion time” among victories within a selected configuration, rather than implying incomparable scores/times across all sizes/difficulties. Do not add charts. Candidate archive shows completed games as wins+losses, win rate among those decided games, and a separate abandoned count. The production API contract must preserve the stated denominator or bring a genuine platform conflict back for the smallest clarification; no universal cross-game convention is inferred. Abandonment remains distinct from defeat and cannot rank.

## How to play and FAQ content contract

How to play covers row + column, cell selection, >=3-character name search, immediate pitch submission, canonical uniqueness, correct placement, failed-condition explanation, correction costs, reserve/zero defeat, deadlock/recovery, provisional assistance, full-board victory and time as tie-breaker. Use a small real-card fixture with metadata provenance recorded in `catalog-fixtures.md`; prefer Three of a Kind when its actual attributes suit the example. Do not invent attributes. Practice writes nothing and its fixture is distinct from ranked game state. Opening help is free; starting practice from active help must use safe discard confirmation and preserve the game on cancellation.

FAQ answers must include:

- Same name with another pitch/printing cannot occupy another cell; same-cell pitch correction is allowed at correction cost if valid.
- Failure explanation shows the specific mismatched requirements; both failures still charge one error.
- Correct local choices can leave no complete arrangement; a correction may recover it, with no automatic deadlock deduction.
- Remove, replace and valid pitch correction each cost one correction. Invalid replacement preserves original and costs one error.
- Elapsed time does not reduce score and only breaks score ties.
- Candidate counts depend on difficulty/assistance and count distinct names; positive counts do not guarantee a complete arrangement.
- Multiple board solutions may exist; no one target per cell is required.
- Leaderboards compare the same size and difficulty, score then time.
- New catalog cards require future catalog policy/revalidation; historical records must not be described as retroactively recalculated without engineering agreement.

## Accessibility, motion and sound

Required targets: readable 14–16px body text; small supporting labels no smaller than 12px where feasible; text contrast 4.5:1 for normal text and 3:1 for large text; component/focus contrast 3:1 where applicable. Measure final colors against actual overlays, not only flat palette swatches. No texture behind essential text without opaque/dark backing. Focus is visible, 2px or stronger with offset; local emerald/silver treatment must remain visible in forced colors.

Keyboard can complete every demonstrated flow. Native controls retain expected Space/Enter behavior. Visible full condition inspection and full selected context are available without hover. Pitch/color/status have text equivalents. Notification announcements use polite live region, urgent recoverable errors use alert only when necessary; do not announce timer ticks or every count change. Terminal heading focus happens once, not every render.

Honor prefers-reduced-motion: remove shake/scale/glow/ambient movement; use instant state change and text. Standard cell feedback <=200ms; no board reflow, looping victory aura or particles during repeated submissions. Optional result flourish <=500ms and nonblocking. Prototype is silent. Existing audio module methods are empty; do not show a fake sound switch. Settings may explain silent operation and device motion preference, while future shared sound behavior must respect actual platform preferences and never establish a separate mixer.

## Tokens and implementation reuse

| Role | Value/reference | Usage |
|---|---|---|
| Background | Forest `#101A16` | Game environment, opaque readable center |
| Panel | Hunter `#263D30` | Existing Panel with scoped treatment |
| Ornament | Moss `#527A45` | Decoration only until contrast validated |
| Primary text | Existing parchment `#F4EAD8` | Shared typography/content |
| Supporting text/frame | Silver `#BDC8C0` | Body support, aged border highlights |
| Local interaction | Emerald `#87D6AA` | Focus/selected/action accent; label accompanies state |
| Radius | Shared Button rounded-md, Panel rounded-xl | Do not create competing component geometry |
| Space | Existing 4/8/12/16/24/32px rhythm | Candidate gutters 12px narrow, 16px tablet, 24px desktop; preserve five-cell target width |
| Grid gap | 7px desktop, 4px below 768px, 3px at <=540px | Keep cell targets before ornament; board max 900px |
| Artwork name overlay | Near-opaque forest/black gradient | Contrast must be verified on varied artwork |
| Pitch | Familiar red/yellow/blue plus number; neutral “—” | Source exact final shades from card treatment and contrast checks |

Actual direct UI reuse: Button, Input, Panel and font variables. Full-card contain, native disclosures and recent header/dialog behavior are reference reuse. EmptyStateWell, SiteHeaderAuth and cn are available platform candidates, not claims that the prototype imports them. Production auth would reuse SiteHeaderAuth; prototype account controls are fixture-only. Reference reuse: Runes native dialog/help, Fragments HUD/configuration/result metrics, recent leaderboard/profile/native FAQ structure. New game-specific UI: condition headers, intersection grid/cell, grouped pitch results, cell actions, score reserve, structured failure, deadlock strip and penalty content. Prototype-only: scenario controls, scripted fixture transitions, simulated search/errors/member state/statistics. None of the fixture transition/evaluation code is production gameplay logic.

## Component specification inventory

These are design responsibilities, not a request to split the prototype into production abstractions. Only existing shared primitives are immediately reusable; the prototype's fixtures/transitions are demonstration-only.

| Component | Reference / implementation status | Variants and states | Behavior / responsive / accessibility | Assets |
|---|---|---|---|---|
| Codex hub context/new entry | Actual hub composition; new game-specific tile | Normal/hover/focus | Preserve existing tile identities/actions; two-column→stacked; new entry opens setup | Existing marks plus manifest Three logo |
| Codex profile context | Existing profile structure with fixture data/new entry | Member/context/sample records | Preserve global section/experience hierarchy; opens game archive; never combines rankings | Existing platform assets + Three mark where used |
| Header | Recent Runes/Tome layout, locally composed | Setup/active/supporting/current link | Identity left; nav then account; mobile nav row wraps; >=44px links and correct current-page semantics | Compact emblem + live title |
| Button/Input/Panel | Direct shared primitive reuse with scoped treatment | Normal/hover/focus/disabled/busy; panel subtle | Preserve established geometry; accessible native semantics; input16px on mobile | None |
| Configuration groups | Fragments selection/Chronicle radio pattern |3 sizes ×4 difficulties; loading/error/unavailable | Native labeled groups, choices independent; difficulty2×2 narrow; no score preview | Hero logo |
| Reserve/HUD | Fragments/Rune hierarchy; new content | Healthy/low/deduction/zero/perfect | Remaining/max/costs first; neutral elapsed/time; mobile reserve first full row; text status | None |
| Condition header/context | New game-specific | Short/long/compound/selected/compact | Full text on desktop/inspection; short meaning+code narrow; selected context always full; native buttons | None |
| Grid/cell | New game-specific | Empty/selected/filled/focus/critical/processing/terminal | Stable NxN geometry, >=44px activation; no distortion; full accessible coordinate/conditions/name/pitch | Unmodified original card images |
| Name result/pitch actions | Guess threshold/input reference; new composition | Empty/<3/loading/no-results/error/single/multiple/no-pitch | Name-only group; immediate actual-variant actions; query retained; no eligibility metadata; keyboard order | Artwork crop viewport |
| Completed-card actions | Native Runes dialog behavior + existing action rows | View/replace/remove/variant/current/invalid | Free inspection; visible nominal cost; one correction; no terminal mutation; focus return | Full original card for preview |
| Structured feedback/status | Existing inline error/status references | One/both/compound failure; technical failure; success | Actual expected facts, one deduction, preserve original/query; no new error modal; appropriate live semantics | None |
| Deadlock strip | New required gameplay status | Created/persistent/Easy guidance/restored | Valid placement distinct from wrong answer; no charge; no answers; keyboard-readable persistent text | None |
| Results/breakdown | Existing result hierarchy/native details | Victory/defeat/perfect/abandoned; no-events/expanded | Honest outcome, coherent record notice; read-only board; actual totals/nominal exception; stacked mobile events | Existing mark optional, final card images |
| Leaderboard | Existing filter/table/paging/position structure | Loading/error/empty/populated/unranked/shared ties |12 segments, score/time only; filters retained; coherent personal best; simple stacked/wrapped supporting copy | None |
| Archive/history | Runes/Fragments metric/activity structure | Guest/member/empty/segmented records/history result | Scoped score/time; separate abandonment; restores complete row configuration; mobile rows wrap | Optional mark; final board art |
| Help/FAQ/practice | Runes/Tome native content/disclosure/dialog patterns | Landing/active/help open/FAQ open/protected practice | Same help source; no timer pause; safe discard for practice; verified card facts | Actual example card |
| Settings | Platform silent operation/device preference | Informational, no fake toggles | Never promise sound playback absent shared capability; close restores focus | None |
| Review controls/fixtures | Prototype-only | Scenario/session/loading/failure injection | Visibly outside game UI; deterministic review reset; remove from production | Fixture data only |

## Detailed visual/token rules

The source-pinned CSS is the exact candidate implementation reference; these values communicate intended roles without creating a competing global system. If final contrast validation adjusts a shade, use its measured candidate CSS/release rather than an older literal in a historical screenshot.

- Surfaces: forest `#101A16`; panel family near `#1B3023`/`#111F17`; selected surfaces near `#294335`. Text ivory `#F4EAD8`, support silver `#BDC8C0`; emerald interaction/focus family `#87D6AA`/`#B4EDCA`. Moss is ornamental, not essential small text.
- Border roles: functional cell/condition border `#819B89`, brighter selected/focus edge; incorrect rose-tinted surface with explicit text, deadlock amber-neutral surface with explicit valid-but-unsolvable copy. Candidate non-text contrast measurements are 4.31:1 and 4.11:1 against the checked adjacent surfaces (see validation.md for evidence). Feedback hue alone never determines meaning.
- Pitch: candidate red `#ED8A8E`, yellow `#EFCF65`, blue `#86B7EF`, neutral `#BBC7C0`; always accompany with number/No pitch. Top cell strip9px; numbers remain legible in completed overlay/accessible label.
- Type: existing Inter body/Cinzel headings; normal body1rem; secondary generally.875rem; input1rem; numeric reserve1.8rem desktop/1.5rem narrow with tabular figures. Tiny compact condition/count labels are secondary and fully inspectable in normal-size text; validation must assess actual narrow readability.
- Geometry: shared buttons 44px nominal, primary 48px where used; pitch targets >=44px; panel radius 12px; cell radius 7px desktop/4px narrow. Cells have width 100%, desktop aspect ratio 1.1 and <=540px ratio .65. Native dialog radius 14px, width min(620px, viewport minus 24px), max-height 100dvh minus 32px.
- Space: outer 24/16/12px responsive gutters; content max 1040px; board max 900px; grid gaps 7/4/3px. Normal row-header minimum 58px; <=360px overrides it to 44px with repeat(var(--board-size), minmax(0, 1fr)). Native scrollbar width must not produce adjacent-cell overlap or sub-44px targets; avoid wasted fixed assistance space when disabled.
- Artwork viewport: expose the original card image’s artwork region at approximately source y14–58%, preserve natural image aspect ratio and center-crop horizontally; full preview contains the entire unmodified image. Do not stretch artwork to the taller mobile cell. The narrow name overlay uses padding 3px 3px 4px and line-height 1.1, preserving an artwork-led surface. Its dark near-opaque gradient receives actual-art contrast checks. Border/shadow must not replace readable name/pitch cues.
- Focus/selection: visible3px focus outline with offset; selected cell stable inset outline and full selected coordinate/context, header emphasis without row-wide glow. Disabled/terminal empty controls cannot imply an action; terminal filled controls are read-only preview.
- Motion: placement brightness-settle about200ms; no translation of the board; preparation skeleton nonessential. Reduced-motion removes incidental animation/transitions. No looped victory particles or time-pressure effects.

## Review scenarios and observable acceptance

| Scenario | Required observable result |
|---|---|
| A — First-time player | Hub → help/example → independent setup → name search → first placement, unchanged reserve |
| B — Experienced player | Several cells completed without extra confirmation or repeated tutorial interruption |
| C — Incorrect answer | One failed requirement explained with actual value; one error deduction; search retained |
| D — Both conditions fail | Both failures explained, only one error deduction |
| E — Strategic deadlock | Valid card remains, no extra cost, persistent unsolvable-board strip, play continues |
| F — Recovery | Remove/replace costs exactly one correction, appropriate name returns to search, recovery announced |
| G — Expert | No counts/critical badges or blank assistance spaces; conditions and status remain understandable |
| H — Mobile 5×5 | Long condition and card names inspectable, targets >=44px, no default horizontal overflow, search/pitch/error usable with keyboard viewport |
| I — Depletion | Reserve clamps zero; defeat; board review remains; no further penalized actions |
| J — Perfect | Full board, 100% reserve, zero penalties, concise Perfect Grid result without empty history |
| K — Breakdown | Errors/removal/replacement/pitch events distinguishable, aggregate reconciles, mobile rows readable |
| L — Technical recovery | Explicitly simulated loading/search/submission/connectivity failures; retry does not duplicate placement or deduction |

All 12 configuration combinations must be selectable and visibly represented. Each size needs an independent review at desktop/mobile, not just a scaled 3×3 screenshot. Real card metadata/art provenance must be recorded; missing images show deliberate fallback, not broken-image chrome. Search excludes used names; returning a card makes its name available; invalid replacement preserves original. Production minigames and their records remain unmodified.

## Evidence, limitations and final freeze

- Asset source has been supplied and retained. Exact selected derivatives, sizes, usage, fidelity/edge limitations and any unavoidable tool exception are controlled by assets/README.md; do not silently promote rejected experiments or claim an editable master.
- Historical source/runtime audits are background. Current comparison and meaningful deviations are in platform-comparison.md; actual checks are in validation.md and final review.
- Screenshots are candidate references until explicit freeze; release.json records the source revision and hashes. Do not claim a test passed because its acceptance criterion is written here.
- Physical OS-keyboard, assistive-technology, mathematical solvability, scoring balance, anti-cheat and production security testing are not inferred from design simulation. Unavailable device/AT checks remain explicit production acceptance items.
- Actual condition categories, score/assistance calibration, catalog policy, persistence/recovery/idempotency and the exact production abandonment aggregates remain engineering/product contracts within the fixed gameplay. Do not use this boundary to redesign approved UX.
- Owner freeze must identify the candidate revision and accepted limitations. No merge, deployment, separate design PR or production implementation is authorized by this package.
