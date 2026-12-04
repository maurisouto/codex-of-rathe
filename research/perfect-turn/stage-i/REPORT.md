# Perfect Turn Phase III — independent Stage I review and authoring

Verdict: **ready**, for the delivered, explicitly restricted research profile.
No defect found that invalidates an existing puzzle maximum. This is not production,
publication, general Flesh and Blood simulation, or PO gameplay-quality approval.

Reviewed branch: `research/perfect-turn-phase-3-hero-expansion`.
Frozen implementation: `4facbd1fc0de3a344696cd0999663188d157c023`.
Worktree: `/tmp/rathe-perfect-turn-3`. Reviewer/independent author: Codex.
Date: 2026-12-03. No engine/registry edits, commits, pushes, merges or deployment.

## Evidence and rules conclusions

The Phase III master prompt, A/B rules report and final engineering report were read in
the requested order. The A/B report is not treated as authoritative where it conflicts
with the printed cards or current rules. In particular its proposed pre-payment Uzuri
window and printed-power-only Kayo interpretation are incorrect; the implementation
uses the corrected interpretations.

- **Uzuri:** `phase-3/engine.mjs` pays the played attack's AP/RP before `announce()` opens
  `pendingAttack`. During that window only resolution or the eligible hero activation
  is offered. The activation removes the actual hand UID to banish, spends `heroUsed`,
  reveals, and checks attack subtype/cost <=2. On success it moves the original chain
  UID to the ordered deck's bottom and the replacement UID out of banish into the same
  `chainLinks[position]`. The replacement is not played or paid for, does not increment
  played-card history and does not inherit consumed buffs. Its actual on-hit text is
  resolved. Failure leaves the paid card in banish and cannot be retried. A new probe
  covers a cost-3 failure, not just a non-attack reveal. The independently constructed
  puzzle-64 swap line draws the exact bottomed Isolate UID with Snatch and deals 11;
  moving Nimblism before the swap loses 3. The official [play/cost sequence](https://rules.fabtcg.com/en/cr/05-layers-cards-abilities/),
  [Reaction Step](https://rules.fabtcg.com/en/cr/07-combat/) and [Outsiders rulings](https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/outsiders/)
  support these semantics. General attack reactions and Prowl/on-attack interactions
  remain explicitly rejected for this isolated profile.
- **Dash I/O:** the predicate requires Mechanologist membership, Item **subtype**, and
  printed cost 0–1. `io-play` costs printed cost +1 RP, consumes the once flag, leaves
  AP unchanged and resolves actual item entry before optional Crank grants AP. It is
  still an Action play for Lead's trigger, consistent with [CR 8.1.1d](https://rules.fabtcg.com/en/cr/08-keywords/).
  Its accepted new items are Backup RED/BLU and Mini Forcefield. Validation rejects
  Grenade anywhere in an I/O input, including mere fuel; this is an explicit pool
  restriction, not an implementation of Grenade at the wrong timing. That exclusion
  matters because an item entering before a pending Mechanologist hit could add damage.
  The clean items have no pending-hit modifier. Their instant entry/retrieval can
  commute to represented action boundaries in this pool: no allowed card both Boosts
  and draws on hit, no on-pitch trigger changes the top, and nothing responds to their
  resolution with another permitted I/O play. A pre-existing Backup can resolve before
  a play when its retrieved card is needed for payment. Do not generalize this argument
  to further items. The [Bright Lights notes](https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/bright-lights-round-the-table/)
  independently confirm the additional resource and as-enter Crank behavior.
- **Puffin/Crank:** steam is initialized before the entering choice. Removing one counter
  grants one AP, increments a turn-wide counter, and draws only at exactly event two.
  Cog creation pays an AP, taps the hero and destroys an actual Gold; Cog has no invented
  intrinsic Go Again. Four successive Cranks across a Cog and three item entries still
  draw once in the new probe. Zero-steam items survive until their next-turn upkeep;
  a cranked Grenade still triggers on the proper Mechanologist attack-action hit, never
  on the pistol. [Current Crank/Golden Cog definitions](https://rules.fabtcg.com/en/cr/08-keywords/)
  agree. The catalog's base Puffin ability was also compared with the printed shared
  ability on the [Puffin/Hightail card image](https://tcgplayer-cdn.tcgplayer.com/product/638041_in_1000x1000.jpg);
  that product image shows the adult face of this double-faced product, so it is not
  used as evidence that the engine selected the adult variant. The actual registered
  ID remains base `puffin`/SEA002.
- **Kayo:** one 1H Claw, not two weapon zones. Windup discard checks its effective power
  in hand, including Kayo's +1; combat damage uses the printed chain value. Discard moves
  the real UID to grave, triggers Kayo only once, and creates no immediate offensive
  power. Pitch does not count as discard. [Heavy Hitters rulings](https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/heavy-hitters/)
  corroborate the non-chain modifier and discard use, rather than the earlier report's
  printed-only threshold.
- **Kassai:** successful draws, not attempted empty-deck draws or retrieval, discount
  both independent sword activation costs to zero. Gold remains a pay-2/AP-1 action
  with destruction, actual draw and Go Again. The hero pays two red and two yellow
  actual grave UIDs, banishes them once and waits for the next actual weapon hit.
  Pitch/chain cards cannot pay that cost. All Reprise text is rejected even if an entry's
  status were accidentally changed. This matches [Kassai's official text](https://judge.fabtcg.com/cards/detail/2844/).
  New puzzle 67 demonstrates a played yellow card completing the grave cost, rather than
  silently counting a pitch or an unresolved attack as graveyard material.
- **Arakni:** first qualifying stealth attack per turn, not first action, first weapon,
  or first attack of each chain. Explicit/non-attack closure expires Prowl's chain buff
  without resetting the hero counter. Dominate and the dagger's opponent-defense effects
  are neutralized, not converted into free power. [Outsiders notes](https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/outsiders/)
  confirm the first-stealth interpretation.
- **Terra:** Earth-in-pitch, pay-one, token creation and an irreversible Finish-only boundary
  agree with the owner's stated `terra-prefinish` assumption. The [printed Terra card](https://tcgplayer-cdn.tcgplayer.com/product/561915_in_1000x1000.jpg)
  has a genuine end-phase trigger, not an action-phase power boost. Mapping that trigger
  immediately before Finish is therefore ASSUMED, explicitly required in author input.
  Might has no same-turn payoff. Redwood separately checks Earth pitched for that actual
  weapon payment, not merely some earlier Earth pitch. Terra's weak identity in this
  damage-only objective is a PO quality concern already authorized in the scope, not a
  reason to invent a current-turn bonus. Oldhim and Induction Chamber stay unsupported.

The active/assumed/neutralized/unsupported boundaries above were checked against validation
and resolution code, not inferred from test names. They are deliberately narrower than
the whole catalog and current tournament formats. Partial-state Open compatibility is not
a declaration of a legal complete deck in every format.

## Independent derivation, completeness and certification

[manual-derivations.md](./manual-derivations.md) gives hand-derived attainable lines **and
upper-bound arguments** for new Phase III puzzles 52, 59, 62 and 64: maxima 12, 9, 10 and 11.
The puzzle-64 proof includes a real Uzuri swap; it is not just the solver's first saved
non-swap reference. [review.test.mjs](./review.test.mjs) subsequently checks the independently
chosen accounting/UID checkpoints against execution, plus failed activation, extra Cranks
and altered certificate rejection. These probes do not substitute for the manual proofs.

A direct finite-depth count also supports the new bound. Let N count unique real cards:

| Action family | Conservative maximum |
| --- | ---: |
| Card plays | 2N+1 |
| Pistol loads | 3N |
| Pistol shots | 3N+1 |
| Other weapon attacks | 2 |
| Explicit chain closes | 5N+4 |
| Actual Windup discards | N |
| Backup activations | N |
| Explicit pending-attack resolves | 2N+1 |
| Hero activations, Gold, I/O resolve and Finish combined | 8 |
| **Sum** | **17N+17** |

Each real card can be pitched once: no pitch retrieval gives at most 3N resources and
therefore 3N paid loads. Shots consume a load or the one explicitly initial counter.
Each Backup destroys itself and returns only an attack, never another item: at most N
retrievals add N card plays to the initial N. Uzuri adds at most one bottom/return/replay.
Windup cannot be retrieved by a Mechanologist Backup. Each explicit close clears a nonempty
chain, so it can be charged to a preceding attack announcement or weapon shot. Hero once/tap
flags never reset; Gold starts at <=2 and Kassai creates <=1. Crank is folded into a play,
resolve or Cog activation and is not a free separate action. These independent, overcounted
families already fit strictly below **40N+80**; no assumption that all heroes' maximum
action families coexist is needed. There is no dependence on the old 20N+20 proof.

The state key retains every runtime field except append-only reporting history; supported
effects never read that log. Ordered deck, actual UIDs, counters, resources, damage, usage,
pending replacement and item layers are included. Payment enumeration includes ordered
minimal sufficient hand pitches, excludes a card's own play UID, and never grants free
pitching. Exact-state dedup preserves possible futures, not counts of all distinct action
traces. Cycles and depth/state/time truncation remain UNKNOWN-INCOMPLETE with null maximum.

Fresh baseline `cli check`: **64/64 VERIFIED, 168 saved reference traces**, with two fresh
searches per certificate and deterministic replays. The final collection is **68/68**.
Input/version/implementation fingerprints and reference legality were checked; modified
input, score and trace were rejected. [preservation.json](./preservation.json) compares
**204 tracked files byte for byte** to the frozen commit, including all 64 old input JSONs,
all engine/registry/schema/permission/payment files and both earlier certificate collections.
For the original 21 schema-4 records only `elapsedMs` changed on regeneration; all remaining
fields, including hashes, maxima, search counts and exact reference actions, are identical.

## Independent Level A authoring result

**Four concepts, six draft configurations, four accepted final inputs; two rejected drafts.**
No assistance was requested from the implementation/research author, and no point required
an engine or registry extension. Only four author definitions and generated Phase III
content/certification evidence were changed. All approval fields remain `PENDING_PO`.

| Input | Hero/lesson | Maximum | Complete losing witness | States |
| --- | --- | ---: | ---: | ---: |
| 65 `iii-uzuri-65-arsenal-cannot-pay` | Arsenal cannot pitch; preserve Nimblism until the right card | 12 | 9 | 945 |
| 66 `iii-puffin-66-third-crank-is-not-a-draw` | Two real Grenades, third Crank is not another draw; bank AP without remaining Boost fuel | 17 | 13 | 35,152 |
| 67 `iii-kassai-67-complete-the-grave-cost` | Play the missing yellow grave payment; Gold's draw finances the finish | 10 | 8 | 1,183 |
| 68 `iii-kayo-68-a-yellow-draw-bridges-the-cost` | Preserve the blue pitch, draw two more resources before a cost-three attack | 13 | 10 | 611 |

Full author input JSONs are in `../phase-3/puzzles/`; certificates are in
`../phase-3/certificates.json`. [authoring.json](./authoring.json) records hashes, exact
optimal/losing traces, measured search evidence and quality flags. The witnesses describe
whole lines; they do not claim that their first deviation alone forces their final score.

Rejected drafts, preserved under `attempts/` with the first CLI results:

1. **Puffin draft 1:** one additional ordered blue Boost card produced
   UNKNOWN-INCOMPLETE/time-limit after 55,342 states and 10,000.188 ms. Best-found 19 was
   explicitly **not** certified. Removed that deck card rather than raising budgets or
   changing the solver. The final empty-after-draw deck also changes the lesson to AP
   planning without Boost fuel. Final certification/check took about 5.9 seconds per
   search; this remains the most expensive new puzzle and has a finite 10-second budget.
2. **Kayo draft 1:** structurally VERIFIED at 11, but rejected by the author because its
   red one-resource draw did not finance the claimed cost-three Riled Up line. This was
   the independent author's cost-reading error, not an engine defect or documentation
   ambiguity. Replaced the draw with a yellow Wounding Blow (2 RP) and made the cost
   explicit in the explanation. Final 13 now uses Claw 3 + Snatch 4 + Riled Up 6.

Quality review: puzzle 67 overlaps puzzle 51 at card-set Jaccard 5/7. The structural
difference is intentional: 51 starts with the complete grave cost, whereas 67 must first
play the missing yellow and then use its new Gold draw for payment. The library flags this
for human review; it is not automatically originality-approved. No other new-to-Phase-III
pair reaches the 0.7 signal threshold. Difficulty is provisional and based on sequencing
and resource choices, not state count. The four cases span four heroes and multiple
families (attacker replacement, entry events, grave costs/draw discounts, discard power).

## Documentation observations and verification

- The current Phase III appendix is sufficient to author all four without modifying the
  framework. Earlier AUTHORING sections still say the research cap is 15, use a legacy
  default-depth description and show Phase II certification commands. Those are historical
  instructions superseded by the schema-4 appendix, but could confuse a new author reading
  top to bottom. No guide edit was made during this frozen experiment.
- The factory is in `phase-3/puzzles.mjs`, not the root legacy factory. Initial graveyard,
  arena, Gold and steam options are useful and correctly validated. The full ordered deck
  matters to both authored draws and search cost. There is no missing primitive for these
  content cases.
- Tests: original **103/103** passed before authoring; final original suites plus seven
  independent probes **110/110**. Final `git diff --check` passed.
- Chromium 158: **136/136** reference UI cases (68 puzzles at 390/1280px), plus
  **16/16** independent authored optimal/losing UI lines, with no horizontal overflow.
  The prototype's ordered zones, reset and selectable payment actions were exercised.
  A captured desktop state was visually inspected; this is automated reviewer interaction,
  not an owner human playtest or gameplay-quality approval.
- Reproduction commands: README's full six-file test command plus
  `research/perfect-turn/stage-i/review.test.mjs`; `node research/perfect-turn/cli.mjs check`;
  `node research/perfect-turn/stage-i/authoring-evidence.mjs`;
  `node research/perfect-turn/stage-i/preservation.mjs`. With the research server on 4215:
  `PERFECT_TURN_URL=http://127.0.0.1:4215 node research/perfect-turn/browser-smoke.mjs` and
  `node research/perfect-turn/stage-i/browser-witnesses.mjs`.

The handoff contains uncommitted author content and independent evidence on the assigned
branch. The next decision is the PO's review of the four puzzles, especially the overlap
signal and Terra's already-declared limited payoff. There is no pending technical blocker
found within the frozen, explicitly restricted profile.
