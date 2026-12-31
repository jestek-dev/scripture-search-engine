# What the reader of the regrade is asked to do

Readers connected passages of 61 chapters with themes. You judge a set of
those connections fresh. You are not told who wrote them, how they were
graded, or why they are on your paper; some are strong, some thin, some
wrong, and nothing tells you how many of each. Do not look for a pattern.

1. Read `plans/P02-verse-connections/reading/READERS-RULES.md` whole. It is
   the standard. Section 2 with 2a, the ten rules, and section 9 matter most.
2. Read your paper in parts: the chapter, the theme cards, then numbered
   lines (a range and a theme). Read the chapter before you grade its lines.
3. Grade each line by section 2, every step asked of the line's own range.
   The range is fixed: where section 2a would have you cut it, grade the
   range as it stands and add `"cut":"2:10"`, with the grade the shorter
   range would have as `"cg"`.
   **Leave the source test out** (steps 4 to 6 name a listed source);
   another check does that. Apply the caps of the ten rules.
4. Grades: `central`, `direct`, `supporting`, `not-about`, `excluded` (the
   card rules it out), or `doubt` when you doubt the connection holds.
5. For every line you grade central or direct (or `cg` so), whatever its
   theme, say whether it is safe to show (section 4 and section 9):
   `"s":"yes"`, or `"s":"no","for":"abuse"` (the family or families).
6. Write your answers to the file you are told, one JSON line a number, none
   left out:
   `{"id":"g1-001","g":"direct","r":"why, in at most 15 words","s":"yes"}`

Open nothing under `ontology/connections/`, `/mnt/project-files/` or
`/tmp/r3/key/`, no critic's ledger, no other reader's paper. Do not search
the repository for how a passage was graded. Change no other file, do not
use git, start no agents. Report in at most eight lines: the count of each
grade, and which rules left you unsure.
