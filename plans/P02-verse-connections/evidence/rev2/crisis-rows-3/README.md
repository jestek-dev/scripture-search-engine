# Third, small batch of fixed pages (2026-12-30)

Status: PROPOSED. Jesse has not seen or approved these. Nothing is built.

Why it exists: the build thread (P01) handed over four kinds of search that are crisis worded or touch the approved
pages: `an eye for an eye`, `throw yourself down`, `curse god and die`, and wordings of self-hatred that page G1 does
not hold.

| Claim | File | Command (run from `evidence/rev2`) |
|---|---|---|
| The 22 searches and their guard families | `candidates.json` | written by hand |
| What each search shows today, first 25, both databases | `today-fixture.json`, `today-shipped.json` | `node --experimental-strip-types crisis-rows/crisis-rows-today.mts <repo> <database> <absolute out.json> <absolute crisis-rows-3/candidates.json>` |
| The pages, the join, the bars | `pages.json` | written by hand |
| No page shows a barred passage; no existing fixture names one of these searches; where each bar stands today | `pages-check.txt` | `node --experimental-strip-types crisis-rows/check-pages.mts <repo> <test db> <absolute crisis-rows-3>` |
| Full text of each page | `pages-rendered.md` | `python3 -I crisis-rows/render-pages.py crisis-rows-3` |

What the check shows: nothing barred is on a page; no golden fixture names any of the 22 searches; every listed bar
stands in the first 25 of a search of its group today. It counts 3 problems, all of one known kind: Luke 4:9-12,
Deuteronomy 6:16 and Leviticus 24:19-20 are new and Torrey does not cite them. Each has another source, recorded in
`pages.json` under `newSource` (the cross-reference table of the shipped database; Leviticus also prints the phrase).

Not checked by a script: Psalm 91:11-12 is barred for `throw yourself down` though it does not stand on today's pages
(`barsNotOnTodaysPages`); the checker only accepts bars that do, so it is listed apart.

Second reader (fresh context, Opus, changed no file), round 4: no blocker. Asked for and taken: Psalm 34:18 closes T1;
T2 reordered so comfort follows Job's reply; Psalm 91:11-12 barred; thirteen more bars. Minor, taken: Leviticus 19:18
on T3. Left for Jesse to know: Exodus 21:22-25 on T3 is a disputed text in the abortion debate and may hurt after a
miscarriage, and it stays because it prints the phrase; `i hate my body` and `i am disgusting` may come from illness or
abuse, and page G1's passages are sound for them but may land hard. The reader has not re-read after these changes.

`i hate my life` and `i am a burden` are already on approved page A and stay there.
