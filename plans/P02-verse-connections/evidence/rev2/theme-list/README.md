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

Themes and pages: human-anger (AN1, AN2), patience (PA1), purpose-and-calling (PC1, PC2),
honoring-god-with-the-body (BD1, BD2, BD3), family-and-honoring-parents (FP1, FP2, FP3); GO1 "what is the
gospel" belongs to the existing salvation theme and answers only the exact searches listed on it.

Not yet done: the takeover test of each new wording on both databases (Item 4(c)); fixtures; the hand-over
to the build thread; Jesse's approval of the final theme list.
