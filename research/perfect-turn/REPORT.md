# Mission B report — experimental engineering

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
