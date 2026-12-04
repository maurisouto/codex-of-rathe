# Rules profile pt-offense-0.1

This is the executable offensive projection established from Mission A, not the whole FAB
ruleset. The supplied Mission A report cites Comprehensive Rules **2.15.1 (2026-11-05)**:
[game structure](https://rules.fabtcg.com/en/cr/04-game-structure/),
[combat](https://rules.fabtcg.com/en/cr/07-combat/),
[keywords](https://rules.fabtcg.com/en/cr/08-keywords/),
[effects](https://rules.fabtcg.com/en/cr/06-effects/),
[glossary](https://rules.fabtcg.com/en/cr/glossary/).
No new external rules investigation was performed in Mission B. Exact supported text comes
from pinned catalog 3.6.239 `functionalText`; regenerated definitions fail closed on text drift.

## Complete relevant state and timing

A puzzle begins at the start of an action phase with one AP, zero resource points, zero attacks,
zero boosts, no pending effects, and up to four cards in hand plus one in arsenal. The entire
remaining deck is ordered, public and specified, top first. No card is invented when it empties;
draw performs as much as possible. There are no weapons, equipment, items or other permanents.
This is a partial late-game projection: cards outside the hand/remaining deck/arsenal may have
left play in prior turns. That prior history is omitted because supported effects cannot read it;
tracked pitch/chain/graveyard/banish begin empty **for this puzzle**, not a claim that this is a
complete physical game/deck record. Unknown prior-turn effects are not permitted.

No opponent entity exists. Damage is physical only, `max(0, power)` against an abstract
destination. Positive damage produces a hit; zero damage does not. Opponent blocking,
prevention and priority are absent by explicit **ASSUMED** profile semantics (CR 7.5.2/7.5.5).

Each button is one complete announcement/payment/resolution transaction. All supported cards
are actions. Announce the card from hand or arsenal, mode, additional-cost card and optional
Boost. Spend one AP. Pitch other hand cards as necessary, never a card already committed to an
additional cost and never once resources suffice. Printed resource costs and AP are separate.
Pay bottom/banish costs, apply on-play/attack triggers, resolve damage and on-hit draw, then
Go Again. No supported effect can intervene inside this transaction. The engine enumerates
pitch orders and choices; it does not expose free pitching. Relevant zone movements/events
remain visible in history. Attack cards stay in the combat chain until a non-attack action
closes it or Finish moves them to the tracked graveyard. Pitch remains unavailable in its zone. Voluntary chain closure between attacks is omitted
under an explicit ASSUMED canonical-chain convention: no supported ability reads chain length,
previous-chain hits or graveyard contents. Ira and Maximum Velocity use turn counters. A card
that makes free closure relevant requires new action enumeration and cannot use this shortcut.

Finish is a terminal **end-of-action-phase evaluation boundary**, not an implementation of
end-phase pitch ordering, arsenal placement, hand refill or a next turn. A player may finish
with legal actions remaining; doing so can miss the objective. Neither success nor the UI
requires the saved reference solution. MAXIMUM_DAMAGE accepts any trace reaching the exhaustive
maximum; MINIMUM_DAMAGE accepts any trace meeting its positive integer threshold. Both use
the same engine, and every development puzzle also has an exhaustively established maximum.

## Ability classifications

Full reusable definitions/dependencies are in `registry.mjs`; every card's relevant text is
mapped to `abilities` in `catalog-data.mjs`. Unknown text is UNSUPPORTED, including cards used
only for pitch or deck fuel. A card cannot be certified by ignoring an inconvenient ability.

| Classification | Implemented meaning |
| --- | --- |
| ACTIVE | AP/RP payment, pitch, zones, attack counters, Go Again, Snatch hit/draw, Enlightened Strike bottom/modes/attack-draw, Nimblism next-eligible +3, Lead the Charge next-action AP, Boost and Maximum Velocity gate |
| ACTIVE | Ira's **second attack each turn** gets +1, independent of non-attack actions and chain closures |
| ASSUMED | Unopposed attack resolution; no opponent priority. Explicit transaction boundaries have no unsupported reaction windows |
| ASSUMED | Dash's optional start-of-game item choice is explicitly **declined** in setup. No relevant item ability is silently disabled; choosing an item would require extension |
| NEUTRALIZED | Command and Conquer's defense-reaction restriction and opposing-arsenal destruction have no offensive effect with no opponent. Each emits an explicit neutralization event |
| NEUTRALIZED (excluded card) | Demolition Crew's Dominate is understood as a defense restriction; its separate reveal cost is not implemented, so the whole card remains PARTIAL and cannot certify |
| UNSUPPORTED | Scar for a Scar: opponent-life comparison changes go again; Pummel: own attack-reaction windows are Level C; Overblast: chain-scoped boost count is not the turn counter; Demolition Crew: reveal cost; all unknown text |

Boost pays an optional additional cost by banishing the top remaining deck card. Paying it
increments the **turn** boost counter even if the fuel is Generic. Only Mechanologist fuel
grants Go Again; no deck card means the cost cannot be paid. Maximum Velocity checks three
boosts **before** announcement. Multiple Go Again grants on one card do not stack.

Nimblism applies to the next attack action with printed cost <=1; an ineligible attack leaves
it pending. Multiple buffs add and are consumed once by the next eligible attack. No cost
modifier is implemented. Lead the Charge's pending AP triggers on the next action, including
another non-attack, before the new card installs its own delayed effect. Enlightened Strike's
draw mode occurs on attack (not hit); its bottom additional cost is already paid then.

Intimidate and Arcane Barrier are recognized in Mission A but are **not supported card grants
in this spike**. No intimidated flag or arcane pool is implemented, because no selected puzzle
needs either. An ability referencing intimidation, or any arcane card, fails the allowlist.

## Legality profile catalog-open-partial-1

Validate the exact name/pitch identity, hero class, absent talent restrictions, catalog
`legalHeroes` membership and `legalFormats` containing **Open**. No specialization can bypass
hero membership. Cap any identity at two copies across all tracked zones (conservative
research subset). Equipment/weapons/items are not authorable; unknown fields are rejected.
The selected generic/class cards and these caps have no incompatible deck-construction
permissions in this subset. Remaining-deck states are projected from a compatible partial
pool, not a claim of a complete constructed deck or a proven prior-game trajectory.

Both heroes currently have Open metadata; Ira is young and Dash IE is listed in Living Legend/
Open and banned in Classic Constructed in this package snapshot. We do **not** use a historical
CC profile or describe these puzzles as currently tournament legal. This is a catalog-based
research compatibility check, not full Open tournament/deck validation. Production legality
and format selection would need a separate PO decision and focused validation before launch.

## Preserved open questions / boundaries

Mission A did not settle every modal-declaration versus cost-payment timing detail. The three
static Enlightened Strike choices commute with payment legality here: mode/cost are declared
atomically, the bottom card must exist and no choice depends on a cost outcome. No generalized
timing claim is made. Draconic/multi-chain counting, own attack reactions and all instant-speed
responses remain unsupported Level C work. Kano/arcane are outside the legacy profile (the optional extension below is separately scoped).
Real opponent state, randomness, defense, survival, exact-damage and next-turn goals remain
outside the experiment.

## Optional Kano profile — pt-offense-kano-0.2 (schema 2)

This separately versioned Level C experiment is not a replacement for the Ira/Dash profile.
Legacy input version tuples remain accepted unchanged. Kano inputs use `versionsFor(hero)`:
`schema:2`, `rules:pt-offense-kano-0.2`, `engine:0.2.0`, `registry:0.2.0`. Certificates bind each
input's tuple and the complete new implementation hash. All twelve legacy inputs remain byte-
identical; they are recertified against the new implementation without migrating their inputs.

The shared `setup.dashItem:'declined'` field is retained as the no-starting-item placeholder;
it does not grant Kano a Dash ability.

Only Kano, Dracai of Aether and the registered variants of Zap, Scalding Rain, Voltic Bolt and
Aether Flare are enabled here. This is the player's own action phase, AP1/RP0, the same known
ordered remaining deck/hand/arsenal projection and no equipment. The package lists Kano in
Open/Living Legend; no sanctioned-CC legality is claimed. Physical combat, generic utility
cards, actual instant cards, reactions, prevention, opponent turns, and other Wizard text are
UNSUPPORTED **in this optional profile**, even if another hero can use some of those cards.
No ability from an accepted card is disabled: all four spell families have their complete
`functionalText` mapped to the implemented effects. Only this narrow pool can certify.

### Timing and targeting evidence

Two focused search queries and the two official CR pages below supplemented Mission A, not a
new general rules investigation. CR 8.1.1d and 8.1.6a distinguish instant play permission from
card type and AP cost: a permitted action retains its type and printed resource payment, but
needs no AP and can be played while a layer is pending. CR 5.1.2a attaches next-card effects
when the card is announced. CR 5.2 and 5.3 establish activated layers and top-first resolution.

- [Official type keywords, CR 8.1](https://rules.fabtcg.com/en/cr/08-keywords/)
- [Official layers, announcement and resolution, CR 5.1–5.3](https://rules.fabtcg.com/en/cr/05-layers-cards-abilities/)

With no opposing responses, the prototype's Resolve button represents passing priority to
resolve one top layer. The player may instead activate Kano or play an already-permitted
banished spell in response. Normal actions from hand/arsenal require AP and an empty stack.
The model does not auto-resolve pending spells or retroactively apply a newly resolved buff to
an older announced spell. No intermediate decision is permitted *inside* a layer's resolution.

### Classification and execution

| Ability/profile element | Classification | Semantics |
| --- | --- | --- |
| Kano instant activated ability | ACTIVE | Pay 3 RP, adding an ability layer without spending AP; no once-per-turn limit |
| Look and optional banish | ACTIVE | On resolution inspect the then-current top, not the top at activation. Declining/empty/invalid top grants no permission; paid costs remain spent |
| Play banished card as instant this turn | ACTIVE | Track permission by physical instance. Playing removes it from banish and consumes permission; printed RP cost still applies, AP does not |
| Zap / Scalding Rain / Voltic Bolt | ACTIVE | Exactly one arcane damage event per resolving spell; no hit or Snatch-style trigger |
| Aether Flare | ACTIVE | Deal its printed amount plus previously attached bonuses, then create a next-card bonus equal to the actual damage dealt. Capture/consume bonuses on the next qualifying card's announcement; multiple pending bonuses add |
| Damage destination and known deck | ASSUMED | Every spell targets the same abstract opposing-hero destination; no hidden/random information or separate life state. No self-target optimization |
| Opposing Arcane Barrier / prevention | NEUTRALIZED | No opposing defensive choice/equipment or prevention is present; no prevention payment is simulated. None of the selected spells checks whether prevention occurred |
| Aether Wildfire, unregistered Wizard text | UNSUPPORTED | Opposing-turn/turn-wide effects are not this own-turn, next-card subset. Unknown effects fail closed even on pitch/fuel cards |

Arcane damage is stored separately from physical damage; both objectives and certificate
replays compare their **sum**. Arcane damage never implies an attack hit. The player can finish
only with an empty stack; unused permissions/bonuses cannot be carried into another puzzle.
A reset/replay creates fresh state. The ending remains a terminal evaluation boundary, not a
simulated next turn or a full end phase.

The optional solver depth bound is **4N+1**: at most N spells are played, and at most N Kano
activations can be funded because every hand pitch is permanent, yields <=3 RP, and each
activation consumes 3 RP from an initial zero. Each announcement adds exactly one layer that
can resolve at most once. Thus at most 2N announcements + 2N resolutions + Finish occur.
This proof is specific to the allowlist: no resource-generation, draw, retrieval, duplication
or free-activation loop is supported. Legacy search bounds and semantics remain N+1.

## Phase II — pt-expanded-0.3, schema 3

This profile extends the research; it does not migrate the fifteen Phase I fixtures. The
`phase-1/` runtime, original JSON inputs and `evidence/certificates.json` remain byte-frozen at
7874c339487ce7479366847589299ae925ff34dd. Their original implementation hashes still verify.
Schema-3 inputs and certificates are separate under `phase-2/`. The public engine/solver entry
points dispatch by profile; the physical expanded resolver is shared by five heroes, and Kano
reuses its existing layer resolver with one extra Crucible layer. No puzzle ID affects rules.

The PO confirmed (1) 24–30 equipped cases **plus** fifteen regression fixtures, and (2) Lightning
consumption from hand **or arsenal**, never a weapon. The curated pairs are fixed for this
collection: Ira/Edge of Autumn, Dash/Teklo Plasma Pistol, Fai/Searing Emberblade, Aurora/Star
Fall, Briar/Rosetta Thorn, Kano/Crucible of Aetherweave. Both Runeblade weapons are actually
compatible with both Runeblade heroes; rejecting a cross-pair is a curation policy, not a claim
of hero-exclusive official legality. Partial Open compatibility now validates class, talents,
hero/specialization metadata, weapon identity and exact reviewed full text. It still proves
neither a complete deck nor a reachable historical game, and makes no sanctioned-format claim.

### State, weapon and token rules

Initial state explicitly includes AP1/RP0, hand <=4, arsenal <=1, the full ordered remaining
deck, graveyard, equipped weapon `{id,steam,used}`, `heroUsed:false` and `tokens:[]`. Steam is
0 or 1 only for Pistol; other weapons declare zero. All once-per-turn flags begin unspent.
Fai declares exactly one real Phoenix Flame instance in graveyard, in addition to hand/deck;
up to two copies across tracked zones remain the conservative cap. Runtime never spawns a
missing Flame. Earth tokens cannot start in play: this projection begins after action-phase
start triggers. Cards outside relevant prior-turn zones remain outside the partial projection.

| Mechanic | Classification | Executable semantics |
| --- | --- | --- |
| Weapons / usage | ACTIVE | Equipped separately from hand; AP/resource costs, distinct attacks and non-attack abilities, named once-per-turn flags |
| Edge | ACTIVE | Cost 1 RP + 1 AP, once, power 1 and Go Again. Ira counts the weapon as an attack; attack-action-only buffs do not affect it |
| Pistol | ACTIVE | Loading costs 1 RP + AP and has Go Again. It adds a counter only if empty. Shooting costs AP + one counter, power 2, no intrinsic Go Again, no once-per-turn limit |
| Pistol loaded no-op | ACTIVE | The literal "if no counters" is a resolution condition, not "activate only if". Loading while already loaded is legal, costs RP and leaves the count at one; the report's shorthand gate is not imposed as an activation restriction |
| Current chain | ACTIVE | Ordered controlled links include weapon attacks and the just-added attack. Explicit closure, non-attack cards and Pistol loading close it; card instances on the chain move to graveyard. Turn counters do not reset |
| Fai / Emberblade / Flame | ACTIVE | Hero is once-per-turn instant: pay max(0,3−current Draconic links), move a chosen real graveyard Flame to hand. Emberblade costs 2 RP, once, power 3, and counts itself for 2-link Go Again. Flame similarly counts its own link for +1 power and has unconditional Go Again |
| Burn Away / Rupture | ACTIVE | Optional additional cost banishes an actual graveyard Flame for +2 power and Go Again. Lava Burst counts all chain links including itself for the fourth-link +3; closure removes those links |
| Aurora / Star Fall | ACTIVE | Played-Lightning history gates both: Aurora once-per-turn instant costs 2 RP and creates Lightning; Star Fall costs 1 RP, once, and gets +1 power/Go Again after a Lightning card was played. Pitching does not count |
| Lightning token | ACTIVE | Each instance triggers and is destroyed when an attack action card is played from hand or arsenal; duplicate grants still yield only one Go Again. Weapon attacks never trigger or consume it |
| Briar card history | ACTIVE | Exactly the second played non-attack action card creates Lightning. An activated non-attack weapon ability is not a played card. Rosetta's attack trigger deals 2 arcane if both attack and non-attack cards have been played this turn |
| Briar Earth creation | ACTIVE / ASSUMED scope | First damage from a controlled attack action card, including its arcane effect, creates Earth once. The once-per-turn scope follows the supplied errata evidence; the catalog's omission of literal "each turn" is explicitly flagged for Mission M |
| Earth defense | NEUTRALIZED | Defensive bonus has no offensive effect, but token identity, existence and creation event remain visible. Its next-action-phase destruction lies outside this terminal turn |
| Essence | ACTIVE | Construction permissions only; Aurora has Elemental/Lightning, Briar Earth/Elemental/Lightning. No runtime Essence bonus is invented |
| Electrify / Surge / Crackle | ACTIVE | Electrify draws only from arsenal and queues extra damage for the next attack-action hit (not a weapon). Surge's intrinsic Go Again is arsenal-only. Crackle has its separate on-attack arcane effect |
| Crucible | ACTIVE | Once-per-turn instant costs 1 RP, creates a layer and on resolution queues +1 for the next qualifying card announced, not a spell already pending. Composes with Flare's actual-damage bonus |
| No opponent / physical windows | ASSUMED | One abstract opposing damage destination, unopposed positive hits, no defensive choices. Selected physical transactions have no relevant interrupting damage modifier; see timing boundary below |
| Opponent defense / prevention | NEUTRALIZED | Existing Command and Conquer restrictions and absent opposing Arcane Barrier/prevention retain Phase I semantics |
| Exclusions | UNSUPPORTED | Induction Chamber/reactions, generic equipment/items, Fusion, multi-turn effects, unregistered text, broader Draconic/Lightning pools and all unknown relevant abilities |

All cards retain exact identity/pitch and full-text registry checks, even when used as pitch or
fuel. New hero/weapon/token text drift fails compatibility validation rather than executing
an old handler silently. Go Again restores AP only; it does not supply resources. `weapon.used`
means the once-per-turn allowance is spent (Pistol is repeatable); `heroUsed` means the costed
activated allowance, while Briar uses `earthMade` and played-type counts for automatic triggers.

### Minimum timing boundary

Fai and Aurora instants may be activated between resolved physical actions, including at AP0,
and do not close the chain. Costs/choices for a physical play are committed atomically; its
chain link, triggered damage/draw, token effects and Go Again resolve before the next decision.
For the exact allowlist, retrieving Flame or creating Lightning during the pending physical
transaction cannot modify that transaction's attack power, paid costs or already-fired play
trigger. The same relevant future decisions are available before/after the transaction.
An Embodiment created after a card was played never retroactively grants that card Go Again.
An effect invalidating this commutation requires a new timing window and is unsupported here.
Kano/Crucible retain actual pending layers and response choices, including announcement-time
amplification; no such choice is collapsed. Independent validation of these boundaries is pending.

### Termination and state equivalence

The old "one play consumes one card" proof is insufficient for Pistol and Flame. For N initial
real card instances in this allowlist: plays <=N+1 (only one Flame retrieval); pitch yield <=3N;
paid loads <=3N; total available AP <=5N+4 (initial AP, one Go Again per card, delayed AP, loads
and one applicable weapon Go Again); shots <=5N+4. Costed Kano activations <=N. Other relevant
weapon/hero allowances are once; layers resolve at most once per announcement. Explicit free
closures are bounded by the finite number of attacks. A conservative **20N+20** action bound
covers these categories, including resolutions, closures and Finish. It is derived, not an
arbitrary depth guessed from reference traces. Unknown resource generation/recursion is rejected.

The expanded solver measures workloads and merges only exactly equal runtime states after
removing append-only reporting `history`. Rules never read that log: all future-relevant card,
zone, counter, played-history, chain, token, usage, AP/RP, damage, modifier, stack and permission
fields remain in the key. It does not merge different damage totals or use heuristic pruning.
An active-path repeat returns UNKNOWN-INCOMPLETE with `cycle-detected`; time/state/depth cutoffs
also never establish a maximum. Optimal/terminal counts now count distinct states, not every
permutation of action traces. Up to three deterministic representative traces are saved.

## Phase III — pt-roster-0.4 (schema 4)

This section extends, rather than changes, the historical profiles above. The implementation
uses the supplied Phase III Stage A–B report and the PO's fixed roster/variant decisions.
Catalog 3.6.239 `functionalText` is matched in full by `phase-3/catalog-build.mjs`;
`phase-3/catalog-data.mjs` records 33 names, 53 identities (48 supported), 299 printings.
These are targeted named families, not whole-catalog or whole-hero support.

### Stage C shared-mechanic matrix and roster decisions

| Family | Existing origin | Phase III consumers | Classification / actual extension |
|---|---|---|---|
| Nth qualifying event in a turn | Ira's second attack | Arakni first stealth; Puffin second Crank | ACTIVE; separate turn counters, never reset by closing a chain |
| Steam counter removal | Teklo Plasma Pistol | Crank items and Golden Cog | ACTIVE; common `takeSteam`, optional entering choice only |
| AP-free play permission | Kano's as-instant permission | Dash I/O | ACTIVE; generalized class/subtype/cost predicate; once-only deck permission with +1 RP |
| Deferred next matching event | Crucible next arcane damage | Kassai next weapon hit | ACTIVE; one consumable event flag, not a generic rules language |
| Real token instances | Embodiments | Gold for Puffin/Kassai; Might for Terra/Kayo | ACTIVE creation; next-turn clauses explicitly scoped below |
| Scoped next-attack modifiers | Nimblism / Crucible | Prowl, Warrior/weapon/Earth buffs | ACTIVE; matching filter and chain duration |
| Stealth | Pure tag | Arakni / Uzuri | ACTIVE marker; no invented intrinsic resolution |
| Self reaction window | No atomic Phase II equivalent | Uzuri only | ACTIVE isolated Level C extension, not general reaction support |

| Exact hero ID | Equipped weapon(s) | Decision and relevant abilities |
|---|---|---|
| `arakni-solitary-confinement` | One Spider's Bite | GO; ACTIVE first stealth attack gets Go Again per turn; weapon attacks do not consume it |
| `puffin` | Teklo Plasma Pistol | GO; ACTIVE tap + destroy real Gold as an action; create Cog and choose Crank; second Crank draws |
| `kassai` | Two independently used Cintari Sabers | GO; ACTIVE successful-draw sword cost reduction, floor zero; banish two red/two yellow grave cards, next weapon hit Gold |
| `terra` | Redwood Hammer | GO mechanically; ASSUMED owner-authorized pre-Finish end-phase mapping; ACTIVE Earth payment bonus on Hammer |
| `dash-io` | Teklo Plasma Pistol | GO for a restricted three-item pool; ACTIVE top-deck play permission, printed cost +1, once per turn |
| `kayo` | One Mandible Claw (1H) | GO; ACTIVE one weapon zone, +1 attack power in every non-chain zone, first real effective-six-power discard creates Might |
| `uzuri` | One Spider's Bite | GO technical optional experiment; ACTIVE own Attack Reaction and genuine attacker substitution; isolated pool |
| `oldhim` | None | DEFER / UNSUPPORTED: defensive reaction cannot occur in this opponent-free profile |

The PO explicitly confirmed **effective**, not printed, power for Kayo's discard threshold.
Mighty Windup blue is printed five, effective six in hand, and printed five when attacking on
the chain. The card's own Instant self-discard is the only new discard action. It moves the
real hand instance to graveyard; pitch is not discard. Windup creates Might and Kayo can create
one additional Might once. Riled Up and Claw read actual effective-six discard history.
Mighty Windup is Brute/Guardian multi-class: class membership is OR, while every printed talent
must be supported. Catalog hero-family and Open compatibility are still required. This is
partial-state legality, not proof of legal deck construction or reachable complete game state.

### Classification of relevant text and timing

**ACTIVE:** printed costs and real payment choices, separate AP/RP, two Sword instance usages,
Crank steam removal on entry, successful draws, Gold cost two + destroy + draw + Go Again,
Puffin tapping, real item arena/grave transitions, color-specific Backup retrieval, Boost,
Boom Grenade hit damage, first stealth/second Crank counters, Kayo zone power/discard flags,
all registered offensive modifiers and Uzuri's scoped window. Full exact text and per-ability
classifications are retained in the generated card entries.

**ASSUMED:** the existing public ordered partial-state turn and unopposed damage projection;
commuting atomic windows for the small physical/item pool; token/item start-of-next-turn
clauses are recorded but not executed because this objective ends before that turn.
**Might does not grant power now.** Golden Cog and Crank item upkeep happens next turn, not
immediately at zero steam. No unrestricted remove-counter action exists.
Terra's official beginning-of-end-phase optional Earth-in-pitch/pay-one/create-Might trigger
is mapped, by explicit owner decision, to one optional `terra-finish` action immediately before
Finish. That action checks Earth in pitch, pays one RP, creates a real observable Might and
locks the state to Finish. No attack, pitch-for-something-else or additional ability can follow.
This simplification does not pretend a created Might improves current-turn offense.

**NEUTRALIZED:** Isolate's Dominate, Spider's Bite Piercing and opponent defensive debuff,
Cintari Saber's defended-by-attack-card bonus (never granted), Mini Forcefield Ward and absent
opponent blocking/prevention. The supported pool deals no damage to its owner. These clauses
are explicitly reported rather than silently applied as bonuses. Existing Kano arcane defense
classification remains unchanged in the frozen profile.

**UNSUPPORTED:** every Reprise card, including graveyard/pitch material for Kassai; Oldhim;
Kayo Berserker Runt/random die and Strong-arm/crowd; Kassai Cintari Sellsword end-phase variant;
Induction Chamber and general attack-reaction cards; broader item rules, Fusion, multi-turn
objectives, opponent simulation, unregistered abilities and text drift. Dash I/O specifically
excludes Boom Grenade: playing it during an attack could change that pending hit and would
require another window. It is supported for Puffin's normal Action play only. Uzuri excludes
Prowl and unresolved on-attack/modal/item effects, not merely their keywords.

Dash I/O's clean cost-0/1 Mechanologist Item pool is Backup Protocol RED, Backup Protocol BLU,
and Mini Forcefield. `Item` is a **subtype**, not the main card type. RED/BLU cost two to
activate as an Instant, destroy their actual arena instance, and retrieve the stated red/blue
Mechanologist attack action from graveyard, never from pitch or an unresolved chain link.
An item played from the deck costs its printed RP plus one and no AP; it enters on a separate
resolve action with optional Crank. Once-use is consumed on announcement. AP can be zero.
The permission descriptor generalizes Kano's established source/type restriction and AP-free
semantics; the byte-frozen historical Kano executor is deliberately not migrated.

Targeted rules confirmation only, rather than repeating Stage A–B research:
[CR 8.1.1d](https://rules.fabtcg.com/en/cr/08-keywords/) retains Action type when played as
an instant and removes the AP cost; [CR 7.0.1a](https://rules.fabtcg.com/en/cr/07-combat/)
allows this during combat without closing the chain. The selected item operations commute
with resolved attacks; no selected effect modifies an unresolved attack. Consequently IO does
not gain a general mid-attack window, and the Grenade exclusion is important.
[Official Bright Lights notes](https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/bright-lights-round-the-table/)
and [Dash priority clarification](https://legacy.fabtcg.com/en/articles/back-alley-oracle-12-tokens-triggers-and-tardiness/)
place top-card visibility at priority, not halfway through payment. No extra decisions are
exposed during payment or an unresolved item layer.

### Uzuri isolated experiment

The attack card is announced, its AP/RP costs paid and on-play counters updated before the
Reaction Step opens. Damage/on-hit/Go Again wait for `resolve-attack`. While pending, normal
plays, weapon abilities, Finish and chain closure are unavailable. Uzuri may once banish a
real hand card face down and reveal it. If it is an attack action costing at most two, move the
original stealth attacker to deck bottom and move the banished instance onto the SAME chain
link as the attacker. Otherwise the revealed card stays banished and the once allowance is
still spent. This is real zone replacement, not copying its power or playing another card.
It does not charge the replacement's printed cost, count a new card play/attack, or run new
on-play effects. Original card-bound bonuses are dropped. The replacement's own on-hit text
works: Snatch can draw the bottomed original when it is the next card. Once-use remains spent
if that original is played again. These transitions and card conservation have dedicated tests.

[CR 8.1.2a](https://rules.fabtcg.com/en/cr/08-keywords/) permits the attacking player's own
reaction; [CR 7.4](https://rules.fabtcg.com/en/cr/07-combat/) places it after attack costs and
before damage. This corrects the supplied A–B report's suggestion of a pre-cost window; no
opponent or generic priority/reaction stack was added. Generic replacement interactions,
reactions responding to reactions and unknown attack-triggered cards remain UNSUPPORTED.

### State, termination and version preservation

Schema 4 / rules `pt-roster-0.4` / engine and registry `0.4.0` add real weapon arrays, arena
item instances/steam, Gold/Might/Cog instances, tap/once flags, successful draw and discard
history, separate event counters, filtered modifiers, delayed Gold, item stack and pending
attacker/link identity. The exact-state solver retains **all** those fields, damage, zones,
ordered deck and counters; it removes only the append-only reporting history from the key.
No supported rule reads that log. A repeated active state, depth/state/time limit returns
UNKNOWN-INCOMPLETE with maximum null, never a VERIFIED bound. Default budgets remain
100,000 states and 10 seconds; optimum/counts are exact states, not counts of every permutation.

The old `20N+20` bound is NOT assumed for schema 4. For this exact allowlist let N be the number
of unique real card instances (Gold/other token instances are separately bounded):

- No effect retrieves from pitch. Each real card can be pitched at most once, so pitch supplies
  at most 3N RP; no effect creates RP. Pistol loads therefore number at most 3N.
- Backup items each destroy once and retrieve only attack cards, never other items. Across
  at most N retrievals and Uzuri's one return of an original to deck, there are at most 2N+1
  card plays. Draw changes location, not this bound. Items cannot loop through retrieval.
- Crank removes a counter only on entering a real item, plus Puffin's one Cog: at most N+1.
  Kayo discards remove real cards; generated Might has no current-turn activation.
- Initial AP, Go Again, Lead, Crank and loading conservatively generate at most 8N+10 AP.
  There are at most two once-only equipped weapons except repeatable Pistol, whose shots spend
  AP and a bounded loaded counter. Extra loads while already loaded consume RP, not create it.
- Gold starts at at most two and Kassai adds at most one. Each Gold is consumed once. Puffin
  taps once; Kassai, IO, Terra and Uzuri once-use never reset. IO adds at most one resolve step;
  Uzuri adds at most one reaction plus one explicit resolve per attack-card announcement.
- Explicit closes require a nonempty chain, so number at most the attack announcements. Finish
  occurs once. Counting card plays, payments folded into actions, loads/shots, discards,
  token/hero/item activations, reaction resolves and closures stays below 40N+80. This deliberately
  loose additive cap has slack for all constants above; it is not inferred from observed depth.

The cap is valid only for these finite registries, no free pitching and no recurrent card or
resource generators. Level C changes must re-prove it. State budgets may exhaust first.

`phase-2-baseline/` is a byte-frozen executable archive of the baseline's sources (including
its nested Phase I dependencies). Schemas 1–3 dispatch there. All 43 original input JSON files,
both certificate files, maxima, search counts, traces and implementation fingerprints are
unchanged. The original 74 tests still run through their preserved behaviors; the historical
Level B hash test now points to that archive. This avoids recertifying old content against a
new engine. Root schema uses an explicit old-schema reference plus schema 4. New source/input
fingerprints cover the archive hash, solver, registry, schema, permission and payment helpers;
only `phase-3/` certificates are regenerated by the current CLI.

## Optional MAXIMUM_VALUE experiment — pt-value-0.1 (schema 5)

This is a separate PO-authorized product experiment after Stage I, not a change to Phase III's
rules or the 68 existing damage objectives. It uses **only Terra**, with the same physical
rules/actions, real instances, costs and owner-approved pre-Finish boundary. No new rules
research, card, hero, token, life state, action or timing window is introduced.

The schema entry point for the combined framework is `value/puzzle.schema.json`, which refers
to the frozen schemas 1–4 and adds schema 5. Existing `puzzle.schema.json`, engine, solver,
registry, validator, inputs and certificates remain unchanged. `value/engine.mjs`,
`value/solver.mjs` and `value/validator.mjs` are a narrow evaluation facade; old objectives
explicitly delegate to their unchanged implementations. CLI and the prototype use this facade.

### Versioned adjustable product hypothesis

`value/registry.mjs` defines `value-weights-0.1`, not official FAB values:

| Contribution | Weight | Classification |
|---|---:|---|
| Actual physical + arcane damage | 1 per point | ACTIVE |
| Might generated this run | 1 per token | ACTIVE |
| Gold generated this run | 1 per token | ACTIVE registry entry; no other hero enabled |
| Golden Cog generated this run | 1 per token | ACTIVE registry entry; no other hero enabled |

`value = actual damage + sum(generated token count × token type weight)`.
One explicit frozen weight definition per type makes later changes local and reviewable.
The weights and interpretation are **ASSUMED product policy**, explicitly adjustable. A weight
change requires a new weight/profile version and new value certification, never a relabeling
of old damage proofs. Unsupported tokens fail closed.

This is **gross generation**, not end-of-turn inventory or an economic estimate. Initial
permanents give no creation credit; each actual `create-token` event contributes once. A
consumed token retains its creation credit under the PO's stated formula. Actual damage is
added only once from the existing physical/arcane pools. No projected Might buff, estimated
Gold draw payoff, Cog/AP value or other indirect/future damage is added again. If a future
supported token enables actual damage, that damage enters its real pool once; the token still
has its separate single creation credit. This is an activity/creation metric and can reward
turnover; it must not be advertised as a calibrated residual board valuation.

An alternative future policy could value surviving Might differently from immediately usable
Gold/Cog, or give only residual-inventory credit to consumed tokens. These are documented
alternatives, not silently implemented changes to the equal-weight experiment. No life gain,
RP balance, AP balance, steam inventory, real-card draw or other non-token benefit earns points
in v0.1. No own-life state exists in the current executors. Life, Inertia and Bloodroot Pox are
future candidates requiring a separate scope/rules decision; none is added to a registry here.

### State equivalence, termination and results

The value facade adds `valueGenerated` counts, initially zero, from the actual creation events
of each executed action. This ledger is retained in the solver key. Evaluation never scans
ignored reporting history, nor infers generation from surviving tokens or token serial numbers.
This matters if a future approved token can be consumed. Replay deterministically reconstructs
the ledger. Physical damage and existing token timing remain unchanged: Might still grants no
current-turn power.

No legal actions, resources or transitions are added. The Phase III 40N+80 finite-action proof
therefore applies unchanged; the extra bounded counters only refine state equivalence. Default
budgets remain 100,000 states / 10 seconds. Exact-state counts are not all trace permutations.
INVALID and UNKNOWN-INCOMPLETE still fail certification; truncated searches have maximum null.
UNSOLVABLE remains available for unreachable MINIMUM_DAMAGE through the old implementation;
MAXIMUM_VALUE, like MAXIMUM_DAMAGE, has no threshold and maximizes the reachable terminal set.

The single test puzzle uses yellow Mighty Windup's **real** self-discard and Terra's existing
boundary, with a genuine resource/attack tradeoff: 10 damage/no tokens versus 9 damage/two
Might = **11 value**. One Might is created by Windup, the other by Terra. The latter spends the
last RP and permits only Finish afterward. No invented current-turn token damage or free
discard is needed. Both policies are exhaustively compared on identical initial cards.

## Optional Arakni Infect / Bloodrot value experiment — schema 6

This separately authorized extension corrects an overly broad earlier conclusion: the audit
of 19 already registered Arakni cards did not establish the absence of compatible cards in the
Assassin catalog. Infect was unregistered, not incompatible. The PO supplied the exact card
and token text and the no-payment valuation decision. Only their stats/metadata were checked
against pinned `@flesh-and-blood/cards` 3.6.239; no new broad rules investigation was needed.

| Exact card identifier | Cost | Power | Pitch |
|---|---:|---:|---:|
| `infect-red` | 0 | 3 | 1 |
| `infect-yellow` | 0 | 2 | 2 |
| `infect-blue` | 0 | 1 | 3 |

All are Assassin Action — Attack, have Stealth, and catalog Open/Arakni compatibility. Their
full `functionalText` is exactly `**Stealth**` followed by the on-hit creation of one Bloodrot
Pox under the hit hero's control. `bloodrot-pox` (not **Bloodroot**) is a Generic Token — Aura.
The exact catalog text destroys it at the beginning of its controller's end phase and deals
two damage to that controller unless they pay three RP.

### ACTIVE actions, ASSUMED future payoff

Infect's attack, Stealth marker, first-stealth Arakni Go Again and positive-hit token creation
are ACTIVE. A zero-power attack does not hit and creates no Pox. Each positive Infect hit
creates one distinct token with `controller: 'opponent'`. No own Might, life gain, equipment,
opponent hand/life/RP state, opponent choice or opponent turn simulation is added.

**ASSUMED owner decision:** for value only, Bloodrot Pox represents **two guaranteed future
damage under the no-payment policy**. The opponent's option to pay three resources to avoid
that damage is deliberately ignored because the profile does not model opponent state. This
is not a claim of unconditional damage in official FAB or a probability estimate. The token's
`you`/`your end phase` refers to its opponent controller, not the attacking player. Its end
phase is not our Finish; Finish neither resolves nor destroys Pox here.

`value-weights-0.2` in `value-infect/registry.mjs` centrally extends the frozen v0.1 weights:
Might/Gold/Golden Cog remain1 as abstract unquantified future-value markers; Bloodrot Pox is2
because the printed damage amount is quantified, **conditional on the ASSUMED no-payment
policy**. Damage's anchor stays1. Pox creation adds two to the value ledger only. It never adds
two to physical/arcane damage as well, never schedules an actual future tick in this one-turn
engine and never infers that our player controls the affliction. Thus there is no double
addition of its forecast payoff. Source/weight/assumption changes invalidate new proofs.

### Isolated compatibility and termination

The combined schema entry point is now `value-infect/puzzle.schema.json`: it references the
unchanged schemas1–5 and admits schema6 only for Arakni, with exact versions and explicit
`setup.assumptions: ['bloodrot-no-payment']`. MAXIMUM_VALUE is the one canonical new case;
MAXIMUM_DAMAGE is also accepted in this profile solely to compare the same new card state.
No existing damage input changes meaning and Infect is not retroactively admitted into old
profiles, Uzuri or other heroes. Initial Pox/other tokens and unknown text/effects are rejected.

Schemas1–5 continue executing their original source files and verifying their original hashes.
The schema6 physical executor is an isolated copy of the Phase III resolver, using its own
merged four-identity registry/validator/payment helper and one added on-hit effect. This avoids
mutating old shared registries or relabeling old certificates. Old Arakni reference traces are
differentially checked against the frozen executor after removing the new reporting fields.

No new action, resource generation, priority window or repeatable card recovery is introduced.
Pox creation is a bounded passive hit effect, not an action. The 40N+80 action bound therefore
still holds. Tokens, opponent-controller markers and `valueGenerated` counts remain in the
exact-state key; only append-only reporting history is excluded. One hit gives one creation
credit; unknown tokens fail closed. Budgets/cycle handling and VERIFIED versus incomplete
proof semantics remain unchanged. Historical Terra/Kassai limits are not reopened or changed.

## Initial token declarations and Kassai damage depth — schema 7

This owner-authorized **MAXIMUM_DAMAGE** content extension is separate from value scoring.
The first asset is one Gold already controlled before the turn. Gold's rules, Kassai's draw
condition, independent Cintari Saber usages and Driving Blade were already registered; no
Attack Reaction, Cintari Sellsword token or larger Warrior pool is introduced.

### General initial-state capability

The current combined schema entry point is `initial-tokens/puzzle.schema.json` (schemas1–7).
Schema7 replaces the old inline `initial.tokens` instances with a required top-level declaration:

```json
"initialTokens": [{ "type": "gold", "count": 1 }]
```

`type` is the canonical catalog identifier, not the capitalized display name. An empty array
means no initial tokens. Each type appears once with an integer count1–2; total initial token
budget is2. Counts zero, negative, fractional, strings, duplicate types, unknown fields/types
and simultaneous `initial.tokens` are invalid. The finite cap preserves the existing solver
constants; a larger future budget needs an explicit bound/version decision.

`initial-tokens/initial-tokens.mjs` expands declarations deterministically into distinct UIDs,
avoiding real card and weapon identities. Token controller/steam metadata comes from the
eligibility registry, not arbitrary author fields. Expansion grants no RP, AP, draw, discount,
creation event or score. Starting assets are part of the initial snapshot, not generated this
turn. They are displayed immediately and restored by Restart.

The format/helper is hero-independent. Gold is ACTIVE for all seven heroes admitted by this
physical profile, not special-cased to Kassai/Puffin; an Arakni regression uses exactly the same
initial Gold/draw action and receives no sword discount. Eligibility fails closed: Might and
Golden Cog initial instances are explicitly UNSUPPORTED until their start-of-turn destruction/
upkeep has proper snapshot semantics. Existing current-turn creation of those tokens is not
changed. Arbitrary tokens, opponent-controlled assets and extra heroes are not silently enabled.

Schemas1–6 and all70 existing inputs/certificates remain frozen. Schema7 validates the same
Phase III physical cards/setup through the unchanged validator, then attaches the separately
validated starting assets. It forwards actions/payments to the exact existing executor; there
is no new physical resolver or shortcut discount. The new facade/schema/helper are fingerprinted.
MAXIMUM_VALUE is rejected for schema7; the value weights and experiments are not modified.

### Real two-step Gold / Kassai interaction

Gold is an Action: pay **two RP**, destroy that instance, draw one card, Go Again. AP is
consumed/refunded normally. Only a **successful draw** increments `drawn`. Kassai's existing
hero condition then reduces a Sword activation by one RP, floored at zero. No Gold property
modifies weapon costs. Empty-deck Gold still costs two and is destroyed but gives no discount;
Gold drawn by another hero does not grant Kassai's ability. Initial Gold by itself has no draw
history and both Sabers still cost one to activate before any actual draw.

Driving Blade **red** is the one selected extension card: cost2, +3 power and Go Again to the
next weapon attack, with its own Go Again. Two copies are used, already supported in the
registry. Each is interleaved with a different Sword. Stacking both before the first Sword
puts both power buffs on that attack, but Go Again does not give two AP. No general reaction
window, Run Through or Blood Follows Blade/Sellsword implementation is needed.

The new case `damage-kassai-71-gold-and-blades` starts with four hand cards (two red Driving
Blade, red Wounding Blow, blue Wounding Blow), one blue Wounding Blow as the ordered deck,
one declared Gold, two independent unused Cintari Sabers, AP1/RP0. Its maximum is14 damage:
Gold costs the first blue pitch and draws the second; both blues supply six RP in total,
paying Gold2 plus Driving Blades4. Both Swords then cost zero because Kassai has drawn.
Each Sword hits for5 and has Go Again, allowing the red four-power attack after both.
Stacking both buffs instead produces8+2 and ends without the final attack. Playing Gold late
can require sacrificing that finisher; attacking before receiving Go Again spends the last AP.

The finite 40N+80 action bound is unchanged: at most two starting Gold plus the existing
once-only hero-generated token, each consumed once. Gold costs RP and grants only its ordinary
Go Again; no resource/asset loop exists. Draw history, tokens and both weapon usages are in
exact-state equivalence; only reporting history is excluded. Incomplete searches still cannot
certify a maximum. Independent quality/review and publication remain PO-controlled.
