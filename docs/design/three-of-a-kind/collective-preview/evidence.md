# Collective rule design preview evidence

> The screenshots linked below were moved to `three-of-a-kind-design-archive-2026-12-01.zip` on 2026-12-01; see [the design README](../README.md).

Captured with Chromium 158 through Playwright CDP, device scale factor 1, reduced motion on. The local preview loaded the frozen prototype stylesheet, Inter and Cinzel from its built font files, and artwork from the verified design checkout. The staged pending and unavailable states demonstrate notification copy. The fixed deadlock and recovery states were checked against the production adapter and solver as described below.

| Capture | Viewport | Smallest cell, CSS px | Document overflow |
| --- | --- | ---: | --- |
| [5×5 active](screenshots/5x5-progress-1280.png) | 1280×900 | 146 × 132.7 | 0px |
| [5×5 at 320px](screenshots/5x5-progress-320.png) and [full board detail](screenshots/5x5-board-320.png) | 320×900 | 47.4 × 72.9 | 0px |
| [5×5, completion check pending](screenshots/5x5-pending-390.png) | 390×844 | 58.6 × 90.2 | 0px |
| [5×5, full board with a violated rule](screenshots/5x5-full-invalid-390.png) | 390×844 | 58.6 × 90.2 | 0px |
| [3×3, missing value in the line inspector](screenshots/3x3-missing-inspector-390.png) | 390×844 | 95.8 × 147.4 | 0px |
| [3×3, proven deadlock](screenshots/3x3-deadlock-390.png) | 390×844 | 95.8 × 147.4 | 0px |
| [3×3, active after correcting the deadlock](screenshots/3x3-recovered-390.png) | 390×844 | 95.8 × 147.4 | 0px |
| [3×3, full board with violated rules](screenshots/3x3-full-invalid-390.png) | 390×844 | 95.8 × 147.4 | 0px |
| [3×3, result after applying a sample correction](screenshots/3x3-corrected-result-390.png) | 390×844 | 95.8 × 147.4 | 0px |
| [4×4 active](screenshots/4x4-progress-768.png) | 768×1024 | 138.8 × 126.2 | 0px |
| [How to Play and FAQ](screenshots/4x4-help-768.png) | 768×1024 | — | 0px |
| [5×5, 200% root text](screenshots/5x5-reflow-640.png) | 640×900 | 99.4 × 90.3 | 0px |
| [5×5, extreme text and narrow board scroll](screenshots/5x5-zoom-fallback-320.png) and [rightmost columns after keyboard scrolling](screenshots/5x5-zoom-fallback-320-scrolled.png) | 320×900 | 85.0 × 130.8 | 0px |

The 320px review exposed long individual conditions wrapping inside the visible 44px rail. “Rngr”, “Warr”, “Guard”, and “Def 3” now fit, with full wording on inspection. The cropped board detail shows all five rows at that same width. A simulated 15px scrollbar footprint at 320px left 44.4px minimum cell width, no document overflow, and no rule text spilling between headers at default text size. Reserving two compact progress lines kept the column-header row at 129px in the active, missing value, full invalid and unavailable states. The 5×5 cells in the simulated scrollbar case measured 68.3px high in unconstrained rows and up to 114.6px in constrained rows. Added height preserves aligned cells and readable line rules inside the existing rail. At 640px with 200% root text, neither headers nor the board overflowed. At 320px with the same text enlargement and simulated scrollbar footprint, only the board scrolls. Its focusable region was named “Card grid, scroll to see all columns” and measured 287px client width and 546px scroll width. Arrow Right reached a 258px offset and exposed the rightmost columns. This uses CSS and native scrolling and has not been verified in Firefox.

To reproduce the captures, start `serve.mjs` with Node 24 and the path to the verified freeze checkout. Select the corresponding size and state in the review disclosure. Collapse the disclosure for gameplay captures. For the missing value example, select **Missing numeric attribute** and open **Column 2**. For the two correction examples, open **R1/C3** from **Proven deadlock** and from **Full grid, rule unmet** at 3×3, then select **Apply sample correction · −100**. Open **How to play & FAQ** in the header for the help example.

## Deadlock and recovery proof

All three samples contain individually valid fixed cards with distinct canonical names and exactly one empty cell. A fixed contradiction makes each deadlock independent of unseen choices.

| Size | Fixed contradiction | Final-cell domain checked | One correction restores a valid completion |
| --- | --- | ---: | --- |
| 3×3 | C3 requires different costs. Bolt'n' Shot blue and Scar for a Scar blue both cost 0. R1 also totals 1 against a required 2. | 267 playable printings | Replace Bolt'n' Shot blue with Blizzard Bolt blue at R1/C3. Biting Blade blue at R2/C3 completes the board. |
| 4×4 | C4 requires exactly two blue cards. Bolt'n' Shot, Bolt of Courage and Flic Flak are already blue. | 772 playable printings | Change Flic Flak to red at R3/C4. Enlightened Strike red at R4/C4 completes the board. |
| 5×5 | C4 requires exactly two blue cards. Bolt'n' Shot, Bolt of Courage and Distant Rumbling are already blue. | 772 playable printings | Change Bolt of Courage to red at R2/C4. Enlightened Strike red at R5/C4 completes the board. |

The proof reads the exact occupied cells from the preview, resolves the frozen printing identifiers through the production adapter using `@flesh-and-blood/cards@3.6.239`, exhaustively checks the final-cell domain using the complete evaluator, and compares the result to the solver. The catalog initialized with 12,394 playable printings. The exhaustive search found zero completions in each of the three deadlock states and the solver returned UNSAT. After each one-card correction, complete evaluation accepted the cited witness and the solver returned SAT. This proof establishes the displayed examples. Generation, solver budgets and UX at production scale are part of the broader implementation validation.

With the preview and a Chromium CDP endpoint running, the proof is reproducible from the implementation checkout using the repository's Node and `tsx` dependencies and the local Playwright Core path:

```sh
TSX_TSCONFIG_PATH=apps/api/tsconfig.json \
PLAYWRIGHT_CORE_PATH=/tmp/rathe-fyendal-browser/node_modules/playwright-core \
node -r tsx/cjs docs/design/three-of-a-kind/collective-preview/prove-fixtures.cjs /tmp/rathe-three-of-a-kind
```

These captures cover the browser layout and selected transitions at the listed viewports. Actual native scrollbar rendering, phone OS keyboards, screen readers, forced colors, browser matrix and size-independent production visuals still need production validation.
