# Pitch Perfect Stage 4 — visual identity brief

**Author:** Design. **For:** rathe-desarrollo-web. **Base:** `feat/pitch-perfect-engine` at `11fa3f9`
(Stages 1–3 READY TO MERGE, PR #37; includes main `a909d2c`).
**Concept:** *Perfect Momentum*: three pitch cards converging on one star, antique gold, controlled energy.
**Scope:** brand assets, palette, background, typography and completion styling on the Stage 3 screens, plus
the hub tile and header. No change to engine, API, rules, copy meaning or `research/perfect-turn/`. The
accessibility contract stays as it is: pitch is always written as text, never shown by colour alone.

Set references (Maximum Velocity / High Octane) are direction only. No card artwork is reused as brand art; the four
owner-approved assets below are the only brand imagery.

---

## 1. Assets: import and derive

Originals: main checkout `docs/local/pitch-perfect/assets/`. All four have **transparent backgrounds** and were
checked on Obsidian and on Ivory. They are clean on dark surfaces, but a dark matte edge shows on light ones, so use
them **only on dark backgrounds**.

| Original | Size | Opaque area (alpha bbox) |
|---|---|---|
| `logo-general.png` (emblem + name + tagline, vertical) | 1536×1024 | 94,5 → 1428,1019 |
| `logo-horizontal.png` (emblem + name + tagline) | 2172×724 | 58,21 → 2112,671 |
| `logo-icon-only.png` (emblem) | 1312×1199 | 53,13 → 1258,1185 |
| `icon-app.png` (rounded dark tile) | 1254×1254 | full |

Structure, following `apps/web/public/design/future-sight/`:

```
apps/web/public/design/pitch-perfect/
  README.md                     provenance, sizes, uses (copy the Future Sight README format)
  source/                       the four originals, byte-for-byte unchanged
  logo-hero.webp                from logo-general: trimmed to bbox, 800 px wide (2× 400)
  logo-horizontal.webp          from logo-horizontal: trimmed to bbox, 720 px wide (2× 360)
  mark-compact.webp / .png      from logo-icon-only: trimmed, 112 px high (2× 56) — header and hub
  mark-seal.webp                from logo-icon-only: trimmed, 240 px high (2× 120) — Pitch Perfect result seal
  icon-32.png, icon-180.png     from icon-app — browser tab and touch icon
```

- Derive with `sharp` (already a dependency): `trim` to the alpha bbox, keep the aspect ratio, resize down only,
  WebP quality ~90 with alpha. Record the exact commands in the README.
- **No mono variant.** No Stage 4 surface needs one, and a faithful single-ink version of a full-colour
  illustration is design work, not a derivation. Add one only when a use appears.
- Size note for the coordinator: the four originals total ~8.4 MB. Following the Future Sight convention puts them in
  `public/` and in git. If that is unwanted, keep `source/` out of `public/` (for example `docs/local`) and say so in the README.

## 2. Where each variant goes

| Surface | Asset | Size | Markup |
|---|---|---|---|
| **Hub tile** (`app/(public)/page.tsx`, new 8th tile) | `mark-compact.webp` | 48 px mobile / 56 px ≥640 px, centred | Sibling stacked convention: `div[data-hub-logo]` with the mark (`alt=""`), then `h3` **Pitch Perfect** in text |
| **Header** (`pitch-perfect-header.tsx`) | `mark-compact.webp` + the existing live text wordmark | Mark 40 px (36 px <768 px), gap 10 px | Inside the existing `/pitch-perfect` brand link; mark `alt=""`; the link name stays "Pitch Perfect" |
| **Catalog** `/pitch-perfect` | `logo-hero.webp` | 400 px wide desktop, 260 px ≤639 px, centred, max-width 100% | Replace the text `h1`: `<h1><img alt="Pitch Perfect" …></h1>`. Drop "Master the sequence." from the lead (the logo carries it) and keep the rest of the lead |
| **Help** `/pitch-perfect/help` | `logo-horizontal.webp` | 360 px wide desktop, 260 px ≤639 px, left-aligned | Masthead above the existing eyebrow. Decorative (`alt=""`), because the visible `h1` follows. Change that `h1` to **How to play** so the brand name is not repeated |
| **Play** `/pitch-perfect/play/[puzzleId]` | none in the body | — | Header mark only: the board takes priority |
| **Result** (on the play route) | `mark-seal.webp` | 96 px (80 px ≤639 px) | **Only for PITCH PERFECT**, above the badge, decorative (`alt=""`). See section 6 |
| **Leaderboard** `/pitch-perfect/leaderboard` | none in the body | — | Text `h1` only. The header carries the brand |
| **Browser tab** (all Pitch Perfect routes) | `icon-32.png`, `icon-180.png` | — | `metadata.icons` in a new `app/(public)/pitch-perfect/layout.tsx`. No other game does this yet; check the Next 16 metadata docs under `node_modules/next/dist/docs/`. Optional: skip it if it complicates routing |

- **The app icon is not used in the hub or the header.** A rounded tile inside a tile or a header bar reads as an
  OS app icon and clashes with sibling marks; the transparent emblem does the job there.
- **The horizontal logo is never used below 260 px wide.** At header size (44 px high) its tagline is about 6 px tall
  and illegible, which is why the header uses the mark plus live text.

Hub tile details:
- Tile: `Panel variant="subtle"`, `hub.tile`, with `--hub-rgb: 217 188 122` and `--hub-logo-rgb: 229 191 87`.
- Border: Antique Gold at 45%. Background: section 4.
- `h3`: `font-codex` text-xl / sm:text-2xl, tracking .08em, Antique Gold.
- Description: "Master the sequence. Play one turn of Flesh and Blood and find the line that no one can better."
- CTA: **Enter Pitch Perfect**, `data-hub-cta`, outline variant with an Antique Gold border and Ivory text, new tab,
  like the siblings.
- With 8 tiles the 2-column grid closes evenly.

## 3. Palette

Define these exact values as custom properties on `.root` in `pitch-perfect.module.css`, and on the header and hub
tile where they are used. Do not edit globals.

| Token | HEX | Role |
|---|---|---|
| `--pp-obsidian` | `#14181E` | Page base, inputs, deck backs |
| `--pp-graphite` | `#242B35` | Panels, cards, stats, decision groups |
| `--pp-gold` | `#D9BC7A` | h1/h2, eyebrows, panel borders (28–45%), action button borders, rules, ornaments, Pitch Perfect |
| `--pp-ivory` | `#F2E8D5` | Body text, h3, Turn complete, **focus ring** |
| `--pp-ivory-dim` | `#BDB5A6` | Secondary text (replaces `var(--mist)` inside Pitch Perfect). Derived; 7.0:1 on Graphite |
| `--pp-red` / `--pp-yellow` / `--pp-blue` | `#D25B55` / `#E5BF57` / `#568DCE` | **Pitch only** |

Measured contrast:

| Colour | On Obsidian | On Graphite |
|---|---|---|
| Ivory | 14.7 | 11.7 |
| Gold | 9.7 | 7.8 |
| Yellow | 10.1 | 8.1 |
| Blue | 5.2 | 4.1 |
| Red | 4.6 | **3.7** |

Ivory on Red is 3.2 and Ivory on Blue is 2.8.

Rules:
1. **Pitch colours mean pitch and nothing else.** Do not use them for status, errors, progress, filters or
   decoration. Remove the current blue "In progress" tag and the mint "Turn complete" colour (section 6).
2. **Pitch colours are never a text colour and never a fill behind text.** Red and Blue fail 4.5:1 as text on
   Graphite, and Ivory fails on them. Use them as dots, stripes and borders (non-text, ≥3:1 against Graphite: Red 3.7,
   Blue 4.1, Yellow 8.1), always next to the text label.
3. **Focus is a 3 px Ivory ring with a 3 px offset.** Gold is the action-button border colour, so focus must differ
   from it. Keep the `forced-colors` Highlight rule.
4. **Errors keep the existing `.error` treatment.** It is not part of the brand.

### Pitch mapping onto Stage 3 elements

| Element (file) | Treatment |
|---|---|
| `Pitch` chip (`parts.tsx`) | Replace `PITCH_COLORS` with `--pp-red/yellow/blue`. The text "Pitch N (Colour)" stays. The dot grows to 12 px with a 1 px Obsidian ring |
| Card tiles: hand, arsenal, pitched, revealed deck, graveyard, banished (`.card`) | A 4 px left stripe in the card's pitch colour, plus the existing `Pitch` chip. Cards without pitch (heroes, weapons, equipment, tokens) get a Gold-20% stripe so rows stay aligned |
| **Face-down deck positions** (`.back`) | **Never a pitch colour.** An Obsidian back with a 1 px Gold-40% inset frame and a small four-point star centred in CSS, keeping the label "Position N: face down". Colouring a back would leak hidden information |
| "Pitched this turn" zone | Same striped tiles. The summary keeps the count. No new client-side resource maths |
| Payment lines ("Pitch Zero to Sixty (Red), +1") | Text unchanged. Optionally prefix each pitched card with the 10 px dot if `describeAction` can expose the pitch without new logic; otherwise leave it as text |
| Resources stat tile | Number in Gold (`--font-mono`), label in Ivory-dim. **Not** pitch-coloured: resources are a pooled amount |
| Action points, damage, tokens, "Actions taken" stats | Ivory numbers in `--font-mono`; Graphite tile with a Gold-20% border |
| Action buttons (`.actionButton`) | Graphite fill, Gold-55% border (verify ≥3:1 against the panel), Gold verb chip. The **Finish turn** button uses an Ivory 2 px border and an Ivory verb chip: it is a decision, not an error, so drop the pink |

## 4. Background and texture

The same pattern as the Future Sight hub tile (gradient at 90% over `/assets/guess-panel.png` in soft-light), plus one
motif that justifies *Perfect Momentum*: a soft convergence glow at the top, where the emblem's star sits. Everything
is CSS. No new raster.

- **Page (`.root`)**, full height behind content:
  ```
  radial-gradient(ellipse 60% 40% at 50% 0%, rgb(217 188 122 / 12%), transparent 70%),
  repeating-linear-gradient(115deg, rgb(217 188 122 / 2.5%) 0 1px, transparent 1px 22px),
  linear-gradient(160deg, rgb(20 24 30 / 90%) 0%, rgb(36 43 53 / 90%) 55%, rgb(20 24 30 / 90%) 100%),
  url("/assets/guess-panel.png") center/cover
  ```
  with `background-blend-mode: normal, normal, normal, soft-light`. The 115° hairlines are the "momentum" texture
  and stay at 2.5% or below. If they read as stripes at 100% zoom, drop them before raising anything else.
- **Panels:** Graphite at 88% with a 1 px Gold-28% border, an inset top highlight `rgb(242 232 213 / 6%)`, and a 12 px
  radius (unchanged).
- **Hub tile:** the Future Sight recipe with Pitch Perfect colours: the same top glow at 20%, the two-tone
  Obsidian/Graphite gradient at 90%, and `guess-panel.png` in soft-light.
- **No motion in the background.** Card art and text always sit on near-opaque Graphite, never directly on the texture.

## 5. Typography

Codex convention, already used by Stage 3 and its siblings. **No new fonts and no global token changes.**

| Role | Font | Treatment |
|---|---|---|
| h1, h2, zone summaries, completion badges | Cinzel (`--font-display`) | h1/h2 Gold, letter-spacing .04em; badges uppercase via CSS, .14em |
| h3, card names | Cinzel for h3 (Ivory); Inter 600 for card names | — |
| Body, card text, buttons, nav, FAQ | Inter (`--font-sans`) | Ivory / Ivory-dim |
| Numbers: stats, scores, leaderboard, "X of Y" | Geist Mono (`--font-mono`), tabular | Keep the text labels beside the numbers |
| Hub tile `h3` only | Cinzel Decorative (`font-codex`) | Hub convention for every tile |

The logo's bevelled serif is raster art. Do not imitate it with a new face; Cinzel is its closest live companion.

## 6. Completion states: TURN COMPLETE vs PITCH PERFECT

The terms are fixed. Show them in capitals with `text-transform: uppercase`; keep the source strings
("Pitch Perfect", "Turn complete") so screen readers do not spell them out. Glyphs ★ and ✓ stay, and each state
differs by **text, glyph, size, fill and ornament**, not by colour alone.

| | PITCH PERFECT | TURN COMPLETE | Objective not met |
|---|---|---|---|
| Badge | Gold fill (`linear-gradient(135deg,#D9BC7A,#E5BF57)`), Obsidian text (9.7:1), 1.75rem, 2 px Gold border, outer glow `0 0 32px rgb(217 188 122 / 40%)` | Graphite fill, Ivory text, 1.4rem, 1 px Ivory-40% border, no glow | Transparent, Ivory-dim text, 1.25rem, 1 px dashed Ivory-30%, no glyph |
| Ornament | `mark-seal.webp` (96 px) above the badge, plus a thin Gold rule with a central four-point star below it | none | none |
| Motion | One 700 ms shine sweep across the badge on first render; none under `prefers-reduced-motion` | none | none |
| Catalog tag | Gold fill, Obsidian text, ★ | Ivory 1 px outline, Ivory text, ✓ | — |
| Other catalog tags | "In progress": Ivory-dim dashed outline. "Not completed": no tag styling | | |

Leaderboard: the "Pitch Perfect" column header gets a small ★ in Gold. The player's own row gets a Gold-10% fill
(unchanged), and its numbers use Geist Mono.

## 7. Acceptance

- `tsc` (web), `npm test`, ESLint on changed files, `next build`.
- Re-run `scripts/pitch-perfect/browser-playtest.cjs` at 390×844 and 1280×900 with no overflow. Add screenshots of:
  the hub (8 tiles), the catalog hero, the help masthead, the play screen with pitched and face-down cards, all three
  result states, and the leaderboard.
- Contrast on the final surfaces: text ≥4.5:1, control borders and pitch marks ≥3:1. Verify the Gold-55% button
  border and the Red stripe on Graphite.
- Face-down backs show no pitch colour before a reveal; a revealed position shows the stripe and the chip.
- Keyboard focus shows the Ivory ring on every control. `forced-colors` and reduced motion behave as before.
- `git diff 11fa3f9 -- research/perfect-turn/` is empty. No other experience's tile, header or styles change.
