# Future Sight — stage 1 catalog, questions and benchmark

Card data: `@flesh-and-blood/cards` **3.6.239** (`FUTURE_SIGHT_CARD_DATA_VERSION`).
Code: `apps/api/src/server/future-sight/catalog*.ts`. Results: [catalog-benchmark.json](./catalog-benchmark.json).

## Catalog

`buildFutureSightCatalog()` maps every package card to one entry. The package already stores
one `Card` per name + pitch, with printings, promos, Marvel art and reprints nested inside it,
so the catalog needs no grouping and applies **no exclusions**.

| Measure | Value |
|---|---|
| Identities (name + pitch) | **4,560** — same as the brief's reference |
| Tokens / heroes | 41 / 143 |
| Back faces of double-faced cards (`isCardBack`) | 26, included as their own identities |
| Identities without artwork | 0 |

It does not reuse `buildCatalogFromFaBCards`: that builder serves Guess and Three of a Kind and
drops tokens, heroes, Marvel/promo printings and printings without art, which Future Sight
must keep. It reads the same package directly and reuses `resolveCatalogCardArtUrl`, preferring
TCGplayer art like Three of a Kind's `preferReliableArt`. `cardId` is the package's
`cardIdentifier` (for example `snatch-red`), a stable slug of one name + pitch identity.

## Strict questions

`buildFutureSightQuestions()` derives 272 questions from the versioned data in a fixed order
(categories first, curated effects last). Question IDs look like `class:wizard`, `cost:gte:3`.

| Category | Questions | Source and rule |
|---|---|---|
| class | 19 | `classes`; `NotClassed` asked as "no class (not even Generic)" |
| talent | 12 | `talents` |
| type | 67 | `types` (14) and type-line `subtypes` (53, e.g. Attack, Aura, Head, Dagger) |
| pitch | 3 | `pitch` 1/2/3; no pitch → No |
| cost, attack, defense | 21, 27, 17 | "exactly N" and "N or more" over printed values; attack is the package's `power` |
| rarity | 7 | Basic, Common, Rare, Super Rare, Majestic, Legendary, Fabled |
| keyword | 77 | `keywords` |
| curated_effect | 22 | hand-curated list below |

- **Printed type line.** Class, talent, type and subtype questions describe the printed
  `typeText`. Package-only markers that no card prints are never asked: the `Non-Attack`
  subtype (1,217 cards) is the only one. When a package field disagrees with the print, the fact
  has truth `null` and never penalizes. This covers 46 card/question pairs: Elemental heroes'
  derived Earth/Ice/Lightning talents, tokens tagged Generic, the Spider lairs' printed Action,
  and type-line typos such as "Gaurdian".
- **Absent and special numbers.** A missing attribute and X/XX/`*` values are not printed
  numbers, so every numeric question answers No for them, never 0.
- **Rarity.** Promo, Marvel and Token printing rarities are printing treatments and are ignored.
  If the remaining printing rarities disagree (for example Common in one set, Rare in another),
  the asked rarity has truth `null` → `not_scored` / `conflicting_printings`. All other
  fields are stored once per card in the package, so they cannot conflict between printings.
- `catalog-questions.test.ts` checks every strict question for all 4,560 identities with an
  independent oracle that tokenizes the printed type line (not the fields that build the
  question) and reads the raw package card. It fails on any mismatch and pins the unscored pairs.

## Curated text effects

`catalog-effects.ts` lists 22 hand-written literal phrase checks (e.g. "When this hits",
"create … token", "+N{p}"). Nothing is mined from free text. `catalog-effects.test.ts` pins each
entry with hand-checked positive cards, near-miss negatives and the reviewed match count;
a data update that changes a count fails until a person reviews the new matches.

## Benchmark

> Stage 2 replaced the heuristic below with the production engine; see [engine.md](./engine.md).
> The script now writes `engine-benchmark.json`. The figures below are the stage 1 record.

`npx tsx scripts/future-sight-benchmark.ts --out ../../docs/future-sight/catalog-benchmark.json`
(from `apps/api`, about 50 s). One simulated run per identity, 30-step limit (questions + guesses).

The simulation uses a **benchmark heuristic** (`catalog-benchmark.ts`), not the stage 2 engine:
weights start at 1, a firm mismatch multiplies a card's weight by 0.1, the next question best
halves the remaining weight (curated effects only when no categorical question isolates 20%),
and it guesses at ≥ 60% weight, ≤ 3 top-weight candidates, or when no question can tell the
top candidates apart. A rejected guess removes the identity. Questions whose truth is `null`
for the target are answered "I don't know". Errors flip each scorable answer independently
with a seeded per-card PRNG.

| Answers | Guessed ≤ 30 steps | Steps median / p90 / max | Threshold |
|---|---|---|---|
| Truthful | **100.0%** (4,560) | 13 / 15 / 21 | ≥ 80% (previous reference 84%) |
| 5% wrong | **95.2%** (4,339) | 15 / 26 / 30 | ≥ 70% (previous reference 76%) |
| 10% wrong | 77.4% (3,528) | 21 / 30 / 30 | reported only |

Truthful base steps P = Q + 2F: median 13, p90 16, max 22. Unguessed runs count as 30 steps.

- 472 identities fall into 194 groups whose answers to every question are identical (largest
  group: 6 cards; e.g. the five yellow Clash of Arms/Chests/Heads/Legs/Shields). Only successive guesses
  separate them, which costs the extra steps in the max column.
- The heuristic uses the whole question pool. It does not model which facts a player is less
  likely to remember beyond uniform random errors.
- Stage 2 owns the real weight update, tie-breaks and thresholds; these results show the catalog
  separates cards well enough, not final engine calibration.
