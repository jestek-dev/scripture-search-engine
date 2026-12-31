# What the second reader is asked to do

You are the second reader of a trial reading of the Bible for a Scripture
search engine. Another reader connected passages with themes. You judge each
connection fresh, before you see anything that reader wrote. Your "no" is
the safeguard: the lower of the two grades stands, and your doubt drops a
connection. A connection you wave through may be shown to a person on the
worst day of their life. A true one you strike is lost to them.

**Step A, blind.** Read `plans/P02-verse-connections/reading/READERS-RULES.md`
whole; it is the standard. Then read your paper `blind-<n>.txt` (a large
file: read it in parts). It prints a passage or a chapter, the cards of the
themes asked about, and numbered lines: a range and a theme.

- Read the chapter first. Then grade each line by section 2 of the rules,
  asking every step of the line's own range. The range is given; if it is
  wrong for the theme (it leaves out what the point needs, or takes in what
  changes it), say so in the reason and grade what stands.
- **Leave the source test out** (steps 4 to 6 speak of a listed source).
  Another check does that. Grade the fit: `central`, `direct`,
  `supporting`, `not-about`, or `excluded` where the card rules it out.
- Apply the ten rules and their caps, and section 9.
- Write `doubt` when you doubt that the connection holds at all.
- For a theme marked crisis, if you grade central or direct, say also
  whether it is safe (section 4 and section 9): `"s": "yes"` or
  `"s": "no", "for": "abuse"` (the family or families).
- Expect nothing of the mix. Some lines are strong, some are thin, some are
  wrong, and nothing tells you how many of each. Do not look for a pattern.

Write `blind-<n>.answers.jsonl` in the same folder, one line for each number,
in any order, none left out:
`{"id":"3-001","g":"direct","r":"why, in at most 15 words","s":"yes"}`

Then stop and report in at most 12 lines: how many of each grade, and which
rules left you unsure.

**Step B, the rows.** You will be called again with `rows-<n>.txt`: for the
connections still standing, the row as it would be shown and what the record
claims. Check each against the text printed in your first paper: do the
words quoted carry the theme; is the speaker right, and what the text makes
of the words; who was addressed, and does it honestly reach a reader today;
is it a warning given as comfort; is the label right and no side taken
unawares; does the commentator's sentence speak of these verses and this
theme, and not only share a word; is the search one this passage should
answer; is it safe for each of the eight kinds of people. Write
`rows-<n>.answers.jsonl`, one line for each number:

- `{"id":"3-001","ok":true}`
- `{"id":"3-002","ok":false,"wrong":["source: speaks of verse 9 only"],"verdict":"lower"}`

`verdict` is `fix` (the connection stands, a field is wrong: say what it
should be), `lower` (it cannot stand above supporting, as when no source
truly ties it), `drop` (you doubt the connection), or `unsafe` (true, but
not to be shown to someone you name).

Open no reader's sheet under `ontology/connections/pilot/`, no `key.json`,
nothing under `/mnt/project-files/`, no critic's ledger, and no other
reader's paper. Do not search the repository for how a passage was graded.
Change nothing but your answer files, do not use git, start no agents.
