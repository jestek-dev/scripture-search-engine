# Item 6, round 2. Commit 912dde3 (range 7151a93..912dde3). Verdict: NOT PASS

One new major (J13). Eleven of the twelve round 1 defects are closed; J10 is held (minor). One new minor on the signer (J14), one on the form (J15).

## The two questions
- **Torrey alone would not keep the item from passing.** 6.4 is a RELEASE proof and the plan says nothing is built until he chooses. If he chooses way (b), code changes, and that change needs a review of its own before the release.
- **What does keep a full pass from being given, besides J13, is F1.** Line 6.3 is a PASS line; the sweep test is red and is not a baseline failure.
- **The built part:** deliverable 1 (the fetch) passes. Deliverable 3 (changelog) has one minor. Deliverable 4 (release steps) does not pass, on J13.

## New defects
### J13. Major. Correctness of the release steps. Signing on the recommended page makes a pull request check fail.
- I followed step 3 in my own copy: regenerated both baselines, started the workbench, used `/sign`, wrote the three files. The gauntlet then gives exit 0 (ADMIT WITH WARNINGS, G2, G8 and G13 pass). But the check `ordering snapshot provenance (merge-base)` (`gauntlet.yml`, steps from line 329), run with main at 86c59fd, exits 1: "priorProvenance.snapshotGitBlobSha1 5f376c58... does not name the actual merge-base blob 3d275763...".
- Why: the page takes the previous snapshot from the last approval (layer 9a11fd56, August). Main's snapshot was regenerated after that, by the virgin-birth pack (528afdd, layer f2025029), and never signed. The two are the same in the normal case and differ now.
- Consequence: he signs, pushes, and meets a red check that calls his provenance not the real one, at step 4. No step says so. If the check is required the merge is blocked. Whether it is required I cannot see.
- Fix, tried and working: after the page writes the files and before the commit, set `priorProvenance` in the ordering approval to main's own snapshot (blob from `git rev-parse 86c59fd:eval/baselines/ordering.snapshot.json`, its engine identity, its probe-lists hash), and the probe approval likewise. With that the check exits 0 and the gauntlet still exits 0. Give it as a command in step 3, or correct the page. The same holds for approvals written by hand.

### J14. Minor. Plan adherence. "The signer must be a second person" contradicts the approved plan, and the steps do not say so.
- `HANDOFF.md` step 3 against PLAN: "one maintainer, who ... signs G2 and G8 for every release", and release order step 3 "Jesse signs". The last approvals bear his own name. The governance document does ask for a second person, so the rule is quoted correctly; the two sources disagree.
- Consequence: with nobody else at hand he is stopped, or signs against the written step.
- Fix: put it to him as an open question, with both sources and what was done last time.

### J15. Minor. The form gives an untrue reason for the layer fingerprint.
- `docs/descriptor-pr-template.md` 2.2 says the test database "does not hold the crowd-vote and other downloaded layers". It holds a part of them (`pipeline/fixtures/openbible-subset.json`, `openbible-sections-subset.json`, `passage-terms-subset.json`, `tsk-text-subset.json`). The rule that follows is right. Fix: "holds only a part of".

## Round 1 defects
| ID | State | Checked how |
|---|---|---|
| J1 | Fixed | My run: rejected by G2 and G8 only; G13 passes, 96 entries, 150 negatives. After a trial signing: exit 0. The evidence file owns the false sentence. Whether the new negatives are good ones is Item 5's review. |
| J2 | Fixed | Every command tried: packet written, hash equal to `sha256sum`; the workbench starts and `/sign` answers 200; it writes the three files named; the last-screen warning is there. The old wrong command still stands in `docs/governance/probe-baseline-review.md:32` and `project-handoff/HANDOFF.md:62` (suggestion). |
| J3 | Fixed | My server that breaks off: the archive is used and the first address named. A test fails when the read is put outside. |
| J4 | Fixed | Both breaks of round 1 now fail a test. |
| J5 | Fixed | Removing the exit code fails a test that runs the command. |
| J6 | Fixed | Step 8 tags the named commit; step 7 gives the checks. I ran the smoke test with a source build of 912dde3 and a packed engine: SMOKE PASS. |
| J7 | Fixed | A build with `--release-tag v0.15.0` gives 0.15.0, 10, v0.15.0. Engine 0.14.0 refuses that database, as the form says. |
| J8 | Fixed | |
| J9 | Fixed | Now "nothing that unpacks (spawnSync unzip ENOENT)". No test holds the text. |
| J10 | **Held**, minor: fixed, but with a new error | The entry now lists "God's anger, hell, a child who left the faith" among the **20**. Those are crisis pages (e3, h, i1), among the 76. None of the 20 is on them. Move the three to the first list. |
| J11, J12 | Fixed | |

## "Done when"
| # | State | Proof |
|---|---|---|
| 6.1 | Met | 42 of 42 tests; seven breaks tried, six fail a test (the seventh is only the wording of J9). |
| 6.2 | Met | Own build at 912dde3: exit 0; 289 concepts; 4,441 alias rows (15 + 3,558 + 868); layer 017b2b74, as in the evidence. |
| 6.3 | Not met yet | F1 is open with the maintainer, and `gauntlet-machine-report` waits for the baselines. In my copy, after regenerating and a trial signing, that file passes, the standing failure included. The only existing test file changed in this range is `plan-lints.test.ts`, new in this plan. I ran no whole suites. |
| 6.4, 6.5 | Open RELEASE | The maintainer's. |

## Final challenge
J13.

## Not checked
GitHub itself (which checks are required, the mint, the tag, npm); a Windows runner and macOS; the network fetch; whole suites; the `answers.yaml` changes as theology.

## Suggestions
Correct the packet command in the two older documents. `curated_aliases` stays at 1,003,520 of 1,048,576 bytes.

## Scores
Plan 9 (J14). Intent 10. Correctness 7 (J13). Security 10. Evidence 9 (J10, J15). System strength 10.
