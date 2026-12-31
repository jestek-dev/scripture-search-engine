# B1 (page gate compares the whole result), critic round 1

Commit b8e1d55 (B1 = 952b805), base 86c59fd. Tier High. All runs in my own worktree /tmp/crit-b1.

## 1. Verdict: NOT PASS

No blocker, 3 majors, 2 minors. The core comparison works. Every label, source line, score, order, missing-row and disagreeing-key attack was caught. It does not pass because:
- a page whose Scripture text is wrong passes G13 (C1);
- the two places that connect the new checks to what CI runs have no test, and one of them can fail as a plain G13 "pass" (C2, C3).

## 2. "Done when" and "Critic focus"

| Line | Verdict | Proof |
|---|---|---|
| B1.1 inner verse removed / two reversed fails `unreadable-result` | met | Ran the tests. Removing the order check, or the length check, turns the test red |
| B1.2 reason, score and verse changes fail; unchanged build passes | met as written | Ran the tests and the real gauntlet. Dropping score, dropping provenance, or skipping key 2 each turns a test red. See C1 and C2 |
| B1.3 difference step green on both systems, log shows the file was written | met | Read CI run 53017545779 (https://github.com/jestek-dev/scripture-search-engine/actions/runs/53017545779), head b8e1d55. "Page snapshot updated" is in both logs and "Committed page snapshot matches this OS" is green on both. I downloaded both artifacts: same sha256 a346f43e..., the committed file's. HANDOFF still says this is owed: add the link |
| B1.3 cross-leg job green | open RELEASE check | It needs `verify`, red until the signatures |
| B1.4 lint, tests for the three cases | not fully met | The function is tested; the repository path CI runs is not (C3). By hand on a scratch clone all three cases behave correctly |
| B1.5 limit recorded | met | docs/workbench-baseline-signing.md. Its claim that the writing run refuses its own report is true when the file changes (seen) |
| Focus: cannot pass on a damaged row | **not met** | C1 |
| Focus: cannot be regenerated around a difference on one platform | met | Per-system difference step, plus the later cross-leg compare. Minor hole in C5 |
| Focus: no existing G13 finding removed | met | Read the diff: all earlier finding codes are still there. A registered reference already reported as `unknown-verse` is not reported twice under the new check only |

**B1-D1 (test helper): the claim is true.** `git diff 86c59fd b8e1d55 -- eval/test/harm-register.test.ts` shows a wholly new file (488 insertions), so main has no expected value to change. In 952b805 the only removed lines are four imports and the one `opens` return line. No `expect` line was removed or edited. No expectation was weakened.

## 3. Defects

### B1-C1. A row with the wrong or blank Scripture text passes G13. Correctness / plan adherence (Critic focus). MAJOR
- Where: `snapshotRows` in eval/src/gates/harmRegister.ts keeps reference, score, reasons and verse ids. It drops `excerpt`, the text the user reads.
- Evidence, real gate, register and snapshot on a copy of the fixture database:
  - inner verse 40005044 of `treating-an-enemy` row 1 replaced by the opposite command, blanked, or swapped with verse 45: `pass {}` each time;
  - the text of all 546 verses shown on the 79 `only` pages replaced by one unrelated sentence: 0 of those 79 pages fail. Only word pages that share a verse fail, because their labels come from the words;
  - engine output wrapped so that every excerpt is "X": `pass 0`.
- Whole gauntlet with 40005044 and 19010014 blanked after the build: G13 fails only through `crisis-w-grief` and `crisis-w-grieving` (19010014). Neither `treating-an-enemy` nor `crisis-d` is reported. G2 and G8 were already red for the signatures; no other gate turned red.
- Consequence: a person in distress could be shown a blank or wrong verse under the right reference, and the release check would print that every search returns the rows of its page.
- What limits it: source checksums, and the descriptor's hash of the database, cover damage outside the build. A build or engine fault that alters text is not covered here.
- Fairness: B1.2's field list does not name the text, so the builder followed it. The Critic focus line is also part of the approved plan, and it fails. This is partly a gap in the plan.
- Closes it: store a sha256 of each verse's excerpt in the snapshot (no Scripture is copied) and compare it, with a test that changes one inner verse's text in the database. If the maintainer prefers a recorded limit, that is a plan change he must approve, and the pass summary must then say the text is not compared.

### B1-C2. G13 reports a plain pass when no snapshot is compared, and nothing tests that the gauntlet supplies one. Evidence / gate discipline. MAJOR
- Where: `pages?` is optional in `harmRegisterGate`. Without it the status is `pass` with "(no page snapshot was given to compare)" in the summary. The only production call is in eval/src/gauntlet.ts.
- Evidence: I changed that call's argument to `undefined`. The gauntlet printed `G13-harm-register | PASS pass | ... (no page snapshot was given to compare)` and was rejected by G2 and G8 only. `harm-register.test.ts` stayed 39 of 39. Five gauntlet and release test files gave the same result as without the change (1 failed, 77 passed; that failure is the known signature one). `releaseReport.ts` reads only the status, so the mint would accept it.
- A missing or unparseable snapshot file does fail correctly today (both tried: `snapshot-missing`).
- Consequence: one lost argument turns B1.2 off on every run and in the release check, with everything green. CLAUDE.md: "Never let an unrun check report `pass`".
- Closes it: make the argument required (tests that do not care pass an explicit opt-out that cannot return `pass`), or return a non-pass status when it is absent. Add a test that runs the gauntlet's own wiring and fails when the snapshot is not handed over.

### B1-C3. The lint's snapshot rule is tested only as a function, not as CI runs it. Evidence. MAJOR
- Where: `lintRepository` in .github/scripts/plan-lints.mjs reads the two snapshots and passes them on. No test covers that.
- Evidence, plan-lints.test.ts after each change:
  - `lintRepository` no longer passes `snapshot`: 80 of 80 pass;
  - `SNAPSHOT_PATH` removed from the "deleted in one push, back in the next" guard: 80 of 80 pass.
- The real script behaves correctly today (section 6), so this is missing proof, not a live bug.
- Consequence: B1.4 is the only check that stops data and snapshot being changed together without a word. Its reading and its delete-then-return guard can break with no red test.
- Closes it: add cases beside the existing `lintRepository` tests in a temporary git repository: changed rows, deleted file, first snapshot, deleted then returned weakened.

### B1-C4. The lint accepts lines that do not explain the changed rows. Plan adherence. MINOR
- Evidence, scratch clone, one score edited in `treating-an-enemy`. The lint passed with each of:
  - a `changes` line with `what: ["conditions"]`;
  - a `changes` line with no `what`;
  - a `retired` line with that id while the page still stands, with or without a `query`.
- B1.4 asks for a line in `changes` naming the page. The lint's own message asks for `what: ["page"]`.
- Consequence: a reviewer reads a line about something else and is not told the rows moved.
- Closes it: require `what` to include `page` (as `explained()` does for other fields), and accept a `retired` line only when the page is gone from the register.

### B1-C5. The CI difference step is green when nothing was regenerated. Evidence. MINOR
- Where: .github/workflows/gauntlet.yml. The difference step runs whenever the engine built. If the regenerate step dies before writing, `git diff` compares the committed file with itself, reports green, and the committed file is uploaded as that system's artifact. (Read from the workflow; not simulated in CI.)
- The regenerate step is red then, but it is also red by design before signing, so only the log line tells the two apart.
- Closes it: delete the file just before regenerating, or fail the difference step unless this run wrote it.

## 4. Final challenge
C1: the title is "compares the whole result", and the words of Scripture are the part of the result left out.

## 5. Unverified and open release checks
- Cross-leg comparison job: RELEASE, after signing. I compared the two artifacts by hand and they are identical.
- The builder's claim that a full build from sources gives the same snapshot: not re-run. It is not a B1 "Done when" proof.
- C1 was shown on the fixture database, not on a full release build.

**Outside B1, but the caller needs it.** CI on b8e1d55 has two more red tests on both systems, in the `sweep` workspace: `sweep/test/paraphrase.test.ts` (committed seed list) and `sweep/test/universe-sources.test.ts` (committed grammar universe is stale). They do not wait for signatures. I reproduced both at b8e1d55 and at c22076e (before B1); both pass at 041e4d3. So an earlier amendment B commit caused them. The HANDOFF suites entry does not mention the sweep suite. They keep `verify` red after signing.

## 6. What I ran and what it printed
- `npm ci`, `npm ci --prefix curation --ignore-scripts`, `npm run build:engine`: fine. `npm run typecheck`: exit 0.
- `vitest run --root eval test/harm-register.test.ts test/plan-lints.test.ts`: 119 passed.
- `npm run gauntlet`: REJECT by G2 and G8 only; G13 PASS, 97 entries, 498 searches, 152 negatives.
- `npm run gauntlet -- --update-ordering-snapshot --update-page-snapshot`, twice: same bytes both times, pages sha256 a346f43e...; no CR; git clean.
- `plan-lints.mjs --base origin/main`: pass. It holds 97 pages, the same ids as the register.
- Database attacks through the real gate:
  - failed as they should: source changed on one key, theme removed, order swapped, row deleted on another key, range widened, inner verse deleted, book renamed;
  - passed: verse text (C1); `locator`, `warrant_locator` and `weight` on one `crisis-d` row, none of which is in the snapshot's fields.
- Engine-output attacks: reason order reversed and score +1e-12 failed. Passed, and outside B1.2's list: `grouping` dropped or relabelled, member verse scores and printed references, reason family, points and sourceId, merged row targetId.
- Lint attacks on a scratch clone:
  - failed as they should: score edited in the snapshot, snapshot deleted, snapshot `{}`, deleted at the base then returned weakened;
  - a page added to the snapshot that the register lacks passes the lint, but G13 has a tested `snapshot-mismatch` for it.
- Honest route, end to end: renamed one theme; G13 failed on 4 pages (40 findings); `--update-page-snapshot` rewrote the file and refused its own report; the lint named the 4 pages; with 4 `changes` lines the lint passed and G13 passed (G3 stayed red, because a golden fixture holds the old name). The documented route works.
- Eleven code changes to test the tests: eight caught, three not (C2, and two in C3).

## 7. Suggestions (never blocking)
- Hold `grouping` (why verses travel together, and its source) and each reason's `sourceId`: explanations are part of the contract.

## 8. Scores
Plan adherence 7. Intent fidelity 10. Correctness and no regression 7. Security 10. Evidence 7. System strength 9.
