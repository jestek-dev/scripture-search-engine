# B4 round 3 (commit 6e78d8f; change reviewed: d1149e0..6e78d8f; labels compared with 573c456)

## 1. Verdict: NOT PASS, for one stale proof file
B4.1's code, labels and tests pass, and B4.4(b) has Jesse's approval. B4 as a whole does not pass yet: B4.2 names a filed label comparison as its proof, and the filed one predates B4.1 and leaves out the 26 verse labels B4.1 changed (B4-C8). Regenerating that file closes it; no code needs to change. I already ran the comparison and it passes.

## 2. "Done when" and "Critic focus"
| Line | Mark | Proof (run by me unless said) |
|---|---|---|
| B4.1 four pages print the cited verses | Met | Snapshot, G13, the changed test |
| B4.1 five equal rows byte for byte as before | Met | Whole rows identical, digests included |
| B4.2 every label differing from 573c456 explained, by a filed diff | NOT MET as filed | Filed: 58 changed, torrey 0. Now: 84 changed, torrey 26, other 0 |
| B4.2 opposite words; B4.3 | Met | Relied on round 2: neither that code nor the page data changed |
| B4.4(a), B4.4(b) | Met; (b) approved 22:30 Eastern | Relied on round 2, and the tests pass again |
| Focus: every label true of its verse | Met | Section 3 |
| Focus: nothing else moved | Met | 1,517 of 1,521 rows identical; the other 4 differ only in this label and the row digest |

## 3. The four rows, for truth
Each cited range is in the Torrey dataset under the heading printed, and lies inside the passage shown. Every verse of each row carries the same line.
- `good-samaritan` Luke 10:29-37: "includes Luke 10:30-37 ... under: Parables of Christ". True (point "Good Samaritan").
- `the-fall` Genesis 3:8-19: "includes Genesis 3:19 ... under: Fall of Man, The". True (point "Condemnation to labour and sorrow"). Torrey also cites 3:8, 10, 11, 12, 15 and 16 under that heading, on other points. The label names only the citation the record rests on, so it credits him with less than he says, never more.
- `i-keep-sinning` Romans 6:1-2: "includes Romans 6:1 ... under: Grace". True (point "Not to be abused").
- `give-me-strength` Philippians 4:11-13: "includes Philippians 4:13 ... under: Power of Christ, The". True (point "Strengthened by"). Verses 11-12, on contentment, are no longer credited to him.

The five equal rows are unchanged: 1 Peter 3:9, Luke 15:11-32, Psalms 4:8, 1 Corinthians 12:27, Colossians 3:19.

## 4. Does the new test fail when the code is undone? Not by itself
The new test ("credits Torrey, on the repository's own pages...") reads the committed snapshot and never calls the engine.
| What I undid | New test | Other tests |
|---|---|---|
| Both engine files | stays green | 3 fail: the changed Luke 6:27-28 expectation, and two in `harm-register.test.ts`, which run the real engine against the snapshot |
| The snapshot only | fails | not run |
| Engine always prints "includes", even where equal | stays green | 2 fail, in `harm-register.test.ts` |

Together they hold the behaviour: the new test ties the snapshot to the record, and G13's tests tie the engine to the snapshot. So this is not a defect, but the new test should not be described as failing when the code is undone.

## 5. Findings
**B4-C8, major, evidence. The filed label comparison no longer describes the build.**
- Evidence: `evidence/build/amendment-b/label-diff.txt` was last written at c97ecab. Lines 2-3: "2698 same, 58 changed", "torrey 0". At 6e78d8f the same scripts give "2672 same, 84 changed, 90 added, 64 removed" and "opposite 5, theme-follower 4, theme-chosen 4, words 1, torrey 26, row 44, other 0", exit 0. 26 is the verses of the four rows: 9, 12, 2 and 3. The header of `label-diff.mjs` still says "B4.1; none until built".
- Why major: it is the PASS proof B4.2 names, and the brief makes a line not met at least a major. Nothing a searcher sees is affected.
- Consequence: whoever signs is pointed to a record that says B4.1 changed nothing.
- Fix: run `label-dump.mts` and `label-diff.mjs` again, commit the output, and correct the header line. My output is at `/tmp/reviews/b4-round3-label-diff.txt`; the new file should match it.

**B4-C9, minor, records. HANDOFF.md says both that the three questions are open and that they are answered.**
- Evidence: release step 3 says all three are answered. The tables above it still say otherwise: line 25 (B4.1 and B4.4(b) wait for Jesse), line 28 (B7's wording is COPY DRAFT), the amendment row ("No signature and no merge while it is unanswered"), line 31 (the sweep row), the open RELEASE proofs (B7), and the "Since amendment B ... waiting on Jesse" paragraph.
- Consequence: the next session could hold the signature back, or ask Jesse again.
- Fix: update those lines with the result of this round.

## 6. Earlier findings
- B4-C1: fixed in round 2; its file is now out of date, which I track as B4-C8.
- B4-C2, B4-C4, B4-C5, B4-C6: still fixed; no relevant code changed.
- B4-C3: open, minor, accepted for this release as before.
- B4-C7: fixed. The changelog now limits the sentence to passages that name a theme and gives the two exceptions. The new Torrey sentence there is also true.
- B4-D1: closed by Jesse's yes. One expected value changed, exactly as the amendment words it; no other expectation changed in this commit.

The record texts agree with his words as you gave them to me. I have not seen his message itself.

## 7. Final challenge
B4-C8. Nothing else.

## 8. Open, not blocking B4
- **B2.4's one-time read is reopened for `pages.snapshot.json`.** The review holds sha256 95fcf590...; the file is now 4d56788e... Its own text expects this on a yes to B4.1. The reread is only these four rows, and the new hash must be filed before he signs.
- G2 and G8 wait for the signatures. CI on Windows was not seen by me.

## 9. Suggestion
Give the new test one line that asks the engine for an equal Torrey row, so the "equal" case is also held outside `harm-register.test.ts`.

## 10. Scores
Plan adherence 7 (B4.2's named proof). Intent fidelity 10. Correctness and no regression 9 (B4-C3 only). Security 10. Evidence 7. System strength 10. Visual n/a.
With B4-C8 fixed I would give PASS, with plan adherence 10 and evidence 10, or 9 if B4-C9 is still open.

## Commands and results
- Worktree of 6e78d8f at /tmp/crit-b4r3; `npm ci` twice, `npm run build:engine`, `npm run build:fixture --workspace pipeline`.
- Eval `whole-search-pages` and `harm-register`: 84 passed. Engine suite: 199 passed. `npm run typecheck`: exit 0.
- `npm run gauntlet`: REJECT for G2 and G8 only. G13 PASS: 97 entries, 502 searches, 152 negatives, every search returns the rows of its page in the snapshot.
- Three mutations, each reverted (section 4).
- `label-dump.mts` on the new build, compared with my round 2 dump of 573c456.
- Nothing sent to an outside service except `npm ci`'s downloads of the locked packages. No repository file changed.
