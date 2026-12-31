# ontology/reading-list — preparation for the verse-by-verse reading (P02 Item 6a)

Offline working files. **The engine build reads none of this**: it reads
`ontology/concepts/` and `ontology/aliases/` only. Nothing here reaches a
search result until a later, separate admission step that Jesse approves.

| File | What it is | Built by |
|---|---|---|
| `theme-ids.json` | the themes a reader may use: 289 shipped (id, file name, label) and the six new themes Jesse agreed to (`not-shipped`). The August notes name themes by **file name**; 14 `pastoral-…` files have an id without the prefix | `build_extracts.py` |
| `extracts/hand-links.jsonl` | every hand-chosen passage of every theme file (1,821) | same |
| `extracts/august-tags.jsonl` | every chapter tag of the August rollout: 4,927 from the 65 book documents and 196 from the Genesis pilot document. 86 tags use 20 names that match no theme (kept, marked `theme: null`). 36 chapters' tag line says "none" | same |
| `extracts/sweep-candidates.jsonl` | every ADD (401), anchor candidate (2,102) and anchor candidate routed to the corpus list (145) in the 66 August sweep ledgers | same |
| `extracts/sweep-lines-not-read.txt` | lines in an anchor part of a ledger that name a verse but no theme the script could find, kept so the loss is seen (23, read by hand: none is a candidate) | same |
| `extracts/torrey-refs.jsonl` | Torrey's references as heading plus verse (20,997; five of the 21,002 point outside the text) | same |
| `extracts/wording-matches.jsonl` | themes one of whose wordings shares all its key words with a chapter's text, by the engine's own tokenizer (31,478) | `wording-matches.mts` |
| `extracts/COUNTS.json` | the counts above, so a change in a source is seen | `build_extracts.py` |
| `shortlists/<book>.json` | for each of the 1,189 chapters, every candidate a reader must rule on: 55,748 lines, median 40 a chapter, 89 at the ninetieth percentile, 268 in Psalm 119 | `build_shortlists.py` |

Scripts are in `plans/P02-verse-connections/build/6a/`. To rebuild and check:

```
python3 -I plans/P02-verse-connections/build/6a/build_extracts.py .
npx tsx plans/P02-verse-connections/build/6a/wording-matches.mts "$PWD"
python3 -I plans/P02-verse-connections/build/6a/build_shortlists.py .
python3 -I plans/P02-verse-connections/build/6a/check_shortlists.py .     # Problems: 0
```

Known limits, stated so nobody takes more from this than is there:

- A shortlist line is a **candidate**, not a connection. Many are wrong; that
  is what the reading is for.
- The sweep ledgers were written in several layouts. The script reads them by
  meaning and finds 401 ADDs where the sweeps' own totals say 400 (five of
  eight groups agree exactly; Torah 72 for 76, wisdom 38 for 37, major
  prophets 45 for 41). The plan's figure of 2,137 passage candidates was a
  critic's count with no script; this script's is 2,648 with ADDs counted.
- The six `not-shipped` themes have no theme file, so no source names them;
  a reader adds them by id.
- The check against the extracts is not yet run by CI.
