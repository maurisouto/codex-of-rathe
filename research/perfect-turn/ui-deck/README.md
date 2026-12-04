# Face-down prototype deck presentation

UI-only change from `ae7b72d4e781003fc2805e00921df5be8ea0e2a8`. Engine, solver, validator,
CLI, schema, registry, all71 inputs and all six certificate files remain byte-identical.
The complete ordered deck remains available internally exactly as before. No recertification
command is run; CLI check re-verifies the existing complete-information proofs.

## What the player sees

- Remaining deck positions render as CSS card backs with count/position, no card name, pitch,
  power, cost, art, alt text or card UID attached to an unseen back. Hand/arsenal remain visible.
- Real draws reveal cards in hand; Boost or other public zone moves reveal only the cards
  actually moved. A card returned to deck bottom can remain face down without losing its
  already public history. The model's deck order is never shuffled or changed by the renderer.
- The initial inspector masks the deck. Puzzle selection uses number/hero rather than authored
  strategy hints, and unseen reference cards are labeled "Face-down card". Authored reference
  prose is not shown as a way around hidden deck identities. Replaying the reference executes
  the existing trace normally and derives visibility from its actual moves/look events.
- Dash I/O exposes only the current top when its passive look permission is available. It does
  not expose the next top while the item is unresolved. Other remaining positions stay hidden.
- Kano's atomic executor resolves look plus banish choice together. The prototype supplies a
  view-only "Resolve Kano — look at the top card" control before those choices. It changes only
  presentation memory; engine history/AP/RP are unchanged until the existing resolve action.
  The next card is not exposed after banishing. An actually inspected card remains known.
- Restart/puzzle switch clears presentation memory. A fresh run hides unseen identities again.
  The solver and certificate model still receive complete deterministic ordered inputs.

## Reproduce

```sh
PORT=4261 node research/perfect-turn/serve.mjs
PERFECT_TURN_URL=http://127.0.0.1:4261 PERFECT_TURN_CDP=http://127.0.0.1:9345 node research/perfect-turn/browser-smoke.mjs
PERFECT_TURN_URL=http://127.0.0.1:4261 PERFECT_TURN_CDP=http://127.0.0.1:9345 PERFECT_TURN_SCREENSHOT_DIR=research/perfect-turn/ui-deck node research/perfect-turn/browser-deck-smoke.mjs
```

The browser commands require a local Chrome debugging endpoint; both use and dispose their
own isolated browser context. The targeted script captures actual before/after states and
checks Gold, attack draw mode, on-hit draw, Boost, Dash I/O, Kano, hidden reference text and
Restart at390px and1280px. It does not change puzzle definitions or certification logic.

Try **Puzzle71 / Kassai**: one back before Gold, then the drawn card appears in hand. Try
**Puzzle03 / Ira** for on-hit draw, **Puzzle04 / Ira** for attack draw mode, **Puzzle56 / Dash
I/O** for the allowed current-top exception, and **Puzzle13 / Kano** for the explicit look.

## Evidence

- `tests.txt`: the unchanged full research suite, **143/143 pass**.
- `check-summary.json`: **71/71 VERIFIED**, identical maxima, counts and traces. It also records
  Git blob hashes for **273 protected baseline files** verified byte-identical, including every
  engine/solver/validator/CLI, schema, registry, input and certificate.
- `browser-all.json`: **142/142** reference playthroughs, all71 puzzles at both widths; initial
  deck hiding (except Dash I/O's legitimate top), setup redaction, reference replay and reset.
- `browser-deck.json`: **14/14** focused scenarios, including stats/history unchanged by the
  Kano view-only step, no early Snatch name leak, empty deck after Gold, and hidden bottomed card.
- `gold-before-draw.png` / `gold-after-draw.png`: deck zone and visible hand before/after actual
  Gold activation in Puzzle71. The blue card in the hand changes from pitched UIDc4 to drawn
  UIDc5; the latter is never displayed before the draw.

The first targeted-script run incorrectly expected an empty deck after Enlightened Strike's
draw mode. That card also bottoms a hand card as a real cost, so one face-down card correctly
remains. The assertion was corrected, without changing the renderer or any rules.

No publishing, merge, deploy or review request. Current evidence is an author-run UI check,
not an independent review verdict.
