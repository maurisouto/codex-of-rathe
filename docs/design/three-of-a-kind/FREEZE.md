# Three of a Kind — approved design freeze

**Status: APPROVED AND FROZEN.**

Product owner authorization was received in this conversation on 2026-11-26 and recorded at **2026-11-26 19:30:14 UTC**. The owner explicitly approved the final visual identity, assets, interaction design, responsive layouts, documented decisions and authoritative engineering handoff, and explicitly accepted **AF-1** (minor edge/detail differences introduced during background extraction).

## Approved immutable reference

- Repository: `maurisouto/codex-of-rathe`.
- Branch: `design/three-of-a-kind`.
- **Approved candidate commit: `fd0a4d8a662e4c0fb281bc867730e8628d64e0bb`.**
- Candidate manifest: `docs/design/three-of-a-kind/release.json` at that commit.
- Manifest SHA-256: `bb09ea54ecee34b18bab936033f8e6f96221c49bb74e28bfd2daf7efdb96a60c`.
- Approved manifest contains **259** artifact hashes. All matched the candidate worktree immediately before recording approval; no design changes were required or made.
- Machine-readable approval and artifact record: [freeze.json](freeze.json).

Owner authorization: “I explicitly approve the final Three of a Kind design candidate” identified above; “I explicitly accept the documented AF-1 asset limitation”; “Proceed with the final Design Freeze.” This is explicit final approval, not an inference from prior authorization to continue or from silence.

## Effect and authority

[HANDOFF.md](HANDOFF.md) is the engineering entrypoint. This freeze record supplies the final approval/status authority for the unchanged candidate contracts: specification.md, state-matrix.md, decisions.md, acceptance.md, platform-comparison.md, scenario/access documents, asset manifest, screenshots and validation evidence. They are the approved visual and experiential contract, not suggestions.

The candidate `release.json` and contract files are retained byte-for-byte. Their pre-approval words such as “candidate”, “pending freeze” or `ownerFreezeApproved:false` describe the historical snapshot and are superseded **only as approval metadata** by this record and freeze.json. They do not reopen decisions or imply an outstanding freeze. Initial/historical review findings remain historical; final resolved findings are already recorded.

Two auxiliary validation logs (`completion-flow.log` and `penalty-contract.log`) were hash-pinned in the approved manifest but excluded from the candidate Git snapshot by `*.log`. Their original bytes match the approved hashes; they are included unchanged in the freeze commit, as recorded in freeze.json. This completes evidence packaging without changing a design artifact or rerunning validation.

Only README.md and the HANDOFF.md cover/approval references are annotated to show the new status. Their original approved hashes remain in release.json and freeze.json; the annotations and their new hashes are identified separately in freeze.json. No assets, layouts, specifications, interaction contracts, acceptance criteria, prototype code or captured evidence changed.

## Preserved boundaries and limitations

- **AF-1 accepted:** the selected raster family is approved with the documented extraction/detail-fidelity limitation and lack of editable master. Do not silently redesign or claim pixel-exact extraction. The rejected alternative is still excluded from consumption.
- **Production validation remains required:** physical-device/OS keyboard, assistive-technology/screen-reader, supported-browser, zoom/reflow/forced-colors and final accessibility verification requirements remain in acceptance.md and validation.md. Freeze is not formal WCAG, security or production certification.
- **Simulation remains simulation:** fixture search/membership, candidate counts, deadlock marker, technical failures, rankings, account/history/statistics are demonstrations. Preserve approved UX; replace them with actual production services in the separately authorized implementation phase.
- Configurable scoring/difficulty/assistance values remain configurable within the approved contract. Freeze does not convert illustrative values into production calibration.
- No implementation work, PR, merge, deployment, API, migration, engine or production persistence is authorized by this freeze action. Wait for the separate Implementation Master Prompt; preserve the eventual single implementation PR workflow.

## Revision and access

The **approved design commit** above remains the stable design reference. The **freeze commit** is the Git commit introducing this file and freeze.json; resolve it with:

```sh
git log -1 --format=%H -- docs/design/three-of-a-kind/FREEZE.md
```

The delivery response records that literal SHA and the actual remote publication result. The local branch retains both commits. If GitHub authentication is unavailable, local commits and a verified portable Git bundle preserve the handoff; do not infer remote availability from a local commit. The future team must read this freeze record before the unchanged candidate documents.
