# Item 6, round 4. Commit 45d35fb (range 8894ed9..45d35fb). Verdict: built part passes, open only for F1

J16 is fixed. No blocker or major is open in what was built. Two new minors, both in the hand-over to the outside auditor.

## Earlier defects
- J16: Fixed. `fetchAll`, `curationBoundary`, `fetchCandidates`: 79 of 79; pipeline type check exit 0. The rewritten test still does its job: with the exit code set to 0 it fails. The boundary test and its allowlist are unchanged. The suite logs of 08:40 to 09:04 UTC are later than bff9e8e and give the counts in the handoff: pipeline 540; eval 908 and 1; sweep 168 and 1; workbench 807 and 1 skipped.
- J1 to J15: closed; nothing in this range touches them except step 3, where `&&` is right (the gauntlet exits 0 on ADMIT WITH WARNINGS, round 3).

## New
### J17. Minor. Following the audit prompt as written gives red results that it says are findings.
- `OUTSIDE-AUDIT-PROMPT-release-a.md`, "Run what you can". On a fresh checkout `npm run typecheck` ends with exit 2 (TS2307, `@jestek-dev/scripture-engine/internal`), because `npm ci` does not build the engine. `gauntlet.yml` builds it first and says why. Tried with `engine/dist` moved away. The gauntlet, `/sign` and the conformance tests work without it, so the release steps are not affected.
- The prompt names the repaired download as part of the work, but not that the fetch ends in an error for Torrey until that card is settled.
- It does not say that `npm run gauntlet` judges the small test database, nor how to build the full one, though pages have behaved differently on the two (J1).
- Fix: `npm run build:engine` after the installs; Torrey in the list of expected reds; one sentence on the two databases, with the build command or a pointer to `evidence/build/item5-changed-results.txt` and `item5-release-check.txt`.

### J18. Minor. Step 1 of the release points to a prompt in "the closing report", which is not the file.
- `HANDOFF.md:29`. The file is named only in the last log entry. Three audit prompts exist in the folder tree, two of them older. Fix: name `OUTSIDE-AUDIT-PROMPT-release-a.md` in step 1.

## The audit prompt otherwise
Sound. 96 pages and 469 searches, 86c59fd, the five held subjects, the files it names and all the rulings it lists agree with the tree. The branch on GitHub is at 45d35fb.

## Done when
6.1 met. 6.2 met. 6.3 not met, through F1 alone (the other red is the baseline failure that waits for signatures). 6.4 and 6.5 open RELEASE.

## Scores
Plan 10. Intent 10. Correctness 9 (J17, J18). Security 10. Evidence 10. System strength 10.

## Not checked
Whole suites (logs read only); GitHub checks, mint, tag, npm; Windows ('junction' untested) and macOS; the network fetch. `buildCandidate.test.ts` did not finish in 280 s here, with or without the built engine, on a loaded machine; it is in the coordinator's green run.
