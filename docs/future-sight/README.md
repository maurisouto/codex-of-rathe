# Future Sight — product and frozen contract

Stage 0 baseline: `origin/main` at `ede4471107e52e7be2b494e6c44b4ab3126ec03a` (2026-12-02).
This is the versioned specification derived from the owner's master brief, section 3.
The local brief is coordination material, not a runtime dependency. The PO coordinates in
Claude Code; this Codex-authored contract is handed to the PO before review is assigned.

- [API, versions and scoring](./contract.md)
- Public types/constants: `packages/shared/src/future-sight/contract.ts`
- Mock data: `@gac/shared/future-sight/fixtures`

## Product

The player thinks of a Flesh and Blood card without entering it. Future Sight asks objective
questions and tries to identify it. There is no victory or defeat. A card that takes the
system longer to identify with truthful answers earns more points; inaccurate and uncertain
answers incur deductions. Provisional tagline: **Think of a card. We'll read your mind.**

Identity is **name + pitch**, or name alone when pitch is absent. Printings, releases, promos,
rarities and alternate artworks do not create another identity. Different pitches do.
No card category is excluded: heroes, tokens, equipment and weapons are included. Marvel is a
printing rarity, not a separate card universe. Explain this on entry and in help. The brief's
4,560 cards, 41 tokens and 143 heroes describe the source package; stage 1 must measure the
actual catalog and explain differences rather than hard-code those counts as eligibility rules.

## Run flow

1. Read the identity rule and think of a card without typing it.
2. Answer each question with **Yes**, **Probably yes**, **I don't know**, **Probably no**, or **No**.
3. When a candidate dominates or few remain, the system guesses: show name, pitch and art,
   with **There may be other versions and artworks; all count as the same card**.
4. Accept the guess to finish, or reject it to remove that card identity and continue.
5. Questions and guesses each consume one of the initial 30 steps. If an unconfirmed run
   reaches the limit, the player selects their card using search. Selection itself adds no step.
6. Once the card is known, the server corrects the transcript and computes the summary.

An owner is either a verified user or a signed guest. At most one active run belongs to an
owner. Starting another run abandons the previous active run. Entry never restores an open
run after navigation/reload; no resume affordance is part of the MVP. An abandoned run has
no scored result. Completed results remain available under the API's ownership rules.

## Questions and engine

| Category | Correction policy |
|---|---|
| Class, talent, type | Strict catalog facts |
| Pitch, cost, attack, defense | Strict; absence of the requested attribute means No |
| Rarity, keywords | Strict when the fact is consistent across the card's printings |
| Text effects | Only a manually curated, tested list; uncurated phrases never penalize |
| Set, artist, legal format | Never asked |

A question affected by conflicting printing data (including errata) cannot penalize that card.
The summary marks it not scored instead of inventing one true answer. Do not interpret absent
attributes as numeric zero. Stage 1 owns special numeric values and the curated-effect registry.

The engine is a pure deterministic function: the same versioned catalog, initial configuration
and answers produce the same sequence. Each candidate has weight. A mismatch reduces weight
without eliminating the card; Probably changes it half as much as a firm answer. I don't know
does not change weights. Prefer questions that split remaining weight in half; categorical
questions precede effects. Initially guess at 60% weight or at most three remaining candidates.
A rejected identity is excluded, including all of its printings. Tie-breaking and the exact
weight-update function need stage 2 evidence; do not claim an implemented engine in stage 0.

## Scoring and final summary

The server computes the score. It replays the revealed card with truthful answers using the
same versions and configuration, independent of the player's actual transcript. If that replay
finishes, base steps P = Q + 2F (replay questions + twice replay failed guesses). If it reaches
30 steps without identifying the card, P is exactly 30. Actual failed guesses do not inflate P.

`exactScore = max(0, P - 3E - N - 0.5A - 1.5B)`

E counts wrong firm answers; N counts I don't know; A counts correct Probably answers; B counts
wrong Probably answers. These counts exclude non-penalizable questions. Score is the floor of
exactScore, applied once at the end. The PO explicitly confirmed this integer-conversion rule
on 2026-12-02. Keep half-points in the breakdown; rank and display the same integer score.
With these coefficients, Probably is preferable below 75% confidence and firm above 75%.

Show the revealed card (name, pitch, art), P, itemized deductions, exact value and integer score.
List each question with the player's answer, true answer and correction/deduction. A correct
Probably answer still has a 0.5 deduction. List system failed guesses separately, with the
attempted cards. Completion by search is a normal scored finish, not a loss.

## Ranking, profile and guests

Only signed-in users enter rankings, using their best score. Order by integer score descending,
then fewer total deductions, then earlier completion. Never mix engine, scoring or card-data
versions in one ranking. Guests can finish and see the same summary, with an invitation to
sign in; they are not recorded in authenticated rankings or profile aggregates.

The Codex profile Experiences card shows games played, best score, correct-answer percentage
and distinct card identities that challenged the system. The exact aggregate denominator and
identity count interpretation are explicitly documented assumptions in the contract.

## Visual and integration decisions

Sight Rose `#f47296` is primary; Blush `#ffc2d1`, Deep Teal `#092f3f`, Void `#0c0612`,
Plum `#1f0f28`, Gold `#c9a227`, Parchment `#f4ead8`. Mind Cyan `#1ae5f1` is only glow/focus,
never fill. Hub hooks: `--hub-rgb: 244 114 150`, `--hub-logo-rgb: 26 229 241`.
Cormorant Garamond 700: FUTURE in Parchment, SIGHT in Rose. The owner's source is
`apps/web/public/design/future-sight/source/future-sight-logo-source.png`; stage 4 derives
compact, horizontal, hero and mono assets, including a small-size crop/SVG solution.

Future Sight belongs to Codex. Planned web surfaces: `/future-sight`, `/future-sight/leaderboard`,
`/future-sight/stats`, `/future-sight/results/[runId]` and help. Use an explicit brand-route list,
a dedicated header without Play, and Your archive only for a signed-in user. Keep Codex's
background unless design evidence requires another. Reuse hub logo/CTA hooks, disclaimer,
fonts and account conventions. Stage 4 verifies keyboard/focus, AA contrast, reduced motion,
390px/1280px reflow and no horizontal scrolling.

The PO's main audit takes precedence over older guessed paths:

- Experiences lives in `apps/web/src/components/profile/profile-view.tsx`; the existing
  `fetchPublicFragmentsProfile` pattern is the precedent. Do not create `experience-cards.tsx`.
- Stats come from each game's endpoint; there is no `experience-summaries.ts` aggregator.
  Future Sight must not invent a new global aggregator in this stage.
- The API is Hono under `/api/future-sight`; migrations belong only in `apps/api/prisma`.
  Stage 3 owns persistence, a partial unique active-owner index and non-destructive migrations.
- Card data starts from `buildCatalogFromFaBCards` with explicit all-card inclusion rules,
  independent of other games' filtered pools. Prefer `card-art-url` / `preferReliableArt`
  (TCGplayer, then Fabmaster); use the existing missing-art fallback when necessary.
- Render currently applies migrations during API build. No deployment/config/migration change
  is part of stage 0. The architecture and documentation indexes are integrated in later stages.

## Frozen versus adjustable

Frozen in this contract: card identity and inclusion; five answer values; public discriminated
run/question/guess/result shapes; server authority; correction exemptions; current signed score
coefficients and integer conversion; version separation; guest/ranking boundary; no restoration;
owner-approved name/palette and the documented Codex integration boundaries.

Initial values requiring calibration evidence and PO approval before changing: 30 steps, scoring
coefficients, 60%/three-candidate guess thresholds, exact weight mechanics, and the intended
somewhat FAB-knowledgeable audience. The tagline, aggregate definitions, pagination limits and
ranking ties beyond the declared keys are adjustable assumptions, not owner mandates. Public
contract changes after stage 0 require PO approval and notice to every dependent stage; bump the
relevant version when comparability changes. No one should silently tune an exported constant.

Out of scope: daily mode, sharing, rooms/multiplayer, distinct-card rankings, run restoration,
legal-format filters, changes to other games, runtime API/UI/engine/persistence in stage 0.
Stages 1/3/4 may use these types and mocks after this PR's checks are green and the PO clears
its contract. Stage 2 implements/scorers after catalog evidence; stage 5 handles profile/ranking;
stage 6 supplies calibration, final integration and playtest evidence. Stage 0 has no benchmark
or completed-gameplay claim and can merge independently before those implementation stages.
