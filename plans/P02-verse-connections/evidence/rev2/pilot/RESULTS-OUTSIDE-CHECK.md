# Outside check of 300 strong links (2027-01-01)

**Verdict: NOT PASSED.** No misuse was found. Lesser faults were far above the limit.

## What was done
- 312 links were given to two outside models (GPT first, Gemini second): 300 strong links drawn by lot from the 69
  chapters read, and 12 links known to be wrong, mixed in. Packet: `/mnt/project-files/outside-check/bible-links-to-check.md`.
  Key: `ontology/connections/pilot/checks/outside/key.json`.
- Both models caught all 12 planted links. Every misuse either reported was a planted link.
- On the 300 real links: GPT objected to 38, Gemini to 4 (2 in common), 40 in all. All were lesser faults.
- One critic ruled on each objection against the text (`objections.md`, `rulings.jsonl` in the same folder).

## Result
| | count | limit |
|---|---|---|
| Confirmed misuse | 0 | 0 |
| Lesser faults that stand | 37 of 300 (12%) | 6 (2%) |
| Objections that fell | 3 (140, 212, 260) | |

Of the 37: shown words that do not carry the theme 14; grade too high 10 (lowered to supporting); reason or
"said to" says more than the text 6; speaker or label 7. 29 change what a searcher would see; 8 are notes only.

## The rest of the strong links
The plan asks that every record of the same kind be read again. Two fresh readers read the other 124 strong links
for the same four kinds (`rest-key.json`, `rest-found.jsonl`): 53 had a fault, 8 of them lowered to supporting after
the critic ruled on 13 proposed lowerings (`rest-lower-rulings.jsonl`; it kept 5 direct). These readers were told what
to look for and were stricter than the outside models, so 53 of 124 is not comparable with 37 of 300.

Three more that those readers had set aside were settled the same day by the critic: 2 Corinthians 8:4-5 for
surrender lowered, 2 Corinthians 8:24 for loving others widened to 8:23-24, and a quotation at 1 Peter 3:15-16 split.

In all 93 records were corrected and 19 lowered. Both sets are written with 0 problems.

## What changed
- READERS-RULES Version 4, section 12: shown words must carry the theme alone; name the speaker of the shown
  words; reasons keep the text's subject; more worked cases of stated against gathered; punctuation notes.
- Speakers `crowd` and `bystander` added. An upheld outside objection and a third reader's lower grade now
  lower a record in the validator as well as at the desk.

## Limits, stated plainly
- The plan asks for the critic who rules on objections to be of another model family. Only Claude critics were
  available here. Anything the critic could not clearly refute from the text was counted as a fault.
- The two outside models agreed on 2 of 40 objections. GPT was far stricter than Gemini.
- The sample held no chapter of set H2, which is unread.
- The fixed records have not been read again by an outside model. Version 4 has not been tried on new chapters.

## Where it stands: PAUSED on Jesse's word (2027-01-01, 08:11 ET)
"Update what you need to update then pause until I tell you to begin the Bible sweep." No reading starts before he says so.

When he says begin, in this order:
1. True passages that could wound someone in a crisis. Jesse, 2027-01-01, 09:02 ET (project chat): "Keep it then warn
   me about any crisis connections, but include it in the search". Settled: they stay in their themes, stay
   searchable, and each reading ends with a list of every such connection for him. NOT settled: whether they may show
   on crisis searches; the coordinator is asking him. Until he answers, every existing crisis bar stays.
2. A test set under Version 4 (he is considering all of Matthew in place of about 8 chapters drawn by lot), then a second outside sample with planted links. Limits as
   before: no misuse, at most 2% other faults. This was recommended to him; the passage choices held, but the
   writing of the links has not yet been shown to be fixed.
3. Only on a pass, the rest of the Bible, in batches, each with its own sample.

Still to build before step 3: a desk list of verses whose words the oldest manuscripts lack; a desk warning for quotes
that open on a pronoun; the proposals the desk prints, ruled on. The cards the readers questioned are listed by
`readingDesk.ts write`.
