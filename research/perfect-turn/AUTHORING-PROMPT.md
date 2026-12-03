# Reusable Perfect Turn content-agent assignment

Create **{COUNT: default 1}** experimental puzzles for **{HERO_OR_CLASS: Ira, Dash or the explicitly authorized optional Kano profile}**,
with **{DIFFICULTY: intermediate}**, **{THEME}**, **{OBJECTIVE_TYPE: MAXIMUM_DAMAGE}**,
and **{EXTENSION_LEVEL: A}**. Work only in the assigned research worktree. The owner supplies
any minimum thresholds. No production integration, push, PR, merge or deployment is authorized.

Before creating content, read `research/perfect-turn/README.md`, `RULES.md`, `AUTHORING.md`,
`puzzle.schema.json`, `registry.mjs` and the supported entries in `catalog-data.mjs`. Use
`puzzles/ira-02-blue-budget.json` and its generated certificate as a complete example.
These are the established rules/versions; do not repeat the original research or classify
an entire catalog. Read `REPORT.md` for existing themes and limits.

Default Level A: modify only new author content, collection wiring in `puzzles.mjs` and
regenerated evidence. Do not modify engine, solver, validator, schema, mechanics/card/hero
registries or existing puzzle behavior. Use existing `SUPPORTED` exact identities, including
pitch variants; no unknown behavior can be silently ignored. Respect explicit ACTIVE,
ASSUMED, NEUTRALIZED and UNSUPPORTED classifications and the Open partial-state compatibility
limits. Dash's optional starting item must remain explicitly declined.

Create complete schema-1 inputs with unique instances, public ordered remaining deck, legal
hand/arsenal sizes, current version tuple, derived required mechanics and a quality rationale.
Never write an author's asserted optimum. Choose strategic decisions with a plausible losing
alternative and a distinct lesson; reject forced, unfair or cosmetic variants. If a card or
mechanic is unavailable at the authorized level, report the blocker and propose existing
supported alternatives. Do not expand the engine to force the requested theme.

Run `node research/perfect-turn/cli.mjs validate YOUR_FILE.json`, inspect all diagnostics and
exhaustive results, then integrate accepted content and run `cli.mjs certify`, `cli.mjs check`
and `node --test research/perfect-turn/engine.test.mjs`. Use the local prototype to play it.
Only VERIFIED complete searches with matching input/implementation fingerprints and successful
deterministic reference replays qualify technically. INVALID, UNSOLVABLE and
UNKNOWN-INCOMPLETE do not qualify. Do not reinterpret a cutoff as an optimum.

Keep technical certification and PO/independent quality approval separate. Do not publish
uncertified/unapproved content. For Level B/C requests, follow the explicit guide and obtain
scope authorization before behavior changes; each such change requires focused research/tests
and full recertification. No speculative extensions, arcane/Kano outside the documented optional schema-2 profile,
opponent simulation or next-turn objectives. The collection already has fifteen cases; do not
exceed that research cap without an explicit new owner decision.

Deliver attempted/accepted/rejected counts, complete inputs, exact hashes/versions, solver
maxima and limits/times/states, reproducible traces, qualifying alternatives and wrong-line
consequences, quality assessment/difficulty assumptions, documentation ambiguities and needed
assistance. State whether any registry/engine changes were needed. Stop at the requested count;
for Mission C specifically create four distinct Level A puzzles against the recorded frozen
implementation and preserve all eight development cases.
