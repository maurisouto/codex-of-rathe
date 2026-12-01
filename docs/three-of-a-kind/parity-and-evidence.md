# Three of a Kind — repository audit and evidence register

Audit baseline: `origin/main` at `1e716a427a01731ebd6067b8a58164183cc9634a` (2026-11-26). The implementation worktree starts at this commit. The design branch is local-only; do not infer that it has been published remotely.

## Frozen design authority

- Approved candidate: `fd0a4d8a662e4c0fb281bc867730e8628d64e0bb`.
- Freeze commit: `c37718956fbfff83a873d20586974c0ddd14579c`.
- Release manifest SHA-256: `bb09ea54ecee34b18bab936033f8e6f96221c49bb74e28bfd2daf7efdb96a60c`.
- Freeze record SHA-256: `1f10c6db034e103323b3683aa196148bcdd0b1b4d6f12e3c865f9b6ae3c98942`.
- Independent artifact verification: all 259 pinned artifacts matched; 257 are unchanged candidate artifacts, two approval annotations are documented, and two auxiliary validation logs were recovered byte-for-byte.
- AF-1 raster extraction/detail-fidelity limitation is explicitly accepted in the freeze. Preserve the selected asset family and disclose the limitation; do not claim an editable master or pixel-exact extraction.
- The approved candidate and freeze exist in the local design branch and portable bundle, but no corresponding remote design ref was advertised. The implementation branch imports the approved artifact tree without the old design branch's stale gameplay code.
- No Collective Constraint Design Addendum or experimental feasibility spike was found in the tracked trees or targeted local artifact search. The preliminary measurements in the Master Prompt remain experimental references, not reproduced evidence.

## Current platform feature-parity matrix

| Platform surface | Current evidence on `origin/main` | Three of a Kind contract | Reuse / acceptance evidence |
|---|---|---|---|
| Hub and brand context | `apps/web/src/app/(public)/page.tsx`; `apps/web/src/lib/experience-brand.ts`; each tile opens a new tab | One first-class tile with frozen Ranger identity; Codex shell/header remains familiar | Add a Three entry and game brand route; verify hub CTA, direct route, back navigation, title/metadata. No unrelated tile redesign. |
| Headers and navigation | `apps/web/src/components/layout/public-header.tsx`; shared account/profile/navigation | Preserve brand-left and account/navigation placement from freeze | New game route participates in existing header routing; verify desktop/mobile nav and auth state. |
| Setup/configuration | Guess filters/modes; Fragments setup panel; Chronicle mode/start; Tome begin; Runes setup | Independent 3×3/4×4/5×5 × Easy/Normal/Hard/Expert selector (12 combinations) | Native controls and labels. All 12 configurations have catalog-validated generation or a truthful unavailable state; no dead modes. |
| Authentication and guests | `apps/api/src/server/auth/resolve-actor.ts`; supports verified Supabase bearer or signed `x-guest-id`, invalid bearer fails closed | Guest play under repository conventions; authenticated records/statistics; no practice mode | Validate guest, registered, invalid token, ownership changes and cross-actor access. |
| Card catalog and identity | `apps/api/src/server/services/card-catalog-service.ts`; `apps/api/src/lib/game/guess-normalize.ts` | Use actual eligible variants; canonical name is globally unique regardless of pitch/printing | Reuse the filter and normalized name key; per-cell variant attributes must come from one exact variant. Used names disappear from other-cell search; same-cell pitch change remains possible. |
| Individual rules/search | Guess name search in catalog service; Runes has art-only search but different game semantics | Registry-based cell predicates, name-only search from ≥3 chars, immediate actual-pitch submit | No answer hints/attribute filters. Search displays only name, art and existing pitch CTAs. Verify missing values, special values, zero and multi-values. |
| Board lifecycle/recovery | Runes `runes-store.ts` supplies owner-bound revision snapshots; Chronicle/Tome show lighter active lifecycle; fragments persists completion | Server-authoritative immutable game snapshot; no time limit; full-but-invalid board stays active; idempotent correction/recovery | New domain services and state; bind action idempotency key to payload and expected revision. Atomically persist move, penalty/event, state and terminal result. |
| Constraints/feasibility | No existing CSP, matching, worker pool or collective engine found in API/shared | CELL, LINE and BOARD constraints; SAT/UNSAT/UNKNOWN; no false deadlocks; matching baseline when no lines | New registries and solver, sound partial pruning, exact full-board check, bounded isolation. Exhaustive small-board oracle and 1,200-board seeded study required. |
| Persistent grids | `apps/api/prisma/schema.prisma`; no existing reusable grid pool | PostgreSQL pool, ten active targets per each of 12 configurations, restart-safe and concurrent-safe | New migrations/indexes and pool service; startup reconciles each config independently with bounded generation and no long transaction across solving. |
| Immutable history/scoring | Runes result schema; `terminal-game-stats-service.ts` offers transactional idempotency pattern | Snapshot exact board/catalog/rules/scoring at start; score reserve and nominal/actual events immutable | New game/result/event records; old games remain interpretable after catalog/rules changes; direct victory predicate includes every active LINE constraint and positive reserve. |
| Personal records and leaderboards | Guess `/leaderboard`; Fragments puzzle leaderboard/profile; Chronicle/Tome/Runes per-game records | Per size+difficulty board ranking: final score descending, time ascending; exact ties share rank | Own routes/models and profile/history integration, no cross-game ranking. Verify member rank, ties, empty/loading/error, guests; there is no practice ranking path. |
| Help, results, archive | Chronicle illustrated guide/FAQ; Tome step guide/FAQ; Fragments archive/Hall of records; Runes guide/FAQ | Preserve frozen help, result, score-history and archive structure; disclose collective rules and deadlock recovery | New help/FAQ content grounded in real catalog metadata. Results show complete board and event details without exposing solutions. |
| Responsive/accessibility | Existing minigames use semantic controls, labels, modal focus, reduced-motion CSS; frozen prototype has 320/390/768/1280 evidence | Addendum governs collective UI; 5×5 mobile and collective status must remain readable | Keyboard/touch, 44px header/cell targets, full condition inspection, non-color statuses, 200% reflow, reduced motion and viewport measurements. |
| Operations/deploy | `docs/deploy.md`; Vercel web, Render Hono/Prisma/PostgreSQL; catalog loads at API startup | No new solver service or scheduled generator service | Use current startup/migration pipeline; benchmark worker isolation and bounded concurrency; deploy requirements belong in final PR. |

## Verified catalog facts and constraints

Using the current adapter and pinned `@flesh-and-blood/cards@3.6.239`, the eligible catalog contained 12,394 printings, 4,342 variant rows, 2,679 canonical names and 94 sets. The package reports 4,560 card records, 2,894 names and 15,402 printing records before the production adapter filters.

- `Card.power` is the attack field. The raw `attack` field is absent in the package's card records.
- Numeric zero is real: 1,478 eligible variants have cost 0, 8 have power 0, and 160 have defense 0. Missing values must not become zero.
- Special nonnumeric values exist: 20 costs, 8 powers and 10 defenses are `X`/asterisk forms. Preserve their raw labels for player feedback, exclude them from numeric line domains unless a condition explicitly defines semantics.
- Set/rarity/artist can vary by printing for the same card variant; defer them as card conditions until a declared printing policy exists.
- Pitch/category identity is variant-scoped. No duplicate canonical-name+pitch group was observed in the current catalog sample; retain validation for catalog evolution.
- `Action` is a card type; `Attack` is a subtype. `Non-Attack` is an internal marker; `NotClassed` is a sentinel, not a player-facing talent.

These are catalog measurements, not solver/generator validation results.

## Design Addendum approval

The separate [Collective Constraint Design Addendum](../design/three-of-a-kind/collective-constraint-addendum.md) was approved by the owner on 2026-11-26 after independent review. The review checked the actual 3×3, 4×4 and 5×5 fixtures against the pinned catalog and solver; each showed zero completion before correction and SAT after correction. It also checked 45 Chromium layout combinations, the 320px/200% internal grid-scroll fallback, and keyboard operation of the inspector. The [preview evidence](../design/three-of-a-kind/collective-preview/evidence.md) records the fixture proof and limitations. Physical-device, screen-reader and cross-browser checks remain production validation requirements.

## Owner decision superseding the frozen practice flow

On 2026-11-27 the owner explicitly removed a separate practice mode. Three of a Kind has no practice CTA, practice run, tutorial fixture, or practice persistence path; How to Play is the instruction surface. This decision supersedes practice references in the earlier frozen candidate without changing the frozen artifact hashes. The implementation rejects practice flags at the API boundary and never consumes a board for practice.

## Seeded generation benchmark (initial evidence)

Executed against the production catalog adapter, package `@flesh-and-blood/cards@3.6.239`, catalog hash `54bd9b9b8ce5b968dc8298bba026e303bd5c4aff961cd3f762f7a884b250afe8`, Node 24.22.1. The direct deterministic generator generated 100 boards for each of the 12 size/difficulty combinations (1,200 total) with zero failures using 2,000ms and 32 attempts per board. Per-board generation latency in milliseconds:

| Size | Difficulty | p50 | p95 | Max |
|---:|---|---:|---:|---:|
| 3×3 | Easy | 27.1 | 41.3 | 43.2 |
| 3×3 | Normal | 25.9 | 41.0 | 51.7 |
| 3×3 | Hard | 27.0 | 49.7 | 118.7 |
| 3×3 | Expert | 29.9 | 45.2 | 122.4 |
| 4×4 | Easy | 32.0 | 49.4 | 53.8 |
| 4×4 | Normal | 32.7 | 58.7 | 65.8 |
| 4×4 | Hard | 33.4 | 55.9 | 66.1 |
| 4×4 | Expert | 34.9 | 62.9 | 79.4 |
| 5×5 | Easy | 37.9 | 66.4 | 76.2 |
| 5×5 | Normal | 41.0 | 76.3 | 98.9 |
| 5×5 | Hard | 39.2 | 73.2 | 93.3 |
| 5×5 | Expert | 41.6 | 69.7 | 98.3 |

The command called `generateGrid` directly in one local process; these values are not production API or worker-pool latency guarantees. All 1,200 outputs reported `generated`; this sample did not yet run successive moves, correction/recovery sequences, exhaustive oracle comparisons, adversarial UNSAT cases, or concurrent deployment load. Those acceptance checks remain separate gates.

## Agent-driven application playtest

Ran the production Next build, API process and local PostgreSQL together in Chromium at 390×900. A 3×3 Easy guest grid was completed through the actual board/search/pitch controls using the private stored generation witness in the test harness (the witness is not returned to the client). Observed 9/9 cells, Perfect Grid, 3,025/3,025, 0 incorrect answers, 0 corrections, guest result message with no leaderboard entry, and no browser page errors. This validates a successful end-to-end flow; it is agent-driven QA, not human playtesting. Screenshots: [390px victory](playtest/agent-driven-victory-390.png).

Also opened a 5×5 Expert guest grid at 320×800 and opened How to Play. Measured a 45.19×69.53px first cell, a 285px board viewport and scroll width, and 305px document width for a 320px viewport; the board did not require page-level horizontal scrolling. The Help dialog opened and the page had no practice CTA. Screenshot: [320px 5×5 Expert](playtest/agent-driven-5x5-320.png). This is Chromium viewport evidence only, not physical-device, keyboard-only, or screen-reader testing.

## Independent review, follow-up fixes and remaining validation

The first independent review exercised the production build in Chromium and found terminal focus/feedback, preview persistence, FAQ routing, replay recovery, abandonment, deadlock localization, a PostgreSQL start race, and the no-practice decision working. The subsequent full diff audit identified follow-up defects in retry recovery, result rank, duplicate setup help, hub hover, catalog revalidation quality and immutable difficulty-rating snapshots. A further independent catalog test found that one missing witness printing could reject an otherwise valid board even when an equivalent printing remained. Revalidation now rebinds a witness to a same-name variant with identical active line projections; inconclusive quality checks return `quality-unverified` and remain retryable instead of permanently deactivating the board. Regression tests cover both nonredundant board acceptance and redundant Expert rejection. Independent follow-up review of the latest correction is pending.

Final checks on the latest local diff: `npm test` passes all 68 files and 423 tests; `npm run build:api` and `npm run build` from `apps/web` pass; scoped ESLint for `board.tsx`, `play.tsx`, `api.ts`, and the hub page reports zero errors (three raw-image warnings). The focused grid-generator suite passes 23/23, including the missing-printing witness rebind. Runes' correct-answer test compares against the actual target selected by the deterministic picker. Tome caches category labels per catalog-pool reference to avoid rebuilding the catalog index for every question; its two real-catalog tests use a 20-second timeout consistent with the API integration-test budget.

The earlier 1,200-board study covered generation only. The full feasibility validation is recorded below. Physical-device and assistive-technology validation, live Supabase, and production-scale load also remain unverified. The no-op command path does not persist an idempotency row; a stale retry after another mutation receives 409 and requires a refresh without replaying the action.

## Feasibility validation (§18)

On 2026-11-30, `apps/api/scripts/three-of-a-kind-benchmark.ts` generated 1,200 seeded boards (100 per configuration) and replayed successive moves on each. The moves included harmful placements, pitch changes, removals, recoveries and late adversarial placements. The run covered 29,524 production-budget feasibility checks, each verified by an independent checker. Results: 25,304 SAT, 4,220 UNSAT, 0 UNKNOWN, **0 false deadlocks** and 0 unsound SAT. An exhaustive naive search confirmed 1,473 of the UNSAT results. Latency was p95 24.6 ms and p99 56.5 ms overall, and every configuration met p95 < 100 ms and p99 < 500 ms. The worst configuration p99 was 115.9 ms (3×3 Normal). Through the production worker pool, up to 16 concurrent checks returned real results within the timeout, with main-thread event loop delay under 60 ms. Above that load, requests degrade to `UNKNOWN` (`queue-full`) and the board shows as indeterminate, never as a deadlock. Method, per-configuration tables, raw JSONL and limits: [benchmarks/README.md](benchmarks/README.md). Production-scale load on the deployed host is not measured.

## Calibration (§40)

The same 1,200 boards were used to calibrate scoring, difficulty boundaries and collective density. Scoring version 1 (3,000 / 3,025 / 3,050 reserve, error 200, correction 100) is kept with documented rationale, and no parameter changed. Completion rates and perceived difficulty of scarce boards need human playtesting, which has not taken place. Details: [calibration.md](calibration.md).

## Agent-driven playtest of all configurations (§42) and refinement (§43)

On 2026-11-30 an agent played all 12 configurations through the real UI against the production web build, the API and PostgreSQL. 5×5 ran under Pixel 7 emulation. Easy and Normal were played as a guest, and Hard and Expert with a signed-in account (local Supabase Auth mock with real ES256 JWT verification). Every scenario reached its expected outcome. The runs covered incorrect answers, pitch changes, harmful but valid placements, proven deadlocks, full but invalid boards, recovery, victory, defeat, abandonment, the archive and the leaderboard. There were 0 console errors and no horizontal overflow. Stored `total_proven_deadlocks` matched the per-result sum. One refinement came out of it: the board now checks feasibility 250 ms after a move instead of 1,800 ms, so the deadlock notice appears with the stored result instead of about 1.8 s later. This is agent-driven, not human, playtesting. Report, screenshots and per-move logs: [playtest/agent-driven-2026-11-30/README.md](playtest/agent-driven-2026-11-30/README.md). Harness: [playtest/harness/](playtest/harness/).

## Accessibility checks (§39)

Automated checks against the real application found 0 axe violations (WCAG 2.2 A/AA) in 15 page states, including 320 px and Pixel 7 layouts, dialogs, dark scheme and reduced motion. A pixel-level measurement of the 133 text nodes axe could not decide found no contrast failures (lowest near-worst ratio 6.0:1). Keyboard-only play, dialog focus handling, 320 px reflow and reduced motion all passed. Two fixes came out of it: focus now moves to the board after a grid starts, instead of falling to the document body, and plain text links are underlined. Screen readers, physical devices and forced colors remain unverified. Details: [accessibility/README.md](accessibility/README.md).

## Independent review of the full branch (§44)

On 2026-12-01 a separate agent, with no part in the implementation, reviewed the full diff against `main` by reading the code. Verdict: ready for a draft PR, no blockers. It confirmed run ownership checks, idempotency and revision guards, that the witness never reaches the client, solver soundness (no false deadlocks), the safety of the `proven_deadlocks` migration, and that the docs do not claim human playtesting.

Resolved:

- Overflow grid generation is capped at 250 grids per configuration. Before, repeated abandon-and-start loops could grow the pool and keep a worker busy without limit.
- The partial unique index `three_of_a_kind_runs_one_active_per_owner` cannot be declared in `schema.prisma`. A schema note and `migrations.test.ts` now guard it against a generated `DROP INDEX`. A `prisma migrate diff` drift check could not run in the review environment because the schema engine download was blocked.
- Schema comments for guest results and personal bests now match the code.
- The client clears the "completion check unavailable" notice after a successful check. An action response no longer replaces a completion proof that already arrived for the same revision.

Accepted by the owner on 2026-12-01:

- Because abandoning is free and the reserve tier shows at start, a player can restart until a 3,050 board comes up. Guest play can also scout grids from the shared pool. This is accepted for now. If it becomes a problem, options are to rank perfect runs by time across tiers or to add a cost or cooldown to abandoning.

Open for the owner:

- A budget `UNKNOWN` retries once even when the cause was the node cap rather than time. The benchmark recorded 0 `UNKNOWN` results, so this is left as is.
- Edits outside the feature folders: the Tome label cache and Tome and Runes test timeouts. None affect leaderboards or stats.

## Spec conformance audit

On 2026-12-01 a separate agent compared the implementation with the [specification](../design/three-of-a-kind/specification.md), the [collective rule addendum](../design/three-of-a-kind/collective-constraint-addendum.md) and the state matrix by reading the code. It found nothing that changes a score, a penalty, an end condition or the ranking order. Resolved from its findings:

- Pitch buttons stay in place, disabled, while a submission is checked, instead of being replaced by a status line.
- An incorrect answer shows a titled block: points deducted, the submitted card, whether the row and the column are satisfied with the card's actual values, and points remaining. An incorrect replacement says that the original card stays.
- Line headers use the addendum's short progress ("4 now", "3/5 fit", "2/3 diff"). The inspector and the header's accessible name use full sentences without symbols, such as "Current pitch 4, target 6." A placed card without a usable value shows "3 known", or no number when nothing is known.
- The deadlock, full-board and completion-check notices are also sent through the polite status region, because a region inserted with its text is often not read.
- Correction actions read "Replace card · −100 if valid" and "Remove card · −100". The current card is marked as the change-pitch option. Removal and correction announcements name the card, the deduction and the points remaining.
- Score breakdown: an incorrect replacement says which card was kept, and a removal lists the removed card once.
- After a win that is not a personal best, the result shows "Your best result ranks #N" instead of a position for this run.
- Times of an hour or more show as h:mm:ss.
- Expert no longer shows a "Candidate counts: off" line.
- Compact collective text is 12px at 540px and below, up from 11px.
- Revalidation rejects a Normal grid whose line rule is not an introductory family, as generation already did.
- How to play adds failed-condition explanations, correction costs, deadlock recovery and assistance. The FAQ adds starting reserves and new catalog cards, explains same-cell pitch changes and uses the addendum's text for rules per difficulty.

Owner decisions on 2026-12-01:

- The leaderboard keeps ranking by milliseconds and shows whole seconds.
- Pitch stays shown as a color name.
- There is one scoring version for now, so the leaderboard does not separate versions.
- The profile keeps a link to the Three of a Kind archive for now. A separate PR will give every minigame, including this one, an entry in the profile's Experiences section.
- Unfinished grids are not restored (as of 2026-12-02 MVP). The page no longer asks the server for an open grid. Starting a new grid ends any open one as abandoned, so it never enters rankings. A result link still loads its grid by id. `GET /runs` was removed.

Verified after these changes: 440 unit tests, API and web type checks, a production build, agent-driven runs of 3×3 Easy (with a pitch change), 3×3 Normal (with a deadlock and recovery), a depletion defeat, an abandonment and the records pages, and axe with 0 violations in 12 page states, including 320px and Pixel 7. This is agent-driven, not human, testing.

## Test effectiveness check

On 2026-12-01, 20 deliberate faults were injected one at a time into the server rules (scoring, penalties, end conditions, assistance by difficulty, grid pool and leaderboard order) to check that the tests catch them. The existing tests caught 14. New tests now catch 5 more: assistance by difficulty and localization scoring in `api-routes.test.ts`, the grid pool and its overflow cap in `api-pool.test.ts`, and ranking, personal bests and the one-active-run index against PostgreSQL in `src/integration/three-of-a-kind.integration.test.ts`. The remaining fault, removing the score floor at 0, cannot change any result because the deduction is already capped, so no test can detect it.

## Delivery and verification ledger

This file records repository facts and target evidence. Add actual commands, catalog hashes, seed ranges, benchmark raw results, tests, gameplay sessions, reviews, refinements, and any deviation only when performed. Never copy the supplied spike numbers into implementation results without reproducing them.
