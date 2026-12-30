# Crisis rows: candidates, today's results, proposed pages (2026-12-29)

Drawn up after Jesse's answers of 2026-12-29, for his look before anything is built. Nothing here changes the
engine, a theme file or a fixture. `<repo>` is the repository root; the test database is
`<repo>/pipeline/output/fixture.db` and the shipped one is the v0.14.0 `content.db`.

| Claim | Command | Result |
|---|---|---|
| 176 candidate crisis searches in 12 groups, each with the guard families that apply | (hand-written list; sources named in the file) | `candidates.json` |
| What each candidate shows today: themes fired, first 25 results, where a barred passage stands | `node --experimental-strip-types crisis-rows-today.mts <repo> <database> <out.json>` | `today-fixture.json`, `today-shipped.json` (0 unresolved barred references on either) |
| Readable forms of those results | `python3 -I summarize.py`; `python3 -I compact.py <group-id>...` | `today-summary.txt` |
| The proposed pages: 19 pages, 166 searches, 86 passages (10 not held by a theme as that exact passage), 5 searches left without a page (10 before his answer to question 7), 65 guard-table additions | (hand-written, three drafts) | `pages.json`; first draft `pages-draft1.json` |
| Every passage opens; where each comes from (theme file, Torrey); no page shows a passage barred for a search it answers; Decision 2A's and 2C's conditions; every guard addition stands in the first 25 of a search of its family today; every page satisfies the existing golden fixtures that name one of its searches | `node --experimental-strip-types check-pages.mts <repo> <test database> > pages-check.txt` | `pages-check.txt`: Problems: 0; 7 fixtures matched. First draft: `pages-check-draft1.txt` |
| Full text of every page | `python3 -I render-pages.py` (after the check, which writes `pages-text.json`) | `pages-rendered.md` |
| Text of any passage as the engine opens it | `node --experimental-strip-types passage-text.mts <repo> <database> <refs.json> <out.json>` | (scratch) |
| Torrey topics that cite a passage | `python3 -I torrey-support.py <repo>/docs/research/torrey-topical/torrey-miller-topics.json "<ref>" ...` | (printed) |
| Jesse's nine answers of 2026-12-29 and the five lead pages that follow from his answer to question 7 | (recorded by hand) | `pages.json`: `jesseAnswers`, `leadPages` |
| Today's word matches for the five bare words on both databases, with their text, what the guard table already bars, and what would follow each lead | `python3 -I bare-words-today.py > bare-words-today.txt` (from this folder) | `bare-words-today.txt`: no pre-existing barred passage remains among the word matches of any of the five |
| The second reader's findings, both rounds, and what was done about each | (two reports from one fresh subagent) | `second-reader-ledger.md` |

Not checked: the pages cannot be run on the engine until the answer-only key of P01 is built; no commentary
was read; both readers are of one model family; the check for fixtures compares a fixture's query and
additional queries with page searches after lower-casing and stripping punctuation, and does not test
`requiredReasonFamily`, which depends on how the built row labels its results.

The second batch (marriage crisis, addiction, illness and dying, the death of a child, grief) is in `../crisis-rows-2/`.
It uses this folder's scripts: `crisis-rows-today.mts` takes a fourth argument (a candidates file), `summarize.py` two result
files, `check-pages.mts` a third argument (the folder to check; with it the script also applies the bars approved in this
batch), and `render-pages.py` a folder.


**Superseded in part (2026-12-29, evening).** The `leave` and `stay` lists of the five lead pages (`leadPages` in `pages.json`) are replaced by follow lists in `../lead-pages/` (proposed, with Jesse). `pages.json` itself is frozen and unchanged.

**Amendments proposed (2026-12-29, late evening).** The build thread had a fresh reader try to refute the 19 approved pages: nothing serious, twelve minor doubts. `amendments-proposed.json` lists the eight changes this plan supports, the doubts it does not, and the test (`amendments-check.txt`, from a copy of `pages.json` with all eight applied). `pages.json` is frozen and unchanged. With Jesse; not answered.

**Amendments approved (2026-12-29, 23:27 ET).** Jesse chose "Accept all eight" on the decision card. `pages-amended.json` is the frozen `pages.json` with the eight changes applied (eleven pages changed, eight unchanged; two record-only fixes). `amendments-check.txt` is the check on it: nothing barred, all seven matched fixtures satisfied, Problems: 1 (Psalm 22:24 has no topical source; its cross-reference source is recorded on page E2 and was told to him). `pages.json` itself is unchanged.
