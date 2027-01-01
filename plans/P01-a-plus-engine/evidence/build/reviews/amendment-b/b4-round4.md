# B4 round 4 (commit 297d610, child of 6e78d8f; read only)

## Verdict: PASS
Every "Done when" line of B4 is met with its named proof. No blocker and no major is open.

| ID | Status | What I checked |
|---|---|---|
| B4-C8 (major) | Fixed | The filed `label-diff.txt` at 297d610 is byte for byte my own output of round 3: 2,672 same, 84 changed, 90 added, 64 removed; torrey 26, other 0. The header of `label-diff.mjs` now says only "(B4.1)" |
| B4-C9 (minor) | Fixed | In HANDOFF the B4, B7, amendment and sweep rows, the open RELEASE proofs, the "Since amendment B" paragraph and the continuation prompt all say Jesse answered. Older log entries are history and rightly left alone |
| B4-C1, C2, C4, C5, C6, C7 | Fixed earlier | No code, data or changelog changed since round 3 |
| B4-C3 (minor) | Open, accepted for this release | The passages thread lists these rows for its next freeze; to be named to Jesse in the closing report |

**What I relied on.** The commit changes files under `plans/` only, so I ran no suite again; round 3's runs on 6e78d8f stand.

**Final challenge:** none.

**Open, not blocking B4:**
- B2.4's file now carries the snapshot's new hash, 4d56788e..., which matches the file at this commit. Whether that reread suffices is for the sweep critics, who made it.
- The outside reread, G2 and G8 until the signatures, the cross-leg CI job, and the release steps.

**Scores:** plan adherence 10, intent fidelity 10, correctness and no regression 9 (B4-C3), security 10, evidence 10, system strength 10, visual n/a.
