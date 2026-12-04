# Pitch Perfect Stage 2 — sessions, persistence and server-authoritative play

Builds on the Stage 1 engine port (see [STAGE-1-HANDOFF.md](./STAGE-1-HANDOFF.md)). The product contract
is the main checkout's local `docs/local/pitch-perfect/stage-0-contract.md`. No web UI or branding
here (Stages 3–4); `research/perfect-turn/` is unchanged.

## Content snapshot

`apps/api/scripts/pitch-perfect/content-build.ts` reads the six certified research collections once at
build time and writes `apps/api/src/server/pitch-perfect/content/puzzles.ts`: 71 puzzles, one per line.
Each entry carries the full definition, the certified `maximum`, the certificate's `inputHash` and the
187 reference traces. The builder fails unless:

- each input matches its certificate hash, and the certificate is CERTIFIED/VERIFIED;
- the production engine validates the puzzle;
- every reference trace reaches the maximum on the production engine.

`--check` verifies the file is current, and `session.test.ts` asserts it too.

`content/index.ts` exposes puzzles **without** their traces. No Stage 2 route can reach the traces.
Each puzzle revision has a key, `puzzleKey = id:inputHash[0..16]:maximum`. Results, stats and bests are
keyed by it, and `PITCH_PERFECT_CONTENT_VERSION` hashes the active keys.

## Hidden information

`presentation.ts` ports `updatePresentation()`, `publicReport()` and the Kano look gate from
`research/perfect-turn/prototype.mjs`.

- **Known instances.** An instance is known once it is in a public zone (now or initially), in the
  arena or on the stack, or referenced by any action or event in the history, or once it has been
  looked at.
- **Looked-at memory.** Each run persists `lookedAt`: every look event, every deck top Dash I/O could
  inspect at priority (empty stack), and each explicit Kano look.
- **Kano.** While a Kano layer waits on an unseen top card, the only offered action is
  `{ "kind": "look" }`. That action changes presentation only: it advances the revision but not the
  engine history. After the look, the full engine list returns: both banish choices and any instant
  response.
- **Redacted view.** `toPublicView()` is the only state a response carries:
  - the instance map keeps only known instances;
  - the deck shows `null` for every position that was not looked at;
  - every other reference to a face-down instance becomes `null`.
- **Never in an in-progress response:** the maximum, the traces, the input hash and the puzzle key.

## Persistence (migrations `20261204120000_pitch_perfect` and `20261204130000_pitch_perfect_start_requests`, additive only)

| Table | Purpose |
|---|---|
| `pitch_perfect_runs` | Owner, puzzle, pinned `puzzle_key` / `schema_version` / `rules_profile` / `maximum` / definition, server-only engine `state`, `looked_at`, `revision`, `action_count`. A partial unique index allows one active run per owner and puzzle. |
| `pitch_perfect_start_requests` | Idempotency log for every `POST /runs` per `(owner, requestId)`, whether it created or resumed a run: canonical payload (`puzzleId`, `restart`), resulting run and stored response. |
| `pitch_perfect_commands` | Append-only idempotency log: canonical payload and stored response per `(run, requestId)`. |
| `pitch_perfect_results` | One per finished run, guests included (`user_id` null). |
| `pitch_perfect_stats` | Per user and puzzle revision: attempts (runs started), completions, perfects, best score. |
| `pitch_perfect_bests` | Per user and puzzle revision: the best completed run (perfect beats completed; ties keep the earlier run), with the attempts up to it and when it was achieved. |

## HTTP (`/api/pitch-perfect`, contract in `@gac/shared/pitch-perfect`)

| Route | Behavior |
|---|---|
| `POST /runs` `{requestId, puzzleId, restart}` | Resumes the owner's active run on the puzzle (200), or creates one (201). `restart: true` abandons the active run first. Every start, including one that resumes, is logged. An exact retry always returns the stored response (200), even after that run has finished. Reusing the ID with another `puzzleId` or `restart`, or as an action request ID, is 409. |
| `GET /runs/:runId` | Redacted view, plus `legalActions` while active or `result` when complete. |
| `POST /runs/:runId/actions` `{requestId, expectedRevision, action}` | One explicit action. It must equal an entry of `legalActions` exactly: omitted, null and false differ. A stale revision, an illegal action, a finished run or the 100-action limit gives 409, before any write. An exact retry returns the stored response; the same ID with another payload is 409. A terminal step scores on the server with the engine's `outcome()` and the run's pinned maximum, then records the result. |
| `GET /results/:runId` | The stored server-side result, owner only. |
| `GET /leaderboards?limit&offset` | Ranking for the active catalog, plus the caller's own row when authenticated. |

**Security.** The routes reuse the existing security infrastructure:

- **Identity:** `resolveActorFromRequest`. Guests play; only users get stats, bests and leaderboard rows.
- **Ownership:** runs belong to the actor that created them; other actors get 404.
- **Parsing:** bodies must have exactly the expected fields. Actions are shape-checked against a fixed
  field/type list (slug strings, lists of at most 16), then checked for legality by the engine.
- **Concurrency:** writes run in one transaction under a per-owner advisory lock. Rate and body limits
  come from the existing global middleware, and responses are `Cache-Control: no-store`.

## Leaderboard (owner-confirmed formula)

Only bests whose `puzzle_key` is in the active catalog count, so a recertified puzzle's old completions
keep their history but no longer count. Ranking keys, in order:

1. Puzzles finished at their certified maximum, descending.
2. Puzzles completed, descending.
3. Attempts summed over completed puzzles, ascending. For each puzzle, attempts are the runs started on
   that revision up to and including the best run.
4. The time the current standing was reached (the latest best), earliest first.

`rank() OVER` gives exact ties the same rank.

Owner-confirmed interpretations (2026-12-04):
- Attempts count the runs started on a puzzle revision up to and including the run that set the best.
  Replaying a solved puzzle is never penalized.
- The version boundary is per puzzle revision, not per catalog. Recertifying one puzzle drops only that
  puzzle's old credit, and adding puzzles never resets the overall ranking.

## Verification

- `npx tsc --noEmit -p apps/api/tsconfig.json` and `apps/web` tsc: 0 errors.
- `npx vitest run --project api`: 62 files, 572 tests, including Stage 1 equivalence and runtime
  boundary (76/76). Root `npm test`: 92 files, 755 tests.
- `session.test.ts`, for all 71 puzzles and 187 traces through the persisted (JSON round-tripped)
  session layer:
  - the legal actions equal an in-memory engine run;
  - the final state is identical and the result is perfect at the certified maximum;
  - after every step, no face-down instance, and no card identity carried only by one, appears in the
    view.
- `session.test.ts` also covers the Dash I/O and Kano cases, illegal and omitted-field actions without
  mutation, the scoring tracks, and snapshot sync.
- Integration (`npm run test:integration`, local PostgreSQL `guess_a_card_test`): 6 suites, 30 tests,
  including 6 new Pitch Perfect tests:
  - starts, retries, resume, restart and the partial index;
  - legal actions, illegal actions, stale revision, forged fields and replay, with no partial mutation;
  - a server-side result from the pinned maximum;
  - Dash I/O and Kano redaction over HTTP;
  - guest versus authenticated recording, and best upgrade;
  - leaderboard order across all four keys, plus a retired revision excluded.
- `git diff a909d2c -- research/` is empty.

## Known limitations and open items

- All 71 puzzles are still `quality.approval: PENDING_PO`. The API serves every certified puzzle, and
  publication gating (playtest batches) is not implemented here.
- There is no catalog listing route (`GET /puzzles`) and no stats or profile route. Stage 3 and Stage 5
  will need them.
- Active runs do not expire. Each owner has at most one per puzzle, with at most 100 actions each.
- Integration tests need a local PostgreSQL database whose name carries a test marker, as for every
  other minigame.
