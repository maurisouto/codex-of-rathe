# Three of a Kind feasibility benchmark

This is the technical feasibility validation required by master prompt §18. It measures the production generator, solver and worker pool against the real card catalog. An independent checker verifies every result.

- Script: `apps/api/scripts/three-of-a-kind-benchmark.ts`
- Aggregated results: [`summary.json`](./summary.json), [`concurrency.json`](./concurrency.json)
- Raw results: [`raw/`](./raw), one gzipped JSONL file per configuration and one line per board, with every feasibility check
- Run date: 2026-11-30, on the `feat/three-of-a-kind` branch

## Environment

| Item | Value |
|------|-------|
| Machine | Linux VM, 4 vCPU (Intel Core i7-1068NG7 @ 2.30 GHz host), 3.9 GB RAM |
| Runtime | Node v22.23.5, `tsx` |
| Catalog | `@flesh-and-blood/cards@3.6.239`, 12,394 playable printings across 94 sets, hash `54bd9b9b…250afe8` |
| Budgets | Production values: feasibility 1,000 ms with one retry on budget `UNKNOWN`, generation 4,000 ms, solver node budget 50,000 |

The board runs used four configurations in parallel on four cores, so the latency figures are conservative. They include CPU contention that a single API process would not have.

## Method

### Boards

For each of the 12 configurations (3×3, 4×4 and 5×5; Easy, Normal, Hard and Expert), the script generates 100 boards from fixed seeds (`bench-v1-{size}-{difficulty}-{index}`) with `generateGrid`. That makes 1,200 boards in total. It then replays a seeded game on each board and checks feasibility after every state change, the way `api-store.ts` does: placed cells use the placed printing and empty cells use their full domain.

The replay mixes these moves:

| Phase | Move |
|-------|------|
| `initial` | Empty board |
| `strategic` | Place the witness card |
| `harmful` | Place a random valid card other than the witness, which often causes a deadlock |
| `pitch-change` | Swap a placed card for another pitch printing of the same name |
| `removal` | Clear an off-witness card after a deadlock |
| `recovery` | Replace an off-witness card with the witness card |
| `late-adversarial` | Three harmful placements near the end of each board |

A board ends at victory (a full board that the independent checker accepts) or after `3 × cells` moves.

### Independent verification

The checker in the script re-implements CELL conditions, unique canonical names and every LINE family from their player-facing definitions. It does not call the production evaluators. Each check gets one verdict:

| Verdict | Meaning |
|---------|---------|
| `sound-sat` | The solver returned SAT. The checker accepts its assignment, and the assignment keeps every placed card. |
| `unsound-sat` | The solver returned SAT, but the assignment fails the checker or moves a placed card. |
| `false-deadlock` | The solver returned UNSAT, but a known solution (the witness or an earlier SAT assignment) is consistent with the board, or the naive search found one. |
| `confirmed-unsat` | The solver returned UNSAT, and an exhaustive naive search with no propagation or matching also found no completion. Limits: at most 3 empty cells, 250,000 nodes and 3 searches per board. |
| `unverified-unsat` | The solver returned UNSAT, no known solution is consistent with the board, and the naive search was out of scope. |
| `witness-unknown` | The solver returned UNKNOWN while the witness was still consistent with the board. |

The matching baseline repeats the same solve without LINE rules (name matching only) and isolates the cost of collective constraints.

### Concurrency

`concurrency` builds 32 mid-game states from Hard and Expert 4×4 and 5×5 boards. It sends them through the production `SolverWorkerPool` (2 workers, 16 queued jobs per queue, 1,000 ms timeout) with 1, 4, 16, 32 and 64 concurrent requests. It records latency, result statuses, main-thread event loop delay (`monitorEventLoopDelay`, 10 ms resolution) and RSS.

### Reproducing

From `apps/api`, after `npm install`:

```bash
for size in 3 4 5; do for d in EASY NORMAL HARD EXPERT; do
  npx tsx scripts/three-of-a-kind-benchmark.ts boards --size $size --difficulty $d --start 0 --count 100 --out out/$size-$d.jsonl
done; done
npx tsx scripts/three-of-a-kind-benchmark.ts concurrency --out out/concurrency.json
npx tsx scripts/three-of-a-kind-benchmark.ts summarize --in out --out out/summary.json
```

Use `--start` and `--count` to resume a run. The seeds make the boards and moves deterministic for a given catalog and code revision. Timings depend on the machine.

## Results

### Totals

| Measure | Result | Target |
|---------|--------|--------|
| Boards generated | 1,200 / 1,200 (no generation failures) | Every configuration generates |
| Feasibility checks | 29,524 | — |
| SAT / UNSAT / UNKNOWN | 25,304 / 4,220 / 0 | Low `UNKNOWN` rate |
| False deadlocks | **0** | 0 |
| Unsound SAT | **0** | 0 |
| UNSAT confirmed by naive search | 1,473 | — |
| UNSAT checked against known solutions only | 2,747 | — |
| Feasibility latency p50 / p95 / p99 / max | 5.3 / **24.6** / **56.5** / 410 ms | p95 < 100 ms, p99 < 500 ms |
| With LINE rules only, p95 / p99 | 22.0 / 51.8 ms | — |
| Matching baseline p95 / p99 | 15.3 / 33.7 ms | — |
| Budget retries | 0 | — |
| Boards reaching victory | 1,200 | — |

### Per configuration

Latency is per feasibility check, in ms. Generation time is per generated board.

| Config | Generation p95 / max | Checks | SAT | UNSAT (confirmed / known solutions only) | Feasibility p95 / p99 / max | Baseline p95 | Peak RSS |
|--------|---------------------|--------|-----|------------------------------------------|-----------------------------|--------------|----------|
| 3×3 Easy | 141 / 302 | 1,327 | 1,327 | 0 | 19.5 / 38.4 / 102 | — | 369 MB |
| 3×3 Normal | 445 / 694 | 1,457 | 1,260 | 197 (151 / 46) | 45.9 / 115.9 / 410 | 35.2 | 366 MB |
| 3×3 Hard | 504 / 754 | 1,600 | 1,263 | 337 (256 / 81) | 47.7 / 111.2 / 323 | 30.3 | 367 MB |
| 3×3 Expert | 528 / 854 | 1,620 | 1,256 | 364 (199 / 165) | 26.2 / 72.1 / 183 | 17.6 | 374 MB |
| 4×4 Easy | 478 / 708 | 2,030 | 2,030 | 0 | 55.7 / 89.7 / 154 | — | 371 MB |
| 4×4 Normal | 200 / 1,014 | 2,384 | 2,036 | 348 (115 / 233) | 19.2 / 52.4 / 299 | 14.8 | 399 MB |
| 4×4 Hard | 209 / 336 | 2,460 | 2,044 | 416 (134 / 282) | 19.3 / 39.2 / 258 | 13.2 | 397 MB |
| 4×4 Expert | 198 / 275 | 2,710 | 2,059 | 651 (194 / 457) | 19.7 / 34.6 / 121 | 11.5 | 382 MB |
| 5×5 Easy | 230 / 270 | 2,978 | 2,978 | 0 | 20.4 / 35.9 / 143 | — | 401 MB |
| 5×5 Normal | 213 / 287 | 3,375 | 2,994 | 381 (106 / 275) | 20.9 / 38.2 / 105 | 16.9 | 439 MB |
| 5×5 Hard | 159 / 226 | 3,699 | 3,030 | 669 (163 / 506) | 17.9 / 28.0 / 58 | 12.5 | 444 MB |
| 5×5 Expert | 144 / 153 | 3,884 | 3,027 | 857 (155 / 702) | 17.7 / 25.8 / 55 | 10.9 | 462 MB |

Easy boards have no LINE rules, so their checks only test name matching. They had no deadlocks because the replay never places a name twice.

The slowest checks are early states on small boards. With most cells empty, 3×3 domains are large, while larger boards have tighter CELL intersections.

### Concurrency

| Concurrent | Requests | p50 / p95 / p99 latency | Statuses | Event loop p99 / max | RSS after |
|------------|----------|-------------------------|----------|----------------------|-----------|
| 1 | 4 | 29 / 61 / 61 ms | 3 SAT, 1 UNSAT | 26 / 26 ms | 535 MB |
| 4 | 16 | 79 / 191 / 191 ms | 12 SAT, 4 UNSAT | 50 / 50 ms | 614 MB |
| 16 | 64 | 205 / 450 / 510 ms | 42 SAT, 22 UNSAT | 50 / 55 ms | 658 MB |
| 32 | 128 | 63 / 489 / 546 ms | 56 SAT, 16 UNSAT, 56 queue-full | 54 / 58 ms | 631 MB |
| 64 | 256 | 0.1 / 456 / 507 ms | 56 SAT, 16 UNSAT, 184 queue-full | 47 / 60 ms | 642 MB |

Solving stays in the two worker threads. Main-thread event loop delay stays under 60 ms at every load level, with catalog loading and JSON serialization in the same process.

Up to 16 concurrent requests, every request returns a real result well inside the 1,000 ms timeout. Above about 18 requests in flight, the two slots and the 16-job queue fill. Extra requests get `UNKNOWN` (`queue-full`) at once instead of queueing without limit. In production, `verifyFeasibility` retries `queue-full` once. A remaining `UNKNOWN` shows the board as indeterminate, never as a deadlock, so overload lowers assistance and never produces a false deadlock. The table measures a burst. Real players make a few moves per minute, so 16 simultaneous checks is far above the expected load on one instance.

## Conclusions

- **Soundness.** No false deadlocks and no unsound SAT results in 29,524 checks. 1,473 deadlocks were confirmed by a search that does not share code with the solver. Every other deadlock was checked against every known solution for its board.
- **Latency.** All 12 configurations meet p95 < 100 ms and p99 < 500 ms. The worst p99 is 115.9 ms (3×3 Normal), and the overall p99 is 56.5 ms. No configuration needs to be restricted or turned off.
- **UNKNOWN rate.** 0 of 29,524 within the production budget. The production budget stays at 1,000 ms per check, with one retry. Up to 1% `UNKNOWN` would be acceptable, because `UNKNOWN` is shown as indeterminate and costs assistance, not correctness.
- **Collective cost.** LINE rules add about 7 ms at p95 and 18 ms at p99 over name matching alone.
- **Capacity.** One API instance with the default pool handles about 16 simultaneous checks inside the timeout. Beyond that, it falls back to indeterminate safely. Scale by adding instances, or raise the pool size if production profiling shows sustained queueing.

## Limits

- Wall-clock figures come from one VM. They show the expected order of magnitude, not a production SLA.
- `unverified-unsat` checks are unlikely to be false. No known solution fits those boards, and the 1,473 checks that could be searched exhaustively all matched. They are still not exhaustively proven.
- The replay is scripted, not human play. Human playtesting is still open (master prompt §42).
