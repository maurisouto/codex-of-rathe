# Design-review scenario inventory

Use the top **Design review** disclosure at `/design/three-of-a-kind`. Its selector/session switch are review tooling, not player-facing game features. Reload scenario deliberately resets fixture state. No scenario writes real records. Current exact selector options are visible in the prototype; the families below define the required evidence, not a claim every test has already passed. See validation.md for actual execution.

## Exact selector options

Empty board; Partially completed; Nearly complete; Incorrect answer; Both conditions fail; Strategic placement; Deadlocked; Low score; Victory; Defeat; Perfect Grid; Penalty breakdown; Mobile stress; Board preparation; Start failure; Search loading; Search failure; Submission failure; Connectivity interrupted; Unavailable configuration; Empty leaderboard; Leaderboard loading; Leaderboard error; Unranked player; Tied results; Personal best; Missing records; Initial loading; Recovery; Abandonment; Historical result; Missing artwork; Compound feedback; Codex profile.

These34 options are the current candidate source inventory. Execution results belong in validation.md; selection presence alone is not a passed evaluation.

## Primary evaluation journeys

| Journey | Entry / actions | Observable design outcome |
|---|---|---|
| A — First-time player | Actual hub context → Three entry → help/example → setup → R1/C1 search Three → Pitch 1 | Familiar chrome; actual Ranger/Pitch 1 placement; reserve unchanged |
| B — Experienced player | Configure directly; choose several cells in any order | No redundant tutorial or second confirmation; focus and feedback support repeated play |
| C — One failed requirement | Incorrect answer fixture: 5×5 R1/C5, Three of a Kind red | Ranger satisfied; Defense 3 failed, actual 2; one error; query retained |
| D — Both requirements fail | Both conditions fail fixture: 3×3 R1/C1, Art of War yellow | Ranger fails (Generic), Pitch 1 fails (2); one error only |
| E — Strategic deadlock | Strategic placement: 5×5 R1/C1, Remorseless red | Valid card remains, score unchanged, persistent global unsolvable strip; explicitly scripted status |
| F — Recovery | Correct/remove marked R1/C1; optionally keep playing elsewhere before correction | One correction, restored-solvability feedback, unrelated free actions do not clear status |
| G — Expert | Any size with Expert | No candidate/critical badges; complete coherent layout and detailed errors remain |
| H — Populated mobile 5×5 | Mobile stress at320/390px; inspect long conditions/name; search/pitch/preview/error | Full meaning reachable; readable reserve, >=44px targets, no default horizontal board overflow |
| I — Depletion | Low reserve then wrong submission; inspect result/history | Reserve clamps zero; nominal and actual deduction distinguished; defeat, read-only board |
| J — Perfect Grid | Perfect scenario or finish a zero-penalty board | 100% reserve, zero errors/corrections, no empty penalty-history panel |
| K — Mixed penalty history | Penalty breakdown or coherent historical result | All five event types, prior/new pitch where relevant, actual losses reconcile; configuration preserved |
| L — Technical recovery | Preparation/search/submission/connectivity fixtures and Retry | Simulated label, retained context, no technical-failure penalty/duplicate charge |

## Required scenario families and state expectations

- **Empty / partial / nearly complete:** chosen size/difficulty stays independent; designated fixture answers are not player suggestions. A near-complete board supports a real final placement transition.
- **Victory / defeat / Perfect Grid / abandonment:** correct outcome copy; one coherent configuration and final board; no postgame mutations. Member notices and leaderboard position correspond to the same fixture score/time/segment.
- **Historical results:** archive row restores its displayed size/difficulty and recorded outcome rather than the reviewer's current setup. Old and submitted variants appear in correction history.
- **Initial loading / board preparation / unavailable configuration / start failure:** stable header, honest progress/reason, safe cancel/retry, chosen configuration retained.
- **Search loading / failure / empty results:** no results below three characters; loading/error and retained query; retry is free. Search “Blizzard” for multipitch, “Three” for single pitch, “Fyendal” for actual no-pitch. Used names are excluded from general search.
- **Submission failure / connectivity interruption / recovery:** board/reserve preserved; retryable technical message distinct from invalid-answer facts. Prototype shows the contract without implementing persistence/idempotency.
- **Missing artwork:** fallback names the card/pitch and keeps controls readable; full-card fallback is explicit rather than a broken-image icon.
- **Leaderboard populated / loading / error / empty / unranked / ties:** filters retained; exact equal score+time shares position; own record notice and table agree. Entries are simulated in every state.
- **Profile context / archive / missing records:** real Codex structure with new game entry, scoped sample records/stats and coherent history; no cross-game ranking/stat changes. Guest has an honest limitation state.
- **Long/compound/negative wording:** compact labels remain understandable with full selected/inspection context. Wrong-answer details explain clauses without revealing any other answer; condition-category support itself is engineering-owned.

## Fixture integrity rules

The pinned 28-name/64-variant deck supplies real metadata, names, pitches and original images. All record/history fixtures must explicitly pair configuration, placements, outcome, time and losses. They are representative snapshots, not actual historical persistence. Global deadlock is a scripted review transition, not full-catalog solvability proof. All four difficulties may use the same demo board; that does not calibrate difficulty.

Candidate counts refer to distinct names in the bounded fixture set. Free preview/open/cancel/help never creates a penalty event. Correct first placements create no fake score gain. No scenario is a candidate-list hint, strategic recommendation or post-game solution explorer.

## Evidence discipline

Validation must record actual viewport, source revision, scenario and outcome, with corrected viewport setup. Screenshots serve as frozen implementation references only after owner approval of the pinned candidate. Do not claim physical keyboard, screen-reader, real backend recovery, mathematical solvability, balance or security validation from these simulations.
