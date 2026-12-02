# Future Sight — calibration decision

Decision: **retain the current v1 parameters and score coefficients**. The owner's acceptance
thresholds are met with ample margin; the measurements provide no reason to raise the step cap
or reduce penalties. The PO requested this conclusion for stage 6 on 2026-12-02. No engine,
scoring, contract or card-data version changes are made in closeout.

## Evidence

The production-engine benchmark was repeated on the accumulated implementation based on
`bd7574c90a456298b4c4d27844881d0b7741a8b8` (stages 0–5). Its output was byte-identical to
[engine-benchmark.json](./engine-benchmark.json); the JSON fixture was not rewritten.
Command, from apps/api:

```sh
npx tsx scripts/future-sight-benchmark.ts --out /tmp/future-sight-closeout-engine-benchmark.json
```

| Answers | Guessed by step 30 | Steps median / p90 / max | Required | Margin |
|---|---|---|---|---|
| Truthful | 4,560 / 4,560 = **100%** | 13 / 15 / 21 | ≥80% | +20 percentage points |
| 5% errors | 4,325 / 4,560 = **94.8%** | 15 / 26 / 30 | ≥70% | +24.8 percentage points |
| 10% errors | 3,507 / 4,560 = **76.9%** | 21 / 30 / 30 | Report, no acceptance floor | — |

Truthful base points P: median 13, p90 16, maximum 22; no truthful replay reaches the cap.
This is the corrected printed-type-line benchmark, not the superseded stage 1 heuristic.
Each rate simulates one run per catalog identity, using deterministic per-card seeds and
independently flipped scorable firm answers. It includes heroes, tokens and all pitch variants.

## Retained configuration

Contract 1; engine `1`; scoring `1`; card package `3.6.239`. Keep 30 steps, guess weight 0.6,
three candidates, firm mismatch factor 0.1, half-strength probable mismatch (√0.1), effect
fallback balance 0.2 and negligible-weight ratio 1e-6. Rejected guesses alone eliminate cards.

Keep P = Q + 2F from the truthful replay (or 30 when capped); deductions 3 per wrong firm
answer, 1 per I don't know, 0.5 per correct Probably, and 1.5 per incorrect Probably. Exempt
questions deduct zero. Clamp to zero and floor once at the end. Ranking and display use that
same integer; the precise half-point breakdown remains visible. The current rule makes a
probable answer preferable below 75% confidence. [contract.md](./contract.md) is the canonical
wire/scoring specification; [engine.md](./engine.md) records the algorithm.

## Limits and assumptions

These simulations establish algorithmic coverage and noise tolerance, not human recall,
completion rate or subjective difficulty. The assumed audience knows some FAB card facts.
The 194 indistinguishable answer groups (472 identities, largest group six) are resolved by
successive guesses; they are not evidence of incorrect catalog answers. The final card search
continues to cover runs reaching the limit, including contradictory transcripts.

Human playtest feedback may justify a future adjustment. Any proposal must include data and
PO approval; comparability-affecting parameter changes require a new engine/scoring version.
There is no authorization here to silently retune constants or combine versioned rankings.
