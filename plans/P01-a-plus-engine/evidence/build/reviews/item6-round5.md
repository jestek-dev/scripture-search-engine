# Item 6, round 5. Commit 32a9fad. Verdict: PASS (Torrey stays open as the RELEASE proof 6.4)

F1 is closed. The test is right at every step from now to the tag. J17, J18 fixed. One new minor, J19.

| State of the descriptor | sweep test | release-contract |
|---|---|---|
| as committed (0.14.0, block): PR, signing, merge, mint | pass | pass |
| replaced by a really built 0.15.0 descriptor (912dde3): descriptor PR, its merge, tag | pass | pass |
| block removed, still 0.14.0 | fail | fail |
| 0.15.0 with the block left on | fail | pass |
| block with blocksRelease false | fail | fail |
| stale: null, 0.14.0 | fail | fail |

J19 (minor): HANDOFF.md:36 still says both cards must be settled and "The test of the other card is red until it is answered"; megaSweepWorkflow.test.ts:3-5 still says "the terminus mint exists".

Real CI, run 52752380584 (before this change): on both systems only the two known tests failed, the byte-for-byte step green, snapshot "updated"; as step 2 says.
Scores: plan 10, intent 10, correctness 10, security 10, evidence 9 (J19), strength 10.
