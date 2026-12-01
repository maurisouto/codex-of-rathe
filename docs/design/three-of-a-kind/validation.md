# Final candidate validation and delivery evidence

Date:2026-11-26. Status:**candidate ready for explicit final owner review**, not frozen and not production implementation. Read with HANDOFF.md and final-independent-review.md. The final revision is the Git commit containing release.json; `git log -1 --format=%H -- docs/design/three-of-a-kind/release.json` resolves it without a self-referential commit hash inside the manifest.

## Candidate scope and reproducibility

- Design branch:`design/three-of-a-kind`; previous milestone:`42b7b50778b14f8252c32284e4a1f4cce5ab95c2`; original main base:`1cd93b8a0090afcf57302f65f2664d9f23f19658`.
- Latest main inspected:`1e716a427a01731ebd6067b8a58164183cc9634a` (PR23,four-clue Runes). Its seven changed files are Runes API/frontend/tests/playtest only; hub/profile/shared primitives are unchanged from the audited reference. No main update or production merge was performed.
- Non-destructive `git merge-tree --write-tree HEAD origin/main` on the previous committed milestone succeeded, tree:`fe92a7f002c4ef2e6a2b4125e6fd319830ff7a74`. Final-completion changes also stay in design-only paths/docs, disjoint from those seven files. This is compatibility evidence, not a claim of a deployed/rebased application.
- Local entry:`http://localhost:3040/design/three-of-a-kind`; dev-only guard returns notFound in production source. Fresh installation instructions are in prototype-access.md; current execution uses the documented local dependency symlink/Webpack/polling workaround. No new packages or lockfile changes.
- Browser:actual Chrome via Playwright Core/CDP. Test viewport is configured on context/page explicitly. Next development portal is hidden in coordinator reference captures only; application errors are still collected. This excludes development chrome, not product UI or failures.

## Execution evidence

| Check | Actual result / scope | Evidence |
|---|---|---|
| Frontend typing | Passed `npx tsc --noEmit --incremental false -p apps/web/tsconfig.json` | Coordinator and independent run |
| Whitespace/diff | Passed `git diff --check` | Coordinator and independent run |
| Main final browser sweep |107 checks,77 prototype screenshots,34 selector states; zero uncaught page errors or gameplay API writes |screenshots/final/validation-log.json; final-validation.cjs|
| Three independent board sizes |1280×900,768×900,390×900,320×900; >=44px targets, actual neighbor rectangles do not overlap |Same log/script; size-specific PNGs|
| All12 size/difficulty combinations |Each traversed at1280×900,390×900 and320×900 (36 traversals), appropriate count omission in Expert |Same log; previous viewport-test misuse corrected in configuration-smoke.cjs|
| Populated stress/supporting views |Long selected/inspectable labels, completed cells, results/breakdown, rankings/history/profile/recovery at representative desktop/tablet/mobile widths |Final PNGs/scenario source|
| Strict scrollbar/layout sweep |68 scenario/viewport checks at320/390px use actual clientWidth (not innerWidth), with every grid cell pair checked for overlap and>=44px targets |strict-layout-check.cjs; screenshots/final/strict-layout.json|
| Reduced-height search |390×500 search remains usable without horizontal overflow |search-reduced-height-390x500.png; this is NOT an OS keyboard test|
| Reduced motion |Emulated reduce; actual filled-cell animation name is none |validation-log.json; reduced-motion-320.png|
| Text reflow |200% root text at640px CSS viewport, no document horizontal overflow; screenshot inspected |text-reflow-200percent-640.png; not formal browser/AT zoom certification|
| Keyboard/dialog |Enter on cell → focused search input; Escape → invoking cell. Independent preview/terminal and safe practice focus checks |Main log and final-independent-review.md|
| Search/feedback/retry contracts |One-/two-clause/compound feedback, retainedquery, used-name exclusion, no-pitch/min3characters, zero-charge retry and scripted recovery |interaction-contract-check.cjs; screenshots/final/interaction-checks.json; feedback PNGs|
| Supporting contract checks |Protected practice, config-aware Victory, coherent personal best/rank, new states/history restoration, live old/new pitch and nominal200/actual100 depletion |completion-flow-check.cjs; penalty-contract-check.cjs; corresponding final/*.log|
| Contrast |13 explicit candidate CSS pairs passed:normal text >=4.5:1, focus/boundary >=3:1. Weak condition/cell boundary refined to#819B89 (4.31/4.11) |contrast-check.cjs; screenshots/final/contrast.json|
| Asset review |Actual alpha metadata/dimensions/bytes; dark/light primary and native24/48px icon family inspected |assets/manifest.json; assets-review.html; assets-dark-light-1024.png; independent review|
| Platform consistency |Actual unmodified five-tile hub composition; Codex profile hierarchy with explicit fixture data; latest source comparison |platform-comparison.md; platform-context.tsx/CSS; independent review|
| Scope discipline |No existing game/shared component changes, production APIs/engines/migrations/persistence/auth integration |Path diff and source audit; development-only prototype|

Additional final captures include the faithful desktop hub/setup, help/FAQ at1280/390, populated archive/history at1280/390, honest silent settings and protected practice. `capture-supporting.cjs` reproduces these references.

Delivery preflight: source-completion commit `ea0d34d1a6a52076462bced64434fcb97bc29580` also passed non-destructive merge-tree against inspected main, tree `5628f4d11954a77aba93efce93fe1ab249909a16`. The final evidence-closure commit adds references/metadata without changing prototype source. HTTPS publication failed with `fatal: could not read Username for 'https://github.com': Device not configured`; completed local commits remain preserved. No PR, branch merge or deploy was performed.

The source SHA-256 in validation-log.json must match the candidate's prototype.tsx. release.json pins the actual code, specifications, assets, logs and screenshots by content hash. Historical screenshots/logs outside screenshots/final are retained as history, not current approved baselines. Reference approval happens only when the owner freezes the identified candidate.

## Explicit refinements from final review

1. Coherent Victory/history configuration, personal records/ranks and five distinct penalty event types.
2. Protected active practice with Stay/Abandon behavior; no silent grid replacement.
3. Previous/new pitch recorded in live corrections; actual loss versus nominal penalty explained at depletion.
4. Correct defeat/abandonment copy and read-only terminal previews.
5. All missing supporting states represented; sound information is honest and silent, no fake toggle.
6. Actual hub preserves all peer identities; profile uses the actual Codex structure with local fixture content.
7. Contrast boundary refinement and explicit selected/busy semantics.
8. Independent review found mobile grid overlap missed by former width-only tests. Candidate now uses explicit cell width,44px narrow condition rail and taller artwork-led cells; actual320px classic-scrollbar recheck measured44.39–44.41×68.31px with3px gaps/no overlap. Parent acceptance automation now checks neighbors, not only page overflow.

## Remaining disclosed limitations — owner/engineering acceptance

- **AF-1 (asset source fidelity):** optimized raster family is complete as an implementation candidate, but the available generative cutout/compact derivative has residual edge/detail drift and no editable master. Freeze must explicitly accept AF-1 or request a better owner/editor-provided source. Do not mark this limitation solved by resizing. Native24/48 silhouettes and dark/light contexts were inspected. No unnecessary new artwork was generated.
- **AT-1 (unavailable device/AT):** no physical-device, operating-system keyboard or screen-reader run; no formal WCAG/support-browser certification. Production acceptance requires actual keyboard occlusion, screen-reader announcements, browser zoom/large text/forced colors and image-overlay readability checks. The available prototype checks address design-level geometry/contrast/focus without claiming those tests.
- **SIM-1:**static catalog subset, candidate counts, record fixtures, technical errors and global deadlock marker are simulations. They prove interaction communication, not solvability, scoring balance, production recovery/security or real account integration. Reload resets the prototype.
- **REP-1 (repository delivery):** earlier push attempts failed on GitHub credentials. Actual final push outcome is reported in the delivery response/STATUS; never infer publication from a local commit. This does not authorize credential bypass or a separate design PR.
- Existing-games runtime audit was limited where live API/auth was unavailable; source references, real entry/help captures, latest-main inspection and actual Three-in-platform context comparison cover the design decisions. Production integration verification remains necessary; no unrelated game fixes were made.

## Freeze decision

The owner must approve the candidate revision and the working defaults in decisions.md, explicitly including AF-1 if accepted. Autonomous continuation and independent technical review are not design freeze. Engineering must start from the frozen reference package, preserve its UX, replace prototype fixtures with real services, and use the eventual single implementation PR. No production phase begins automatically.
