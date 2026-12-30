# Sweep critic B, round 2: regression and security (a88235e, range 45d35fb..a88235e)

Verdict: **NOT PASS** for this part, also apart from F1 and Torrey. Two majors (SB6, SB7). All five findings of round 1 are fixed. No search regression and no security fault found. The first full CI run ended during this review (run 52733029734, on a88235e). It shows both majors, and neither is on the list in release step 2.

## Findings of round 1

| Id | State | How I checked |
|---|---|---|
| SB1 | fixed | Run again with `evidence/queries-all.txt`: 1,741 searches, 510 changed, exit 0. The output is byte-identical to the filed one |
| SB2 | fixed, but it exposed SB6 and SB7 | Draft pull request 83 is open. On both systems the log says `Ordering snapshot updated` and the byte comparison is green, so Windows and Linux agree on the ordering snapshot |
| SB3 | fixed | Dropping one `theme` or one `sameSubject` now fails the lint. The 368 + 6 labels match 374 record lines, and none hides behind another |
| SB4 | fixed | The text matches the code |
| SB5 | fixed | My mutation is now killed |

## New findings

**SB6 (major). Ten more tests are red on Windows, so `verify` cannot go green there.**
Evidence: `spawnSync unzip ENOENT`. The current runner image (`windows-2025-vs2026`) has no `unzip` on PATH. Nine of the ten are this branch's new tests in `pipeline/test/fetchAll.test.ts`, whose comment says that a Windows runner has `unzip`. The tenth is `openbibleDelta.test.ts`, "loads a zip by extracting its single text entry", which this branch did not change. Main would probably fail it today too (inferred; Windows was last green on 2026-08-31).
Consequence: release step 2 gives only two reasons for red suites. Release step 7 needs green on both systems, so it cannot be met even after both signatures. `cross-platform ordering` needs `verify`, so it never runs.
Fix: put Git's `usr/bin` on PATH for the Windows leg, or unpack without the external program. Then correct step 2.

**SB7 (major). The pages make every fixture database build about six times slower, and an existing test now times out on Windows.**

| Measured | 86c59fd | a88235e |
|---|---|---|
| Fixture build, here | 4.6 s | 26.6 s |
| `npm run gauntlet`, here, two runs each | 26 and 25 s | 54 and 52 s |
| CI unit tests, Linux | 15.6 min | 30.2 min |
| CI unit tests, Windows | 28.5 min | 46.1 min |

Evidence: `gauntlet-machine-report.test.ts:138-143` gives its gauntlet run 60 s. On Windows it ended in `ETIMEDOUT`, before the verdict was read. The next gauntlet step there took 60 s too. Another test is close: "returns the same exact preview bytes the apply endpoint installs" (`workbench/test/server.integration.test.ts:122`) took 29.3 s on Windows, with a limit of 30 s.
Consequence: on Windows this test is not "waiting for the signatures", as release step 2 says. It will most likely stay red after them.
Cause: the profile puts 20.5 s in `loadAnswerPages`. About 13.6 s of that is one loop in `pipeline/src/importers/aliasImporter.ts`, `for (const { verseId, words } of spoken)`. For each word page it splits all 31,098 verses again and scans them for every form.
Fix: split the verses once, skip those with no matching word, and look verses up by id. The rows must stay byte-identical (`bd799862...`). Raising the time limit instead would change an existing test, which needs the maintainer's yes.
This was already true at 45d35fb. I missed it in round 1, because I compared results and search time, not build time.

## No regression found in search
- Parity, main's data against the new data without pages: 5,952 calls, 0 differences, 0 statement-count differences, opening 10 and 10.
- The 498 keys in every call but `research`: 2,988 calls, 0 differences. The neighbours of the 29 new keys, with odd and hostile input: 2,296 calls, 0 differences.
- All 498 pages: 4,567 rows, in the right order, every row with a reason, slowest 15 ms. Capitals, quotes, dashes and spacing still find the page.
- The database rebuilt from the sources is byte-identical (`bd799862...`). The release check accepts it; G13 passes 96 entries, 498 searches, 150 negatives.
- Damaged databases: G13 fails on all six I tried again.
- The numbers hold: the near-wording totals, the 184 candidates (129, 38, 17), the page table's size (1,040,384 bytes).
- Release step 7: its smoke command gives `SMOKE PASS` on my own build.
- `plan-lints --base 86c59fd` passes, and so do the 164 tests of five affected files.

## Security
Nothing new. The two workflow steps that run after a red one write no approval, use no secret and leave the job red. The job's token is read-only.

## Suggestions
- The workbench browser workflow is still skipped after a red suite. Give it the same condition, or say in step 2 that it has not run.
- Name the red `battery` job in the pull request's text.
- The lint's new direction has no test for a wrong range. My mutation there survived, though the code is right.

## Not checked
Whole suites here (I read their CI results); the browser workflow, a mint and `cross-platform ordering`, none of which has run; Windows after a fix; whether the passages are right, which is the other critic's part.

## Scores
Plan adherence 7, intent 10, correctness and regression 7, security 10, evidence 8, system strength 9.

## Final challenge
The strongest case for passing is that both majors are in test and release machinery, and no user sees them. But the release steps depend on that machinery: the maintainer would sign, merge, and then find Windows still red for reasons nobody gave. Both fixes look small, and neither should change page rows, so neither should cost a signature.
