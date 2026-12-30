# Follow lists for the nine bare-word lead pages (2026-12-29)

Status: APPROVED by Jesse in every part but one. The rule (2026-12-29, 19:16 ET), the five verses kept off (19:54 ET,
card), the order below the lead and `addiction` as a tenth word page (23:28 ET, "Yes"), and all the leads (first batch
15:04 ET, second batch 22:33 ET). Open: whether `raped`, `miscarriage` and `stillbirth` stay chosen-passages-only (card).
Nothing built.

Why this folder exists. Jesse's rule for a bare word a person may type in pain is: encouraging passages first, then
scriptures that hold the word. The first drafts listed only what to take off (`leadPages` in `../crisis-rows/pages.json`
and `../crisis-rows-2/pages.json`). The build plan's review (P01, rev 5) found word matches that should not follow still
standing, and proposed showing only listed verses. An allow-list was drawn up here and second-read
(`follow-lists-v1-allowlist.json`, commit 5bfea6e). Jesse then read it and decided against removing word associations:
"I don't want to remove word associations. They are just low priority. If someone searches just the word, these are
included." His rule, across the board: a sentence or question ("I feel worthless") shows the chosen passages only, with
potentially harmful verses left off; a single word shows the chosen passages first and then every verse that holds the
word, at lower priority. `word-pages.json` is the nine pages on that rule. It replaces the `leave` and `stay` lists and
the allow-list; the leads are unchanged.

| Claim | File | Command (from this folder) |
|---|---|---|
| What follows each word today, first 25 on both databases, with text | `follow-candidates.txt`, `.json` | `python3 -I follow-candidates.py <repo> > follow-candidates.txt` |
| The nine pages: lead, then `themeFollow`, `first`, `lowerPlain`, `lowerHard`, `last`; `off` (held for Jesse, or the phrase rule); the reading note on every verse | `word-pages.json` | `python3 -I build-word-pages.py <repo>` (from `follow-lists-v1-allowlist.json` and the overrides in the script) |
| Every verse of the World English Bible that holds each word (181) lies inside a shown passage or is in `off`; every following passage holds the word; nothing is shown twice | `check-word-pages.txt` (Problems: 0) | `python3 -I check-word-pages.py <repo> > check-word-pages.txt` |
| The nine pages whole, with full text | `pages-rendered.md` | `python3 -I render-word-pages.py <repo> > pages-rendered.md` |
| The second read | `second-reader-ledger.md` | |

Kept off by Jesse's answer on the card of 2026-12-29, 19:54 ET ("Keep these five off"): Job 3:11, Job 10:18, Job 11:20 on `giving up`; Jeremiah 30:12 and
Proverbs 23:35 on `being hurt`. `not good enough` is a phrase that no verse holds and shows the chosen passages only.
Three passages are shown though the guard table bars them for the family's sentence searches (1 Corinthians 3:20,
Proverbs 6:12, Zechariah 11:17 on `worthless`): that is his rule.

Not checked: the reader has not re-read the pages after the round-3 moves; the pages are not built, so nothing here was run through the engine; the "holds the word" patterns are
regular expressions; they find the same verses in the test and the shipped database (compared 2026-12-29); the
five batch-1 leads and four batch-2 leads were taken as they stand and not re-read here.
