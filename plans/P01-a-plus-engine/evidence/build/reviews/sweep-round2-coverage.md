# Final sweep, round 2, critic A: coverage, consistency, top-tier result
Commit a88235e, range since round 1: 45d35fb..a88235e. Verdict for this part: **PASS apart from F1 and Torrey.** No blocker, no major, 3 new minors, and SA1 is down to a minor remainder. With F1 open, line 6.3 is still not met, so the build as a whole cannot be called passed yet.

## Earlier findings
| ID | State | What I checked |
|---|---|---|
| SA1 | **Main part fixed, a minor part remains** (below) | The 29 searches open their pages (12, 7, 6 and 4 per page). The five refusals carry sound reasons. The totals 3,470 / 2,290 / 1,693 and 2,809 / 1,798 / 1,276 match `harm-measurements.json`, and the script re-run finds the files up to date |
| SA2 | Fixed | Draft pull request 83 is open at a88235e with ten rows. Every position I checked in its table is right. Release step 2 says what is red and why |
| SA3 | Fixed | Both verses are named with true reasons, in the declaration and the record |
| SA4 | Fixed | The test title is left and logged, which is right without the maintainer's yes |
| SA5 | Fixed | The build command, Torrey and the two databases are in the audit prompt |
| SA6 | Fixed | The file is named, the maintainer's own steps are separated from a session's, and the full smoke command is given |
| SA7 | Fixed | Nine points are listed |

**SA1, what remains. Minor. The record says more than was done.**
- Claims: `engine/CHANGELOG.md` (0.15.0) says "The natural wordings we found were added". `HANDOFF.md` says the ones left out are ungrammatical.
- Evidence: the project's own generator still produces ordinary wordings that are neither added nor refused.
  - These lead with Numbers 25:17-18: `how do we treat an enemy`, `how should we treat an enemy`, `how should we treat our enemy`, `how to treat our enemy`.
  - These show a barred psalm verse second or third: `hating enemies`, `hating our enemies`, `is it ok to hate our enemies`, `can we hate our enemies`, `hate my enemies`.
  - `keep on sinning` still shows Hebrews 10:26 second.
- Also untrue: the changelog says the near wordings "were run on 0.14.0". `measure-harm.mjs` runs them on the new build. The answers are the same.
- Why not major now: the common wordings are in, the size of the gap is stated to the maintainer, the apps and the auditor, and exact matching always leaves some.
- Consequence: a reader of the changelog believes the ordinary wordings are covered.
- Fix, text only: say "the most natural wordings were added; some ordinary ones remain", give the real reason (table space, and exact matching has no end), and correct the engine named. Add the ones above with the next page change. I would not regenerate the data for this.

## New defects
**SA8. Minor. Evidence. The ninth and tenth readings are not on file.**
`HANDOFF.md:335` rests the 29 searches and Romans 6:1-2 on them. `evidence/build/reviews/` holds the sixth, seventh and eighth only, and a search finds no text of the other two.
Consequence: the outside auditor is told to test those reviews and cannot.
Fix: file both.

**SA9. Minor. Release step 2. More is unseen before signing than the step says.**
In `gauntlet.yml` only the two snapshot steps run after a red one. While the unit tests are red, `Workbench browser workflow` and `Admission gauntlet and baseline approval` are skipped. `gauntlet-machine-report` stays red until the signatures, so the browser tests first run after signing, on both systems. Step 2 says the gauntlet is red there, when it is skipped, and does not mention the browser tests.
Consequence: a browser fault would appear only after signing, which that step warns can cost the signatures.
Fix: give the browser step the same `if: ${{ !cancelled() }}`, or name it in step 2 and run it once locally.

**SA10. Minor. Record. The status table is behind.**
Item 5 still reads "PASSED (round 2, 912dde3); the pages passed their eighth reading". The pages have changed since, by 29 searches and one passage.
Consequence: the table credits the pages as they now stand to a reading that did not see them.
Fix: name 3c7844e and the tenth reading.

## The changed pages, read as the person searching
- `treating-an-enemy`, `repaying-evil`, `the-wicked-get-away`: only the searches changed. Each page answers its new wordings, including those that ask why God lets it happen.
- `i-keep-sinning`: Romans 6:1-2 is right and well placed. It follows forgiveness, the struggle of Romans 7 and "no condemnation", and comes before the way of escape in 1 Corinthians 10:13. Paul's question keeps its answer, and the row stops before baptism. The page takes no side on whether salvation can be lost. Torrey does list the point.
- All other pages: their text is identical to what I read in round 1.

## Counts and records that agree
- Engine output: I ran every key on `rows.db` (sha256 bd799862...): 96 pages, 498 searches, 4,567 rows. `answers.yaml`, `registers.json` and the engine agree row for row, with 150 negatives.
- Candidates: 184, of which 129 admitted, 38 not, 17 to P02.
- Changed-results report: 1,741 compared and 510 changed, every one registered. It names the 1,160-line audit set.
- Table size: 1,040,384 bytes, as stated.
- `plan-lints` against 86c59fd passes, and so does the crisis import check.
- GitHub at a88235e: `plan-lints` is green, and the `battery` build stopped at the source fetch, as step 2 predicts.

## Final challenge
The strongest remaining shortfall is the SA1 remainder. It does not meet the definition of a major.

## Suggestions
- Before the next batch of pages, decide on the table's size limit and on a safer way to catch near wordings. The audit prompt already asks the second question.

## Scores
Coverage 9, consistency 9, top-tier result 9.

## Not checked
- The Windows and Linux comparison. After about 15 minutes of watching, both `verify` jobs were still in their unit tests. Nobody has seen that proof yet, and step 2 rightly forbids signing without it.
- Whole suites, regression and security.
- The smoke command, which I read but did not run.
- Mint, tag and npm.
- The P02 thread's rulings, taken from the log.
- What the maintainer has in fact been told.
