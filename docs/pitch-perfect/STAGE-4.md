# Pitch Perfect Stage 4 — visual identity

Implements [STAGE-4-BRIEF.md](./STAGE-4-BRIEF.md) (written by Design) on top of Stages 1–3 (`11fa3f9`). This is
visual work only: no change to engine, API, rules, `research/perfect-turn/` or the meaning of any functional copy.

## Owner decisions applied

- **Asset location:** the four originals live in `apps/web/public/design/pitch-perfect/source/`, versioned and
  byte-for-byte unchanged, following the Future Sight convention. Pages serve only the derived variants.
- **Hub tile and copy:** the eighth hub tile is approved, along with the two copy changes. The help `h1` becomes
  **How to play**, and the hub tile gets the new description.

## What changed

**Assets** (`apps/web/public/design/pitch-perfect/`; derivation commands in its `README.md`):

| File | Size | From | Weight |
|---|---|---|---|
| `logo-hero.webp` | 800×608 | logo-general | 185 KB |
| `logo-horizontal.webp` | 720×228 | logo-horizontal | 80 KB |
| `mark-compact.webp` / `.png` | 115×112 | logo-icon-only | 11 KB / 26 KB |
| `mark-seal.webp` | 247×240 | logo-icon-only | 34 KB |
| `icon-32.png`, `icon-180.png` | 32×32, 180×180 | icon-app | 3 KB / 83 KB |

Each logo is cropped to its opaque area, using an explicit `extract` of the alpha > 8 box, which matches the
brief's measurement exactly. `sharp().trim()` used the top-left pixel as the background and cropped unevenly.

**Surfaces:**

| Surface | Change |
|---|---|
| Hub (`app/(public)/page.tsx`) | An 8th tile after Future Sight, following the sibling stacked convention: the mark in `div[data-hub-logo]`, an `h3` "Pitch Perfect" in Gold `font-codex`, an Ivory-dim description, and an "Enter Pitch Perfect" outline CTA (Gold border, Ivory text, new tab). `--hub-rgb: 217 188 122`, `--hub-logo-rgb: 229 191 87`. The tile background and CTA use `pitchPerfectStyles.hubTile` / `.hubCta` in the Pitch Perfect module, so no other experience's styles change. |
| Header | The mark (36 px, 40 px from 768 px, `alt=""`) sits inside the existing brand link next to the live wordmark, so the link name stays "Pitch Perfect". Obsidian bar with a Gold-30% rule; Gold wordmark; Ivory-dim nav turning Ivory on hover and when current; Ivory focus ring. |
| Catalog | The `h1` is the hero logo (`alt="Pitch Perfect"`, 400 px wide, 260 px at 639 px or below, centred). The lead drops "Master the sequence.", which the logo carries. |
| Help | The horizontal logo is a decorative masthead (360 px wide, 260 px on mobile, `alt=""`) above the eyebrow. The `h1` reads **How to play**. |
| Play | No body logo, only the header mark. |
| Result | A PITCH PERFECT result shows `mark-seal.webp` (96 px, 80 px on mobile, `alt=""`) above the badge, and a Gold rule with a central ✦ (`aria-hidden`) below it. |
| Leaderboard | The "Pitch Perfect" column header has a Gold ★ (`aria-hidden`). The player's own row keeps its Gold-10% fill. Numbers are in Geist Mono. |
| Browser tab | `app/(public)/pitch-perfect/layout.tsx` sets `metadata.icons` (`icon-32.png`, `apple-touch-icon` `icon-180.png`). |

**Palette and states** (`pitch-perfect.module.css`; the brief's exact tokens on `.root`; no global changes):
- **Background:** the brief's recipe on `.root`: the top Gold glow, 2.5% hairlines at 115°, the 90% Obsidian/Graphite
  gradient, and `guess-panel.png` in soft-light. Panels are Graphite 88% with a Gold-28% border and an inset top
  highlight. The background has no motion.
- **Text:** h1, h2, zone summaries and eyebrows in Gold; h3 and body text in Ivory; secondary text in Ivory-dim.
  Stats and table numbers use `--font-mono`, with Resources in Gold.
- **Pitch colours:** used only for pitch.
  - The `Pitch` chip's dot (12 px with an Obsidian ring) reads its colour from `data-pitch` (`--pp-red/yellow/blue`),
    replacing `PITCH_COLORS`. The text "Pitch N (Colour)" is unchanged.
  - Every card tile (hand, arsenal, pitched, revealed deck, graveyard, banished) has a 4 px left stripe in its
    pitch colour. Cards without pitch get Gold 20%.
  - The blue "In progress" tag and the mint "Turn complete" colour are gone. "In progress" is a dashed Ivory-dim
    outline; "Turn complete" is an Ivory outline with ✓; "Pitch Perfect" is a Gold fill with Obsidian text and ★.
- **Face-down deck positions:** an Obsidian back with a Gold-40% inset frame and a centred CSS four-point star.
  No pitch colour can apply: `CardBack` has no `data-pitch`, and the server sends no identity.
- **Action buttons:** a Graphite fill with a Gold-55% border and a Gold verb chip. **Finish the turn** has a 2 px
  Ivory border and an Ivory chip, with the pink removed. Errors keep the existing `.error` treatment.
- **Focus:** a 3 px Ivory ring with a 3 px offset, distinct from the Gold borders. The `forced-colors` Highlight
  rule is kept.
- **Completion badges:**

  | | PITCH PERFECT | TURN COMPLETE | Objective not met |
  |---|---|---|---|
  | Size | 1.75rem | 1.4rem | 1.25rem |
  | Fill | Gold→Yellow, Obsidian text | Graphite, Ivory text | Transparent, Ivory-dim text |
  | Border | 2 px Gold, with glow | 1 px Ivory-40% | 1 px dashed Ivory-30% |
  | Glyph | ★ | ✓ | none |
  | Ornament | Seal and rule | none | none |
  | Motion | One 700 ms shine, removed under `prefers-reduced-motion` | none | none |

  Capitals come from CSS, so the source strings ("Pitch Perfect", "Turn complete") stay readable to screen readers.

## Decisions taken where the brief left room (conservative)

- **Payment lines:** no pitch dots on "Pitch X (Red), +1". The brief makes them optional, and adding them would
  need new presentation logic in `describeAction`. The text already names the colour.
- **Help lead:** "Master the sequence." stays. It repeats the decorative masthead's tagline, but the brief only asks
  to remove it from the catalog, and the masthead is `alt=""`, so the lead is what assistive tech reads.
  Likewise, the help body's `h2` "How to play" is unchanged even though the new `h1` matches it: only the two
  approved copy changes were made.
- **Mobile header:** the mark is 36 px below 768 px and 40 px above, following the brief's breakpoints.
- **Hairline texture:** kept at 2.5%. At 100% zoom it reads as texture, not stripes, so nothing was removed.
- **Root favicon:** the app's root `favicon.ico` is a file-based icon, so Next still emits it next to the Pitch
  Perfect icons; both `<link rel="icon">` tags are present (verified below). Removing the root favicon from these
  routes would mean changing the root layout, which is outside Pitch Perfect.

## Verification

| Check | Result |
|---|---|
| `npx tsc --noEmit` (apps/web, apps/api) | 0 errors |
| Root `npm test` | 95 files, 770 tests: no regressions |
| ESLint on changed files | 0 problems |
| `next build` | passes |
| `git diff a909d2c -- research/perfect-turn/` (and from `11fa3f9`) | empty |

**Browser checks:** real Chrome over DevTools against `next dev`, the API, a disposable PostgreSQL database (since
dropped) and local auth.

- **`scripts/pitch-perfect/browser-playtest.cjs`:** the full Stage 3 playtest passes again at 390×844 and 1280×900.
  - No overflow on the catalog, help, leaderboard, play and result screens.
  - All objectives play through, and the Dash I/O and Kano reveals behave as before.
  - The 409 path, the signed-in progress and the leaderboard work.
  - Focus ring: `solid 3px rgb(242, 232, 213)`.
  - Screenshots are now JPEG: a full-page PNG of the textured 71-puzzle catalog exceeded the DevTools message limit,
    and WebP caps height at 16,383 px.
- **`scripts/pitch-perfect/brand-check.cjs` (new):** at both widths.
  - **Hub:** 8 tiles; the Pitch Perfect tile links to `/pitch-perfect` in a new tab; no overflow.
  - **Logos:** the catalog hero is 260 px on mobile and 400 px on desktop (`alt="Pitch Perfect"`). The help
    masthead is 260 px and 360 px (`alt=""`), with `h1` "How to play". The header mark is 36 px and 40 px (`alt=""`),
    and the link name stays "Pitch Perfect".
  - **Icons:** `/design/pitch-perfect/icon-32.png` and `apple-touch-icon` `/design/pitch-perfect/icon-180.png` are
    present, alongside the root `favicon.ico`.
  - **No pitch-colour leak:** on `iii-io-56` the face-down position has no `data-pitch`, and its border, background,
    inset frame and star are Gold, Obsidian and Gold only, never one of the three pitch colours. The revealed top
    has the red stripe and "Pitch 1 (Red)". After loading the pistol, the pitched card shows the red stripe and chip.
  - **Contrast, measured on rendered pixels:** for each element the script hides only the text or mark, captures
    the exact region, and takes the worst ratio against every backdrop pixel, textured background included. All 66
    checks pass.

    | Combination | Measured | Brief |
    |---|---|---|
    | Lowest text: catalog lead, Ivory-dim on the textured page (desktop) | 5.13:1 | — |
    | Hub description, Ivory-dim | 5.92:1 | — |
    | Stat labels | 6.90:1 | — |
    | Gold text on Graphite | 7.5–7.9:1 | — |
    | Ivory body text | ≥ 11.2:1 | — |
    | Gold-55% button and select borders | 3.40–3.77:1 | — |
    | Red stripe and dot | 3.65:1 | 3.7 |
    | Blue stripe and dot | 4.14:1 | 4.1 |
    | Hub CTA border | 7.3–7.9:1 | — |
    | TURN COMPLETE badge | 11.74:1 | — |
    | Objective not met badge | 7.00:1 | — |

    PITCH PERFECT's badge is Obsidian on an opaque Gold→Yellow fill: 9.7:1 at its darkest stop.
- **`scripts/pitch-perfect/fault-playtest.cjs`:** the Stage 3 session-recovery fault checks still pass.

Captures (local, not versioned) are in the main checkout's `docs/local/pitch-perfect/stage-4-captures/`. They cover
the hub, the catalog hero, the help masthead, play with pitched and face-down cards at both widths, all three result
states, value results, and the signed-in catalog and leaderboard at both widths.

## Cross-review (rathe-revision)

Pending. The verdict is recorded below once received.
