# Design decisions, approvals and engineering boundaries

Status: consolidated working defaults for final owner approval. This log does not declare the design frozen.

## Approval evidence

The owner supplied the Forest Crest bitmap and asked for the same logo without its background. After the Gate 1 identity/palette/context presentation, the owner explicitly approved “the design so far”. The owner then authorized autonomous completion through later stages without routine intermediate approval, and the completion brief explicitly retained final freeze. No approval of an unreviewed derivative or a production implementation is inferred.

## Fixed product contract

- Three of a Kind; **Every card has its place.** Single-player only.
- 3×3, 4×4 and 5×5 independently combined with Easy, Normal, Hard and Expert.
- Each cell satisfies its row and column. Any eligible unused name/variant may be valid; no single target answer in production.
- One canonical name per board regardless of pitch/printing/art. Used names disappear from general search; same-cell pitch correction is a dedicated context.
- Name-only autocomplete after at least three characters; actual pitch actions submit immediately with no second confirmation.
- Correct initial placement leaves reserve unchanged. Invalid submission charges one error even if both conditions fail. Successful replacement/removal/pitch change charges one correction. Invalid replacement preserves the old placement and charges only one error.
- A locally valid placement may deadlock the whole board; global notification at all difficulties, no extra deadlock penalty, continued play and correction allowed, no named answers or automatic correction.
- Full board and positive reserve wins; zero reserve loses. Time only breaks leaderboard ties. No time limit or score/time coupling.
- Completed art/name/pitch cells, accessible feedback and final read-only review; no alternative-solution exploration, full replay, multiplayer, daily or challenges.

## Material design decisions

| ID | Selected approach | Reason / considered alternative | Status and impact |
|---|---|---|---|
| D01 | Preserve owner Forest Crest identity and three-arrow mark | No replacement identity; clean/scale derivatives only | Direction approved; asset limitations remain manifest-controlled |
| D02 | Forest/emerald surfaces, silver/ivory content and natural craftsmanship | Avoid predominantly gold treatment; differentiate from Fragments by material/mark | Initial direction approved; local theme only |
| D03 | Existing fonts, Button/Input/Panel and recent game chrome hierarchy | Reuse before creating new shared abstractions | Candidate detail; no shared-component redesign |
| D04 | Faithful hub and Codex profile context with a new experience entry | Generic green restyling of existing tiles was rejected | Candidate comparison in platform-comparison.md |
| D05 | Board below HUD, no permanent search/sidebar panel | Gameplay-first clarity, especially 25 cells | Candidate detail |
| D06 | Short textual mobile condition labels plus full selected/inspectable descriptions | Reduce gaps/ornament before default horizontal scrolling; do not merely shrink 3×3 | Candidate responsive contract |
| D07 | Native modal composition and full unmodified card preview | Existing Runes dialog is stronger focus reference than generic drawer | Candidate; same dialog swaps contexts, no nested modals |
| D08 | Group names and expose labeled actual pitch actions | Separate confirmation would violate immediate pitch requirement | Fixed mechanic; new game-specific result composition |
| D09 | Inline structured wrong-answer facts, separate persistent deadlock strip | Avoid repeated blocking error modal and avoid treating a valid deadlock as incorrect | Candidate presentation of fixed rules |
| D10 | Clear cost on correction actions; confirm discarding an active grid | Avoid redundant dialogs for every correction, protect actual game exit | Candidate detail; free open/cancel |
| D11 | Existing-style result metrics/actions, final board and optional penalty disclosure | No new result architecture or full replay | Candidate detail |
| D12 | Segmented leaderboard and archive, coherent representative records | Sizes/difficulties cannot share an unqualified personal best | Candidate detail; server data remains engineering-owned |
| D13 | Silent prototype with device reduced-motion preference | Shared audio methods are unimplemented; fake sound toggle is misleading | No exclusive audio system; no playable sound assets required |
| D14 | Dev-only isolated route, explicit review controls and fixtures | Demonstrate UX without production engines or writes | Authorized scope; fixtures must never become production engine |

## Working defaults resolved by the completion brief

| Contract | Final candidate interpretation | Engineering implication |
|---|---|---|
| Depletion | Remaining score never negative; terminal event records nominal penalty and actual reserve loss separately. Example: nominal 200 with 100 remaining deducts 100 and ends at zero | Historical totals sum actual deductions, not nominal values |
| Tutorial | Opening help is free and preserves the active board/timer. Starting separate practice requires the same safe discard protection as leaving play; cancelling preserves the game | Practice never silently resets an active board or writes records |
| Pitch correction | History names previous/new card and pitch/variant. Valid direct change charges one correction; invalid change preserves original and charges one error | Event payload needs previous and submitted/current variant identity |
| Abandonment | Distinct outcome, never victory or leaderboard submission. Display separately from defeat | Candidate archive uses completed=win+loss, win rate=win/(win+loss), with abandoned separate; no universal existing-game convention is inferred. Production persisted aggregate contract must state this meaning explicitly |
| Exact ties | Equal score and elapsed time share a rank; display order among tied rows is not a third performance criterion | Ranking query/DTO must preserve shared rank |
| Settings/sound | Show only established working preferences; silent operation and device motion preference are honest when no shared audio implementation exists | Remove nonfunctional switches; future sound respects the platform |
| Technical recovery | Retain query/configuration/board and show clear recoverable retry with no gameplay charge; distinguish actual failures from design simulations | Persistence, response reconciliation and idempotency remain engineering implementation |

## Configurable values

Sample reserve/penalties (3,000/200/100), score tiers, difficulty thresholds, assistance matrix, candidate counts and supported condition categories are calibratable without visual redesign. Error remains greater than correction. Difficulty changes assistance cleanly without blank layout slots. Exact eligibility/solvability must come from production engines, not the 28-name demonstration deck.

## Engineering responsibilities and constraints

Condition evaluation, global solver, generation/service/pools, catalog lifecycle, historical snapshot persistence, schema/migrations/API, authentication/authorization, security, scoring calibration, concurrency/idempotency, recovery, actual statistics/leaderboard persistence and operations are engineering-owned. Design does not prescribe algorithms, storage topology or worker infrastructure. The implementation must preserve the frozen UX and use the smallest documented change if a genuine technical/accessibility conflict emerges.

Unresolved technical contracts are not permission to introduce a new player-facing mechanic. Asset/tool/test limitations are listed in their evidence manifests. Final owner acceptance must record any accepted limitations; silence or authorization to continue does not do so.
