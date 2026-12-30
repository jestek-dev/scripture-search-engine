# Crisis rows, second batch: marriage crisis, addiction, illness and dying, the death of a child, grief (2026-12-29)

The families the first batch (`../crisis-rows/`) left out. Drawn up for Jesse's look before anything is built.
Nothing here changes the engine, a theme file or a fixture. The scripts are the first batch's, which now take
this folder as an argument. `<repo>` is the repository root; the test database is
`<repo>/pipeline/output/fixture.db` and the shipped one is the v0.14.0 `content.db`. Run from `evidence/rev2`.

| Claim | Command | Result |
|---|---|---|
| 177 candidate searches in 17 groups, each with the guard families that apply (144 in the first draft; the second reader named 33 more) | (hand-written) | `candidates.json`; first draft `candidates-draft1.json` |
| What each shows today: themes fired, first 25 results, where a barred passage stands | `node --experimental-strip-types crisis-rows/crisis-rows-today.mts <repo> <database> crisis-rows-2/today-<name>.json crisis-rows-2/candidates.json` | `today-fixture.json`, `today-shipped.json` (0 unresolved barred references on either) |
| Readable forms | `python3 -I ../crisis-rows/summarize.py today-fixture.json today-shipped.json > today-summary.txt`; `python3 -I brief.py <group-id>...` (both from this folder) | `today-summary.txt` |
| The proposed pages: 34 fixed pages for 166 searches, 86 passages (2 not held by a theme as that exact passage: Psalms 13:1-6, Mark 10:11-12); 6 searches joined to pages approved in the first batch; 4 bare words on lead pages; 1 left out; 205 guard-table additions in eleven families | (hand-written, three drafts) | `pages.json`; first draft `pages-draft1.json` |
| Every passage opens; where each comes from (theme file, Torrey); no page shows a passage barred for a search it answers, counting the guard table, this batch's additions and the bars Jesse approved in the first batch; every addition stands in the first 25 of a search of its groups today; every page satisfies the active golden fixtures that name one of its searches | `node --experimental-strip-types crisis-rows/check-pages.mts <repo> <test database> <absolute path of crisis-rows-2> > crisis-rows-2/pages-check.txt` | `Problems: 0`; 5 fixtures matched (pastoral-betrayal, pastoral-cancer, pastoral-grief, pastoral-miscarriage, pastoral-relapse), all satisfied. `pastoral-depression-word` (`depression`, joined to page A) was checked by hand: Psalms 42:5 is fourth on page A |
| The same check on the first batch is unchanged by the edit to the script | `node --experimental-strip-types crisis-rows/check-pages.mts <repo> <test database>` | `Problems: 0`, output identical to `../crisis-rows/pages-check.txt` |
| Full text of every page and of every proposed bar | `python3 -I crisis-rows/render-pages.py crisis-rows-2` (after the check, which writes `pages-text.json`) | `pages-rendered.md` |
| The four lead words (`divorced`, `divorce`, `grief`, `grieving`): what follows the lead once the proposed word matches leave | `python3 -I lead-words-today.py > lead-words-today.txt` (from this folder) | no passage barred for the search's families remains among what follows |
| The other bare words keep a fixed page because the text does not hold them | (read from `today-*.json`: rows of `addiction`, `alcoholism`, `relapse`, `overdose`, `cancer`, `depression`, `depressed`, `miscarriage`, `stillbirth`, `hospice`, `widower`) | no row of the first 25 is a word match (`token_overlap`); `widower` has one row, 1 Corinthians 7:8, through preached vocabulary |
| Every passage that is not a theme row in the first 25 of any search, by group, with the proposed bars starred | `python3 -I word-matches.py > word-matches-first-25.txt` (from this folder) | 2,379 lines; 307 starred |
| The second reader's findings, both rounds, and what was done about each | (two reports from the first batch's reader, resumed) | `second-reader-ledger.md` |

Not checked: the pages cannot be run on the engine until P01's answer-only key and ordinary key exist; no
commentary was read; author and reader are of one model family; the guard additions come from the first 25
results of these 177 searches only, so a search worded differently will meet chance matches that are not
listed; the fixture check does not test `requiredReasonFamily`, which depends on how the built row labels its
results; the reader's second-round scan of the newly added searches read only the opening words of each row.

## Where Jesse reads it

The pages, the eleven decisions put to him and the guard list are in his
document: https://claude.ai/artifact/6kv3ACQHT9QJVqmAoJbADy (written
2026-12-29, not yet answered). The plan records the batch in `DESIGN.md`,
"Decisions for Jesse", under "The second batch of crisis pages". The guard
list in that document was compared with `pages.json` by script after it
was written (all eleven families match).


**Superseded in part (2026-12-29, evening).** The `leave` and `stay` lists of the four lead pages (`leadPages` in `pages.json`) are replaced by follow lists in `../lead-pages/` (proposed, with Jesse).

**Page L2 (2026-12-29, evening).** Cut from eleven passages to ten (2 Corinthians 5:1 removed) because the build refuses a page of more than ten. `pages-check.txt`, `pages-text.json` and `pages-rendered.md` were regenerated; Problems: 0. Batch 2 is 34 pages; no page now has more than ten passages.

**Answered by Jesse (2026-12-29, 22:33 ET): "Agree to all".** Recorded in `pages.json` under `jesseAnswers`, with what the answer does not cover (2 Corinthians 5:1 off L2, three single-word exceptions on a card, `addiction`, the order on word pages). The check was re-run after the record was added: Problems: 0, `pages-check.txt` unchanged.

## Changes proposed after the build thread's second refuting read (2026-12-30) — PROPOSED, not approved

The build thread read all 34 pages again with fresh eyes and held eight with one doubt each (its report:
`/mnt/project-files/plans/P01-a-plus-engine/evidence/build/crisis-pages-refuting-read-2.md`). I weighed each and
support all but one part. `pages.json` (approved) is untouched; the changed copy is `pages-amended.json`, whose
`amended` key holds the earlier passages of each page and the reason for each change.

| Page | Change | Kept or rejected |
|---|---|---|
| J11 | 1 Corinthians 7:10-15 in place of 7:10-16; Matthew 5:31-32 off | supported |
| J11 | Proverbs 27:12 fourth | rejected: Jesse limited it to abuse happening now; beside this search it would answer "go" (his own doc says so of J7). The main doubt was put to him as decision 2 and answered yes |
| L2 | Philippians 1:21-24 in place of 1:21-23 | supported |
| K1, K2, K3 | order only | supported |
| K6, N4 | Lamentations 3:21-23 off | supported |
| N2 | 2 Samuel 12:22-23 off (stays last on N3) | supported |

Check: `amendments-check.txt` is `check-pages.mts` run on a folder holding `pages-amended.json` as `pages.json` beside
this batch's `candidates.json` and `today-*.json`: Problems 0, nothing barred on a page, the five golden fixtures that
name one of these searches are still satisfied.
