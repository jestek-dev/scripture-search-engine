# Sweep of amendment B, coverage critic, round 2 (6fe6138)

**Verdict: PASS for everything that is built.** No blocker, no major, two new minors (SA-9, SA-10), both in record prose. No page changes. The build as a whole stays **UNVERIFIED** while B4.1 and B4.4(b) are open with the maintainer.

## Part 1: SA-1 to SA-8

I read the whole difference from 88ece5a to 6fe6138: 11 documents. The four data files are unchanged (hashes equal, ran).

| ID | Status | Evidence |
|---|---|---|
| SA-1 | Closed | `HANDOFF.md` step 3 bars the signature until B4.4(b) is answered and the B7 wording approved, and names the four Torrey rows for the release notes. The open-proofs line names B7, B1.3 and B2.4 |
| SA-2 | Closed | `jesse-answers-2026-12-31.md` lists the Titus question and the bar; its title now covers the twelfth answer |
| SA-3 | Closed | The outside reread prompt calls Titus provisional and says the pages are reread on a no |
| SA-4 | Closed in the text; the file is owed | Step 3 has the hash command and says a difference reopens the read. `b2-4-one-time-read.md` does not exist yet; `/tmp/reviews/b2-4-read-coverage.md` can be filed as it |
| SA-5 | Closed | P02's second ruling is filed, byte for byte equal to its source at 81a071a (ran). Commit 62ef488 also holds that ruling (ran) |
| SA-6 | Closed | The overtaken line is struck and explained |
| SA-7 | Accepted, no change | As the coordinator recorded |
| SA-8 | Accepted | Goes to the maintainer in the closing report, with the doubts of round 1. Still to be done there |

**New inconsistency from the edits: none that matters.** The handoff's sweep row says "nine minors, eight fixed and one recorded". Strictly, SA-7 was accepted unchanged and SA-8 is still to be told. Correct it when you next touch that row.

## Part 2: new findings

**SA-9, minor. A sentence in the record is untrue.** `docs/rulings/harm-register.yaml`, `crisis-w-miscarriage`, `collisions` (line 3815 onward) says: "Psalm 58:8 and Ecclesiastes 6:3 say "stillborn" and stand on the page of that word." `crisis-w-stillbirth` shows Ecclesiastes 6:3-5 and leaves Psalm 58:8 off as a curse; its own collision note says so. The sentence is ours, from `docs/rulings/crisis-page-declarations.yaml` (`W-miscarriage`), not from the approved file.
*Fix:* "Psalm 58:8 and Ecclesiastes 6:3 say "stillborn"; the page of that word shows Ecclesiastes 6:3 and leaves Psalm 58:8 off." Change it in the declarations file and run the importer. This changes the hash of `harm-register.yaml`, so B2.4 needs the new hash and a look at that one line.

**SA-10, minor. Six "from" lines do not add up to their pages.** The words are the approved file's, so they cannot be edited, but `crisis-c2` already carries a note for exactly this and these do not:

- `crisis-d`, `crisis-ds`: do not mention Luke 4:18-19, which is not in the theme they start from.
- `crisis-d2`: does not mention Luke 4:18-19 or Psalm 56:8.
- `crisis-e4`: says two passages of reply were added. The page adds three (Hebrews 4:15-16, Lamentations 3:21-23, Psalm 34:18), as our own declaration says. It also names two passages taken off where there are three (Jeremiah 20:7-9).
- `crisis-f2`: says Mark 3:28-30. The page shows 3:22-30.
- `crisis-p2`: says "the same without the passages about widows". The page also adds Matthew 5:4 and Psalm 56:8.

*Fix:* one line in the file's header comment, for example: "`from` is the approved file's note of where a page began. The passages listed are what was approved." It can wait for the next release. If you make it now, do it with SA-9 so that the hash changes once.

## The B2.4 read

Finished. The statement is `/tmp/reviews/b2-4-read-coverage.md`. All entries of all four files were read by eye in a page-by-page printout. Scores, verse numbers and digests were compared by script with the full built database: 502 searches, 0 differences. All 233 left-off reasons were read beside their verses; none is absent, plainly untrue or at odds with the approved file. This lifts round 1's limit on the left-off reasons.

## Doubts for the maintainer (his to weigh, not findings)

- `crisis-w-grief` and `crisis-w-grieving`, **Ezekiel 31:15**: shown for "mourn, mourning", where God makes Lebanon mourn for Pharaoh, pictured as a tree. The same pages leave off lands that mourn as another sense, and `crisis-w-giving-up` leaves this verse off as a picture. It stands low and does no harm.
- The doubts of round 1 stand as written.

## A suggestion for a later release

The same passage can carry its theme's label on one page and only "Chosen" on another. For example, Matthew 19:3-9 is "Marriage and divorce" on `crisis-j6` and only "Chosen" on `crisis-w-divorce`. Nothing shown is false, because the theme is named only where the readers confirmed it. Confirming it on the word page would make the two agree.

## Ran, read, not verified

- **Ran:** hashes; all 502 searches on the full database against the snapshot in every field; gate G13 on the full database (pass); the 77 pages and 28 families against the approved files; word labels against verse text; `plan-lints` (pass). My temporary script was removed and the clone is clean.
- **Read:** the document differences and the four data files.
- **Not verified:** CI on 6fe6138 (run 53054135430) was still in progress at my last look. The run on 88ece5a (53050554255) ended cancelled, so neither commit has a green CI run yet. I did not repeat round 1's gauntlet, typecheck, tests or mutations, because no code or data changed.
- **Still open:** B4.1, B4.4(b), B7, the cross-leg job, the outside reread, signatures, merge, mint and tag.

## Final challenge

The strongest case against shipping is unchanged from round 1: a covered search with one word added can still miss its page. That is disclosed and no worse than 0.14.0. Within this round, SA-9 matters only because the maintainer signs over this record, and a record should not say that a verse is shown when it was kept off for harm.

## Scores

Coverage **9**, consistency **9**, top-tier result **9**. Minors only.
