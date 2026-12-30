# Sweep critic B: regression and security (45d35fb against 86c59fd)

Verdict: **NOT PASS** for this part. One major (SB1), and one known red test (F1) that waits for the maintainer. No blocker, no regression and no security hole found in the code or the data.

## Line verdicts for this part

| Line | Verdict | Proof |
|---|---|---|
| 3.3, 3.5 nothing else moved | met, run by me on the final engine | `parity-015.mjs` on base.db/base.db and base.db/nopages.db: 5,952 calls each, 0 differences, 0 statement-count differences, opening 10 and 10 |
| same, hostile inputs | met, run by me | 3,506 odd, random and near-key searches, 7 call forms, on base.db/base.db and base.db/rows.db: 49,084 calls, 0 differences. The 469 keys through every call but `research`: 2,814 calls, 0 differences |
| 3.4 schemas | met, run by me | shapes of schema 9, 8, 7, 6, 5 and 1 built from base.db: 70 calls each, 0 differences; 0.14.0 refuses rows.db; 0.15.0 refuses schema 11 and a schema-10 file without the page columns |
| 5.2 release check | met, run by me | the tip builds rows.db byte for byte (sha256 f5741e28...); `checkReleaseDatabase.mjs` accepts it; G13 passes 96 entries, 469 searches, 150 negatives |
| 5.3 lint | met, run by me | `plan-lints --base 86c59fd` passes |
| 5.6 changed results | **not met as filed** | SB1 |
| 6.3 only the baseline's failures | not met | F1 is still red (run by me); the rest by the logs at bff9e8e, whose code is the tip's (only two documents changed since) |

## Findings

**SB1 (major, evidence). The changed-results report for the signer was made without the audit set.**
Evidence: `evidence/build/item5-changed-results.txt` line 3 says 1695 searches, 471 changed. It was made by `/tmp/i5/data.sh` with `--queries /tmp/p6.txt`, a 134-line outline of page headings and notes. The filed text is identical to that run's output. PLAN Item 4 deliverable 4 names the 1,160-search audit set (`evidence/queries-all.txt`). With that file and the same two databases I get 1712 searches and 481 changed. Ten audit-set searches are missing from the filed table: the ones the plan itself says are keys in another wording or letter case.
Consequence: line 5.6 is a PASS proof and HANDOFF step 3 sends the signer to this file as "the changes of this release". The audit set was not compared on the final data, and nothing in the report shows which file it read.
What holds: my run ends "Exactly the registered searches changed", exit 0. The product is right, the filed proof is not.
Fix: run again with `evidence/queries-all.txt`, replace the file, correct the count, and log it. Print the query file's path and line count in the report. My output: `/tmp/sweep-b/changed-results-audit-set.md`.

**SB2 (minor, evidence). CI has never run on this branch, and the release steps do not say so.**
Evidence: GitHub lists no run and no pull request for the branch. PLAN, "How Release A is released": one PR, "opened as a draft when there is something for CI to run". HANDOFF step 4 says "Merge the pull request"; no step opens it, and signing (step 3) comes first.
Consequence: the Windows half of G2 and the new `plan-lints` job have never run. A failure found after signing can cost a second signature.
Fix: open the draft PR before step 3 and require a run in which only the approval findings and F1 are red. Name it as an open proof.

**SB3 (minor, guard gap). A page's stated reason can change later with nothing red.**
Evidence: with the tip as base I removed one `theme:` line, then one `sameSubject: true`, from `ontology/aliases/answers.yaml`. The lint passed and the page compiler accepted all 4,426 rows each time. The lint checks that a named theme is confirmed (`plan-lints.mjs`, checkRecord), not that a confirmed theme is still named. G13 only asks that a reason exists (`harmRegister.ts`, `no-reason`).
Consequence: a result loses its theme or its "includes ..." reason unseen. No false reason can get in, and no passage moves. Non-negotiable 5 makes reasons part of the contract.
Fix: compare `record.themes` with the answer's `theme` and `sameSubject` in both directions.

**SB4 (minor, documents). `eval/GAUNTLET_MACHINE_REPORT.md` describes rules that were replaced.**
Evidence: the G13 section says it compares "the whole default page of 25" and "only listed word matches after a lead". The gate reads a word's page to its last row and requires every follower in order. The battery section still names `check` and G12 alone; the workflows use `release`, which also needs G13, G3 and the full roster.
Consequence: a maintainer would trust the wrong rule. Fix: two sentences.

**SB5 (minor, tests). One guard rule has no test.**
Evidence: in `barredFor` (`harmRegister.ts`) I changed `sameSpan` to `spansOverlap`, so that a one-verse `stay` lifts a whole barred passage. All 29 tests stayed green.
Consequence: that weakening would go unseen. Fix: a test with a `stay` inside a wider bar.

## Open, not counted again
F1: `sweep/test/megaSweepWorkflow.test.ts` is red. It also stops `npm run verify`, and so the mint. The maintainer's.

## What I tried that held
- Tests: four assertion or import lines were removed from existing tests, all approved values (23 to 24 sources, schema 9 to 10) or a widened import; one passing G13 row was added in `battery.test.ts`. No skip, no deleted test. No golden fixture, budget, engine test or telemetry file changed. The two baselines differ only in version and fingerprint.
- 27 deliberate breaks in the engine, page compiler, alias layer, G13, lint, fetch and release check: 21 turned a test red. The six that did not: SB5; three where another check or the build also stops the case (a weakened family, a duplicate key, a theme's end verse); two small lint lines without a test (an orphan record, an extra passage line in a record).
- Damaged schema-10 databases (chosen rows deleted, null, foreign or whole-Bible ranges, alias table emptied or dropped): G13 fails on all six.
- Every key in five typed forms gives its page. Slowest page 26 ms. All 4,426 results give a reason.
- Hostile archives (`..`, absolute path, links out of the folder, link loop, option-like names): nothing written outside the scratch folder, nothing left in the sources. This machine's `unzip` adds its own link protection.
- SQL: every value from a search is bound. Engine: no I/O import, one tokenizer.
- Workflows: the tag is validated and passed through the environment; the new steps use no untrusted expression and no new permission.
- Secrets and personal data: no key, token or address in the diff. The repository is public.

## Suggestions
- One 200,000-letter word takes about 30 seconds in `research()`, in 0.14.0 (27 s) as well. A length limit belongs in a later release.
- Give `gauntlet.yml` `permissions: contents: read`.
- Run the release check in `release.yml` too, on the draft's bytes.

## Not checked
Windows and macOS; GitHub settings, the mint, the tag and npm; the network fetch; standard Info-ZIP's handling of links; the workbench suite and the full eval, pipeline and sweep suites (I read their logs and re-ran 208 eval, 247 pipeline, 199 engine, 9 conformance, 10 artifact-client and 5 sweep tests, and the type check); the passages themselves.

## Scores
Plan adherence 7 (SB1, F1), intent 10, correctness and regression 9, security 10, evidence 7, system strength 9.

## Final challenge
SB1: the report the signer is sent to was not made from the searches the plan names.
