# Terra limits and Kassai / Arakni value follow-up

**Arakni scope correction:** this historical audit inspected only already registered cards.
The newer Infect/Bloodrot extension supersedes its broad absence conclusion; see
[CORRECTIONS.md](../CORRECTIONS.md). Terra/Kassai rules findings remain unchanged.

Base: `3d708b5f4a10491374db7225e05facec50b7f2aa`, same isolated Phase III branch/worktree.
This is a read-only rules/feasibility audit with regression tests. No executor, schema,
weights, puzzle input or certificate is modified. There are still 69 canonical cases.

## Priority audit: Terra was already correct

Exact existing guarantees in `../phase-3/engine.mjs`:

- Line 29 requires Terra, `!heroUsed`, and an Earth card already in pitch. `payments(s,1)`
  enumerates alternative legal payments for **one** cost. The loop enumerates choices; it
  does not execute the hero trigger multiple times or let the player choose its amount.
- Line 71 executes exactly `pay(s,action.pitch,1,emit)`, sets `heroUsed=true` and `ending=true`,
  then invokes `token('might')` once. It never loops over resource balance or creates a token
  per pitched card/RP. Pitching a blue for the one-RP cost leaves change; it is not paying
  three RP to create three Might.
- Line 21 makes Finish the only legal action in an ending state. Line 42 rejects any action
  outside the enumerated legal set, including replaying the previous hero action or supplying
  an invented count/cost field. The terminal guard at line 20 blocks everything after Finish.
- Lines 72–74 handle an actual Windup self-discard separately. Each Windup may create its own
  Might without spending Terra's hero allowance. Terra does not receive Kayo's extra token.

Existing `phase-3/engine.test.mjs`, line 58, already checks the boundary/cost/Finish-only rule.
The original `value/value.test.mjs` tradeoff and full-tree ledger tests already distinguish the
Windup Might and the single hero Might in value69.

New `follow-up-audit.test.mjs` additionally verifies:

1. A real line ending with two floating RP still spends one and creates one Might. A separate
   adversarial state-only 99-RP stress check has the same result; it is not a new puzzle setup.
   Repetition, a count of two and a cost override are rejected.
2. Three legal pitch choices independently resolve the same single trigger; they cannot be
   chained. Surplus pitch RP is retained correctly.
3. Two separate Windup discards can create two Might, followed by Terra's one Might (three
   total from three distinct sources), with exactly one hero event and Finish-only afterward.

**No Terra bug and no material correction.** No Terra certificate is reissued. Damage maxima
for 53/54/55 remain **12/10/15**. Value69 remains **11 value = 9 damage + 2 Might**; only one
of those Might is from Terra. The complete CLI check re-verifies the old proofs unchanged.

## Kassai is once-only; no qualifying new value puzzle

The existing engine is already correct: line 35 requires `!heroUsed`; line 80 banishes exactly
two red and two yellow grave instances, sets `heroUsed=true` and installs `goldPending=true`.
Line 51 clears that flag **before** creating one Gold on the next positive weapon hit. Later
hits cannot generate more. A new test leaves enough correctly colored grave cards to pay a
second cost and hits with both Swords; no reactivation or second Gold is possible.

The colored banish cost is real, but it consumes cards already in graveyard, not RP. The action
requires an available AP and then refunds it through Go Again. There is no other supported
Kassai grave-retrieval/consumption mechanic competing for those cards. Its action can close a
chain and must precede the relevant hit; neither fact makes one Gold worth more than one point.

The currently legal registered Kassai pool has **22 Action identities**, with no card token
creation source. Its only generated value token is the hero's at-most-one Gold. Initial Gold
is not generated this run; consuming Gold does not generate another Gold. With unchanged
unit weights, every terminal line has `V = D + G`, where `G` is zero or one and damage is an
integer. If the maximum damage is M, any line sacrificing damage has `D <= M-1`, hence
`V <= M`. It cannot strictly beat a maximum-damage line, which has value at least M.
A one-damage sacrifice may add a **tied** value optimum; this is not a strict preference like
Terra's 9+2 > 10. Giving more weight to Gold or introducing a tie-break would change the product
experiment and is not done simply to force a result.

Complete read-only terminal frontiers of the four existing Kassai cases:

| Case | Max damage without generated Gold | Max damage with one generated Gold |
|---|---:|---:|
| 50 | 10 | Unreachable |
| 51 | 8 | 10 |
| 52 | 12 | Unreachable |
| 67 (Stage I) | 8 | 10 |

Cases 51 and 67 already reward the Gold/draw line under damage scoring; adding its point does
not demonstrate sacrificing immediate damage for superior total value. No new Kassai input or
certificate is authored, and schema5 is not broadened. This is a negative scoped outcome, not
a claim that no interesting Kassai damage puzzle or equal-value alternative exists.

## Arakni: no compatible non-damage value source

All **19 currently legal Action identities** were checked through the actual validator, not a
naive text/class filter. None creates a token or has a supported item/Windup token effect.
Arakni's own ability grants first-stealth Go Again; Spider's Bite creates no token. Windup is
Brute/Guardian and is rejected; the registered Gold/Cog sources belong to other heroes/classes.
Draw/AP/Go Again may enable actual damage but do not independently earn value in v0.1.
Therefore **Arakni has no non-damage value source compatible with the current metric**. No
Arakni value input, weight, mechanic or permission is invented.

## Evidence and handoff

`follow-up/audit.json` records legal pool identities/full text and exact-state frontiers. All
six new tests pass; the full suite and CLI outputs are recorded in `follow-up/`. The byte guard
compares all 69 complete input JSONs and all four certificate files with base 3d708b5. Existing
source fingerprints and search evidence must still verify. No recertification or browser
rerun is needed for unchanged runtime/UI; the requested full tests and CLI check are executed.
No weight/version change, no new canonical puzzle, no publication, review request, merge or
deploy. The PO decides whether to change future value policy; this audit does not do so.

Final verification: **124/124 tests**, **69/69 VERIFIED** in CLI. All 69 input JSONs and four
certificate files are byte-identical to 3d708b5; maxima, counts and traces are unchanged.
No canonical puzzle was added and no old certificate was written.
