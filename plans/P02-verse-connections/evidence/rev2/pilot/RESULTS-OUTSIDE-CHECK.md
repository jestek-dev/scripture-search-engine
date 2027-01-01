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

In all 90 records were corrected and 18 lowered. Both sets are written with 0 problems.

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

## What follows
The full reading does not start. The passage-to-theme choices held (no misuse); the writing of each link (quote,
speaker, reason) and about one grade in thirty did not. Version 4 needs a trial on new chapters and a second outside
sample before a verdict.
