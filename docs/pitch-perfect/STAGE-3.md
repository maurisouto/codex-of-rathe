# Pitch Perfect Stage 3 — playable web UI

Builds on Stages 1–2 (see [STAGE-2.md](./STAGE-2.md)). The product contract is the main checkout's local
`docs/local/pitch-perfect/stage-0-contract.md`. This stage uses neutral Codex styling with no brand logos,
colours or textures (that is Stage 4). `research/perfect-turn/` is unchanged.

## What was implemented

Routes under `apps/web/src/app/(public)/pitch-perfect/`. The code lives in `apps/web/src/features/pitch-perfect/`.

| Route | Content |
|-------|---------|
| `/pitch-perfect` | Catalog of all 71 puzzles. Hero and objective filters, difficulty (`quality.difficulty`), deck size, and for signed-in players the status (★ Pitch Perfect / ✓ Turn complete / In progress / Not completed) with Start, Resume or Play again. |
| `/pitch-perfect/play/[puzzleId]` | The play screen. |
| `/pitch-perfect/help` | How to play: FaB turns, the deck face down until drawn or looked at, server-offered legal moves, objectives, FAQ. |
| `/pitch-perfect/leaderboard` | `GET /leaderboards`, with the four ranking keys explained in order and the personal standing row when it is off the page. |

- **Chrome.** `components/layout/pitch-perfect-header.tsx` is a text wordmark (no logo) with a link back to the hub, Puzzles, How to play, Leaderboard and the auth control. `lib/experience-brand.ts` has `isPitchPerfectPath`, an explicit route list like Future Sight's, mapped to the `codex` brand and routed in `public-header.tsx`.
- **Rendering only.** The client renders the server's redacted run and sends back the exact object from `legalActions`. It reimplements no rules and never computes completion, perfection, score or maximum.
- **Play screen.**
  - Board: the hero and its ability (`catalog[state.hero]`, also shown under the title so it is visible on mobile), weapons (ready/used, steam), the hand with card art and readable text (`{r}` reads as "resource", `**bold**` renders as bold), and the arsenal. Arena items and tokens, the combat chain, the deck, the cards pitched this turn, the graveyard, the banished cards, and the history of actions.
  - Deck: listed top first. Each position is a face-down back with the label "Position N: face down", unless the server revealed it.
  - Stats: resources, action points, physical damage and arcane damage (when present) are separate tiles. Value puzzles add a "Tokens generated" tile with per-type counts, and there is an "Actions taken X of Y" tile.
- **Decisions.**
  - Actions are grouped into sections by kind: look, resolve the pending effect, play a card, use a weapon, activate the hero, use an item, close the combat chain, end the turn. Each button carries a verb chip, so the screen has no generic "Play" button.
  - Within a section, the variants of one decision (different payments, boost or crank, banish or not) sit behind a "Choose N ways" disclosure (`aria-expanded`). A decision with a single way is a direct button.
  - Payment is never its own action. It is shown per variant: "Pitch Zero to Sixty (Red), +1" or "Pitch nothing".
  - A declined option ("No boost") is shown only when a sibling variant takes it.
- **Sending actions.**
  - Each action is sent with a v4 `requestId` and the current `revision` as `expectedRevision`. A network failure keeps the same request, so "Try again" resends it identically.
  - On 409 (or 400) the screen reloads `GET /runs/:id` and shows: "The puzzle changed since this screen last updated, so its current state was loaded. Your progress is kept."
  - Finishing the turn and restarting go through `ConfirmModal`. A restart sends `restart: true` and warns that it counts as a new attempt.
- **Session restore.** `sessionStorage` (`pitch-perfect-run:<actor>:<puzzleId>`) remembers the run this tab last showed, so a reload reads it back through `GET /runs/:id` instead of starting a new attempt. A missing or abandoned run falls back to `POST /runs` with `restart: false`, which resumes any active run. A start retried after a network failure reuses its `requestId`.
- **Result.**
  - The badge comes only from `result.perfect` and `result.completed`: **★ PITCH PERFECT**, **✓ TURN COMPLETE**, or "Objective not met".
  - The certified maximum is shown only here, after the run completes. An active run carries no maximum, which the playtest asserts.
  - Damage threshold results say the threshold was reached, without implying optimality, and show no maximum.
  - Value results list value, damage (physical/arcane), value from damage, and value from tokens (per type, count × weight) as separate figures.
- **Accessibility.**
  - Keyboard: every control is a native button, link, select or summary. After each server update, focus moves to the decision (or result) heading, and the last action and badge are announced through an `aria-live` region.
  - Visible focus: a 3px `--gold-bright` ring.
  - Controls are 44px minimum. Pitch is written as text ("Pitch 3 (Blue)") as well as a colour dot, and face-down cards are labelled.
  - `prefers-reduced-motion` and `forced-colors` rules are in place. Card art has alt text and a text fallback if the image fails.

## New endpoint: `GET /api/pitch-perfect/puzzles`

- **Auth:** none required (`optionalActor`). A malformed bearer still returns 401, like the other routes.
- **Response** (`PitchPerfectPuzzleListResponse` in `@gac/shared/pitch-perfect`): `{ contentVersion, heroes, puzzles }`.
  - `heroes` maps hero ID → public card.
  - `puzzles` lists every `PitchPerfectPuzzleBrief` in catalog order, each with `progress`.
- **`progress`:** `{ activeRunId, attempts, completed, perfect }` for a signed-in user, read from `PitchPerfectStat` and their active runs. It is `null` for anonymous callers and guests.
- **No answer data:** there is no `maximum`, `inputHash`, `puzzleKey` or solution. The integration test asserts their absence.
- **Code:** `store.ts` (`listPitchPerfectPuzzles`), `routes.ts`, `content/index.ts` (`getPitchPerfectPuzzles`), and `presentation.ts` (`publicCard` exported).

## Verification

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` (apps/web, apps/api) | 0 errors, both |
| `npx vitest run --project api` | 572/572 (unchanged from before) |
| Root `npm test` | 95 files, 770 tests pass (after the correction below). New: `format.test.ts`, `board.test.ts`, `play.test.ts`, plus Pitch Perfect cases in `experience-brand.test.ts` |
| API integration (`npm run test:integration`, test DB) | 6 files, 32 tests pass, including the new `/puzzles` test |
| ESLint on every changed or new file | 0 problems. `eslint .` still reports 4 errors and 14 warnings, all in files this stage does not touch (coop, leaderboard, profile, fragments, three-of-a-kind, future-sight) |
| `next build` | Passes; `/pitch-perfect`, `/help` and `/leaderboard` are static, `/play/[puzzleId]` is dynamic |
| `git diff c36b14a -- research/perfect-turn/` | Empty |

**Browser playtest** (`scripts/pitch-perfect/browser-playtest.cjs`): headless Chrome over CDP, run against `next dev`, the real API, a disposable PostgreSQL database (since dropped) and the local auth stand-in. Every check below ran at **390×844 (mobile)** and **1280×900**:

- **No overflow:** `scrollWidth - clientWidth = 0` on the catalog, help, leaderboard, play and result screens.
- **Catalog:** 71 puzzles. The Kano filter leaves 6, all Kano, and Oldhim does not appear.
- **MAXIMUM_DAMAGE** (`ira-01-finish-last`): playing the certified line through the UI ends at **★ PITCH PERFECT** (9/9). Finishing immediately ends at **✓ TURN COMPLETE** (0 damage, maximum 9 shown only now).
- **MINIMUM_DAMAGE** (`dash-08-neutralized-pressure`): finishing at 0 shows "Objective not met"; the certified line shows "You reached the threshold of 10 damage", with no maximum.
- **MAXIMUM_VALUE** (`value-arakni-70-pitch-or-infect`): **★ PITCH PERFECT** at 11 value, with 9 damage (physical) and 2 from tokens (Bloodrot Pox ×1 at 2) shown separately. The play screen shows the "Tokens generated" tile.
- **Dash I/O** (`iii-io-56-permission-and-crank`): at the start the server deck is `["c3", null]`. The UI shows "Position 1: Mini Forcefield (Red), revealed" and "Position 2: face down". The certified line completes Pitch Perfect.
- **Kano** (`ii-kano-37-crucible-or-look`): every deck position starts face down. Twice the look is the only offered action; after it the top turns from "face down" to "Zap (Red), revealed" and then "Zap (Yellow), revealed". The certified line completes Pitch Perfect.
- **Stale revision:** another client advances the run. The next UI action gets 409, the notice appears, and the run reloads at revision 1 with the other action kept.
- **Keyboard** (desktop): from the decision heading, Tab reaches the first action button with a `solid 3px rgb(240 228 184)` (gold-bright) outline.
- **Signed in:** after playing, the catalog shows ira-01 "★ Pitch Perfect | Play again", ira-02 "✓ Turn complete | Play again", ira-03 "In progress | Resume puzzle", and ira-04 "Not completed | Start puzzle". The leaderboard shows "1 · seer (you) · 1 · 2 · 2". The mobile leaderboard has no overflow.

`scripts/pitch-perfect/oracle.ts` is test tooling that prints a puzzle's first certified trace, so the playtest can reach PITCH PERFECT through the real UI. No route or client bundle imports it.

## Known limitations

- **No live value total:** while a value run is in progress, the UI shows physical and arcane damage and token counts, but not a combined value. Token weights live only on the server and the contract does not send a live score; the breakdown arrives with the result.
- **Not on the hub yet:** the hub does not link to Pitch Perfect, and the header uses a text wordmark. Brand assets, colours and the hub entry are Stage 4.
- **Session restore is per tab:** restore uses `sessionStorage`. A new tab resumes the active run through `POST /runs` with `restart: false`, so attempts are not inflated.
- **Guest results are not recorded:** the result says so.
- **Actions live in the decision panel:** hand cards are not clickable themselves; every legal move is chosen from the decision panel.
- **Pre-existing lint issues:** the repo-wide `eslint .` problems noted above are outside this diff.

## Cross-review (rathe-revision)

### Round 1 — `5917e0c`: CHANGES REQUIRED

rathe-revision ran its own HTTP checks on `/puzzles`: 71 briefs, `progress` null for anonymous callers and guests, and no maximum, hash or solutions. It found no reimplemented rules, no leaked hidden information and no oracle import in the client. It reproduced two P2 session-recovery bugs in `play.tsx` with injected faults.

1. **A restart after a network failure blocked the new run.** When an action failed at the network, its request stayed in `pending.current`, which was cleared only inside `send()`. If the player then restarted instead of retrying, the new run loaded, but `act()`'s guard (`pending.current` set) silently ignored every move.
   - **Fix:** `show()` clears `pending.current`. Start, restart, resume, refresh after a conflict, and a successful send all pass through `show()`. The legitimate retry, which resends the same request after a network failure, never calls `show()` before resending, so it still reuses the identical `requestId` and `expectedRevision`.
2. **Restoring the saved run treated any GET error as "the run is gone".** Any failure of `GET /runs/:savedId`, including a transient 503 or a network error, fell through to `POST /runs`. If the saved run had already completed, that started a new run and counted another attempt.
   - **Fix:** only a 404, which the API returns for a missing run or one owned by someone else, falls back to the start; the existing `abandoned` case is unchanged. Any other failure shows the error with "Try again", and that retries the same GET, never `start()`.

**Regression tests** (`apps/web/src/features/pitch-perfect/play.test.ts`) drive the real component. React's four hooks are replaced by a minimal implementation through `vi.mock("react")`, and `./api` and the auth context are mocked. The web project has no DOM environment, and adding one was out of scope.

- A network failure on an action, then a retry: it resends the identical request. Then a restart: a move on the new run is sent with the new run ID and revision 0.
- A 503 on the saved run's GET: there is no `start()`. "Try again" repeats the GET for the same run ID and shows that run.
- A 404 on the saved run's GET: it falls back to `start({ restart: false })`.
- Against `play.tsx` from `5917e0c`, the first two tests fail and the third passes. With the fix, all three pass.

**Browser fault test** (`scripts/pitch-perfect/fault-playtest.cjs`): real Chrome at 390px against `next dev`, the API and a disposable database (since dropped), with faults injected through the DevTools Fetch domain.

- **Bug 1:** an action POST fails with `InternetDisconnected`. The player restarts through the dialog, and the new run accepts the next move (action POSTs 1 → 2, alert cleared).
- **Bug 2:** after completing a run, the GET of that saved run answers 503. The error and "Try again" appear, and no `POST /runs` is sent. Once the outage ends, "Try again" repeats the GET and shows the completed result, still with no POST. In dev the effect runs twice under StrictMode, so two GETs are logged on load.
- On the `5917e0c` component, the bug 1 scenario times out with the move blocked.

**Re-verification:**

- tsc: web and api, 0 errors.
- Root `npm test`: 95 files, 770 tests.
- ESLint on the feature: 0 problems.
- `next build`: passes.
- The full browser playtest above passes again at 390 and 1280.
- `git diff c36b14a -- research/perfect-turn/` is empty.

### Round 2 — `08c76f0`, accumulated diff `a909d2c..08c76f0`: READY TO MERGE

rathe-revision reproduced both scenarios on the fixed component.

- A retry after a network failure resends the original request.
- After a restart, the new run accepts moves with its own run ID and revision 0.
- A 503 on the restore GET offers to retry that same GET and recovers the result without starting another run.

Its checks also passed: 18/18 focused web tests and 76/76 engine equivalence and runtime-boundary tests, including the 71 puzzle cases. It found no new blockers in the accumulated diff. The commit recording this verdict changes only this document.
