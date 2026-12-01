# Three of a Kind calibration

This document records the calibrated parameters (master prompt §40), their values and the evidence behind them. The evidence is the 1,200 seeded boards from the [feasibility benchmark](benchmarks/README.md): 100 per configuration, real catalog, scripted replays. Raw data is in `benchmarks/raw/`.

**Outcome:** scoring version 1 is kept unchanged. The data supports the current values, and no change would fix an observed problem. Human playtesting has not taken place. The items under [Open questions](#open-questions) can change these values. A change to any value that affects scores must increase `SCORING_VERSION`.

## Parameters

| Parameter | Value | Source |
|-----------|-------|--------|
| Starting reserve | 3,000, 3,025 or 3,050 by structural scarcity | `api-scoring.ts` |
| Error penalty | 200 | `api-scoring.ts` |
| Correction penalty | 100 | `api-scoring.ts` |
| Scoring version | 1 | `api-scoring.ts` |
| Rarity bands | ≤ 8 initial candidates = rare, ≤ 25 = uncommon, otherwise common | `grid-generator.ts` |
| Minimum candidates per cell | Easy 4, other difficulties 3 | `grid-generator.ts` |
| LINE rules per board | Easy 0, Normal 1, Hard 2, Expert 3 | `GRID_LINE_COUNTS` |
| Families on Normal | Introductory only: exact, minimum and maximum sum, exact count | registry `introductory` flag |
| Expert family rule | At least 2 different families | `grid-generator.ts` |
| Difficulty rating | `tier × 25 + min(24, shared names, scarcity, collective and compound terms)` | `difficultyRating` |
| Assistance | Initial counts except Expert; updated counts on Easy and Normal; critical cells and deadlock localization on Easy | `api-store.ts` |

## Evidence

### Structural rarity and maximum-score tiers

The reserve tier is set by the board's mean scarcity: 0 for common cells, 1 for uncommon and 2 for rare. A mean of at least 0.5 gives 3,025 and a mean of at least 1 gives 3,050.

| Config | Rare cells | Uncommon cells | Tier 3,000 / 3,025 / 3,050 | Median minimum candidates by tier |
|--------|------------|----------------|----------------------------|-----------------------------------|
| 3×3 Easy | 12% | 16% | 65 / 29 / 6 | 12 / 5 / 5 |
| 3×3 Normal | 20% | 17% | 46 / 34 / 20 | 12 / 4 / 4 |
| 3×3 Hard | 20% | 19% | 40 / 45 / 15 | 8 / 4 / 4 |
| 3×3 Expert | 17% | 16% | 53 / 35 / 12 | 10 / 4 / 3 |
| 4×4 Easy | 12% | 21% | 53 / 42 / 5 | 9 / 5 / 4 |
| 4×4 Normal | 17% | 17% | 45 / 47 / 8 | 8 / 4 / 3 |
| 4×4 Hard | 18% | 19% | 43 / 44 / 13 | 8 / 4 / 4 |
| 4×4 Expert | 15% | 20% | 45 / 47 / 8 | 7 / 4 / 3 |
| 5×5 Easy | 11% | 19% | 70 / 27 / 3 | 8 / 4 / 4 |
| 5×5 Normal | 9% | 18% | 76 / 23 / 1 | 7 / 4 / 6 |
| 5×5 Hard | 13% | 21% | 58 / 39 / 3 | 6 / 4 / 3 |
| 5×5 Expert | 13% | 19% | 60 / 37 / 3 | 7 / 4 / 3 |

Findings:

- The tiers separate boards by scarcity as intended. Higher-tier boards have far fewer candidates in their tightest cell, which is the knowledge burden a player feels.
- The tiers do not track strategic difficulty. The deadlock rate after a harmful move (below) is about the same in every tier. This is intended: difficulty already separates collective strategy, and the tier only offsets a harder draw within a segment.
- 3,050 is rare on 5×5 (1–3% of boards) and more common on 3×3 (5–20%). Each leaderboard segment is one size and difficulty, so differences across sizes do not affect ranking. Mean scarcity keeps the thresholds on one scale.

**Fairness:** players in a segment get different boards from the pool. Without tiers, a perfect run on a scarce board would rank only by time against a perfect run on an open board, and the scarce board is usually slower. The tier spread (50 points) is smaller than one correction (100), so a perfect grid always outranks any grid with a penalty. The tier only orders perfect or equally penalized runs. Decision: **keep the tiers.**

### Error and correction penalties

- Error 200 is greater than correction 100, as the approved contract requires. An incorrect submission is a factual mistake. A correction fixes a card that was valid when placed but turned out to be a poor strategic choice, which is the core decision collective rules create.
- The reserve allows 15 errors (or 30 corrections) before it reaches 0. A 5×5 board has 25 cells, so defeat needs a sustained failure rate, not one bad guess. On a 3×3 board, 15 errors over 9 cells is lenient, but leaderboards are segmented, so leniency does not distort ranking.
- The replays show how often a correction is needed. A valid card other than the witness causes a global deadlock 8–29% of the time on boards with LINE rules (table below). A player who often picks suboptimal valid cards on Expert should expect several corrections. At 100 points each, that costs a few percent of the reserve, which is noticeable on the leaderboard without ending the game.

Decision: **keep 200 / 100.**

### Difficulty boundaries, collective density and strategic interdependence

Harmful moves are random valid placements of a card other than the witness. Recovery moves restore the witness card in one cell after a deadlock.

| Config | LINE rules | Deadlock after harmful move | Recovery resolves in one move | Median difficulty rating |
|--------|-----------|-----------------------------|-------------------------------|--------------------------|
| 3×3 Easy / Normal / Hard / Expert | 0 / 1 / 2 / 3 | 0% / 17% / 25% / 29% | — / 39% / 47% / 55% | 5 / 33 / 62 / 91 |
| 4×4 Easy / Normal / Hard / Expert | 0 / 1 / 2 / 3 | 0% / 13% / 16% / 25% | — / 30% / 34% / 38% | 5 / 33 / 62.5 / 91 |
| 5×5 Easy / Normal / Hard / Expert | 0 / 1 / 2 / 3 | 0% / 8% / 14% / 19% | — / 23% / 24% / 31% | 5 / 32 / 62 / 91 |

Findings:

- Within every size, deadlock risk rises steadily from Easy to Expert. Each higher difficulty adds decisions with real consequences, not just more rules to check.
- Larger boards have a lower risk per move but more moves, so the risk per game is similar.
- A deadlock is often not fixed by one witness substitution, especially on 4×4 and 5×5. Recovery usually means rethinking a line, which deadlock localization (Easy) and updated counts (Easy, Normal) are meant to support.
- Difficulty ratings fall in separate bands of 25 per difficulty, and the observed values never cross a band.
- Normal uses only sums and exact counts. Distribution and all-different start at Hard, and Expert always combines at least two families. Of the 300 Expert boards, every one met that rule. The family mix is in `benchmarks/summary.json` (`lineFamilies`).

### Mental arithmetic and catalog trivia

- Sums cover at most 5 cards with small integer values (cost, pitch, power, defense). Special values such as `X` and missing values never count toward a sum. Line feedback shows running totals, so players do not have to keep sums in their head.
- Rare cells (8 or fewer candidates) make up 9–20% of cells, and every cell keeps at least 3 candidates (4 on Easy). This limits how often a board turns into a recall test of obscure cards. Human playtesting has to confirm this; see below.

### Solver performance and generation

All 12 configurations generate reliably (1,200 / 1,200, p95 ≤ 528 ms against a 4,000 ms budget). Feasibility checks meet the latency targets with zero `UNKNOWN` results. Computational difficulty and player difficulty are separate. The slowest solves are early 3×3 states with large domains, which are among the easiest positions for a player. The difficulty rating and assistance do not use solver time.

## Open questions

These can only be answered by human playtesting, which has not taken place:

1. Completion and defeat rates for each configuration. They decide whether 3,000 / 200 / 100 is too lenient on 3×3.
2. Whether 3,025 and 3,050 boards feel harder to players. The tier rewards scarcity only on that assumption.
3. Whether rare cells feel like fair knowledge checks or like catalog trivia.
4. Whether 3 LINE rules on 5×5 Expert cause too much cognitive load.

Agent-driven playtests (master prompt §42) check that these situations are reachable and communicated clearly. They do not replace the human evidence above.
