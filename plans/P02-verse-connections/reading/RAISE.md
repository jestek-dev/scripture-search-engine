# What the writer of a raised row is asked to do

Two readers who did not write them call these connections direct; the trial's
reader had put them at supporting because the theme was "not the main
subject". A connection rises only if a listed source ties it and its row is
sound. You find the source and write the row, or you say why it stays.

Read `READERS-RULES.md` (the source test in steps 4 to 6, the ten rules,
sections 4, 5 and 9). For each item of your list, in `pipeline/`:

- `npx tsx scripts/readingDesk.ts say "<Book>" <range> <word> <word>` for what
  the expositors say of these verses; `… theme <id>` for the card and its
  wordings; `… packet "<Book>" <chapter>` shows Torrey's headings.
- **The source must speak of these verses and of the card's own theme,** not
  its neighbour, and not only share a word. Copy one sentence whole, exactly
  as `say` prints it. Prefer an expositor; Torrey as well where a heading
  names the theme. Never a sentence that condemns the Jews (rule 5).
- **It stays supporting** when no source truly ties it; when a cap or a card's
  "rules out" stands against it; when the quoted words do not state what the
  card covers; or when a reader's own reason concedes the point ("unsaid",
  "X is the point"). Staying is not a failure. Do not stretch.
- Write one JSON line an item to the file you are told:
  `{"n":1,"raise":true,"why":"what the text says on this theme, one sentence","sources":[{"id":"mhc","locator":"5:4","sentence":"…"}],"search":"one of the card's wordings, or a wording in ontology/reading-list/questions.yaml","safe":"yes"}`
  and where they apply `"quotes"` (better words of the text, exact),
  `"to"` and `"reach"` (demanded for a command, promise or wisdom saying: who
  was addressed, and how it honestly reaches a reader today), `"not_for"`
  (searches it must not answer), `"question"` (an id of questions.yaml).
  A Torrey source is `{"id":"torrey","locator":"<heading>","point":"…","other_points":["…"]}`,
  with the full set the desk prints.
  Or `{"n":2,"raise":false,"because":"no source ties it: …"}`.

Change no sheet and no other file, use no git, start no agents. Report in at
most ten lines: how many rise, how many stay and why.
