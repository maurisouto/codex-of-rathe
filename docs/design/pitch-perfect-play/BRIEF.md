# Pitch Perfect — play screen redesign: brief for Product

For: rathe-producto. From: owner. Affected experience: Pitch Perfect play route (`/pitch-perfect/play/[puzzleId]`, including the in-route result). Catalog, help and leaderboard are out of scope.

## Objective

Replace the current play screen (Stage 3 layout, styled in Stage 4) with a completely different one: a playmat-style board where the player acts directly on the cards, instead of choosing from grouped action lists.

## Context

Current behaviour and its rationale: `docs/pitch-perfect/STAGE-3.md`; visual identity: `STAGE-4.md`.
Code: `apps/web/src/features/pitch-perfect/` (`play.tsx`, `board.tsx`, `parts.tsx`, `result.tsx`, CSS module).
References: `docs/design/pitch-perfect-play/references/`
- `playmat-template.jpg`: empty single-player Flesh and Blood playmat (zone positions).
- `board-annotated.jpg`: example board with hand-drawn zone outlines. Outline colours are annotations only, not design colours.
- `board-clean.png`: the same board without annotations. The references cover the board and the turn only, not the rest of the information on the screen.

## Constraints (non-negotiable)

- The client only renders. It shows the server's redacted run and sends back an exact `legalActions` entry. No rules, cost arithmetic, completion or scoring on the client. No change to the engine or `research/perfect-turn/`. API changes are only in scope if the owner approves them.
- Pitch is always stated in text, never by colour alone. "Playable" and "can pay" are never colour-only either.
- Keep the Stage 4 identity unless this brief changes it.
- Platform: desktop with mouse. Mobile layout and touch are out of scope for now. Product to state the minimum keyboard/screen-reader baseline that stays (see open questions).

## 1. Board layout

Follows the single-player playmat:

| Zone | Position | Notes |
|---|---|---|
| Combat chain | Strip above the board | Attacks only, one per chain link, left to right |
| Equipment | Left column | Head / chest / legs stacked; arms to the right of chest. Show defence and counters |
| Hero | Centre | Between the two weapon slots |
| Weapons | Either side of the hero | |
| Arsenal | Directly below the hero | |
| Hand | Bottom, fanned | May bleed off the bottom edge |
| Deck | Right block, middle | Face down |
| Graveyard | Above the deck | |
| Banished | Below the deck | |
| Pitch | Left of the deck | Receives pitched cards (see Payment) |

No HUD: no life total, priority button or player name tag from the reference screenshot.

## 2. Card reading

Hovering any card in the play area shows the full card at a readable size.

## 3. Choosing an action

- Every object that has a legal action (hand, arsenal, weapons, hero, equipment, items, tokens…) gets the same green frame. Nothing without a legal action gets it.
- Clicking a green object selects that action.
- With no cost to pay, it proceeds (to Choices if any, otherwise it is sent).

## 4. Payment

If the selected action has a cost, the screen enters payment mode. Cards that can pay get a frame in a second, distinct colour.
Clicking a payment card moves it to the pitch zone.
Once the cost is covered, no more cards can be pitched and the payment marks disappear.
Leftover resources are shown as a counter over the pitch zone and the pitched cards.
A card can only be pitched while a cost is being paid. There is no free-standing pitch action.

Engine fit: each payment variant is already a separate `legalActions` entry. The client narrows the variants by the selected action and the cards pitched so far. It marks only cards that appear in a variant still compatible with that selection, and it sends the exact entry once a single variant remains. Until then the pitch move is a preview and nothing has been sent.

## 5. Choices

When the remaining variants differ in something other than payment (boost or not, banish or not, Kano options…), show a modal with a question and one option per alternative. Wording is derived from the variant fields the server sends, not from client-side rules.

## 6. Actions without a card

Close the combat chain, end the turn, look at the top of the deck (Kano), and any other action not tied to a card on the board go in a menu placed where it does not overlap the play area.

## 7. Cancel

A Cancel button is available while an action is selected and not yet sent: after selecting it, during payment, and while the choices modal is open. It clears the selection and returns any previewed pitched cards to the hand. This is client-only; nothing has been sent.

Once the action is sent (its cost fully paid and any choice made), it is final. There is no undo of sent actions, so no API change is needed for this.

## 8. Information area (outside the board)

A separate area, not part of the playmat, showing:

- Puzzle objective and progress toward it (damage, value/tokens as applicable).
- Turn counters: action points, resources, physical and arcane damage, "Actions taken X of Y".
- Action log: the actions taken so far this run, in order.

## 9. Effects of non-attacks and reactions

Per the rules, non-attack actions and reactions go to the graveyard and do not stay on the chain.

Ideal: a dedicated place that shows that the card was played and the effect it is currently having.
Acceptable simplification: show them on the combat chain.

Product to check what the server's redacted state actually exposes about active effects. The client must not derive effects itself. If the data is not there, say so and propose the simplification or an API addition.

## 10. Result

Keep the current result semantics: the badge comes only from `result.perfect` and `result.completed`. Product to propose where it appears in the new layout.

## What I expect from Product (proposal only, no file edits yet)

- Scope and staging (for example: layout → action selection, payment and cancel → choices and menu → information area and log → effects → polish), with dependencies, including any API change (for example, for effects).
- Observable acceptance criteria per section above, at a stated desktop viewport range.
- Verification plan for Review:
  - Screenshots per stage.
  - Existing tests that must keep passing or be replaced (`play.test.ts`, `board.test.ts`, `format.test.ts`).
  - A play-through of at least one puzzle per schema/objective.
  - Checks that every `legalActions` entry stays reachable through the new UI, including multi-variant payments and non-payment choices.
- Open questions and dependencies, separating confirmed facts from hypotheses.

After the owner approves, record the design in `docs/design/pitch-perfect-play/` following the `docs/design/three-of-a-kind/` format (README, art-direction, acceptance, FREEZE).

## Open questions already known

- Keyboard and screen-reader baseline for a mouse-first, desktop-only screen.
- Payment colour and the leftover-resource counter style within the Stage 4 palette.
- Where revealed deck tops (looked-at cards) are shown, given the deck is now a single pile.
- Placement of arena items and tokens on the playmat.
