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
responses remain unsupported Level C work. Kano/arcane, real opponent state, randomness, defense,
survival, exact-damage and next-turn goals are outside this experiment.
