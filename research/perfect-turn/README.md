# Perfect Turn — Mission B experimental spike

**Research only.** Nothing is imported by the production apps/packages. No production routes,
accounts, database tables or existing minigames are changed. Mission C evidence and its bounded correction are recorded in
[CORRECTIONS.md](./CORRECTIONS.md); PO quality approval remains pending; technical certification is not independent approval or a launch recommendation.

Current status: [Phase III report](./REPORT.md#phase-iii-hero-expansion),
[Phase III rules](./RULES.md#phase-iii--pt-roster-04-schema-4). **71 certified inputs** (69 damage + Terra and Arakni value experiments):
43 frozen Phase I/II cases (including Mission M's four independent cases), 21 Phase III
development cases, four Stage I independent cases two optional value cases, and one new Kassai initial-Gold damage case. The 21 include three each for Arakni, Puffin, Kassai, Terra, Dash I/O, Kayo and isolated Uzuri.
Oldhim is deferred. Research results are not production approval; the PO coordinates the
independent value review separately; Phase III Stage I evidence is in `stage-i/`. No production imports or services are added.
`certify` now writes only `initial-tokens/`; all70 earlier inputs/proofs remain frozen.
Schemas 1–3 run their byte-frozen `phase-2-baseline/` runtime.

## Run locally

Requires Node **22.4+** (measured on 24.22.1), repository dependencies from `npm ci`, and no database.
From the repository root:

```sh
node research/perfect-turn/cli.mjs check > /tmp/perfect-turn-check.json
node --test research/perfect-turn/engine.test.mjs research/perfect-turn/kano.test.mjs research/perfect-turn/mission-c/authoring.test.mjs research/perfect-turn/phase-2/engine.test.mjs research/perfect-turn/mission-m/review.test.mjs research/perfect-turn/phase-3/engine.test.mjs research/perfect-turn/stage-i/review.test.mjs research/perfect-turn/value/value.test.mjs research/perfect-turn/value/follow-up-audit.test.mjs research/perfect-turn/value-infect/engine.test.mjs research/perfect-turn/initial-tokens/engine.test.mjs
PORT=4231 node research/perfect-turn/serve.mjs
```

Open **http://127.0.0.1:4231**. `PORT` changes the loopback-only port. Select initial-token damage (1), the value experiments (2), Phase III (25), Phase II (28) or Phase I regression (15)
puzzles, inspect cards/ordered deck and choose play/payment buttons. Finish to evaluate the
objective and reveal a reference trace; Restart restores the initial state. Card art is remote
TCGplayer imagery selected from catalog printing metadata; readable text remains if it fails.
The browser uses the same `value/engine.mjs` facade and frozen physical executors as the offline solver. Gameplay performs **no search**.

To regenerate technical certificates after intentional content/implementation changes:

```sh
node research/perfect-turn/cli.mjs certify > /tmp/perfect-turn-certification.json
node research/perfect-turn/cli.mjs check > /tmp/perfect-turn-check.json
node research/perfect-turn/benchmark.mjs > /tmp/perfect-turn-benchmark.json
```

Both solver runs, every saved reference replay and certificate fingerprints must pass. Source
changes invalidate old certificates even if a developer forgets to bump a version. Do not treat
`UNKNOWN-INCOMPLETE` as a proven maximum. Tests also verify truncated and unreachable cases.
The startup server rejects stale certificates; restart after changing research files.

Optional browser regression, with a local Chrome remote-debugging endpoint (default 9337):

```sh
PERFECT_TURN_URL=http://127.0.0.1:4231 node research/perfect-turn/browser-smoke.mjs > /tmp/perfect-turn-browser.json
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

## Earlier ownership and delivery (historical)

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

Phase II source: `phase-2/engine.mjs` (shared physical resolver), `phase-2/validation.mjs`,
`phase-2/primitives.mjs`, declarative weapon/hero definitions in `registry.mjs`, and the
extended existing `kano-engine.mjs` for Crucible. `phase-1/` is a byte-frozen executable
archive whose old fingerprints still verify `evidence/certificates.json`. Do not regenerate
or edit it. New certificates are in `phase-2/certificates.json`; inputs in `phase-2/puzzles/`.
The CLI checks both collections read-only and supports standalone schema-3 JSON inputs.

Phase II baseline and final test/check summaries, browser output, timing, quality witnesses
and the Level B proof are under `phase-2/`. Mission M and its four independent Level A
puzzles are intentionally pending; 24 + 4 would make 28 equipped cases, within the 30 cap.

Current worktree: `/tmp/rathe-perfect-turn-2`; branch `research/perfect-turn-expanded-mechanics`,
base `7874c339487ce7479366847589299ae925ff34dd`. Engineering D–L is local only; independent
Phase II review/authoring and publication remain PO-controlled.

## Phase III local handoff

Worktree `/tmp/rathe-perfect-turn-3`; branch `research/perfect-turn-phase-3-hero-expansion`,
base `01fa00e18fb69035383b28fda0a2bfe0bc13d081`. See `phase-3/` for exact certificates,
materialized inputs, baseline source manifest, Level B proof, test/browser/benchmark and quality
records. The report and rules explain the narrowed item pool, real replacement window,
effective Kayo discard power and Might's next-turn limit. All verification is local; publication,
independent Stage H authoring, Stage I review and merge/deploy remain with the PO.

## Optional MAXIMUM_VALUE experiment (after Stage I)

The collection now has **69** certificates: all **68 unchanged damage puzzles** plus exactly one
Terra value experiment. See REPORT.md's optional experiment and `value/` for full evidence.
Use `value/puzzle.schema.json` as the combined schemas1–5 entry point; the original schema and
all damage executors/proofs remain frozen. `cli.mjs certify` now writes **only `value/`**;
`check` verifies all69 without issuing replacement damage certificates.

The new puzzle has a real choice: 10 damage/no tokens or 9 damage/two generated Might =
11 value. `value/registry.mjs` centralizes adjustable weights (damage1; Might/Gold/Cog1 each).
Only Terra is enabled; no life, Inertia, Bloodroot Pox or remaining-resource value is included.
The prototype labels value separately from actual damage. Run the full earlier test command
plus `research/perfect-turn/stage-i/review.test.mjs research/perfect-turn/value/value.test.mjs`.
Use `PORT=4231 node research/perfect-turn/serve.mjs`; browser smoke accepts `PERFECT_TURN_URL`
and `PERFECT_TURN_CDP` as before. Do not regenerate prior schemas' catalogs or certificates.

## Latest optional Arakni Infect experiment

See the latest REPORT/RULES and CORRECTIONS: a prior registered-pool-only absence conclusion
missed Infect. The new value case strictly compares10 immediate damage/no token with9 damage
plus one opponent-controlled Bloodrot Pox worth2 =11 value. Cost0 on all variants; red/yellow/blue
power3/2/1 and pitch1/2/3. The two future points require the explicit ASSUMED opponent-no-payment
policy; no opponent turn/state or immediate Pox damage is simulated. Marker weights remain1
in `value-weights-0.2`.

The combined schema is `value-infect/puzzle.schema.json`; CLI certify writes only `value-infect/`.
Existing schemas1–5, all69 inputs and old proof bytes stay frozen. Current local prototype:
`PORT=4241 node research/perfect-turn/serve.mjs`; open http://127.0.0.1:4241.

## Latest Kassai damage depth / reusable initial assets

`damage-kassai-71-gold-and-blades` certifies14 damage: initial Gold pay2/destroy/draw enables
Kassai's hero discount; alternate two existing red Driving Blades with two independently used
Sabers (5+5), then a red Wounding Blow (4). Stacking buffs or drawing late loses continuation.
This is damage content and changes no old value policy.

Use combined `initial-tokens/puzzle.schema.json`, with top-level
`initialTokens: [{"type":"gold","count":1}]`. A generic helper expands unique instances for
all supported schema7 heroes; only Gold is initially eligible and counts are capped at2.
Starting Might/Cog are rejected until their startup effects are implemented. Existing schemas
and all70 old inputs/proofs remain frozen. CLI certify writes only `initial-tokens/`.
Current prototype: `PORT=4251 node research/perfect-turn/serve.mjs`, http://127.0.0.1:4251.

## Latest prototype presentation: face-down deck

The human UI now hides remaining deck identities until real draw/public movement or an allowed
look; engine/solver ordered data and all71 certificates are unchanged. Hand/arsenal remain
visible. Initial inspector and reference hints do not bypass the hidden presentation. Dash I/O
shows only the permitted top; Kano has a view-only look control before its banish decision.
Restart hides unseen cards again. Selection uses puzzle number and hero.

Run `PORT=4261 node research/perfect-turn/serve.mjs` and open http://127.0.0.1:4261.
Try Puzzle71/Kassai, Puzzle03/Ira, Puzzle56/Dash I/O or Puzzle13/Kano.
[Presentation evidence and screenshots](./ui-deck/README.md) records143 tests,71 exact proofs,
142 full browser playthroughs and14 focused deck scenarios, plus reproducible commands for
`browser-deck-smoke.mjs`. No engine, solver, validator, CLI or certification file changed.
