# Matthew: results of the reading (2027-01-01)

28 chapters, read verse by verse under READERS-RULES Version 4, limits fixed in `README.md` before the first reading. Nothing here reaches search: `check:reading-list-inert` passes.

## What stands
882 records: central 89, direct 285, supporting 397, not-about 11, notes on hand links 100. Of the 374 strong links, 289 are in the 22 chapters not read in practice (all but 2, 5, 6, 7, 13, 24). Desk check: Problems 0. A record shown as `rejected` with `safe_in_distress: no` is KEPT and searchable under Jesse's ruling, and barred from crisis searches.

## Limits
| Check | Result | Limit |
|---|---|---|
| Strong connection missed outright (chapters 1, 8, 14, 20, 22, 23, 25, 26) | 1 of about 102 (1%): 8:5-13 signs-and-wonders | 20% |
| Strong connection graded too low | 9 of about 102 (9%) | 20% |
| Strong link graded too high (blind sample) | 3 of 60 (5%) | 10% |
| Outside check by other model families | NOT RUN YET | no misuse, at most 2% lesser faults |

The ten low or missing ones stay as they are: 8:5-13, 8:28-34 and 14:34-36 signs-and-wonders; 14:34-36 prayer-for-healing; 14:28-31 faith; 20:20-28 humble-exaltation; 22:29-32 studying-the-word; 23:37 gods-love; 23:34-36 suffering-for-christ; 25:14-30 work-and-diligence. The lower grade stands by rule.

Of the three too high, the critic lowered two (19:3-6 godly-marriage, excluded by its card; 25:34-40 loving-others) and kept 12:31-32 forgiveness-of-sins ("every sin and blasphemy will be forgiven men"). Looking again at his own closest calls he lowered four more. He expects a strict reviewer to find a few more direct links that are one inference past the words; the 2% limit is therefore at real risk.

## Checks run
Second blind reading of every strong link; third blind reading of 47 disputed; row check against section 12 (110 fixed, 8 lowered); theological critic on all 389 (36 fixed, 14 lowered in two passes, none removed, no denial of the core faith); crisis reader on all 28 chapters (117 passages, 49 serious: `checks/crisis-list.jsonl`); miss check.

## Outside packet
`python3 plans/P02-verse-connections/build/outside_packet_book.py . matthew 2,5,6,7,13,24 ontology/connections/matthew/checks/outside/controls.json <packet.md> ontology/connections/matthew/checks/outside/key.json`: 300 links, 289 real (72 central) and 11 planted. The links must not change until both answers are in. Never show `checks/outside/` to a reviewer.

## Crisis searches against the released engine (0.14.0)
688 crisis searches from the guard table were run on the fixture build. Matthew results in the first five include 27:5 for "hang myself", 18:21-22 and 6:14-15 for "does god forgive suicide", 18:8-9 and 5:22 for "i am scared of going to hell", 12:31-32 for "have i committed the unforgivable sin". Approved answer pages cover these searches; they are live only with P01's safety release. 22:13 is barred for a mourner of a suicide but not for "am i going to hell".

## Cost
About 6.7 million tokens in helper agents, against 5 to 6 million told to Jesse.

## Lessons
- The crisis reader found 27:3-10 (Judas) unmarked under repentance and conscience after two readings: always run a reader who does nothing else.
- Section 12 papers should print the grade, so that central against direct is tested there too.
- Widening a range changes the record id: settle ranges before keys are made.
