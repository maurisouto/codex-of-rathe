# Pitch Perfect Stage 1 — production engine port

## Location

- Branch `feat/pitch-perfect-engine`, based on main **a909d2c55d1ec66776eec45dc24cc080efb85e93**.
- The product contract is the main checkout's local, unversioned file
  `docs/local/pitch-perfect/stage-0-contract.md`. Owner decisions include all 71 puzzles and both value cases.
- Commit 64d9bfd was the WIP checkpoint (Codex) with 167 TypeScript diagnostics. The following
  commit resolves them with type-only changes and records the verification below.
- Out of scope: routes, UI, Prisma/session/persistence (Stages 2–3), and any solver in production.

## Saved implementation

`STAGE-1-PORT-MANIFEST.json` maps each source to its destination, with no research changes.
The 29-module actual runtime import graph has been mechanically copied/annotated under
`apps/api/src/server/pitch-perfect/engine/`:

| Destination group | Frozen source group | Purpose |
|---|---|---|
| `engine.ts`, `registry.ts`, `phase-2/primitives.ts` | same relative paths in research | schema 4 dispatch/registry, shared payment |
| `phase-2-baseline/engine.ts`, `registry.ts`, `kano-engine.ts` | exact frozen baseline paths | schemas 1–3 dispatch and schema 3 Kano |
| `phase-2-baseline/phase-1/{engine,kano-engine,registry,catalog-data}.ts` | nested frozen Phase I | actual schemas 1/2 executor, not top-level phase-1 |
| `phase-2-baseline/phase-2/{engine,validation,primitives,catalog-data}.ts` | nested frozen Phase II | actual schema 3 physical executor |
| `phase-3/{engine,validation,permissions,catalog-data}.ts` | same paths | schema 4 roster |
| `value/{engine,registry}.ts` | same paths | schema 5 Terra MAXIMUM_VALUE |
| `value-infect/{engine,physical,validation,primitives,registry,catalog-data}.ts` | same paths | schema 6 Arakni MAXIMUM_VALUE |
| `initial-tokens/{engine,registry,initial-tokens}.ts` | same paths | schema 7 normalization/initial assets |

The public `index.ts` exposes only `validate`, `load`, `legalActions`, `step`, `outcome`, plus
TypeScript-only types. `types.ts` holds domain/public shapes; `runtime-types.ts` holds internal
compatibility types (see Known limitations).

Four generated TS snapshots retain all fields exactly: frozen Phase I 61, Phase II 36, Phase III 53,
Infect 4. Root `catalog-data.ts` aliases the identical Phase I snapshot. Root `kano-engine.ts`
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
   to the frozen baselines. Root `engine` alone misses schemas 5–7.
2. Do not flatten registries. Baseline spreads expanded then legacy (legacy wins); root spreads
   baseline then Phase III; Infect overlays its four records. Schema 7 reexports Infect metadata
   but validates/executes its physical state against root schema 4, attaching initial tokens after.
3. Do not add defaults or normalize action keys. Missing, null and false differ; source legality
   uses stable JSON equality. Do not inject optional fields into historical state snapshots.
4. `outcome` preserves source shapes: schemas 1–4/7 return complete/success (and terminal damage);
   schemas 5/6 return success/score/breakdown without complete. MINIMUM_DAMAGE uses threshold
   after Finish in this source. Do NOT implement new badge/automatic-completion semantics here.
5. The certified maximum is supplied by the caller. No runtime search, proof regeneration or
   certificate filesystem dependency belongs in the production entry graph.
6. Research is frozen and unchanged. No source under `research/perfect-turn/` was modified.

## Verification

- `npx tsc --noEmit -p apps/api/tsconfig.json`: **0 errors** (was 167). `apps/web` tsc: 0 errors.
- `equivalence.test.ts`: **71 of 71 puzzles** pass against the frozen `research/perfect-turn/initial-tokens/engine.mjs`
  oracle. That covers all 7 schemas, 187 certified traces and 1,515 actions (counted from the six
  certificate files). Every step compares the exact ordered legal-action list, the raw state and
  history, the pre-action and final outcome, and immutability. Each trace's final score equals the
  certified maximum. The malformed-input and illegal / omitted-versus-null action cases also pass.
- `runtime-boundary.test.ts`: passes. Exactly five exports; no solver, research, fs, generation,
  certification, `require` or dynamic import is reachable from `index.ts`.
- `npx vitest run --project api`: 60 files, 493 tests pass. Root `npm test`: 90 files, 676 tests pass.
- Type-erasure check, run once as a throwaway script and not committed: each ported `.ts` was
  transpiled with `ts.transpileModule` and its AST compared with the frozen `.mjs` source. The
  comparison ignores parentheses, formatting, comments and `.mjs` import suffixes, and looks at
  node kinds plus identifier and literal text. **All 25 runtime modules are structurally identical
  to their sources.** The other files differ only as intended:
  - The 4 catalog snapshots wrap the same object in `const catalog`; deep-equal to the research
    data, as is the root catalog alias.
  - The 2 aliases reexport byte-identical frozen sources.
  - The 4 validators are reexports.
  - The offline builder is not runtime code.
- `git diff a909d2c -- research/` is empty: the oracle is untouched.

## How the 167 diagnostics were resolved (type-only)

| Cause | Fix | Files |
|---|---|---|
| `payments` collected into `PitchPerfectAction[]`; it returns `string[][]` (cascaded into every TS2740) | `out: string[][]`; `pay(..., emit: Emit)` | the three `primitives.ts` |
| Facades passed the mixed-buff `RuntimeState` to profiles that hold numeric (schemas 1–3) or filtered (roster) buffs | `BaselineState` / `RosterState` aliases; facades assert them under the same profile flag they dispatch on | `engine.ts`, `value-infect/engine.ts` |
| `totalDamage` / legacy `outcome` required a full numeric-buff state but read only `physical`, `arcane`, `terminal` | parameters narrowed to `Pick<...>`; outcomes annotated `PitchPerfectOutcome` (fixes the `complete: boolean` widening in `index.ts`) | `phase-1/engine.ts`, `value/engine.ts`, `value-infect/engine.ts` |
| Attack code reads card effects or a weapon definition; `steam` is a count on items and a flag on weapons | new `AttackEffects` type (`steam?: number \| boolean`) instead of the impossible intersection | `types.ts`, `phase-2/engine.ts`, `phase-3/engine.ts`, `value-infect/physical.ts` |
| `deck.shift()`, `.find()`, `stack.pop()`, `pendingAttack`, item `steam`/`grenade` typed as possibly absent where the guard or strict action legality guarantees them | non-null assertions `!` (erased at compile time, no fallback values) | engines, Kano engines, validations |
| Implicit `any`: `let uid`, `events`, `emit`, permission `card` | explicit annotations; `nth` key typed `keyof State['counters']` | roster engines, `phase-1/engine.ts`, `permissions.ts` |
| `weaponAttacks` written by roster profiles but missing from the state type | optional `weaponAttacks?: number` on `PitchPerfectState` | `types.ts` |
| Event payload `card` is a JSON union | `e.card as string` inside the `create-token` branch | `value/engine.ts` |
| Literal widening: `objective.type`, token `controller` | `'MAXIMUM_DAMAGE' as const`, `satisfies TokenInstance` | `value/engine.ts`, `value-infect/physical.ts` |
| Untrusted `initialTokens` may be absent | validator accepts `\| undefined` (it already checks `Array.isArray`); `load` asserts after validation | `initial-tokens/*` |
| Zone and hero lookups by string key | `z as keyof typeof i`; roster heroes always define `classes`/`talents` (`h.classes!`) | `phase-3/validation.ts`, `value-infect/validation.ts` |

No `@ts-nocheck`, `any`, strictness change, default value, normalization or rule change. No
discrepancy against the oracle was found, so no port logic changed.

## Known limitations

- `RuntimeState` is still `Required<PitchPerfectState>`: the internal type claims every profile's
  fields on every state, and each `load` returns `as unknown as State`. The runtime never adds those
  fields (the equivalence test compares raw shapes), but per-profile state types would be more
  precise. That is a typing refactor beyond this port and is left for review to decide.
- Non-null assertions rely on frozen validation and strict action legality. Through the public
  `step`, an action outside `legalActions` is rejected before any of them is reached.
- `PitchPerfectOutcome` keeps the source shapes: schemas 5/6 have no `complete` field.
- The type-erasure check is not a committed test; it can be added if review wants it enforced in CI.
