# Three of a Kind — state and transition matrix

Status: consolidated design candidate submitted for final owner approval. Read HANDOFF.md, specification.md, decisions.md and acceptance.md. This matrix defines states, not proof of execution; validation.md/final review record actual tested artifacts. All prototype transitions/data are scripted; no production rule engine or persistence is authorized.

## Configuration, page and account states

| Element/state | Visual / available action | Transition / feedback | Accessibility and implementation requirement |
|---|---|---|---|
| Initial page loading | Familiar content skeleton/status, stable header | Setup content replaces placeholder | Label Loading Three of a Kind; no fake usable controls |
| Setup default | 3×3 / Normal selected | Independent selection in either group | Native labeled groups, selected state not color only |
| Previously selected | Current-session choices retained where implemented | Replay uses same combination; New game opens setup | No implied persistent preferences |
| Preparing | Start disabled; Preparing grid | Active board or retryable start error | Prevent double start; live status, no rapid skeleton shimmer in reduced motion |
| Configuration unavailable | Chosen option visibly unavailable with short reason | Choose another or retry later | Disabled state plus reason; do not silently change selection |
| Start failure | Inline error below relevant action, Retry | Same setup retained | Explicit prototype failure label in review context; no board created |
| Guest | Familiar sign-in location and unsaved-results message | Guest play unrestricted | No fake actual account state or ranking write |
| Simulated member | Fixture-only account marker in review controls | Representative records and history | Never “saved to your account” without simulated qualifier |
| Missing record | Quiet empty state with play action | Start setup | No zero shown as an achieved best score |
| Active exit / start practice | Existing-style safe confirmation | Stay/Close/Escape preserves active board/timer; explicit discard ends active game before destination/practice | Focus on safe action, no hidden reset, no practice writes |
| Connection interrupted | Inline connection/retry status, board retained | Retry scripted same action | No claim about server resume guarantees; no duplicate charge |

## Board and cell states

| State | Visual treatment | Actions / transition | Accessible content |
|---|---|---|---|
| Empty | Quiet surface, clear availability; permitted count only | Activate → search | Coordinate + both requirements + empty |
| Hover | Restrained border emphasis, no shift | Same action as normal | No essential hover-only content |
| Focused | Visible offset outline independent of selection | Enter/Space activates | Native button semantics |
| Selected empty | Border and explicit selected context; corresponding headers emphasized | Search or deselect/close | Selected coordinate/full requirements |
| Completed | Artwork, dark name overlay, top numbered pitch strip | Activate → actions/preview | Name + pitch + coordinate + requirements |
| Selected completed | Same artwork plus selected outline/context | View, replace, remove, change pitch | Never announce preview as a charged correction |
| Critical (Easy only) | Small text/icon marker, subtle rim | Inspect cell/condition | Requires attention, no answer hint |
| Counts disabled | Assistance omitted, coherent cell | Standard selection | No blank placeholder label |
| Initial count (Hard) | Compact “Initial options” | Not updated after placements | Count is distinct names and initial snapshot |
| Dynamic count (Easy/Normal) | Compact “Options now” | Updates after fixture placement | Avoid noisy live announcement per cell |
| Processing | Stable cell with brief busy indicator | Conflicting submit/action disabled | aria-busy, one submission allowed |
| Incorrect transient | Short local cue; prior cell state preserved | Return to selected/search | Error detail in feedback, never permanent invalid fill |
| Replacement pending | Original remains until valid result | Success atomic replacement; failure original intact | Name both submitted and preserved original |
| Removal | Clear after one correction, no fake second cost | Name available again | Announce removed name and remaining reserve |
| Terminal board | Existing placements readable, no mutation controls | Preview only | Finished board, outcome and cells completed |
| Artwork missing | Consistent fallback surface + card name/pitch | Full-card retry/fallback if available | Text identifies card; no broken-image icon |

## Conditions and selected context

| State | Treatment / action | Requirement |
|---|---|---|
| Short/simple | Readable full label in row/column header | No icon-only identification |
| Long/compound | Wrap where space permits; inspectable compact label when necessary | Full description reachable by keyboard/touch and repeated in selected-cell context |
| Selected intersection | Subtle emphasis on two headers and full selected summary | Never whole-row competing glow |
| Compact mobile header | Position code + inspect action | Code alone is not the condition; full meaning immediately inspectable |
| Negative/numeric | Explicit language such as “Not Ranger” / “Defense 3” | No ambiguous mathematical notation during normal gameplay |

## Search and submission states

| State | Visible content / actions | Transition / charging | Focus and announcement |
|---|---|---|---|
| Initial empty | Selected coordinate/full requirements; input hint | No query until >=3 characters | Input initially focused |
| 1–2 characters | Minimum-character hint | No result suggestions | Do not announce every keystroke |
| Searching | Stable result area, Searching cards | Scripted delay; no eligibility filtering | aria-busy; query maintained |
| Multiple names | Thumbnail + canonical name + available pitch actions | Pitch submits one variant immediately | Logical result/action order, >=44px targets |
| Single name | Same row structure | No auto-submit | No surprising focus relocation |
| No results | No matching card names, edit query | Query stays; no suggestions of valid answers | Quiet status |
| Search error | Inline error/Retry, query retained | Retry same search free | Alert/status appropriately announced |
| Multiple pitches | 1/2/3 actions only if actually available | One click/tap submission | Visible numbers plus pitch names |
| Single pitch | Single labeled available action | Still explicit action, no automatic submit | Same target size |
| No pitch | “No pitch” neutral action | Actual no-pitch variant | Not mislabeled Pitch 0 |
| Used name | Excluded from general results | Removal/replacement makes name available again | No disabled catalog of already-used cards |
| Same-cell pitch correction | Current card identity + actual alternate pitch actions | Valid = one correction; invalid = one error | Current unchanged variant not a chargeable no-op |
| Submitting | Busy status; preserve row geometry | Ignore repeated submission | Disabled conflicting actions only |
| Correct empty placement | Search closes; selected cell populated | 0 deduction | Return focus to invoking cell, polite placement status |
| Incorrect | Detailed condition facts + deduction/reserve | One error; board unchanged; search remains | Do not steal focus to large modal |
| Both requirements fail | Two separate fact rows | Still one error | Each failure understandable without color |
| Recoverable submit failure | Technical retry, unchanged original board/reserve | Retry cannot charge twice | Distinguish technical failure from wrong answer |
| Close/Escape/cancel | Dismiss context | 0 deduction | Return focus to originating cell |

## Feedback, score and game status

| State/event | Display | Transition / accounting | Accessibility |
|---|---|---|---|
| Healthy reserve | Remaining / max + both costs | Correct first placements preserve score | Tabular numerals; scores fit large magnitudes |
| Error deduction | Actual loss + remaining reserve; nominal penalty shown separately if clamped | One error per attempt, even both failures; remaining>=0 | Wording plus semantic color/icon |
| Correction deduction | Actual loss + remaining reserve; nominal correction shown separately if clamped | One correction per valid replace/remove/pitch change | Distinguish from wrong-answer event |
| Low reserve | Text “Low score reserve” and restrained emphasis | No rule/time change | Not color-only or blinking |
| Zero reserve | 0 / max; Defeat | Immediate terminal state, no further charges | Outcome heading focus, clear reason |
| Valid placement | Placed identity/status, no score gain | Fill/replace per context | Brief nonblocking confirmation |
| Deadlock created | “Card placed” + separate unsolvable arrangement explanation | Valid card retained, no extra penalty | Initial polite announcement; not defeat/error |
| Deadlock persists | Compact visible board strip | Continued play/corrections allowed | Always available, not transient toast only |
| Easy localization | Extra attention marker without named answer | Does not auto-correct | Text label and restrained marker |
| Solvability restored | Recovery message; persistent warning clears | Only actual correction cost | Announce once; no fabricated score refund |
| Timer | Elapsed m:ss / h:mm:ss | Keeps recording through help/search | No countdown, timer-tick live announcements or urgency |
| Full board positive reserve | Victory | Terminal review | No mutation controls |
| Full board zero penalties | Perfect Grid / 100% retained | Victory specialization | Existing achievement/result semantics |
| Abandoned | Abandoned result where represented | No leaderboard eligibility | Do not count as defeat without approved contract |

## Results, breakdown, leaderboard and profile

| State | Content / action | Transition / constraint | Accessibility/responsive |
|---|---|---|---|
| Victory | Final/max score, retained %, configuration, filled cells, errors/corrections/time | Familiar replay/new-game/ranking/hub actions | Outcome focus once; actions stack in logical order |
| Defeat | Reserve zero, cells completed, causes, final board | Replay or reconfigure | Failure clear without red-only meaning |
| Personal best | Concise coherent fixture record banner | Simulated member only; only if fixture actually exceeds previous segment record | Same score/time/configuration as result and ranking, no real persistence claim |
| Guest results | Unsaved notice | Sign-in route is reference, no fake save | Notice does not block review/replay |
| Final board | Filled/empty cells preserved | Preview only | Full selected names/conditions inspectable |
| Breakdown collapsed | Optional summary disclosure | Open free | Native summary; no full replay |
| Breakdown expanded | Starting, error loss, correction loss, final + ordered events | Totals reconcile with final reserve | Stacked narrow rows, no wide mobile table |
| Incorrect event | Card/pitch, cell, failed conditions, elapsed, deduction/reserve | One error | “Incorrect submission” explicit |
| Removal event | Removed card, cell, elapsed, deduction/reserve | One correction | Removed card identified |
| Replacement event | Previous → new identity/pitch, coordinate/time/cost | One correction | Not shown as two charges |
| Incorrect replacement event | Submitted vs preserved original; failures | One error only | Original retention explicit |
| Pitch correction event | Same name, previous/new pitch/variant, cell/time/nominal+actual cost | One correction; invalid change preserves original | Non-color-only pitch wording |
| No penalty events | Retained-full-score message | Perfect result omits empty history | No redundant empty panel |
| Leaderboard loading | Familiar stable table/skeleton | Filter choices retained | Status, not fake ranks |
| Leaderboard populated | Segment, own best/position, Rank/Player/Score/Time | Score descending then time ascending | Headers/row labels; exact ties share rank |
| Leaderboard empty | No records in segment, play action | Other segment selectable | No fabricated player data presented as live |
| Member unranked | No position yet, records if available | No misleading zero rank | Plain-language status |
| Leaderboard error | Inline Retry; filters remain | Retry same segment | Recoverable, no silent reset |
| Profile populated | Existing-style metrics/segmented bests/recent games | Fixture history entry → representative result | No unrelated dashboard/charts |
| Profile guest | Sign-in/guest limitation | View public fixture only if explicitly labeled | No actual private account access |
| History empty | No games yet, Start grid | Setup | Avoid zeros interpreted as records |

## Help, motion and design-review controls

| State | Treatment | Constraint |
|---|---|---|
| Landing help | Concise steps and verified real-card example | Shared content with active help |
| Active help dialog | Native dialog, safe close, focus return | Does not pause elapsed time or charge points |
| Tutorial/practice | Scripted mini board, explicit practice notice | Opening help preserves active play; practice start respects safe discard; no stats/history/ranking mutation |
| FAQ closed/open | Native details/summary | Keyboard/touch, focus remains on summary |
| Reduced motion | Instant state or simple nonmoving cue | Remove incidental animation; device preference, no fake motion/audio switch |
| Silent/settings | Honest silent/device-preference explanation, no nonfunctional sound toggle | No new audio system implied; all feedback readable |
| Review scenario selector | Visually separate Design review only controls | Not a production gameplay feature |
| Simulated technical failure | Explicit fixture/review label | Never confused with actual app failure |
| Scenario switch with progress | Deterministic reset with clear review-only scope | Does not imply production restart/checkpoint mechanics |

## Evidence checklist for final freeze

These are evidence requirements, not prechecked claims. Refer to validation.md and final independent review for results:

- All twelve configuration combinations selectable; three board sizes independently assessed at 1280px and 390px, 5×5 additionally at 320px/tablet/virtual-keyboard height.
- Search threshold/name-only grouping, available pitches, used-name exclusion, invalid replacement preservation and single deductions exercised.
- Scenarios A–L exercised and captured, including both-fail error, continued play during deadlock, recovery and terminal no-mutation behavior.
- Keyboard/focus/dialog/close/notification behavior tested; contrast measured on final surfaces; reduced-motion and missing-art fallback inspected.
- Final screenshot references identify actual prototype commit and viewport; fixture behavior and known limitations labeled.
- Independent reviewer compares actual placement/typography/controls/help/ranking/results to existing games, not only feature presence.
- Final asset family and provenance verified; unapproved draft assets visibly distinguished; clean edges checked on light/dark surfaces.
- No production game engines, endpoints, schema, persistence writes or unrelated minigame changes; access instructions and frontend checks pass.
