# Sweep critic B (REGRESSION and SECURITY), round 3

Build: bdd4bd09d7c9aba2c4a0372fd7f5899349b27d70 (nine files over 6fe6138). "Ran" = in my own clones under /tmp.

## Final verdict

**Build as a whole: UNVERIFIED**, only because B4.1 is not built and B4.4(b) is unanswered.
**Everything else built: PASS.** No blocker, no major, no new finding. One minor stays open by agreement (SB-3, closes with the next freeze).

## 1. The change to `docs/rulings/harm-register.yaml`: confirmed

- sha256 (ran): `76b254a311ee93b69455ebd8559c9d71e4c0a356e39d65d05d5b7b57b995fbe5`, as given. The other three files have the hashes I read at 6fe6138.
- The diff is exactly three new lines (one of them replaces an old one). I read them all.
  - `collisions` of `crisis-w-miscarriage`: true. In `answers.yaml` the `stillbirth` page follows with Ecclesiastes 6:3-5 and lists Psalms 58:8 under `leftOff`. I read the old, false sentence in round 2 and did not catch it; the coverage critic did.
  - The two comment lines on `from`: true as a rule of reading. They weaken nothing, because they say the passages hold.
- No condition, negative, bar or measured page is touched. **My B2.4 reading holds for the file at the new hash.**
- Checks (ran at bdd4bd0): import check exit 0, 77 pages up to date; `plan-lints` against `origin/main` exit 0; gauntlet REJECT for G2 and G8 only, G13 passes (97 entries, 502 searches, 152 negatives); eval suite 961 passed, 1 failed, the expected `gauntlet-machine-report` test. Tree clean afterwards.

## 2. SB-2: closed

Step 3 now hashes after the regeneration, on the commit to be signed. Step 4 hashes again on the head of the pull request, and a difference stops the merge. Followed as written, I see no way left to merge a change to the four files unread.
Step 4 says "no check turning red". In round 2 I had not run the pipeline suite on that change. I have now: 557 passed, 4 skipped. So the sentence is supported by gauntlet, lint, eval suite and pipeline suite.

SB-1: withdrawn for this release, as recorded. SB-3: open minor, listed for the next freeze; not in the way of the release.

## 3. The head of `b2-4-one-time-read.md`: true of what I did, nothing overstated

- My statement is filed word for word (ran a comparison), and so is my round 2 review.
- "Read at 6fe6138" is right for the bytes. I read `registers.json` by eye in round 1 at 88ece5a, where its hash is the same; my statement says so.
- "Scores, digests and verse text compared by script" is right. For scores and digests the script is G13 on the full database in round 1.
- "Their confirmations are in the round 3 reviews beside this file" becomes true when this review and the other critic's are filed.

## 4. CI for bdd4bd0 (`gh api`, nothing re-run)

Run 53059087761 is **not finished**. `plan-lints` is green. Linux and Windows `verify` are still running. The full-database build is red at "Committed descriptor matches the rebuilt artifact"; the agreement job is red and the matrix skipped because of it. Not yet seen for this commit: the byte-for-byte snapshot steps. They were green on both systems at 6fe6138, and neither the snapshots nor the code that makes them has changed since.

## Suggestions (not findings)

- Step 4 compares with a file on the same branch. Compare with that file as it stood at the signed commit, so that one later commit cannot change data and hash together.
- The sweep row in HANDOFF still says "Round 2 owed". Update it when round 3 is filed.

## Scores

Regression 9 (SB-3). Security 10.
