# Pitch Perfect logo assets

Derived from the four owner-approved originals in `source/`, kept byte-for-byte unchanged (about 8.4 MB in
total, versioned like Future Sight's `source/`). The originals have transparent backgrounds with a dark matte
edge, so every variant is for **dark backgrounds only**. See `docs/pitch-perfect/STAGE-4-BRIEF.md`.

| File | Size | From | Use |
|---|---|---|---|
| `logo-hero.webp` | 800×608 | `logo-general.png` | Catalog hero `h1` (rendered 400 px wide, 260 px on mobile) |
| `logo-horizontal.webp` | 720×228 | `logo-horizontal.png` | Help masthead (rendered 360 px wide, 260 px on mobile; never below 260 px) |
| `mark-compact.webp` / `.png` | 115×112 | `logo-icon-only.png` | Hub tile (48–56 px) and header (36–40 px) |
| `mark-seal.webp` | 247×240 | `logo-icon-only.png` | Seal above the PITCH PERFECT result badge (80–96 px) |
| `icon-32.png`, `icon-180.png` | 32×32, 180×180 | `icon-app.png` | Browser tab and touch icon (`app/(public)/pitch-perfect/layout.tsx`) |

No mono variant: no surface needs one yet.

## Derivation

With `sharp` (already a dependency), cropped to each original's opaque area (alpha > 8, the box the brief
measured), aspect kept, resized down only. WebP quality 90 with lossless-quality alpha; PNG compression 9.

```js
const general = { left: 94, top: 5, width: 1335, height: 1015 };    // logo-general.png
const horizontal = { left: 58, top: 21, width: 2055, height: 651 }; // logo-horizontal.png
const emblem = { left: 53, top: 13, width: 1206, height: 1173 };    // logo-icon-only.png

sharp("source/logo-general.png").extract(general).resize({ width: 800 }).webp({ quality: 90, alphaQuality: 100 }).toFile("logo-hero.webp");
sharp("source/logo-horizontal.png").extract(horizontal).resize({ width: 720 }).webp({ quality: 90, alphaQuality: 100 }).toFile("logo-horizontal.webp");
sharp("source/logo-icon-only.png").extract(emblem).resize({ height: 112 }).webp({ quality: 90, alphaQuality: 100 }).toFile("mark-compact.webp");
sharp("source/logo-icon-only.png").extract(emblem).resize({ height: 112 }).png({ compressionLevel: 9 }).toFile("mark-compact.png");
sharp("source/logo-icon-only.png").extract(emblem).resize({ height: 240 }).webp({ quality: 90, alphaQuality: 100 }).toFile("mark-seal.webp");
sharp("source/icon-app.png").resize({ width: 32 }).png({ compressionLevel: 9 }).toFile("icon-32.png");
sharp("source/icon-app.png").resize({ width: 180 }).png({ compressionLevel: 9 }).toFile("icon-180.png");
```
