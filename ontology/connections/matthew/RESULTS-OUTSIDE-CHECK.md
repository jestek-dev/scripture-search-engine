# Matthew: the outside check (2027-01-01)

**NOT PASSED.** Limit: no misuse, and at most 2% lesser faults (5 of 289). Found: no misuse, one missing crisis protection, 24 lesser faults (25 of 289, 8.7%). The trial had 37 of 300 (12%).

Reviews: `checks/outside/codex-review.md` (GPT-6) and `google-review.md` (Gemini). Each objection was ruled from the text by a fresh critic who knew nothing of the work (Claude, not another family): `checks/outside/rulings.jsonl`.

| | Codex | Google |
|---|---|---|
| Planted wrong links caught | 11 of 11 | 11 of 11 |
| Objections to real links | 31 | 1 |
| Upheld whole or in part | 24 | 1 |

- **The 25:** 12 speaker labels, 4 notes, 2 in a sample search or a theme description, 3 graded one step too high (4:1-4 studying-the-word; 16:13-17 and 17:1-5 deity-of-christ), 3 with shown words cut short (11:27-28 knowing-god; 22:1-14; 26:59-63), 1 missing protection. Seven (2.4%) change what a searcher could see.
- **Missing protection:** 27:33-54 the-cross. The crisis reader had listed 27:34-50, but its marks were applied theme by theme and it had not named the-cross. Every other link was searched by verse range: only 11:27-28 (two links) also held a listed range, and the critic keeps those open because Jesus' invitation stands in them. 27:33-54 is now marked; nothing else has been changed yet.
- **Rejected:** 59, 108, 134, 236, 264, 289, 290.
- **The critic also read 51 similar links that nobody flagged:** 8 more lesser faults. The other 200 or so have not been read again.
- **Main cause:** a record has one value for "the text affirms these words", so a charge Jesus refutes reads as affirmed beside his answer. It needs one value for each speaker.
- **Google's review is weak evidence on lesser faults:** it found one of the 25. Both reviewers also had the crisis warning list. The key was on GitHub; both say they did not look.

## What was done about it (2027-01-02)

Jesse, 01-01: "fix what you need to from the Matthew report".

- **All 33 rulings applied** (the 25 and the critic's 8), as `checks/outside/rulings.jsonl` words them.
- **The cause fixed in the desk:** a record can now give one verdict for each speaker (`treated_each` on the sheet,
  `speakers_treated` in the record), and the desk refuses a record where an opponent speaks beside others under one
  "affirmed". That rule caught 9 Matthew records and 2 in the trial set (Mark 14:61-62); all corrected.
  `READERS-RULES` section 12a.
- **Every other strong link read again** (291 links, four fresh readers, section 12 and 12a only):
  57 more lesser faults, no misuse. 21 speaker labels (mostly "spoken through the prophet" under `narrator` alone),
  11 shown words, 13 grades, 8 crisis marks, 3 reasons, 1 note. Findings: `checks/reread/found-*.jsonl`.
  The critic ruled the 17 unsure grade and crisis findings (`checks/reread/unsure-rulings.jsonl`): 4 applied, 13 kept.
- **Applied from the re-reading:** every speaker, shown-words and reason fix; lowered to supporting 2:13-15
  gods-protection, 10:37 loving-god, 20:1-16 grace-not-earned, 24:44-51 hell, 25:34-40 generosity; new crisis bars on
  both 23:13 links (spiritual despair) and 26:36-42 surrender-to-god (abuse); one more barred search on 26:36-44 prayer.
  Not applied: the note on 9:10-13 repentance that some words are absent from the oldest manuscripts stays, by the
  standing rule that such links say so.
- **Now:** 89 central, 276 direct, 406 supporting; Problems 0; tests 273 passed; no search result changes.
- **Not proven:** the fixed set has not been to an outside reviewer again. Against the 2% limit the honest reading is
  that Matthew's first pass held about 82 lesser faults in 374 strong links (25 + 57), found only because outside
  reviewers and a separate re-reading looked. A second outside check of the fixed set is the proof.
- **Every correction checked by a separate critic** (77 changed records, `checks/reread/critic-on-corrections.jsonl`):
  68 sound, 9 not; 7 corrected as ruled. Two left: 26:3-16 betrayal keeps `opponent` for Judas, since the pinned
  speaker list does not name him at 26:14-16 (the reason names him); 10:37 loving-god stays supporting, because two
  critics disagree and the lower grade stands.

## Round 2 (2027-01-02): NOT PASSED (3.9%, limit 2%), no misuse

- Codex read all 293, caught 11 of 11 planted, and objected to 33 real links. A fresh critic ruled: 11 stand (9 whole,
  2 in part), 22 rejected, **no misuse** (`checks/outside/round-2-codex-rulings.jsonl`). 11 of 282 is 3.9%: **over the
  2% limit, so round 2 does not pass**, and Google's review (below) does not change that. Round 1 was 8.7%. Ten of the 11 are speaker labels or
  verdicts; one is a reason that did not name a disputed reading (26:63-64 second-coming). None is a wrong theme.
- Its 20 sweep cases: 18 "missing" ones were already linked by hand (the list it was given left those out; fixed).
  Two are graded too low in the critic's view: 14:34-36 prayer-for-healing and 10:21 betrayal.
- Applied: 9 of the 11, and the same faults in 6 look-alikes (Scripture quoted with only `christ` named; wise men,
  scribes and the centurion called `crowd`).
- **Gemini** read all 293, caught 11 of 11 planted, and objected to NO real link, where the critic upheld 11 of Codex's.
  As in round 1 it is good on gross misuse and weak evidence on small faults. Its 20 sweep cases: 18 already linked by
  hand (it read the list before that was fixed); 28:18-20 discipleship is ruled out on that theme's card on purpose
  (the verses are linked to baptism, trinity and nations-and-peoples); 20:1-16 grace-not-earned is graded too low.
- **Too-low grades, settled by a fresh blind reader** (11 pairs, strong and weak mixed): 20:1-16 grace-not-earned and
  10:37 loving-god go back to direct (both original readers, the blind reader and an outside reviewer or critic agree;
  the single re-reader who lowered them is outvoted). 14:34-36 prayer-for-healing and 10:21 betrayal were also called
  strong, but section 10 allows a raise only for a passage safe in a crisis, and neither is: supporting stands.
- **Judas** (27:3-10, 26:3-16): left as they are. The reviewed speaker list calls his words at 27:4 doubtful on purpose,
  "remorse the text reports without calling it repentance", and the more careful verdict stands; the reasons name him.
- **No true gap was found** by either reviewer's sweep: of 40 cases, no main teaching of Matthew was missing.
