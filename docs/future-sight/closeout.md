# Future Sight — integration and closeout register

Historical stage 6 evidence below predates the approved [unified profile integration](../profile-experiences.md).
That follow-up replaces the separate Future Sight profile fetch/card with the shared
Experiences aggregate and renderer; the dedicated game stats endpoints remain.

Closeout baseline: `bd7574c90a456298b4c4d27844881d0b7741a8b8` on
`feat/future-sight-profile`, worktree `/tmp/rathe-future-sight-profile` (2026-12-02).
Stages 0–4 are in PR #30/#31; stage 5 was approved by the PO locally. Stage 6 changes
only documentation and verification tooling. It does not alter scoring, engine parameters,
other games, migrations or deployment configuration. Publication and final cross-model review
remain the PO's decision; no merge/deployment is authorized by this register.

## Product and decisions

[README.md](./README.md) collects the product and owner decisions;
[contract.md](./contract.md) is the v1 scoring/API definition;
[calibration.md](./calibration.md) records the decision to keep all parameters unchanged.
The authoritative replay-based score, five answers, name+pitch identity, all-card inclusion,
version isolation, signed-in best-score ranking, guest summaries and no active restoration
are retained. The provisional tagline, audience/recall assumptions and algorithmic calibration
remain adjustable only through the PO/version discipline.

Implementation details are accessible in [catalog.md](./catalog.md), [engine.md](./engine.md)
and [api-persistence.md](./api-persistence.md), with links from the main documentation index
and architecture overview. These documents describe delivered behavior rather than promises
of later implementation.

## Section 4 integration checklist

| Area | Implemented evidence / verification |
|---|---|
| Public play/help/leaderboard/stats/result routes | `apps/web/src/app/(public)/future-sight/`; production route generation includes all five surfaces |
| Feature client/play/help/records/CSS/tests | `apps/web/src/features/future-sight/`; contract, rendering and client tests are in the full suite |
| Dedicated header/account | `components/layout/future-sight-header.tsx`, selected by `public-header.tsx`; no Play link; Your archive conditional on session |
| Codex brand routing | Explicit static routes plus one-segment result matcher in `lib/experience-brand.ts`, with route tests; unrelated prefixes are excluded |
| Hub tile/hover hooks | `app/(public)/page.tsx` uses the common `hub-tile.module.css`, `data-hub-logo`/`data-hub-cta`, Rose 244 114 150 and Cyan 26 229 241 |
| Background | `app-background-sync.tsx` chooses the existing Codex background via the brand; no duplicate background system |
| Global Experiences card | `profile-view.tsx` separately fetches public Future Sight stats; `future-sight-profile-card.tsx` handles loading/error/empty/populated states. No aggregator; Guess/Fragments blocks are intact |
| Profile navigation | Play and leaderboard links in own/public cards; Your archive only on the owner's card, pointing to the existing `/future-sight/stats` page |
| Disclaimer | `app/(public)/disclaimer/page.tsx` explicitly includes Future Sight in the existing fan-project wording |
| Typography/assets | Cormorant Garamond 600/700 from `features/future-sight/fonts.ts`; wordmark uses 700. Original source, compact/hero/mono rasters and composed horizontal lockup are documented in the asset manifest |
| Keyboard/focus/contrast/motion | Final browser evidence is partial: mobile keyboard search/focus and eight WCAG audits passed; full desktop keyboard/motion/hover and profile audit completion remain pending |
| Responsive English UI | 390×844 mobile states verified without overflow. The harness includes 1280×900, but its final desktop segment was not reached; English copy and route labels are implemented |
| Hono module/mount | `server/future-sight/`, `app.route('/future-sight', futureSightRoutes)` in `http-app.ts`; existing Node entry/lifecycle serves it without extra registration/listener |
| Prisma/index | Six FutureSight models/tables in `schema.prisma`; additive `20261202120000_future_sight` migration and partial unique active-owner index; generated client type-checks |
| All-card catalog/search | 4,560 package identities, including 41 tokens/143 heroes; direct package adapter avoids the filtered shared pool; reliable-art resolver reused; search coverage includes variants/tokens/heroes |
| Owner/guest boundaries | Existing signed guest/JWT identity. Ownership, invalid bearer, concurrent requests and guest exclusion verified by real PostgreSQL integration tests |
| Ranking/stats/profile API | Dedicated leaderboard, `/stats` and public `/stats/:userId`; version-scoped bests/counters, no cross-game aggregate service |
| Abuse and score authority | Existing API middleware plus strict request parsers; client scores/steps/targets rejected. Server corrects final selection using stored versioned features and truthful replay |
| Integration/benchmark scripts | `apps/api/src/integration/future-sight.integration.test.ts`; production-engine benchmark repeated and identical to committed JSON |
| Product/scoring/decisions/calibration docs | This folder is linked from `docs/README.md` and `docs/ARCHITECTURE.md`, including routes and all six tables |
| Browser script | `scripts/future-sight/browser-playtest.cjs` uses real compiled web/API/PostgreSQL and isolated signed auth; extended for global profiles, keyboard input, WCAG/gradient contrast and motion/hover evidence |
| Deploy/config review | `render.yaml` runs npm ci + db:deploy; `vercel.json` runs the web build. No new service/env requirement, destructive schema change or deployment action |

The horizontal logo is an HTML mark+wordmark composition, not a separate horizontal raster;
there is no SVG trace. This is the delivered asset manifest's explicit implementation, not a
missing runtime asset. Real devices, other browsers and human screen-reader sessions are not
claimed by a Chromium automated audit.

## Final regression evidence

- Unit/regression: `npm test -- --maxWorkers=2` — **595 passed, 87 files**.
- Database integration: `npm run test:integration` with an explicit disposable test URL and
  a distinct disposable DATABASE_URL — **24 passed, 5 files**. The first invocation refused
  to run tests because the environment guard had no distinct development URL; the corrected
  invocation passed without changing the guard or test code.
- Web TypeScript: `cd apps/web && npx tsc --noEmit` — passed.
- API TypeScript: `cd apps/api && npx tsc --noEmit` — passed.
- Standard production build: `npm run build` — passed with **Turbopack**, no Webpack override.
  Local auth/proxy variables were set for the subsequent production playtest. The earlier
  stage 5 font-fetch/resolution failure was transient; the PO and this closeout both confirmed
  the standard build. It is not an outstanding code/engine/font issue.
- Empty database migration: all **21 migrations** applied on a new local UTF-8 database.
- Existing-data migration: applied the preceding 20 migrations to another new database,
  added a user/profile, then deployed Future Sight. Before/after dumps of existing user,
  profile and empty Runes-results tables match after excluding pg_dump's random session guards.
  This proves retention of the seeded user/profile; it is not a production-data rehearsal.
- Engine benchmark: 100% truthful / 94.8% at 5% errors / 76.9% at 10% errors; reproduced JSON
  byte-identical to `engine-benchmark.json`. Initial acceptance floors remain 80%/70%.
- Strict data/determinism/scoring: full catalog strict-question oracle and curated-effect
  tests, deterministic history replay, transcript-independent base points and all deduction
  cases run in the 595-test suite. No pinned fixture was changed in closeout.
- Integrity: `git diff --check` and JavaScript syntax checks on the playtest/audit helpers pass.

## Partial production-browser evidence and remaining gate

The final authorized extended run **did not complete**. The stored
[partial report](./playtest/partial-report.json) has `complete: false`; it must not be presented
as a green full playtest. No more complete runs were launched after the PO's final allowance.

Verified on the compiled build at 390×844: guest intro/help/leaderboard/signed-out archive,
truthful reading with a rejected guess (score 13), abandoned run on next start, 30-step search
and selected-card summary (score 0), no horizontal overflow, native Tab/Enter final selection
and Mind Cyan focus. Eight automated WCAG 2 A/AA audits passed; 316 gradient/background text
samples passed their applicable contrast floor (minimum measured ratio 6.16).

Selected evidence: [question](./playtest/mobile-guest-question.png),
[truthful result](./playtest/mobile-guest-summary.png),
[step-limit result](./playtest/mobile-guest-limit-summary.png).
The [own empty card screenshot](./playtest/mobile-own-empty-observed.png) and
[DOM observation](./playtest/profile-observation.json) confirm the loaded card and its three
correct links in the already-open failed-run page; that observation is not a completed audit.

The last failure was a custom contrast-auditor false positive on the non-informative star
`✦`, verified as aria-hidden=true in EmptyStateWell. Its 1.74 ratio is not an informational
text-contrast requirement. The helper now excludes only aria-hidden ornaments without letters
or digits; it does not exempt arbitrary informative text. Syntax checks pass, but a complete
post-correction browser run remains pending.

Remaining full-run evidence: authenticated guessed/step-limit results and records, populated
own/public global profiles, empty public profile, complete desktop keyboard path, actual hub
hover/reduced-motion checks, and 1280px reflow. The harness contains these checks. API/data
semantics are separately covered by the passing 24 real-DB integration tests and 595-test suite;
those tests do not substitute for the outstanding browser gate.

## Browser procedure and known limits

The harness is run against the production build, Hono and disposable PostgreSQL with locally
signed JWTs verified through JWKS. It never substitutes a mock game API. The harness is designed for mobile/desktop flows that
exercise truthful success with a rejected guess, guest abandonment, step-limit search and
selected-card summaries, authenticated completion/records and global profile links. Desktop
answers use native Tab/Enter and assert visible Mind Cyan focus. Axe checks WCAG 2 A/AA;
gradient/image-backed incomplete contrast results are sampled from text-hidden screenshots
using the same method as the existing Three of a Kind audit (worst 5th-percentile contrast).

The first extended run needed the CDP Enter text payload to trigger native button activation;
that harness issue was corrected. A subsequent first-login profile request returned a transient
`users_email_key` error from shared identity provisioning; the next identical authenticated GET
returned 200. The harness now provisions the disposable user serially before the browser's
parallel account/profile requests. No shared authentication code was changed. First-login
concurrency under real account creation is not certified by this playtest and is a follow-up
observation for the PO, separate from Future Sight's score/profile implementation.

A further wait predicate was corrected to use DOM text rather than CSS-transformed innerText
for Experiences. Additional runs beyond the initial limit were explicitly authorized by the PO.
The final decorative-ornament false positive is corrected as described above; no subsequent
full run is claimed. These setup/harness failures are disclosed rather than counted as passes.

Human recall/difficulty and confidence calibration remain assumptions: benchmark noise is not
human playtesting. Versioned historical results retain their engine/features; historical live
card search still uses the current catalog, as documented in api-persistence.md.

## Handoff

Local-only stage 5 + closeout changes remain on `feat/future-sight-profile`. PR #30 precedes
PR #31; package the approved profile and closeout commits only after the PO confirms the target
branch/base. Do not force-push or merge unpublished stages implicitly. The PO assigns the final
cross-model review of the last SHA; no request goes to rathe-revision. Deployment and any real
shared/production migration require separate explicit owner authorization.
