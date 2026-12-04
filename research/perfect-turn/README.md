# Perfect Turn — Mission B experimental spike

**Research only.** Nothing is imported by the production apps/packages. No production routes,
accounts, database tables or existing minigames are changed. Mission C evidence and its bounded correction are recorded in
[CORRECTIONS.md](./CORRECTIONS.md); PO quality approval remains pending; technical certification is not independent approval or a launch recommendation.

## Run locally

Requires Node **22.4+** (measured on 24.22.1), repository dependencies from `npm ci`, and no database.
From the repository root:

```sh
node research/perfect-turn/catalog-build.mjs
node research/perfect-turn/cli.mjs check > /tmp/perfect-turn-check.json
node --test research/perfect-turn/engine.test.mjs research/perfect-turn/kano.test.mjs research/perfect-turn/mission-c/authoring.test.mjs
node research/perfect-turn/serve.mjs
```

Open **http://127.0.0.1:4179**. `PORT` changes the loopback-only port. Select any of the fifteen
puzzles, inspect cards/ordered deck and choose play/payment buttons. Finish to evaluate the
objective and reveal a reference trace; Restart restores the initial state. Card art is remote
TCGplayer imagery selected from catalog printing metadata; readable text remains if it fails.
The browser uses the same `engine.mjs` as the offline solver. Gameplay performs **no search**.

To regenerate technical certificates after intentional content/implementation changes:

```sh
node research/perfect-turn/cli.mjs certify > /tmp/perfect-turn-certification.json
node research/perfect-turn/cli.mjs check > /tmp/perfect-turn-check.json
node research/perfect-turn/benchmark.mjs > research/perfect-turn/evidence/benchmark.json
```

Both solver runs, every saved reference replay and certificate fingerprints must pass. Source
changes invalidate old certificates even if a developer forgets to bump a version. Do not treat
`UNKNOWN-INCOMPLETE` as a proven maximum. Tests also verify truncated and unreachable cases.
The startup server rejects stale certificates; restart after changing research files.

Optional browser regression, with a local Chrome remote-debugging endpoint (default 9337):

```sh
node research/perfect-turn/browser-smoke.mjs > /tmp/perfect-turn-browser.json
```

Override `PERFECT_TURN_URL` / `PERFECT_TURN_CDP` as needed. This plays all saved reference
traces via actual UI buttons at 390px and 1280px, checks objectives/restart and saves a screenshot
to `/tmp/perfect-turn-prototype.png`. It opens and disposes only its own browser context.

## Artifacts

- [Research report](./REPORT.md): focused audit, scope, measured results and limits.
- [Rules profile](./RULES.md): classifications, legality and supported timing boundaries.
- [Authoring guide](./AUTHORING.md) and [reusable prompt](./AUTHORING-PROMPT.md).
- `puzzle.schema.json`: machine-readable schema; `engine.validate` implements strict structural
  and semantic validation without adding a schema dependency.
- `registry.mjs`: versions, mechanics/dependencies, hero definitions and classification semantics.
- `catalog-build.mjs` / `catalog-data.mjs`: reproducible targeted compatibility registry,
  real card text/art and exact identity/name/printing coverage counts.
- `puzzles.mjs`: development author inputs; `puzzles/*.json`: complete materialized inputs.
- `engine.mjs`, `solver.mjs`, `validator.mjs`, `cli.mjs`: one rules implementation and its tools.
- `evidence/certificates.json`: exhaustive results, optimal/reference traces and fingerprints.
- `evidence/quality-signals.json`: near-duplicate indicators, not quality approval.
- `evidence/benchmark.json` / `browser.json`: measured performance and UI results.

## Ownership and delivery

Assigned worktree `/tmp/rathe-perfect-turn`, branch `research/perfect-turn-feasibility`, base
`6dc8c59a105b80ef12f67ca31bfb9d35317581f5`. Implementation did not invoke a reviewer; the PO coordinated Mission C separately. No push, PR, merge or deploy. Mission C independently authored four Level A puzzles, now integrated with the original
eight. Its historical findings and independent checks are preserved under `mission-c/`;
[CORRECTIONS.md](./CORRECTIONS.md) records the fixes and final twelve-puzzle verification.
The separately authorized optional Kano experiment adds three cases; its rules/timing scope and
measured cost are reported separately in REPORT.md. Owner playtesting, independent review of
the extension and final project recommendation remain with the PO.

Optional Kano profile: `kano-engine.mjs` adds explicit stack/permission resolution only for
schema-2 Kano inputs; legacy schema-1 inputs are unchanged. Use `PORT=4185` for an isolated
local prototype instance. The normal browser smoke covers all fifteen cases; the optional
experiment does not determine the core project GO recommendation.
