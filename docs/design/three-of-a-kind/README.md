# Three of a Kind — approved and frozen design

**Every card has its place.**

Start with **[HANDOFF.md](HANDOFF.md)**. It defines package authority, implementation boundaries and the owner walkthrough.

**Frozen by explicit owner authorization on 2026-11-26.** Approved candidate: `fd0a4d8a662e4c0fb281bc867730e8628d64e0bb`. The approval covers the visual identity/assets, interactions, responsive layouts, documented decisions and authoritative handoff, including explicit acceptance of AF-1. See [FREEZE.md](FREEZE.md) and [freeze.json](freeze.json) for approval and immutable artifact hashes. No production implementation, PR, merge or deployment was introduced.

## Authoritative candidate documents

| Document | Purpose |
|---|---|
| [HANDOFF.md](HANDOFF.md) | Entry point, authority and engineering consumption |
| [specification.md](specification.md) | Screen, interaction, responsive, token and component contract |
| [state-matrix.md](state-matrix.md) | Required visual states, actions and transitions |
| [decisions.md](decisions.md) | Approvals, working defaults, configurable values and responsibilities |
| [acceptance.md](acceptance.md) | Observable engineering fidelity/accessibility criteria |
| [scenarios.md](scenarios.md) | Review scenarios and coherent expected outcomes |
| [assets/README.md](assets/README.md) | Exact assets, usage, provenance and disclosed readiness limits |
| [platform-comparison.md](platform-comparison.md) | Current platform comparison and justified deviations |
| [prototype-access.md](prototype-access.md) | Local access, dependencies and simulation boundaries |
| [validation.md](validation.md) | Actual checks, source/evidence pins, compatibility and delivery status |

Historical background: [source-inventory.md](source-inventory.md), [visual-audit.md](visual-audit.md), [independent-review.md](independent-review.md), [review-refinement.md](review-refinement.md), `references/` and the initial Gate 1 HTML. Historical “pending” labels describe the earlier audit, not the final candidate's current approval status. Final evidence/review takes precedence over an earlier positive or negative scoped finding.

## Approval record

| Stage | Recorded status |
|---|---|
| Initial visual direction | Owner explicitly approved the presentation shown at that point |
| Intermediate stages | Owner waived routine approval stops and authorized autonomous refinement |
| Final design candidate | Explicitly approved: `fd0a4d8a662e4c0fb281bc867730e8628d64e0bb` |
| Design freeze | **Approved and frozen**, including AF-1, on 2026-11-26; see FREEZE.md |

Branch: `design/three-of-a-kind`; isolated checkout: `/tmp/rathe-three-of-a-kind`. Initial base: main `1cd93b8`. Consult validation/delivery evidence for current candidate SHA and latest-main compatibility; do not assume a successful push.
