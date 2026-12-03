# Mission M — independent Phase II validation and authoring

## Verdict

**READY for the explicitly scoped experimental rules profile.** No material correctness defect,
invalid prior puzzle outcome, unsafe state merge or unproven optimum was found in this review.
This verdict covers the allowlisted one-turn projection, not a complete Flesh and Blood
simulator, production readiness, sanctioned deck legality or owner gameplay approval.

Baseline: `33bf7f103443dcf8b8b179143ce3b8b048dc18ce`, branch
`research/perfect-turn-expanded-mechanics`, worktree `/tmp/rathe-perfect-turn-2`.
Reviewer/independent author: Codex, not the expansion implementer. No delegated agents or
author assistance were used. No reliable token measurement is available.

Read the Phase II master prompt, supplied D–H report and engineering handoff in the requested
order, then the current rules/authoring/schema/registries. The motor, registries, validators,
solver, original tooling and guide remain frozen. [freeze-check.json](./freeze-check.json)
compares 27 files byte-for-byte with the baseline. The fifteen original certificate records
and all original 24 equipped input JSON files are byte-preserved. For the 24 recertified
equipped cases, input/implementation hashes, maxima, states, leaves and saved traces match
their baseline records; only measured timing fields were refreshed.

## Independent rules and implementation checks

The supplied research was cross-checked against these primary sources:

- [Official Briar Errata Bulletin #4](https://legacy.fabtcg.com/en/resources/rules-and-policy-center/errata-bulletins/errata-bulletin-4/):
  Earth is explicitly the first qualifying damage **each turn**; Lightning is the second
  non-attack card each turn. This resolves the supplied catalog's missing literal turn phrase.
  `earthMade` and `played.nonAttack === 2` implement those limits. The earlier official Briar
  introduction predates the erratum and must not override it.
- [Uprising release notes](https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/uprising/):
  Fai discounts and Emberblade's self-counting, together with current
  [CR Combat](https://rules.fabtcg.com/en/cr/07-combat/) for chain creation/closure.
- [Rosetta / First Strike release notes](https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/rosetta-1st-strike/):
  Aurora activation and Star Fall's Lightning-play condition.
- Official [Arcane Rising notes](https://dhhim4ltzu1pj.cloudfront.net/media/documents/ARC_Release_Notes_v2.1.pdf)
  and [Crucible of War notes](https://dhhim4ltzu1pj.cloudfront.net/media/documents/CRU_Release_Notes_v2.1.pdf):
  Pistol can be loaded while loaded (a paid no-op), shots are repeatable with AP, and Crucible
  modifies a subsequently played qualifying card rather than an already announced spell.
- [Tales of Aria notes](https://dhhim4ltzu1pj.cloudfront.net/media/documents/ELE_Release_Notes_v1.2.pdf):
  Rosetta's independent two-arcane trigger and conditional card history.
- [Official Edge card text](https://judge.fabtcg.com/cards/detail/598/),
  [CR Keywords](https://rules.fabtcg.com/en/cr/08-keywords/) (including token definitions),
  [CR Layers/Cards/Abilities](https://rules.fabtcg.com/en/cr/05-layers-cards-abilities/) and
  [CR Effects](https://rules.fabtcg.com/en/cr/06-effects/) for announcement, payment, next-card
  modifiers, triggered effects and resolution.

The pinned full text/effects of all six weapons and the relevant new cards were also inspected.

| Risk | Review result |
| --- | --- |
| Edge | One AP/one RP, once per turn, one power and Go Again; Ira counts weapon attacks, while Nimblism skips them |
| Pistol | Explicit initial steam; load spends AP/RP and refunds AP, adds only when empty; shot spends AP/counter and grants no intrinsic Go Again; usage is repeatable |
| Fai | Hero is instant at AP0 as well as AP-positive; cost is `max(0, 3-current Draconic links)`; one selected real graveyard instance moves to hand once |
| Chain vs turn | `chainLinks` clears on explicit closure, non-attack play and loading; `attacks` remains turn-wide; only controlled Draconic links discount Fai; Emberblade/Flame include their own new link |
| Rupture / Burn Away | Rupture counts all current links, including Generic and the played card; a Flame on chain must first enter graveyard before it can pay the optional banish cost |
| Lightning | `phase-2/engine.mjs` consumes it only inside `kind:play` with `isAttack`; that branch reads both hand and arsenal. Weapon activation follows a separate branch and never consumes it |
| Aurora / Star Fall | Played, not pitched, Lightning opens the gate; once-only two-RP hero activation and once-only one-RP weapon are separately budgeted |
| Briar / Rosetta | Card plays, weapon abilities and pitches are distinct; one Earth can result from an attack action's arcane or physical damage; Rosetta adds two arcane only after both card types were played |
| Kano / Crucible | LIFO pending layers, look on resolution, consumed real banish permissions, AP0 instant responses and no retroactive amplification; Flare uses actual damage including an attached Crucible bonus |
| Legality / exclusions | Signature pairing, hero/class/talents, supported full-text IDs, copies and initial zones checked; Induction Chamber, reactions, Fusion and unknown effects remain excluded |

Physical actions are still atomic transactions. For these exact cards, Fai retrieval/Aurora
token creation during an unresolved physical action cannot alter its committed costs, existing
play trigger or damage modifiers. The relevant decision remains available after the action,
including AP0; newly created Lightning cannot retroactively modify the played attack. No
allowlisted Lightning instant can turn on Star Fall mid-attack. General physical priority
windows remain unsupported. Kano does retain its pending layers; the argument does not silently
collapse those choices.

### Independent solutions, not a shared-engine replay

Five new cases were derived by hand using card values, payment/AP bounds and attainable lines.
[independent-derivations.mjs](./independent-derivations.mjs) contains no engine/solver/catalog/
registry imports. It records arithmetic and explanations, not a second exhaustive simulator.

| Existing Phase II puzzle | Independent bound / witness |
| --- | --- |
| Ira 16 | All attacks + Edge + Ira would total 14 before payment; at least one hand card funds Edge/Leg Tap. Pitching blue Head Jab sacrifices just 1: Edge 1 + second red Head Jab 4 + Leg Tap 4 + Wounding Blow 4 = **13** |
| Dash 23 | Pitch blue Zipper Hit. Two Leads bank AP; Zero deals 4 and preserves tempo. Three shots use initial steam and two reloads: 4 + 2 + 2 + 2 = **10**. Keeping Zipper Hit leaves only red payment and at most the initial shot; it cannot beat 9 |
| Fai 27 | All available attack/weapon power with Flame and Rupture would be 15; funding Emberblade sacrifices at least blue Head Jab's 1. Ronin 3 + Ronin 2 + Emberblade 3 + actual retrieved Flame 1 + fourth-or-later Lava Burst 5 = **14** |
| Briar 33 | Nimblism/Lead create Lightning and AP; Crackle deals 6 physical + 1 arcane, Rosetta 2 + 2 arcane, arsenal Wounding Blow 4: **15**. Retaining blue Wounding Blow requires sacrificing an effect or Crackle and cannot exceed that bound |
| Kano 38 | Resolve Crucible before Flare: Flare 4 creates +4, then permitted red Zap deals 7: **11**. Extra looks into an empty deck create no additional spell damage; another normal hand spell loses the Flare line |

The computed witnesses/bounds equal the supplied certified maxima. Results are in
[independent-derivations.json](./independent-derivations.json). Before authoring, my own
`cli check` reproduced **39/39** certificates and **103** saved reference traces, including
all fifteen preserved fixtures; see [check-summary.json](./check-summary.json).

## Solver termination, completeness and certification

For N initial real instances, at most N+1 cards can be played: there is one hero retrieval and
no other replay-from-graveyard mechanism. Pitched resources total at most 3N; pitched cards are
unavailable, with no pitch retrieval or resource-generation loop. Therefore loads costfully
consume at most 3N RP. A paid loaded no-op also consumes one RP and cannot create a loop.

Available physical AP is conservatively bounded by initial 1, at most N+1 card Go Again grants,
at most N delayed Lead grants, at most 3N load refunds and one weapon Go Again: at most 5N+3.
Shots cannot exceed that AP supply. All other weapon/hero allowances are once. Explicit free
closures are bounded by preceding attacks and cannot be repeated on an empty chain. Summing
plays, loads, shots, single allowances, closures and Finish stays below 20N+20. For Kano,
activations cost three RP, so there are at most N; spells consume real instances, and each
announced spell/Kano/Crucible layer resolves once. Its bound is smaller still. These are proofs
for this allowlist, not for future resource engines, retrieval loops or arbitrary equipment.

The state key omits only the append-only event/history log. Costs, zones/instances, current
links, played counts, damage, AP/RP, usage, tokens/serials, modifiers, pending layers and
permissions remain. Rules never read the omitted log. Exact revisits therefore have the same
future actions and achievable damage; no heuristic/score pruning is used. Active-path cycles,
time/state/depth limits still report incomplete with no proven maximum. Terminal/optimal
counts represent distinct runtime states rather than all equivalent action orderings.

Certificate fingerprints bind executable source, registries/schema and exact input; full CLI
check additionally reruns search and checks metrics/traces. All 39 prior input/source hashes,
maxima and reference traces remain compatible. No unresolved unsupported behavior was approved
merely because its tests passed.

## Level A independent authoring

**4 attempts, 4 technically accepted, 0 rejected**, spanning Fai, Aurora and Briar. No engine,
registry or tool expansion was needed; no assistance was requested. Standalone inputs were
validated, inspected, registered through content-only wiring and recertified. Candidate/first
pass evidence and the attempt log are under `attempts/`. Briar 42's explanation was refined to
acknowledge two valid draw timings; its mechanical input was preserved.

| New puzzle | Hero | Maximum | States | Checked losing line | Lesson |
| --- | --- | ---: | ---: | ---: | --- |
| ii-fai-40-draw-the-rupture | Fai | 19 | 12,634 | 16 | Draw the finisher, then discount Flame instead of spending the blue pitch on an early hero activation |
| ii-aurora-41-bank-or-embody | Aurora | 16 | 3,105 | 13 | Paying for a token competes with the drawn attack, Electrify and weapon costs |
| ii-briar-42-third-spell-budget | Briar | 19 | 1,985 | 15 | Arsenal and on-hit draw offer alternatives; a third non-attack creates no second Lightning; retain the blue payment |
| ii-fai-43-rupture-before-burning | Fai | 16 | 11,073 | 13 | Resolve Rupture before closing, then use that same retrieved/played Flame as Burn Away's cost |

All are MAXIMUM_DAMAGE, provisionally advanced, with full information and PENDING_PO approval.
`review.test.mjs` plays complete good and losing witnesses, checks instance conservation and
repeatability, and verifies old input/source hashes and results. Cases need not reproduce a
particular saved trace; 42, in particular, has several optimal draw/attack timings.

**Quality flag:** 41/42 share five of seven identities (Jaccard 0.714). Provisional acceptance
is based on different constraints: Aurora's optional two-RP token competes with the budget,
while Briar's exact-second non-attack produces Lightning automatically, and Nimblism changes
the payoff/sequence. This is a deliberate cross-hero comparison, not proof of originality.
Owner playtesting may still reject either as too similar. No solver metric certifies fun or
difficulty. The original overlap signals remain visible in `phase-2/quality-signals.json`.

### Documentation and workflow observations

- The updated RULES profile correctly clarifies that loading a loaded Pistol is legal. The
  D–H report's shorthand activation gate is inaccurate; use the updated rule and official
  release note rather than copying that interpretation.
- The generic exported `puzzle()` factory requires Fai's `graveyard` option explicitly; only
  the private convenience helper used by development adds it automatically. Existing JSON
  examples make this discoverable; stating that distinction would help the next author.
- The Briar wording gap is resolved by the official erratum, not an unverified assumption.
- Engineering handoff counts of 24 equipped cases are historical after this authoring step.
  The actual collection now has 28 equipped cases plus 15 preserved fixtures.
- Unlike Phase I's original framework, collection tests and browser readiness now adapt to
  added content without editing frozen tools. No validation failure or request to expand the
  engine occurred in these four attempts.

## Verification and measured workload

- **74/74 tests pass:** all 65 existing cases plus 9 independent review/authoring tests. Added
  negatives cover Generic links versus Draconic discounts, AP0 retrieval without invented AP
  or Flame, Rosetta versus Lightning tokens, and late Crucible resolution/announcement.
- `cli check`: **43/43 VERIFIED**, **113** reference traces; 28 equipped + 15 preserved fixtures.
- Original prototype/smoke, without modifications: **86/86** cases at 390/1280px, all 43
  puzzles, reference actions/results, restart/reference replay, state reset and no overflow.
  A separate instance is available at **http://127.0.0.1:4193**; other servers were left alone.
  Screenshot: `/tmp/perfect-turn-mission-m.png`; evidence [browser.json](./browser.json).
- One bounded benchmark pass across all 43: expanded 28-case workload **86,311 unique states**,
  versus **57,514** for the prior 24 cases. The additional 28,797 states are additional content,
  not a performance regression comparison. Expanded solves: **19.687–2037.385 ms**; slowest
  is new Fai 40. Replay range across all profiles: **0.0479–0.1121 ms/action**.
- Node v24.22.1, Darwin x64, OS 25.6.0; process high-water RSS **232,792 KiB** includes runtime
  and all profiles. These are machine-specific local measurements, not isolated allocations
  or a production SLA. Separate full certification timing for Fai 40 (two solves, replays,
  hashes) is recorded in `certification-timing.json`.
- `git diff --check` passes. No production test/build/database/deployment work was needed.

Reproduce from the worktree root:

```sh
node research/perfect-turn/mission-m/independent-derivations.mjs
node research/perfect-turn/cli.mjs check
node --test research/perfect-turn/engine.test.mjs research/perfect-turn/kano.test.mjs research/perfect-turn/mission-c/authoring.test.mjs research/perfect-turn/phase-2/engine.test.mjs research/perfect-turn/mission-m/review.test.mjs
node research/perfect-turn/benchmark.mjs
PORT=4193 node research/perfect-turn/serve.mjs
PERFECT_TURN_URL=http://127.0.0.1:4193 node research/perfect-turn/browser-smoke.mjs
```

Evidence: [tests.txt](./tests.txt), [check-summary.json](./check-summary.json),
[benchmark.json](./benchmark.json), [freeze-check.json](./freeze-check.json), the generated
expanded certificates and four inputs under `phase-2/puzzles/`.

## Handoff

Pending local changes: four new puzzle inputs; content registration in `phase-2/puzzles.mjs`;
regenerated expanded certificates/quality signals; this Mission M evidence. No frozen behavior,
original fifteen certificates or existing puzzle input was changed. No commit, push, PR,
merge or deploy was performed. Next: PO quality/owner playtest decision, including the 41/42
overlap flag, followed by the consolidated Phase II product recommendation and any separately
authorized publication. This technical verdict does not choose the final production roster.
