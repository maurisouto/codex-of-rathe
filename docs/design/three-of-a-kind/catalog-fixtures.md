# Verified card fixtures — Three of a Kind design prototype

These are **design-review fixtures**, not a Condition Engine, solver, generator, difficulty calibration or production catalog adapter. Metadata was extracted locally from installed `@flesh-and-blood/cards` **3.6.239** on 2026-11-25. Package repository: `https://github.com/fabrary/fab-cards`; package git head `b88eb75d926c11c8f32dd12e5fe0a8c0885a06e7`. Local metadata verification establishes what this pinned snapshot says, not future catalog correctness.

## Data contract

`apps/web/src/design/three-of-a-kind/fixtures.ts` exports:

- `CARDS`: 28 canonical card names, each grouped with its actual available variants (64 variants total). IDs are normalized canonical names, not printing IDs. Pitches are `1`, `2`, `3` or `null`.
- `BOARDS`: explicit 3×3, 4×4 and 5×5 boards with condition labels, selected demonstration solution, allowed fixture variants and candidate counts.
- `FAILURE_EXAMPLES`: one failed condition, both failed conditions, and invalid pitch replacement, each applying one illustrative 200-point error.
- `DEADLOCK_SCRIPT`: an explicit demonstration-only global status transition and its correction. The scripted placement is locally valid. **It does not assert that the unrestricted full catalog actually becomes unsolvable.**

Every condition contains a static `matchingVariants` list. The interface may compare list membership to show satisfied/failed conditions and read actual attribute values from variant metadata. It must not build a general evaluator, enumerate catalog candidates, or infer global solvability. The fixture `allowed` list is not exhaustive over the real card catalog. A real card outside these 28 names may be a valid production answer; the design prototype is limited to its explicitly disclosed demonstration deck.

## Board composition

| Board | Rows, in order | Columns, in order |
|---|---|---|
| 3×3 | Ranger, Warrior, Generic | Pitch 1, Pitch 2, Pitch 3 |
| 4×4 | Ranger, Warrior, Ninja, Generic | Pitch 1, Pitch 2, Pitch 3, Cost 0 |
| 5×5 | Ranger, Warrior, Guardian, Ninja, Generic | Pitch 1, Pitch 2, Pitch 3, Cost 0, Defense 3 |

The fifth-column label “Defense equals 3” and fourth-column “Resource cost equals 0” deliberately test multiword condition display. Mobile stress tests may expand these labels without changing the condition. Do not invent new card facts to fill longer text.

All selected demonstration solutions contain distinct canonical names and every selected card variant satisfies its intersecting metadata conditions. They are explicit valid arrangements, not proof that a production solver works. The same boards support all four difficulty treatments; no claim is made about actual difficulty or balanced candidate structure.

Assistance candidate counts count distinct eligible **fixture** names; initial counts are static fixture values, not counts over the full catalog. Any dynamic-count simulation must exclude names already placed and remain clearly a design simulation. Positive counts do not establish global solvability.

## Card family coverage

| Class | Demonstration solution names |
|---|---|
| Ranger | Three of a Kind; Amplifying Arrow; Blizzard Bolt; Bolt'n' Shot; Remorseless |
| Warrior | Biting Blade; Blade Runner; Blessing of Steel; Bolt of Courage; Battlefield Blitz |
| Guardian | Crippling Crush; Buckling Blow; Cartilage Crush; Distant Rumbling; Blessing of Deliverance |
| Ninja | Ancestral Empowerment; Blackout Kick; Whelming Gustwave; Flic Flak; Fluster Fist |
| Generic | Snatch; Art of War; Scar for a Scar; Ravenous Rabble; Command and Conquer |

Additional search/preview coverage: Fyendal's Spring Tunic (no pitch), Enlightened Strike and Steelblade Supremacy (single pitch). Three of a Kind itself is red only, cost 1, defense 2 and Ranger. Do not represent yellow/blue variants for that name.

## Explicit incorrect examples

- Ranger × Defense 3, submit Three of a Kind red: Ranger satisfied; expected defense 3, actual 2; one error penalty.
- Ranger × Pitch 1, submit Art of War yellow: expected Ranger, actual Generic; expected pitch 1, actual 2; both fail, one error penalty.
- Ranger × Pitch 1, replace with Blizzard Bolt yellow: Ranger satisfied; expected pitch 1, actual 2; original card stays in place, one error penalty.

Open preview, open search and cancellation never cost points. Valid replacements, removal and valid variant changes each cost a single correction. Cost/defense columns include multipitch families to make valid pitch correction possible without changing the card name.

## Artwork and provenance

Each variant records exact source printing identifier, set, `cardIdentifier` and `sourceImageUrl`. Source URL resolution follows existing repository `apps/api/src/lib/card-art-url.ts`: prefer a catalog printing with TCGPlayer product ID, otherwise package image key on FAB's existing storage URL. Downloaded original card images live under `apps/web/public/design/three-of-a-kind/cards/` for offline review after download. `fullImageUrl` and `artUrl` currently point to the same **unmodified full-card image**. The UI must crop only the visible artwork region for cell/search thumbnails using CSS object positioning or an explicitly documented crop viewport; it must not present the complete frame as though it were an artwork-only source.

No generative image editing was applied to card art. Image files are original remote responses. The metadata package's MIT license does not grant ownership of original Flesh and Blood card artwork. Artwork remains property of its respective rightsholders; these copies are isolated design references, consistent with existing platform catalog use. No new branding was traced from these cards.

Download availability is recorded by the coordinator's verification report; do not silently replace missing artwork with invented art. Native missing-art fallback should show card name and pitch.

## Fixture verification performed

- 28 distinct canonical names and 64 actual variants extracted; all selected board answers satisfy the local source attributes and selected solutions contain exactly 9/16/25 distinct names.
- All 64 original image responses downloaded successfully (zero failed URLs); no resizing, recoloring or generative editing applied. Inspected Three of a Kind's downloaded image: correct name, red pitch, cost 1, defense 2 and Ranger Action are visible.
- `npx tsc --noEmit --skipLibCheck --target es2017 apps/web/src/design/three-of-a-kind/fixtures.ts` passes.
- `git diff --check` passes for the working tree at the check time.
- No production gameplay validation or global solvability verification was performed or claimed.
