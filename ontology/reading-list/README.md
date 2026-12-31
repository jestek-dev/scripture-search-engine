# ontology/reading-list — preparation for the verse-by-verse reading (P02 Item 6a)

Offline working files. **The engine build reads none of this**: it reads
`ontology/concepts/` and `ontology/aliases/` only. Nothing here reaches a
search result until a later, separate admission step that Jesse approves.
The proof the plan asks for (Item 6a "Done when" 5) is
`npm run check:reading-list-inert --workspace pipeline`: in a temporary copy of
the tree it builds the fixture database with this folder and again without it,
and compares the bytes (the working tree is only read). Run 2026-12-31:
identical (sha256 `02f1c56a…`). The script also takes away one alias file the
build does read, and requires that the build still succeeds and gives other
bytes, so the comparison is shown able to fail; if it cannot run it says "not
applicable" with the reason and exits 2, never a pass. It was also run against
a build changed to need this folder and one changed to react to it: both failed. It is a step of the `verify` job in
`.github/workflows/gauntlet.yml` (written on this branch; it has not run in CI
yet, because nothing here is merged or in a pull request). Its limits: it
compares the fixture build, which reads the same two folders by the same code
as the release build (`buildArtifact.ts` reads `ontology/concepts` and
`ontology/aliases` only) but is not the release build, which needs the pinned
sources; and `ontology/connections/` does not exist yet, so only this folder
was compared, and the script says so.

| File | What it is | Built by |
|---|---|---|
| `theme-ids.json` | the themes a reader may use: 289 shipped (id, file name, label) and the six new themes Jesse agreed to (`not-shipped`). The August notes name themes by **file name**; 14 `pastoral-…` files have an id without the prefix | `build_extracts.py` |
| `tag-aliases.json` | written by hand: for each of the 21 tag names that match no theme, the listed themes a reader should also weigh, and why. The original name always stays on the line | hand, reviewed |
| `held-marks.json` | written by hand: the tag names that touch a subject on hold, and the one theme that is itself a held subject. Marks by passage come from `disputed-passages.yaml` | hand, reviewed |
| `disputed-passages.yaml` | written by hand: the 20 disputed subjects and the 5 on hold, each disputed one with its question and named readings, and 490 passages by chapter and verse with the side that appeals to each (see "The disputed and held passages") | hand; `check_disputed.py` |
| `themes.yaml` | the theme ids with the rule-bearing fields of each card, the file-name table, and the subjects with their readings | `build_themes.py` |
| `extracts/hand-links.jsonl` | every hand-chosen passage of every theme file (1,821) | `build_extracts.py` |
| `extracts/august-tags.jsonl` | every chapter tag of the August rollout with its reason: 4,927 from the 65 book documents and 196 from the Genesis pilot document. 86 tags use 20 names that match no theme (65 of them point to a listed theme through `tag-aliases.json`). 36 chapters' tag line says "none". 140 tags name a `pastoral-…` file (the plan's 128, plus 12 in Genesis) | same |
| `extracts/sweep-candidates.jsonl` | what the 66 August sweep ledgers said, with the ledger's verdict on each row. Changes to a chapter's tags: 401 ADDs, 13 DROPs, 1 ADD written down and not applied. Passages for a theme: proposed (2,209, of which 145 stand under a "corpus-blocked" heading because their book was not in the test text then), routed to the corpus-blocked list (566; the theme is taken from the roster row the ledger names), noted as already hand-linked (21), looked at and not proposed (80). 82 rows name a subject that is not a listed theme | same |
| `extracts/sweep-new-concepts.jsonl` | themes the sweep proposed that were not on the list then (46 rows); shown to the reader, not ruled on | same |
| `extracts/sweep-lines-not-read.txt` | items in a candidates part of a ledger that name a verse and gave no candidate (15), with the reason | same |
| `extracts/torrey-refs.jsonl` | Torrey's references as heading plus verse (21,002). Five that Torrey prints as Romans 16:25-27 are filed at Romans 14:24-26, where this text prints the doxology; three point to Acts 8:37, which this text omits, and are marked | same |
| `extracts/wording-matches.jsonl` | themes one of whose wordings has all its key words in a chapter, by the engine's own tokenizer (31,478), with the verses that hold them | `wording-matches.mts` |
| `extracts/COUNTS.json`, `SHORTLIST-LOAD.json` | the counts, so a change in a source is seen | the builders |
| `shortlists/<book>.json` | for each of the 1,189 chapters, every candidate a reader must rule on, with what each source said: 55,998 lines, median 40 a chapter, 90 at the ninetieth percentile, 270 in Psalm 119 | `build_shortlists.py` |

Scripts are in `plans/P02-verse-connections/build/6a/`. To rebuild and check:

```
python3 -I plans/P02-verse-connections/build/6a/build_extracts.py .
npx tsx plans/P02-verse-connections/build/6a/wording-matches.mts "$PWD"
python3 -I plans/P02-verse-connections/build/6a/build_shortlists.py .
python3 -I plans/P02-verse-connections/build/6a/check_shortlists.py .     # Problems: 0
git diff --exit-code ontology/reading-list                                  # a rebuild changes nothing
```

`check_shortlists.py` checks the extracts against their sources with code of
its own (hand links per file, tags per document, a census of every
"`id` | verse", "`id` ← verse" and "`id` — verse" pair written in a ledger,
every routing to a numbered roster row, every DROP, every proposed new theme, ADD totals
against the sweeps' own, Torrey's count), then builds everything again in a
scratch directory and compares it byte for byte with the committed files, so
an edit the sources do not support fails (a held mark removed, a verdict
flipped, rows deleted from extract and shortlist together). It was shown to
fail on the falsifications a critic tried against it.

**Every check in one run:** `python3 -I plans/P02-verse-connections/build/6a/check_all.py .` (about a minute on four cores;
needs `npm ci`, the fixture database from `npm run build:fixture --workspace pipeline`, and the pinned PyYAML of
`requirements.txt` beside it). It runs the nine scripts and prints pass, FAIL
or NOT RUN for each; a check that could not run exits 2 and is not a pass (`check_shortlists.py` does so when the
database is missing or the wording matches were not rebuilt). First it compares all 18 lists of this folder with their sha256 in `list-pins.json`. The rules catch
a list that breaks one; the pin catches a list that breaks none and was still changed without anyone meaning to.
After a reviewed change run it with `--pin` and commit both. It is a step of the `verify` job (Linux), written on
this branch and not yet run in CI.

**What two files must both say.** `build/6a/pins.py` holds, as code, the rulings no single edit to a list may undo:
the 20 disputed subjects, Jesse's five holds and all 58 held ranges; the held names, and every real topic of a
question that is held or waits on a hold, with a few words ("abortion", "rapture", "same sex") that may not stand under an open
question in any wording; every row of `speakers.yaml` with its treatment, and which rows are the adversary's, an
unclean spirit's, God's and Christ's; the eight bars that may appear and not lead; the names that touch a
held range and are not held. It was written once from the lists the critics had passed. The checks compare both ways,
so a new hold or a new corrected speaker is written in both places. It is a guard against mistakes: someone who edits
the list, `pins.py` and the pins together, and is reviewed by nobody, is not stopped by it.

**Every YAML file is read with its keys unique** (`common.py`). PyYAML keeps the last of two equal keys and says
nothing, which once would have let a second `ranges:` line drop most of a hold. Each script plants that fault.

Known limits, stated so nobody takes more from this than is there:

- A shortlist line is a **candidate**, not a connection. Of the theme lines,
  28,069 rest on a word match alone
  (`strongest: wording`); a critic who read 134 of those judged about four in
  five to be no connection. They are kept because the plan asks for them, and
  the pilot will measure what they cost a reader.
- The sweep ledgers were written in several layouts and are read by meaning.
  A critic read this reader against fresh samples four times. At the third
  and fourth readings it found no proposed passage, ADD or DROP missed in the
  whole file.
- The **verdict** words (proposed, routed, declined, already-anchored) are
  read from the ledger's phrasing and are approximate. Some `declined` rows
  are routings; a few `proposed` rows are a ledger's list of links that
  already exist (Titus 1 to 3 "No-duplicate check", Judges 2, Proverbs 20).
  Every row is on the shortlist whatever its verdict, with the ledger's own
  words beside it. A reader reads those words and looks at `hand` (the links
  that exist), and never skips a line on its verdict alone.
- A sweep row's verses are the verses of this chapter written in the ledger's
  sentence; where one sentence speaks of two themes, a row may carry the
  other theme's verses too. A verse written after another book's name is left
  out. The ledger text is cut near 200 characters: open the ledger when in
  doubt. For an ADD the verses are those cited in the ADD's own sentence, in
  the order cited.
- A ledger's "verified already anchored" list gives a row for its first theme
  only, and a note that a display tag was "considered and not added" gives
  none. Both are statements about what exists, not proposals.
- Proposed new themes: a line that only points to a proposal filed under
  another chapter is not shown (2 Corinthians 10, Psalm 53, Lamentations 3).
- `tag-aliases.json` is judgement. Each line says which kind (`ledger`,
  `lexicon`, `judgement`).
- Held subjects are marked on a line by theme and tag name (`held-marks.json`: 32 theme lines and 28 tag lines; a theme offered in place of a held tag carries the mark too),
  and by passage: each chapter's `disputed_or_held_passages` block lists the
  ranges of `disputed-passages.yaml` that touch it (493 entries on 257
  chapters). That file now exists, which was a go-condition for the pilot. Torrey's lines quote his outline words; several stand on disputed
  ground (his "Election" headings in Romans 9, for one).
- The six `not-shipped` themes have no theme file, so only the alias table
  and a reader's own judgement bring them in.
- `check_shortlists.py` rebuilds from the same scripts it checks. It catches a
  candidate that is missing and any edit the sources do not support; it
  cannot catch a verdict or a verse that the reader script itself gets wrong
  outside the "`id` | verse" layout. That is what the critic's readings were
  for.
- The two CI steps (the byte-identical build, and `check_all.py`) have not yet run in CI: nothing here is merged or
  in a pull request. The Python checks have been run on Linux only.

## The lists are locked for the trial reading (provisional, 2026-12-31)

The lists as they stood at commit `ea56d62` (pinned in `list-pins.json`) are
locked for the trial reading of Item 8 (sets A and H1, 61 chapters). This was
the coordinator's call and not the maintainer's approval. It can be undone and
changes no search result. The points this page keeps for the maintainer stay
open (the two readings on the nature of hell, which held passages to release
first, and the rest). If an answer changes a list, the list is updated and
every trial record it touches is done again. Every held subject stays held.
Set H2 waits for the maintainer's answer on true passages that are unsafe for
a person in crisis. The full reading does not start until he has seen the
trial's cost and results.

## The record validator (Item 6a, "Done when" 4, 6 and 8)

The reading will write three kinds of file under `ontology/connections/`
(none exists yet): records, a coverage log, and batch result files. Their
validators are in `pipeline/src/readingList/`:

| File | Validates | Tests |
|---|---|---|
| `records.ts` | one record file against the plan's field table and required-fields table | `pipeline/test/readingRecords.test.ts` |
| `coverage.ts` | the coverage log (every verse in exactly one unit, a ruling on every shortlist candidate), the register of reader batches, and a check batch's result file (the verdict is recomputed from the counts) | same |
| `load.ts` | reads the real text, theme ids, hand links and Torrey's references, and runs the record validator over `ontology/connections/` | |

```
cd pipeline && npx vitest run test/readingRecords.test.ts
npx tsx pipeline/src/readingList/load.ts .
```

The tests hold the plan's five worked records (they validate, the Psalm 73
notes and the wider record together), a bad example of every field, each
kind of record with each required field removed in turn, the two records a
critic wrote against the third draft (Matthew 28:18-20 and Romans 9:14-18
with no label are refused, whatever their theme), and a Torrey heading with
no theme (a coverage-log line, never a record).

**A check that cannot run says so.** The exposition texts and Item 7's
trigger do not exist yet. (The six list files and the Torrey heading table do, since
Part 6b: `load.ts` reads each of them.) Each check that needs one is reported
as NOT APPLICABLE with its reason, never as passed, and a record marked
`eligible` fails while any check on it could not be run. A named speaker, or
a disputed-subject label, is refused outright until its list exists.

**Where the plan was silent, and what was chosen** (each is the preparation
thread's reading, open to correction):

- A record's `id` is `<book>/<chapter>.<verse>-<chapter>.<verse>/<theme>`,
  for example `luke/15.11-15.32/repentance`.
- Status changes: a note stays a note; a rejection is final; a record is
  never deleted; a held record leaves the hold only as rejected or with
  Jesse's release written on it (`TRANSITIONS` in `records.ts`).
- A rejection is not undone by writing the same ground again. After a
  rejection, the only record of that theme that may touch the rejected range
  is a wider one that takes in the whole of it (the cry of Psalm 137:8-9
  rejected, the whole psalm written). Verse 9 alone, or verses 7-8, is
  refused, and so is a wider range all of whose quoted words lie in the
  rejected ground. A wider record that is accepted is printed as a CAUTION
  and cannot be `eligible` until the second reader's review records
  `rejection-seen: <id of the rejected record>`.
- The record files are validated as one set (the pilot's as another), so a
  range rejected in one file cannot be written again in another, and a file
  `<book>.jsonl` holds that book's records only.
- No record can be `eligible` unless the previous version of its file was
  given to the validator, so a rejected record cannot come back by being
  written fresh. CI is to pass the folder at the base commit to `load.ts`,
  which reads every record file of that commit, so deleting a whole file is
  reported as deleting its records.
- `claims_fulfilment` is one of `none`, `nt-cites`, `nt-echoes`,
  `messianic-promise`, `commentator-typology` (rule 8's own cases). The last
  is supporting at most, names the expositor, and needs no `nt_link`.
- A source that is an expositor gives the verse commented on as its locator
  and the sentence relied on; Torrey gives the heading, his point under it
  and every other point of that heading that touches the range, and he must
  file a verse of the record's range under that heading at each.
- A review gives one of the four grades or `doubt`; the record is then
  rejected (rule 9). Any other word is an error, not a skipped check. A
  reader who reviewed twice is taken at the lower grade.
- **Rule 1, a corrected or doubtful speaker.** The script cannot know when
  "the theme is about that speaker or event". So a central or direct record
  is printed as a CAUTION, and cannot be `eligible`, when its words are
  corrected by the text, or spoken by `opponent` or `adversary`, or when
  **any verse of its range** belongs to a speaker `speakers.yaml` lists as
  `corrected` or `doubtful` (so quoting the narrator beside Bildad's verses
  does not hide them). A speaker the list marks `affirmed` is not doubtful
  (Hannah's prayer), and one it marks `not-judged` is the plan's third
  class (Elihu): direct at most, with a listed source, and no exception. The block is lifted only by the second reader's review,
  which records one of two exceptions by name:
  `rule-1-theme-is-about-the-speaker` (the plan's words are "that speaker
  or event": Matthew 4:1-11 under `temptation` is an honest use, the
  temptation being the event), or, where the text itself affirms the
  words, `rule-1-the-text-affirms-these-words: <the verse that affirms
  them>` (Caiaphas in John 11:49-52, affirmed in 11:51). The second does
  not rest on the record's or the review's say-so: `speakers.yaml` must
  itself mark the speaker of every quoted verse as affirmed there (Job's
  answer in 2:10 beside his wife's words in 2:9). So an opponent the list
  does not name, the narrator's verse beside Bildad's, or the council's
  words in John 11:48 beside Caiaphas's in 11:50, cannot use it, whatever
  verse is cited. It is not accepted for words the text corrects, nor for the
  adversary, whose words are never `affirmed` even where he quotes Scripture
  (Matthew 4:6). Every row of `speakers.yaml` must say how the text treats
  the words (a row that does not is refused), and the record must agree
  with it. Every record carrying an exception goes to the outside family,
  drawn by the seed or not. **A cost for the pilot to measure:** if
  `speakers.yaml` lists the lines of those who object to Christ in the
  Gospels, every record whose range takes one in needs the second reader's
  exception and a place in the outside sample.
- **The source test.** Torrey listing a verse under some heading is not
  enough: the heading's own point must be the theme's (his "Jews, The" at
  Psalm 137:8 is no witness for `vengeance`). That needs a table of Torrey's
  311 headings and the themes each speaks to, which the plan does not list
  among its six files. Until it is written and reviewed, the check is
  reported not applicable and no record resting on Torrey can be eligible.
  **It is added to the lists this preparation must write.** An expositor's
  sentence is five words at least, and one that shares no word with the
  theme or its wordings is printed as a CAUTION for the second reader.
- A release (`released_by`) cites the merged pull request by number or
  address, or the message by its id, and is not dated in the future.
- `not-about` is refused under a disputed subject's own theme on a passage a
  side appeals to: that "no" is itself one side's reading.
- The hold applies to supporting, direct and central records that touch a
  held subject's range or whose theme's card names a held subject. Notes,
  `not-about` records and rejected records are not shown and are not held.
- The text leaves a few verses out (Acts 8:37). A range may pass over one
  and may not begin or end on one.
- A quotation is at least three words or a whole verse; `why` is one
  sentence; a record is never longer than Psalm 119 (176 verses), and over
  40 verses the second reader is asked to confirm it needs them all.
- `addressed_to` and `reach` are asked for on supporting records too, where
  the mode is promise, command, law or wisdom saying (the field table sets
  no grade limit; the required-fields table names central and direct).
- The pilot's result file is refused unless the build is explicitly a
  scratch one. A result file's verdict is recomputed from its counts. What
  it is checked against is never taken from the file: the calibration
  passages and their allowed grades come from a key fixed beforehand, and
  the outside sample is measured against the batch's central and direct
  records as counted from the record files. The outside family may not be
  the readers' own: the two names may share no word, so "claude-opus" and
  "claude-sonnet" are one family. A batch with no central or direct record
  gets no verdict, since nothing was read.

**What no script checks.** Whether the quoted words carry the theme, whether
Scripture stands behind the speaker, polarity, the terms of a promise, and
the side a passage is cited for are the second reader's. The grade path's
caps for a narrative used as a model (rule 2), a promise to a named people
(rule 3) and a warning under a comfort theme (rule 10) are not checked, and
neither is whether an expositor's quoted sentence says what the record says
it does.

**Limits a critic found that no script here can close.**

- A release's citation can be well formed and false ("PR #1"). A releases
  file that only Jesse's own pull request changes, matched by the record,
  would close it; that is for the admission step (Item 7).
- A speaker who is not on `speakers.yaml` passes as whatever the reader
  calls him (Eliphaz in Job 4:7-8 as a faithful person). Safety here rests
  on that list being complete, and it comes from Item 5.
- A rule 1 exception is the second reader's word. Bildad's counsel is
  eligible for `seeking-god` once it is recorded. That is why every such
  record goes to the outside family.
- In the coverage log a Torrey candidate may be ruled "became a record" by a
  record of any theme that takes in the verse.
- Two family names that share no word pass as different families whatever
  they are. Jesse hands the sealed sample over himself (Decision 11), and
  that is the guard.
- A row's reach is the list's own responsibility. With Caiaphas marked
  affirmed at John 11:49-50, "You know nothing at all" (11:49) passes with
  no caution.
- **A requirement on `speakers.yaml` that follows from all this:** wherever
  it names a speaker who is not affirmed, it also lists the verses of the
  one who answers, Christ's and God's included (Matthew 4:4, 4:7 and 4:10
  beside the devil's lines). Without those rows a sound record quoting only
  the answer has no honest route, and readers would be pushed to misuse the
  theme-is-about exception.
- `load.ts` does not yet read the register of reader batches or the result
  files, so today every record fails on its batch. That is the safe side;
  wiring them in belongs with the CI step.


## The theme cards (Item 6a, "Done when" 2)

`cards.jsonl` holds one card for each of the 295 themes: the 289 shipped themes and the six that are on the
approved list but not shipped. A reader of the Bible works from the card, not from the theme file.

| File | What it is | Made by |
|---|---|---|
| `card-judgments/01.json` to `20.json` | for each shipped theme: one sentence on what it covers, one on what it leaves out (or none, when the file says nothing on that), the kinds of passage the file rules out, how the file's word "narrow" is read, `shared` (passages the theme anchors that another theme also holds), `notes_only` (lines with boundary, caution or ownership words that were read and judged to set no limit on passages), and where needed `open_note` and `more_passages`; every sentence with the line numbers of the theme file it is drawn from | hand, from reading each theme file |
| `draft-themes/<id>.yaml`, `card-judgments/21.json` | the six not-shipped themes: the card agreed with Jesse, one statement to a line, and its judgment | `build_draft_themes.py` from `plans/P02-verse-connections/evidence/rev2/theme-list/theme-pages.json`; nothing is reworded |
| `draft-theme-additions.json` | rules-out lines the critics asked for on the six not-shipped themes AFTER Jesse approved their cards; written into the draft files under the mark `ADDED RULES OUT` and never mixed with the card's own lines | hand, from critic findings T4-1 to T4-5 and Tr2-15 to Tr2-18 |
| `extracts/crisis-themes.json` | the themes a guarded search fires today (engine 0.14.0) | `crisis-themes.mts` |
| `crisis-by-hand.json` | themes a person in distress may reach that no guarded search fires: each with its family and a reason that names who may reach it and what must not reach them; also the themes considered and left out, with the reason; `history` says how an entry came to its value and is kept off the card | hand |
| `disputed-by-theme.json` | which themes touch a disputed subject, or a subject on hold (ids beginning `held:`), and why; also six subjects the critic proposed, as proposals only | hand |
| `passage-notes.json` | notes for the reader on single passages that no theme file states (today one: Psalm 68:6); printed on the shortlist of the chapter under `reader_notes` | hand; `build_shortlists.py` prints them, `check_shortlists.py` A10 checks they are there |
| `cards.jsonl` | the cards | `build_cards.py` |

Commands (from the repository root; all are in `plans/P02-verse-connections/build/6a/`):

    python3 -I plans/P02-verse-connections/build/6a/build_draft_themes.py .   # the six draft files and 21.json
    python3 -I plans/P02-verse-connections/build/6a/build_cards.py .          # writes cards.jsonl
    python3 -I plans/P02-verse-connections/build/6a/check_cards.py .          # rebuilds, compares, and shows the checks fire
    python3 -I plans/P02-verse-connections/build/6a/card_review.py . 0 14     # a reading aid: each sentence beside its cited lines, and the lines read as notes only
    python3 -I plans/P02-verse-connections/build/6a/card_owners.py .          # a reading aid: owner claims on the cards that do not hold today
    python3 -I plans/P02-verse-connections/build/6a/card_registers.py .       # a reading aid: rules-out sentences that name no passage, beside the theme's own anchors
    python3 -I plans/P02-verse-connections/build/6a/card_digest.py . 0 14     # a reading aid: prints theme files with line numbers

**What a card holds.** `label`; `covers` and `does_not_cover` (text and cited lines); `rules_out` (kind of passage and
cited lines); `shared` (text and cited lines: a dual anchor, or a verse nested in another theme's span); `neighbours`
(the file's `related:` list, with line numbers); `anchors` (how many passages the file anchors); `single_passage`, with
`more_passages` where one anchor does not mean one passage; `accepts_connections` with `accepts_note`; `crisis` with `crisis_family` (hand-marked cards) and `crisis_reason`;
`disputed_subjects`; `notes_only`; and `file_sha256`, so that a card written against an older theme file is refused
by the check.

**What the build refuses.** A sentence with no cited line; a cited line that is blank or is not a comment, the label
or a wording; a sentence that shares too few words with the lines it cites (60% for covers, 50% for does-not-cover,
40% for a kind ruled out, counted on five-letter stems); a comment line using the word "narrow" that the judgment does
not account for; a theme judged twice or not at all; a hand list naming a theme that is not on the list, giving no
reason, or repeating what a script already settles; a neighbour that is not a theme. More since the critics'
readings (2026-12-31):

- *A boundary or caution line nobody read.* Every comment line of a theme file that uses boundary or caution language
  ("stays", "went to", "BOUNDARY", "CAVEAT", "never", "deliberately NOT", "does not adjudicate", "promises no", and
  the like) must be cited, within two lines, by some sentence of the card, or be listed in `notes_only`. A card can
  no longer say "the file gives no limit" while a limit sits beside an anchor.
- *An ownership line nobody read* (second reading). The same holds for every comment line that gives a passage to
  another theme ("is mercy's", "are gods-love's anchors", "belongs to ...") or calls an anchor dual, shared or a
  sibling. At first run this raised 244 lines on 118 themes; each is now on its card or listed as a note.
- *A card ruling out a passage its own theme holds.* A does-not-cover or rules-out sentence that names a reference
  overlapping one of the theme's own anchors is refused unless the sentence says the passage is kept ("anchored
  here", "shared", "stays here", "keystone"). The reference reader behind this check missed a reference that followed
  a word such as "and" until the second reading; mended, it raised 19 more sentences, all reworded.
- *"Shared" said of a passage the theme does not hold.* Every `shared` sentence must name one of the theme's own
  anchors, and (third reading) at least one other theme that anchors the passage today.
- *Any line that names another theme and a verse* (third reading). The ownership check no longer depends on guessing
  the verb: a comment line that holds another theme's id and a verse ("3:16", "v8", "vv16-17"), or one of the forms
  "also anchors", "OVERLAP", "SPAN NOTE", "dual claim", "kept to", must be on the card or listed as a note. The caution
  check also reads "SCOPE", "not a license", "CONTEXT verified", "and no more", "not as a", "not the ... frame". At
  first run these raised 82 lines on 41 themes; 56 cards were changed in the round.
- *History in a crisis reason.* A reason on a card says who may reach the theme and what must not reach them; words
  such as "critic", "round 1" or "was false" are refused there and belong in `history`.

`check_cards.py` plants a fault for each of these on a scratch copy and requires the build to refuse it for its own
reason (24 faults, 24 refused).

**Choices made where the plan is silent.**

1. *Closed to new passages.* The plan closes the 16 remembered-phrase themes and "any theme its file calls deliberately
   narrow". Theme files use "narrow" in several ways, so each use is read against one test (the critic's, round 1):
   a theme is closed only when its file ties it to a named text or saying, or says it is kept small on purpose.
   "Names no passage waiting" is not the test, because it only tracks when a file was written. Closed on that test:
   `caught-up-together`, `famine-of-hearing-gods-word`, `gods-compassion-for-outsiders`, `head-coverings`, `legalism`,
   `right-in-their-own-eyes`, `seasons-of-life`, `judgment-seat-of-christ`, `pleasing-god-not-people`, and
   `blasphemy-against-the-spirit` (it locates the passages that name one saying). Open: `truth`, `unequally-yoked`
   and `gloating-over-downfall` (their "narrow" marks a register off from a neighbour), and every theme whose word
   is about the corpus or the wording list. `the-ten-commandments` is open, and its card says what it is open to:
   only passages that give or name the Ten as a whole, Deuteronomy 5:6-21 among them (the file's note that
   Deuteronomy 5 is not in the corpus is older). Each ruling carries its reason on the card. Two rulings go to Jesse
   as a question: `legalism` (minted narrow on Colossians 2's own texts) and `gods-compassion-for-outsiders` (minted
   narrow on Jonah). All three critics call keeping them closed defensible. The cost of it, put plainly: closed,
   `legalism` never receives Jesus' own words on the subject in Mark 7:6-13 or Matthew 23:4.
2. *No does-not-cover sentence.* 29 theme files say nothing about what the theme as a whole leaves out. Their cards
   say `null` and do not invent a limit; any boundary beside an anchor is still shown under `rules_out` or `shared`.
3. *Crisis.* True for a theme a guarded search fires, for the 14 pastoral themes, and for the hand list (150 of 295
   in all). The one rule is whether a person in distress may reach the theme. The hand list leans to the safe side:
   the flag makes every strong connection to the theme answer "is this safe to show a person in distress". Themes
   outside the plan's six families say so in their family (four anxiety themes; `contentment` and `gods-provision`
   for a person in financial ruin). A hand-marked card prints its family (`crisis_family`) and a reason that names the
   person and the harm. A card marked by a script (a guarded search fires the theme, or it is a pastoral theme) has no
   single family, so its reason carries one standing line instead: read it against the guard table's families. The
   fixed list a reader asks the safe-in-distress question against is the `families` list in `crisis-by-hand.json`
   (the six families, acute anxiety and financial ruin), and the question is asked of **every** family on it, not only
   the one printed: `serious-illness-and-dying` prints "cancer" as its example, but its wordings include the bare
   "death" and "to die is gain", which a suicidal person may type.

   **A point the plan must settle before the pilot's confirmation set (critic T1-0, Tr2-12).** On a crisis theme the
   plan rejects a central or direct record whose `safe_in_distress` is "no" (DESIGN.md line 2663). With 150 crisis
   cards that would reject honest hard passages from their own themes: not only `hell`, `divine-judgment`,
   `election-and-predestination` and `hardness-of-heart`, but also `church-discipline`, `cities-of-refuge`,
   `complacency`, `faith-and-works`, `second-coming`, `spiritual-adultery`, `occult-and-divination`,
   `grumbling-and-complaining`, `backsliding`, `the-lords-discipline`, `vanity-of-life`, `mortality`, `sin` and
   `lament`. The pilot reads Mark 9, Matthew 5 to 7 and 24, Romans 9 to 11, Hebrews 6 and 10 and Revelation 20, all
   texts the rule would strike. The cards cannot solve this. The rule the critic proposes, which is Jesse's to
   approve because it changes the plan: "no" keeps the record in its theme, marked with the family it is unsafe for,
   and bars it from every search of that family; it never rejects the record and never merely lowers it; and the
   question is asked family by family, since a text may be right for one searcher and harmful to another. Merely
   lowering an unsafe record is not enough: it would still stand on a distressed person's page. Until Jesse rules,
   the pilot's sets A and H1 may be read only if every "no" is recorded with its family and its reason, so that it
   can be scored again; the confirmation set H2 waits, because the plan says a change of standard after H2 needs a
   new confirmation set. How a kept "no" is counted in the pilot (critic Tr3-7): a record with a "no" is set aside. It
   is not eligible, is not placed in the scratch build or drawn in the sample, and is not counted as a rejection
   under the pilot's condition 2; its count is reported by family. No person is at risk meanwhile: pilot records are
   never admitted. A caution that bars a passage from a person must also be entered in `guards.yaml` (Part 6): a
   card or a shortlist stops no search.
4. *Subjects on hold* are recorded beside disputed subjects, with ids beginning `held:`. On a theme such a mark is a
   warning to the reader that a held subject lies close by; it holds nothing by itself (the one exception is
   `election-and-predestination`, which `held-marks.json` holds as a theme). A record is held by its passage:
   `disputed-passages.yaml` (Part 6a, below), which holds the hand-written list of the passages each held subject
   turns on that the plan requires ("Why the held subjects need a hand-written list"). `themes.yaml` keeps the three
   kinds apart: `disputed_subjects` (every record of the theme carries the label), `held_as_theme` (labelled and
   held) and `held_nearby` (the warning; the validator is not given it).
   The end-times themes admitted in August carry no held mark.
5. *Cards do not import golden exclusions* (the plan's rule): `rules_out` comes only from the theme file's own words.
6. *A theme file that is out of date about another theme.* Where a file says a passage belongs to, or "went to", a
   theme that does not anchor it today, the card says so ("not anchored there today", or where it is anchored
   today): `spiritual-growth` on Colossians 3:16, `the-lords-discipline` on Romans 8:28, `mediator` on Hebrews 8:6
   and 9:15 (anchored by no theme: an open gap), `slow-to-anger` on James 1:19, `warfare` on the armor of God, and
   about a dozen more, among them three found at the third reading (`forgiveness-of-sins` on Psalm 51:7,
   `nations-and-peoples` on Matthew 28:19, `drunkenness` on 1 Corinthians 6:11, which no theme anchors: an open gap
   beside Hebrews 8:6 and 9:15). `card_owners.py` lists what is left to look at (four lines today, each explained by
   its own wording); it reads only the forms "X's" and "stays X's". No theme file is changed.
7. *Lines added after approval.* The six not-shipped cards are Jesse's approved text. The critic asked for sixteen
   more rules-out lines on five of them (thirteen at its first reading, three more and one widened at its second);
   they are kept in `draft-theme-additions.json`, marked `ADDED RULES OUT` in the draft files, and reported to him.
8. *A caution that belongs to a passage, not to a theme.* Psalm 68:6 opens with comfort ("God sets the lonely in
   families") and ends "but the rebellious dwell in a sun-scorched land". The `loneliness` file anchors the verse
   and says nothing about that, so its card cannot. The caution is in `passage-notes.json` and is printed on the
   shortlist of Psalm 68, where the reader meets it: for the widowed, the fatherless or a single parent use Psalm
   68:5; for the lonely, verse 6 is the verse that names them, and "the rebellious" are those who set themselves
   against God (verses 1-2), not people who are alone, so the last clause is never to be read as a verdict on being
   single, divorced or estranged. The shipped `loneliness` theme shows Psalm 68:6 whole today; that is reported to
   Jesse and is not changed here.

**What no script can check.** Whether a sentence means what the cited lines mean, whether a line listed in
`notes_only` really sets no limit, whether a rules-out sentence that names only a register (and no reference) leaves
out passages the theme itself anchors in that register (`card_registers.py` prints the candidates for a person to
judge: 30 sentences today, read on 2026-12-31, when it found `covenant` ruling out the promise-keeping register
without saying that Deuteronomy 7:9 is kept), whether a crisis reason is right, and whether a theme touches a disputed
subject. The own-anchor check is also loose in one way: one "kept" or "anchored here" in a sentence clears every
reference in that sentence.
The word-overlap test only shows that a sentence is made of the file's words. Those are for the critical reader,
whose rounds are in `plans/P02-verse-connections/evidence/rev2/reading-prep/critic-ledger.md`.

## The disputed and held passages (Item 6a, "Done when" 1)

`disputed-passages.yaml` is written by hand. It lists, for the 20 disputed subjects (the six of
`docs/DOCTRINAL-BASIS.md` section 4 and the fourteen the plan adds) and the five subjects Jesse has on hold, the
passages the readings appeal to. **It takes no side, decides nothing, and adds no wording or passage to any search.**
The file's own header states what it is, the four rules that keep it short, and the allowed values of `side`.

```
python3 plans/P02-verse-connections/build/6a/check_disputed.py .            # Problems: 0, faults refused 31 of 31
python3 plans/P02-verse-connections/build/6a/check_disputed.py . --links    # + the hand links no range covers
python3 plans/P02-verse-connections/build/6a/build_themes.py . --check      # themes.yaml is current
```

**What it holds.** 25 subjects, 493 ranges (435 on the disputed subjects, 58 on the held ones). Each disputed
subject has a question and two to four named readings, each stated as those who hold it would state it; each range
has the reading or readings that appeal to it and a one-line reason. Each held subject names no reading, and every
range of it is `hold-only`.

**What the check enforces** (`check_disputed.py`, D1 to D12): the subjects and their hold marks are exactly the plan's as `pins.py` has them; no verse of a held range has left its hold; a disputed subject
has a question and two or more stated readings, and a held subject none; every range is in the text (a verse this
text leaves out may lie inside a range, never at its ends); every side is allowed where it stands; every reading has a
range and every held subject has one; no two ranges of a subject overlap; every passage the plan names is held by a
range of its subject, and a reason that says "the plan names" is true; a `not_listed` passage is not also listed;
every range has a reason; **every phrase a reason puts in quotation marks stands in the passage's own text**; no
subject carries a field the check does not know; and `side_held_with` stands only on a disputed subject and names a
subject on hold. The self-test plants 31 faults in a copy held in memory and requires each to be refused for its own reason.
`load.ts` reads the file again in TypeScript (`readDisputed`) and stops on the same faults; twelve tests plant them.

**What it does once loaded.** `load.ts` gives the validator the subjects and ranges, and the cards from
`themes.yaml`. A graded record that touches a range must carry the subject and a side; on a held range it must be
`held` or carry Jesse's release. Two further rules came from the theological critic's first reading (choices 3 and
7 below): a record that takes a side on `election` is held on any passage, and where a passage is listed under a
disputed subject and a held one the label must be the disputed subject. Each has tests, and each test was shown to
fail with the rule switched off. `build_shortlists.py` prints the ranges that touch a chapter on that chapter's
shortlist, and `check_shortlists.py` (A11) checks every one against the file.

**Where the plan was silent, or says something else, and what was chosen** (each is the preparation thread's
reading, open to correction):

1. *One file by hand, one generated.* The plan puts the subjects' questions and readings in `themes.yaml` and the
   ranges in `disputed-passages.yaml`. Both are written in `disputed-passages.yaml`, so that a reading and the
   passages that appeal to it are reviewed together; `build_themes.py` copies the questions and readings into
   `themes.yaml`.
2. *A list of sides.* The plan allows a reading, `both` or `hold-only`. Seven subjects have three or four readings,
   where "both" has no meaning; there a range may carry a list of readings, and `both` is refused. `load.ts` turns
   a list into one range for each side, which is what the balance test counts.
3. *A held subject names no reading, and the hold on election falls on both readings alike.* The plan's worked
   example treats "election and free will" as ONE subject, on hold, with named readings. The cards (Part 5) and
   this file use two: `election` (section 4's "Election: Calvinism and Arminianism", disputed, two readings, 27
   ranges) and `held:free-will` (on hold, no reading, 14 ranges: those whose own words are about whether the human
   will or God's choice decides who comes to Christ). As first built, the hold then caught the chief texts of the
   unconditional reading (Romans 9, Ephesians 1, John 6) and left the other reading's chief texts free (1 Timothy
   2:3-6, 2 Peter 3:9, Ezekiel 18 and 33:11): once the balance was approved, new results would have leaned one way,
   which is the engine taking a side by accident (critic's finding TD-1, a blocker). The rule now: `election`
   carries `side_held_with: held:free-will`, and **a record that takes a side on election is held on any passage
   while free will is on hold.** A record on an election passage that takes no side (`not-cited-for-a-side`) is
   held only where the passage is also on the held list; so 2 Peter 3:9 and Ezekiel 33:11 may still speak of
   God's mercy, and John 6:37 ("He who comes to me I will in no way throw out") may still answer a person who
   fears being too far gone. The plan's own example comes out as the plan rules (Romans 9:14-18 under `mercy`
   needs the label and is held). For the other four held subjects no reading is named at all: naming the sides of
   a subject he has held is Jesse's to do.
4. *How wide a held list is.* Every held range holds back every new record that touches it, whatever its theme,
   until Jesse has seen it. So the lists are short (the plan's word, Decision 7) and keep to passages whose own
   words speak to the subject. The cost is stated where it is paid: Genesis 1:27, Genesis 2:24, Matthew 24 whole,
   Jeremiah 1:5, Luke 1:41-44 and 1 Corinthians 6:9-11 are held, though each is loved for other reasons. Because
   Matthew 19:4-6 and Mark 10:6-9 are held, any new record on the divorce sayings around them (Matthew 19:3-9, Mark
   10:2-12) is held too; a record on Genesis 2:18 for the lonely must stop at verse 18, and a record on God's
   presence in Psalm 139 must end at verse 12, or the hold catches it. The critic removed three holds that sat on
   comfort: John 6:37-40 and John 1:12 (free will) and 1 Corinthians 15:51-52 (end times; it would have held
   "Death is swallowed up in victory" by overlap). Passages
   weighed and left out are in each subject's `not_listed`, with the reason (Psalm 51:5, Joshua 24:15, the seals
   and trumpets of Revelation, Ezekiel 16:49-50, Galatians 3:28 among them), so a reviewer can overrule a choice
   without having to find it.
5. *What "appeals to" means.* A passage is listed for a reading when that reading cites it as a proof text in the
   ordinary literature of the dispute. A passage a reading must explain, but does not cite, is not listed for it
   (Romans 9:6-24 is listed for the unconditional reading only). Well-known verses that both readings confess are
   left out even where one side cites them (John 3:16, Ephesians 2:8-9): a label on them would tell a reader
   nothing and would sit on the gospel's best-known words.
6. *Universal salvation is not a named reading* of the nature of hell: it denies point 9 of the shared core, and
   the plan rejects a connection that denies the core.
7. *One label a record, and it is the disputed subject.* A passage may be listed under several subjects
   (Jeremiah 31:31-34 under three). The validator asks for one `disputed_question`, which must be one of them.
   Where the passage is listed under a held subject and under a disputed one, the label must be the disputed one
   (critic's finding TD-5; a held label that comes from the theme's card alone likewise gives way to the card's
   disputed subject, and a passage listed under a held subject only keeps the held label whatever the card names:
   TD-47): a held subject names no reading, so a record labelled with it could teach one side, be released,
   and never meet the balance test. A held subject is the label only where the passage is listed under nothing
   else. Readers are told: the label is the subject the record's own point speaks to, and `not-cited-for-a-side`
   is true only if the record takes a side in none of the subjects the passage is listed under. No script can
   check that sentence; the second reader does.
8. *The timing of the gathering of the church* (1 Thessalonians 4:15-17) is not given readings under
   `millennial-views`; it is held by passage under `held:end-times`.

**What the report shows.** For each reading, how many of its ranges a theme hand-links today. Every reading of
every disputed subject has at least one hand-linked range, so no subject is one-sided by that count alone; the
thinnest are `immersion` (1 of 6), `free-giving` (1 of 7), and `memorial` (2 of 8) and `literary-framework`
(2 of 5). Whether a subject's hand links are balanced in what a person actually sees is Item
5's batch report, not this file.

**What no script can check:** whether a reading is stated fairly; whether a passage is truly a main appeal of the
side named; whether a held list is too wide or too narrow. Those are the theological critic's, and then Jesse's
when he freezes the lists (Decision 7).

**A listing never means a passage is fit to show.** Hebrews 6 and 10, the passages on hell, the submission texts,
1 Corinthians 7:3-5, Matthew 5:38-39 and the divorce sayings can wound a person who is afraid, abused or ashamed.
`safe_in_distress` is judged apart from the label, and the validator asks it only where a card has `crisis: true`,
so the caution stands in the file's header as well.

**For Jesse when he freezes the lists (the critic's notes; nothing here is decided for him).**

- *First for release* among held passages, because people in need look for them: 1 Thessalonians 4:13-18;
  1 Corinthians 6:11 ("but you were washed"); Matthew 23:37 and Luke 13:34 (Christ's longing over Jerusalem);
  Psalm 139 read whole; Matthew 24:14, 24:35, 24:36 and 24:42-44; Mark 13:11 and 13:31; Luke 21:33. Held today but
  reached through existing hand links, which the hold does not touch: Psalm 139:13-14, 1 Thessalonians 4:13-14 and
  4:18, 1 Corinthians 15:54-57, Genesis 1:26-27, Romans 8:28 and 8:31-39.
- *The nature of hell.* The nine-point core says "judgment; eternal states", so the file names two readings
  (eternal conscious punishment; conditional immortality). He should know that The Gospel Coalition's Confessional
  Statement, one of his three anchors, confesses "judgment and eternal conscious punishment in hell" (article 13,
  read 2026-12-31); Lighthouse's statement speaks of judgment and does not name hell; The Village Church's
  statement says that those outside Christ endure "eternal punishment" (read by the critic 2026-12-31; the page
  would not load for the preparation thread). Those who hold the second reading also confess the judgment and an
  outcome that is for ever, and keeping it named is not an endorsement. He may keep both readings, or drop the
  second; if he drops it, the subject stops being a dispute and its ranges go.
- *The pregnancy-and-child-loss theme* keeps a caution for the reader about the abortion debate and is **not**
  held: only the five held passages are (Psalm 139:13-16 among them), under that theme as under any other. A test
  proves a new comfort passage for a parent who has lost a baby is not frozen.

## The names list and the Torrey heading table (Item 6a, "Done when" 1)

**`names.yaml`** (generated by `plans/P02-verse-connections/build/6a/build_names.py` from two sources: the names
Jesse approved with the theme list, `evidence/rev2/theme-list/names-proposed.yaml`, and the hand file
`names-by-hand.yaml`, which holds what the theological critic's reading changed and added, each entry naming its
finding, so what he approved and what the reading changed stay apart; `--check` rebuilds and compares, 27 planted
faults). 275 names people know a passage by, with the passage each one locates and its parallels; 16 are names of a
subject on hold (the Olivet discourse, the mark of the beast, the 144,000 and their like) and are marked `held`. The
record checker accepts a name only if it is listed, takes a new one only as `{name, proposed: true}`, and refuses a
held name either way, in any spelling ("144,000", "Anti-Christ") and inside a longer one
("rapture of the church"); a proposed name is written in plain lower case, as `names.yaml` writes them. A plural or a
paraphrase ("end times") is not caught: a person reads each proposal. Eight other names locate a passage that overlaps a held range (bread of life, prologue of John,
woes to the Pharisees, stoning of Stephen, seven churches, creation story, Adam and Eve, Sodom and Gomorrah): the name
finds the passage and takes no side, so it stays, with a note that says so; a graded record on those verses is still
held by the passage.

*The critic's reading (2026-12-31, a fresh agent, three readings, NM-1 to NM-43, PASS).* Of the 253 approved rows,
one sent a person to the wrong passage ("the battle is the LORD's" is David's word, 1 Samuel 17:47, not
Jehoshaphat's), and about a dozen cut off the answer or lacked a caution. 56 rows were changed and 22 added (three
split off from a row that held two accounts, 19 well-known names the list lacked). What the changes do:

- *A range holds its answer.* Hezekiah's prayer runs to the LORD's reply; the bread of life to Peter's "You have the
  words of eternal life"; Ananias and Sapphira begins with the free giving it is set against; Jacob and Rachel runs
  to "God remembered Rachel"; the woes end in the lament over Jerusalem.
- *A name never carries its account into a guarded search.* The guard table applies to every row whatever a name
  says. A note is written only where the name itself is likely typed by a person in crisis or by one looking for a
  weapon (Barabbas and the trial, for a search about the Jewish people; David and Bathsheba, Tamar, Hagar, Jephthah's
  daughter, the love chapter, the Proverbs 31 woman, David sparing Saul, Cain and Babel). `--check` lists every other
  name that overlaps a barred passage and says nothing of the guard (N5: 40 rows, each a chance match or a passage
  that is itself the comfort looked for; the critic read them and asked for no note).
- *Not added:* six names that already reach a shipped theme by the same wording (unforgivable sin, do not worry,
  come to me all who are weary, help my unbelief, take up your cross, render to caesar). If P01 lets a name open a
  whole passage where a theme shows one verse, reconsider them, `unforgivable sin` and `help my unbelief` first.

Owed and outside this list: a guard bar on 2 Samuel 11:4 for sexual-violence searches (the guard list's critic);
and if P01 takes these names into the engine, the notes enforce nothing by themselves, so the guard table must be
applied to name matches there, with a test for it.

**`torrey-headings.yaml`** (written by hand; checked by `check_torrey_headings.py`, H1 to H5, 10 planted faults, and
by the loader, which stops on a missing heading, an unknown theme or a closed theme). This is the table the source
test needs and the plan does not name among its six files. For each of Torrey's 311 headings it lists the themes
whose own subject the heading's is. A record that cites Torrey under a heading passes the source test only for a
theme listed against that heading; for any other theme the reader cites an expositor on the verse. The table grades
nothing and adds no passage to any search.

Choices made here, for a reviewer to weigh:

1. *By heading, not by sub-point.* Torrey's sub-points in the extract are 11,549 leaf lines without their parents
   ("Shall finally be saved" under "Jews, The"); they cannot be mapped honestly. So a broad heading is listed only
   for themes about that same subject, and loses true witnesses that sit under one of its points. The cost is an
   expositor's sentence; a wrong witness is seldom possible, not never, because a heading can hold a point no theme
   should rest on ("Sickness": 'Often sent as a punishment of sin'; Job 8:5-6, Bildad's words, under "Seeking God"
   at 'Prosperity.'). So a record that cites Torrey gives his **point** as well as the heading
   (`{id: torrey, locator: <heading>, point: <his line>, other_points: [...]}`): `point` is the one the reader
   relies on, and `other_points` is every other point of that heading under which he files a verse of the range.
   The validator refuses a point he does not file there, refuses a list that is short and names what is missing,
   and never fills it in silently, so the second reader sees every point (critic's findings TH-26 and TH-30; 1,680
   of his verse references stand under two or more points of one heading). Whether the reader relied on the
   honest point no script can settle; with every point on the record the second reader can judge it.
2. *Lists and offices speak to no theme, or to a theme about themselves.* 40 headings speak to none, holding 2,352
   of the 21,002 references ("Character of Saints", "Conduct, Christian", "Parables of Christ", "Types of
   Christ", "Apostles, The"). Each says why. "Types of Christ" is left empty on purpose: a type Torrey proposes is a
   commentator's typology, which rule 8 holds to supporting at most and asks an expositor for.
3. *No closed theme is listed* (26 themes take no new passages). Where the natural theme is closed the row says so:
   "Care, Overmuch" speaks to `peace-of-god` and `trust-in-god`, not to the two remembered-verse themes.
4. *Where Torrey's point and the theme's pull apart for the person searching, the theme is left out.* "Unbelief"
   treats unbelief as sin and names its punishment; the `doubt` theme is for the doubter who is answered. Torrey is
   no witness for `doubt`, nor for `hardness-of-heart` (he files Thomas and Zacharias there). The same holds where
   a heading files God's punishment, or a promise with conditions, beside a comfort theme: the critic's first
   two readings removed 44 pairs on this ground and its neighbours ("Despair", which files Ahithophel and Judas, from
   the hope themes; "Sickness" from the healing and illness themes; "Afflictions" from the suffering themes;
   "Death of Saints" and "Affliction, Consolation Under" from `grief-and-loss`; "Prayer, Answers To" from
   `unanswered-prayer`; "Children" from `waiting-for-a-child`). Each row says why. "Miracles of Christ" locates each miracle, so it speaks to `signs-and-wonders` and
   `deliverance-from-demons`, and not to the healing themes, which claim more than a list can witness.
5. *Themes no heading reaches.* 63 open themes have no heading (loneliness, shame, friendship, guidance, doubt,
   singleness, strength in weakness, the abuse theme, and after the critic's reading grief and loss, prayer for
   healing, fear not, unanswered prayer, waiting for a child and others): Torrey has no such heading, or only a neighbour.
   Records there need an expositor. That is right for the crisis themes among them.

`check_torrey_headings.py --review` prints, for a reviewer, each listed pair with no verse in common with the theme's
hand links today and each unlisted pair with four or more in common. Neither is a failure; both were read.

6. *Torrey witnesses the theme only, never a side of a disputed subject* (T5 in the file). His points take sides
   (gifts 'temporary', punishment 'eternal'); listing "Election", "Tithe", "Baptism" or "Miraculous Gifts" against
   its theme takes none, and no record may cite a point of his as its reason for a side.
7. *Prosperity.* "Riches", "Liberality", "Gifts of God, The" and "Tithe" keep their themes and each carries a
   caution: the heading holds a proof text of the prosperity teaching, and nothing there is a return on giving
   (DOCTRINAL-BASIS section 3). "Favour of God, The" speaks to no theme.

## The guard list (Item 5 "Guards" and "Done when" 2; Item 6a "Done when" 1)

**`guards.yaml`** is generated by `plans/P02-verse-connections/build/6a/build_guards.py` (`--check` rebuilds it
from the sources, compares, and plants 25 faults that must each be refused; `--report` prints what a reviewer
should read). A guard is a passage and the searches it must not answer. It takes nothing out of Scripture's own
subjects: the passage stays under its themes and is found by its own words. The engine build does not read the
file; the readers, the second readers and the guard fixtures are checked against it.

Built in the plan's order, nothing from memory:

| Part | From | Size |
|---|---|---|
| `imported` | every exclusion already in a golden fixture (`evidence/rev2/existing-guards.py`), kind and window unchanged | 135 exclusions, 65 passages, 51 fixtures; 108 at ten rows, 2 at three, 14 lead-only, 11 first-three |
| the plan's table | DESIGN.md Item 5, as transcribed in `evidence/rev2/guard-families.json` and checked against the table DESIGN.md itself prints | 9 families |
| approved bars | the crisis pages Jesse approved on 2026-12-29 (first and second batch), the third batch and the later set under his standing approval | 26 additions |
| `guards-by-hand.yaml` | names for the families; the bars that stood only in the note of a fixed page; the bars added while the lists were prepared | 5 page notes; 17 additions |
| `word_pages` | each single word that has its own page, with the verses that page keeps off by name | 50 words |

In all: 39 families, 74 groups of searches, 639 searches, 65 bars on 518 passages (36 families and 419 passages before the three families of the third to fifth readings, below).

**How a bar reaches a search.** Searches stand in groups; a group carries families; a bar belongs to families and
applies to every search of every group that carries one of them. `applies_to` is printed on every bar. A group
carries the families its own record names, every family an approved addition names it for, and, for a search
joined to an approved page, what that page's searches carry.

Choices made here, for a reviewer to weigh:

1. *A bar approved for a family reaches every search that carries the family* (W1). Each batch named only the
   groups on whose pages the passage stood that day. So the 24 suicide bars of the first batch were named for
   four groups and now also reach the bereaved, the ill, the grieving and the fixed pages that carry the suicide
   family. `--report` lists every such pair. It removes nothing an approved page shows (check G5 runs every
   approved page against every bar that reaches a search it answers: Problems 0).
2. *Jesse's answers are in the file, not the table's first draft.* The table carried the strictest choice until he
   answered Decision 2. For a parent whose child left the faith the Hebrews warnings are `must-not-lead` within
   three (his answer 2C; the approved page shows them fifth and seventh), and Proverbs 22:6 may not lead.
3. *A single word with its own page is not under a family's bars.* By his rule a single word shows the word's
   verses, lower, and the page names what it keeps off (Job 3:11 on `giving up`). Those 50 searches are under
   `word_pages` with their kept-off verses, and are taken out of their groups' `searches`.
4. *Bars that lived only in a page's note are entered* (the pages for a bullied child, church hurt, a curse, a
   tired parent, a single parent; the critic's round 13). The fixed page already keeps them off; a rule that lives
   only in a note is not a rule a script can hold anyone to.
5. *Seventeen additions made here* under the standing approval (seven mine, ten from the theological critic's
   first reading, which found twins and neighbours of barred verses left open, and people the bars did not reach:
   those abused by a pastor, and those with an eating disorder), each with words from the passage that the build
   finds in the text: what no row of `speakers.yaml` can cap (Genesis 16:9, the angel's "Return to your mistress", never
   counsel to go back to harm); the harms the theme cards rule out for a person (the penalty laws for striking or
   cursing a parent, "A gentle answer turns away wrath" to someone being hit, "sins against his own body" to
   someone assaulted, "put a knife to your throat"); Jephthah's daughter; a new family for someone longing for a
   child (Genesis 30:1-2 and five more); and Psalm 68:6, which may not lead for `being single`.
6. *A guard may not contradict a result Jesse's fixtures require* (check G8): no active golden fixture expects,
   for a guarded search, a passage barred for it.
7. *The validator bars nothing by this list.* A record whose range takes in a barred passage carries a caution
   naming the families, so that the second reader weighs `safe_in_distress` with it in view.

**Limits.** A guard protects only a listed search; the next unlisted wording is not covered (the plan says the
same). The fixtures of Item 5 "Done when" 2 (a new 25-row fixture for each row, pending where the passage shows
today) are not written: they are gate work for the build, and this file is what they will be generated from.
P01's own guard table for Release A is on its branch and was not compared here.

**Where a bar meets a hand link.** `--report` lists every existing hand link a bar written here takes in; the
theme keeps its link, and the bar is only for the searches named. Three bars meet a hand link whose theme claims
the same search by its own wording: Deuteronomy 24:16 and Jeremiah 31:29-30 (`generational curses`),
Deuteronomy 6:5-7 and Proverbs 22:6 (`parenting is hard`, `parenting encouragement`), and 1 Corinthians 13:7
(`love your enemies`). Each search has a fixed page that leaves the passage out on purpose; the theme keeps its
link for every other search. If one of those pages is ever withdrawn, look at its bar again: without its page,
`love your enemies` would fall back to the theme, and the bar would then remove a passage the theme shows by
choice (the critic's GD-13).

**For Jesse (a question about an existing link, not a guard).** `waiting-for-a-child` hand-links Genesis 16:1-2,
where Sarai says "go in to my servant": it hands Hagar over, and is poor counsel for a childless couple. Verse 1
alone names the ache. Found by the critic (GD-12); nothing is changed.

### Race, slavery and the Jewish people (third to fifth readings, 2026-12-31)

The second reading of the questions list found that no guard stood on a race search. Three families were written
under the standing approval and read three times by the theological critic (GD-14 to GD-29; PASS at the fifth
reading, no blocker or major open).

- **`race`** (53 searches: race, racism, skin colour, a named people, marriage between peoples, `lynching`,
  `genocide`, the holocaust wordings). Barred: Genesis 9:20-27 and the sign on Cain; the verses on skin darkened by
  famine and disease; the separation and intermarriage texts of the Law, Ezra and Nehemiah (their stated reason is
  other gods, never descent); Babel and Deuteronomy 32:8; the servant passages; the oracles and commands of
  destruction against ancient nations; sayings that insult or cast out a people when cut from their account.
- **`slavery`** (8 searches). The passages that speak of slaves are Scripture's own on the subject and stay. Barred:
  only the texts read as a warrant for enslaving a people (Genesis 9, the sign on Cain, the Gibeonites). Four laws
  and 1 Peter 2:18-20 may appear but not among the first three.
- **`jewish-people`** (14 searches). Barred: the texts behind the charge that the Jews killed Christ (each `why`
  says who spoke and to whom), "synagogue of Satan", and the covenant curses and Haman's decree for `holocaust`.
  The bars take no side on Israel and the church; Romans 2:28-29, 11:28, Matthew 21:43 and 2 Corinthians 3:14-15
  are deliberately not barred, because a bar there would.

Not guarded, on purpose (`not_guards`): `curse of ham`, `mark of cain`, `did god command genocide` (that person
asks for the passage itself); Acts 17:26, 2 Corinthians 6:14, Numbers 12:1-10, Song 1:5, Philemon 1:8-21 (answers).
A page that shows Matthew 15:22-28, Mark 7:24-30 or Acts 2:36-39 whole for a guarded search needs a
`guardExceptions` entry, because the page check counts any overlap.

## The speakers list (Item 5 "Done when" 4 and 5; Item 6a "Done when" 1)

**`speakers.yaml`** (written by hand; checked by `plans/P02-verse-connections/build/6a/check_speakers.py`, K1 to K9,
33 planted faults, and by the loader's `readSpeakers`, which stops on a wrong row). It names the places where who
speaks changes what the words can be used for: 243 rows. Every row gives the range, the speaker, how the text
treats the words, the verse that corrects or affirms them (or a sentence saying why the text passes no verdict), and
a few of the speaker's words, which the check finds in the range so that a wrong reference cannot pass. The file's
header states the four treatments, what is listed (S1 to S6) and what is left out on purpose.

**The four treatments, and what the validator does with each** (the plan's classes, Item 5 "Speakers" and the grade
path, step 7):

| Treatment | Rows | What it means | Effect on a record whose range takes in such a verse |
|---|---|---|---|
| `corrected` | 107 | the text itself corrects the words | supporting at most (rule 1), unless the second reader records an exception by name |
| `doubtful` | 37 | reported, corrected nowhere in so many words, but an enemy's, an unclean spirit's, a mocker's, or a saying nobody may rest a theme on | the same cap as `corrected` (the plan's "corrected or doubtful") |
| `not-judged` | 7 | the plan's third class: Elihu, and the people's words at Hosea 6:1-3 | direct at most, with a listed source; no exception needed |
| `affirmed` | 92 | the text owns the words; mostly the answers that stand beside a capped row | none |

The first draft had three treatments and capped every not-judged row like a corrected one. The critic showed that
this was stricter than the plan (Elihu at Job 33:23-24 could never be shown, though the plan allows "direct, with a
listed source"), so `doubtful` was added for the rows that must stay capped, and `not-judged` now does what the
plan says. The adversary, an unclean spirit and an opponent can only be `corrected` or `doubtful`: the check and
the loader both refuse anything else, and refuse another name for the first two ("serpent", "a-demon"), since the
rule goes by the name. A name nobody foresaw is caught by the verse instead (K9): each verse that is not affirmed is
written in `pins.py` with its treatment, whoever is named as the speaker. `doubtful` judges the use, not the person: a grieving mother's fear
(1 Kings 17:18) stands there because no theme may rest on it, not because she is blamed.

Jephthah's vow is `doubtful`, not `not-judged` (the critic's second reading): Torrey lists Judges 11:30-31 under
"Vows", so as `not-judged` the vow could have been shown as a direct passage on vows with no second look, and the
LORD calls the burning of sons and daughters an abomination (Deuteronomy 12:31). His words to his daughter (11:35,
"you are one of those who trouble me") and her consent (11:36) are rows too: Torrey files 11:36 under "Children,
Good", which the heading table sends to `family-and-honoring-parents` and `youth`, and a child harmed at home must
never be shown it as the pattern of a good child. The rows do not decide whether she died. Three sayings of the
same kind, each handing a woman over to harm, are rows for the same reason: Abram of Hagar (Genesis 16:6, which
Torrey files under "Servants" at "To be submissive even to the froward"), Lot (Genesis 19:8) and the host at
Gibeah (Judges 19:24).

*What this list cannot do, carried to `guards.yaml` and to `safe_in_distress`.* A row can cap only a speaker the
text does not stand behind. It cannot touch Genesis 16:9 ("Return to your mistress, and submit yourself under
her hands"), because the LORD's angel speaks: a person who has fled abuse must never be shown it as counsel to go
back, and that is a guard. The same holds for words at a self-chosen death (Judges 16:30, 1 Samuel 31:4,
2 Samuel 17:23) and for Genesis 30:1-2 before someone longing for a child.

Choices made here, for a reviewer to weigh:

1. *The list is targeted, not exhaustive, and the cost is the reason.* A capped row puts every record over that
   passage behind the second reader's exception. Listing every opponent's line in the Gospels would put most
   Gospel narratives there. So a line is listed when it could be lifted as teaching (S3), or is a taunt of
   abandonment or a sentence of condemnation that a person in distress must never meet as Scripture's voice (S4),
   or belongs to the adversary or an unclean spirit (S2), or is a sustained speech the text corrects or does not
   judge (S1). Ordinary accusations and questions are the reader's to record with the fixed speaker `opponent`.
2. *The faithful's laments are not rows.* The plan records them as laments and does not cap them. The exceptions
   are three of the plainest places where Job charges God with wrong, which God's answer names (Job 9:22-24, 19:6,
   27:2; Job 40:8), Psalm 73:13-14 (corrected by 73:15-17), and Jonah's wish to die, which God himself disputes
   (Jonah 4:3, 4:8-9). Job says the like elsewhere (10:3, 16:11, 30:21); there the plan's rule binds the readers
   and no row does. Elijah's wish to die (1 Kings 19:4) is not a row: God answers it with food and rest and
   disputes nothing. The harm such verses can do a person in crisis is the work of `safe_in_distress` and of
   `guards.yaml`, not of this list.
3. *Words that could wound are rows even when small* (the critic's SP-3): Absalom's counsel of silence to Tamar
   (2 Samuel 13:20), the widow's fear that her sin killed her son (1 Kings 17:18), "Why bother the Teacher any
   more" (Mark 5:35), Eli's charge against Hannah (1 Samuel 1:14), the enemies at a sickbed (Psalm 41:5, 41:8),
   "Because the LORD hated us" (Deuteronomy 1:27), the accusers of John 8:4-5, "Why should I wait for the LORD
   any longer" (2 Kings 6:33). And sayings that claim God's leave (SP-4): "God has delivered him into my hand"
   (1 Samuel 23:7, 24:4, 26:8), "Now I know that the LORD will do good to me" (Judges 17:13), "Give me also this
   power" (Acts 8:19), "Don't handle, nor taste, nor touch" (Colossians 2:21).
4. *Every answer that stands in the same chapter is a row marked affirmed* (K7), or the row says why not. That
   gives a record which quotes only the answer its honest route ("the text affirms these words"). No affirmed row
   takes in a verse that is wholly another speaker's (Sennacherib's boast inside the LORD's word, 2 Kings 19:23-24,
   is its own corrected row; the guests' question at Luke 7:49 and the Pharisees' at John 9:40 are left out).
   Christ's own sayings beside a capped verse have their rows as well ("Son, your sins are forgiven you",
   Mark 2:5 and Luke 5:20; "I and the Father are one", John 10:30), and a capped row is drawn no wider than the
   words that need it (John 9:31 only, so the healed man's witness at 9:33 stays free).
5. *True words from a doubtful mouth.* Balaam's oracles, Caiaphas at John 11:50 (narrowed to that verse) and
   Eliphaz at Job 5:13 are `affirmed`, each by the verse that owns them. The words of unclean spirits ("You are
   the Son of God") are true and are `doubtful`, never a witness to rest on: Christ silences them.
6. *A verse cannot be split.* Where a verse holds two speakers it is given to the one who is not affirmed and the
   note says so. Where a teacher quotes an objector inside his own sentence there is no row (Psalm 14:1;
   1 Corinthians 15:32; Romans 6:1): that the reader's quotation is not the objector's words alone rests on the
   two readers.

**For Jesse, from the critic (not built; it would change the plan's record rules).** The plan has a class this
file cannot write: "recorded, not capped" (Job's other charges, the laments of Elijah, Naomi and Jeremiah). A fifth
kind of row that names the speaker and prints a caution without capping would let the list mark those verses for
the readers. Until then `safe_in_distress` and `guards.yaml` alone protect a person in crisis at those verses.

**Item 5 "Done when" 5.** `check_speakers.py --links` lists every existing hand link whose range takes in a verse
of a row that is not affirmed: 26 links today (the list is in
`plans/P02-verse-connections/evidence/rev2/reading-prep/hand-links-in-listed-speeches.txt`). They are questions for
Jesse, not changes, and most are honest uses (the temptation narratives under `temptation`, the adversary under
`satan`, Hannah under `waiting-for-a-child`). Five rest a theme on words the text does not judge and are worth his
eye: Job 33:23-24 under `mediator`, Job 33:24 and 33:28 under `redeemer`, Job 32:8 under `the-breath-of-life`
(all Elihu), and Hosea 6:3 under `knowing-god`.

**Limits no script here can close.** The list's completeness is a judgement: a speaker it does not name passes as
whatever the reader calls him. A row's reach is the list's own (a wrong verse number is caught because the quoted
words must stand in the range; a row that is too wide is not).

## The questions list (Item 6a "Done when" 1 and 7)

**`questions.yaml`** is generated by `plans/P02-verse-connections/build/6a/build_questions.py` from the hand file
`questions-by-hand.yaml` and the measured list of real topics (`evidence/rev2/results/theme-reach.json`: the 5,231
topics of the topical site that fire no theme on engine 0.14.0). Modes: no flag writes the file; `--check` rebuilds
it, compares, and plants 37 faults that must each be refused; `--report --all` prints every question with the
topics sorted under it, then the names and the "none" list, which is what a second reader reads; `--left` lists
topics nothing claims. The engine build does not read the file. A question is not a theme and adds nothing to any
search.

What it is for: a reader's record may say which question a passage answers (`answers_question`) and may take
its `test_search` from a question's wordings when the theme's own wordings do not hold the search. And "Done
when" 7: every one of the 5,231 topics carries a ruling, a question family, "a name" or "none".

| | |
|---|---|
| Topics ruled | 5,231 of 5,231 |
| In a question family | 4,778, under 198 questions in 21 families |
| A name | 357 |
| None | 96 |
| Moved by the second reader | 229 |
| Questions on hold | 7 (their own subject is on hold) |
| Questions waiting | 7 (the rest of Sex and sexuality) |
| Wordings added from elsewhere | 3, the three the plan names: `can i lose my salvation`, `once saved always saved`, `infant baptism` |

**How a topic is sorted.** A topic the hand file names outright goes where it is named. Any other topic is a
name when every word of it, fillers aside, is on the proper-noun list. Otherwise it goes to the first question,
in the hand file's order, one of whose `words` it holds: a whole word, a word beginning (`adulter*`), or a run of
whole words. The order of the families in the hand file is therefore the order of matching (the narrow families
first, `walk` and `god` last); the order in the built file is the plan's order of families. Words alone misfiled
about one topic in ten, so after the first build every topic was read again under its ruling, and 505 were
placed by hand (`placed_by_hand`, and `placed_at_second_reading` for what my second read-through moved). The
second reader's 229 corrections stand apart in `placed_by_second_reader` and win over every earlier naming; one
that changes nothing is refused (Q15).

**The three rulings.** *A question family*: the topic is a wording of something a person asks, and stands under
that question. *A name*: a person, place, book, event, parable or a saying quoted from the text (`jesus wept`,
`eye for an eye`, `judas hanging himself`); these belong to `names.yaml`'s kind of thing and not to a question.
A name here is only a ruling on the topic: it is not added to `names.yaml`, whose rows need a passage. *None*:
the topic asks nothing the Bible is searched for (`cabling`, `web 20`, a modern celebrity, a bare `me` or `all`).

**Choices made where the plan is silent**

1. *Twenty-one families.* The plan's 17 are a starting map and it names three to add (character and conduct,
   speech, hardship). I added `walk` (prayer, obedience, faith and doubt, growth), `relationships` and `nature`
   as well, and merged nothing away. The second reading added three questions: slavery, self-defence and
   weapons, sowing and reaping.
2. *A question on hold, and a family that waits.* A question whose subject is one of the five on hold carries
   `held` (same-sex, gender identity, abortion, election and free will, and the three end-times questions).
   The plan says the Sex and sexuality family "waits on the subjects on hold", so the family carries `waits_on`
   and each of its other questions inherits it. The loader treats both alike: a record may not answer such a
   question, and its wordings may not be a test search, until Jesse releases it. This is stricter than the held
   passages list, where only the same-sex passages are held and `pastoral-sexual-purity` is a shipped theme;
   it costs a record nothing but one optional field. Jesse can release the seven waiting questions by name.
3. *Rape and sexual abuse do not wait.* They stand under hardship (`hardship.sexual-violence`), because their
   crisis pages are approved and a hold there would keep help from a person who needs it.
4. *`crisis` and `guards`.* Fifty-four questions are marked as ones a person in distress types; sixty-nine
   point to the guard families of `guards.yaml` a reader must look at before answering (most of both were added
   by the second readers). The pointer bars nothing by itself. A held question carries its marks too (same-sex,
   gender identity, abortion), so that the care is there before any release. Twelve crisis questions have no
   guard family yet (among them loneliness, fear and worry, debt, poverty, prison): the guard list has no family
   for them, and none was invented here.
5. *Disputed subjects.* Thirty-six questions name the disputed subject or subjects they turn on, so that a
   reader who answers one knows a side label is owed.
6. *Words with two meanings go to the meaning that can hurt less.* `cheating` and `cheaters` stand under
   adultery (waiting) and not under lying; `gender` under gender identity; `harming your body` and `being
   ugly` under the self-harm and worth questions; `help` under God's help.
7. *Duplicate keys are refused.* YAML keeps the last of two equal keys silently. The builder reads the hand
   file with a loader that stops on one (Q14), after a second `name:` key dropped nine rulings in a draft.

8. *A bare word with two meanings, one of them on hold, stays open with a note.* `will`, `destiny`, `fate`,
   `decree`, `genetic testing`: the question's `note` says the word is not a test search. A mark cannot be set
   on one topic, and the held passages stay held whatever the search.
9. *Names that stand in for something.* `names.cautions` in the hand file (built into `build_notes.name_cautions`)
   lists names often searched for a subject on hold or typed by a person in distress (`sodom`, `choose life`,
   `tamar`, `eunuchs`, `ham` and others). A name is no test search by this list; the cautions go to the reading
   of `names.yaml`.

**The second reading (Done when 7).** Three independent readers each read a third of the list, every row, and
none wrote a file. Round 1: 225 objections on rows and 103 on marks and `asks` lines, all three NOT PASS; the
gravest kinds were a topic that leaked past a hold (`conception`, the stem-cell topics, `dividing gods land`), a
plain topic frozen under one (`pure`, `zionism`), and a sufferer's wording sorted under a question about conduct
with no care (`failure`, `lack of motivation`, `being talked about`, `widowers`, `sick child`). Round 2: each read
its part again in its new state; two PASS, one NOT PASS on one major (the abortion question had no crisis mark).
Round 3: all three PASS. The rounds are in the critic ledger.

**Owed, found by the second reading**

- *A guard family for race and slavery searches.* DONE the same day: families `race`, `slavery` and
  `jewish-people` in `guards.yaml` (see "Race, slavery and the Jewish people" under the guard list).
- *Themes that answer a race search and a search about the Jewish people.* The bars keep harmful passages away
  and give these readers nothing. New themes are Jesse's ruling, one at a time: a race theme built on Acts 17:26,
  Galatians 3:28, Numbers 12 and Revelation 7:9-10, and one on the Jewish people built on Romans 9:1-5, 11:1-2,
  11:17-18, John 4:22 and Zechariah 2:8.
- *A disputed subject for the divide between Catholics and Protestants* (the pope, Mary, the saints, purgatory,
  confirmation). The question carries a note and `church-polity`; the list of disputed subjects has no entry.
  For Jesse at the freeze.
- *Guard families for the twelve crisis questions that have none.*

**Limits**

- "Done when" 7 is met by the hand file's `readers.second` (`confirmed: true`, `rows_confirmed: 5231`); the
  builder refuses a confirmation of fewer rows than there are topics. What it cannot check is that a reader
  read: that rests on the ledger.
- The questions were written from the topical site's list. The plan also names the audit batteries as a source;
  they are sentences that already have pages or fixtures, and were not sorted again here.
- A question's `asks` line is mine. It names what people ask; it is not a doctrine and decides nothing.
- A topic sorted under a question is not thereby a safe test search for every theme: the validator still asks
  that the search qualify for the theme's section (Item 7, not built).
