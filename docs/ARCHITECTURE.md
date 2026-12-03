# Architecture overview

Technical reference for developers and AI agents. For onboarding, see **[HANDOFF.md](./HANDOFF.md)**.

## Monorepo layout

```
guess-a-card-any-card/
├── apps/
│   ├── web/                 # Next.js 16 App Router
│   └── api/                 # Hono HTTP API + Prisma
├── packages/
│   └── shared/              # Reveal engine, coop WS types, shared utils
├── docs/                    # Human docs (start at HANDOFF.md)
├── vitest.config.ts         # Multi-project tests (web, api, shared)
└── package.json             # npm workspaces root
```

## Runtime diagram

```mermaid
flowchart LR
  Browser --> Next["apps/web"]
  Next -->|"rewrite /api/*"| Hono["apps/api"]
  Hono --> PG[(PostgreSQL)]
  Hono --> Catalog["In-memory FAB catalog"]
  Browser -->|"optional WS / polling fallback"| Hono
```

## Three product surfaces (one auth account)

| Brand | `experience-brand.ts` | Web prefix | API namespace |
|-------|----------------------|------------|---------------|
| Codex | `codex` | `/`, `/profile`, `/u/[id]` | `/api/profile` (global) |
| Guess | `guess` | `/single`, `/challenge`, … | `/api/single`, `/api/challenges`, `/api/leaderboard`, … |
| Fragments | `fragments` | `/puzzle/*` | `/api/fragments/*` |

Headers and backgrounds switch via `getBrandFromPathname()` and layout components (`PublicHeader`, `FragmentsHeader`, `CodexHeader`).

## Card catalog (critical)

- Source: `@flesh-and-blood/cards`
- Built at API startup: `initCardCatalog()` in `http-app.ts`
- Filtering: excludes tokens, marvel, promo, bad foils, back images, etc. (`card-catalog-service.ts`)
- Games store **snapshots** on `Game` rows (`cardId`, `cardName`, `cardSet`, …) — no puzzle tables

If catalog load fails at boot, gameplay routes should not be considered healthy.

## API route map (`/api` prefix)

| Mount | File | Domain |
|-------|------|--------|
| `/health` | `http-app.ts` | Liveness |
| `/ready` | `http-app.ts` | Readiness (catalog + PostgreSQL + lifecycle) |
| `/me` | `me-routes.ts` | Current user |
| `/profile` | `profile-routes.ts` | Codex / Guess public profiles |
| `/leaderboard` | `leaderboard-routes.ts` | **Guess only** |
| `/single` | `single-player-routes.ts` | Single player games |
| `/challenges` | `challenge-routes.ts` | Challenge links |
| `/coop` | `coop-routes.ts` | Co-op rooms |
| `/competitive` | `competitive-routes.ts` | Competitive races |
| `/catalog` | `catalog-routes.ts` | Sets, search, random card |
| `/fragments` | `fragments-routes.ts` | Fragments completions, profiles, leaderboards |
| `/future-sight` | `future-sight/routes.ts` | Future Sight runs, answers, guesses, results, search, standings and stats |

## Future Sight (Codex minigame)

[Product and contract](./future-sight/README.md) · [Calibration](./future-sight/calibration.md) ·
[Integration and verification](./future-sight/closeout.md).

Web routes are `/future-sight`, `/future-sight/help`, `/future-sight/leaderboard`,
`/future-sight/stats` and `/future-sight/results/[runId]`. They use the Codex brand/background,
Future Sight header and dedicated feature module. The hub uses the shared tile hover hooks.
The global profile receives Future Sight alongside Chronicle, Tome, Runes and Three of a Kind
in `experiences`, populated by `services/experience-summaries.ts` and rendered through
`components/profile/experience-cards.tsx`. Future Sight counters and bests use the current
version tuple. Fragments retains its separate client fetch.
Your archive points to `/future-sight/stats` only in the owner's profile.

The game asks objective questions about a card held in the player's mind. Its independent
catalog reads every `@flesh-and-blood/cards` identity (name + pitch), including heroes and tokens;
it does not use the filtered gameplay pool described above. `card-art-url` resolves artwork.
The server owns transitions, truthful replay and scoring. Immutable compressed engine/catalog
snapshots and results are segmented by contract, engine, scoring and card-data versions.

| Prisma model | PostgreSQL table | Purpose |
|---|---|---|
| FutureSightSnapshot | `future_sight_snapshots` | Frozen versioned engine, features and truth matrix |
| FutureSightRun | `future_sight_runs` | Owner, transcript, revision, active/complete/abandoned state |
| FutureSightCommand | `future_sight_commands` | Request payload and idempotent response per run |
| FutureSightResult | `future_sight_results` | Immutable corrected summary for a completed run |
| FutureSightStat | `future_sight_stats` | Version-scoped authenticated counters |
| FutureSightBest | `future_sight_bests` | Best integer score, penalties and completion time per user/version |

Migration `20261202120000_future_sight` adds these tables and the partial unique index
`future_sight_runs_one_active_per_owner`. Starting a new run abandons the previous active run;
the UI does not restore unfinished runs on entry. Guests retain owner-bound results but do
not enter authenticated stats or standings. API mounting is in `http-app.ts`; the existing
`index.ts`/`node-server.ts` lifecycle serves it without another listener or service.

## Auth model

- **Guest:** `x-guest-id` header (generated client-side)
- **User:** Supabase JWT in `Authorization`; API validates via JWKS (`resolve-actor.ts`)
- Fragments completions only persist for `actor.kind === "user"`

## Database ownership

- Schema: `apps/api/prisma/schema.prisma`
- Migrations: `apps/api/prisma/migrations/`
- Deploy: `npm run db:deploy` from repo root
- Generated client: `apps/api/src/generated/prisma` (not in git)

See **[database.md](./database.md)**.

## Local development defaults

| Service | Port | Command |
|---------|------|---------|
| API | 8787 | `npm run dev:api` |
| Web | 3000 | `npm run dev` |
| Co-op WS | 8787 (`/coop-ws`) | `npm run dev:api` (same Node process as HTTP) |

Next dev proxies `/api/*` → `http://127.0.0.1:8787` unless `API_PROXY_TARGET` is set (`next.config.ts`).
The API Node process also upgrades `/coop-ws`; co-op HTTP polling remains the fallback when WebSocket
connection or delivery is unavailable. `npm run realtime:dev` is retained only for legacy standalone use.

The hub sends protocol-level ping frames every 30 seconds and evicts clients that do not answer within
90 seconds. Client messages are limited to 8 KiB, 20 messages per 10 seconds, and 4 subscription
attempts per connection. A client whose outbound buffer exceeds 256 KiB is disconnected. State `seq`
is monotonic per connection and represents delivered snapshots, not a shared database revision; older
overlapping snapshot reads are discarded before delivery. Polling remains authoritative when realtime
delivery is delayed or unavailable. These defaults can be overridden with `COOP_WS_*` environment
variables documented in `.env.example`.

The API process marks itself ready after the HTTP server starts and the in-memory card catalog has
initialized. `GET /api/health` remains a lightweight liveness response. `GET /api/ready` additionally
checks that the catalog is usable and PostgreSQL answers a bounded lightweight query; it returns 200
with `{ "ok": true, "ready": true }` only when all conditions hold, otherwise 503 with the same
boolean shape. The database result is briefly cached and concurrent checks share one query.

On SIGTERM or SIGINT, the process marks readiness false, rejects new application work, stops WebSocket
upgrades, closes active WebSocket clients, drains HTTP connections, and disconnects Prisma. The drain
deadline is controlled by `API_SHUTDOWN_TIMEOUT_MS` (default 10 seconds); after the deadline remaining
HTTP connections are terminated and shutdown is reported as failed. Shutdown handling is idempotent.

## Testing

```bash
npm test                 # all workspaces
cd apps/web && npx tsc --noEmit
cd apps/api && npx tsc --noEmit
```

## Key docs index

| Doc | Purpose |
|-----|---------|
| [HANDOFF.md](./HANDOFF.md) | Repository handoff and onboarding |
| [FRAGMENTS.md](./FRAGMENTS.md) | Fragments feature map |
| [Future Sight](./future-sight/README.md) | Product, API contract, calibration and final evidence |
| [BLUEPRINT_PRO.md](./BLUEPRINT_PRO.md) | Product vision (§0.1 = current catalog model) |
| [deploy.md](./deploy.md) | Vercel + Render |
| [generated-files.md](./generated-files.md) | What not to commit |
