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

## Phase II override for newly equipped content

The original fifteen-case cap above was the Phase I budget. Current Phase II scope is 24–30
**equipped** puzzles plus the preserved fifteen regression fixtures, as explicitly confirmed by
the PO. There are currently 24 equipped definitions; four Mission M authoring cases would make
28. Do not count the frozen fixtures toward this target or modify them.

Read the Phase II sections of RULES.md, REPORT.md and AUTHORING.md, `phase-2/card-specs.mjs`,
`phase-2/level-b-card.mjs`, `phase-2/puzzles.mjs`, and `phase-2/certificates.json`. Default Level A
may now use Ira/Edge, Dash/Pistol, Fai/Emberblade, Aurora/Star Fall, Briar/Rosetta and the
conditional Kano/Crucible profile. Use schema3/EXPANDED_VERSIONS, exact signature pair and all
explicit initial fields. Every Fai case has exactly one registered Flame initially in graveyard.
Keep token, instant, current-chain and turn-counter distinctions; never consume Lightning on a
weapon. Earth creation is observable despite its neutralized defense. Briar's per-turn Earth
scope and Kano/physical timing boundaries remain named independent-review targets.

For Mission M create four cases across at least two new heroes/mechanics, changing only Level A
content/wiring and generated expanded evidence. No engine/registry changes, old fixture edits,
new generic equipment, Fusion, Induction Chamber or broader card pools. Use the current guide's
four-file test command, read-only all-profile `cli check`, quality witness tool and prototype.
Record attempts/rejections, concrete losing lines, originality concerns and ambiguities. Do not
claim independent approval by passing the author's tests. No push, PR, merge or deploy.

## Phase III addendum for the next author

Use `pt-roster-0.4` schema 4 and read RULES.md's Phase III section, `ROSTER_WEAPONS`,
`phase-3/catalog-data.mjs`, and a complete `phase-3/puzzles/*.json` before authoring. Preserve all
43 frozen baseline fixtures and certificates. Use only the exact selected hero variants;
Oldhim and Reprise are excluded. Stay within the assigned Level A/B/C scope. For a Level A
assignment do not modify engines, registries, schema, validators or certificates of existing
puzzles. Return complete new JSON inputs, reproducible `cli.mjs validate path.json` evidence,
solver-derived maxima and traces, an explained competing line, classification coverage and
known limitations. Stop if a needed ability is unsupported; do not approximate it silently.
Remember effective Kayo discard power, real Gold/item UIDs, per-weapon use, Might's next-turn
boundary, Terra's explicit pre-Finish assumption and Uzuri's isolated real reaction/replacement
window. Do not invent free discard or current-turn Might bonuses. Independent review and
quality approval belong to the PO; a technical certificate is not approval or production GO.

## Optional MAXIMUM_VALUE scope

If explicitly assigned value content, read RULES.md's `pt-value-0.1` section and use
`value/puzzle.schema.json` and `VALUE_VERSIONS`. Only Terra and the existing actions are
supported. Score actual damage once plus versioned gross-generated Might/Gold/Cog credits;
never estimate future damage, treat pitch as discard, credit initial tokens or add own-life/RP
valuation. No Inertia or Bloodroot Pox. Explain a genuine decision with a same-state damage-only
comparison. Certify only authorized new content using the combined CLI; never edit or
recertify the 68 damage inputs. Report value and damage separately with token counts. Any
weight/profile change or new family requires PO scope and new value certification. The current
experiment deliberately contains exactly one canonical Terra case.

## Infect / Bloodrot update

Arakni now has a compatible on-hit value source: Infect, in schema6's isolated registry. The
historical "no source" finding was limited to the old registered subset and must not be repeated
as a whole-catalog conclusion. Read the latest RULES/CORRECTIONS, `value-infect/registry.mjs`
and `value-infect/puzzle.schema.json`. Preserve all69 earlier inputs/proofs. Only Arakni and
explicit `bloodrot-no-payment` are enabled; real opponent-controlled Bloodrot earns two assumed
future-value points on each positive Infect hit, never two immediate damage too. Do not invent
opponent state or pay/resolve the token during our Finish. Version0.2 retains old marker weights1.
The new canonical example sacrifices one immediate damage for greater total value. Future
cards require full-text review and PO scope; do not generalize this into opponent simulation.

## Initial-token damage content

For explicitly assigned setup-asset content read the schema7 RULES section and use
`initial-tokens/puzzle.schema.json`. Declare `initialTokens` with canonical type/count entries;
never also use `initial.tokens`. Gold is currently eligible across the seven supported heroes,
max2 starting tokens; unknown types and unresolved initial Might/Cog startup effects are
unsupported. Expansion must not create draw history, AP/RP, discount or creation credit.
Keep the real chain Gold pay2/destroy/draw → Kassai successful-draw condition → Sword discount.
Do not grant the discount directly to Gold. Use the independently once-only Sabers and real
Go Again effects. The new example uses two existing red Driving Blades, interleaved with the
two Swords to preserve a final attack. This is damage content, not a value objective or a
request to implement reactions/Sellsword tokens. Preserve all70 earlier inputs/certificates.
