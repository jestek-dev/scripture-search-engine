# Sweep of amendment B, coverage critic, round 3 (bdd4bd0)

**Final verdict: PASS for everything that is built.** No blocker and no major. SA-9 and SA-10 are closed. One new wording minor, SA-11, in the head of the filed read. The build as a whole stays **UNVERIFIED** while B4.1 and B4.4(b) are open with the maintainer.

## 1. The three changed lines

Confirmed (ran). The diff of `docs/rulings/harm-register.yaml` from 6fe6138 to bdd4bd0 is two added comment lines and one changed sentence, nothing else. Its sha256 is `76b254a311ee93b69455ebd8559c9d71e4c0a356e39d65d05d5b7b57b995fbe5`, as given. The other three files have the hashes I read.

I read all three lines. They are true: `crisis-w-stillbirth` shows Ecclesiastes 6:3-5 and leaves Psalm 58:8 off, and `from` equals the approved file on all 77 pages (my round 2 comparison). **My B2.4 read now covers this version of the file.**

## 2. Findings

| ID | Status | Evidence |
|---|---|---|
| SA-9 | Closed | Corrected at its source and carried over by the importer. The importer's check says the three files are up to date, and `plan-lints` passes (both ran). The second reader's round 5 is filed and names the same hash |
| SA-10 | Closed | The header lines say that the passages hold. The importer writes them, so they will survive the next import |

## 3. The head of `b2-4-one-time-read.md`

My statement is in it whole, character for character (ran). The head's hashes, its account of the change and its table are right. Two phrases to settle:

- **SA-11, minor, slightly overstated.** "both read three files whole by eye". I read every entry of those files in a merged printout, with repeated values printed once and the standard approval lines left to a script. I did not read the files themselves from top to bottom. *Fix:* "both read every entry of three files by eye (the coverage critic in a printout that shows repeated values once)".
- "their confirmations are in the sweep's round 3 reviews beside this file" becomes true when those reviews are filed. File this one with it.

Neither touches one of the four files, so no hash changes.

Also update the handoff's sweep row when you file this: it still says that round 2 is owed.

## 4. CI, seen while checking

- **6fe6138** (run 53054135430) ended red, in the places that step 2 of the handoff predicts before the signatures: one unit test that waits for them, the regeneration step (REJECT for G2 and G8 only; G13 passes), the stale descriptor, and the cross-leg job that depends on it. `plan-lints` is green.
- **bdd4bd0** (run 53059087761): `plan-lints` green, the rest still running at my last look. Read its result against the same list.

## Not repeated

No engine, page or test change stands in this commit. The importer changed only in its header text. So I did not run the gauntlet, the suites or the 502 searches again.

## Still open

B4.1, B4.4(b), B7, the cross-leg job, the outside reread, signatures, merge, mint and tag.

## Scores

Coverage **9**, consistency **9**, top-tier result **9**. Minors only.
