# Item 2, recheck round 3, at 7151a93. Verdict: PASS

No blockers, no majors, one minor. The page compiler is unchanged since 8135340; the tests, the lint and the data changed.

| ID | Status | Check |
|---|---|---|
| E24 | fixed | The page tests pass, 169 of 169, on a clean checkout. |
| E25 | fixed | Each of the three weakenings now fails a test. |
| S11 | done | With the theme comparison switched off, a lint test fails. |
| S13 | done | The log entry is in HANDOFF.md, and says that the E22 test was reported as passing before its result was seen. |
| E20 to E23 | still fixed | The weakenings behind E20, E22 and E23 were run again and each fails a test. E21's code and tests are unchanged. |

## New defect

**E26, minor, correctness. Three listed synonyms say the opposite of the search, and the result calls them similar** (`eval/scripts/word-page-forms.mjs`, printed by `pageWordEvidence`).
- `alcoholism`, 1 Timothy 3:2-3: "Similar words: not a drinker" (new in this round).
- `hopeless`, Proverbs 23:17-18 and 24:13-14: "Similar words: hope will not be cut off". I should have raised this in round 2.
- `being hurt`, 1 Samuel 24:19 row and Daniel 3:25 row: "Similar word: unharmed", there since the first recheck.
The words are printed there, so the check for printed words is right, and the theological critic passed the verses. Only the label is untrue. The verses need not go. Possible fixes: list the positive word where the text allows it (`a drinker`, with 1 Timothy 5:23 left off by name), or give such forms a label of their own.

## The two whole-data checks, on rows.db (sha256 4702564f…)

- **Verses lost:** none on 96 pages; 4,416 rows match the file.
- **False reasons:** every result has a reason, every named word is printed and listed, every theme holds its passage. Shared word 254, Similar word 637, Theme 1,870, Chosen for this search 3,558. E26 is about meaning, which these checks do not test.
- `rows.db` and `work/pipeline/output/content.db` have the same bytes.

## Runs

Lint and script tests: 104 passed. Pipeline type check clean. `plan-lints` against 86c59fd passes. Frozen files match 87313fa; the three written files are up to date. Not run: the full suites, a source build. The fetch scripts changed in this range belong to Item 6 and were not reviewed.

## Scores

Plan 10, intent 10, correctness 9, security 10, evidence 10, strength 10.
