# Pitch Perfect Stage 1 — WIP checkpoint, not ready for review

## Location and authorization

- Worktree: `/tmp/rathe-pitch-perfect-engine` (physical path may display `/private/tmp/...`).
- Branch: `feat/pitch-perfect-engine`.
- Base: **a909d2c55d1ec66776eec45dc24cc080efb85e93**. `git fetch origin
  refs/heads/main:refs/remotes/origin/main` and `git ls-remote --heads origin main` agreed before
  the branch was created. Main/shared working files were not switched or edited.
- The shared checkout had an unrelated untracked `profile-empty.png`; it was not touched.
- Contract was read from the main checkout's local, unversioned file:
  `/Users/Mauri/Documents/mauri/repos/codex-of-rathe/docs/local/pitch-perfect/stage-0-contract.md`.
  That file may NOT exist in the new worktree. Owner decisions include all71, both value cases.
- The user explicitly requested stopping TypeScript debugging and committing this incomplete
  state for transfer. No more fixes should be inferred from this checkpoint.
- No push, PR, merge, deploy, routes, UI, Prisma/session/persistence work or review request.
  When eventually ready, open the Stage1 PR and state **pending PO review, not rathe-revision**.

## Saved implementation

`STAGE-1-PORT-MANIFEST.json` maps each source to its destination, with no research changes.
The 29-module actual runtime import graph has been mechanically copied/annotated under
`apps/api/src/server/pitch-perfect/engine/`:

| Destination group | Frozen source group | Purpose |
|---|---|---|
| `engine.ts`, `registry.ts`, `phase-2/primitives.ts` | same relative paths in research | schema4 dispatch/registry, shared payment |
| `phase-2-baseline/engine.ts`, `registry.ts`, `kano-engine.ts` | exact frozen baseline paths | schemas1–3 dispatch and schema3 Kano |
| `phase-2-baseline/phase-1/{engine,kano-engine,registry,catalog-data}.ts` | nested frozen Phase I | actual schemas1/2 executor, not top-level phase-1 |
| `phase-2-baseline/phase-2/{engine,validation,primitives,catalog-data}.ts` | nested frozen Phase II | actual schema3 physical executor |
| `phase-3/{engine,validation,permissions,catalog-data}.ts` | same paths | schema4 roster |
| `value/{engine,registry}.ts` | same paths | schema5 Terra MAXIMUM_VALUE |
| `value-infect/{engine,physical,validation,primitives,registry,catalog-data}.ts` | same paths | schema6 Arakni MAXIMUM_VALUE |
| `initial-tokens/{engine,registry,initial-tokens}.ts` | same paths | schema7 normalization/initial assets |

The public `index.ts` exposes only `validate`, `load`, `legalActions`, `step`, `outcome`, plus
TypeScript-only types. This public facade exists but **does not compile cleanly yet**.
`types.ts` holds domain/public shapes; `runtime-types.ts` is an **unfinished** internal
compatibility type scaffold, not a final approved state contract.

Four generated TS snapshots retain all fields exactly: frozen Phase I61, Phase II36, Phase III53,
Infect4. Root `catalog-data.ts` aliases the identical Phase I snapshot. Root `kano-engine.ts`
aliases the byte-identical frozen baseline Kano implementation.

`apps/api/scripts/pitch-perfect/catalog-build.ts` ports the root generation-time builder.
It requires an explicit `.ts` output path within production engine, never writes research,
and is not imported by runtime. Phase III/Infect builders/spec generators are not ported;
their exact checked-in data snapshots are ported. Broader authoring pipeline belongs later.

Root and value/initial-token `validator.ts` files are deliberate **validation-only reexports**.
Research `validator.mjs` files mix offline `solve`, fs, implementation hashing and certificates;
those portions are intentionally NOT ported. Real puzzle validation lives in engine/validation
modules and is copied along the actual dispatch graph. No solver file was copied.

## Non-negotiable fidelity decisions

1. The actual final entry is `initial-tokens/engine`, which delegates through Infect/value/root
   to the frozen baselines. Root `engine` alone misses schemas5–7.
2. Do not flatten registries. Baseline spreads expanded then legacy (legacy wins); root spreads
   baseline then PhaseIII; Infect overlays its four records. Schema7 reexports Infect metadata
   but validates/executes its physical state against root schema4, attaching initial tokens after.
3. Do not add defaults or normalize action keys. Missing, null and false differ; source legality
   uses stable JSON equality. Do not inject optional fields into historical state snapshots.
4. `outcome` preserves source shapes: schemas1–4/7 return complete/success (and terminal damage);
   schemas5/6 return success/score/breakdown without complete. MINIMUM_DAMAGE uses threshold
   after Finish in this source. Do NOT implement new badge/automatic-completion semantics here.
5. The certified maximum is supplied by the caller. No runtime search, proof regeneration or
   certificate filesystem dependency belongs in the production entry graph.
6. Research is frozen and unchanged. No source under `research/perfect-turn/` was modified.

## Verification actually performed

- `npm ci` completed in this worktree. It reported existing dependency audit/install-script
  notices; no dependency files were intentionally changed.
- `npm run db:generate` completed successfully (Prisma Client7.6.0, local generated types).
  It did not migrate or connect to a database. No Prisma source/schema was changed.
- Catalog worker ran a **focused strict tsc** on the builder and four catalog modules: passed.
- Exact JSON data comparison: all four snapshots match their research sources field-for-field.
- The TS root catalog builder was run to a temporary production snapshot; its61 entries/counts
  exactly matched the frozen original. Temporary output was removed by its owner.
- Last full API `npx tsc --noEmit -p apps/api/tsconfig.json`: **FAILED, 167 diagnostics**.
  Full exact file/line/column/messages are committed in `STAGE-1-TSC-ERRORS.txt` (353 lines).
- **No equivalence Vitest run has happened. Zero of71 claimed passed.**
- **No full API Vitest suite has been run.** Runtime equivalence and clean build are unproven.

## Equivalence tests already saved, NOT RUN

`equivalence.test.ts` loads the six frozen collections: 15+28+25+1+1+1 =71 puzzles, all7 schemas,
**187 saved reference traces / 1,515 actions** (counts verified by read-only inspection).
It uses the actual frozen `initial-tokens/engine.mjs` as test-only oracle, checks input hashes,
validates both engines, compares exact ordered legal-action arrays and each raw state/history,
checks input/state immutability, exact intermediate/final outcomes, terminal and certified
final damage/value. It also includes malformed-input and strict illegal/omit-vs-null cases.

`runtime-boundary.test.ts` asserts exactly five public function exports and traverses live
static import/reexport edges to reject solver/search, fs/generation/certification/research
imports, require or dynamic-import escape paths. These two files are saved, not executed.

Suggested first functional test after type fixes:

```sh
npx vitest run --project api apps/api/src/server/pitch-perfect/engine/equivalence.test.ts apps/api/src/server/pitch-perfect/engine/runtime-boundary.test.ts
npx vitest run --project api
npx tsc --noEmit -p apps/api/tsconfig.json
```

Do not report completion until the71 fixture comparisons and full API tests/tsc really pass.

## Exact current TypeScript issues and next debugging targets

The attached diagnostic file is authoritative and complete. Main clusters, with exact examples:

- `engine.ts:16:90`, `:16:115`, `:17:69`, `:17:88`: TS2345 State not assignable to State;
  facade's mixed `buffs` type conflicts with numeric frozen profiles vs filtered PhaseIII buffs.
  Similar errors exist in value/initial-tokens/Infect facade calls. Narrow/cast by validated
  profile without adding runtime fields/defaults.
- `index.ts:21:3`: TS2322 inferred `complete:boolean` return is not the declared discriminated
  `PitchPerfectOutcome`. Preserve exact returned objects; fix annotations, not semantics.
- `initial-tokens/engine.ts:24:39`, `:32:99`: optional `initialTokens` passed to typed helper.
- `phase-2-baseline/phase-2/primitives.ts:13:82`, `phase-2/primitives.ts:13:82`,
  `value-infect/primitives.ts:13:82`: **bootstrap annotation error**: `payments`'s `out` was
  incorrectly typed `PitchPerfectAction[]`; original returns `string[][]`. This causes many
  downstream TS2740 "PitchPerfectAction missing array fields" errors. Fix type only.
- Same primitives `:16:59`: untyped `emit` parameter. Legacy engine `:81:35`/`:118:50`: events
  array inference; annotate without changing event data.
- `phase-2-baseline/phase-1/engine.ts:77:54`, `:97:47`, `:98:28` and Kano `:71:48`/`:71:79`:
  array `.shift()`/layer fields may be undefined to TS; action legality guarantees applicable
  data. Keep runtime failure behavior, avoid inserting fallback cards/defaults.
- `phase-2-baseline/phase-2/engine.ts:85:63`, `:100:76`: effects parameter intersection is
  wrong: card steam is numeric, weapon steam is boolean. Correct the type model; no coercion.
- `phase-3/engine.ts:55:51` and Infect `physical.ts:56:51`: `let uid` lacks string annotation.
- `phase-3/engine.ts:56:*` and Infect `physical.ts:57:*`: nth-event key should be constrained
  to counter keys (stealth/crank), not arbitrary string.
- `phase-3/engine.ts:58:*`, `:65:269`, validation `:44:151` (and matching Infect offsets):
  optional steam/grenade metadata after supported-item guard needs precise narrowing.
- PhaseIII `engine.ts:86–97` and Infect `physical.ts:87–98`: `.find()` results and cloned
  `pendingAttack` appear optional/null; these follow strict enumerated-action validation.
- `phase-3/engine.ts:97:64`, `:108:68` (see exact log; line offsets may vary) and matching
  Infect `physical.ts`: `weaponAttacks` exists in source runtime but is missing from state type.
- `value/engine.ts:29–31`: event.card is too broad a JSON union for token-registry indexing;
  history event types/narrowing need work, no event payload changes.
- Validator `.initial[z]`, `.quality[k]`, nullable thresholds/metadata and return-expression
  inference have remaining indexed/narrowing diagnostics; see the full log.

Do NOT solve this by `@ts-nocheck`, blanket `any`, disabling strict, broad defaults or rewriting
rules. Some compatibility annotations are intentionally provisional and over-broad (Required
RuntimeState/RuntimeAction, load `as unknown as State`); the next agent should improve them
before review rather than treating them as an approved production contract. No checks were
suppressed. Source statements/dispatch order remain mechanical copies; casts are TS-only.

A local bootstrap helper `/tmp/pitch-port.cjs` generated the initial annotated copies. It is
NOT a durable production generator and should not be blindly re-run: it overwrites manual
annotations and contains the `payments.out` annotation bug above. Work from committed TS.

## Remaining delivery

Finish types/readability and exact semantic proof; inspect/run the saved tests; resolve any
actual equivalence discrepancy against the oracle without touching it; full API tests/tsc;
confirm runtime import boundary and frozen research diff; document exact results. Then commit,
push only the assigned branch and open its PR against main with scope/limitations/checks and
**pending PO review, not rathe-revision**. Do not merge/deploy or start Stage2/3.
