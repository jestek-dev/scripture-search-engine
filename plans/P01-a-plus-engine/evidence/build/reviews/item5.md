# Critic review, P01 Item 5 "The rows" (HEAD 7151a93)

## Verdict: NOT PASS
One blocker, three majors, five minors. What ships for each crisis search is exactly what was approved, and the import cannot drop a passage in silence. Three things stop the pass: gate G13 is red on the fixture database that CI uses while the evidence says it is not, two rows on crisis word pages, and a false statement in the amendment.

## Defects

| ID | Severity | Lens | Evidence | Consequence | Fix |
|---|---|---|---|---|---|
| H1 | Blocker | Evidence, correctness | `evidence/build/item5-gates.txt:3` says "Only G2 and G8 fail, as at the baseline". Line 18 of the same file: "G13-harm-register: fail: 12 of 96 registered entries fail (14 finding(s))". The machine report `eval/.runs/item5.json` holds the 14 findings: all `negative-lead`. The negatives' `mustLead` verses were set from the source build, and the fixture database leads with another verse: `hope in god` must lead with Psalms 43:5, leads with 42:5 (crisis-a2, its split page, w-hopeless, w-depression, w-depressed); `my god my god why have you forsaken me` Mark 15:34 / Matthew 27:46 (e2); `rachel weeping for her children` Matthew 2:18 / Jeremiah 31:15 (k6, n1); `this is my beloved son` (i2); `let the little children come to me` (n3); `he gives his beloved sleep` Psalms 127:2 / 132:4 (cannot-sleep); `worthless physicians` Job 13:4 / Mark 5:26 (w-worthless); `my son who was dead is alive` Luke 15:24 / Romans 7:2-3 (k6, n1). PLAN.md Item 1 says "every entry is checked in full on every database. There is no deferred state", and "Any failing entry fails the gate, and `--pending-debt-ok` does not soften it". `.github/workflows/gauntlet.yml:110` runs this gauntlet with `--require-admit`. | The admission job stays red after G2 and G8 are signed, so the branch cannot merge green. Nobody is told: HANDOFF does not mention it either. A gate that is always red also hides a real failure of a page. | Choose for each negative a search and a verse that lead on both databases (most have an equal parallel; `my son was dead and is alive again` already works), or let `mustLead` hold several right verses with their reason and a test. Run G13 on both databases, correct line 3 of the evidence, log it in HANDOFF. |
| H2 | Major | Theology, searcher's safety | `ontology/aliases/answers.yaml`, crisis-w-being-hurt; `eval/registers.json` follows, row 98 of 148. Mark 16:18 alone, from mid-sentence: "they will take up serpents; and if they drink any deadly thing, it will in no way hurt them ...". The page's families include suicide and self-harm. The verse is barred for the family `illness-and-dying`. The P01 second reader said last, "drinking poison without hurt" (`item5-second-reader.md:385`). P02's ledger has no ruling on it, and P02's list of verses named to Jesse (DESIGN.md:4046) does not hold it. | A person at risk reads that swallowing something deadly does no hurt. Verse 17, which says these are signs, is cut off. The verse also touches a disputed matter (signs, §4). Proverbs 20:30 was left off this same page for far less. | Send to P02: leave it off with the harm as the reason, as for Proverbs 20:30, and tell Jesse. If he wants it, show 16:15-18 whole and near the end. |
| H3 | Major | Theology, held subject, disclosure | crisis-w-giving-up, row 67 of 68: Romans 1:24-28 (families self-harm, self-hatred, suicide). Verses 26-27 are on sexual relations between women and between men, ending "the due penalty of their error". PLAN.md: "The held subjects (sexual ethics, ...): no row on them". P02's DESIGN.md:2487-2491 names Romans 1:26-27 as a passage to hold back. The ledger (line 218) sent 1 Corinthians 6:9-11 to Jesse because it "opens on a held subject and takes no side, as Romans 1:24-28", but Romans itself is in no list of what he was told that I found. | A person who types "giving up" in despair, and to whom those verses speak, reads this as God giving them up. It stands directly before the closing row. The maintainer has not been asked about a held subject on a suicide-family page. | Send to P02 and Jesse. Recommended: leave verses 24-28 off with that reason until he answers. The words of God "giving up" people already stand in Acts 7:42. |
| H4 | Major | Intent, authority | AMENDMENT-A.md:62-65: "On the four word pages of the first batch five verses are left off, and he chose all five himself". Today those four pages leave off 1 + 41 + 2 + 18 = 62. He chose five of them. The rest are "another sense" or critic's choices. On `giving up` ten are "the heart failing from shock, dread or grief, which is not giving up", while the page's own reason for the synonym `faint` is "to stop because the heart fails". | Leaving verses off is the very thing he objected to. The governing document gives him a wrong count and a wrong author for it. "Another sense" of a word is a fair ground, but the ten verses come close to "it does not fit the meaning", which the amendment forbids. | State the true counts by page, who chose them, and "another sense of the word" as a named ground. Reword the reason for `faint`, or show those ten low. Tell Jesse in one line. |
| H5 | Minor | Evidence | HANDOFF.md, entry of 02:05: he "is to be told so plainly" (6.2c wording, line 5.4b). AMENDMENT-A.md: "He has been told so and can have it back." | One of the two is not true on its date. | Give the message and time, or say it is still to do. |
| H6 | Minor | Evidence | `docs/rulings/harm-candidates.yaml:797,801,805,809` reject `heaven`, `anger`, `laziness`, `greed` because "A word's page is shown whole to the maintainer first (docs/DOCTRINAL-BASIS.md 6.2c)". The current 6.2c no longer says so. | The recorded reason is not so. | "Belongs with the word pages (P02)". |
| H7 | Minor | Evidence | The `collisions` note of crisis-w-raped: "Genesis 34:2 tells of the same act in other words and is not [shown]". Judges 19:25 tells it too, and Deuteronomy 22:28-29 may. | The record reads as complete and is not. | Name them. |
| H8 | Minor | Consistency | crisis-w-being-hurt shows Jeremiah 30:14 ("I have wounded you with the wound of an enemy ... because your sins were increased", row 131) and leaves off 30:12 (Jesse) and 30:15 ("the same oracle and the same kind"). The ledger rules it "hard, not off", without this comparison. | Someone hurt at home reads God as the one who wounds because of their sins. | P02 to rule again beside 30:15. |
| H9 | Minor | Records | crisis-j7, j11 and n5 still say "Decision for Jesse" in their conditions, and j6 "(new passage: Jesse to approve)", though he approved. They are frozen word for word. | The record reads as open. | A `note` in the declarations; do not change the frozen files. |

## "Done when"

| Line | Result | How I checked |
|---|---|---|
| 5.1 | Met | Ran `measure-harm.mjs`: 150 candidates, 96 pages, no FAIL, exit 0. Read the candidates: 100 admitted, 33 not, 17 to P02. None of the 20 pages is on a held subject. |
| 5.2 | Met as worded (source build); see H1 for the fixture database | Ran the gate's own code on `/tmp/p01-base/rows.db`: "96 registered entries, 469 searches and 150 negatives hold". G12, G3 and the checker: read the committed log, not run again. G3 has the same 6 cases, 534 fixtures and pending list as the base log. G8 degrades 5 probes on both. |
| 5.3 | Met | `node .github/scripts/plan-lints.mjs`: pass, exit 0. |
| 5.4 | Met | `freeze-crisis-pages.mjs --source-ref 87313fa --check` and `import-crisis-pages.mjs --check` pass. My own comparison, not using the importer: 76 standing pages, 369 searches, keys, families, and every row in order as the engine returns it: 0 differences. My own scan of the text for every word form and synonym: every verse is shown or named as left off on all 17 word pages. |
| 5.4a | Met | Read the refuting read of the 19 pages: 0 serious, 12 minor. HANDOFF says no doubt is left open; I did not trace each one. |
| 5.6 | Met | Report: 1,696 searches, 471 changed (spellings of 469 keys), none unregistered. The other report shows only the three virgin-birth searches. |
| 5.4b | RELEASE, open | His standing approval stands in for "seen whole by him". H2 and H3 should reach him first. |
| 5.5 | RELEASE, open | Needs a reader from another model family. |

## Other checks
- The lint fails on each change I tried on a copy: a follower dropped from the rows, two followers swapped, a passage dropped from both rows and register, a frozen file changed.
- Tests run: `fixed-page-scripts` 31 passed, `plan-lints` 73 passed. The first includes "left the repository as it writes it", so CI does hold the import.
- The 20 pages, all read whole: no hostile verse, no wrong sense, no promise not given, no disputed matter decided. 72 warrants: the 64 anchors are held by the named theme, stand whole inside the passage and are not crowd votes. All 8 Torrey points exist and cite the verse (the parables topic is spelled "Parables of Christ, The" there).
- Every `removes` statement of the 20 records was compared with the old engine's results. All positions are right.
- Crisis pages read whole: all `only` pages and all 17 word pages, except that `grieving` was read as `grief` (same rows, other order). Apart from H2, H3 and H8 nothing I would stop.
- Innocent searches: 72 searches run, five of them keys, the rest near wordings, among them `give up the ghost`, `giving up sin`, `worthless idols`, `bill of divorce`, `the fall of jericho`, `church hurt`. None opened a page wrongly. The one-word keys (`relapse`, `cancer`, `hospice`) fit any person who types them.
- Authority: "I approve these and all future decisions ... scripture - word/phrase connections", with a separate critic, fairly covers which verses stand on which page, and so 5.4b. Using it to widen the warrant in 6.2c is a longer step: that is a rule, not a connection. It is disclosed and reversible, so I do not count it as a defect. It should be put to him in one plain sentence. It does not reach a held subject (H3).

## Scores
Plan 5 (H1). Intent 7 (H4). Correctness 5 (H1). Theology and searcher's safety 7 (H2, H3). Security 10. Evidence 5 (H1). Strength of the build 9.

## Final challenge
What would hurt most if I am wrong? A verse on a suicide-family page. I read those pages whole; H2 and H3 are the two I would not defend to a family. Could H1 be only paperwork? No: the job runs with `--require-admit`, and the plan says a G13 failure is not softened.

## Suggestions
- S1: record the speaker on Job 5:18 (`being hurt`), as was done for Job 8:13.
- S2: Proverbs 27:6 ("the wounds of a friend are faithful", row 122 of `being hurt`) can be turned on an abused reader; ask P02.
- S3: Habakkuk 1:13, Romans 6:17 and Ephesians 5:25-29 begin or end mid-sentence.
- S4: `assurance-forgiveness-query` is pending and now passes; the gate asks to promote it.

## Not checked
- Pending with you: the takeover check and the full suites.
- I did not run `checkReleaseDatabase.mjs` whole, rebuild the database, or run the fixture gauntlet again. H1 rests on your committed file and its machine report.
- Not run: `whole-search-pages`, `harm-register` and `answerPages` tests.
- What Jesse was told in chat about Mark 16:18, Romans 1:24-28 and 6.2c. I searched the repository, P02's DESIGN and ledger only.
- CI itself.
- The last lines of the left-off list on `suicide`.
