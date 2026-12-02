# Future Sight — API and scoring contract v1

Import production shapes/constants from `@gac/shared` or `@gac/shared/future-sight`.
Import mock data separately from `@gac/shared/future-sight/fixtures`; it is not an engine.
All JSON fields use camelCase, times are UTC ISO-8601 strings, IDs are opaque strings, and
nullable data uses explicit null. `pitch` is 1, 2, 3 or null; cardId resolves a logical
name+pitch identity, not a printing. The catalog uses the package cardIdentifier (for example snatch-red) as its stable ID.

## Versions and calibration

| Field / constant | Initial value | Meaning |
|---|---|---|
| contractVersion | 1 | Wire schema |
| engineVersion | `1` | Deterministic question/guess selection and replay |
| scoringVersion | `1` | One score scheme, including rounding |
| cardDataVersion | `3.6.239` | Exact locked `@flesh-and-blood/cards` version at this baseline |
| maxSteps | 30 | Questions plus guesses, not just questions |
| Initial guess weight / candidate count | 0.6 / 3 | Benchmark-calibrated parameters |

Every run/result and ranking/stats response carries versions. Persist enough versioned catalog
features/configuration to reproduce an old run even after an upgrade. Engine-affecting threshold
changes require an engine version change; coefficient/rounding changes require a scoring version
change; package updates require a new cardDataVersion. Results must never replay against the
latest package merely because it is installed. Card count is not a version. Historic version
fields are strings/numbers, not literals restricted to today's constants.

`FUTURE_SIGHT_SCORE_COEFFICIENTS` contains signed formula coefficients: question +1,
failedGuess +2, firmError -3, dontKnow -1, probablyCorrect -0.5, probablyIncorrect -1.5,
minimum 0. `totalPenalty` and per-row `penalty` are positive deduction magnitudes.
`exactScore` is the non-negative formula value; `score` is its integer floor. Both remain
server-owned. Keep halves exact (for example integer half-point units internally); do not
round rows or tie-break using a different score from the displayed one.

P is 30 only when the truthful replay hits the step limit without identifying the card.
Otherwise P is Q+2F; it is not generally min(30,Q+2F). A guess consumes one replay step even
though a failed guess adds two base points. True-answer replay depends on the card and versions,
not on lies, unknowns or the player's actual number of failed guesses.

## Run state and progression

`FutureSightRun` is discriminated by status:

- `active`: `next.kind` is question, guess or choose_card. Question exposes its ID, category
  and wording, not truth or hidden candidate weights. A guess exposes the candidate card.
- `complete`: contains a server-produced result and no next action.
- `abandoned`: no next action or score. Starting another run abandons the owner's open run.

`history` includes completed question/guess steps, numbered contiguously from 1. `stepCount`
is their count. Issuing a pending prompt does not increment it; answering or accepting/rejecting
that prompt does. On the final step, an accepted guess still completes normally; otherwise the
server switches to choose_card without issuing step 31. Final selection is allowed only there
and does not add a step. Rejecting a guess excludes the entire logical identity. Active history
contains the player's own answers, not premature corrections. A fresh page never automatically
fetches/restores an active run; state reads exist for the current session's mutation recovery.

Versioned question IDs resolve the exact server predicate. Categories cover class, talent,
type, pitch, cost, attack, defense, rarity, keyword and curated_effect only. Predicate registries,
numeric special-value handling, deterministic tie-breaking and weight update functions are
implemented in the catalog/engine registry documented in catalog.md and engine.md, subject to version discipline.

## HTTP mapping

These frozen shapes are implemented by future-sight/routes.ts. Prefix: `/api/future-sight`.
Identity uses the existing verified bearer or signed x-guest-id transport; never accept an owner
ID from the body. All mutations validate ownership/state and reject unknown body fields.

| Method / path | Input | Output |
|---|---|---|
| POST `/runs` | FutureSightStartRequest | FutureSightRun; starts anew and abandons prior active run |
| GET `/runs/:runId` | Owner identity | FutureSightRun for current-session recovery |
| POST `/runs/:runId/answers` | FutureSightAnswerRequest | FutureSightRun |
| POST `/runs/:runId/guesses` | FutureSightGuessRequest | FutureSightRun |
| POST `/runs/:runId/card` | FutureSightChooseCardRequest | Complete FutureSightRun |
| GET `/results/:runId` | Owner identity | FutureSightResult |
| GET `/cards/search?q=…&cursor=…` | Text, optional opaque cursor | FutureSightSearchResponse |
| GET `/leaderboard` | Version tuple, paging | FutureSightLeaderboardResponse |
| GET `/stats` | Signed-in owner, version tuple | FutureSightStatsResponse |
| GET `/stats/:userId` | Public user, version tuple | FutureSightStatsResponse for profile card |

Start has a requestId. Other mutations have requestId and expectedRevision plus only their
specific answer, accepted flag or final cardId. Run, user and mutation request IDs are UUIDs; card/question IDs are versioned strings. Revisions are non-negative
integers. Exact retries return the same transition and current wire schema; reusing a requestId
with a different payload is a conflict. Check idempotency before stale-revision rejection.
Start retries must not abandon/create another run. No mutation accepts score, steps, versions,
feature values, question text or a preselected target card. Only final card selection accepts
cardId; this is the explicit exception required by the step-limit flow, not a client score claim.
Server-issued guesses are accepted/rejected without resending their identity.

Use 201 for a new run, 200 for reads/successful actions/exact retries, 400 for invalid input,
401 for invalid identity, 404 for absent/inaccessible resources, 409 for state/revision/idempotency
conflicts, and 503 for unavailable version/catalog/engine. Error body: FutureSightApiError.
Invalid bearer must not fall back to guest. Runtime parsers reject unknown fields, invalid
actions, ownership/state mismatches and stale revisions; TypeScript types alone are not validation.
Guests have owner-bound results but no authenticated stats. See api-persistence.md for defaults.

## Results and aggregate semantics

`FutureSightResult` has card, completion (guessed or selected_at_limit), actual stepCount,
versions, completion time, score breakdown, answer review, separate failed guesses and recorded.
Question reviews are correct/incorrect/dont_know with the boolean true answer, or not_scored
with null truth and zero penalty for conflicting_printings/uncurated_effect. The engine never
asks uncurated effects; the latter exemption is a safe correction boundary for historical data.
Even I don't know on a printing-conflicted question has zero penalty. No penalty counts include
not_scored questions. Completing with an inconsistent final card still yields its truthful
correction table and deductions; do not crash or manufacture a win/loss.

`recorded` means stored in authenticated game statistics; it is false for guests. A user may
rank even with zero points; no victory gate exists. Rankings keep one best completed result per
user within the complete version tuple. Sort score descending, totalPenalty ascending,
completedAt ascending. A final stable user ID ordering and competition ranks for exact ties
are adjustable implementation assumptions. `personalBest` is null for guests/no records.

Summary assumptions for dependent mocks (PO may revise with evidence): gamesPlayed counts
completed recorded runs, not abandoned runs; bestScore is null before the first completion;
correctAnswerRate is a 0..1 fraction of assessable answered questions (firm or probable correct
in the numerator, I don't know included in denominator, not_scored excluded); no denominator
means null. distinctCards counts distinct completed name+pitch identities regardless of score,
not printings. Aggregates use the same version tuple as rankings. UI renders the fraction as a
percentage. These assumptions do not create rankings by distinct card or cross-game aggregates.

A card image URL is nullable for the existing missing-art fallback; normally resolve at least
one reliable card image using TCGplayer then Fabmaster. The required alternate-artwork notice
belongs beside every guess, independent of whether artwork loads. Search includes heroes and
tokens and supports all eligible identities, including cards inconsistent with prior answers.
Search returns 25 cards per page (empty query returns none, maximum query length 256). The UI
starts at two characters. Leaderboard limit defaults to 50 (1–100), offset defaults to zero.
Runs use durable storage with no additional API expiry; this does not create a restore UI.
Request revisions/offsets are bounded to signed 32-bit non-negative integers. Further defaults
and version-selection behavior are documented in api-persistence.md.

## Fixtures and validation limits

`futureSightFixtures` covers question, guess, step-limit selection, completion and abandonment;
one answer payload; search including pitch variants, hero and token; empty stats and rankings.
Synthetic question/card IDs are visibly fixture-prefixed. Artwork is null to exercise fallback.
The sample result demonstrates a firm error, a probable-correct deduction, an unknown, an
exempt conflicting-printing question, a failed guess and 5.5 → 5 final rounding. The replay
counts are mock values, not measured engine performance or catalog assertions. Consumers may
clone fixtures for tests; never persist them or import them as a production catalog.

Contract tests check JSON roundtrips, contiguous transcript/step counts, fixture deductions and
version/lockfile alignment. Catalog/engine tests, real PostgreSQL integration and the production
build/browser harness provide implementation evidence beyond mocks. See closeout.md for the
master-brief integration checklist and exact verification results. No production deployment is
authorized by those results.
