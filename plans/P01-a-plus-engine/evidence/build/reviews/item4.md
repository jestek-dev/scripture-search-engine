# P01-04, critic round 1 (3993394..43b397a)

**Verdict: NOT PASS.** One major, five minors, no blocker. The code does what the plan asks in every real run I made. The major is about the tests: the mint's last check can be switched off, or made to accept a red checker, and every test still passes.

## Done when
| Line | Verdict | Proof | How checked |
|---|---|---|---|
| 4.1 | met | `eval/test/release-report.test.ts` | Run by me (with battery and gate-mutation tests: 176 passed). Seven weakenings of the checker or its command line were all caught. Also probed over the real report. |
| 4.2 | met | script runs | Run by me: seeded build accepted (exit 0, 69 s); register and page made to differ, exit 1 on G13; one byte added during the run, exit 1; another file or descriptor, exit 1 (unit test). Relied on the builder's log for the case where the DATA is altered and rebuilt; I altered the register instead, which reaches the same G13 comparison. |
| 4.3 | open release check | a mint run on GitHub | Not runnable here. The step sits after Build and before Attest and Upload, and has no `continue-on-error`, `if` or `|| true`. |

Critic focus:
- "No path by which a red G13 or G3 reaches an upload": holds in this tree's mint. Seen red: G13 fail, G3 fail (a seeded active fixture), early abort with an older green report on disk, file changed in the run. See suggestion 1 for older refs.
- "The whole page, not its top": holds. With two stub engines I made eight kinds of change: reason order at place 25, reason points at 18, a swap at 24/25, correction only, a shorter page, verses inside a merged row, a change of kind, first row. All eight were listed.

## Defects

### G1D. Major. Evidence. The release check can be disabled with every test green
`eval/test/release-report.test.ts:72-99`. The script test covers only the refusals before the gauntlet starts. The workflow test looks for substrings. I made each change below and ran release-report.test.ts and battery.test.ts; all passed:
- `checkReleaseDatabase.mjs:47`: red checker no longer stops the script (two forms)
- line 39: older report not deleted
- line 52: G3 presence not checked
- line 54: final sha256 comparison removed
- mint step: `|| true` added; step commented out; `if: false` added
- battery step: `|| true` added

No other test in the repository reads the script or the mint workflow (grep).
Consequence: the item's one promise rests on `status !== 0` at line 47 and one workflow line. A later edit that breaks either is seen only when a red database has been uploaded; the run logs are from one day and protect nothing after it. The test named "runs in the mint ..." passes when the step is commented out.
Fix: (a) let the part after the gauntlet be tested without a 70 s run, e.g. a small exported function given the checker's status, the parsed report and the file's sha256, or a stub gauntlet command, with cases for red checker, no report, older green report, no G3 row, wrong sha256, not a release target, green. (b) Check the whole step: the exact `run:` line, uncommented, with no `if:`, `continue-on-error` or `||` in that step, in both workflows.

### G2D. Minor. Correctness. A required gate that did not run, or is absent, is accepted
`eval/src/gates/releaseReport.ts:36`. On the real report I set G1, G4, G5, G6, G7, G9 and G10 in turn to `not-applicable` / `required-not-applicable`: checker green each time. Removing the G4 row: green. The machine report itself counts this as REJECT (`gauntletMachineReport.ts:1019`), and that verdict is discarded.
Consequence: a new required gate that cannot run on a release database does not block, against the plan's "a new gate blocks by default" and CLAUDE.md's gate discipline. Not reachable today as far as I can see: those gates read the tree, and the mint's first step rejects them there. Hence minor.
Fix: refuse `not-applicable` when `applicability` is not `optional-advisory`, for every gate not on the advisory list. No existing test needs to change.

### G3D. Minor. System strength. The script overwrites the file behind a symlink
`checkReleaseDatabase.mjs:38`. With `workbench/.artifact/content.db` a symlink to another file, `copyFileSync` wrote 176 MB over that other file, and only then did the gauntlet refuse the link. Exit 1, but the other file was gone.
Consequence: a person running it by hand on a linked workbench loses the linked database. CI is not affected.
Fix: remove the target before copying, or refuse a target that is a link.

### G4D. Minor. Correctness. `--expect registered` can report success wrongly
`changed-results.mjs:20-22, 53-59`. Run by me, all exit 0:
- seeded database with its page, empty register, a search list without that wording: "Exactly the registered searches changed."
- the same database and engine on both sides, 0 keys, empty list: the same sentence
- `--expects registered` (one letter wrong): the check is silently skipped

Consequence: the maintainer signs a packet whose stop did not stop. plan-lints separately catches a page with no register entry, and the header prints the counts, so minor.
Fix: refuse unknown arguments; refuse `--expect registered` with 0 keys; read the page keys from the new database, add them to the searches, and report any that is not registered.

### G5D. Minor. Maintainability. Two judges, one of them described wrongly
`rankMetrics.ts:769` still calls `checkBatteryJobReport` the job's "SOLE success criterion"; it no longer is. And `battery:check -- check` prints "checker green" for a report with no G3 row (run), while its own header (`batteryJobCheck.ts:5-11`) says G3 must hold.
Consequence: a later caller picks the weaker function, or trusts the command by itself.
Fix: correct both comments; have the green line say that G3's presence is checked by the script, or print a warning when the row is absent.

### G6D. Minor. Correctness. The report misplaces some changes
`changed-results.mjs:43-46`. A change in the spelling correction alone is listed as "First place that changed: 26" on a page of 25. A change of reasons alone shows the same three names before and after with nothing to say what changed. A search containing `|` breaks its table row.
Consequence: the person signing cannot tell what changed without running it again.
Fix: name what differs (rows, order, reasons, correction, kind) and escape `|`.

## The points you asked about
- **`checkBatteryJobReport` unchanged:** acceptable. The plan's text and its list of tests conflict; the builder kept the tests, and logged it. The only command-line entry and both workflows use the new function, so nothing in the release path is weaker. The leftovers are G5D. It is a departure from the letter of deliverable 1, so Jesse should see it in the handoff.
- **Removing `continue-on-error`:** right. The script absorbs the gauntlet's exit code, a red script fails the job, and the report is still uploaded (`if: always()`).
- **Windows:** read, not run. No shell, paths built with `join`/`fileURLToPath`, the same target string as before. I found nothing wrong.
- **release.yml:** rebuilds nothing; it binds the draft to the reviewed descriptor by sha256 and size and to the mint workflow by attestation. It does not run the new check.
- **parity-015.mjs:** same behaviour after the move. Part 1 of 8 run against base and seeded databases: 1,182 searches in the list, no differences, statement counts equal, exit 0. The other seven parts were not run.

## Final challenge
Strongest remaining shortfall: G1D.

## Unverified and open
4.3 (a mint run on GitHub); the battery job on Windows; the published-database report (relied on the builder's log); eval's full suite (834, relied on); the other seven parity parts. The real register is empty, so runs on the real pages are Item 5's.

## Suggestions (not blocking)
1. Run the same script in `release.yml` on the downloaded draft (about 75 s; the committed descriptor there is the right one). A mint dispatched from an older ref has no check, and `--signer-workflow` accepts any ref, so such a draft could be promoted once its descriptor is merged.
2. Upload the machine report from the mint when the check is red.
3. Include G13 and G3 in the comparison between the two systems.

## Scores
Plan adherence 9; intent fidelity 10; correctness 9; security 10; evidence 7; system strength 9.

## Restored
My copy is back at 43b397a with a clean tree. Nothing was written to the protected folders.

---

# Round 2 (43b397a..4b4c93b, code in 79460d4)

**Verdict: NOT PASS.** G1D is still open in one place, and it is still a major. G2D to G6D are fixed. One new minor (G7D).

## Earlier defects
| ID | Status | Checked by |
|---|---|---|
| G1D major | **Not fixed in full; the fix opened a new gap of the same kind** | All nine round-1 changes that survived are now killed, and so are the earlier checker ones. But see below. |
| G2D | Fixed | Real report, each of seven required gates set to not-applicable: refused. A missing G2 or G3 row: refused, through the real `release` command. |
| G3D | Fixed | Ran the script with a link at the target: accepted the build, the file behind the link untouched, a regular file now in place. |
| G4D | Fixed | `--expects`: refused. Empty register with a page in the database: exit 1, three reasons. Seeded and registered: exit 0. |
| G5D | Fixed | Read; `check` and `release` are described apart, and the script uses `release`. |
| G6D | Fixed | Tests name each kind of change; `\|` is escaped in the search cell. |

### G1D, what remains. Major. Evidence
The script now calls a NEW command, `batteryJobCheck.ts release` (lines 104-105). No test runs it. The round-1 command, `check`, had a real command-line test in `battery.test.ts`; the test of the script puts a stand-in in place of `release` and calls `checkReleaseReport` itself (`release-report.test.ts:101-120`), so it checks only that the word `release` is passed.
- I removed `process.exitCode =` from the `release` branch. Type check clean, 206 of 206 tests in the four files pass. No other test file mentions the command (grep).
- With that change, the real script function and the real command, over the real report with G13 set to fail: **ACCEPTED**. The same with G3 absent. As committed, both are refused.
- Dropping the roster argument from that branch also survives.
- Smaller, same root: `continue-on-error: true` on the battery JOB survives. Round 1's whole-file assertion caught it; the new one reads only the step. That job uploads no release, so alone this would be a minor.

Consequence: the one command that decides a mint can stop deciding with every test green, which is what G1D was about.
Fix: run `batteryJobCheck.ts release <file>` as a process in one test with three reports: healthy with every roster gate (0), G13 fail (1), one roster gate missing (1). Assert the battery job has no `continue-on-error` or `if`.

### G7D. New, minor. Maintainability. `yaml` is not declared in eval
`release-report.test.ts:14` imports `yaml`; `eval/package.json` does not list it. It resolves only because pipeline, sweep and workbench declare 2.8.1 and npm hoists it.
Consequence: a change in those packages can break eval's test with an unrelated error.
Fix: add `yaml` 2.8.1 to eval's devDependencies, and the lock file.

## Done when
| Line | Verdict | Proof |
|---|---|---|
| 4.1 | met | unit tests, run by me |
| 4.2 | met | seeded build accepted (run again); red G13 and missing rows refused through the real command. File changed in the run: unit test now, real run in round 1. Data altered and rebuilt: the builder's log |
| 4.3 | open RELEASE check | a mint run on GitHub |

Critic focus: both lines hold in the code as committed.

## Ran
Four test files, 206 passed; eval type check clean; 27 changes to the code (22 killed, 5 survived: the three above and the two in suggestion 1); the script on the seeded build; changed-results three ways; parity part 2 of 8, no differences.
Relied on: the published-database report (its log is the round-1 form of the table), full eval suite not run, Windows not run.

## Final challenge
G1D's remainder.

## Suggestions (not blocking)
1. changed-results: its rules are tested, its `main` is not. Dropping the exit code, or not reading the database's pages, survives. It is run by hand and prints STOP, so not raised as a defect.
2. If the folder `workbench/.artifact` itself is a link, the file inside the linked folder is still replaced (read, not run).
3. From round 1, still open for Jesse: the same check in `release.yml`.

## Scores
Plan adherence 10; intent fidelity 10; correctness 10; security 10; evidence 7; system strength 10; maintainability 9.

---

# Round 3 (4b4c93b..1c1c596)

**Verdict: PASS.** No blocker, major or minor is open. Line 4.3 stays an open RELEASE check.

## Defects
| ID | Status | Checked by |
|---|---|---|
| G1D major | Fixed | The `release` command is run as a process on three reports. The three changes that survived round 2 (exit code dropped, roster dropped, `continue-on-error` on the battery job) now fail the tests. Four new ones also fail them: `release` calls any report good; job-level `if` on each job; job-level `continue-on-error` on the mint. |
| G2D to G6D | Fixed in round 2 | `eval/src`, `eval/scripts` and `.github` are unchanged since. |
| G7D minor | Fixed | `yaml` 2.8.1 in `eval/package.json` and the lock file; `npm ci --dry-run --offline` exits 0. The lock file also gains sweep's `scripture-artifact-client`, which `sweep/package.json:21` already declared: npm catching up, harmless. |

## Done when
| Line | Verdict | Proof |
|---|---|---|
| 4.1 | met | unit tests, run by me this round |
| 4.2 | met | my real runs of rounds 1 and 2 (code unchanged since); the builder's log for "data altered and rebuilt" |
| 4.3 | open RELEASE check | a mint run on GitHub |

Critic focus: both lines hold.

## Ran
Four test files, 209 passed; eval type check clean; 31 changes to the code, 29 caught. The two that survive are in `changed-results.mjs`'s `main` (exit code, reading the database's pages), kept as a suggestion since round 2.
Not run: full eval suite, Windows, the slow script again.

## Final challenge
None.

## Suggestions, still open (not blocking)
1. Run the same check in `release.yml` (for Jesse).
2. A test for `changed-results.mjs`'s `main`.
3. A linked `workbench/.artifact` folder.

## Scores
Plan adherence 10; intent fidelity 10; correctness 10; security 10; evidence 10; system strength 10; maintainability 10.
