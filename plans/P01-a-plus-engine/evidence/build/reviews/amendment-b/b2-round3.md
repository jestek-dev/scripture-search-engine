# B2 critic, round 3 (commit 12a3fa0, fix 8b154ce; round 2 was 6c83e93; base 86c59fd)

## 1. Verdict: PASS (0 blockers, 0 majors, 1 new minor)

A credited theme, a false approval and a third page no longer get past. One stale reading still does, by naming the record as its own review (B2-C9).

## 2. Status of earlier findings

| ID | Status | What I ran |
|---|---|---|
| B2-C1 to B2-C5 | **Fixed**, still | Their tests pass. The lint code for them is unchanged since round 2, apart from the additions below. |
| B2-C6 | **Fixed** | 10 edits to real pages, each RED against 86c59fd and against 12a3fa0: same-subject mark with an anchor and a record line; the mark alone; the mark set to false; an anchor warrant with no mark; a second warrant beside the approval; a wrong date; another page's approval; an extra key; no warrant; a false approval on `crisis-w-hopeless`. A follower given a mark and an anchor is RED too. |
| B2-C7 | **Fixed as written** | Digest renewed beside the old reading: RED. Review a folder, a path outside, or not text: RED. Remaining edge: B2-C9. |
| B2-C8 | **Fixed / closed** | Third page, unchanged or rewritten: refused. D or the other page missing, D twice, D's title changed, the other page's `joined` or searches changed: refused. `cameOff` absent, null, a list, a number or an empty string: refused. |

**"At most one reworded stay reason": I do not hold it as a defect.** Rewording one other reason, or all of them, is still accepted by the function. No such file can come in: the source bytes are pinned in `SETS`, the frozen file is pinned in the lint tests, and I compared the real one line by line in round 2 (one reason changed). A reason changes no result, and its line cannot come or go. You were right not to touch the existing expectation. No need to take it to Jesse.

**B2-D5: accepted, setup only.** I read the whole test diff. The fixture's approved passages gained their page's warrant, and the readings now name the digest. In the existing assertions only inputs changed; every expected message and value is the same. Nothing was loosened. New cases are additions.

## 3. "Done when" and "Critic focus"
B2.1, B2.2, B2.3 and the critic focus stay met. B2.3 is stronger: the same-subject mark is now held on every approved page. For B2.1 and B2.2 I rely on round 2, plus the tests I ran now; that code and the data did not change (`git diff 6c83e93 12a3fa0` over the register, answers, records and approved files is empty). Revision 2 of the amendment changes no line that names B2. B2.4 belongs to the sweep.

## 4. New finding

### B2-C9, minor. Evidence. The reading record can name itself as the reading
- **Evidence:** `reviewOf` and the check `declarations.reviewText.includes(sha256)` in `.github/scripts/plan-lints.mjs` accept any file that contains the digest. The record contains it. I removed J3's theme from the declarations, ran the importer, renewed the digest and set `review` to `docs/rulings/crisis-page-declarations.reading.json`: lint GREEN against both bases. Any other file that quotes the digest would do the same.
- **Consequence:** the lint can pass with no reading filed. It takes a deliberate or careless edit to `review`, visible in the pull request. The honest slip, forgetting to renew the reading, is caught. Hence minor.
- **To close:** refuse a review that is the record itself; better, also require it to be an `.md` file under `plans/` or `docs/`. One test line.

## 5. Final challenge
None. B2-C9 is the strongest remaining shortfall and does not reach major.

## 6. Commands and output
In my own clone, /tmp/crit-b2r3, at 12a3fa0, with `origin/main` set to 86c59fd.
- `npm ci`, the curation install, `npm run build:engine`; `npm run typecheck`: exit 0.
- `plan-lints.mjs --base origin/main`: pass. `import-crisis-pages.mjs --check`: up to date.
- `freeze-crisis-pages.mjs --source-ref 81a071a --check`: 8 files verified.
- `plan-lints.test.ts` and `fixed-page-scripts.test.ts`: 136 passed.
- Each new lint check switched off in turn: mark 1 failed, warrant 1, digest in the review 2, file not folder 1. The same as you reported.
- 17 mutations of the real files against each of the two bases, with a passing control. GREEN only for B2-C9 and for an unknown `themeRange` field on a chosen passage, which the page importer refuses by its field list (`pipeline/src/importers/aliasImporter.ts:493`, read, not run).
- 17 variants given to `fourSearchesSet`, with an accepted control.

**Not run:** the whole suites, the gauntlet, a database build, GitHub Actions. The other items' changes in this range are outside this review.

## 7. Suggestions
- The theme, mark and warrant checks run only when every passage of the approved page is plain text (`every((chosen) => !isRecord(chosen))`). No page mixes the two today. If a later approved file does, its plain passages would go unchecked; judging passage by passage would avoid that.

## 8. Scores
Plan adherence 10. Intent fidelity 10. Correctness and no regression 10. Security n/a. Evidence 9. System strength 10.
