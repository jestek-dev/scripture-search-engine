# Item 2, recheck round 4, at 8894ed9. Verdict: PASS

No blockers, no majors, no new defect. One minor stays open in part (E26). `pipeline/src` is unchanged since 7151a93.

## E26

- `not a drinker`: fixed. The listed word is `drinker`; 1 Timothy 5:23 is left off by name. The result reads "Similar word: drinker".
- `unharmed`: withdrawn. It is the word harm with a prefix, and it stands among harm's other forms. Calling it similar to being hurt is fair.
- `hope will not be cut off` on `hopeless` (Proverbs 23:17-18, 24:13-14): held as a minor, no change needed for this item. The label says these words are similar to "hopeless", and they say the reverse. That the reader sees the whole clause makes it harmless, not true. That the verses belong was never in question. A new label does need the maintainer, so it is right not to add one now; name it to him.

## The two whole-data checks, on rows.db (sha256 f5741e28…)

- **Verses lost:** none on 96 pages; 4,426 rows match the file.
- **False reasons:** 0 problems in 4,426 results. Shared word 253, Similar word 648, Theme 1,870, Chosen for this search 3,558.

## The two scripts

`keptOff` is sound: its verses go into `leftOff` with their reason, so the build counts them and refuses the page if one is dropped. Jonah 4:8 is its only verse. The frozen files rebuild from 8c3e214, and the three written files are up to date.
Amendment A's new count is right: 55 left off on the four word pages (33, 19, 2, 1), of which 40 another sense, 8 the critic's, 5 the maintainer's, 2 held.

## Runs

Page tests 169 passed; lint and script tests 104 passed; `plan-lints` against 86c59fd passes. Not run: full suites, a source build.

## Scores

Plan 10, intent 10, correctness 9, security 10, evidence 10, strength 10.
