# Interactive design prototype — access

> **Removed on 2026-12-01.** The prototype route and its fixtures are no longer in the repository. They are kept in `three-of-a-kind-design-archive-2026-12-01.zip`; see [README.md](README.md). The steps below describe the historical design review.

Status: design candidate, not a production minigame or frozen design. Start with [HANDOFF.md](HANDOFF.md), then use [scenarios.md](scenarios.md). Actual candidate revision, compatibility, test evidence and push status are in validation.md/release.json.

## Normal fresh checkout

Branch: `design/three-of-a-kind`. Initial base: main `1cd93b8`. Use the pinned final candidate commit from the delivery manifest, not an assumed remote branch head.

From a fresh checkout with conventional dependencies:

```sh
npm ci
npm run dev --workspace=@gac/web -- --port 3040
```

Open **http://localhost:3040/design/three-of-a-kind**. No gameplay API, PostgreSQL or Supabase configuration is required for this fixture route. Existing root providers/fonts still wrap the page; the prototype makes no gameplay API or record write. This is local-only; no public deployment URL is supplied.

## Current isolated local worktree

Checkout: `/tmp/rathe-three-of-a-kind`. Dependencies were reused through a borrowed local `node_modules` symlink. Turbopack rejects an outside-root symlink; Webpack with polling also avoids the observed watcher-limit issue:

```sh
WATCHPACK_POLLING=true npm run dev --workspace=@gac/web -- --webpack --port 3040
```

Reuse the existing server for this checkout. Do not start a second Next instance against its same `.next` directory. Do not run a fresh install against borrowed dependencies just to launch the existing preview; a clean installation belongs in a normal fresh checkout.

## Entry points and source

| Artifact | Location |
|---|---|
| Dev-only route | `apps/web/src/app/design/three-of-a-kind/page.tsx` |
| Interactive UI | `apps/web/src/design/three-of-a-kind/prototype.tsx` |
| Gameplay CSS | `apps/web/src/design/three-of-a-kind/prototype.module.css` |
| Faithful platform contexts | `apps/web/src/design/three-of-a-kind/platform-context.tsx` and module CSS |
| Static card/board fixtures | `apps/web/src/design/three-of-a-kind/fixtures.ts` |
| Original local card images | `apps/web/public/design/three-of-a-kind/cards/` |
| Brand files/status | `assets/README.md` and `apps/web/public/design/three-of-a-kind/` |

The server route returns 404 in production via a `NODE_ENV` guard. It lives outside the public minigame layout and is not linked from the real hub. No production route, shared behavior or real account record is changed by entering it. Keep this boundary when consuming design artifacts.

## Review controls and walkthrough

Open the top **Design review** disclosure for exact scenario/session options. A simulated member is not a real login. The selector deliberately resets fixtures and can jump directly to outcome/loading/error/profile states. Those controls never belong in the production minigame.

The normal entry is a faithful Codex hub context with the new game tile. Select Three of a Kind to configure an independent size/difficulty. Inspect the Codex profile scenario and open its Three archive to evaluate actual platform placement. Read the prioritized owner walkthrough in HANDOFF.md and the complete scenario inventory in scenarios.md.

Useful verified names: **Three of a Kind** (red-only Ranger, cost1/defense2), **Blizzard Bolt** (three pitches), **Fyendal's Spring Tunic** (No pitch). The latter may not fit a sample pitch condition; its action demonstrates real no-pitch search representation without claiming eligibility.

## Simulation contract

Sample reserve3,000; nominal error200; nominal correction100. Error>correction. Remaining reserve never negative; actual charged loss is limited to reserve and distinguished from nominal penalty. Time records elapsed duration, does not reduce score and only breaks ranking ties.

The same three pinned boards support all four assistance treatments. Static membership lists, bounded candidate names and marked-cell global status are design simulations, not production condition/solver/generator code. The28-name/64-variant catalog subset is not a restriction on production search. Original card images are local after their recorded download; provenance is in catalog-fixtures.md/fixtures.ts.

Result, ranking and history fixtures are coherent representative snapshots, not a statistics engine. Exact ties share rank. Archive sample shows24 completed games (18 victories/6 defeats;75% decided-game win rate),4 Perfect Grids and1 abandoned grid separately; recent rows are a representative subset, not a full24-row replay. Production persisted aggregates must follow the final agreed API contract.

Reload resets in-memory state. Review recovery retains the board/query/settings and demonstrates retry messaging without persistence, idempotency or network infrastructure. Practice is isolated and starting it during active play invokes safe discard protection. Silent Settings explains current platform capability instead of offering a nonfunctional sound switch.

## Repeat browser checks

Checked-in `prototype-smoke.cjs` and `configuration-smoke.cjs`, plus final validation tooling, use Playwright Core and a Chrome CDP endpoint at127.0.0.1:9222. Set `PLAYWRIGHT_CORE_PATH` to its module path when the original local helper path is unavailable. Run checks against the dev server on3040. Viewports must be set explicitly on context/page; trust recorded actual measurements, not scenario/screenshot filenames.

Scripts may write screenshots/logs. Their actual results/source revision are in validation.md and release.json. Passing fixture transitions does not validate mathematics, scoring balance, production security or accessibility conformance. Browser automation is a local QA prerequisite, not a new runtime application dependency.

## Known limitations and acceptance boundary

Asset/tool limits are disclosed in assets/README.md. No editable native master, faithful pixel extraction or clean-final-alpha claim is implied by a generated derivative. Any exception remains explicit for owner freeze acceptance.

No physical OS keyboard, screen-reader or other assistive-technology test is claimed unless performed and recorded. Unavailable device/AT validation remains an explicit engineering acceptance requirement. Production recovery, persisted history, authentication, scoring calibration and real statistics/rankings are intentionally outside this design prototype.

The Gate1 standalone HTML is retained as historical presentation evidence; it is not the complete current interactive prototype. Use this route for final review.
