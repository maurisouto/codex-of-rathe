# Mission C — independent validation and Level A authoring

## Verdict and baseline

**CHANGES REQUIRED** for the authoring/validation framework. No reviewed issue invalidates the
eight development puzzle outcomes. The supported offensive rules subset and the reviewed
solver results agree with independent checks. Schema rejection and collection-extension
regressions need correction before the complete framework can be approved.

Reviewer: Codex, independent of Mission B implementation. Frozen baseline:
`edb7c490c9653052cf4a247990deb04475fe99ab`, branch `research/perfect-turn-feasibility`,
worktree `/tmp/rathe-perfect-turn`. This session used no delegated agents and requested no
author assistance. Read the owner prompt, Mission A report, Mission B REPORT/README and
authoring artifacts. No reliable token accounting is available.

All fourteen checked implementation, registry, schema, rules, guide and tooling files remain
byte-identical to the baseline; see [freeze-check.json](./freeze-check.json). Edits consist of
four puzzle inputs, content collection wiring, generated certificates and Mission C evidence.
No engine, registry, solver, validator, schema, original test or production code was changed.
No commit, push, PR, merge or deployment was performed.

## Findings

1. **P2: the validator certifies an input rejected by its declared schema.**
   `engine.mjs:7` runs the ID regexp without checking `typeof p.id`. Replacing an existing
   puzzle's ID with the number `9` yields `validate(p) === []` and `certify(p).status ===
   'VERIFIED'`; `puzzle.schema.json` requires a string. Generated evidence therefore does
   not establish schema correctness. Add strict type validation and rejection regressions.
2. **P2: malformed hero IDs can crash validation.** `engine.mjs:9-10` indexes plain objects
   without own-property checks. `hero: 'constructor'` resolves inherited properties and
   throws `Cannot read properties of undefined (reading 'includes')` instead of producing
   an `INVALID` result. Reject unknown IDs before inspecting registry properties. Both
   reproductions are recorded in [boundary-probes.json](./boundary-probes.json).
3. **P2: the documented Level A collection workflow breaks frozen verification tools.**
   Appending four accepted inputs and running `certify`/`check` succeeds, but the original
   `engine.test.mjs:114-120` iterates the entire collection against an eight-element expected
   array; puzzle 09 fails with `16 !== undefined`. The original `browser-smoke.mjs:22`
   waits for exactly eight selector options, so a twelve-puzzle page cannot satisfy its
   readiness check. Scope the eight development assertions explicitly and derive browser
   readiness from the collection. Baseline tests passed 21/21 before content registration;
   the extended collection yields 20/21, solely this fixed-size expectation. Evidence:
   [baseline-tests.tap](./baseline-tests.tap), [collection-tests.tap](./collection-tests.tap).

These findings concern schema/invalid-state handling and sustainable content extension.
The eight original input hashes, implementation hashes, maxima, search metrics and saved
traces are preserved. No incorrect original solution or unsupported offensive interaction
was identified that required stopping the experiment.

## Rules and solver validation

Official references independently consulted:

- [Playing cards, CR 5.1](https://rules.fabtcg.com/en/cr/05-layers-cards-abilities/):
  modes and optional costs precede legality checks, asset-cost payment precedes effect-cost
  payment, then the card is played. This also resolves Mission A's modal-declaration question
  for the supported Enlightened Strike case.
- [Keywords, CR 8.3.5 / 8.3.9](https://rules.fabtcg.com/en/cr/08-keywords/): Go Again and
  Boost, including counting paid Boost with Generic fuel and granting Go Again only with
  Mechanologist fuel. Dominate is a defensive restriction.
- [Combat, CR 7.2 / 7.5 / 7.6](https://rules.fabtcg.com/en/cr/07-combat/): attack timing,
  damage/hit and resolution. The reviewed unopposed positive/zero damage behavior agrees.
- [Game concepts, CR 1.13 / 1.14](https://rules.fabtcg.com/en/cr/01-game-concepts/):
  separate AP/resources and pitching during asset-cost payment.
- Official indexed [Welcome to Rathe release notes](https://storage.googleapis.com/fabtcg.com/media/documents/WTR_Release_Notes_v1.3.1.pdf)
  and [Crucible of War release notes](https://dhhim4ltzu1pj.cloudfront.net/media/documents/CRU_Release_Notes_v2.1.pdf):
  Enlightened Strike's other-hand-card cost and mode declaration, Nimblism's separate Go Again,
  and Ira's second attack across chains. Older Enlightened Strike wording is read together
  with the current CR attack-trigger erratum and pinned catalog text.

Also read every supported named family's pinned full text and effects, rather than infer
support from keywords. The Open partial-state profile explicitly avoids a sanctioned-CC or
full-deck legality claim. Exact variants, hero family/class/talent compatibility, two-copy cap
and zone capacities are checked for these puzzles. Ira's ability is active; Dash explicitly
declines its optional setup item. Command and Conquer's opposing-arsenal/reaction text is
neutralized with observable events. Scar for a Scar, reactions, Overblast's chain counter,
Demolition Crew's reveal cost, arcane and unknown cards remain excluded.

Transactions collapse supported timing windows: Lead the Charge triggers before the next
card resolves; Enlightened Strike bottoms before its attack draw; Snatch draws after a hit;
attacks grant Go Again during resolution. Some recorded internal event ordering is a coarse
transaction projection, not a full priority/layer simulator. No supported intervening choice
was found that changes its completed transaction state. The omitted free chain closure is
safe only for this registry, whose effects do not read chain length or old graveyards.

Reviewed pitch choices stop once funded, exclude the played/additional-cost card, and cannot
use arsenal. Mandatory additional costs, optional Boost and three modes are enumerated.
The solver has no pruning or state merging; each action consumes a played card permanently,
so the finite N-play bound applies to this registry. State/time/depth cutoffs remain explicitly
incomplete and never establish a maximum. New retrieval or loop mechanics need a fresh review.

### Independent derivations

`independent-check.mjs` imports no spike engine, solver, registry or catalog. It transcribes
the small cases' card numbers and independently enumerates order, payment, AP and Boost choices:

| Case | Independent maximum | Independent states | Supporting bound/witness |
| --- | ---: | ---: | --- |
| ira-01 | 9 | 15 | Both Go Again attacks, then a four-power finisher: 3 + 1 + 4 + Ira 1 |
| ira-02 | 14 | 32 | Pitch blue for the two paid attacks: 5 + 4 + 4 + Ira 1 |
| dash-06 | 22 | 133 | Pitch blue Throttle for Zipper Hit and Maximum Velocity; three boosted attacks first: 4 + 5 + 3 + 10 |

The reference represents case 01's empty-deck Snatch as a plain finisher and case 06's three
known Mechanologist fuel cards as a fuel count; neither case needs hidden draw semantics.
All its maxima match the supplied certificates. Separately, ira-03 has the manual upper
bound 4 + 3 + 1 + 2 + Ira 1 = 11 over every accessible attack; Lead -> Snatch -> red Head Jab
-> drawn blue Head Jab -> blue Wounding Blow attains it. Ira-04's Nimblism -> Head Jab ->
power-mode Enlightened Strike gives 6 + 8 = 14; draw mode lacks subsequent AP, so its drawn
Snatch cannot increase that bound. Results: [independent-check.json](./independent-check.json).

Before authoring, `cli check` independently reran all eight complete searches and replayed all
19 saved traces; 812 states, maxima 9/14/11/14/9/22/13/13. See [baseline-check.json](./baseline-check.json).

## Independent authoring experiment

**Six candidate definitions attempted; four accepted technically; two rejected.** Candidate 09
received an explanation refinement after inspection revealed an additional optimal bottom-card
choice; no mechanical input changed. Candidate attempts and first-pass solver output are under
`attempts/`. No author help or registry/engine extension was needed for the accepted four.

| Puzzle | Hero | Objective | Maximum | States | Decision; checked losing line |
| --- | --- | --- | ---: | ---: | --- |
| ira-09-empty-library-refund | Ira | MAXIMUM_DAMAGE | 16 | 412 | Empty-library additional cost becomes a live draw; power mode reaches only 15 |
| ira-10-buff-beyond-the-toll | Ira | MAXIMUM_DAMAGE | 16 | 442 | Preserve blue payment and bank AP; buff survives the ineligible arsenal attack; playing the blue attack reaches only 12 |
| dash-11-clear-the-draw | Dash | MINIMUM_DAMAGE >=16 | 17 | 514 | Boost away cheap fuel before Snatch draws the stronger card; drawing first reaches only 15 |
| ira-12-draw-fuel-late | Ira | MAXIMUM_DAMAGE | 13 | 896 | Pitch an on-hit drawn attack to fund the next draw; playing it instead reaches only 12 |

Accepted inputs live in `../puzzles/`, registered after the original eight in `../puzzles.mjs`.
`../evidence/certificates.json` contains complete fingerprints, solutions and metrics for all
twelve. Difficulty is provisionally advanced. Human gameplay/quality approval stays PENDING_PO.
Each accepted case has full public information, a demonstrable decision cost and legal
alternatives; the collection Jaccard >=0.7 signal reports no pairs. That signal does not prove
originality or difficulty. Puzzle 10 deliberately permits several optimal orders; its lesson
does not require placing the paid attack in one specific position.

Rejected attempts:

- `rejected-missing-third-boost`: minimum 20 is impossible; exhaustive maximum 11. The
  available boost/payoff/payment slots cannot supply the required line. No initial extra AP,
  extra hand card or new mechanic was invented to rescue the idea.
- `dash-10-arsenal-or-draw`: technically VERIFIED at 15, but rejected on quality. Its identity
  set overlaps existing dash-07 by 6/7, and its draw-versus-burn story was too close. Replaced
  by the accepted Ira case, rather than counting a near-reskin toward four puzzles.

### Reproduction and framework usability

From the worktree root:

```sh
node research/perfect-turn/mission-c/independent-check.mjs
node research/perfect-turn/cli.mjs check
node --test research/perfect-turn/mission-c/authoring.test.mjs
node --test research/perfect-turn/engine.test.mjs
```

The last command currently exposes finding 3; it must not be reported as green. Separate
Mission C tests pass **5/5**, checking all four good/bad lines and preservation of the eight
original hashes/metrics/traces. CLI check passes **12/12**, with **31** reference traces and
3,076 search states. See [collection-check.json](./collection-check.json) and
[authoring-tests.tap](./authoring-tests.tap).

The existing port 4179 was occupied and was left alone. A separate prototype instance started
successfully on **http://127.0.0.1:4183**, exposing twelve puzzles. The review-only
`browser-check.mjs` copies the original smoke with two explicit changes: dynamic collection
count and an isolated screenshot path. It uses its own browser context on the existing CDP
9337 endpoint. **24/24 cases passed**, all twelve at 390/1280px: selectable reference actions,
correct result, reference replay, restart and no horizontal overflow. Evidence:
[browser.json](./browser.json); screenshot `/tmp/perfect-turn-mission-c-prototype.png`.

Guide/schema/registry were sufficient to author the four accepted definitions. Friction:
the collection-size assumptions in tests/smoke require tooling work outside pure Level A;
the standalone `validate` command actually performs certification/search, which the guide
explains but the name understates; partial-state Open compatibility is intentionally weaker
than a reachable-state/full-deck proof. Solver status is never substituted for human quality
approval. The schema type/invalid-hero defects need correction and recertification at a newly
recorded frozen baseline before claiming the framework is fully validated.

## Handoff

Pending uncommitted work: the four content JSON files, `puzzles.mjs` registration, regenerated
certificates and this Mission C directory. Frozen files remain intact. The PO should assign a
focused validator/harness correction, freeze the corrected version, then rerun the twelve
certificates, boundary probes and collection/browser tests. No new mechanic is required.
Owner playtesting and final project recommendation remain with the PO.
