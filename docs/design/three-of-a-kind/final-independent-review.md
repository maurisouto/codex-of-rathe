# Independent review — final design candidate

Date: 2026-11-26. Reviewer: independent Review agent, separate from the prototype/context/documentation authors. Scope: Three of a Kind design completion candidate after local milestone `42b7b50`, including the working candidate's artifacts and actual browser behavior. The final candidate revision, evidence hashes and delivery state are pinned by `release.json` / `validation.md`; this review is not a claim that an uncommitted working tree was already frozen.

## Scoped verdict

**Ready to request final design freeze approval, subject to explicit owner acceptance of AF-1 and the documented unavailable-device/assistive-technology limitations.** This is a design-candidate technical review, not formal GitHub approval, a production merge authorization, a production accessibility certification or permission to begin implementation.

No unresolved material design-interaction finding remained in the independently rechecked paths below. The coordinator must complete the final revision/evidence manifest and actual commit/push record before presenting the pinned candidate. The owner must still approve the freeze; autonomous work authorization does not do that.

## Actual artifact inspection

Read the actual candidate `prototype.tsx`, `prototype.module.css`, `platform-context.tsx`/CSS, isolated route guard, pinned catalog fixture design, HANDOFF, specification, state matrix, decisions, acceptance criteria, scenario inventory, asset README/manifest and platform comparison. Inspected current Runes/Tome header and result/help conventions and the updated Runes four-clue source at `origin/main` `1e716a4`.

The real hub is now composed from the unmodified `HubHomePage` subtree with only a sixth entry appended. The existing five logo/background/text/CTA treatments and new-tab links are preserved; the prototype callback for the new entry is a disclosed route-isolation substitution. Profile context uses the real Codex header/footer/RouteShell and the actual identity/Experiences hierarchy, with explicit local fixtures to avoid the live ProfileView fetch. No existing minigame or shared component was edited for this integration.

## Independent browser evaluation

Used the actual Next dev route `http://localhost:3040/design/three-of-a-kind`, Chrome through Playwright/CDP. Viewports were explicitly configured on the context/page, not inferred from screenshot names.

- **390×844:** traversed every one of the 34 exact scenario-selector options. None produced document overflow or an uncaught page error in this sweep. Scenario presence alone is not every state's exhaustive behavior test; targeted actions below add evidence.
- **Hub:** six experience headings; original `/guess`, `/puzzle`, `/chronicle`, `/tome`, `/runes` links retained with `_blank`. Inspected the actual 390px screenshot: peer brands remain visibly distinct, Three's new tile uses familiar collection geometry and entry action.
- **Profile:** inspected the 390px Codex profile and Three experience tile. Opened the archive and its 5×5 Expert history entry; the result restored 5×5 / Expert rather than current setup.
- **Records/ties:** Personal best scenario at 110 seconds displayed a coherent new best and leaderboard row at 1:50. Tied results displayed two rank-1 rows, without a third performance criterion.
- **Read-only terminal:** Perfect Grid filled-cell preview exposed no Back to card actions or Remove/Replace controls. Closing preserved the result.
- **Practice protection:** active help → Try the example opened the discard/practice protection, and Stay retained the active 5×5 board.
- **Keyboard/dialog:** Escape closed the full preview and returned focus to the invoking R1/C1 cell.
- **Victory history:** general Victory history used Ranger/Pitch 1 failures appropriate to the current configuration; it did not retain the prior incorrect Defense-3 explanation for a 3×3 cell.

Independent local check scripts/evidence were `/tmp/tok-final-review.cjs`, `/tmp/tok-final-review-evidence.json`, `/tmp/tok-review-layout.cjs` and `/tmp/tok-review-recovery.cjs`. They are evaluation helpers, not production dependencies. Temporary inspected screenshots include `/tmp/tok-review-hub390.png`, `tok-review-profile390.png`, `tok-review-ties390.png`, `tok-review-populated320.png`, `tok-review-preview320.png` and `tok-review-assets.png`. Final versioned screenshots and source hashes are coordinator-owned evidence; do not relabel these temporary screenshots as owner-approved baselines.

## Material finding and independent recheck

**Found:** populated 320px cells were largely covered by name-overlay padding and had little usable artwork. More importantly, aspect ratio/minimum row height forced approximately48.59px-wide cells into narrower grid tracks: adjacent cells overlapped by about4px. The prior width-only touch-target/no-document-overflow check did not catch this.

**Reported improvement:** explicitly fit cells to their tracks, accommodate classic-scrollbar width at320px, preserve >=44px nonoverlapping targets, and allow more vertical artwork space instead of squeezing the overlay.

**Applied by coordinator, then independently rechecked:** at320×900 with document client width305px, board width281px, first-row cells measured **44.39–44.41px ×68.31px**, with **3px gaps and no overlap**; last cell ended exactly at board right293px. Document scroll width equaled client width305px. The populated screenshot now gives artwork meaningful prominence above the compact name/pitch overlay. Full names/conditions remain inspectable. Cropped source image may extend outside its viewport by design, but that overflow is contained; it does not reveal the rules/stat frame or create document overflow.

This targeted fix preserves the same grid interaction and platform hierarchy; it is the smallest responsive refinement rather than a new gameplay/UI architecture.

## Assets and visual direction

Inspected the selected horizontal WebP against dark forest and light parchment surfaces, and the compact emblem and actual24/48px PNGs at native scale. The three-arrow/ring silhouette remains recognizable; typography/material palette preserve forest/emerald, aged silver/ivory and natural craftsmanship. The primary WebP is226,324bytes versus roughly1.77MB for the source derivative; alpha and intended dimensions are recorded in the manifest.

**AF-1 is not resolved by optimization:** the available generative extraction introduced source-detail drift/fringe and there is no editable original master. The rejected second extraction is not used. This limitation is visible in the asset manifest and must be accepted explicitly at freeze or replaced by a better source/editor-produced asset. The latest user instructions explicitly permit an unavoidable disclosed asset-tool limitation instead of endless inferior generations. Accordingly AF-1 is a bounded owner-acceptance condition, not a fabricated claim of flawless production art. Engineering may not redesign the identity under the guise of resolving it.

No unnecessary background, result painting, ornament pack or fake audio system is required. The silent settings information is honest; no nonfunctional sound switch remains.

## Contract and handoff assessment

The authoritative package distinguishes approved gameplay from candidate detail, configurable scoring/assistance and production engineering responsibilities. It covers nominal versus actual depletion loss, old/new pitch history, distinct abandonment, exact shared ties, protected practice, retained-context technical recovery, segmented records and read-only results. The prototype uses static membership/record fixtures and explicit global-status markers, not production engines, APIs, schema or persistence.

The working defaults for abandonment accounting and AF-1 must be included in the final owner review. There is no claim that this design review proves true global solvability, production balance, security, real ranking persistence or backend recovery.

## Validation limits and production acceptance

The coordinator owns the corrected12-configuration, wider responsive, contrast/reflow/reduced-motion and final capture report; those results must be read from `validation.md`, not attributed to this independent pass. The independent review does not certify physical-device/OS keyboard, screen-reader, broad supported-browser or full production accessibility testing. These unavailable checks are explicit production acceptance requirements in acceptance.md. The distinction is appropriate to this design phase and does not require implementing production behavior twice.

No new UI/architecture decision or application code edit was made by the reviewer. The original historical review remains as the refinement history; this report supersedes its unresolved-current-state assumptions only for the candidate areas independently inspected here.

## Additional targeted supporting-state recheck

A further actual-browser pass at320×900 exercised leaderboard error → retry, member-unranked copy, connection recovery with unchanged3,000 reserve, failed submission with no charge → retry → valid placement, compound Defense/Pitch feedback, scripted deadlock → removal recovery at one100-point correction, and low-reserve depletion showing **nominal200 / actual100** in the expanded breakdown. These paths passed on the final settled render; this is representative interaction evidence rather than a claim of production retry/idempotency correctness. Earlier helper attempts were rerun while the coordinator was refining/hot-reloading the working tree; the report's final state refers to the successful affected-path recheck, not every transient helper attempt.

## Final read-only evidence reconciliation

Read the completed `validation.md` against its actual logs and tooling after the browser review. Confirmed the main log contains107 recorded checks,77 listed prototype captures,34 scenario states, empty uncaught-error/write arrays, and a prototype SHA-256 matching the current source (`b7e3dce386d4e9d69af749f99752aa2fe360e60804692acff9c4899d4e587847`). Every listed capture exists. The additional interaction/asset screenshots are supplemental evidence, not counted as part of those77 main captures. The corrected script explicitly sets each viewport and traverses all12 combinations at1280/390/320 widths.

Read `strict-layout.json`:68 scenario/viewport rows cover320px and390px, and none has document scroll width exceeding actual client width. The stricter client-width evidence supplements the earlier innerWidth checks, accommodating classic scrollbars. The source tooling also checks adjacent cell rectangles for overlap. Independently measured320px geometry above remains consistent with these refinements.

Read the13-pair contrast output and its calculation script: all explicit CSS text/focus/boundary pairs pass their stated4.5:1 or3:1 target. The report correctly scopes this to selected candidate color pairs, not full image-overlay/bitmap/whole-site WCAG certification. Reduced-height, root-text-reflow and reduced-motion evidence is also explicitly qualified; no OS keyboard, physical-device or screen-reader test is claimed.

The supporting completion and penalty logs and `interaction-checks.json` record successful representative coherence/retry/penalty paths, consistent with the independent interactions documented above. No material documentation misclaim was found in this reconciliation. Final Git revision/hash manifest and actual publication remain coordinator delivery steps, not facts inferred by the reviewer. No additional browser rerun or application change was needed for this read-only reconciliation.
