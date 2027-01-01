# Sweep critic B (REGRESSION and SECURITY), round 4

Build: 6e78d8fe13a0793ab59179d4af378be58f167104, read as the diff from bdd4bd0. "Ran" = in my own clones under /tmp; "read" = read only.

## Verdict

**Build as a whole: PASS** in my lenses. B4.1 is built and does only what it says. B4.4(b) and the B7 wording are recorded as answered. Nothing is open as a build item here. No blocker, no major. One new minor (SB-4, stale status text); SB-3 stays open by agreement.

Two conditions on that sentence:
- **Jesse's answers of 22:30 Eastern I know only from the coordinator and from `docs/rulings/jesse-answers-2026-12-31.md`.** I cannot confirm them myself.
- The B4 critic and the other sweep critic give their own verdicts on B4.1. Mine does not stand in for theirs.

PASS is not "ready to merge": the release steps (outside reread, signatures, merge, re-mint, tag) are all still to come.

## (a) Regression: only four source lines moved

Ran: engine bdd4bd0 against engine 6e78d8f, both on `/tmp/b-full3/content.db` (sha256 a5b25245..., the file of round 1). Every field of every answer was compared.

| Searches | Compared | Different |
|---|---|---|
| Registered | 514 | 26: every search of the four pages (7, 2, 10, 7) |
| Unregistered (audit list, near wordings, negatives) | 2,739 | **0** |
| `themes`, `related`, `passage` calls | 21 | 0 |

The 26 differ in 154 places. All 154 are the source text of a reason on the named row or its verses, and each is exactly the old text with `includes <verses>, ` put in. No order, score, reference, reason or other label differs.

- **The cited verses are right.** `answers.yaml` holds Luke 10:30-37, Genesis 3:19, Romans 6:1 and Philippians 4:13. The importer refuses a range Torrey does not cite, and one that is not wholly inside the passage (read), so "includes" cannot become untrue.
- **The code (read):** the new branch acts only when the warrant is Torrey and the range differs. Theme labels take the same path as before. The database is unchanged, so no fingerprint moves.
- **The tests hold it (ran).** With the old engine code put back, `whole-search-pages` fails 1 of 41 and G13 fails on exactly four entries. With the new code: `whole-search-pages` and `harm-register` 84 of 84. One existing expected value changed, the one put to Jesse; one test was added.
- Also ran: `plan-lints` pass, import check up to date, gauntlet REJECT for G2 and G8 only, G13 passes (97 entries, 502 searches, 152 negatives). I did not run the whole suites, as asked.

## B2.4, the one-time read: statement renewed for 6e78d8f

Sweep critic B (regression and security). sha256 at 6e78d8fe13a0793ab59179d4af378be58f167104, ran:

```
b3ed791e4e0c5b8f11892f7931ab05afd8cb3f01507c4f765ed8ea1ce5400024  eval/registers.json
4d56788e6bafa226722ca51cfb1811b383ef0a2789bf2eb83a130ed4eb69ff85  eval/baselines/pages.snapshot.json
76b254a311ee93b69455ebd8559c9d71e4c0a356e39d65d05d5b7b57b995fbe5  docs/rulings/harm-register.yaml
3e42ad142baa17f9f96361a52d2d4910f08630674c3e7d818cbc88cdff071f2e  ontology/aliases/answers.yaml
```

- **`eval/registers.json`, `docs/rulings/harm-register.yaml`, `ontology/aliases/answers.yaml`: unchanged** since my round 3 confirmation. My reading holds.
- **`eval/baselines/pages.snapshot.json`: read again for what changed.** A script compared the two versions row by row: 97 pages in the same order, 1,521 rows, 1,517 of them identical. I read the four changed rows by eye, for reference, label and source:

| Page, row | Passage | Source line now ends |
|---|---|---|
| `good-samaritan`, 1 | Luke 10:29-37 | includes Luke 10:30-37, named in Torrey's topical textbook under: Parables of Christ |
| `the-fall`, 2 | Genesis 3:8-19 | includes Genesis 3:19, named in Torrey's topical textbook under: Fall of Man, The |
| `i-keep-sinning`, 5 | Romans 6:1-2 | includes Romans 6:1, named in Torrey's topical textbook under: Grace |
| `give-me-strength`, 3 | Philippians 4:11-13 | includes Philippians 4:13, named in Torrey's topical textbook under: Power of Christ, The |

- By script: in those rows only that text (on the row and on each of its verses) and the row digest differ. Scores, verse lists and verse-text digests are the same.
- The other 1,517 rows rest on my reading at 6fe6138, with the table and limits stated there (`b2-4-read-regression.md`). This statement adds to it and does not replace it.
- **Found:** no condition, negative, bar or measured page missing, weakened or contradicted beyond what B2 point 4 admits. The four new lines say less than the old ones claimed, and are true.

A change to any of the four files reopens the reading of that file.

## (c) Removing the bars from release step 3: right

- All three bars were conditions on answers. With the answers given, keeping them would be false. The B4.1 fallback (list the four rows in the release notes) is moot, because those rows are now correct.
- **Nothing protective went with them.** Still there: the four hashes after the regeneration on the commit to be signed, the rule that a difference reopens the read, one signing per date, and the three things his statement must name. Step 1 still says the outside reread is settled before step 3. `AMENDMENT-B.md` still says a sweep critic's finding on B4.1 is settled before he signs.
- Step 4 became stronger: it compares with the reading as it stood at the signed commit.
- In the governance note only the draft comment was removed; the wording of the exception is unchanged (read).
- At 6e78d8f the head of `b2-4-one-time-read.md` still gives the old snapshot hash, so step 3 would stop, as it should. It must be renewed before he signs.

## Findings

**SB-4. Minor. Regression (release record against itself). `plans/P01-a-plus-engine/HANDOFF.md`.**
- Evidence (read): step 3 says the three questions are answered. Other current-status text says they are not: line 25 (B4 waits for his yes), 28 (B7 is COPY DRAFT), 30 (revision 2 AWAITING APPROVAL, no signature and no merge), 31 (build UNVERIFIED), 33 (B7 open), and the continuation prompt at 169, changed in this same range ("three questions are with Jesse ... nothing is signed or merged before he answers"). The log has no entry for the 22:30 answers.
- Consequence: a session started from that prompt would ask him again or hold the release. It errs to the safe side, so minor.
- Closes it: update those lines and add the log entry, in the commit that files this round. Older log entries stay as they are.

**SB-3. Minor, open by agreement.** `crisis-j11` condition text; closes with the next approved file.

## CI as I read it (`gh api`, nothing re-run)

- **53059087761 (bdd4bd0):** cancelled by the next push.
- **53060738511 (d1149e0):** finished in the expected shape before signing. `plan-lints` green; both byte-for-byte snapshot steps green on Linux and Windows; the build stops at the stale descriptor.
- **53082893296 (6e78d8f): not finished.** `plan-lints` green; the build is red at the stale descriptor, as expected. Linux and Windows are still in their unit tests. **The page snapshot changed in this commit, so its byte-for-byte step must be seen green on both systems before anyone signs.**

## Not verifiable by me

The maintainer's answers at their source; the battery on the final artifact (after the re-mint).

## Scores

Regression 9 (SB-3, SB-4). Security 10.
