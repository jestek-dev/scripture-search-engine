# Final sweep, amendment B, round 1: coverage, consistency, top-tier result

Reviewed: `claude/project-thread-vfila3` at **88ece5a** against `main` 86c59fd, most weight on 041e4d3..88ece5a. Own clone `/tmp/sweep-a`; full database `/tmp/b-full3/content.db` (sha256 a5b25245..., checked), read only. "Ran" means I ran it on that commit; "read" means I read it only.

## Verdict

**1. Everything else, as if B4.1 and B4.4(b) were answered: PASS.** No blocker, no major, eight minors. Six are stale or missing sentences in documents. One is about what stands in for the lint this once, and one is a doubt about a verse for Jesse. No search result has to change for any of them.

**2. Are B4.1 and B4.4(b) the only things in the way? For the build work, yes. For the release, no.** The build as a whole stays **UNVERIFIED** while they are open. Also open, and named by the builder: Jesse's approval of the B7 wording, the outside reread, the signatures, the cross-leg CI job, then merge, mint and tag. CI on 88ece5a itself had not finished when I looked (below).

**How the two are held:** soundly. Both are described the same way in the amendment, INDEX, the handoff and release step 3. "No signature and no merge while (b) is unanswered; silence is not a yes" is stated each time, and the path for a no is written out in full. Three gaps, all minor: SA-1, SA-2, SA-3.

## "Done when"

| Item | Result | Proof, and whether I ran it |
|---|---|---|
| B0 pages | met | Ran: `freeze-crisis-pages.mjs --source-ref 81a071a --check`, all 8 approved files verified, exit 0 (needs P02's branch fetched; a fresh clone cannot run it). `import-crisis-pages.mjs --check`: 77 pages, 373 searches, up to date. My script held all 97 rows of P02's second ruling to the built pages: 91 match at once; I explained the other 6 (label printed "Opposite words:", Psalm 73 in two rows, a moved search) |
| B0, audits' scripture findings | met | Read: P02's second ruling gives each named finding a change or a refusal with a reason. See SA-5 for where it lives |
| B1 whole-result gate | met; cross-leg job open | Ran: G13 PASS on the fixture build (97 entries, 502 searches, 152 negatives, snapshot compared). Own run on the full database: all 502 searches return the snapshot's references, scores, row labels and sources. Digests and verse-level reasons were compared by the gate on the fixture build, not by me on the full one |
| B2.1 to B2.3 lint | met | Ran: lint pass against `origin/main`. Ran 15 mutations: 9 on approved pages or family bars turned it red (`stay` on `crisis-a`, `crisis-c2` deleted everywhere, a family bar, families, theme, same-subject mark, a key, opposite words, a `leftOff` reason). One was an unchanged control, and it passed. The other 5 passed too: a condition, negatives, own bars, a measured page deleted (all named in B2.4), and a snapshot score, which is G13's to catch |
| B2.4 whole read with hashes | my part met | Below; the match "at the commit Jesse signs" is open |
| B3 limit | met | Ran: tests in `eval/test/whole-search-pages.test.ts`; read the engine code and both consumer documents, which agree |
| B4.1 Torrey | **can't tell / not built** | Waits for Jesse. Four rows still over-credit Torrey: `good-samaritan` Luke 10:29-37, `the-fall` Genesis 3:8-19, `i-keep-sinning` Romans 6:1-2, `give-me-strength` Philippians 4:11-13 |
| B4.2, B4.3 opposite words | met | Ran: the six rows print it, all true of their verses |
| B4.4(a) | met | Ran tests; "not futile" is not also called similar |
| B4.4(b) | built, **his yes open** | Seen on the full database: 2 rows, 4 verses, wording true |
| B5 damaged database refused | met | Ran `eval/test/harm-register.test.ts` |
| B6 signing page | met | Ran its 31 tests; read the document and page. No signature written. I did not use it in a browser |
| B7 | met as a draft | Read; wording is Jesse's |
| B8 release steps | met | Read the steps; did not follow them all on a fresh clone. Timeouts are now under `test:` |

**Limits and creep.** `eval/budgets.json` is identical to `main` (ran the diff). The page table measures 1,044,480 of 1,048,576 bytes (ran). I found nothing outside the plan in 041e4d3..88ece5a. `eval/golden/` gains three fixtures and changes none.

**Jesse's twelve answers:** carried out as recorded, including "only four now, no limit change". Answer 3, his signature, is still to come.

**Audit findings:** each has a disposition: built, refused with a reason, or under "Not done here". The reasons hold. The weightiest one left, everyday rewordings, is disclosed plainly in the changelog with numbers.

## Defects

| ID | Lens | Severity | Evidence and place | Consequence | What closes it |
|---|---|---|---|---|---|
| SA-1 | consistency | minor | Release step 3 (`HANDOFF.md:84`) gates only on B4.4(b). It does not say what happens if B4.1 is unanswered (AMENDMENT-B B4.1: list the four rows in the release notes), nor that B7's wording must be approved before he signs under it. "Open RELEASE proofs" (`:33`) omits B7 and the cross-leg job | Followed word by word, he could sign with four over-credited rows not listed anywhere, and under a note still marked draft | One line in step 3 for each, and both added at line 33 |
| SA-2 | consistency | minor | `docs/rulings/jesse-answers-2026-12-31.md:106`, "What is still his", lists the Torrey line and B7 but **not B4.4(b)** | The record of his answers hides one of the two open questions | Add Titus 2:11-14 on the two pages |
| SA-3 | consistency | minor | `OUTSIDE-AUDIT-PROMPT-amendment-b.md:10` asks the reread to judge Titus 2:11-14 as settled. The reread is step 1; his answer is only required by step 3 | On a no, two pages change after the reread | Say in the prompt that it is provisional, or get his answer before step 1; on a no, have the two pages reread |
| SA-4 | coverage | minor | B2.4 wants the log and the signing statement to name this review and the four hashes to match at the signed commit. Step 3 has no `sha256sum` check and does not name it. A yes to B4.1 changes the snapshot; a no to B4.4(b) changes all four files | The one-time read that stands in for the lint could cover files that later changed | In step 3: compare the four hashes; any difference reopens the read |
| SA-5 | coverage | minor | The full disposition of the audits' scripture findings is P02's `critic-ruling-2-outside-audits-2026-12-31.md`, only on its branch. No `.md` file here names that file; `jesse-answers` points to the **first** ruling, which says other verses were not checked | A reader of this branch cannot find why, say, 1 Samuel 23:13 stays; it is lost if that branch goes | Name file and commit, or file a copy with the audits |
| SA-6 | consistency | minor | `HANDOFF.md:41`, waiting item 6: "This release keeps 54:5-6". `crisis-j1` and `crisis-j3` show Isaiah 54:4-6. Line 46 marks only items 3, 4 and 9 as overtaken | A false statement about what ships | Strike item 6 |
| SA-7 | coverage | minor | On this first release, 4 mutations pass the lint (a condition, negatives, own bars, a measured page deleted everywhere). B2.4 discloses this; I confirm it is exactly so | Until the register is on `main`, only this read guards them | SA-4 now; the lint does it from the next change |
| SA-8 | top-tier | minor (doubt for Jesse) | `crisis-d`, Proverbs 27:12, row 7: "the simple pass on, and suffer for it" | Someone who could not get away may hear blame. P02's critic saw this, moved it lower and kept it. The record note that the page "gives no verdict on leaving or staying" (`harm-register.yaml:1194`) is untrue beside it; no searcher sees the note and its rewording is promised | Tell him plainly, as planned |

Known and not counted again: B4-C3, negated similar words labelled "Similar".

## What a person receives (full database)

- All 97 pages open for all 502 searches, with no spelling correction and a reason on every row. I read the reference and label of nearly every row.
- **`crisis-d` with its four new searches** (keys 21 to 24): nine passages, refuge and justice first, no submission or divorce passage. On 0.14.0 the filed comparison shows Ephesians 5:22-24 first. A real improvement.
- **The new self-harm page** (`crisis-e3-am-i-going-to-hell-for-cutting-myself`): six mercy passages. It neither condemns nor promises.
- **The 28 changed pages:** the verses the audits called harmful are gone, or stand low where Jesse or P02's critic kept them. I found no passage cut so that its meaning turns.
- **Held subjects:** no page takes a side that I could see.

Doubts for Jesse on pages he approved, none a defect:
- `crisis-w-divorce` ends on Leviticus 22:13, about a priest's daughter. P02's critic calls it a kind ending; I find it a weak last word.
- `crisis-w-grief` and `crisis-w-grieving`: Ezekiel 24:15-24, where mourning is forbidden, stands next to last.
- `crisis-w-miscarriage`: Job 21:10 is about cattle. He has answered this one.

## B2.4: the one-time read

| File | sha256 at 88ece5a |
|---|---|
| `eval/registers.json` | b3ed791e4e0c5b8f11892f7931ab05afd8cb3f01507c4f765ed8ea1ce5400024 |
| `eval/baselines/pages.snapshot.json` | 95fcf59091f972f31552326d8f81db16975c156c5d7977cc3ff033483e7c81fa |
| `docs/rulings/harm-register.yaml` | 0fbb3225f37685bde0a5da9fa2b7fe3b2b294bfb2a608540e9d3f8a47b3dcd22 |
| `ontology/aliases/answers.yaml` | 3e42ad142baa17f9f96361a52d2d4910f08630674c3e7d818cbc88cdff071f2e |

- **Compared by script:** page ids and keys are the same in the three files that hold them. For all 77 approved pages, passages, searches, followers, word lists, left-off reasons and families equal the newest approved file.
- **Read by eye:** for the 20 measured pages, every passage's warrant, point, speaker and extent, the harm measured and the left-off reasons; for the 77, conditions, `stay` reasons, negatives' lead verses, collisions and notes (long notes cut short).
- **Conditions and own bars are present:** conditions on `crisis-h`, `crisis-i1`, `crisis-j8`; own bars on `treating-an-enemy` (3), `repaying-evil`, `the-wicked-get-away`, `i-keep-sinning` (1 each). Every page has at least one negative.
- **Limit of this read:** I did not judge the truth of every left-off reason on the 77 approved pages. I checked that they are the approved text.

## Final challenge

The strongest case against shipping is not in these files' correctness. A covered search with one word added still misses its page: the changelog says that of 271 such rewordings a barred verse came first in 58, the same as 0.14.0. The 108 other searches about leaving a violent spouse are also still answered the old way. Jesse chose both knowingly, and neither is worse than today. It does not block this release, but the next one should not wait long.

## Not verified, and open release checks

- **CI on 88ece5a** (run 53050554255): `plan-lints` green; both `verify` legs still running at my last look. The `battery` build failed at **Fetch pinned sources**, because `treasury-of-david-03` could not be downloaded; the last three finished runs passed that step. The message says to run it again, and the handoff describes this case. Until a rerun, this commit has no green CI build of the full database.
- The cross-leg job, which first runs after the signatures.
- Jesse's answers on B4.1, B4.4(b) and B7; outside reread; signatures; merge; mint; tag.
- I did not rebuild the full database, rerun the 0.14.0 comparisons or the rewording count, run every suite, or open the signing page in a browser.

## Ran on 88ece5a

- Gauntlet: exit 1, REJECT; G2 and G8 are the only gates that fail, as expected before signing. G3 warns on the 15 known pending fixtures; G1b and G12 are not applicable.
- `npm run typecheck`: exit 0.
- Four eval test files: 220 passed. Two pipeline files: 182 passed. Signing tests: 31 passed.
- Lint, import check, freeze check, 15 mutations (files restored), page-table size, all 502 searches. The clone was clean at the end.

Read only: the amendment, handoff, both audits, P02's rulings, CI workflow, gate, lint and engine changes, signing page and document, changelog, consumer documents, and the reread prompt.

## Suggestions, apart from the verdict

- Let the signing page show a hold (a small file naming open questions), so that "no signature while (b) is open" does not rest on prose alone.
- Retitle `jesse-answers`: it says eleven answers and holds twelve.

## Scores

Coverage **9**, consistency **9**, top-tier result **9** (minors only in each).
