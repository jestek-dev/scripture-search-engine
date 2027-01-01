# Running a reading (for the thread that runs it, not for the readers)

How the trial, the retest and the repair were run, 2026-12-31 to 2027-01-01. The standard is `READERS-RULES.md`
(Version 4). Nothing here is a ruling of Jesse's unless it is quoted.

## Jesse's words that govern it
- Standing approval, 2026-12-29: he approves the word and phrase choices on condition that "a separate critical
  subagent theologically verify every choice you're making". Do not ask him passage by passage.
- True passages unsafe in a crisis, 2027-01-01: "Keep it then warn me about any crisis connections, but include it in
  the search"; then "Yes" to keeping them off crisis searches. So: kept in the theme, searchable, barred from crisis
  searches, and listed for him with the reason.
- On hold: abortion, sexual ethics, gender identity, end times, free will. The desk marks these records `held`.

## Set up
1. `npm ci`; `npm run build:fixture --workspace pipeline`. In `pipeline/`: `npx tsx scripts/fetchSources.ts`, then
   `npx tsx scripts/readingDesk.ts cut` (the commentators' texts are git-ignored and must be fetched again).
2. Give the reading its own folder, `ontology/connections/<set>/`, with a `reader-batches.json` shaped like the
   retest's. Set `READING_DIR` to it on EVERY desk and review command, or they use `pilot`.
3. The readers' pages (`FIRST-READER.md`, `SECOND-READER.md`) name the `pilot` folder. Tell each reader the real one.
4. Every reader is a fresh agent with the model set (Opus so far), never a fork, given its page and its chapters only.
   It opens no other reader's sheet, no key, no ledger, and uses no git. The person running the reading grades nothing.

## Order of work
1. Fix the limits in writing before anyone reads.
2. First readers write sheets. About 3 to 5 chapters a reader; `check` each sheet to 0 problems.
3. `readingReview.ts blind`: papers for the second readers, with some clearly strong and clearly wrong pairs mixed in.
4. `rows`: the second readers check each row as it would be shown. Correct what they find.
5. Where only the FIRST reader said "supporting, not the main subject", a third reader grades blind in a mixed paper
   (`READERS-RULES` section 10). `RAISE.md` and `build/raise_records.py` write the raises.
6. **New, and the lesson of the outside check:** one more fresh reader goes over every central and direct link with
   section 12 alone (shown words, speaker, reason, stated or gathered). In the trial this pass found faults in 53 of
   124 links that two readers and a row check had let through.
7. The theological critic (one agent, kept throughout) rules on every lowering, raise and disagreement.
8. `merge`, then `write` to 0 problems; lock; then the miss check (`MISS-CHECK.md`, `build/miss_paper.py`) with readers
   who took no part, and the over-grading sample (at least 60). Limits: missed 1 in 5, too low 1 in 5, too high 1 in 10.
9. The outside packet: `build/outside_packet.py`. It reads `pilot` and `retest` by name, a fixed seed, 300 links and
   the old planted links: change all four. Write NEW planted links, at most one in 25, that look like the real ones.
   Never show the key. Fails on one confirmed misuse or more than 2% other faults.

## Traps
- PyYAML reads `14:9` as a number. Use `BaseLoader` on sheets.
- After a grade or range changes, the reviews must match it (`outside_fixes.py` shows how), and `write` says so if not.
- Dropping a bad source can leave a strong record with none. Run the desk after every correction.
- Readers told to look again grade a little high. Two against two is not agreement.
- `npx vitest run` takes about 5 minutes; while working run `test/readingRecords.test.ts test/readingDesk.test.ts`.
- `/mnt/project-files/` is a network mount: copy, wait ten seconds, compare.

## Not built
- A desk list of verses with words the oldest manuscripts lack (known: Mark 6:11, 10:21, 15:28, 16:9-20; 1 Peter 3:8).
  In Matthew the WEB's own footnotes and the commentators must be watched by hand.
- A desk warning for shown words that open on a pronoun. Step 6 covers it by eye.
- The desk still writes a record with `safe: no` as `rejected` ("set aside"). Jesse's answer makes it "kept, barred from
  crisis searches". The sheet holds what is needed (`safe`, `unsafe_for`, the grade), so nothing is lost: readers go on
  marking them honestly, and his list is made from those fields. Changing the status touches the validators and needs
  its own critic.

## Matthew
- Read in practice: 5, 6, 7, 24 (`pilot`), 2, 13 (`retest`). Several worked examples in the rules are from them, so they
  prove nothing. The 22 others hold 828 verses.
- What the trial readers proposed or questioned for Matthew is printed by `write` on both sets (cards for `good-works`,
  `suffering-for-christ`, `forgiving-others`, `money-and-possessions`, `obedience-to-the-word`, `prayer`; missing themes
  for Christ as King and for his rejection by his own). Not ruled on.
- Offered to Jesse, never decided: Matthew 2:13-15 as a hand-chosen verse for the abuse page.
