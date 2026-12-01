# Extending Three of a Kind collective constraints

This guide covers master prompt §49 and specification §14. It explains how to add a new LINE family without redesigning the game. The worked example is `all-equal`, which is registered as **experimental**. It is evaluated, solved, validated and presented like every other family, but generated boards never use it.

## Where a family lives

All LINE families are entries in `collectiveConstraintRegistry` in `apps/api/src/server/three-of-a-kind/collective-constraints.ts`. Each entry implements `Definition<T>`:

| Field | Used by | Contract |
|-------|---------|----------|
| `availability` | generation | `"production"` families can be derived for generated boards. `"experimental"` families are skipped by `deriveLineConstraints` unless the caller passes `{ includeExperimental: true }`. |
| `introductory` | generation | `true` allows the family on Normal boards. Other families start at Hard. |
| `validate(rule, length)` | persistence, API input, solver | Rejects malformed parameters. Shape checks for `scope`, `version` and `cells` are shared. |
| `project(rule, card)` | solver, feedback, evaluation | Maps a card to the number the rule reads, or `undefined` when the card cannot take part in the line. |
| `label`, `describe` | board UI, results, accessibility text | Short label and full sentence. Both are shown verbatim, so write them in player-facing English. |
| `complete(rule, values)` | final validation, solver | Exact check for a full line. |
| `partial(rule, domains, check?)` | runtime feasibility, solver propagation | Given the projected values each cell can still take, returns `"feasible"`, `"impossible"` or `"unknown"`. It must never return `"impossible"` for a satisfiable line. `"unknown"` is always sound. |
| `progress(rule, values)` | line header | Short neutral progress such as `"4 now"` or `"3/5 fit"`. A trailing `" now"` becomes `" known"` when a placed card has no usable value. |
| `detail(rule, values)` | inspector and accessible name | Full sentence such as `"Current pitch 4, target 6."`, without symbols. |
| `meetsSoFar?(rule, values)` | line feedback | Optional. Lets a partial line show `meets-target`. |
| `complexity` | generator quality and scoring rarity | Relative difficulty weight. Existing families use 1–3. |
| `fromWitness(base, cards)` | generation | Returns every rule of this family that the witness line satisfies. |

The frontend renders LINE rules from the `LineProgress` the API returns, and it does not branch on family type. The solver reads only `project`, `partial` and `complete`. The independent oracle in `solver.test.ts` and the benchmark checker in `apps/api/scripts/three-of-a-kind-benchmark.ts` use exhaustive `switch` statements, so TypeScript shows where a new family needs an independent reference implementation.

## Steps to add a family

1. Add the rule type to the `LineConstraint` union with its parameters.
2. Add a registry entry with `availability: "experimental"`.
3. Update the two parameter-shape helpers in `grid-generator.ts` if the family's parameters differ from `{ attribute, target }`. These are `lineKey`, which builds the canonical fingerprint, and `hasOnlyLineFields`, which rejects unknown stored keys. Directional families, whose meaning changes when the cell order is reversed, also need a canonicalization change. The fingerprint assumes that v1 families do not depend on order.
4. Add the independent reference cases to `oracleLine` in `solver.test.ts` and `lineHolds` in the benchmark script.
5. Add tests like `collective-extension.test.ts`: registry flags, exclusion from derivation, evaluation, local feasibility, presentation, and exact SAT and UNSAT solving.
6. Run `npm test` and `npx tsc --noEmit` in `apps/api`.

## Promoting a family to production

An experimental family is promoted only after the validation required by specification §14:

1. Set `availability: "production"` and choose `introductory`.
2. Run the feasibility benchmark (`docs/three-of-a-kind/benchmarks/README.md`) for every configuration where the family can appear. Confirm zero false deadlocks and the latency targets.
3. Check that boards using the family are still interdependent and do not reduce it to an individual condition. `hasInterdependentLine` runs during generation, but check the distribution of generated boards.
4. Review scoring rarity if the family changes `complexity`, and increase `SCORING_VERSION` if published scores would change.
5. Run agent-driven playtests and record the human playtest as an open item.

Promotion changes which boards can be generated for a given seed. Previously stored boards are unaffected because every run persists its full definition.

## Worked example: `all-equal`

`all-equal` requires every card in the line to share one numeric value, such as the same cost.

- `project` reads the numeric attribute.
- `complete` passes when the full line has at most one distinct value.
- `partial` is exact for a single line. The line is feasible only if at least one value is available in every cell.
- `meetsSoFar` keeps partial feedback positive while all placed cards match.
- `fromWitness` proposes the rule for every numeric attribute where the witness line has one shared value.

It stays experimental because it often collapses into an individual condition. A row where every card costs 2 can usually be solved one cell at a time, which fails the interdependence requirement for collective constraints. Promoting it would need generator rules that avoid that case and the validation listed above.

The tests in `apps/api/src/server/three-of-a-kind/collective-extension.test.ts` verify the contract:

- every production family keeps its availability and Normal eligibility
- `deriveLineConstraints` does not emit `all-equal` by default and emits it only on request
- validation, evaluation, local feasibility and `presentLineConstraint` work through the shared registry
- the solver returns SAT with a shared value and UNSAT when the cells have no common value

The real-catalog generation tests in `grid-generator.test.ts` pass unchanged, including the seeded repeat test, which confirms that registering an experimental family does not change generated boards.
