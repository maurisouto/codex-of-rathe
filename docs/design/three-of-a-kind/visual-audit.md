# Visual audit — baseline evidence

Source baseline `1cd93b8`; browser Chrome through Playwright/CDP; local web `http://localhost:3040`; guest session, no configured authentication. Viewports 1280×900 and 390×900; full-page captures are taller than their viewport. Capture log records routes, headings, controls, overflow and uncaught JavaScript errors. These are existing application screens, not Three of a Kind mockups or approved regression references.

## Visual findings

The hub uses a centered two-column collection at desktop and a single stack on mobile. Logo/identity, heading, short copy and entry action form each tile. Warm Guess, green Fragments, copper Chronicle, blue Tome and lavender Runes occupy visibly distinct environments. Runes already uses an emblem beside live title text while the other games use lockups above headings. Preserve the collection and append one tile; do not impose a new uniform branding composition on existing games.

Fragments confirms a green background is already established. Three of a Kind needs material differentiation through aged silver/ivory and Ranger arrows, with no change to navigation. Shared qualities are dark veiled environments, readable light body copy, display headings, rounded inset panels and restrained thematic borders. Artwork is richest around setup/brand; functional regions use dark surfaces.

Chronicle has a substantial full-width art hero above radio-card setup. Tome is more compact: logo left, explanation and CTA right, stacked on mobile. Runes uses emblem-led identity and help sections below setup. Recommend the compact recent-game structure; avoid a new intermediary landing page. Fragments' independent difficulty panel is the relevant configuration-selection reference, but its difficulty-linked dimensions must not carry over: Three board size and difficulty are separate controls.

Mobile Tome and Runes place brand and sign-in in the first header row, then wrap familiar navigation beneath. Help/tutorial cards stack, FAQ remains a disclosure list. Preserve this arrangement rather than replacing it with a new game-specific navigation drawer. Runes' five links wrap into a further row; budget the new game's labels against realistic narrow widths.

## Inspection boundaries

Captured routes: hub; each of the five game entries; Runes leaderboard; global profile. Entry pages include available How to play and FAQ content. These captures do **not** establish that authenticated profiles, real rankings, active gameplay, game recovery or result flows were exercised. Their source references are inventoried separately. The API at default port 8787 is unavailable for this isolated checkout; Fragments shows missing catalog options and Runes shows failed guest-session recovery. These are actual environment failures, not prototype simulations. Global profile is guest/auth-gated. Do not use failed API data as the intended populated state.

No production API data was mocked, no game records were submitted, and no user statistics changed. Future audit work needs active/result captures with a functioning isolated API or explicitly labeled fixtures, plus 320px, tablet, keyboard, reduced-motion, screen-reader and contrast validation. The complete mandatory audit is therefore still in progress, not certified complete.

## Environment / reproducibility

Dependencies were reused locally through a `node_modules` symlink (not a delivery asset). Turbopack rejects this outside-root symlink. Webpack initially exhausted filesystem watchers, producing 404 pages; those initial captures were overwritten by the successful polling run. Use `WATCHPACK_POLLING=true npm run dev --workspace=@gac/web -- --webpack --port 3040` for this checkout. A normal fresh checkout should install lockfile dependencies normally. Capture tool requires Playwright Core and an existing Chrome CDP endpoint at 127.0.0.1:9222; its absolute local dependency path is an environment dependency, not portable setup instructions for the future prototype.

No frontend code changed during this audit. No mathematical gameplay, mobile 5×5 usability or final accessibility conformance has been validated.
