# Sweep critic, coverage / consistency / top-tier result. Amendment B, round 4, commit 6e78d8f

Own clone `/tmp/sweep-a`. Base of this round: bdd4bd0, which I passed. Review only.

## Verdict

**PASS for the whole build, within my lenses. No blocker, no major. Two minors (SA-12, SA-13), both stale records.**
Scores: coverage 9, consistency 9, top-tier result 9.

The two build items that kept the whole UNVERIFIED are closed: B4.1 is built and right, and B4.4(b) has his yes. I know of no build item left open. The status may move to BUILT, CHECKS PENDING when the B4 critic and the regression critic also pass and the records still owed are renewed. The release checks (outside reread, two signatures, merge, mint, tag) stay open and are his.

## B2.4 statement, renewed for the page snapshot

Hashes at 6e78d8f (ran `sha256sum`):

| File | sha256 | State |
|---|---|---|
| `eval/baselines/pages.snapshot.json` | 4d56788e6bafa226722ca51cfb1811b383ef0a2789bf2eb83a130ed4eb69ff85 | changed; read again, below |
| `eval/registers.json` | b3ed791e4e0c5b8f11892f7931ab05afd8cb3f01507c4f765ed8ea1ce5400024 | as I read it |
| `docs/rulings/harm-register.yaml` | 76b254a311ee93b69455ebd8559c9d71e4c0a356e39d65d05d5b7b57b995fbe5 | as I read it |
| `ontology/aliases/answers.yaml` | 3e42ad142baa17f9f96361a52d2d4910f08630674c3e7d818cbc88cdff071f2e | as I read it |

**By eye:** the four changed rows at the new hash, each with the label and source of the row and of every verse, beside the Torrey reference in `answers.yaml`.

| Page, row | Verses | Source line now says | Torrey's reference |
|---|---|---|---|
| `good-samaritan`, row 1, Luke 10:29-37 | 9 | includes Luke 10:30-37, named in Torrey's topical textbook under: Parables of Christ | Luke 10:30-37 |
| `the-fall`, row 2, Genesis 3:8-19 | 12 | includes Genesis 3:19, … under: Fall of Man, The | Genesis 3:19 |
| `i-keep-sinning`, row 5, Romans 6:1-2 | 2 | includes Romans 6:1, … under: Grace | Romans 6:1 |
| `give-me-strength`, row 3, Philippians 4:11-13 | 3 | includes Philippians 4:13, … under: Power of Christ, The | Philippians 4:13 |

All four are true. Each keeps the label "Chosen for this search", and none now credits Torrey with a verse he does not cite.

**By script:** a field-by-field comparison of the whole old file (95fcf590…) with the new one. Page names, page order, row order, references, scores, verse ids and verse text digests are all unchanged. What changed is 34 values: 4 row digests, 4 row source lines and 26 verse source lines, all in those four rows. Nothing else in the file moved. The digests themselves were compared by script, not read.

**Statement:** my read of the page snapshot in round 2, with this reread of what changed, holds for the file at 4d56788e…. My reads of the other three files hold at the hashes above. As before, the snapshot was read row by row for reference, label and source; scores, digests and verse text were compared by script. A later change to any of the four reopens the read for that file.

## The code change (ran and read)

- **Rule (read, `engine/src/createEngine.ts`, `pageEvidence`; `engine/src/intents/concept.ts`, `pageChoiceEvidence`):** the cited verses are named whenever a Torrey-warranted passage differs from Torrey's reference. "Includes" is always true, because the importer refuses a passage that does not contain the whole of the cited verses (`pipeline/src/importers/aliasImporter.ts`, the `within` check in the Torrey branch).
- **The five equal rows are unchanged** (script): `repaying-evil` 1 Peter 3:9, `prodigal-son` Luke 15:11-32, `cannot-sleep` Psalms 4:8, `what-is-the-church` 1 Corinthians 12:27, `a-good-husband` Colossians 3:19.
- **Full database (ran):** all 502 registered searches against the new snapshot: 4,570 rows, 9,230 verses, 0 differences. The label is made at query time, so the database built before this change serves (sha256 a5b25245…).
- **Gauntlet (ran):** G13 passes (97 entries, 502 searches, 152 negatives). REJECT for G2 and G8 only, as expected before the signatures.
- **Suites (ran):** engine 199 passed; conformance 9 passed; eval 962 passed and 1 failed, the known one (`gauntlet-machine-report.test.ts`); type check exit 0; `plan-lints` pass against 86c59fd. I did not rerun the pipeline, workbench, sweep or client suites; this change does not touch their code.
- **Tests (read):** one existing expected value changed, the one he was asked about. The new test holds all nine Torrey rows of the repository's own pages to their references.
- **CI, run 53082893296 (read, not finished):** `plan-lints` green. The full-database job fetched and built, then is red at the stale descriptor, and the cross-leg job is red for want of its report. Both are expected. Linux and Windows `verify` were still running at my last look.

## Are the records true, and do they agree?

Yes, except the two minors below.

- **His answers.** I read the questions and the answer in the build thread itself. Asked 2026-12-31 16:31 Eastern, answered 22:30 Eastern: "1. Yes / 2. Sure / 3. Yes, I can sign myself". The quotation is exact in `docs/rulings/jesse-answers-2026-12-31.md` and `AMENDMENT-B.md`.
- **Answer 3 does approve the wording.** His words alone could be read as only "I can sign". But the question was whether the note may "stand as worded", with a link to its lines, so the record does not overclaim. The note's text is the same in the document and the amendment, and the same as when he was asked (ran: equal hashes). Only the COPY DRAFT comment was removed.
- **Answer 2.** The question told him that verses 13 and 14 were added, that the topic list holds only 2:11-12, and that a build rule was relaxed after his approval. "Revision 2 is approved by this answer" is fair.
- `PLAN.md`, `INDEX.md` and `AMENDMENT-B.md` give the same status. The changelog lines are true of the engine. HANDOFF step 3 is right that none of the three questions bars the signature now. The outside prompt's text on Titus and on the Torrey label is right.

| ID | Sev | Where | Finding | Fix |
|---|---|---|---|---|
| SA-12 | minor | `OUTSIDE-AUDIT-PROMPT-amendment-b.md`, "Read first" | Still describes the answers file as "the maintainer's eleven answers, and a twelfth". It now holds three more, two of which the prompt relies on. | Add "and three more at 22:30 Eastern". Do it before he pastes the prompt. |
| SA-13 | minor | `evidence/build/amendment-b/label-diff.txt`, line 3; `label-diff.mjs`, line 16 | This is the filed proof for B4 point 2 (every label difference attributed). It still says `torrey 0`, and the script says "none until built". The four rows, 26 verses, are not in it. | Run it again on the new snapshot and file it; drop "none until built". |

Not counted, as told: the HANDOFF item table, log, ledger and B2.4 file. When HANDOFF is renewed, these also still say the questions are open: the B7 row, the revision 2 row, the sweep row, the "waiting on Jesse" paragraph above the release steps, and the continuation prompt ("three questions are with Jesse"). In the B2.4 file, the paragraph "If Jesse says yes to B4.1" has to go too.

`changes` in `eval/registers.json` is still empty. I do not count that: the snapshot is new on this branch, `main` has no earlier page to compare, and the lint passes.

## Carried forward, unchanged

SA-11 is fixed in the head of the B2.4 file. SB-3 and the doubts I named before (`crisis-d` beside Proverbs 27:12; the closing and low rows on the divorce and grief pages) are with P02 or are named to Jesse. None is new, and this change does not touch them. No page takes a side on a held subject because of this change.
