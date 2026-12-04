# Authoring and certification guide

The optional Kano schema-2 profile is a separate authorized experiment: see RULES.md.
Its three cases bring this collection to the research cap of fifteen; do not add more without
a new owner decision. Use `versionsFor(hero)` rather than assigning legacy `VERSIONS` to Kano.
The optional stack and arcane pool require their own extension tests and complete recertification.

Start with [RULES.md](./RULES.md), `registry.mjs`, `catalog-data.mjs` and
`puzzle.schema.json`. Do not repeat Mission A research for already supported behavior.

## Extension levels

- **A — content only (default):** existing hero/card IDs and mechanics. Edit only author input
  definitions and generated evidence, never the registry/engine. Reuse `puzzle()` in
  `puzzles.mjs`, or supply standalone schema-1 JSON to the validator. Append accepted content
  to `PUZZLES` for collection certification and local play. The engine fingerprint excludes
  this content module intentionally; each puzzle has a separate input fingerprint.
- **B — registry extension:** a new identity/hero composed entirely of implemented primitives.
  Add exact full text and reviewed semantics to `catalog-build.mjs` / `registry.mjs`, record
  class/talent/specialization/format compatibility and focused tests, bump registry version,
  regenerate catalog and all certificates. No central engine edits. If the new behavior does
  not fit existing primitives exactly, it is Level C, not a permissive text match.
- **C — engine extension:** a concrete puzzle needs new semantics (weapons, an item activation,
  own attack reactions, chain-specific boosts, arcane, etc.). Obtain PO scope authorization,
  research only the unresolved behavior, implement and test it in isolation, bump rules/engine
  versions as appropriate and recertify the whole set. Never add speculative mechanics.

## Workflow

1. Pick one tactical lesson, not a card pile. Choose Ira (second-attack modifier) or Dash
   (explicitly declined optional item; Boost cards). State provisional difficulty and why a
   plausible wrong decision loses damage. Do not equate search size with difficulty.
2. Select only `SUPPORTED` identities from `catalog-data.mjs`. Names are not IDs; distinguish
   pitch variants. Unknown/partial cards cannot appear even only as pitch/deck fuel.
3. Define 0–4 hand cards, 0–1 arsenal cards and the complete ordered remaining deck. Allocate
   a unique instance key per physical card and use every key once. Respect the conservative
   two-copy cap. The initial RP/AP values are 0/1; no history, pending buffs or undocumented
   hero item is allowed. Earlier-turn irrelevant zones are outside this explicit projection.
4. Choose `MAXIMUM_DAMAGE` with `threshold:null`, or `MINIMUM_DAMAGE` with a positive integer
   threshold. Never declare a maximum in author input. Copy current `VERSIONS`; derive the
   sorted `requiredMechanics` using the helper, not guesses.
5. Fill the quality block: theme, difficulty, explanation, risk of incorrect decisions,
   `approval:PENDING_PO`. Explain both the decision and its consequence without pretending
   this is owner approval. User-facing reference explanations appear only after Finish.
6. Validate a standalone JSON definition:

   ```sh
   node research/perfect-turn/cli.mjs validate path/to/puzzle.json > /tmp/puzzle-result.json
   ```

   The CLI emits machine-readable results to stdout and a concise line per puzzle to stderr.
   Non-VERIFIED outcomes exit nonzero. INVALID means schema/registry/initial-state/legality
   rejection; UNSOLVABLE means exhaustive failure of a minimum objective; UNKNOWN-INCOMPLETE
   means a state/depth/time limit stopped search. Refine/reduce content or report the limit;
   never relabel a witness as verified optimality. Do not raise limits repeatedly without a
   clear reason. The default is 100,000 states / 10 seconds / one play per tracked card plus
   Finish. Small future tests may call `solve(p, limits)` directly.
7. Inspect the generated traces and terminal scores. Play a suboptimal route and a qualifying
   alternative; validate that the lesson is real, discoverable and fair with public deck
   knowledge. Reference traces demonstrate possibilities, not required player solutions.
8. Compare to existing puzzles. CLI reports card-set Jaccard >=0.7 as a review signal, regardless
   of hero. Also compare decision structure manually: different cards with the same forced
   sequence may still be repetitive. Reject trivial forced lines, missing information,
   misleading descriptions and cosmetic reskins. An introductory puzzle may teach tempo,
   but a library composed only of that pattern fails the quality goal.
9. Append accepted author inputs to `PUZZLES`, then run `cli.mjs certify`, `cli.mjs check`,
   `node --test .../engine.test.mjs`, and the local prototype. Preserve machine evidence;
   do not hand-edit optimums. Source/content changes invalidate certificates. Update the
   intentionally frozen development expectations only for an explained approved correction;
   new independent puzzles should have their own tests/evidence rather than replacing them.
10. Submit hashes, tactical rationale, alternative/wrong lines, solver metrics and human
    playtest observations to the PO. An approval record must reference puzzle/version/input
    hash, implementation hash, reviewer and verdict. Keep it separate from author input and
    technical solver status. Do not change PENDING_PO to APPROVED in generated evidence.
    Mission C performs independent validation and creates four extra Level A puzzles.

## Complete example: ira-02-blue-budget

The complete input is [puzzles/ira-02-blue-budget.json](./puzzles/ira-02-blue-budget.json);
its certificate, full atomic actions/payment choices and up to three reference traces are in
[evidence/certificates.json](./evidence/certificates.json).

Hero Ira; hand Surging Strike red, Leg Tap red, Head Jab blue and Wounding Blow red; no arsenal
or remaining deck. Start AP1/RP0. Pitch Head Jab blue (three resources) to play Surging Strike
(cost2, damage5, Go Again). Play Leg Tap with the remaining resource (damage4+Ira1, Go Again),
then Wounding Blow (damage4). Total **14**, established by exhaustive search, not this narrative.
Leg Tap then Surging Strike is another optimal ordering. Playing Wounding Blow first stops at
four damage; keeping the blue attack means losing a larger paid attack. This is an authoring
example of resource allocation plus tempo, not a new special engine rule.

## Quality rubric (human, not automated certification)

For every puzzle record pass/needs-work for tactical depth, meaningful alternatives, consequence
of an attractive mistake, discoverability, fairness/full information, originality relative to
existing content, rules fidelity, provisional difficulty and educational value. Solver terminal
score gaps and alternative traces are evidence, not an automatic grade. Difficulty remains
provisional until owner playtesting. Technical certification alone must never publish content.

## Phase II authoring (current library)

Use schema **3**, `EXPANDED_VERSIONS`, `PAIRS`, `WEAPONS`, the new entries in `MECHANICS`, and
`phase-2/puzzles.mjs`. The PO confirmed 24–30 **equipped** cases excluding the fifteen frozen
regression fixtures. Twenty-four are implemented; Mission M's four Level A cases would bring
that to 28. Do not exceed 30 or count weaponless fixtures toward the equipped library.

The `phase-2/puzzles.mjs` factory creates explicit instance maps and initial fields. Every
puzzle needs its curated signature weapon, counters/usage and hero usage declared. Fai's
content helper explicitly adds the registered graveyard Flame to author input; the engine
never invents it. Non-Fai initial graveyards and initial tokens are empty. Initial AP/RP remain
1/0. Talents and class/specialization membership are checked independently of the curated pair.
See `phase-2/puzzles/ii-fai-24-retrieve-at-two.json` and its certificate for a complete example.

Level A changes only expanded definitions/wiring and generated `phase-2/` evidence. Do not edit
`phase-1/`, old inputs, old certificates or the original source snapshots. Legacy tests import
`LEGACY_PUZZLES` explicitly; expanded tests iterate `EXPANDED_PUZZLES` without fixed size assumptions.
The server exposes both groups and labels them; Phase II is selected first in the prototype.

Level B adds exact text and existing effects through `phase-2/level-b-card.mjs` / the targeted
catalog generator, compatible hero/weapon metadata and focused tests. The completed experiment
added only Raging Onslaught red, with no engine edit: `phase-2/level-b.json` records INVALID
before, VERIFIED max14 after, and unchanged executable file hashes. Other pitch variants remain
unsupported. A new card requiring reaction windows, Fusion or unbounded resource generation
is Level C and cannot be smuggled through a similar-text match.

Current workflow from repository root:

```sh
node research/perfect-turn/phase-2/catalog-build.mjs
node research/perfect-turn/cli.mjs validate path/to/schema-3-input.json > /tmp/puzzle-result.json
node research/perfect-turn/cli.mjs certify > /tmp/phase-two-certify.json
node research/perfect-turn/cli.mjs check > /tmp/all-profile-check.json
node --test research/perfect-turn/engine.test.mjs research/perfect-turn/kano.test.mjs research/perfect-turn/mission-c/authoring.test.mjs research/perfect-turn/phase-2/engine.test.mjs
node research/perfect-turn/phase-2/quality.mjs
PORT=4191 node research/perfect-turn/serve.mjs
```

`certify` reuses the archived legacy records and writes only expanded inputs/certificates;
`check` freshly reproduces both profiles read-only. Duplicate collection IDs are rejected.
Content/source changes invalidate expanded certificates. Do not edit maximum values manually.
Expanded source hashes and version tuples differ from the frozen legacy implementation hashes.
Quality output supplies sampled complete losing lines, not proof that a first deviation alone
forces that score. Card-overlap signals include intentional equipped revisions of old fixtures;
review equipped-to-equipped pairs separately. Owner playtesting/quality approval remains required.

For a Level C extension, first revisit the documented 20N+20 proof and exact-state key. A new
resource engine, retrieval loop or rule reading omitted history invalidates current assumptions.
Do not raise limits or drop state fields just to turn UNKNOWN-INCOMPLETE into VERIFIED.
Mission M's independent Level A authors must work against the delivered frozen Phase II SHA,
cover at least two new hero/mechanics families, preserve current inputs and record any assistance.
