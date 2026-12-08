# Pitch Perfect play screen redesign — Stage F: effects of non-attacks (F1 verified; F2 proposed only)

Branch `feat/pitch-perfect-playmat`, PR #38, on top of Stage E (`df2c2dc`, READY TO MERGE on `49604b8`). This stage
covers [BRIEF.md](./BRIEF.md) §9 and the F1/F2 split in [PROPOSAL.md](./PROPOSAL.md) §2–§3. The assignment was
**F1 only**, with an explicit prohibition on touching the engine, its types and the shared contract. F2 below is a
written proposal for the owner and is **not implemented**.

Untouched, and checked as such below: `apps/api` (engine, `engine/types.ts`, presentation, routes),
`packages/shared/src/pitch-perfect/contract.ts` and `research/perfect-turn/`. Stages G and H are not in this stage.

Review (rathe-revision) on `3743467`, F1 only: **READY TO MERGE**, with no findings.
- **Hard constraint.** The reviewer confirmed zero changes in the protected paths against `main` and against
  `df2c2dc`, and no untracked files there.
- **Its own checks.** 46/46 focused tests pass. The effects survey covers 20,090 plays with 0 failures. It confirmed
  that the stack zone reads only the public `state.stack`, that the chain is unchanged, and that F2 stays a proposal.
  It also inspected the multi-layer stacks in the Kano puzzles.

The reviewer did not rerun the full browser and build checks; the results below are on the same SHA.

## F1 — the acceptable simplification, checked on the current layout

BRIEF §9: non-attack actions and reactions go to the graveyard and do not stay on the chain. The acceptable
simplification is for the board to show where they went, and for their effect to show through the numbers.

### What the data says, over the whole catalog

`scripts/pitch-perfect/effects-survey.ts` (new, test tooling) walks the same sample as `reachability.ts`: 71 puzzles,
37,488 states. It reads only the redacted view the client receives, and checks two things.

**What the chain strip draws.** In every state the strip draws exactly what `Board` draws: `chainLinks`, or else
`chain`. Each link's card must be an attack, meaning an action with the `Attack` subtype, or a weapon. **Result: 0
non-attacks on the chain, in all 37,488 states.**

**Where a played card lands.** That is the 20,090 `play`, `io-play` and `uzuri` actions, read from the view right
after each step:

| Played card | Lands in | Count | Drawn on the board before this stage? |
|---|---|---|---|
| Attack action | combat chain | 14,043 | yes |
| Non-attack action | graveyard | 2,337 | yes (graveyard pile, face up) |
| Non-attack item (Puffin, Dash) | arena | 1,108 | yes (Items and tokens) |
| Non-attack action played via Uzuri | banished | 64 | yes (Banished pile) |
| **Non-attack action (Kano spell)** | **stack, waiting to resolve** | **2,252** | **no** |
| **Non-attack item (Dash I/O from the deck top)** | **stack, waiting to resolve** | **286** | **no** |

The catalog has no reaction cards. No played card is of an Attack Reaction, Defense Reaction or Instant type, so "a
reaction on the chain" cannot happen today. The chain check above would catch one if a puzzle adds it.

### The gap found, and the fix (presentation only)

A Kano spell, or an item Dash I/O plays from the top of the deck, leaves the hand onto the **stack**. It reaches the
graveyard or the arena only after **Resolve the top layer** (Turn actions). For that whole step, about 2,500 plays in
the sample, the card was **drawn nowhere on the playmat**:
- not in the hand, not on the chain, not yet in the graveyard;
- named only in a sentence inside the Your decision panel ("Waiting to resolve: Zap (Red).").

This is exactly the "card that looks lost" case the assignment describes.

**Fix.** A **Waiting to resolve** zone is added to the playmat. It is drawn only while `state.stack` has layers, in
the playmat's empty second row above the weapons and the hero.
- A layer that names a card is drawn as that card, with the note "Waiting to resolve".
- A layer without a card (Kano's own ability) is drawn as a dashed tile with its name: "Kano".
- After Resolve, the zone disappears and the card shows in the graveyard (spell) or the arena (item).
- The combat chain is unchanged and still only ever draws attacks. The zone is a separate `data-zone="stack"`
  section, not a chain link.
- The data is the server's `state.stack`, already in the redacted view. Nothing new is fetched, inferred or
  calculated. The decision panel's sentence stays as the text equivalent.

### Effects show in the Stage E counters, unattributed

What a non-attack did is visible as numbers, not as a badge on the card that did it:
- **Nimblism** (dash-08) gives the next cheap attack +3. Zero to Sixty (power 4) then moves Damage so far from 0 to
  **7 of 10**. The +3 is in the figure, but the board does not say it came from Nimblism.
- **Zap** (Kano) deals arcane damage on Resolve. The Arcane damage counter goes 0 → 3, and so does Damage so far.

Pending effects, such as Nimblism's +3 between its play and the next attack, are in the view only as anonymous
`buffs` entries. Each is a number, or a filter object whose meaning depends on the engine profile. Turning these into
words on the client would derive effects, which BRIEF §9 forbids, so they are **not shown**. That is F2's job, below.

### What changed in the code

| File | Change |
|---|---|
| `apps/web/src/features/pitch-perfect/board.tsx` | `Board` draws the Waiting to resolve zone from `state.stack` while it has layers. |
| `apps/web/src/features/pitch-perfect/pitch-perfect.module.css` | The `stack` grid area, in row two over columns 4–6, plus `.stackLayers` and `.stackAbility`. |
| `apps/web/src/features/pitch-perfect/board.test.ts` | Regression test: a spell layer and Kano's ability layer are drawn in the zone; the chain still says "No attacks on the chain."; and with no layers there is no zone. **It fails without the fix** (verified by stashing `board.tsx`: 1 failed, 20 passed) and passes with it. |
| `scripts/pitch-perfect/effects-survey.ts` (new) | The catalog survey above. |
| `scripts/pitch-perfect/direct-play-check.cjs` | New **effects** step (below). |
| `scripts/pitch-perfect/playmat-check.cjs` | Accepts the optional `stack` zone in the zone set and in the no-overlap check. |

## Verification

| Check | Result |
|---|---|
| `cd apps/web && npx tsc --noEmit` | 0 errors |
| `cd apps/api && npx tsc --noEmit` | 0 errors |
| `npx eslint src/features/pitch-perfect "src/app/(public)/pitch-perfect"` | clean |
| Root `npm test` | 96 files, 802 tests, all passing |
| Production build, from a clean `.next` | exit 0 |
| `effects-survey.ts` | 37,488 states, 20,090 plays: **0 failures** (no non-attack on the chain; every played non-attack drawn somewhere) |
| `reachability.ts` | 95,307 actions, 0 failures |
| `direct-play-check.cjs` (1280 and 1920) | pass, every earlier step included |
| `playmat-check`, `browser-playtest`, `fault-playtest` | pass |
| `brand-check` | pass: 119 measurements, 0 failures |
| **Protected paths** (below) | **empty** |

The protected-path check runs against `main`, against this stage's base (`df2c2dc`), and against untracked files:

```
git diff --stat main    -- apps/api packages/shared/src/pitch-perfect/contract.ts research/perfect-turn
git diff --stat df2c2dc -- apps/api packages/shared research/perfect-turn
git status --short      -- apps/api packages/shared research
```

All three are empty. The engine (`apps/api/src/server/pitch-perfect/engine/**`, `types.ts` included) is untouched.

### In the browser (`direct-play-check.cjs`, effects step, 1280×900 and 1920×1080)

Each case plays a real line by direct play:

- **Nimblism** (`dash-08`, non-attack, applies at once).
  - After playing it, the server's graveyard has it and the Graveyard pile draws **Nimblism (Red)**. The chain strip
    draws nothing, and there is no Waiting to resolve zone.
  - After Zero to Sixty (power 4, boosted), the chain draws the attack, Nimblism is still in the graveyard, and
    Damage so far reads **"7 of 10"**. That is Nimblism's +3, shown unattributed.
- **Zap** (`ii-kano-37`, Kano spell).
  - It is drawn in **Waiting to resolve**, not on the chain and not yet in the graveyard; Damage so far is 0.
  - **Resolve** from Turn actions removes the zone and puts Zap in the graveyard. Arcane damage goes **0 → 3**, and
    so does Damage so far.
- **Mini Forcefield** (`iii-io-56`, item from Dash I/O's deck top).
  - It is drawn in Waiting to resolve and the chain is empty.
  - Resolve puts it in **Items and tokens**.

The ten certified lines still reach PITCH PERFECT, with the earlier stages' checks on every step.

### Captures

| | |
|---|---|
| Nimblism resolved at once: in the graveyard, chain empty | ![](./stage-f/1280-effects-1-nimblism-graveyard.jpg) |
| Zap waiting: drawn above the hero, Resolve in Turn actions, chain empty | ![](./stage-f/1280-effects-2-kano-waiting.jpg) |
| Zap resolved: in the graveyard, arcane 3 in the counters and progress | ![](./stage-f/1280-effects-3-kano-resolved.jpg) |
| Zap waiting at 1920 | ![](./stage-f/1920-effects-2-kano-waiting.jpg) |

## F2 — proposal for the owner (NOT implemented)

**Goal (BRIEF §9 "ideal"):** a place that says which card is having which effect right now. For example: "Nimblism:
your next attack action with cost 1 or less gets +3 power", from Nimblism's play until the attack uses it.

**What the server has today.**
- `state.buffs` holds `(number | FilteredBuff)[]` and `state.arcaneBuffs` holds `number[]`. Neither has a source, and
  their meaning is engine-profile-specific: `FilteredBuff.filter` is an engine string.
- Events in `history[].events` mark when effects are created and spent. Each event sits under the action that caused
  it, so under its card: `next-power`, `next-arcane`, `next-action-point`, `install-delayed`, `consume-delayed`,
  `go-again`.

**Option A — tag the engine's buffs with their source** (PROPOSAL's original wording).
- Add `source?: string` (the card uid) to every buff entry.
- The engine's buff sites are ported line by line from `research/perfect-turn` and their behaviour is frozen. There
  are 19 push/reset sites across 6 files, plus `engine/types.ts`.
- Every certified trace would need replaying and re-checking against its certificate.
- **Cost: high** (engine and types, every profile, and re-checking the certified lines).
- **Risk: changing frozen rules code for a display feature.** Not recommended.

**Option B — a server-side presentation field** (recommended).
- In `apps/api/src/server/pitch-perfect/presentation.ts`, derive a public list from data the server already holds:
  `effects: { source: string /* uid */; kind: "next-power" | "next-arcane" | "next-action-point" | "delayed"; amount?: number; text: string }[]`.
  - Each effect pairs a creation event in the history with the action's card.
  - An effect drops out when its matching consumption is seen: the buff list shrinks, or `consume-delayed` fires.
  - `text` is written on the server from the effect's kind and amount, so the client still derives nothing.
- Add the optional field to the shared contract's run view (`PitchPerfectRun.state` or a sibling `effects`). Bump
  `PITCH_PERFECT_CONTRACT_VERSION` only if the owner wants a version bump for an additive field.
- On the client, an **Active effects** list in the Stage E information area, each entry linked to its card (hover
  shows the card).
- **Not touched by B:** the engine, `engine/types.ts`, research.
- **Cost: medium.**
  - About 80–120 lines in `presentation.ts`, with tests that pair each event kind against the certified lines.
  - About 40 lines of client UI and tests.
  - A per-profile check that every `buffs` entry is accounted for. Unpaired entries would be listed as "Effect
    pending (source unknown)", never invented.
- **Needs owner approval:** an API/contract addition (BRIEF: "API changes are only in scope if the owner approves
  them").

**Recommendation.** Ship F1 as is. If the owner wants the ideal, approve Option B explicitly, as its own stage. Option
A is listed only to say why it is not recommended.

## Known limits

- The Waiting to resolve zone makes the playmat's second row grow while it is shown: one card tall, above the hero.
  Placement and fit review belong to Stage H.
- No pending effect is shown before it applies (Nimblism's +3 between its play and the next attack); see F2.
- **Two counts that read differently, from earlier stages.** "Actions taken" counts accepted requests, Kano's looks
  included. "Actions so far" lists the engine history, which has no looks. In the Kano capture they read 7 and 5.
  Both are correct server figures. Wording that explains the difference belongs to Stage H.
