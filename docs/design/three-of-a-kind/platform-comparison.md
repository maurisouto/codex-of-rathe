# Cross-minigame consistency — final design candidate

## Reference pins and evidence scope

The design branch starts at main `1cd93b8a0090afcf57302f65f2664d9f23f19658`. The latest available fetched main reviewed during completion is `1e716a427a01731ebd6067b8a58164183cc9634a` (2026-11-26). Between those references, seven files changed, all in Read the Runes gameplay/tests/browser tooling. Its frontend change clarifies four total clues, adds the matching FAQ entry and changes the tutorial counter from one remaining clue to three. Hub, profile, shared controls, headers and other game references are unchanged across those pins. This design work does not merge or modify those production changes.

This document distinguishes source comparison from runtime evidence. The existing `references/` family contains actual baseline hub and five game-entry/help screenshots at 1280×900 and 390×900, plus the accessible Runes leaderboard/global profile states. The initial runtime audit could not comprehensively exercise actual authenticated/active/result/recovery states because its isolated API was unavailable. Source comparisons cover those surfaces; final prototype screenshots and browser checks must be read with the final validation report. Do not describe the historical baseline captures as a complete live-backend audit.

## Faithful hub composition

`apps/web/src/design/three-of-a-kind/platform-context.tsx` imports the unmodified `HubHomePage` from `apps/web/src/app/(public)/page.tsx`. A design-only traversal appends a sixth tile to its existing experience grid. It does not recreate or recolor the original five tiles.

The resulting hub retains their exact existing components, content, assets, backgrounds, CTA styles and links:

- Guess: plum/blood/gold, `GameLogo`, original texture and entry action.
- Fragments: green restoration identity, `FragmentsLogo`, original background and entry action.
- Chronicle: copper/atlas CSS and original compact SVG.
- Tome: blue/silver library CSS and original Fyendal lockup.
- Read the Runes: lavender/silver compact seal and original wordmark treatment.

The real `CodexHeader` and `SiteFooter` are used. The context resets the scoped palette to the actual Codex/global values; Three's emerald-overridden `--gold` must not leak into the existing hub. Existing entries still open their real experience in another tab. The new tile uses the same collection geometry, 48–56px logo region, title/body/action sequence, padding and single-column mobile adaptation. Its scoped forest/silver treatment is the only new tile identity.

The sixth entry opens the isolated setup stage in place via callback so review does not expose a production route. This is a prototype navigation substitution, not a change to the production convention: the eventual real hub entry should link to the production minigame using the same new-tab convention as its peer tiles. No real hub route is modified.

## Actual profile structure

The global profile reference is `components/profile/profile-page-client.tsx` → `RouteShell` → `components/profile/profile-view.tsx`. Its current global **Experiences** section includes Guess and Fragments cards; it does not yet contain separate Chronicle/Tome/Runes overview cards. The design does not invent or redesign those existing integrations.

`ProfileContext` uses the real Codex header/footer and `RouteShell`, the same identity/avatar/bio hierarchy and the existing blue-neutral Experiences-card structure. It appends a representative Three card beside the unchanged-style existing Guess/Fragments cards. The card includes completed games, victories/win rate, Perfect Grids, a best explicitly scoped to 3×3 / Normal, last completed and the archive action. This is a simulated profile representation, not production profile integration.

`ProfileView` itself is not instantiated: its global effect requests Fragments statistics. A local, clearly labeled fixture composition preserves the visual structure without connecting the prototype to profile APIs. Existing cards link to their real profiles; the Three action opens the local archive stage. The detailed archive owns per-size/difficulty records and historical results. No aggregate Codex rank or mixed-game leaderboard is introduced.

## Consistency matrix and deviations

Paths are under `apps/web/src/` unless specified.

| Surface / interaction | Existing reference | Three treatment | Reuse or necessary deviation | Status / implementation contract |
|---|---|---|---|---|
| Hub | `app/(public)/page.tsx`, CodexHeader, SiteFooter | Original collection plus sixth tile | Direct source composition; only new tile added | Preserve peer identities and CTA/new-tab convention in production |
| Global profile | `components/profile/profile-view.tsx` global Experiences | Same identity shell/cards plus scoped Three overview | Real shell/primitives; local fixture markup avoids live fetch | No new dashboard or merged rankings |
| Navigation | `layout/runes-header.tsx`, `tome-header.tsx` | Brand left, familiar hub/help/FAQ/ranking/archive order, account region right; links wrap below on mobile | Dedicated game composition, no universal header exists | New destinations/content only; retain positions |
| Entry/setup | Tome compact hero; Fragments setup; Chronicle radios | Identity and concise explanation, independent size/difficulty, start action | Existing Button/Panel/Input and selection patterns | Separate size/difficulty is required; do not copy Fragments' linked dimensions |
| Gameplay hierarchy | Fragments HUD/board, Runes active heading/help | Reserve/configuration and neutral elapsed time above centered grid | New reserve contents; same surrounding hierarchy | No permanent sidebars or countdown urgency |
| Settings | No universal shared settings component; shared audio methods are empty | Informational platform-compatible/silent behavior | No pretend audio control or new mixer | Production preference integration is engineering-owned |
| Timer | Fragments elapsed clock, recent game tabular numeric displays | Elapsed time in secondary HUD | Presentation pattern reuse | Time has no score effect; tie-break only |
| Score | Existing numeric HUD/result tiles | Remaining/max reserve plus visible error/correction costs | New resource semantics in familiar metric hierarchy | Never show gains for first valid placements |
| Selection | Runes chosen-art state and Fragments selected piece | Stable cell outline, selected coordinate/full conditions | Game-specific selection, familiar focus/contrast | Compact mobile labels supplement, not replace full inspectable meaning |
| Search | `components/game/GuessCardAutocomplete.tsx` | Name-only, three characters, same debounce scale; grouped names/art/pitch buttons | Input reused; results new | Immediate pitch submission is required, so separate Guess submit/Runes confirmation is intentionally not copied |
| Card previews | Guess StepCardPreview full reveal; Runes result images/native help dialog | Original full card in native modal, no paid action to inspect | New small composition; no universal preview dialog exists | Preserve full image aspect; terminal boards are read-only |
| Corrections | Existing inline action rows; established destructive exit confirmation | Explicit cost on remove/replace/pitch actions; free open/cancel; protected abandon | New game-specific costs/actions | No repetitive confirmation for every disclosed correction |
| Incorrect feedback | TomeFeedback; Runes inline alerts/status | Specific per-condition facts, one deduction, retained query | New detail contents, established inline semantics | No answer suggestions or modal per error |
| Deadlock | No existing equivalent | Persistent board strip separated from locally valid feedback | New essential game state | Not defeat; no extra penalty; no automatic answer/correction |
| Results | Fragments PuzzleResultPanel, Runes/Tome results | Outcome/metrics and replay/new-game/ranking/hub actions, final board, optional breakdown | Existing hierarchy adapted to board | No separate result architecture or solution explorer |
| Penalty history | Guess GameHistoryPanel; native details elsewhere | Compact chronological events and optional aggregate | New penalty contents | Not replay or strategy analytics |
| Leaderboard | Runes records, Chronicle own-position/table, Fragments filters/paging | Size/difficulty segmentation, score then time, own record; complete empty/loading/error states | Familiar table/filter/status pattern | Runes explicitly shares exact ranks; no third criterion |
| Stats/archive/history | Runes archive; Fragments profile | Existing-style metric tiles, segmented records, compact history | New data shape only | Historical configuration must restore exactly; abandoned is not victory/ranked |
| Help | Runes/Tome steps and verified real-card example | Same content in help route/dialog and isolated practice | Native dialog pattern reused | Help leaves active game intact; separate practice respects discard protection |
| FAQ | Recent Runes/Tome `details`/`summary` | Same native disclosure interaction | Direct interaction pattern | Focus remains on summary; no Fragments-only terminology |
| Recovery | Runes retry/check-active-round; Tome inline retry | Stable context and explicit retry/recovery representation | Same presentation, scripted technical behavior | Server persistence/idempotency/resume remain engineering-owned |
| Mobile | Recent wrapped headers; stacked Fragments/Tome content | Stable HUD, inspectable short labels and independently sized 3/4/5 grid | Small necessary grid adaptation | No default horizontal board scrolling; touch targets/readability verified separately |
| Motion | Existing brief placement/reveal effects and reduced-motion overrides | Short nonblocking placement/status cues | Restrained local effects | No competing particles or urgency; honor device preferences |

## What is not changed

No existing minigame, global profile implementation, shared component, route-brand mapping, auth integration, API, database or actual statistics is modified by these context views. They are isolated design artifacts. Existing-game behavior is a reference, not a reason to override the approved Three gameplay rules.

## Remaining verification boundaries

The final package must pin screenshot/validation evidence to its candidate source, include narrow populated 5×5, hub/profile, search/preview, results/records and recovery states, and obtain independent review of actual artifacts. Neither source reuse nor this matrix alone proves contrast, assistive-technology behavior, touch-device ergonomics or backend recovery. Unavailable live-auth/physical-keyboard/screen-reader testing must remain explicitly identified in the engineering acceptance criteria.

## Completion-pass browser checks

A targeted Chrome/Playwright check exercised both context views at **1280×900, 390×900 and 320×900** after integration into the local prototype:

- The hub contains six experience headings and the original five entry links retain their exact `/guess`, `/puzzle`, `/chronicle`, `/tome`, `/runes` destinations and `_blank` targets.
- The new entry opens Three setup through its isolated callback.
- The profile contains one new Three experience card alongside the existing-style Guess/Fragments cards.
- Neither context produced horizontal document overflow at those widths; no uncaught page errors were observed.
- Actual 390px hub/profile screenshots were inspected. Peer brand textures/colors, complete CTA labels, original Codex header/footer and profile identity/Experiences hierarchy are present.

Temporary check screenshots were `/tmp/three-context-hub-{width}.png` and `/tmp/three-profile-fresh390.png`; these are local evaluation evidence, not the final commit-pinned regression family. The coordinator's final capture pass owns the versioned final references. This targeted check does not certify live profile API/auth behavior, full accessibility or physical-device ergonomics.
