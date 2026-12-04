# Bounded correction after Mission C

The independent [Mission C report](./mission-c/REPORT.md) remains historical evidence against
Mission B baseline `edb7c490c9653052cf4a247990deb04475fe99ab`. This correction does not claim a
new independent review verdict or human quality approval.

## Corrections

1. Puzzle IDs require `typeof id === 'string'` before the schema regexp. Numeric `9` now
   returns INVALID from validation/solver/certification, with a regression test.
2. Hero lookup checks string type and `Object.hasOwn` on both hero and card registries,
   rejecting unknown/inherited keys before accessing metadata. The exact `constructor`
   reproduction returns INVALID without throwing; tests also cover `__proto__`, `toString`
   and non-string values. No hero/card mechanics were changed.
3. Collection regression traverses all puzzles and locates certificates by stable ID. Fixed
   development maxima are asserted separately by ID; gameplay fixtures no longer use array
   positions. Browser readiness derives the expected selector count from the served collection.
   Future Level A additions do not require extending an eight-element expected array.

Mission C's four JSON inputs and its existing collection registration are preserved. The
independent checker and all historical reports, attempts, probes and logs are retained. Its
`authoring.test.mjs` keeps all good/bad route checks, replaces positional selection with ID
lookup, and continues to enforce original input hashes/maxima/states/leaves/traces. The old
implementation fingerprint assertion is necessarily replaced by current certificate validation:
fixing `engine.validate` invalidates the old fingerprint by design. New certificates record the
corrected source fingerprint. Gameplay rules/registry versions and all twelve input definitions
are unchanged; no puzzle was redesigned and no additional puzzle was created.

## Final evidence

| Check | Result |
| --- | --- |
| Original suite plus Mission C authoring tests | 29/29 passed |
| Mission C's engine-independent checker | 9 / 14 / 22, unchanged |
| `cli.mjs certify` then `cli.mjs check` | 12/12 VERIFIED, 3,076 states, reference replays reproduce |
| Numeric ID 9 and hero `constructor` probes | Both INVALID, no uncaught exception |
| Canonical browser smoke | 24/24: all 12 at 390/1280px, actions/results/reference replay/restart/overflow checks |
| Diff whitespace check | Source/docs pass; two existing trailing-space warnings in the preserved historical Mission C TAP log |

The original eight maxima remain **9, 14, 11, 14, 9, 22, 13, 13**. Mission C's four maxima
remain **16, 16, 17, 13**, respectively:

- `ira-09-empty-library-refund`: 16
- `ira-10-buff-beyond-the-toll`: 16
- `dash-11-clear-the-draw`: 17 (minimum objective >=16)
- `ira-12-draw-fuel-late`: 13

Current certificates: `evidence/certificates.json`; concise probe/hash/results register:
`evidence/correction-summary.json`; test output: `evidence/correction-tests.txt`; independent
rerun: `evidence/correction-independent.json`; current canonical browser evidence:
`evidence/browser.json`. Mission C's original evidence is preserved under `mission-c/`.

Reproduce from the repository root:

```sh
node research/perfect-turn/cli.mjs check > /tmp/perfect-turn-check.json
node --test research/perfect-turn/engine.test.mjs research/perfect-turn/mission-c/authoring.test.mjs
node research/perfect-turn/mission-c/independent-check.mjs
PORT=4184 node research/perfect-turn/serve.mjs
# In another terminal, with local Chrome CDP available on 9337:
PERFECT_TURN_URL=http://127.0.0.1:4184 node research/perfect-turn/browser-smoke.mjs
```

A fresh loopback instance on 4184 was used so old instances were left untouched. Restart any
older server before playing the corrected collection. No production code, new mechanics,
Kano, push, PR, merge, deploy or reviewer request was introduced. PO acceptance and owner
playtesting remain separate from these technical results. No additional gameplay issue was
found within this bounded correction.

## Arakni value feasibility correction after c5989ad

The statement that Arakni lacked any compatible non-damage value source was too broad. The
actual audit only enumerated the already registered 19-card Action subset; it did not examine
unregistered Assassin on-hit cards. The PO identified real **Infect**, whose Stealth/on-hit
creates **Bloodrot Pox** under opponent control. The catalog spelling is Bloodrot, not the
previously mentioned Bloodroot. The prior negative outcome is superseded for Arakni by this
newly authorized registration and explicit no-payment value assumption; it remains historical
evidence of what the smaller v0.1 registry could execute, not evidence of full-catalog absence.

All three Infect variants have cost0; red/yellow/blue power3/2/1 and pitch1/2/3 respectively.
The new case shows a genuine tradeoff: **10 immediate damage / no Pox** versus **9 immediate
damage + one Pox worth2 = 11 value**. The token's printed two future damage is credited only
under the owner-approved assumption that its opponent controller does not pay to prevent it.
No immediate damage is fabricated or duplicated.

No existing result was corrected or recertified: all 69 earlier input JSONs and four certificate
files stay byte-identical. In particular Terra53/54/55 remain12/10/15 and Terra69 remains11
value (9 damage +2 Might). The Terra/Kassai no-bug findings and weights1 of the old markers are
unchanged. This is a new versioned card/effect/value profile with one new certificate, not a
hidden change to historical damage or value results. See the latest REPORT.md and RULES.md.
