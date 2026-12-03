# Unified profile Experiences

Branch: `feat/profile-experiences-unified`; main base: `e82cae10d7a3a1019df59c418d7b61e70bbbb432`.
PR #29 source: `1c5cdcb7929670adfcd9fef2bb579f37fa575543`.
Intermediate merge: `17148065898082051934a8ae1259d09403ce36b8` preserves its four cards
and the original separate Future Sight card before the unification below.

## Behavior

`getExperienceSummaries(userId)` supplies Chronicle, Tome, Runes, Three of a Kind and
Future Sight through `experiences` in both public and authenticated profile responses.
`ExperienceSummaryCards` renders the five cards with one visual/link pattern; only the
owner sees play/archive actions, while leaderboard links appear on every profile.
Future Sight uses the contract's `FutureSightSummary`, selecting `FutureSightStat` and
`FutureSightBest` by the current contract/engine/scoring/card-data version tuple.
Accuracy is correct answers divided by assessed answers, or null with no assessed answers;
zero scores and zero accuracy remain visible. No per-game rule, migration or score changed.

The separate Future Sight profile component, state and effect are removed. Dedicated
Future Sight stats endpoints and their client helpers remain available for game-specific
consumers. Guess and Fragments cards are unchanged; Fragments keeps its own client fetch.

## Verification (2026-12-02)

| State/check | Result |
| --- | --- |
| Intermediate merge: `npm test -- --maxWorkers=2` | 600 tests / 89 files passed |
| Intermediate merge: Web/API `tsc --noEmit` | Both passed |
| Intermediate merge: standard `npm run build` | Passed with Turbopack |
| Intermediate browser | 8/8 cases: own/public × empty/played × 390/1280px |
| Final: `npm test -- --maxWorkers=2` | 598 tests / 88 files passed |
| Final: `npm run test:integration` | 24 tests / 5 files passed, real isolated PostgreSQL |
| Final: Web/API `npx tsc --noEmit` | Both passed |
| Final: `npm run build` | Passed with Turbopack, no webpack override |
| Final browser | 8/8 cases, same matrix; zero separate Future Sight stats requests, Fragments request retained |

The removed standalone component's tests are replaced with shared-card coverage for
empty/populated states, ownership links, null/zero accuracy and zero best scores. API
tests cover current-version selection and both profile routes against real completed
Future Sight runs, including exclusion of historical-version counters.

Browser assertions cover the existing four cards' values, Chronicle time formatting,
Tome's `7 of 8`, archive/play visibility, leaderboard targets and horizontal overflow.
Full-page screenshots and machine-readable card/link evidence are saved locally under
`/tmp/profile-experiences-evidence/{merged,unified}*`; logs are
`/tmp/profile-experiences-{merged,unified}-browser.log` and
`/tmp/profile-experiences-final-{tests,integration,build,web-tsc,api-tsc}.log`.

## Reproducing the browser checks

Use a disposable local PostgreSQL database ending in `_test`; never point the fixture at
production. Deploy the repository migrations there. Run `node
scripts/profile-experiences/local-auth.mjs` (port 54349), then run the fixture with
`DATABASE_URL` and `SUPABASE_URL=http://localhost:54349`:

```sh
npx tsx --tsconfig apps/api/tsconfig.json apps/api/scripts/profile-experiences-fixture.ts
```

Start the API against that database/auth server on port 8794. Build Web with
`NEXT_PUBLIC_SUPABASE_URL=http://localhost:54349`, `NEXT_PUBLIC_SUPABASE_ANON_KEY=playtest`
and `API_PROXY_TARGET=http://127.0.0.1:8794`; serve the build on port 3113. Use a local
Chrome CDP endpoint on port 9337 and run:

```sh
PROFILE_UNIFIED=1 node scripts/profile-experiences/browser-smoke.cjs
```

`PROFILE_APP_URL`, `PROFILE_AUTH_URL`, `PROFILE_CDP_URL` and `PROFILE_EVIDENCE_DIR` override
the defaults. Omit `PROFILE_UNIFIED` only when verifying the intermediate merge.
The fixture creates two disposable identities, valid existing-game records and one real
completed Future Sight run through HTTP handlers. It does not fabricate engine snapshots.

## Data observations and limits

- Chronicle bests have no last-played timestamp. Timed scores are milliseconds constrained
  below 30,000; an initial invalid fixture was corrected to 12,345. Untimed 62,345 renders
  as `1:02.345`, while Streak 5 renders as `Level 5`.
- Tome scores use the current eight-round denominator. Runes wins use `correct`, with the
  smallest clue count among wins; Three of a Kind reads its existing aggregate counters.
- No unrelated gameplay defect was found in these local fixture checks. This is not an
  audit of production records. A dev watcher hit local EMFILE limits; verification used
  the successful standard production build instead.
- No publication, review request, PR merge or deployment was performed. PO authorization
  is still required before publishing this task branch.
