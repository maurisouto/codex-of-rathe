# Stage C implementation and impact matrix

Qualitative complexity is engineering judgment, not measured effort. Exact rules and
classifications are in ../RULES.md; the PO fixed Stage D's order and roster before this work.
No speculative primitive or production API was introduced.

| Mechanic / beneficiary | Card family and reuse | New state / actions | Timing and branching | Termination / equivalence / regression | Strategic value; complexity |
|---|---|---|---|---|---|
| First stealth / Arakni | Isolate/Prowl; Ira-style nth counter | `counters.stealth`; normal play | No new window; Prowl chain filter | Counter survives closes; exact key; old profiles archived | Openers and chain sequencing; low |
| Crank / Puffin, IO | RED/BLU, Mini, Grenade, Cog; Pistol steam primitive | Real arena steam, `counters.crank`; entering choice | Two entering choices; second Puffin Crank draws | Entry finite; no later Crank button; counter/key retained | AP vs Boost/deck order; low–medium |
| Gold/Cog / Puffin, Kassai | Shared token instance model | Gold cost/destroy/draw; tap; Cog creation | Normal action closes chain; no invented intrinsic Cog GA | Two initial Gold + one Kassai Gold; tap/key retained | Token opportunity cost and draw; low |
| Sword modifiers / Kassai | Draw Swords/Hit and Run/Driving Blade; filtered buffs and Crucible-style one-shot trigger | Weapon UID usages, successful draws, `goldPending`; colored grave banish | Action + delayed next weapon hit | Banish/destroy/once finite; two swords never share usage | Payment/draw/weapon order; medium |
| Boundary Earth / Terra | Earthlore/Autumn; existing pitch/payment and token instances | `ending`; `terra-finish` | Owner ASSUMED immediately before Finish, no further action | Once then terminal; key includes ending | Observable hero identity, no current Might payoff; low technical, limited offense |
| Typed instant permission / IO | Clean three-item pool; Kano AP-free permission model | Once flag/item layer; `io-play`, item resolve | Printed RP+1; no AP; full payment before next choice | Once-only play, destroy-once retrieval; exact stack/deck/arena key | Deck-top vs fuel vs RP; medium |
| Discard / Kayo, Terra | Real Mighty Windup Instant, not free discard; Riled Up/Claw | `discardedSix`, first-discard flag; registered self-discard | Atomic optional Instant between selected actions | Removes a real card; Might has no current action; flags/key retained | Discard vs pitch; low |
| Zone power / Kayo | Printed attack data, same physical resolver | `powerInZone` derived from hero/zone | No new window; effective threshold before discard | Pure derived value; do not add it to chain damage | Blue printed5 qualifies off-chain6; low |
| Replacement / Uzuri | Shared Stealth; selected generic cards/Snatch only | `pendingAttack`, same-link UID, once flag; reaction/resolve | Genuine own Reaction Step after costs, before damage | One return to deck; bounded extra resolves; pending identity/buff/key retained | Avoid printed cost, lose old buff, draw old card; medium–high isolated |
| Earth data / Oldhim and Terra | Reuse catalog talent metadata only | No Oldhim action | Oldhim defense window cannot arise | Oldhim remains INVALID | No claimed offensive value; deferred |

The solver is the existing exhaustive exact-state approach, not a new algorithm. New state is
not collapsed into an attack-power scalar. Historical schema-1/2/3 execution and certificate
hashes remain frozen; only schema 4 uses the additions. RULES.md proves the new 40N+80 cap and
lists the budgets and unsupported windows. Authoring broader cards may invalidate that proof.
