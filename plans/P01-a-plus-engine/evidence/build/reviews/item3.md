# Critic review: P01 Item 3, the page paths in the engine (tier High)

Round 1. Range 0f4b469..b9d92f8 (6c68307, b9d92f8). Worktree /tmp/critic-3/repo.

## 1. Verdict: NOT PASS

No blockers, three majors (F1, F2, F3), one minor (F4). The page path itself held against everything tried: no wrong page, no lost row, no leak and no false reason was found. What fails is a test suite that turns red and is not reported, one opening error that switches every page off in silence, and a rule and a path with no test.

## 2. "Done when"

| # | Verdict | Proof (all run by me) |
|---|---|---|
| 3.1 | met | whole-search-pages.test.ts 24/24. My trial: the 19 approved pages and P02's 9 draft word pages, 175 keys, 1,709 rows, 7 spellings of each key: 0 faults in order, range, text, score and reasons. M1, M2 and M5 hold (M2 for the "includes" text). |
| 3.2 | met | Same trial against the same database with no pages: 1,258 near-miss searches, `themes`, `passage`, `related`, and five shapes of `forSong` for each key (one with a foundational reference): identical. |
| 3.3 | met | parity-015.mjs on both database pairs: 1,182 searches, 300 references, 0 differences. Extra run: 2,199 more searches (every theme wording, every hymn line, slips): 0 differences. /tmp/engine-014/dist is byte-identical to my own build of 86c59fd; content.db hashes to dc89740b... |
| 3.4 | met | Unit test. 0.14.0 on new.db: "artifact schema v10 is not supported by engine 0.14.0 (supports v1 ... v9)". |
| 3.5 | met | Counting-port test; parity-015 compares every call: 0 statement counts differ, opening 10 and 10. |
| 3.6 | **not met** | F1. The gauntlet half is met: G2 and G8 fail on approvals only, G13 not-applicable with "no registered entry". The suites half is not. |
| 3.7 | release | Answered by Jesse's approval (from the task, not re-checked). |
| 3.8 (amended) | met | Tests, and the trial's 9 word pages. No `corrections`; scores count down to 1; cut to the limit. |
| 3.9 | open by design (after Item 5) | Early sign: G3 over all fixtures with those 28 pages in place (stand-in warrants, themes named wherever a theme holds the exact range) adds no finding. This is not the proof. |

Suites: engine 199, pipeline 468 (4 skipped), eval 807 and the 1 known failure, artifact-client 10, conformance 9, **sweep 168 and 1 failed**, workbench 805 and 2 failed. The two workbench failures were mine (curation's own packages not installed); with them installed both files pass (45, 1 skipped) and the type check exits 0.

Critic focus: exact match only, holds. No path from `forSong` or a longer search, holds. Nothing outranks a chosen passage, holds. 3.3 on real bytes of both schemas, holds. A reference never becomes a page, holds.

## 3. Defects

**F1. The version bump breaks a sweep test, and nothing says so.** Lens: plan adherence, evidence. Severity: major.
- Evidence: `cd sweep && npx vitest run` gives "1 failed | 168 passed": sweep/test/megaSweepWorkflow.test.ts:71, `expect(terminus.ok).toBe(true)`, received false. At 0f4b469 that file passes 5 of 5, and the plan's HANDOFF baseline is sweep 169. Cause: sweep/src/preconditions.ts:37 compares the descriptor's engine version (0.14.0) with ENGINE_VERSION (now 0.15.0).
- Consequence: line 3.6 is not met, and `npm test` and `npm run verify` are red on a second test until the mint. The Item 3 log entry gives no full-suite result, so the maintainer would first meet this in the checks. The code under test is right: it fails closed until the mint.
- Fix: the test must expect what the committed descriptor says (met when the versions agree; the honest "not-applicable" when the descriptor carries a dated `stale` block), so that it does not flip again at the mint. **This needs Jesse's yes:** PLAN "What needs Jesse" item 5 approves three named test changes "and no other change to a test". Commit the output of every suite.

**F2. One failed statement at opening switches every page off, in silence.** Lens: correctness, system strength. Severity: major.
- Evidence: engine/src/corpus/repository.ts:1053-1067. `pages` becomes true only after the `sqlite_master` statement succeeds, so an error in that statement reaches `return 'none'`. Run on the trial database with that one statement failing once ("database is locked"), then a search of page A: the engine opens and returns 25 rows, 0 of them chosen. Healthy: 10 rows, 10 chosen. When the next statement fails instead, `createEngine` refuses, as intended.
- Consequence: for the life of that engine every crisis search gets today's word matches, with the schema-10 fingerprint on them and no sign of a fault. It is the outcome the comment at 1047-1051 and CHANGELOG lines 51-54 say cannot happen. The test covers only the second statement.
- Likelihood is low; the harm is the one this release exists to prevent.
- Fix: createEngine already knows `meta.schemaVersion`. On schema 10 or later, rethrow any error from either statement; and refuse a schema-10 file whose alias table is missing or lacks the page columns. Keep "none" for older schemas. Test both statements.

**F3. One page path and one truth rule have no test.** Lens: evidence. Severity: major.
I changed the code, rebuilt, and ran the tests; these changes pass all of them:
- (a) createEngine.ts:866-867, `discoverOrPage(trimmed)` back to `discover(trimmed, true)`: 24 of 24 pass. This is the only path for a key that ends in a number, a shape the importer accepts since Item 2's E1. With the change, a page keyed `no hope at 45` returns 25 ordinary results instead of its 1 passage. The code is right today; nothing keeps it so.
- (b) createEngine.ts, `pageResults`: drop the condition `anchor.conceptId === alias.page!.themeConcept`. All pass, yet on the trial 26 of 28 pages then show a theme nobody named for that passage (page D, Proverbs 27:12, gains "Theme: Justice for the oppressed"). 6.2c rule 3 forbids exactly this.
- (c) The default cut at 25 rows, which AMENDMENT-A "The limit" states: replacing it with 1000 passes. Only `limit: 2` is tested.
- Consequence: a later edit could send a crisis search to word matches, or print a false reason, with every check green.
- Fix: a key ending in a number; two passages of one page that different themes hold, one of them not named; a page of more than 25 rows at the default limit.

**F4. Two documents say something untrue about a merged row's score.** Lens: correctness (documents). Severity: minor.
- Evidence: CHANGELOG.md:40-41 ("a merged row's score is not the maximum of its members'") and docs/implementation-plan.md:353-355. Every member verse carries the row's own score (createEngine.ts, `score: rows.length - index`), so the merged score is their maximum: Psalms 139:13-14 on `worthless` is 24 with members 24 and 24.
- Fix: say that each verse of a merged row carries the row's order number.

## 4. Final challenge

F2 is the strongest remaining shortfall. After it, F1.

## 5. Unverified and open

- 3.9, and G3 and G13 on real page rows: after Item 5.
- G2 and G8 approvals: the maintainer's.
- The two DOCTRINAL-BASIS sentences of AMENDMENT-A: his yes. Until then 6.2c describes the older word page.
- Real devices and Maskil's own database port were not run.

## 6. Suggestions (not blocking)

- S1. Torrey's label says the passage is "named in" Torrey even where the page shows more verses than Torrey cites (Luke 6:27-28 for Luke 6:27). The anchor label says "includes". The plan fixed this wording, so it is Jesse's to change.
- S2. An app cannot tell that a page was cut at its limit. The first row's score is the full row count; the consumer guide could say so.
- S3. `matchAliases` rows are trusted to be all page rows once one is (`alias.page!`). A key holding a hymn row and page rows would throw. The importer prevents it; a database check would settle it.
- S4. Two survivors that no current data can show: the exact-range condition on the theme's reason, and custom budgets on a page.

## 7. Scores

Plan adherence 7, intent fidelity 10, correctness and no regression 7, security 10, evidence 7, system strength 7. Visual: n/a.

---

# Round 2 (commit 850b361; fixes in 08e82c5)

## 1. Verdict: NOT PASS, on F1 alone, and F1 is a decision waiting on Jesse

F2, F3 and F4 are fixed. Nothing new above a minor. No building work is left in Item 3 except the one test, which the builder may not touch without his yes.

## 2. Earlier defects

- **F1, major, open.** Re-run: sweep 168 passed, 1 failed, the same assertion. Line 3.6 is a PASS line and is not met, so the gate cannot give a PASS. It is no longer an evidence fault: the log states the failure openly. The builder is right not to edit the test, and right that the coordinator's suggestion does not override the plan. The fault is the plan's list of tests that change, which missed this one. It is the maintainer's decision, not more work. If he says yes: change only that expectation, so that it follows the descriptor and its `stale` block; run sweep; the item then passes on a check of that one change. If he prefers it red until the mint, he must accept line 3.6 as open until then, in words.
- **F2, fixed.** Repeated: one failed statement at opening, either of the two, now makes createEngine refuse; healthy database, 10 of 10 chosen rows. A schema-10 table without the page columns is refused. Removing the rethrow, removing the column check, and moving the version threshold each fail a test.
  - **Contested part: withdrawn.** My defect was a passing error that hides pages the file holds. A file with no alias table holds none, always gives the same answer, and cannot arise from a failed read. That is a wrong build, and belongs to the check before publishing. The existing test forbids refusing it, and weakening that test is not open to the builder. I confirmed that G13 fails such a file once the register has an entry. Today the register is empty and G13 says not-applicable, so Item 4 must do what the log says; see F5.
- **F3, fixed.** The same changes made again: number-ended key, theme of any concept, range not exact, no default limit, app budgets ignored. Each now fails a test.
- **F4, fixed** in both documents.
- S2 taken, and true (a 30-row page shows 25, first score 30). S3 taken. S4 taken. S1 stays with Jesse.

## 3. New

**F5, minor (documents).** engine/src/corpus/repository.ts, comment on curatedAliasShape: "the release check refuses to publish one". No such check exists yet: Item 4 is not built, and G13 is not-applicable while the register is empty. Consequence: a maintainer would think the gap is closed. Fix: say that gate G13 fails such a file and that Item 4 makes G13 block a release (its line 4.1 already plans this).

## 4. "Done when"

3.1, 3.2, 3.3, 3.4, 3.5, 3.8 met, re-run: trial of 175 keys and 1,709 rows, 0 faults; 1,258 near misses and the other calls identical; parity on both pairs, 0 differences in answers or statements, opening 10 and 10. 3.4's refusal by 0.14.0 relied on round 1 (neither side changed). **3.6 not met (F1);** its gauntlet half relied on round 1, since no ranking or data changed. 3.7 release. 3.9 after Item 5.

Run this round: type check exit 0; engine 199; the five eval files the change touches, 74 passed; sweep as above. Not re-run: the whole eval, pipeline and workbench suites (Item 2's files, or untouched); the builder reports them.

## 5. Final challenge

F1. Nothing else rises above a minor.

## 6. Suggestions

- S5. The guard for a hymn row beside page rows (S3) has no test: undoing it passes all 60. The importer already prevents the case, so it does not block.

## 7. Scores

Plan adherence 7, intent 10, correctness 10, security 10, evidence 10, system strength 9. Visual n/a.
