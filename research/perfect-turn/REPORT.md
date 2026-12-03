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
