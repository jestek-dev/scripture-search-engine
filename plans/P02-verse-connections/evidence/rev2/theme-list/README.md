# Theme list work before the freeze (DESIGN.md Item 9): the five new themes and `gospel`

Not built. Nothing here changes the engine. These are the chosen passages, single-word pages, joins and
recorded states for the five themes Jesse agreed to on 2026-12-29 (Decision 16) and for `gospel`, drawn up
under his standing approval of 2026-12-29 23:54 ET and verified by the separate theological critic he
requires (`second-reader-ledger.md`). The Bible reading does not start until he approves the final theme list.

| Claim | Where to check it |
|---|---|
| The source: theme cards, pages, word pages, joins, left-alone list | `data.py` (one Python literal) |
| The built form, in the shape the build thread imports | `python3 -I build-theme-pages.py <repo>` writes `theme-pages.json` |
| Every verse printing a counted word is on its word page once, set aside with a reason, or off with a reason; no passage twice; at most ten chosen passages; a page with guard families shows nothing they bar | the same command ends `Problems: 0` |
| Every page with the text of every chosen passage, and every word page's rows in order | `python3 -I render-theme-pages.py <repo> > pages-rendered.md` (`FULL=1` prints the text of every row) |
| Any passage or word list | `W=200 python3 -I passage.py <repo> "James 1:19-20"`; `W=60 python3 -I dump.py <repo> '<regex>'` |
| What the critic ruled, round by round, and what it did not read | `second-reader-ledger.md` |
| A recorded state for each of the 132 everyday words that fire no theme: every word once, every theme id and page id exists, every passage is in the database | `python3 -I check-word-states.py <repo>` reads `word-states.txt` |
| 238 proposed names people know passages by (15 more held): every passage exists, no name twice | `python3 -I check-names.py <repo>` reads `names.txt`, writes `names-proposed.yaml` |

Themes and pages: human-anger (AN1, AN2), patience (PA1), purpose-and-calling (PC1, PC2),
honoring-god-with-the-body (BD1, BD2, BD3), family-and-honoring-parents (FP1, FP2, FP3); GO1 "what is the
gospel" belongs to the existing salvation theme and answers only the exact searches listed on it.

Added after round 2: the single-word pages `parents` (PR1) and `wrath` (WR1); a sixth theme CANDIDATE `youth` (YT1), not
agreed by Jesse; the word states; the names. Critic rounds 3 and 3b.

**Approved by Jesse on 2026-12-30, 23:46 ET** (card: "Approve, and add the Youth theme"). The list is frozen for the
reading: 289 existing themes and six new ones, `youth` now agreed. Recorded in `data.py`, `word-states.txt` and DESIGN.md
Item 9. `theme-pages.json` after this record: sha256 `e7028b79...`.

**Added 2026-12-31:** the single-word page for `youth` (223 rows; critic round 12). 23 word pages now. It belongs to the later
set, not to the release that froze 8c3e214.

Not yet done: the takeover test of each new wording on both databases (Item 4(c)); fixtures; the hand-over
to the build thread; Jesse's approval of the final theme list.

**Added 2026-12-31, round 13:** eight fixed pages for sentences (BU1, BU2, CH1, EN1, CU1, PE1, PE2, PE3), drawn under
Jesse's standing approval and verified by the critic. 23 pages now. They belong to the later set, not Release A. Two new
bars live in `../later-set/changes.json` (`guardAdditions`) and the build reads them; the build also refuses a search
answered twice. Rebuild: `python3 -I build-theme-pages.py <repo>` (Problems: 0), then
`python3 -I render-theme-pages.py <repo> > pages-rendered.md`.

**Added 2026-12-31, round 14:** single-word pages `sickness`/`sick`/`illness` (104 rows), `curse`/`curses`/`cursed` (149),
`cursing` (152) and `enemies`/`enemy` (400), with their leads SK1, CS1, CS2, EN2. 27 pages and 32 word-page entries now.
Later set, not Release A. `theme-pages.json` sha256 `a65bd66c...`.
