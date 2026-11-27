# Three of a Kind — authoritative design handoff

**Every card has its place.**

**APPROVED AND FROZEN — 2026-11-26.** The owner explicitly approved candidate `fd0a4d8a662e4c0fb281bc867730e8628d64e0bb`, including the documented AF-1 asset limitation. [FREEZE.md](FREEZE.md) and [freeze.json](freeze.json) record the final approval, immutable artifact hashes and preserved production validation requirements. This is the visual and experiential contract for the separately authorized implementation phase; production implementation has not begun.

## Authority and package order

1. Approved product requirements in the original Design Master Prompt and subsequent explicit owner instructions.
2. Final owner approval in [FREEZE.md](FREEZE.md) / [freeze.json](freeze.json), followed by historical approvals in [decisions.md](decisions.md). Pre-freeze status wording in the preserved candidate snapshot is superseded by this explicit freeze record.
3. This entrypoint, [specification.md](specification.md), [state-matrix.md](state-matrix.md), [decisions.md](decisions.md) and [acceptance.md](acceptance.md): the approved, frozen design contract.
4. [assets/README.md](assets/README.md): exact asset usage/status, including disclosed limitations. A filename or large image is not evidence of production readiness.
5. [platform-comparison.md](platform-comparison.md): current cross-minigame references, faithful hub/profile treatment and justified deviations.
6. [validation.md](validation.md), `release.json` and candidate screenshot/evidence manifests and the final independent review: evidence of what was actually inspected, at which revision and viewport.
7. The interactive prototype and fixtures: demonstrations of the contract, not production behavior or a replacement for approved rules.

When an incidental fixture conflicts with an approved rule, the rule wins. Engineering must request the smallest necessary clarification for a genuine conflict rather than treating prototype code as permission to redesign. Historical audits/reviews retain their original findings; their initial status labels do not override the reconciled candidate documents.

## What engineering must preserve

The supplied Ranger identity; forest/emerald, aged silver and ivory emphasis; familiar platform navigation/hierarchy; artwork-led condition grid; canonical-name uniqueness; name-only three-character search; immediate pitch actions; visible reserve and costs; distinct invalid-answer/deadlock states; corrections and free previews; read-only final board; optional historical penalty breakdown; responsive condition inspection; accessible text equivalents. Detailed contracts are in the specification/state matrix.

## What remains configurable

The sample 3,000 reserve, 200 nominal error and 100 nominal correction are illustrative. Production score tiers, difficulty calibration, assistance availability, candidate values and catalog-supported condition categories are engineering configuration, provided the approved UX and error>correction relationship are preserved. The prototype's bounded 28-name deck and static memberships are not a production catalog restriction.

## What engineering owns

Condition Engine, solver, generation/service, persistent board pool, fingerprinting/revalidation, snapshot persistence, schemas/migrations, API contracts, authentication/authorization, security, idempotency, scoring calibration, production recovery, statistics/ranking persistence and operational performance. No such production capability has been delivered by this design phase.

Do not promote the scenario selector, fake session control, static solutions, scripted deadlock marker, fixed account data, artificial delays or fixture search into production gameplay. Existing Button/Input/Panel and font variables are reusable. Game-specific presentation can be adapted to production state/data after freeze; it is not production-ready logic.

## Efficient owner walkthrough

1. Open [prototype-access.md](prototype-access.md); inspect the real hub composition and new entry, then the Codex profile context.
2. Configure a 3×3 Normal grid, place Three of a Kind in the Ranger/Pitch 1 cell and inspect its free preview/correction actions.
3. Use review scenarios for one-condition failure, both-condition failure, valid-but-deadlocked placement and recovery. Verify that the board and charges remain understandable.
4. Inspect a populated 5×5 at 320/390px, long conditions/names, pitch actions, failure detail and full-card preview. Review larger sizes independently.
5. Inspect victory, defeat, abandonment, Perfect Grid, coherent historical result and penalty breakdown, including nominal/actual depletion accounting.
6. Inspect leaderboard loading/error/empty/unranked/shared ties, segmented archive records and protected practice entry.
7. Review assets, validation limitations and independent findings. Final approval must state the candidate revision and any accepted limitations.

## Delivery and revision identity

Branch: `design/three-of-a-kind`. Initial design base: `1cd93b8a0090afcf57302f65f2664d9f23f19658`. The current candidate commit, latest-main compatibility, source/screenshot pins and actual push outcome belong in [validation.md](validation.md) and `docs/STATUS.md`; never infer successful publication from a local commit. No separate design PR, merge, deployment or production implementation is authorized.

## Known boundaries

The prototype is a local, dev-only communication artifact. Its real cards have pinned metadata/provenance; its board matching, global status, records and failures are simulated. Physical mobile/OS keyboard and assistive-technology checks are only claimed if recorded as performed. Remaining unavailable testing is an explicit production acceptance requirement. Asset-generation limits must remain visible and must not be disguised as approved final source artwork.
