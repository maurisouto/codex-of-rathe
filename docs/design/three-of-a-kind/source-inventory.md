# Three of a Kind — source audit and reuse inventory

Historical source-audit snapshot: main `1cd93b8` (2026-11-25). This records the evidence used before the initial owner approval, not current candidate completeness. Current authoritative references are HANDOFF.md, specification.md, platform-comparison.md and validation.md. This source inspection does not prove runtime behavior, visual fit, contrast, focus or touch usability, and does not declare design freeze.

## Scope and source map

Paths below are relative to `apps/web/src/` unless stated otherwise. Five minigames are present: Guess the Card, Fragments of Rathe, Chronicle of Rathe, Tome of Fyendal and Read the Runes. The onboarding architecture documents describe only the first two; they are insufficient as the complete current design reference.

| Experience | Entry and active experience | Supporting screens and assets | Observed source conventions |
|---|---|---|---|
| Codex hub | `app/(public)/page.tsx` | `components/profile/profile-view.tsx`; `public/assets/codex-*` | Two-column experience collection from `sm`; stacked cards below. Existing `Panel`, logo, heading, description and entry CTA. Entries open another tab. Navy environment, decorative Cinzel headings. |
| Guess | `components/home/guess-the-card-landing.tsx`; `app/(public)/single/single-player-client.tsx` | `components/layout/site-header.tsx`; `app/(public)/leaderboard/leaderboard-client.tsx`; `components/profile/profile-view.tsx`; `components/onboarding/mode-how-to-panel.tsx` | Warm plum/blood/gold, separate mode routes. Active play separates card and interaction region on large screens; terminal summary precedes card/history review. Yield confirmation; Play again and Home. |
| Fragments | `features/fragments/components/fragments-setup-panel.tsx`; `fragments-play-client.tsx`; `fragments-game-shell.tsx` | `fragments-hud.tsx`; `puzzle-result-panel.tsx`; `fragments-leaderboard-client.tsx`; `components/profile/fragments-profile-view.tsx` | Forest/emerald restoration identity; configuration cards then card pool/difficulty panels and CTA. HUD above board: configuration, Moves, Time, Back to setup. Result shows full card, summary metrics, account save feedback, replay/setup actions. |
| Chronicle | `features/chronicle/chronicle-play.tsx`; `chronicle.module.css` | `chronicle-guide.tsx`; `chronicle-leaderboard.tsx`; `chronicle-leaderboard.module.css`; feature `assets/` | Copper atlas identity; mode radio cards in setup; compact round header, ordered artwork board and action area. Keyboard move buttons supplement ordering. Result reuses board area for revealed timeline; inline retry. |
| Tome | `features/tome/tome-play.tsx`; `tome.module.css` | `tome-leaderboard.tsx`; `components/layout/tome-header.tsx`; feature `assets/`; `public/assets/tome-of-fyendal-logo.png` | Silver/blue library identity. Hero logo beside concise copy and Begin trivia; help/FAQ below. Active art plus four choices, explicit Check answer, inline feedback; result summary and answer review. |
| Read the Runes | `features/runes/runes-play.tsx`; `runes.module.css` | `runes-records.tsx`; `components/layout/runes-header.tsx`; `public/runes/brand/`; `docs/READ_THE_RUNES_BRAND.md` | Lavender/silver identity; horizontal header logo, full hero variant, compact hub seal. Setup Start round; active header includes Time and How to play & FAQ; two-column artwork grid and clue panel. Native help dialog and inline errors. Results reveal cards and clues; replay/setup/leaderboard actions. |

## Shared foundations

`app/globals.css` defines semantic dark surfaces, parchment text, focus outline, Inter body, Cinzel display, Geist Mono numbers and Cinzel Decorative (`font-codex`) identity headings. `lib/design-tokens.ts` is a partial convenience mirror: some values differ from current CSS (for example gold-bright/mist). Use actual CSS/computed styles as rendering authority; do not silently reconcile unrelated tokens.

`components/layout/public-header.tsx` routes to distinct game headers; it does not provide one configurable universal game header. `lib/experience-brand.ts` still has only codex/guess/fragments brand types and explicitly treats Chronicle/Tome/Runes routes as Codex. A future dedicated header should follow the recent game structure; avoid altering route-brand infrastructure during prototype work.

`components/layout/app-frame.tsx` supplies max widths 4xl/5xl/6xl and 16px/24px side gutters. Recent minigames also own content wrappers in their CSS modules. `components/layout/route-shell.tsx` is a narrower generic page with title/description and textured panel, not a universal gameplay shell.

| Foundation | Actual reference | Three of a Kind treatment proposed |
|---|---|---|
| Base body/display/numeric type | `app/globals.css`; `app/layout.tsx` | Reuse font variables and tabular numeric treatments. Body text remains sans; ornament stays in identity headings. |
| Buttons | `components/ui/button.tsx` | Direct reuse with existing props and locally scoped green/silver classes, as Fragments/Tome already do. Preserve heights: sm 36px, md 44px, lg 48px; repeated pitch actions need at least 44px targets. |
| Inputs | `components/ui/input.tsx` | Direct reuse; scoped theme treatment where needed. |
| Panels | `components/ui/panel.tsx` | Direct reuse of subtle panel; locally scoped theme background. Textured variant defaults to Guess art/plum, so override intentionally rather than inheriting unsuitable art. |
| Empty states | `components/ui/empty-state.tsx` | Reuse semantic empty-state presentation, tailored concise copy. |
| Authentication | `components/auth/site-header-auth.tsx`; `auth-context.tsx` | Reuse identity/auth placement in production; prototype guest/member switch is isolated simulation. |
| Destructive action | `components/ui/confirm-modal.tsx`; Guess yield flow | Preserve abandonment confirmation structure and Cancel/Stay action. Modal needs focus containment/return audit before direct reuse. |
| FAQ | `components/home/faq-accordion.tsx`; native details in Runes/Tome | Prefer recent native details convention with local theme; no new accordion library. |
| Help in active game | Runes `RunesHowToContent`, help native dialog | Same content source for landing and dialog; focus returns to trigger; does not pause elapsed time. |
| Full card image | Guess `StepCardPreview.tsx` terminalFullReveal; Runes resultCard; Tome result review | Reuse full, unmodified card presentation, aspect/contain behavior. No universal completed-cell preview dialog was found; shell/actions require a small game-specific composition. |

## Screen/layout inventory and consistency matrix

The table below retains the original reference assignments. Its “Pending” review cells describe the historical source audit; current comparison/review outcomes are recorded in platform-comparison.md and final review. No unrelated inconsistency is in scope.

| Screen / major feature | Existing reference and convention | Three of a Kind proposal | Reuse / deviation and reason | Review |
|---|---|---|---|---|
| Hub entry | Hub `page.tsx`, five themed Panels | Sixth card using the same grid, padding, logo scale, description and entry CTA | Direct structure; original assets/theme only | Pending |
| Game navigation | Runes/Tome/Chronicle headers: logo left, navigation next, auth right; wrapped mobile row | Same positions, hub return, How to play, FAQ, Leaderboard, archive | Existing layout reference; dedicated composition because no generic header export accepts a game | Pending |
| Setup | Fragments configuration panels; Chronicle labeled mode radios | Independent Board size and Difficulty groups before Start game | Adapt established selection groups; no mode selector for single-player-only MVP | Pending |
| Active header | Fragments HUD / Runes gameHeading | Configuration and remaining/maximum score first, neutral Time, familiar help/setup action region | New score reserve content inside existing hierarchy; not a countdown | Pending |
| Main board | Fragments board centered below HUD; Runes artwork-led grid | Row/column conditions surrounding square card-art cells | New game-specific grid; no equivalent condition-intersection surface exists | Pending |
| Cell selection | Runes chosen art label/radio and Fragments selected piece | Border + explicit selected cue, intersecting condition emphasis, stable dimensions | Game-specific state, familiar focus/selection affordances | Pending |
| Name search | `GuessCardAutocomplete.tsx`: three-character threshold, name-only, 240ms debounce, keyboard arrows/Escape, loading hint | Same threshold/name model; canonical-name rows with art and pitch buttons | Existing input reusable; result composition new; Guess's separate Submit conflicts with approved single-action pitch rule | Pending |
| Pitch submission | No existing name-grouped pitch action component found | Actual variants only, labeled Pitch 1/2/3 or No pitch; one action submits | Essential gameplay deviation; do not copy Tome/Runes confirmation step | Pending |
| Completed-cell actions | Full card presentations and inline button rows; Runes native dialog | View full card, Replace, Remove; cost visible on penalized actions | New compact action composition; reuse existing card treatment/dialog behavior | Pending |
| Incorrect feedback | Tome `TomeFeedback`; Runes/Tome inline alerts/status | Nonmodal condition-by-condition explanation plus deduction/remain score; preserve search | New structured explanation; reuse inline location/semantic feedback | Pending |
| Deadlock | No equivalent existing game state | Persistent compact board status plus initial valid-but-unsolvable notice | New essential state; distinct from error/defeat; never automatic score deduction | Pending |
| Result | Runes RoundResult; Fragments PuzzleResultPanel; Guess terminal summary | Summary and familiar actions before final board review; configuration, numeric metric tiles, saved/guest message | Existing results hierarchy adapted to whole board; new optional penalty disclosure | Pending |
| Penalty history | Guess `components/game/GameHistoryPanel.tsx`; native details elsewhere | Optional details with aggregate totals and chronological compact events | New penalty-specific contents; no replay/analysis dashboard | Pending |
| Leaderboard | Fragments filters/pagination; Chronicle personal-best + table; Runes score/time table | Size and Difficulty filters, personal best, Rank/Player/Score/Time | Reuse presentation; isolated simulated data; exact ties need documented treatment, no third ranking key | Pending |
| Archive/history | `components/profile/fragments-profile-view.tsx`; RunesStats in records; global profile experience tiles | Existing metric tiles, segmented records and recent games; a Codex experience tile mockup | New data shape, familiar profile structure; never mix Guess/Fragments records | Pending |
| How to play | Runes/Tome landing help with actual card example and native disclosure | Concise steps + scripted small tutorial, reusable in active help | Content/scenario new; shell/interactions familiar | Pending |
| FAQ | Runes/Tome details | Same details treatment and concise answers | Direct pattern reuse | Pending |
| Loading / errors | Runes loading-art gate and retry same action; Tome inline Try again | Inline status/alert and retry; explicitly simulated technical failure | Existing presentation; recovery/resume semantics remain engineering dependency | Pending |
| Small screens | Recent headers wrap links; Fragments stack HUD/results; Tome stacks art/choices | Keep chrome placement; validate each grid size separately and condition inspection | Grid adaptations new and not resolved by this source audit | Pending |

## Interaction/state inventory

Established patterns include disabled actions while a request is pending, visible progress wording, inline recoverable errors, guest-versus-recorded account copy, elapsed values in tabular numerals, in-place terminal transition, replay/setup separation, native FAQ disclosures, and page-appropriate current-link markers. Guess's autocomplete retains input selection rather than submitting it immediately; Three of a Kind must change only that answer interaction to meet pitch rules.

Runes uses `aria-live="polite"`/atomic announcements, a native help `<dialog>`, trigger focus return, and explicit result-heading focus after completion. Tome also uses heading refs and status/alert feedback. Chronicle supplies keyboard-friendly reorder buttons and forced-colors CSS. These are stronger references than simply copying visual classes.

The generic Drawer closes on Escape and locks body scrolling but does not implement focus trapping/return, and uses a fixed `drawer-title` ID. ConfirmModal uses unique IDs, initial Cancel focus and Escape, but no containment/return mechanism is visible. Reusing their appearance must not mean inheriting accessibility gaps; prefer the native-dialog behavior already established by Runes. This is a narrow accessibility adaptation, not permission to refactor shared components.

## Directly reusable vs game-specific components

Directly reusable frontend primitives: Button, Input, Panel, EmptyStateWell, SiteHeaderAuth, typography variables, `cn`, existing full-card image rendering conventions. Reusable interaction/presentation references (not necessarily extractable exports): recent minigame header/hero layout, Fragments selection panels/HUD/result metric tiles, native details FAQ, Runes help dialog and announcements, leaderboard filter/table/personal-best/empty states, profile summary and recent activity rows.

New game-specific components: condition header/inspection, square intersection board at three sizes, art/name/pitch cell, selected-cell context, canonical-name results with pitch actions, completed-cell action sheet, structured two-condition failure feedback, score reserve/deduction summary, assistance count/critical marker, global deadlock status, final-board review and penalty history contents. Scenario selector, scripted state machine, fixture search, simulated member profile/leaderboard and failure controls are prototype-only. No prototype state/evaluation logic is suitable for production reuse.

## Motion, sound and accessibility findings

`app/globals.css` includes brief place-settle, reveal-rise, wrong-answer shake/glow and win aura animations plus ambient particles. Recent game module styles include reduced-motion media queries; use restrained existing timing and eliminate transforms/glows under reduced motion. Avoid copying every global effect: timer urgency belongs only to timed game modes and is inappropriate here.

`lib/audio/index.ts` exposes submit/correct/wrong/reveal methods, all empty implementations. The inspected feature/component sources did not reveal an active shared sound-settings or sound playback system. Do not claim production audio is available or add an unrelated mixer. Design silent operation first, document optional familiar cues as future integration subject to the actual platform audio implementation.

Shared focus uses a 2px outline/2px offset. Recent Tome header links are min-height 44px; generic Button sm is 36px. Do not use sm alone for dense mobile pitch targets. Color names must accompany pitch colors; text/status and border shapes must accompany selected/critical/deadlock state. Contrast, image fallback clarity, zoom, virtual keyboard clearance and screen-reader announcement quality remain runtime checks, not proven by source review.

## Material differences and unresolved decisions

- There is no single universal settings menu, toast service, score reserve widget, full-card preview dialog or results component across all five games. Do not fabricate platform conventions that the code does not establish.
- Fragments uses Hall of records/Your archive; newer games use Leaderboard and Runes adds Your archive. Proposed Three of a Kind navigation should use the recent Leaderboard convention; reserve restoration terminology for Fragments.
- Difficulty is Easy/Normal/Hard in Fragments; Expert is a required new fourth option. Fragments ties its dimensions to difficulty; Three of a Kind explicitly separates Board size and Difficulty.
- Responsive thresholds differ: Tailwind sm/md/lg, Chronicle 700/760/430px, Runes 760/960/380px, Tome 48rem/37.5rem. Select the smallest practical adaptation with the recent-header convention and validate it; there is no one canonical game-board breakpoint.
- Hub links open a new tab, whereas in-game hub-return links use the same tab. Preserve the respective contexts in review mockups.
- Runes restores an active round and retries pending actions; Fragments is primarily client puzzle state; Chronicle stores a latest result in localStorage. Recovery persistence is not a settled universal contract. Simulate and label assumptions; delegate production persistence/resume policy to engineering/product.
- At the original audit baseline there was no Three of a Kind logo. The owner subsequently supplied the approved Forest Crest reference; that missing-input issue is resolved. Current derivatives and any unavoidable tool limitations are listed in assets/README.md. Do not substitute an unrelated identity or infer final asset approval.

This source inventory does not prove visual parity or constitute independent review of Three of a Kind artifacts. A reviewer must compare the actual eventual prototype alongside these games, including navigation positions, typography/spacing and responsive behaviors.
