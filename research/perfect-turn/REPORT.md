# Mission B report — experimental engineering

Current work: [Phase II expanded mechanics](#phase-ii-expanded-mechanics). Earlier sections
are historical evidence and retain their original scope/measurements.

Historical Mission B baseline. See [Mission C](./mission-c/REPORT.md) and the
[bounded correction register](./CORRECTIONS.md) for the integrated twelve-puzzle state.

## Conclusion and scope

**Conditionally feasible for a curated offensive subset.** Eight development puzzles are
technically certified by exhaustive search with one deterministic engine. The implementation
is deliberately small and isolated. This establishes an executable feasibility baseline, not
production readiness, independent rules correctness, a full legal-deck validator or sustainable
content economics. Mission C must independently validate it and author four additional Level A
puzzles before the wider twelve-puzzle research can be called complete.

One Codex implementation session performed this work. No child agent, external rules researcher
or independent reviewer was invoked; no reliable token-use measurement is available. Mission A's
provided conclusions were reused rather than re-researched. Kano was not attempted. The PO
coordinates the separate validation session and decides publication. No push/PR/deploy/merge.

## Focused audit and isolation decision

The repository uses npm workspaces: Next.js 16 Web, Hono API, Prisma/PostgreSQL and shared
TypeScript, with multi-project Vitest tests. Existing catalog access imports
`@flesh-and-blood/cards` and derives card information/art from printing metadata. The raw
`functionalText` field contains complete rules text; names, pitch, cost/power, classes/talents,
`legalHeroes`, `legalFormats` and printings support targeted compatibility checks. Production
catalog adapters may filter entries for their own games, so this experiment reads the package
directly instead of changing them.

Chosen location: **`research/perfect-turn/`**, outside npm's `apps/*` and `packages/*` workspaces.
Browser-compatible ESM supplies one shared engine. Node's built-in test runner, HTTP server and
crypto/performance utilities avoid new dependencies or production config changes; existing npm
installation supplies only the catalog for regeneration. This intentionally separate test
command is documented rather than altering production Vitest discovery. No Next code is changed.

## Targeted compatibility analysis

One programmatic named-family pass examined **19 targeted names**, **47 name/pitch identities**
and **333 printings** represented by those identities. Of the 47 identities: **29 supported**,
**6 partial**, **10 unsupported**, **2 heroes** (validated separately). These are denominators
inside the named subset, not coverage percentages of the entire FAB catalog.

The subset includes Ira/Dash, thirteen supported card families and four deliberate boundary
families. Some variants of Lead the Charge and Nimblism are unsupported because their complete
text differs from the one implemented red variant. `catalog-data.mjs` records reasons, exact
text, mechanics, classifications, hero/format metadata and artwork. The generator fails closed:
keyword occurrence or similar wording cannot silently enable behavior. Raw package metadata
is a snapshot, not a claim about current sanctioned legality; see the explicit partial-state
profile in RULES.md (not historical CC).

## Content-driven mechanics and bounded minimization

The first content case was two attacks (Go Again followed by a finisher), with the hand-derived
3 + (4+Ira1) = 8 reference test. The engine then grew only to support concrete content:

| Capability | Why / development puzzles | Reused interaction; cost / limit |
| --- | --- | --- |
| AP, separate RP, pitch payments | 01 tempo; 02 blue budgeting | Core currency primitives; enumerate all necessary hand pitches, no free pitch |
| Attack resolution, hit events, history/zones | All; 03/07 Snatch | Small event/history records; no opponent or reactions |
| Go Again and Ira second-attack modifier | 01–04 | One AP grant, turn attack counter; no generalized layer system |
| Lead the Charge delayed AP | 03/07 | Makes on-hit drawn cards usable; one delayed counter, also handles non-attack actions |
| Ordered deck draw | 03/04/07 | Shared by hit/attack triggers; no random or unspecified cards |
| ES bottom additional cost + static modes | 04 | Enumeration of bottom/mode/payment, no generalized choice language |
| Nimblism next-eligible power | 04/08 | Small consumable modifier list; no cost modifiers or duration subsystem |
| Optional Boost + turn counter + legality gate | 05–07, especially 06 | Shared banish/top-card check/Go Again; no chain-specific Overblast behavior |
| Arsenal play | 06 | Accommodates four hand cards plus the setup attack; cannot be pitched/bottomed as a hand card |
| Explicit neutralized text | 08 | Two observable no-op events; no opponent simulation |
| Dash setup declaration | 05–08 | Optional item declined, no unused item engine |

Removing pitch loses 02/06; removing Go Again/AP loses nearly all sequencing; removing the
additional-cost/mode/buff primitives removes 04's lesson; removing delayed AP/on-hit draw loses
03/07's meaningful draw decision; removing Boost/counters/gate removes Dash's distinct lesson.
The tiny neutralization handler is needed to recognize complete text on 08 rather than ignore
it. Conversely no weapons, equipment, item activations, generic cost modifiers, reaction windows,
chain-based counters, Intimidate flag or arcane implementation is needed by this set; all were
omitted. This is an empirical sufficient subset, **not a proof of a global minimum**.

## Development results

Each row has a complete materialized input under `puzzles/` and generated technical certificate
with input/implementation hashes, limits, optimum, up to three traces and replay evidence under
`evidence/`. These are eight authored development cases; no four independent puzzles are claimed.

| Puzzle | Hero | Objective | Maximum | States | Provisional difficulty / lesson |
| --- | --- | --- | --- | --- | --- |
| ira-01-finish-last | Ira | MAXIMUM_DAMAGE | 9 | 30 | Introductory: keep finisher last |
| ira-02-blue-budget | Ira | MAXIMUM_DAMAGE | 14 | 64 | Intermediate: pitch allocation |
| ira-03-borrowed-tempo | Ira | MAXIMUM_DAMAGE | 11 | 70 | Intermediate: AP enables on-hit draw |
| ira-04-strike-fork | Ira | MAXIMUM_DAMAGE | 14 | 102 | Intermediate: bottom/mode/buff tradeoff |
| dash-05-mixed-fuel | Dash | MAXIMUM_DAMAGE | 9 | 86 | Intermediate: mixed Boost fuel |
| dash-06-velocity-gate | Dash | MAXIMUM_DAMAGE | 22 | 266 | Advanced: three boosts before payoff |
| dash-07-draw-or-burn | Dash | MAXIMUM_DAMAGE | 13 | 114 | Advanced: draw an attack instead of burning it |
| dash-08-neutralized-pressure | Dash | MINIMUM_DAMAGE >=10 | 13 | 80 | Intermediate: threshold versus optimum; neutralized text |

The last case also has a tested legal **10-damage non-optimal** success route. Optimal trace
counts range 1–10; traces differing only in payment/order are not claimed as distinct strategic
solutions. The near-duplicate card-set indicator (Jaccard >=0.7) reported none; that does not
prove originality. The opening case is intentionally educational, and 05 has equivalent
optional-Boost choices: neither should be mistaken for an advanced puzzle. Human assessment
against the guide's depth/fairness/originality rubric remains PENDING_PO.

## Solver, verification and measured limits

The solver enumerates **all** legal actions using the engine and recursively traverses the
entire tree, including voluntarily ending early. There is no memoization, heuristic pruning or
unsafe equivalence assumption. Every play permanently consumes one unplayed card into chain/
graveyard; pitch cards remain unavailable. Draw/bottom/boost move other cards but cannot retrieve
a played card. Thus at most N plays plus Finish occur for N tracked cards. This establishes a
finite depth bound for this registry, not for possible future retrieval/loop mechanics.

Status distinguishes INVALID (schema/compatibility/state), UNSOLVABLE (complete minimum-objective
failure), UNKNOWN-INCOMPLETE (time/state/depth cutoff) and VERIFIED (complete exhaustive success).
Truncated searches return `maximum:null`, retaining only an explicitly unproven bestFound.
Defaults are 100,000 states / 10 seconds / N+1 depth. Technical certification requires a second
identical solve and deterministic replay of every saved trace. Source and input fingerprints
prevent stale evidence from being served; CLI `check` also recomputes exhaustive results.

Recorded benchmark: Node 24.22.1, Darwin x64 (OS release 25.6.0), **812 states total**;
one-solve times **3.343–15.18 ms** and reference replay **0.0492–0.0743 ms/action** in the
saved run. Process RSS high-water mark **46,908 KiB** includes Node/runtime overhead, not
isolated solver allocations. Timings are machine-specific, not a production SLA. The complete
machine-readable environment/results are in `evidence/benchmark.json`.

Verification performed:

- **21/21 Node tests pass**: hand-derived arithmetic references, valid/invalid payments, AP/RP
  independence, zones, hit/zero damage, delayed/on-hit/attack triggers, hero abilities, choices,
  boost failure/gate, neutralization, unsupported rejection, deterministic replay, all solver
  statuses, two objectives and stale certificates.
- `cli.mjs check`: **8/8 VERIFIED**; regenerated searches/trace metrics match saved evidence.
- Prototype startup: loopback-only server accepts the eight current certificates; browser uses
  real engine actions without optimality search, auth or storage.
- Headless Chrome **158.0.8127.107**, **16/16 UI cases**: all eight at 390/1280px, reference
  actions selectable, correct completed results, reference replay, restart and no horizontal
  overflow. Evidence records all IDs/results. This is not independent human playtesting or a
  full accessibility/artwork-availability audit.
- Catalog regeneration, schema JSON parsing, JavaScript syntax checks and `git diff --check`
  are reproducible local checks. Production tests/builds are not rerun for an isolated research
  directory with no production imports/config changes.

## Remaining risks and recommendation

Proceed to **Mission C**, then owner playtesting. The core can support additional content
without a new engine, but that must be demonstrated by the independently authored four Level A
puzzles. No reviewer verdict or full research completion is claimed here. Freeze these files/
versions at the delivered local SHA; independent corrections require fresh certificates and a
recorded new baseline before further authoring.

Rules limitations are explicit in RULES.md: partial pool compatibility rather than full deck/
reachability proof; no currently legal-CC claim for Dash; no prior-turn relevant effects; limited
transaction windows; no equipment/items/weapon activation or reaction mechanics; no opponent,
arcane, uncontrolled randomness or next-turn objectives. The exact general modal-cost timing
question remains deferred because no supported mode legality depends on payment outcomes.
A future mechanic allowing retrieval or loops invalidates the finite-depth argument and needs
Level C solver review. JSON certificates are reproducibility artifacts, not signed security
proofs; no anti-cheat or production trust boundary is implemented.

Production scope, if the research later passes, should begin with this curated subset, an
explicitly approved format/legality policy and offline certified content. Authentication,
persistence, production integration and polished UX are separate future work, not this spike.

## Separately authorized optional Kano experiment — Level C

**Optional extension, not a condition of the core project's GO recommendation.** This work
starts from corrected twelve-puzzle baseline `0b4088ec4a74189abd48cf706f72e642e205f281`.
The twelve original Ira/Dash inputs, maxima, state/leaf counts and saved action traces remain
unchanged. Their implementation fingerprints are regenerated because the implementation and
registry now also contain the opt-in Kano profile. No production code or existing puzzle was
redesigned. The extended registry/engine has not been independently reviewed in this turn;
PO playtesting and any review remain separate.

### Concrete scope and architecture impact

Three optional puzzles were achieved with four exact-text Wizard families: Zap, Scalding Rain,
Voltic Bolt and Aether Flare (all three pitch variants). Their costs and text come directly
from pinned `functionalText`. Kano, Dracai of Aether uses its complete optional top-card ability;
no equipment, other hero, actual instant card or general Wizard simulator was added.
Targeted catalog totals are now 25 names, 61 identities, 409 printings and 41 supported card
identities; those are subset denominators, not whole-catalog coverage. Old entries are retained.

- Added `kano-engine.mjs` with explicit card/ability layers, top-first resolution, priority
  choices, three-resource activation, optional look/banish and per-instance instant permission.
  `engine.mjs` dispatches only the opt-in Kano profile to this timing path; Ira/Dash keep their
  original atomic transactions. The existing payment enumeration and authoritative engine
  entry points are reused; there is no puzzle-specific resolver.
- Added a separate arcane damage pool and a shared `totalDamage` function for objectives,
  search/certificate replay and UI. Spell damage never produces an attack hit.
- Added Aether Flare's next-card replacement. Bonuses attach when a qualifying card is
  announced; resolving Flare later cannot alter an older pending spell. Actual amplified
  damage determines the next bonus. Pending bonuses can stack additively.
- Versioned the experimental profile separately (schema 2 / engine and registry 0.2.0), keeping
  schema-1 legacy input tuples accepted unchanged. Updated schema, registry, certificate
  validation, static file serving and the prototype's action/stack/permission/damage display.
- Extended the solver's finite depth argument to 4N+1 for this allowlist. There is still no
  deduplication or heuristic pruning. Search cutoffs remain UNKNOWN-INCOMPLETE, never optimal.

The two targeted official-rule searches confirmed the specific instant/AP and layer/announcement
boundaries; source references and classifications are in the new Kano section of RULES.md.
All accepted hero/card abilities are ACTIVE. The abstract opposing damage destination and
absence of intervening opposing choices are ASSUMED. Opposing Arcane Barrier/prevention is
NEUTRALIZED by the profile. Aether Wildfire, physical combat/generic utility within the Kano
profile, opposing turns, equipment, draw/search/retrieval, other Wizard text and uncontrolled
randomness are UNSUPPORTED. Unknown text cannot enter even as pitch/deck material.

### Solver-generated results and lessons

| Optional puzzle | Objective | Maximum | States / leaves | Lesson and hand-derived witness |
| --- | --- | ---: | --- | --- |
| kano-13-beyond-one-action | MAXIMUM_DAMAGE | 8 | 2,759 / 846 | Spend the normal action on red Zap, then activate Kano with two blue pitches for red/yellow Zaps: 3+3+2 |
| kano-14-flare-cascade | MAXIMUM_DAMAGE | 18 | 47,021 / 14,088 | First Flare 3, amplified second Flare 6, then amplified Zap 9; resolve each amplifier before the next announcement |
| kano-15-bank-the-permission | MAXIMUM_DAMAGE | 14 | 29,303 / 9,322 | Bank blue Flare permission, resolve red Flare first, then blue Flare, then normal Zap: 3+4+7. Banish order need not be play order |

Full authoritative maxima, traces, limits, hashes and two-search deterministic checks are in
`evidence/certificates.json`; no maximum is accepted from the above arithmetic alone. The
common-card Jaccard signal flags 14/15 at **5/6** overlap. They exercise different decisions
(equal-amplifier chaining versus reordering unequal amplifiers), but the overlap is deliberately
reported for human quality review rather than hidden or treated as automatic approval.
Difficulty is provisional. No further puzzles are added: the research cap is fifteen.

### Verification and measured cost

- **39/39 Node tests**, including the complete corrected core suite, Mission C authoring tests
  and ten optional tests. Cover AP0 responses, non-instant hand restrictions, LIFO resolution,
  look-at-resolution, decline/empty/non-qualifying top, resource payments, consumed permissions,
  announcement-time amplification, additive pending buffs, summed damage objectives,
  unsupported content/version rejection and unchanged twelve-puzzle fingerprints/traces.
- `cli.mjs check`: **15/15 VERIFIED**, including all **12/12** earlier results unchanged:
  9,14,11,14,9,22,13,13,16,16,17,13. Reference traces replay and fresh exhaustive metrics match.
- Prototype at loopback port 4185; Chrome **30/30** cases across all fifteen puzzles at
  390/1280px, selecting real actions, completing, replaying and restarting without overflow.
- Saved optional benchmark (`evidence/kano-benchmark.json`): 79,083 optional states total,
  individual search times **179.924 / 2,634.575 / 1,673.863 ms** on the recorded Node/Darwin
  environment. Reference replay is 0.0519–0.1046 ms/action. Timing includes machine variation;
  certification runs each exhaustive search twice. Gameplay itself performs no search.

The larger search tree is a real cost of explicit timing/payment permutations: the most complex
optional case is far larger than any core case, while still below the existing 100,000-state /
10-second limits in this run. The branch adds a small isolated timing module rather than a
full priority/combat rewrite, but it is materially more complex than the two-core-hero engine.
Do not expand into Wizard deck search, draw/recursion, opposing-turn replacements or equipment
without another concrete scoped Level C decision; those invalidate the present termination/
timing assumptions. Optional prototype feasibility is positive within this narrow scope;
production inclusion is deferred to the PO and independent validation. The core project's
recommendation remains based on its own twelve-puzzle evidence, independently of this extension.

## Phase II expanded mechanics

Engineering delivery for Missions D–L, based on PR #34 head
`7874c339487ce7479366847589299ae925ff34dd`, worktree `/tmp/rathe-perfect-turn-2`, branch
`research/perfect-turn-expanded-mechanics`. One implementation session; no delegated agent,
independent author or reviewer was invoked. The supplied D–H rules report and Phase I evidence
were reused; no full-repo audit, full-catalog classification or repeated external investigation
was performed. No reliable token accounting is available. No production changes/publication.

### Scope and status

**24 technically certified equipped puzzles plus 15 untouched regression fixtures.** The PO
explicitly confirmed this counting policy and Lightning triggering from hand **and arsenal**,
never a weapon. The indicative distribution is met with 4 Ira, 4 Dash, 5 Fai, 4 Aurora, 4 Briar
and 3 Kano. The four independent Level A cases are deliberately not authored here: Mission M
can take the equipped count from 24 to 28, below the 30 cap. Difficulty and quality remain
PENDING_PO. No independent Phase II verdict or completed whole-phase acceptance is claimed.

Baseline reproduction before edits: **39/39 tests and 15/15 original certificates**. The
baseline's seven runtime/profile files were then copied byte-for-byte to `phase-1/`; preserved
certificate hashes still bind that executable implementation. Old author inputs/certificate
files are not rewritten or recertified. `certify` writes only expanded records and materialized
schema-3 inputs; `check` freshly reproduces both profiles read-only. The public entry points
dispatch by profile. Legacy tests now explicitly target `LEGACY_PUZZLES`; new collection tests
are dynamic and check every expanded reference. This compatibility boundary is necessary to
preserve immutable original fingerprints, rather than relabel old certificates as current.

### Hero / weapon / evidence matrix

| Hero | Curated weapon | Complete offensive coverage | Cases | Independent status / candidate recommendation |
| --- | --- | --- | ---: | --- |
| Ira | Edge of Autumn | Turn-wide second attack includes weapons; once-per-turn costed Go Again attack; card-only buffs skip weapon | 4 | Old core reviewed in Phase I; new weapon awaits M. Core expanded candidate |
| Dash | Teklo Plasma Pistol | Explicit initial steam, independent repeatable load/shot actions, AP/resource tradeoffs and Boost. Optional setup item explicitly declined | 4 | New weapon awaits M. Core expanded candidate |
| Fai | Searing Emberblade | Current Draconic links/self-counting, floored instant retrieval, real graveyard Flame, Rupture and competing Flame additional cost | 5 | Awaiting M. Core expanded candidate |
| Aurora | Star Fall | Played-Lightning gate, costed once instant, Lightning token consumption and conditional weapon power/Go Again | 4 | Awaiting M. Shared Runeblade candidate |
| Briar | Rosetta Thorn | Second non-attack trigger, first attack-action damage Earth creation, mixed-damage weapon gate | 4 | Awaiting M, specifically Earth errata scope. Shared Runeblade candidate |
| Kano | Crucible of Aetherweave | Existing layers/permissions plus costed once-per-turn instant next-card +1; Flare composition | 3 | Existing optional extension had no recorded independent verdict; both it and Crucible await M. Conditional candidate |

All six pairs match package hero/class/talent metadata. Rosetta and Star Fall are not exclusive;
the split is deliberately curatorial. This remains partial Open-style compatibility, not a
complete legal-deck or initial-state reachability proof. Source metadata is catalog 3.6.239,
`functionalText`; the new named subset is 22 names, 36 identities, 206 printings, 33 supported
entries. Those are Phase II subset counts, not whole-catalog percentages; weapons/heroes/tokens
are included, and unimplemented Raging variants/Induction Chamber remain explicitly unsupported.

### Mechanics value and architecture

| Family | Heroes / weapons | Reuse and content value | Incremental cost / limit |
| --- | --- | --- | --- |
| Equipped activation, costs, usage | All six weapons; Edge establishes the primitive first | Existing AP/RP/pitch and attack calculation; weapon-before-finisher versus deliberately skipping a weapon | One slot and distinct weapon action; no generic equipment engine |
| Steam / repeated abilities | Dash / Pistol | Load/Boost/fire sequencing and explicit starting-counter budgets | Counter 0/1, separate load and shot. Loaded load is a legal paid no-op; no reaction support |
| Real chain / graveyard | Fai / Emberblade | Existing zones, attacks, costs; three discounted/free-retrieval cases and self-count/closing decisions | Ordered controlled links separate from turn attack counts; exactly one hero retrieval; no general recursion |
| Additional cost / Rupture | Fai cards | Existing optional-cost/Go Again pattern; Flame can be retrieved, attack, return on closure and then pay Burn Away | Specific reviewed effects, not full Draconic pool or a rules DSL |
| Played history / tokens | Aurora + Briar / Star Fall + Rosetta | Shared card-type/talent flags and one token family | Aurora adds a gate/2-RP once ability; Briar marginally adds exact-second count and first-damage flag, not a second engine |
| Mixed damage / card-only effects | Briar and Aurora | Shared physical/arcane totals; next-hit, draw and arsenal semantics build tactical choices | Earth defense neutralized with observable creation; token never consumed by weapon |
| Crucible / instant layer | Kano | Existing activation stack, payment, next-card amplification | One once flag and a +1 layer; no new general instant primitive |
| Termination / exact-state merging | Expanded solver | Handles non-card-consuming actions and one real retrieval | Proven bound, full future-state key; no heuristic pruning. State counts differ in meaning from legacy trace counts |

Support **both Aurora and Briar** at the engineering gate: their shared tokens/history machinery
makes the marginal code small, while the costed activation versus automatic exact-second trigger
creates different sequencing constraints. This is implementation feasibility, not production
approval. The strongest low-complexity candidate remains core Ira/Dash/Fai; adding the two
Runeblades is supported by shared-code evidence. Full-six inclusion additionally needs the
separate Kano timing review and human quality approval. Do not select a roster just by catalog size.

The expanded solver's complete state key retains zones, weapon/hero usage, token identities,
current chain, played flags, resources/AP, damage, buffs and pending layers/permissions. Only
append-only event history is omitted, because no rule reads it. It detects active-path cycles
and returns UNKNOWN-INCOMPLETE on cycles or execution budgets; it never treats depth cutoff as
optimality. RULES.md gives the derived 20N+20 bound including finite RP-funded reloads, AP-funded
shots, once-only retrieval, resolutions and explicit free closures. The Phase I search path
and its proof/metrics are preserved. Representative optima now count states, not all action orders.

### Equipped certified library

| ID | Hero / weapon | Objective | Difficulty (provisional) | Required mechanics / lesson | Maximum | Status |
| --- | --- | --- | --- | --- | ---: | --- |
| ii-ira-16-weapon-before-finisher | Ira / Edge | MAX | intermediate | Weapon before the last AP | 13 | VERIFIED |
| ii-ira-17-leave-the-sword | Ira / Edge | MAX | intermediate | An available weapon is not free damage | 14 | VERIFIED |
| ii-ira-18-borrow-after-snatch | Ira / Edge | MAX | intermediate | Draw, then weave in the sword | 13 | VERIFIED |
| ii-ira-19-heavy-option | Ira / Edge | MAX | intermediate | A heavy finisher competes with the sword | 14 | VERIFIED |
| ii-dash-20-load-boost-fire | Dash / Pistol | MAX | intermediate | Load, Boost, fire, reload | 13 | VERIFIED |
| ii-dash-21-loaded-budget | Dash / Pistol | MAX | intermediate | Initial steam changes the budget | 14 | VERIFIED |
| ii-dash-22-velocity-or-pistol | Dash / Pistol | MAX | intermediate | Choose the last action | 22 | VERIFIED |
| ii-dash-23-bank-extra-actions | Dash / Pistol | MAX | intermediate | Shots consume AP, loads consume resources | 10 | VERIFIED |
| ii-fai-24-retrieve-at-two | Fai / Emberblade | MAX | intermediate | Retrieve after building links | 14 | VERIFIED |
| ii-fai-25-free-at-three | Fai / Emberblade | MAX | intermediate | Three links make retrieval free | 12 | VERIFIED |
| ii-fai-26-burn-or-retrieve | Fai / Emberblade | MAX | intermediate | One graveyard Flame, two competing uses | 15 | VERIFIED |
| ii-fai-27-rupture-link | Fai / Emberblade | MAX | advanced | The retrieved Flame is a cheap chain link | 14 | VERIFIED |
| ii-fai-28-flame-before-sword | Fai / Emberblade | MAX | intermediate | Zero damage can still make a link | 11 | VERIFIED |
| ii-aurora-29-arsenal-start | Aurora / Star Fall | MAX | intermediate | Arsenal tempo opens the hero gate | 16 | VERIFIED |
| ii-aurora-30-pay-hero-or-card | Aurora / Star Fall | MAX | intermediate | Hero activation competes for resources | 10 | VERIFIED |
| ii-aurora-31-charged-draw | Aurora / Star Fall | MAX | intermediate | Arsenal draw changes the hand budget | 14 | VERIFIED |
| ii-aurora-32-one-token-two-finishers | Aurora / Star Fall | MAX | intermediate | One token cannot cover two cards | 12 | VERIFIED |
| ii-briar-33-second-non-attack | Briar / Rosetta | MAX | intermediate | Play both non-attacks before the payoff | 15 | VERIFIED |
| ii-briar-34-history-before-thorn | Briar / Rosetta | MAX | intermediate | Weapon damage depends on card history | 13 | VERIFIED |
| ii-briar-35-earth-is-observable | Briar / Rosetta | MIN 12 | intermediate | Mixed damage and one Earth creation | 13 | VERIFIED |
| ii-briar-36-play-not-pitch | Briar / Rosetta | MAX | intermediate | Pitching a non-attack does not advance the trigger | 15 | VERIFIED |
| ii-kano-37-crucible-or-look | Kano / Crucible | MAX | intermediate | Amplifier versus another activation | 8 | VERIFIED |
| ii-kano-38-amplify-flare | Kano / Crucible | MAX | advanced | Amplify the amplifier | 11 | VERIFIED |
| ii-kano-39-stack-before-amplify | Kano / Crucible | MAX | advanced | A pending spell cannot gain a later next-card bonus | 13 | VERIFIED |

The exact sorted mechanics IDs, complete states, limits/hashes and reproducible traces are in
`phase-2/puzzles/*.json` and `phase-2/certificates.json`. The short lesson column is for scanning;
it does not replace the per-input mechanics declarations.

### Verification, benchmarks and authoring experiments

- Full native suite: **65/65 tests** (39 preserved tests plus 26 expansion tests). The 26-case
  subset was rerun after strengthening the live Level B file-hash assertion and passed again.
- All-profile `cli.mjs check`: **39/39 VERIFIED** = 15 original + 24 equipped, with complete
  searches and deterministic reference replay. Original maxima remain
  **9,14,11,14,9,22,13,13,16,16,17,13,8,18,14**. Original certificate/input bytes and source
  snapshots are compared directly with the baseline Git object, not merely with remembered numbers.
- Browser: **78/78 cases**, all 39 at 390/1280px, legal reference actions, completion, replay,
  restart, reset weapon/hero usage/tokens/chain and no overflow. The same existing prototype
  now displays weapon costs/counters, hero usage, played history, current controlled links,
  tokens, graveyard and split/total damage. Local address **http://127.0.0.1:4191**. Port 4190
  was rejected by fetch/browser's reserved-port policy; the fresh instance was moved to 4191,
  without touching other running instances.
- Measured expanded workload: **57,514 unique states** and
  **39,377 exact-state revisits**, individual solve times
  **21.304–1553.068 ms**. This is a
  small offline authoring workload, not runtime gameplay search. The 15 legacy tree workloads
  explore 82,159 states; they are different puzzle inputs, so the
  count comparison is not an apples-to-apples algorithm speedup claim.
- Benchmark environment: Node v24.22.1, darwin
  x64, OS 25.6.0; process RSS high-water
  **219,256 KiB** includes runtime and all workloads, not isolated solver allocation.
  Machine-specific timings are supporting evidence, not a production SLA.
- Reused Mission C's engine-independent checker unchanged; it remains historical independent
  evidence for its small Phase I cases, not an independent validation of the extension.

Evidence: `phase-2/tests.txt`, `new-tests.txt`, `baseline-tests.txt`, `check-summary.json`,
`browser.json`, `benchmark.json`, `quality.json`, `quality-signals.json`, `level-b.json` and
`certificates.json`. Original reports/evidence remain under `mission-c/` and `evidence/`.

**Level B result:** one new exact identity, Raging Onslaught red, changed from INVALID to
VERIFIED (max14) using only a reviewed blank-text registry definition and content. Executable
engine/validation/payment/solver files were hashed before and after and remain byte-identical;
the live test rechecks those hashes. Existing printed cost/power execution required no new
handler. Registry/input/source fingerprints force fresh expanded certificates. Other variants
remain unsupported rather than being enabled by name alone. This is a bounded internal Level B
experiment, not the separate independent Level A experiment.

For each equipped puzzle, the bounded quality tool records a complete legal losing-line
witness and its damage relative to the objective, plus reference weapon/hero activation and
observable token events. These are whole-line witnesses, **not** proofs that their first
mistake alone forces a loss. Best-state counts and overlap signals do not certify quality.
Four equipped-to-equipped card-overlap pairs are flagged: Dash20/21, Dash20/23, Dash21/23 and
Aurora30/Briar36. They intentionally test load/AP budgets or differing hero triggers, but human
review should reject any that feel repetitive. Equipped revisions sharing an old fixture's
hand are separately flagged across the two collections. Briar35 is explicitly an educational
mixed-damage/neutralized-Earth case, not evidence that a defensive token changes offense.

### Limits, review targets and recommendation

ACTIVE mechanics are costs, weapons, counters, current-chain semantics, real once-only Flame
retrieval, explicit tokens, played histories, triggered mixed damage, and Crucible's reused
instant replacement. ASSUMED boundaries are the public deterministic partial-state projection,
unopposed target, commuting selected physical windows and the errata-backed per-turn Earth
scope. Earth defense and absent opposing restrictions/prevention are NEUTRALIZED with observable
events. Generic equipment, Induction Chamber/reactions, Fusion, multi-turn effects, unknown
abilities and broader pools remain UNSUPPORTED. Full-layer combat, legal-deck construction and
reachable prior-game history are not claimed. Exact profile details are in RULES.md.

The important independent targets are: Fai floor/self-count/closure and reuse of a real Flame;
Lightning hand/arsenal versus weapon triggers; the difference between card plays and weapon
abilities; Briar's omitted literal "each turn" and first arcane damage from an attack action;
Pistol loaded-no-op legality and AP budget; physical-window commutation; exact-state equivalence
and finite-bound proof; and the existing Kano timing plus Crucible. No reviewer verdict is
manufactured from the implementation's tests.

Broader research outcome at this engineering handoff: **FURTHER TARGETED RESEARCH REQUIRED**.
Missions D–L are implemented; Mission M, its four fresh Level A inputs across at least two new
families, independent review and owner playtesting are intentionally pending with the PO.
After those, a Core Expanded MVP is the lowest-risk roster; Runeblade Expanded MVP adds both
heroes with small shared-code cost; Full Expanded MVP additionally requires Kano's independent
confirmation and quality decision. Do not label any as production-approved at this point.
Growing toward 50 content cases using Level A appears plausible but is an estimate: independent
authoring must demonstrate it, and the finite supported registry bounds future diversity.

The next production steps, if the PO later chooses GO, are an explicit format/legality policy,
approved curated content and isolated runtime integration. Authentication, persistence, public
routes, leaderboards, generic equipment and broader simulations remain separate future scope.
No push, PR creation, merge, deploy or review request was performed in this task. The PO records
the delivered local SHA, freezes this source and coordinates Mission M; no independent cases
were silently counted toward the delivered 24.
