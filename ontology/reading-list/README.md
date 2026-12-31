# ontology/reading-list — preparation for the verse-by-verse reading (P02 Item 6a)

Offline working files. **The engine build reads none of this**: it reads
`ontology/concepts/` and `ontology/aliases/` only. Nothing here reaches a
search result until a later, separate admission step that Jesse approves.
(The proof the plan asks for, two builds compared byte for byte, has not been
run yet.)

| File | What it is | Built by |
|---|---|---|
| `theme-ids.json` | the themes a reader may use: 289 shipped (id, file name, label) and the six new themes Jesse agreed to (`not-shipped`). The August notes name themes by **file name**; 14 `pastoral-…` files have an id without the prefix | `build_extracts.py` |
| `tag-aliases.json` | written by hand: for each of the 21 tag names that match no theme, the listed themes a reader should also weigh, and why. The original name always stays on the line | hand, reviewed |
| `held-marks.json` | written by hand: the themes and tag names that touch a subject on hold. Marks by passage are not made yet | hand, reviewed |
| `extracts/hand-links.jsonl` | every hand-chosen passage of every theme file (1,821) | `build_extracts.py` |
| `extracts/august-tags.jsonl` | every chapter tag of the August rollout with its reason: 4,927 from the 65 book documents and 196 from the Genesis pilot document. 86 tags use 20 names that match no theme (65 of them point to a listed theme through `tag-aliases.json`). 36 chapters' tag line says "none". 140 tags name a `pastoral-…` file (the plan's 128, plus 12 in Genesis) | same |
| `extracts/sweep-candidates.jsonl` | what the 66 August sweep ledgers said, with the ledger's verdict on each row. Changes to a chapter's tags: 401 ADDs, 13 DROPs, 1 ADD written down and not applied. Passages for a theme: proposed (2,207, of which 145 stand under a "corpus-blocked" heading because their book was not in the test text then), routed to the corpus-blocked list (540; the theme is taken from the roster row the ledger names), noted as already hand-linked (23), looked at and not proposed (119). 83 rows name a subject that is not a listed theme | same |
| `extracts/sweep-new-concepts.jsonl` | themes the sweep proposed that were not on the list then (43 rows); shown to the reader, not ruled on | same |
| `extracts/sweep-lines-not-read.txt` | items in a candidates part of a ledger that name a verse and gave no candidate (15), with the reason | same |
| `extracts/torrey-refs.jsonl` | Torrey's references as heading plus verse (21,002). Five that Torrey prints as Romans 16:25-27 are filed at Romans 14:24-26, where this text prints the doxology; three point to Acts 8:37, which this text omits, and are marked | same |
| `extracts/wording-matches.jsonl` | themes one of whose wordings has all its key words in a chapter, by the engine's own tokenizer (31,478), with the verses that hold them | `wording-matches.mts` |
| `extracts/COUNTS.json`, `SHORTLIST-LOAD.json` | the counts, so a change in a source is seen | the builders |
| `shortlists/<book>.json` | for each of the 1,189 chapters, every candidate a reader must rule on, with what each source said: 56,000 lines, median 40 a chapter, 90 at the ninetieth percentile, 270 in Psalm 119 | `build_shortlists.py` |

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

Known limits, stated so nobody takes more from this than is there:

- A shortlist line is a **candidate**, not a connection. Of the theme lines,
  28,068 rest on a word match alone
  (`strongest: wording`); a critic who read 134 of those judged about four in
  five to be no connection. They are kept because the plan asks for them, and
  the pilot will measure what they cost a reader.
- The sweep ledgers were written in several layouts and are read by meaning.
  A critic read this reader against fresh samples three times; at the third
  reading it found no proposed passage and no ADD missed in the whole file.
  The **verdict** words (routed, declined, already-anchored) are read from
  the ledger's phrasing and are less sure than the candidate itself. Every
  row is on the shortlist whatever its verdict, with the ledger's own words
  beside it; a candidate that carries a proposed weight is always read as
  proposed. A reader must not skip a line on its verdict alone.
- A sweep row's verse is what the ledger wrote; for an ADD it is every verse
  of the chapter cited in the ADD's own sentence, in the order cited.
- `tag-aliases.json` is judgement. Each line says which kind (`ledger`,
  `lexicon`, `judgement`).
- Held subjects are marked by theme and tag name only (`held-marks.json`: 32 theme lines and 28 tag lines; a theme offered in place of a held tag carries the mark too).
  Until `disputed-passages.yaml` exists, an unmarked line is not thereby
  clear, and **no book that contains a passage a held subject turns on is to
  be read** (a go-condition for the pilot). Torrey's lines quote his outline words; several stand on disputed
  ground (his "Election" headings in Romans 9, for one).
- The six `not-shipped` themes have no theme file, so only the alias table
  and a reader's own judgement bring them in.
- None of these checks is run by CI yet.
