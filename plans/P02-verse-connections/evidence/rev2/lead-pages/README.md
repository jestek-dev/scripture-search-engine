# Follow lists for the nine bare-word lead pages (2026-12-29)

Status: PROPOSED. Second-read (two rounds, PASS). Not yet seen by Jesse. Nothing built.

Why this folder exists. Jesse's rule for a bare word a person may type in pain is: encouraging passages first, then
scriptures that hold the word. The first drafts listed only what to take off ("leave" lists in `../crisis-rows/pages.json`
and `../crisis-rows-2/pages.json`, key `leadPages`). The build plan's review (P01, rev 5) found word matches that should
not follow still standing after those removals, and now shows after a lead only verses on a list (a follow list per
word). This folder holds those lists. They replace the `leave` and `stay` lists; the leads are unchanged.

| Claim | File | Command (from this folder) |
|---|---|---|
| What follows each word today, first 25 on both databases, with text | `follow-candidates.txt`, `.json` | `python3 -I follow-candidates.py <repo> > follow-candidates.txt` |
| The lists: what may follow, in order, and every verse left off with a reason | `follow-lists.json` | hand-written data |
| Every verse of the World English Bible that holds each word is in the lead, on the follow list or left off; nothing that may follow is barred for the search; every row of today's first 25 is accounted for | `check-follow.txt` (Problems: 0) | `python3 -I check-follow.py <repo> > check-follow.txt` |
| The nine pages whole, with full text | `pages-rendered.md` | `python3 -I render-pages.py <repo> > pages-rendered.md` |
| The second read | `second-reader-ledger.md` | |

What the lists come to: `hopeless` and `not good enough`: nothing follows. `giving up`: Luke 18:1. `worthless`: Acts 4:11,
Psalm 119:37. `being hurt`: Jeremiah 8:21, Isaiah 11:9, Psalm 40:13-14. `divorced`: Leviticus 22:13, Matthew 19:3-9,
Malachi 2:13-16. `divorce`: Luke 16:18. `grief`: Romans 12:15, Isaiah 25:8, 1 Corinthians 15:54-57, Psalm 10:14, Psalm 31:9,
Job 2:13, Psalm 88:9, Psalm 6:6-9. `grieving`: Romans 12:15, Isaiah 25:8, 1 Corinthians 15:54-57, 2 Samuel 19:2,
Zechariah 12:10.

Not checked: the pages are not built, so nothing here was run through the engine; the "holds the word" patterns are
regular expressions; they find the same verses in the test and the shipped database (compared 2026-12-29); the
five batch-1 leads and four batch-2 leads were taken as they stand and not re-read here.
