# Three of a Kind accessibility checks

This covers master prompt §39. Automated checks ran on 2026-11-30 and 2026-12-01 against the real application: production web build (webpack), API and PostgreSQL, the same environment as the [agent-driven playtest](../playtest/agent-driven-2026-11-30/README.md). These are automated browser checks by an agent. They do not replace testing with assistive technology or on physical devices. See [Not verified](#not-verified).

- Scripts: [`a11y.cjs`](../playtest/harness/a11y.cjs) (axe, keyboard, focus, reflow, reduced motion) and [`contrast.cjs`](../playtest/harness/contrast.cjs) (manual contrast measurement)
- Raw results: [`raw/`](raw)

## Summary

| Check | Result |
|-------|--------|
| axe-core, WCAG 2.0/2.1/2.2 A and AA plus best practices, 15 page states | **0 violations** |
| Text contrast that axe could not decide (text over gradients and images), 133 text nodes | **0 failures**. The lowest 95th-percentile ratio is 6.0:1 against 4.5:1 required. Without the shared site footer, the lowest is 7.1:1. |
| Keyboard-only play: setup → start → select a cell → search → submit → close | Works. Every focus stop shows a visible indicator. |
| Modal dialogs | Focus moves into the dialog. Page content stays inert. Escape closes the dialog and returns focus to the cell that opened it. |
| Reflow at 320 CSS px (equivalent to 400% zoom at 1280 px) and Pixel 7 | No horizontal page scroll and no clipped controls: setup, 5×5 Expert board, search dialog, result, archive, leaderboard |
| `prefers-reduced-motion: reduce` | No element in the page keeps a transition or animation. With no preference, 2 elements animate. |
| Dark color scheme preference | 0 violations. The game keeps its own dark palette. |

## Page states checked with axe

| State | Viewport |
|-------|----------|
| Setup (guest and signed in) | 1280×900 |
| Board 3×3 Normal, board after a placement | 1280×900 |
| Board 4×4 Hard with dark scheme and reduced motion | 1280×900 |
| Board 5×5 Expert | 320×720 and Pixel 7 |
| Search dialog with results (desktop, 320 px, Pixel 7), and after a submission | as listed |
| How to play dialog, abandon dialog | 1280×900 |
| Result (abandoned) | 1280×900 |
| Archive, leaderboard 3×3 Hard (signed in) | 1280×900 |

Dialog states were scanned with the scan limited to the open dialog, because the page behind it is inert.

## Contrast method

axe reports `color-contrast` as *incomplete* when text sits on a gradient or image, which the board, panels and buttons use. For each of those nodes, `contrast.cjs`:

1. hides the text
2. captures the pixels under the text's own box
3. resolves the computed text color, including `oklab()` and alpha, and blends it over each background pixel
4. compares the median ratio and the 5th-percentile (near-worst) ratio with the WCAG threshold for that text size

A node passes only if the near-worst ratio meets the threshold. This is stricter than an average-background check.

## Fixes made

| Issue | WCAG | Fix |
|-------|------|-----|
| After **Start grid** or **Play again**, the button unmounted and focus fell to the document body. Keyboard and screen-reader users lost their place. | 2.4.3 Focus Order | `play.tsx` moves focus to the board's heading ("Three of a Kind grid", visually hidden) once the new grid renders. Verified: focus lands on the heading, and the first cell is 7 Tab stops away. |
| Plain text links ("View Codex profile", "View result", "View leaderboard", "Return to hub", "Your archive") had no underline and the same color as body text. | 1.4.1 Use of Color | `three-of-a-kind.module.css` underlines links without a class inside the game's main area. Styled action links are unchanged. Verified: axe `link-in-text-block` now passes on the archive. |

## Observations, not changed

- The abandon dialog sets `autoFocus` on **Stay in grid**, but the native modal dialog focuses its first control, **Close**, when it opens. Both are non-destructive, so the safe default holds. It is noted for the human accessibility review.
- When the search dialog opens, focus lands on **Close** for one frame, then moves to the search field. A screen reader may announce both.
- Forced-colors mode has dedicated CSS (`@media (forced-colors: active)`) for selection, active conditions, focus rings and pitch strips. Headless Chromium cannot emulate it reliably, so it was reviewed in code only.

## Not verified

These require people, devices or software that the automated environment does not have:

- Screen readers (VoiceOver, NVDA, TalkBack): how the board, cell labels, line progress text and live announcements actually sound
- Physical phones and tablets, virtual keyboards, and touch target comfort in real use
- Real browser zoom, OS text scaling, and Windows High Contrast or forced colors
- Switch access and voice control
- Cognitive accessibility of collective rules for real players (see the human playtest questions in [calibration.md](../calibration.md))
