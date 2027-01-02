# Item 6, round 3. Commit 8894ed9 (range 912dde3..8894ed9). Verdict: NOT PASS

One new major, J16. J13, J14, J15 and J10 are closed, so J1 to J15 are all closed. Besides F1 and Torrey, J16 is the only thing open in Item 6.

## New defect
### J16. Major. A test of this item turns the pipeline suite red.
- Where: `pipeline/test/fetchAll.test.ts:192` (added in db53a3f for J5). `pipeline/test/curationBoundary.test.ts` "nothing under pipeline/ ... imports from curation/" fails with three `non-static-specifier` findings, all on that `spawnSync(process.execPath, [... computed paths ...])`.
- Checked: at 8894ed9 it fails, alone and with other files. With `fetchAll.test.ts` from 7151a93 put back, 60 of 60 pass.
- Consequence: `npm test` fails, so the `gauntlet.yml` test step (line 63) is red after signing too. No fault for a user of the engine; the fetch itself is right.
- Why it was missed: the last pipeline run on file (`/tmp/i5/s/pipeline.log`, 536 passed) ended at 07:23 UTC; db53a3f is from 07:29. The handoff's list of runs at db53a3f does not name the pipeline suite. I missed it in round 2: I ran the fetch tests and not this one.
- Fix, tried in my copy: link the repository's `node_modules` into `scratch` (`symlinkSync`; pass type 'junction' for Windows) and call `spawnSync('node', ['--import', 'tsx', 'scripts/fetchSources.ts'], { cwd: scratch, encoding: 'utf8' })`. The two files then pass, 71 of 71, and no allowlist entry is needed. Then run the whole pipeline suite once on the still tree.

## Earlier defects
| ID | State | Checked how |
|---|---|---|
| J1-J9, J11, J12 | Closed in round 2 | Not repeated, except G13: passes. J5's own test does its job; its form causes J16. |
| J10 | Fixed | The three are among the 76. |
| J13 | Fixed | Trial signing through `/sign` in my copy. Before the script the CI provenance check fails as in round 2. After it: only `priorProvenance` changed in both approvals, provenance check exit 0, gauntlet exit 0 (ADMIT WITH WARNINGS; G2, G8, G13 pass). On unsigned approvals the script refuses ("Sign first.") and changes nothing. |
| J14, J15 | Fixed | Read. |
| Baselines | Correct | Regenerating both at HEAD leaves the committed files unchanged. |

## Done when
| # | State | Proof |
|---|---|---|
| 6.1 | Met in behaviour; its test needs J16 | Fetch tests pass. |
| 6.2 | Met | My source build of 912dde3; no pipeline, engine or page data changed since. |
| 6.3 | Not met | J16 (new failure); F1 (`megaSweepWorkflow`, 1 failed, 4 passed), with the maintainer; `gauntlet-machine-report` 15 of 16, the one failure being the standing one that waits for signing. |
| 6.4, 6.5 | Open RELEASE | The maintainer's. |

## Scores
Plan 10. Intent 10. Correctness 10. Security 10. Evidence 7 (J16). System strength 7 (J16).

## Suggestions
- Join the lines of step 3 with `&&`, so a REJECT cannot be followed by the commit and push.
- `curated_aliases` stands at 1,003,520 of 1,048,576 bytes (912dde3 build).

## Not checked
GitHub itself (required checks, mint, tag, npm); Windows and macOS; the network fetch; whole suites.
