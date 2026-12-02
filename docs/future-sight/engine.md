# Future Sight — stage 2 engine and scoring

Engine version `1` (`FUTURE_SIGHT_ENGINE_VERSION`), scoring version `1`, card data 3.6.239.
Code: `apps/api/src/server/future-sight/engine.ts` (engine) and `engine-score.ts` (scoring).
It lives next to the catalog in the API because both depend on `@flesh-and-blood/cards`.
Results: [engine-benchmark.json](./engine-benchmark.json). Catalog and questions: [catalog.md](./catalog.md).

## Engine

All functions are pure: state in, new state out. The same catalog, configuration and answers
always produce the same sequence. `createFutureSightEngine()` precomputes a truth matrix of
272 questions by 4,560 identities. Each entry is Yes, No, or "printings disagree".

| Parameter | Value | Meaning |
|---|---|---|
| `maxSteps` | 30 | Questions plus guesses |
| `guessThreshold` | 0.6 | Guess when the leader holds ≥ 60% of the total weight |
| `guessCandidates` | 3 | …or when ≤ 3 candidates remain |
| `mismatchFactor` | 0.1 | Weight multiplier for a firm mismatch |
| `effectFallbackBalance` | 0.2 | Curated effects are asked only if no category question splits off 20% |
| `negligibleRatio` | 1e-6 | Cards below this fraction of the leader are skipped when scoring questions (speed only) |

- **Weights.** Every card starts at 1. A firm answer multiplies each non-matching card by 0.1.
  A probable answer applies half of that effect: × √0.1, so two probable mismatches equal one firm
  mismatch. "I don't know" changes nothing. A card whose printings disagree on the fact is never
  penalized by it. No answer sets a weight to zero; only a rejected guess does.
- **Candidates.** Cards less than one firm mismatch behind the leader (weight > leader × 0.1).
- **Next action.** At 30 steps the next action is `choose_card`. Otherwise the engine guesses the
  leader at ≥ 60% weight or ≤ 3 candidates. If neither applies, it asks the unasked question
  whose Yes/No weights are closest to even halves, with categories before curated effects. It
  skips questions that cannot tell the candidates apart. If none can, it guesses the leader, which
  is how cards with identical answers are separated.
- **Ties.** The lowest catalog index wins (cards sorted by `cardId`), then the lowest registry
  index (questions in registry order).
- **Transcripts.** `stateFromHistory()` and `nextForHistory()` rebuild state from a persisted
  contract transcript. Stage 3 can store only the history and recompute the next prompt.
- Changing any parameter or rule requires a new engine version; calibration belongs to stage 6.

## Scoring

`scoreRun(engine, cardId, history)` returns the contract `FutureSightScoreBreakdown`, the
reviewed answers and the failed guesses.

- **P.** `trueReplay()` plays the revealed card with truthful answers (disagreeing printings →
  "I don't know"). P = Q + 2F, or exactly 30 if the replay reaches 30 steps without guessing.
  It depends only on the card and the engine version, never on the player's transcript.
- **Deductions** use `FUTURE_SIGHT_SCORE_COEFFICIENTS`:

  | Answer vs. truth | Assessment | Penalty |
  |---|---|---|
  | Firm, matches | correct | 0 |
  | Firm, contradicts | incorrect (E) | 3 |
  | Probably, matches | correct (A) | 0.5 |
  | Probably, contradicts | incorrect (B) | 1.5 |
  | I don't know | dont_know (N) | 1 |
  | Any answer, printings disagree | not_scored `conflicting_printings` | 0 |
  | Any answer, unknown curated effect | not_scored `uncurated_effect` | 0 |

- `exactScore = max(0, P − 3E − N − 0.5A − 1.5B)`, and `score = floor(exactScore)`, applied once.
  The coefficients are multiples of 0.5, so the half points are exact.

Tests cover each row of the table, the contract fixture (P 10 − 4.5 = 5.5 → 5), P above 30
when not capped, the floor and the zero minimum, and that truthful, random, all-"I don't know"
and lying players get the same P for the same card.

## Benchmark (production engine)

`npx tsx scripts/future-sight-benchmark.ts --out ../../docs/future-sight/engine-benchmark.json`
(from `apps/api`, about 45 s). It plays one run per identity. Errors flip each answerable firm
answer independently, using a PRNG seeded per card.

| Answers | Guessed ≤ 30 steps | Steps median / p90 / max | Threshold |
|---|---|---|---|
| Truthful | **100.0%** (4,560) | 13 / 15 / 21 | ≥ 80% |
| 5% wrong | **94.8%** (4,325) | 15 / 26 / 30 | ≥ 70% |
| 10% wrong | 76.9% (3,507) | 21 / 30 / 30 | reported only |

Truthful P: median 13, p90 16, max 22. No identity's replay reaches the 30-step limit.
Before the type-line fix (unprinted `Non-Attack` subtype removed, field/print disagreements
unscored; see catalog.md), the 5% and 10% rows were 95.2% and 77.4%, identical to the stage 1
heuristic, which makes the same choices on firm answers.

## Calibration assumptions (PO-approved 2026-12-02)

These are approved as calibration assumptions, adjustable in stage 6 with evidence (with a new
engine or scoring version). They are not closed decisions.

1. "Probably" applies half of a firm answer's effect: × √0.1 versus × 0.1.
2. Candidates for the "≤ 3" rule are cards whose weight is above 0.1 × the leader's.
3. The engine guesses when no remaining question can tell the candidates apart.
4. Cards below 1e-6 of the leader are skipped when scoring questions (speed only), never eliminated.
5. A card chosen at the step limit that contradicts the answers is scored normally with its
   correction table.

## Note for stage 3 (API)

On the full catalog, choosing the first question costs about 5–10 ms (272 questions × 4,560 cards)
and a full truthful replay costs about 100 ms. That is acceptable per request, but avoid
recomputing it in hot paths. `playRun`/`trueReplay` accept an optional action cache keyed by
answer history; the benchmark uses it.
