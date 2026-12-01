# Candidate brand asset manifest

> On 2026-12-01 the source PNGs in this folder and the public `emblem-draft.png`, `logo-draft.png`, `emblem.webp`, `icon-24.png` and `icon-48.png` were moved to `three-of-a-kind-design-archive-2026-12-01.zip`, the only copy of the high-resolution logo sources; see [the design README](../README.md). The production app uses `hub-logo.webp`, `logo-header.webp` and `logo-horizontal.webp`.

Status: optimized candidate family, pending final design freeze approval. The owner-approved Forest Crest reference is preserved. **AF-1** is the explicitly disclosed extraction-fidelity limitation below; no file is claimed to be an editable/pixel-exact master.

## Sources and provenance

The owner supplied `owner-source-forest-crest.png` (2172×724, opaque PNG). The first transparent derivative and the compact three-arrow emblem were made with the built-in image generation/editing tool from that reference. The full prompts are summarized below. Original card illustrations were not used to create branding. No editable SVG/layered original or separate redistribution license was supplied.

| Source/reference | Dimensions | Format | Status |
|---|---|---|---|
| `docs/design/three-of-a-kind/assets/owner-source-forest-crest.png` |2172×724|PNG opaque|Owner-approved artistic reference; not the background-free delivery|
| `docs/design/three-of-a-kind/assets/three-of-a-kind-transparent.png` |2172×724|PNG RGBA|Selected high-resolution transparent derivative; AF-1|
| `docs/design/three-of-a-kind/assets/three-of-a-kind-transparent-v2-draft.png` |2172×724|PNG RGBA|Rejected alternate extraction, retained only as historical evidence; do not consume|
| `apps/web/public/design/three-of-a-kind/emblem-draft.png` |1254×1254|PNG RGBA|High-resolution compact derivative; AF-1|

## Web family

All paths below are relative to `apps/web/public/design/three-of-a-kind/`. Exact dimensions/bytes/alpha metadata are in [manifest.json](manifest.json). Files preserve actual alpha; no checkerboard is embedded.

| File | Dimensions | Bytes | Intended display/use | Responsive behavior/status |
|---|---|---:|---|---|
|`logo-horizontal.webp`|1200×400|226324|Primary transparent horizontal logo, setup hero|Contain, no distortion; candidate AF-1|
|`logo-header.webp`|640×213|81968|Horizontal lockup when a sufficiently wide branded slot is needed|Do not shrink to a tiny icon; header currently uses emblem + live title|
|`hub-logo.webp`|840×280|126520|New card in the actual hub, 48–56px display height|Contain within existing tile logo placement; candidate AF-1|
|`emblem.webp`|256×256|31828|Header emblem at54px; compact identity without lettering|Retains three arrowheads/ring/gem; candidate AF-1|
|`icon-48.png`|48×48|4435|Small icon/reference at48px|No title; native-scale review required|
|`icon-24.png`|24×24|1536|Smallest supported icon/reference at24px|Three-arrow silhouette priority; texture detail intentionally unavailable at this size|

The first high-resolution transparency PNG is retained as source; primary WebP is about87% smaller. The high-resolution compact PNG is not shipped for every header render. Raster optimization changes dimensions/encoding only; it does not pretend to clean or restore original pixels.

## AF-1 — unavoidable source extraction fidelity exception

Two generative extraction attempts introduced detail drift and colored fringes at some edges; the second was not accepted as an improvement. Repeating the same operation did not yield a certified pixel-preserving cutout. The user explicitly permits unavailable-tool limitations to be disclosed rather than generating endless inferior variants. No further speculative generations are included.

At intended dark application sizes, the selected derivatives communicate the approved identity; light/alpha checks remain useful to expose residual fringe. The family is an **implementation candidate with this visible exception**, not an assertion of flawless transparency. Final freeze approval must explicitly accept AF-1 or require a better owner/editor-provided transparent/vector master. Engineering must not redesign the identity to solve this limitation. Replacement artwork can retain the same component geometry/paths after a deliberate design review.

AF-1 does not alter gameplay, placement, palette or typography. Do not describe it as resolved by optimization, hide it in a production asset checklist, or consume the rejected v2.

## Usage and supporting assets

Primary title is exactly “Three of a Kind”. Palette: forest green/emerald, ivory and aged silver, with wood/foliage material cues. No predominantly gold replacement treatment. Header uses compact emblem beside live Cinzel text for legibility. Keep real artwork undistorted and fully contained in preview. Cells/search use CSS artwork viewports over original card files.

Background, panel/frame and grid accents are CSS-native and intentionally quiet. Existing assets supply all peer game identities in the hub. No new background painting, defeat painting, ornament pack, audio system or loading illustration is necessary. No missing decorative asset is silently substituted with a placeholder.

## Prompt provenance

- Initial horizontal extraction: remove only woodland backdrop; preserve exact horizontal title, three arrows, circular metal emblem, emeralds, ivory/silver texture and attached leaves; actual alpha inside all negative spaces; no redesign.
- Rejected extraction iteration: same invariants, request clean antialiased edges with no colored fringe. Output still failed that quality objective.
- Compact derivative: isolate original left circular three-arrow emblem; remove lettering/text frame/background, reduce tiny filigree/leaf clutter for48px, preserve arrow/ring/gem silhouette and materials. This is a derivative, not a new approved source logo.

No new image generation was used during final completion. The selected existing images were resized/encoded for web and native-scale review.
