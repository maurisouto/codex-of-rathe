# Independent Phase III derivations

Reviewed baseline: `4facbd1fc0de3a344696cd0999663188d157c023`.
These arguments use the printed card values, resource/AP accounting and official rules,
not an invocation or a copy of the delivered engine/solver. Solver agreement is checked
separately. The opponent contributes no blocks, reactions or prevention in this profile.

## 59 — Kayo: maximum 9

Discard blue Mighty Windup (printed 5, effective 6 in hand). It goes to graveyard;
its ability and Kayo create two Might tokens, neither useful this turn. Pitch blue
Wounding Blow for 3 RP, activate Mandible Claw for 2: 3 damage, Go Again, RP1/AP1.
Pitch yellow Wounding Blow for 2 and pay 2 for red Brutal Assault: 6 damage,
RP1/AP0. Finish: **9**.

Upper bound: there is no Lead or other extra AP source. Only the single Claw can
return an AP, and only after the discard. Every playable attack card then ends the
turn's attacks; the largest is Brutal Assault at 6. Therefore 3+6 is an upper bound
and the line attains it. Playing Windup instead costs 3 for 5 damage; pitching it
does not unlock Claw's Go Again. The off-chain +1 never increases combat damage.

## 52 — Kassai: maximum 12

Pitch the hand blue Wounding Blow (3) for red Draw Swords (3). Draw the ordered
blue Wounding Blow; successful draw makes both swords cost zero. Draw Swords
installs +3 for the next Warrior attack. Play blue Hit and Run before the first
sword: first sword is 2+3=5 with Go Again. Play red Hit and Run after that weapon
attack: second sword is 2+3=5 with Go Again. Play the drawn Wounding Blow for 2.
Finish: **12**.

Upper bound: activating Draw Swords requires either the hand blue Wounding Blow
or blue Hit and Run as payment; the other two hand cards supply only 1 each and
cannot also retain Draw Swords. Paying with Wounding Blow retains both Go Again
grants. Blue-before/red-after yields the largest post-weapon bonus, +3; reversing
those grants yields only +1. Both swords (4), Draw Swords (3), that bonus (3), and
the only remaining finisher (2) total at most 12. Paying with blue Hit and Run
leaves one weapon Go Again grant: spending it before the first sword cannot also
give the second sword Go Again. It cannot produce a larger line. Without Draw
Swords there is no draw/discount/+3; one blue must fund the swords and there is
only one extra Go Again grant after a weapon attack, so this branch is smaller.

## 62 — Uzuri: maximum 10

Play red Lead the Charge (net AP1, bank its next-action trigger). Play red Isolate
for 0 RP: AP is paid before combat, then Lead supplies AP1. In the Reaction Step,
banish red Brutal Assault from hand, reveal it, bottom the actual Isolate, and
install Brutal Assault as the same link's attacker. Its cost 2 is not paid because
it was not played. Resolve for 6. Play red Wounding Blow for 4; Finish: **10**.

Upper bound: Lead supports at most two non-Go-Again card attacks. Swapping replaces
Isolate's 3 with Brutal Assault's 6; it does not add a third attack. The remaining
best attack is Wounding Blow's 4. All hand pitches are red: the weapon needs two
cards, leaving at most two cards including any Lead/stealth/payload. Its extra
1 damage cannot preserve the 6+4 combination. Without the swap, paying 2 for
Brutal Assault consumes two hand cards and loses either the second attack or its
AP support. Thus 10 is both attainable and maximal.

## 64 — Uzuri: maximum 11, including a genuine swap line

Pitch blue Wounding Blow (3) for Spider's Bite (2): 1 damage, RP1, AP1 via Go Again.
Play Lead; play Isolate and consume Lead's next-action AP. Swap in Snatch in the
Reaction Step: the real Isolate goes to the bottom of the empty deck. Snatch
hits for 4 and draws that same Isolate UID. Play the arsenal Nimblism **after**
the swap, then the returned Isolate: 3+3=6 damage. Finish: **1+4+6=11**.

Upper bound: Lead provides only one extra card-attack AP, so at most two card
announcements deal damage. A substitution changes one attacker and supplies no
new AP. The available best two attacks are Snatch (4) and Isolate (3); Nimblism
adds at most 3 once. The single weapon adds at most 1. Thus 11 bounds all lines.
The swap line attains it with actual zone movement. Nimblism before the first
Isolate is consumed by that original and cannot transfer to Snatch: the same
swap route then deals only 8. A failed reveal remains banished and still spends
Uzuri's once-per-turn permission. These are distinct from simply changing power.

## Official cross-checks

- [CR 5.1: play and cost sequence](https://rules.fabtcg.com/en/cr/05-layers-cards-abilities/):
  payment precedes a successfully played card and combat.
- [CR 7.4: Reaction Step](https://rules.fabtcg.com/en/cr/07-combat/):
  Attack Reactions belong after the attack/defend steps, before damage.
- [Outsiders release notes](https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/outsiders/):
  Uzuri changes the real attacker; no play/attack trigger or transferred card-bound modifier;
  an ineligible reveal remains banished. Arakni counts the first qualifying stealth attack.
- [Heavy Hitters release notes](https://legacy.fabtcg.com/en/resources/rules-and-policy-center/release-notes/heavy-hitters/):
  Kayo modifies non-chain power, including a discard threshold; one weapon zone only.
- [Kassai official text](https://judge.fabtcg.com/cards/detail/2844/):
  successful draw discounts sword activations, not general card costs; grave costs are two
  red and two yellow real cards, not cards still in pitch or on the combat chain.

This is a review of the explicitly narrowed single-turn profile, not a proof for
arbitrary Flesh and Blood cards or an approval of gameplay quality.
