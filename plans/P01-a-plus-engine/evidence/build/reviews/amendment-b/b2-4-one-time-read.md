# B2.4: the one-time read of the four data files, as filed

AMENDMENT-B.md, B2 point 4: on this first release the lint cannot yet compare a page's
condition, its negatives, its own bars or the 20 measured pages with `main`. In its place both
sweep critics read the four files below, and a change to any of them after the read reopens it.
This file is what release steps 3 and 4 (`HANDOFF.md`) compare against, and what the signing
statement names. Filed by the build session; the two statements below are the critics' own words,
unshortened. Neither is to be summed up as "read whole" without its own table: both read every
entry of three files by eye (the coverage critic in a printout that shows repeated values once
and leaves the standard approval lines to a script; SA-11) and the snapshot row by row for
reference, label and source, with scores, digests and verse text compared by script.

## The hashes to compare before signing and before merging

| File | sha256 | Read at |
|---|---|---|
| `eval/registers.json` | `b3ed791e4e0c5b8f11892f7931ab05afd8cb3f01507c4f765ed8ea1ce5400024` | 6fe6138, both critics |
| `eval/baselines/pages.snapshot.json` | `4d56788e6bafa226722ca51cfb1811b383ef0a2789bf2eb83a130ed4eb69ff85` | 6fe6138 whole at `95fcf59091f972f31552326d8f81db16975c156c5d7977cc3ff033483e7c81fa`, then the four changed rows at 6e78d8f, both critics (see "Changed after the read") |
| `ontology/aliases/answers.yaml` | `3e42ad142baa17f9f96361a52d2d4910f08630674c3e7d818cbc88cdff071f2e` | 6fe6138, both critics |
| `docs/rulings/harm-register.yaml` | `76b254a311ee93b69455ebd8559c9d71e4c0a356e39d65d05d5b7b57b995fbe5` | 6fe6138 whole at `0fbb3225f37685bde0a5da9fa2b7fe3b2b294bfb2a608540e9d3f8a47b3dcd22`, then the three changed lines (see "Changed after the read") |

```sh
sha256sum eval/registers.json eval/baselines/pages.snapshot.json ontology/aliases/answers.yaml docs/rulings/harm-register.yaml
```

## Changed after the read

`docs/rulings/harm-register.yaml`, once, in answer to the read itself (findings SA-9 and SA-10 of
the coverage critic). `git diff 6fe6138 <this commit> -- docs/rulings/harm-register.yaml` is three
lines: the last sentence of `collisions` under `crisis-w-miscarriage` now says that the page of
`stillbirth` shows Ecclesiastes 6:3 and leaves Psalm 58:8 off (it said both stand there); and two
comment lines at the head say that `from` on an approved page is the approved file's own note,
kept word for word, and that the passages hold where the two do not add up. The sentence comes
from `docs/rulings/crisis-page-declarations.yaml`, which the second reader read again (round 5,
`declarations-round5.md`, sha256 c9440bc4...). The three changed lines were shown to both sweep
critics; their confirmations are in the sweep's round 3 reviews beside this file
(`sweep-b-coverage-round3.md`, `sweep-b-regression-round3.md`: both say their read holds for the
file at the new hash).

`eval/baselines/pages.snapshot.json`, once, at 6e78d8f, by B4.1 on Jesse's yes of 2026-12-31,
22:30 Eastern: the source line of four rows (`good-samaritan` Luke 10:29-37, `the-fall` Genesis
3:8-19, `i-keep-sinning` Romans 6:1-2, `give-me-strength` Philippians 4:11-13) and of their 26
verses now names the verses Torrey cites, and the four row digests follow. Both sweep critics
read the four rows by eye, compared every other field with the version they had read by script
(no other value moved), and say their read holds for the file at the new hash; their statements
are sections of `sweep-b-coverage-round4.md` and `sweep-b-regression-round4.md` beside this file.

The other two files did not change. His yes to B4.4(b) the same evening changes none of the four.
The two statements below are of round 2 and give the hashes of that commit.

---

## Statement of the coverage critic (a57df177e339e7204), as written

# B2.4: the one-time read of the four data files

Reader: sweep critic, coverage (a fresh reader, not the build session). Date: 2026-12-31. Commit read: 6fe6138.

## The files, by sha256

| File | sha256 |
|---|---|
| `eval/registers.json` | `b3ed791e4e0c5b8f11892f7931ab05afd8cb3f01507c4f765ed8ea1ce5400024` |
| `eval/baselines/pages.snapshot.json` | `95fcf59091f972f31552326d8f81db16975c156c5d7977cc3ff033483e7c81fa` |
| `docs/rulings/harm-register.yaml` | `0fbb3225f37685bde0a5da9fa2b7fe3b2b294bfb2a608540e9d3f8a47b3dcd22` |
| `ontology/aliases/answers.yaml` | `3e42ad142baa17f9f96361a52d2d4910f08630674c3e7d818cbc88cdff071f2e` |

The same four hashes stand at 88ece5a. A different hash reopens the read of that file.

## How it was read

I did not read the raw files from top to bottom. A script printed them together, page by page, for all 97 pages, and I read that printout whole. Three things were shortened in it:

- A value held by more than one file was printed once, after a script found the copies equal (searches, mode, passages, following verses, snapshot references). No copy differed.
- Reader names, source names and file hashes were printed as codes with a key at the end. I read the key.
- The standard approval line of an approved page's passages (date and page name) was compared by script with the page's record and printed only where it differed.

The script also listed any field it did not print. The word lists came out unreadable the first time, so I printed them and the following verses' theme fields again and read them.

## What was read by eye

| File | Read by eye | Not read by eye |
|---|---|---|
| `docs/rulings/harm-register.yaml` | All 97 entries: every title, subject, page note, condition, collision note, measured harm, removed result, change, passage note, declaration with its reason, theme reading and reader | Nothing, apart from the shortened values above |
| `ontology/aliases/answers.yaml` | All 97 entries: every search, declaration, passage, theme, following verse, word form, similar and opposite word with its reason, and all 233 left-off reasons, each beside the text of its verse | Nothing, apart from the shortened values above |
| `eval/registers.json` | The note, all 28 families with their 367 barred references, and all 97 entries: families, own bars, stay reasons, conditions, 152 negatives. `retired` and `changes` are empty | Nothing, apart from the shortened values above |
| `eval/baselines/pages.snapshot.json` | All 1,521 rows: reference, label and source of the row, and the labels of its verses where they differ from the row's | Scores, verse numbers and digests (script only, below). I read the rows without the full text of every verse beside them |

## What was compared by script

- **Snapshot against the full built database** (sha256 `a5b25245731f61ed0bc58acc902e120c8a1effbf12544d14d55c227662bfd5ff`): the engine ran all 502 searches. Every page equalled its snapshot in every field: reference, score, row digest, row and verse labels and sources, verse numbers and verse text digests (4,570 rows, 9,230 verses returned; 0 differences). Gate G13, run on the same database, passes: 97 entries, 502 searches, 152 negatives.
- **The 77 approved pages against the approved file each record names, found by its hash:** searches, passages in order, following verses in order, title, "from", condition, families and all 233 left-off reasons are equal. 0 differences.
- **The 28 families against the approved guard table and its approved additions:** the same references, neither more nor fewer.
- **Word labels:** at every verse labelled Shared, Similar or Opposite (885 labels), the words named stand in that verse's text. 0 exceptions.
- **Collision notes:** I searched the whole text for the word families behind 12 of the word pages and read every verse that the page neither shows nor leaves off.
- `plan-lints` against 86c59fd: pass.

## What was found

1. **SA-9, minor.** `harm-register.yaml`, `crisis-w-miscarriage`, `collisions`: it says that Psalm 58:8 and Ecclesiastes 6:3 "stand on the page of that word". Only Ecclesiastes 6:3 does. `crisis-w-stillbirth` leaves Psalm 58:8 off, with its reason. The page itself is right.
2. **SA-10, minor.** `harm-register.yaml`, the "from" line of six approved pages (`crisis-d`, `crisis-ds`, `crisis-d2`, `crisis-e4`, `crisis-f2`, `crisis-p2`) does not add up to the passages shown. It is the approved file's own wording. The passages are the approved ones.

Known before this read and still true: the condition of `crisis-d` beside Proverbs 27:12, which P02 is to reword; and the open questions B4.1 and B4.4(b).

No left-off reason is absent, plainly untrue of its verse, or at odds with the approved file. I found no condition, bar, stay or negative that the approved files, the rulings or the plan do not support, on the approved pages or on the 20 measured ones.

## Limits

- The measured harm on the 20 pages (what 0.14.0 showed, and where) was read, not measured again.
- That a left-off reason is true of its verse is a reading in this translation. It is not a judgment on whether the verse should be off.
- This read does not answer the maintainer's open questions.

---

## Statement of the regression and security critic (af03250d9407fe37a), as written

# B2.4, the one-time read: sweep critic B (regression and security)

Commit read: 6fe6138642765176da8a9a0ac0d5efdaf0569f69. The four files are the same bytes as at 88ece5a.
Finished 2026-12-31. Working copy: my own clone, tree clean.

## sha256 (ran `sha256sum` in the clone)

```
b3ed791e4e0c5b8f11892f7931ab05afd8cb3f01507c4f765ed8ea1ce5400024  eval/registers.json
95fcf59091f972f31552326d8f81db16975c156c5d7977cc3ff033483e7c81fa  eval/baselines/pages.snapshot.json
0fbb3225f37685bde0a5da9fa2b7fe3b2b294bfb2a608540e9d3f8a47b3dcd22  docs/rulings/harm-register.yaml
3e42ad142baa17f9f96361a52d2d4910f08630674c3e7d818cbc88cdff071f2e  ontology/aliases/answers.yaml
```

## What was read by eye, and what by script

| File | By eye | By script |
|---|---|---|
| `eval/registers.json` | All: 28 families, 97 entries (in round 1; the file has not changed) | Pages, passages and followers against the snapshot |
| `docs/rulings/harm-register.yaml` | All 4,229 lines: 20 measured and 77 approved records | The 77 approved records against the approved files |
| `ontology/aliases/answers.yaml` | All 6,579 lines, with every follower, word form and left-off reason | The 77 approved pages against the approved files |
| `eval/baselines/pages.snapshot.json` | Every one of the 1,521 rows on all 97 pages: page, row number, reference, label and source, and the label of each verse where the verses of a row differ. For each page the first of its searches, the rest from the register | Everything else in the file, as far as listed below |

**Not read by eye in the snapshot:** the scores, the row digests and the verse text. The file holds no verse text, only a digest of it, so no person can read it there. The JSON itself was not read line by line; a compact print of it was.

## The script comparisons (all ran)

1. Each page's rows against the register's passages, then followers, in order: 97 pages, 1,521 rows, 0 differences. No page is in one file and not in the other.
2. Every word named in a "Shared", "Similar" or "Opposite" label against the text of the verse that carries it, in a full database build: 921 words, 0 missing. All 2,846 verses exist. No verse stands twice on one page. No row is without a reason.
3. `node eval/scripts/import-crisis-pages.mjs --check`: exit 0. It rebuilds the 77 approved pages in all three source files from the frozen approved files and the declarations, and compares bytes. So the condition text of those 77 pages is the approved text, and none was lost on the way.
4. G13 replays the served pages against the snapshot, digests and scores included (round 1, full database: pass; it fails when a row, a text or a mark is changed).

The 20 measured pages have no approved file to compare with. For them the reading by eye is the only check.

## What was found

**No condition, negative, bar or measured page was found missing, weakened or contradicted beyond what B2 point 4 admits.**

Noted, none of them a weakening:

- `crisis-j11` (`docs/rulings/harm-register.yaml:2014`): the condition says that the teaching passages are shown whole and counts 1 Corinthians 7:16 among the verses on the page. The page shows 7:10-15, and Matthew 5:31-32 is not on it. The page is stricter than its description. The text is copied from an approved file, so it can change only with the next approved file.
- Machine-checked conditions exist only for `crisis-h`, `crisis-i1` and `crisis-j8`. The conditions of the other pages are prose, which this reading and the comparison with the approved files cover.
- Titus 2:11-14 carries the theme label with the narrower range on `crisis-w-addiction` (row 12) and `crisis-w-alcoholism` (row 37). That is the open question B4.4(b). On `crisis-k1` it stands without a theme; on `i-keep-sinning` it is a measured passage with the range named.
- The two pages for `grief` and `grieving` hold the same 230 passages; rows 13 to 20 differ in order. The other word pairs are identical.

## Limits

This is a reading for regression and security: is a protection missing or weakened. It is not a judgment on whether each passage suits its search. A change to any of the four files reopens the reading of that file. A "no" on B4.4(b) would change at least `answers.yaml`, `registers.json`, `harm-register.yaml` and the snapshot.
