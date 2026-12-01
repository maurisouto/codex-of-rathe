# Agent-driven playtest, 2026-11-30

This playtest covers master prompt §42. An agent played the real application through a browser, with the production web build, the API process and PostgreSQL running together. **This is agent-driven playtesting, not human playtesting.** No human has played these boards. The judgments that need a person (clarity, frustration, cognitive load, fairness as perceived) are listed under [Needs human playtesting](#needs-human-playtesting).

## Setup

| Component | How it ran |
|-----------|------------|
| Web | `next build --webpack` and `next start` from `apps/web` |
| API | `tsx src/index.ts` from `apps/api`, pool target 2 per configuration |
| Database | PostgreSQL 17 (embedded binaries) with every repository migration applied in order, including `20261130120000_three_of_a_kind_proven_deadlocks` |
| Browser | Chromium 138 with Playwright, desktop at 1280×900 and Pixel 7 emulation for 5×5 |
| Signed-in player | A local mock of Supabase Auth: JWKS for the API and `/auth/v1/user` for the browser. The session cookie is signed with a local key, so the API verifies a real ES256 JWT. |
| Harness | [`../harness/`](../harness). It is environment-specific: the paths point at the session VM. |

Differences from production:

- Google Fonts could not be reached, so every font family was replaced with a local Lato file at build time (`fonts-mock.cjs`, through Next's `NEXT_FONT_GOOGLE_MOCKED_RESPONSES`). That setting needs the webpack builder.
- Card art comes from TCGplayer, which the environment could not reach, so every image shows the "Artwork unavailable" fallback.
- Screenshots are full-page. The dialog backdrop covers only the first viewport in those captures. This is a capture artifact, not a layout bug.

## How each board was played

Every move went through the real UI: select a cell, type the card name into the search dialog, select the pitch button. The harness reads the stored witness from the database only to choose which cards to enter. The client never receives it. Each scenario did the following:

1. Placed a correct card.
2. Submitted an incorrect answer: a real card that fails the cell's row or column condition.
3. On boards with LINE rules, made a harmful but valid placement (a card that meets both cell conditions but has a different line value from the witness).
4. Tried a pitch change on a placed card (only when another pitch printing of the same name was eligible).
5. Filled the board, keeping the harmful card, to reach a full but invalid board.
6. Recovered by replacing off-witness cards, which produced a victory.

Separate scenarios played to defeat (repeated incorrect answers) and abandonment, and opened the signed-in archive and leaderboard.

## Results

Full per-move logs: [`results.json`](results.json).

| Config | Player | LINE rules | Outcome | Score | Errors / corrections | Proven deadlocks | Situations reached |
|--------|--------|-----------|---------|-------|----------------------|------------------|--------------------|
| 3×3 Easy | Guest | — | Won | 2,750 / 3,050 | 1 / 1 | 0 | Incorrect answer, pitch change, victory |
| 3×3 Easy | Guest | — | **Lost** | 0 / 3,050 | 16 / 0 | 0 | Defeat after the reserve ran out |
| 3×3 Normal | Guest | exact-sum | Won | 2,725 / 3,025 | 1 / 1 | 1 | Deadlock, full but invalid board, recovery |
| 3×3 Hard | Signed in | minimum-sum, exact-count | Won | 2,800 / 3,000 | 1 / 0 | 0 | The harmful card belonged to another valid solution. New personal best, rank #1. |
| 3×3 Expert | Signed in | exact-count, all-different, maximum-sum | Won | 2,725 / 3,025 | 1 / 1 | 1 | Deadlock surfaced when the board filled, then recovery |
| 4×4 Easy | Guest | — | Won | 2,800 / 3,000 | 1 / 0 | 0 | Victory |
| 4×4 Normal | Guest | exact-count | Won | 2,825 / 3,025 | 1 / 0 | 0 | The harmful card fit another valid solution |
| 4×4 Normal | Signed in | exact-count | **Abandoned** | 2,850 / 3,050 | 1 / 0 | 0 | Abandon dialog and abandoned result |
| 4×4 Hard | Signed in | required-distribution, exact-count | Won | 2,700 / 3,000 | 1 / 1 | 1 | Distribution deadlock, full but invalid board, recovery (first run) |
| 4×4 Expert | Signed in | exact-count, exact-sum, required-distribution | Won | 2,725 / 3,025 | 1 / 1 | 1 | Full but invalid board, recovery |
| 5×5 Easy | Guest, mobile | — | Won | 2,800 / 3,000 | 1 / 0 | 0 | Mobile 5×5 victory |
| 5×5 Normal | Guest, mobile | exact-sum | Won | 2,500 / 3,000 | 1 / 3 | 1 | Pitch change, full but invalid board, two-step recovery |
| 5×5 Hard | Signed in, mobile | minimum-sum, exact-sum | Won | 2,700 / 3,000 | 1 / 1 | 1 | Full but invalid board, recovery |
| 5×5 Expert | Signed in, mobile | exact-sum, minimum-sum, exact-count | Won | 2,700 / 3,000 | 1 / 1 | 1 | Full but invalid board, recovery |

Every scenario ended in the expected outcome. Across all runs:

- Browser console errors: 0 (failed external image loads excluded).
- Horizontal page overflow: none, including 5×5 on Pixel 7.
- Every result heading matched its outcome: Grid completed, Score depleted or Grid abandoned.
- Signed-in records were consistent. The archive showed "Proven deadlocks 6", and the stored `three_of_a_kind_stats.total_proven_deadlocks` (6) matched the sum of `proven_deadlocks` over that player's 12 stored results. The extra abandoned results came from runs the harness ended through the UI after earlier harness errors. Guest results did not create records, and the leaderboard showed the signed-in win at rank 1.
- Time from pitch click to a stored, solver-checked state: median 1.1–3.2 s per configuration. This includes typing the name, the search debounce and the network round trip.

## Refinement from this playtest

**Deadlock notice delay.** The solver proves a deadlock within tens of milliseconds (see the [benchmark](../../benchmarks/README.md)). The board polled for the result every 1,800 ms, so the global deadlock notice appeared about 1.8 s after the server already knew. `play.tsx` now checks 250 ms after a move, then every 1,800 ms while the check is still pending. It no longer re-renders when nothing has changed. Measured on the same harness (time from move to stored result → time to visible notice):

| Build | 3×3 Normal | 4×4 Hard |
|-------|------------|----------|
| Before | 0.89 s → 2.72 s | 5.86 s → 7.71 s |
| After | 2.09 s → 2.11 s | — (the second run dealt a board where the harmful card had an alternative solution) |

After the change, the notice appears in the same render cycle as the stored result.

## Observations for review

- Incorrect-answer feedback stays inside the search dialog. It names the failed condition with the card's actual value ("Requires Defense at least 3. This card has 2") and states the deduction and remaining score (see `3x3-hard-user-incorrect.jpg`).
- The full-but-invalid banner is clear: "All cells are filled. A collective rule still needs attention…" (`4x4-hard-user-full-invalid.jpg`, `5x5-normal-guest-mobile-full-invalid.jpg`).
- Search hides names already on the board, so the duplicate-name error can only come from a client that bypasses the UI. The server still rejects it.
- Many harmful placements did not cause a deadlock, because the board had another valid completion. On Expert boards the deadlock often showed up only near the end, once more cells were fixed. This matches the benchmark rates.
- Compact line progress uses notation like "0 = 13 ○" (running total, target, state glyph). It is part of the frozen design. It may read as a false equation to some players, so the human playtest should check it.

## Needs human playtesting

None of the following can be judged by an agent:

- Clarity of conditions and collective rules for real players, and the cognitive load of 3 LINE rules on 5×5 Expert.
- Frustration and fairness as felt: score penalties, reserve tiers, and how often deadlocks occur.
- Search usability with real typing on physical phones and virtual keyboards.
- Completion and defeat rates for each configuration, which [calibration.md](../../calibration.md) depends on.
- Consistency with the other Codex minigames as a player experiences it.
