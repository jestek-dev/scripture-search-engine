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

## The outside check, through the repository (2027-01-02; replaces step 9 above)

Jesse, 01-01: "Through the skill, your report will automatically get pushed to the repo and a prompt will be given
with location and instructions." The reviewers (Codex, Google) have repository access, so they are pointed at a
folder, not handed a paste.

**Layout.** `docs/reviews/REVIEWER-GUIDE.md` (what to look for, their own sweep for what is missing, the answer
format) and `docs/reviews/THEMES.md` serve every book. Each book and round has `docs/reviews/<set>/round-<n>/`:
`links.md`, `all-links.md`, `text.md`, `README.md`, and the reviewers' `review-<name>.md`.

**Sealed, outside GitHub:** `/mnt/project-files/reading-sealed/<set>/round-<n>/` holds `controls.json` (the planted
wrong links, written new for every round, at most one in 25) and `key.json`. For a NEW book the records themselves
stay off GitHub until the reviews are in: commit locally, and after every stage save
`git bundle create /mnt/project-files/reading-sealed/<set>/work.bundle origin/main..HEAD`. Push only the review
folder (build it, then commit it alone on a clean branch from `origin/main`). Matthew's records were already pushed,
so its round 2 rests on the guide's "open nothing else" and on the reviewer's own statement.

**Publish.** `python3 plans/P02-verse-connections/build/review_folder.py . <set> <Book> <practice chapters or -> <n> <sealed dir>`,
commit `docs/reviews/`, push, and give Jesse the prompt (fill in the branch, book and round):

> In the repository jestek-dev/scripture-search-engine, on branch `<branch>`, read `docs/reviews/REVIEWER-GUIDE.md`
> and do both jobs it describes for `docs/reviews/<set>/round-<n>/`. Open nothing else in the repository. Save your
> answer there as `review-<your name>.md`, or give me the text.

**Process** (when Jesse says the reviews are in; they may be on `main` or pasted):
1. `python3 plans/P02-verse-connections/build/review_score.py . <set> <n> <sealed dir> /tmp/score`. A reviewer who
   missed more than 1 planted link in 10, stopped early, or opened other files is reported and not counted.
2. A fresh critic (an agent who took no part, ideally not told which model objected) rules every objection in
   `objections.md` from the text: upheld, partly or rejected; misuse or lesser; the exact fix. Then every case in
   `sweep.md`: a real miss, too low, or neither.
3. Limits: one confirmed misuse fails; more than 2% lesser faults fails. On a fail, the critic also reads the
   look-alikes of each upheld fault, and fresh readers re-read every other strong link for the same kinds.
4. Apply the fixes with `readingPatch.ts`, `check`, `merge`, `write` to 0 problems. A separate critic then checks
   every changed record (`build` a paper of the changed fields with the text). Tests, type check, inert check.
5. Write `RESULTS-OUTSIDE-CHECK.md` in the set, refresh Jesse's crisis list (`build/crisis_list.py`), commit, push,
   and report: pass or not, the counts, what changed, what is not proven. Another round needs NEW planted links.

**Lessons the first Matthew round taught**
- One "affirmed" for several speakers was the main cause (12 of 25 faults): use `treated_each`.
- Fulfilment quotations ("spoken through the prophet") name the prophet, and God where the words are his.
- Crisis marks go by verse range, not by theme.
- Lengthening shown words brings in new speakers: run `check` after every quote change.
- Google found 1 of 25 lesser faults; do not count a pass on one reviewer's silence.
- Inside checks passed (1%, 9%, 5%) while about 82 of 374 strong links held a lesser fault. Inside checks measure
  grades, not notes. Run step 6 of the order of work (the section-12 re-read) on EVERY strong link before publishing.
