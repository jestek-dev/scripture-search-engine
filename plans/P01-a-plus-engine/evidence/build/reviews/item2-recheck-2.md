# Item 2, recheck round 2, at 8135340. Verdict: NOT PASS

One major: a test committed with this change fails. The code it tests is right, and the new data is clean.

## Earlier defects

| ID | Status | Check |
|---|---|---|
| E20 | fixed | With the scan cut back to the word's own forms, a test now fails. |
| E21 | fixed | On the real pages: "crisis-w-suicide: 0 verses hold the word (suicide), 9 more hold a similar word". The `notForms` counts and the similar words are each held by a test. |
| E22 | code fixed, proof is not (E24) | Trials on the real text: `asSentence` for `hurt` counts 26 verses, `notAQuotation` for a search that 27 verses print counts 27. No page of the repository prints such a line. |
| E23 | fixed | Reading or writing NULL for `similar_words`, or leaving it out of the fingerprint, each fails a test. |
| S11 | not done, as stated | |
| S12 | done | |

## New defects

**E24, major, evidence. The test for E22 fails as committed** (`pipeline/test/answerPages.test.ts:162`, "says how many verses one reason speaks for").
The page tests give 1 failed, 167 passed. Two faults in the test, none in the code:
1. The page for `hopeless` lacks `oneWord: true` and `replacesTheme: { hopeless: ['hope-in-despair'] }`, so the build refuses it.
2. It expects 4 verses. The code counts 3, rightly: the build does not take `hopelessness` for a plain form of `hopeless`.

With both put right in my copy, all 168 pass. As committed, CI is red and E22 is called tested when its test has never passed.

**E25, minor, evidence. Three parts of the new report have no test, even with E24 mended.** All survive with the tests green: counting a verse in `leftOff` as excused (`aliasImporter.ts`, `excuse`); counting only the exact spelling for `asSentence` and not its other forms; and never printing the report (`loadAnswerPages.ts`, the loop over `pageReport`). Only what the build prints is affected, never what a page shows.

## The two whole-data checks, on rows.db (sha256 5deb96bd…)

- **Verses lost:** none. Every verse printing a form, a synonym or an exact search is shown or named, on all 96 pages. Database rows match the file: 4,413.
- **False reasons:** none in 4,413 results. Shared word 254, Similar word 634, Theme 1,870, Chosen for this search 3,558. None without a reason, none out of order.
- `rows.db` and `work/pipeline/output/content.db` have the same bytes.

## Runs

Lint, script, whole-search and register tests: 166 passed. Type check clean in pipeline, eval and engine. `plan-lints` against 86c59fd passes. The frozen files match ea4f632 and the three written files are up to date.

## Scores

Plan 10, intent 10, correctness 10, security 10, evidence 7, strength 9.
