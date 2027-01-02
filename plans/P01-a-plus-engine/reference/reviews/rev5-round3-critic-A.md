# P01 rev 5 draft c (589ec46): critic A, round 3

## 1. Verdict: NOT PASS

1 blocker, 4 majors, 5 minors. All nine round 2 defects are closed. Everything below is new in draft c, and most of it is about bringing in the approved pages.

I ran all 166 approved searches and the five bare words on v0.14.0, and the five bare words on a fixture database built in my scratch folder. I also checked every approved page against the importer rules, the base anchors, the 65 guard additions, the golden fixtures and the battery.

## 2. Round 2 defects

| Id | Status | Evidence |
|---|---|---|
| B1 (2A-1) blocker | Closed | `notAQuotation`, `quotes` never on a barred verse, one-word keys apart, long passage allowed when it is one anchor. Only Luke 15:11-32 exceeds twelve verses on the 19 pages, and it is a base anchor |
| B2 (2A-2) major | Closed | Hostile or wrongly commanding anywhere in 25; another subject only in the first five with nothing reviewed; the right-first-result safeguard |
| B3 (2A-3) major | Closed | One script: copy, ignore the gauntlet's exit code, checker judges, hash match; proved by 4.2 |
| B4 minor | Closed | Both halves of Jesse's words are quoted |
| B5 minor | Closed | Exact clause given; 6.3 and 6.4 adjusted; 6.2b addressed. New points on the text: C5, C6 |
| B6 minor | Closed | `notInFirst` and `pageQuestion` |
| B7 minor | Closed | Every golden query added to 3.3 |
| B8 minor | Closed | The `changes` line must be new against the base |
| B9 minor | Closed | "with only the context needed to read it" |

## 3. Answers to the four questions

**Q1. Clause 6.2c and the labels.** The clause is consistent with the first principle, and the third warrant is defined truthfully ("himself seen that passage on that page and approved it"). The plan then applies it where that is not true: the lead pages (C2). Nothing outside the pinned hash protects the approved file (C4). The readers' rule is not met by the approved pages as they stand (C5). "Project curation under the connection standard" is true of an approved passage. "Passage from the theme" is not fully true when the theme holds only part of the passage, and a Torrey passage does not name Torrey (C7).

**Q2. Lead pages.** The order is what Jesse asked for, and nothing can outrank the lead. A hostile match can still stand below it, and does on today's data (C3). No spelling correction happens today for any of the five on either database.

**Q3. Admission.** Sound. The crisis list is Jesse's decision and the non-crisis test is now narrow. One loose phrase in the clause: C6.

**Q4. The 19 pages.** The importer rules refuse none of them once declarations are written. 166 distinct keys, no duplicates, all reach discovery, no page has overlapping passages, all are ten passages or fewer. The conditions can be expressed: the Hebrews warnings are fourth and sixth on I1, and H holds its four judgment passages. No page shows a verse its own family's additions bar. What stops them is the golden gate (C1).

## 4. "Done when" table

| Line | Verdict |
|---|---|
| 1.1 to 1.6 | covered |
| 2.1 to 2.8 | covered |
| 2.9 | not covered: the lead pages' warrants are refused by the plan's own rule (C2) |
| 3.1 to 3.8 | covered |
| 4.1, 4.3, 4.4 | covered |
| 4.2 | not covered: G3 fails once the approved pages are in (C1) |
| 5.1, 5.2 | covered |
| 5.3 | not covered for the approved pages (C5) |
| 5.4 | not covered: the approved file is not in the repository (C4), and the pages fail G3 (C1) |
| 5.4b | not covered: it asks Jesse too little (C2, C3) |
| 5.5, 6.1 to 6.4 | covered |
| 6.5 | not covered while C1 stands |

## 5. Open defects

### C1. BLOCKER. Two active golden fixtures fail as soon as the approved pages are in
Lens: no regression, code truth. Item 3 deliverable 2; lines 4.2, 5.4, 6.5.

Evidence:
- An answer-only result has "one reason", labelled "Chosen for this search".
- `eval/golden/do-not-lose-heart-give-up-phrasings.json` (active) requires Galatians 6:9 to carry the exact label `Theme: Do not lose heart`. One of its queries is a key of page A2.
- `eval/golden/pastoral-despair-no-reason.json` (active) requires 1 Kings 19:4-8 and Matthew 11:28-30 to carry `Theme: Hope in despair`. Its only query is a key of page A.
- `corpusGolden.ts:1086-1106` compares the label exactly and fails the fixture when it is missing. So G3 fails on the fixture database and on the release database. The admission gauntlet and the new mint check then both stop.
- These fixtures also declare coverage of their themes (`corpusGolden.ts:853-885`), so they cannot simply be dropped.
- P02's check ("7 matched, 0 failures") matches my count of seven fixtures. Its result cannot include the label, because the label did not exist when it ran.
- The plan does not mention any of this.

Consequence: Release A cannot be admitted or minted with the pages Jesse approved. The likely shortcut is to loosen two despair fixtures without anyone deciding to.

Fix: decide it in the plan. Recommended: the fixtures keep their passages and their `mustNotRank` lists for these searches, and the label requirement moves to a wording of the same theme that has no page (`tempted to give up` is already in the first fixture; the second needs one chosen). Name the two fixtures, say that nothing else in them changes, and list it for Jesse. The alternative is a second reason, `Theme: <label>`, on an anchor-backed passage; that changes the label design and 3.1. Either way add a Done-when line: every golden query that is also a key is listed, with its result.

### C2. MAJOR. The `maintainer` warrant is claimed for lead pages Jesse has not seen
Lens: theological integrity, truthfulness. Item 2 deliverable 3 (sample), deliverable 5, 6.2c rule 2; line 5.4b.

Evidence:
- 6.2c rule 2 requires that he has "himself seen that passage on that page and approved it". The sample gives a bare word `maintainer: { approved: 2026-12-29, page: A2 }`. He approved A2 for A2's nine searches. None of the five bare words is among them.
- The lead pages were composed **after** his answer, from his comment. The file says so ("Decision 7 as Jesse answered it"). `being hurt` is a new selection from three pages (C, D, G2).
- The importer refuses a warrant "whose page … does not show that passage for that key", so 2.9 fails on the plan's own sample. If the importer is loosened to pass it, the record states an approval he did not give.
- 5.4b and "What needs Jesse" ask him only about the four proposed removals, not about the five pages.

Fix: lead passages take the `anchor` warrant; every lead passage of all five pages contains a base anchor whole (checked on v0.14.0). Correct the sample. Change 5.4b and Jesse's list so that he sees all five pages whole, lead and what follows, before they are imported.

### C3. MAJOR. A hostile word match can still stand on a lead page, and the gate would not notice
Lens: theological integrity, system strength. Items 1, 3 and 5.

Evidence, from today's pages after removing everything `leave` lists, approved and proposed:
- `being hurt`: Psalm 15:4 remains, the man who "keeps an oath even when it hurts". That is a harmful thing to show someone being hurt at home. Job 35:8 and Jeremiah 25:7 ("to your own hurt") remain as well.
- `not good enough`: James 2:17 remains, fourth today ("faith, if it has no works, is dead"), with Deuteronomy 9:20 ("angry enough with Aaron to destroy him").
- `worthless`: Jeremiah 6:30 remains ("rejected silver, because the LORD has rejected them"). It does not print the word; it arrives through commentary vocabulary. Jesse asked for the word study, and this is not part of it.
- `hopeless`: after the removals two results are left on v0.14.0, Acts 28:21 and Psalm 89:43. Neither prints the word. On the fixture database nothing is left except a lead passage. `mustFollow` must hold on both databases, so for this word it can only be empty.
- G13 checks only the verses someone listed. A later data change can bring in a new hostile verse and the gate still passes.

Is the design what he asked for? In order, yes. He asked for "scriptures that have words associated with that", and matches that do not hold the word are not clearly that. For `giving up` most of what follows is about giving thanks.

What the plan should require before a lead page ships:
1. The second reader reads the whole tail on both databases, not only the listed removals, and marks each verse to stay or leave.
2. Jesse sees the finished page (C2), with a question on whether matches that do not print the word should follow at all. Recommended: no.
3. The register holds the reviewed tail. G13 fails when a verse appears there that was not read. One tail per database if they differ.
4. If nothing worth showing is left (`hopeless`), the page is the lead alone, and he is told.
5. A lead search takes no spelling correction, so the tail can never be matches for a different word.

### C4. MAJOR. The approved file is not in the repository, and nothing protects it
Lens: executability, data integrity. Item 2 deliverable 5, Item 5 deliverable 3; lines 2.9 and 5.4.

Evidence:
- The importer checks `maintainer` warrants against the approved file on **every** build, CI and mint included. The file is on another branch (`claude/project-thread-mak7f4`). No "Touches" list includes a copy, and none includes `import-crisis-pages.mjs`.
- It is "pinned by sha256 in the importer's inputs". The same change can edit both the file and the hash. The lint freezes `anchors-base.json` in exactly this situation, but not this file.
- The file mixes approved and unapproved content. `leadPages` holds items marked `proposed`, and its own note still reads "Nothing here is built or admitted". A hash of the whole file therefore does not say what he approved.

Consequence: the mint fails for want of the file, or a page changed later still reads as approved by Jesse.

Fix: commit a copy holding only the 19 pages, the 65 additions and his answers, with the source commit and the document he saw. Put it in "Touches". Have the lint refuse any change to it unless a new dated approval is added. Compare it once with the document he read.

### C5. MAJOR. The approved pages do not meet the clause's own reader rule, and the manifest would say they do
Lens: theological integrity, consistency. 6.2c rules 3 and 4, the 6.4 sentence, Item 5 deliverable 5; line 5.3.

Evidence:
- P02's DESIGN.md says the second reader went through the pages twice, with "3 majors in round 2, all answered; **no third round**". `pages.json` calls itself the "third draft: revised after the second reader's two reports". So no second reader has confirmed the pages in the form Jesse approved.
- Rule 3 requires both readers to judge "the page as a whole in its order", and rule 4 says a doubted page does not ship. The manifest will say "read by two independent AI sessions". The lint checks only that two references are present, so it passes.
- Rule 3 also requires the subject of each crediting theme to be the subject of the search. On I1, Luke 15:11-32 is held by `family-reconciliation` and 2 Timothy 2:24-26 by `giving-an-answer` and `harmony-with-others`. Those are not the search's subject, though the passages may suit it well. Jesse's approval is the honest warrant there.

Consequence: either the record overstates the reading, or a strict builder drops pages he approved.

Fix: have one second reader read the 19 final pages once more, told to refute. A disagreement goes to Jesse and does not change the page. State in 6.2c that an approved page's passages take the `maintainer` warrant throughout and that the theme-subject test applies to `anchor` warrants only. Say what happens when a reader doubts a page he has approved.

### C6. Minor. Rule 1 of the clause admits more than Jesse approved
It admits a search that "belongs to a crisis family whose list of searches the maintainer has approved". A new search in that family belongs to it without being on the list. Item 5 and the plan's last limit say the list decides. Fix: "it is on a list of crisis searches the maintainer has approved".

### C7. Minor. The label is incomplete for two kinds of passage
- A Torrey passage no theme holds shows only "Project curation under the connection standard", without naming Torrey. Covenant 6 says the engine says which source names a passage.
- For a `maintainer` passage the concept is "any base anchor the passage contains". Several can apply, so the choice is not fixed. "Passage from the theme" also overstates it when the theme holds one verse of the passage, as with John 3:16-18.

Fix: "named by Torrey, <topic>" for the first. For the second, a stated choice rule and "includes a passage from the theme: …", or no theme at all.

### C8. Minor. The Torrey check is weaker than 6.2 point 1
The point requires "the entry's own point, not only its heading". The importer checks only that the topic cites the verses. The dataset covers 311 of Torrey's topics, and its own `discrepancies.json` lists 11 disagreements with a second text. Fix: the warrant names the point as well as the topic, and refuses points listed in the discrepancy or review files.

### C9. Minor. Guard groups do not fit one family per entry
In `pages.json` the approved additions apply to groups that cross families: the suicide list also covers self-hatred, and sexual violence also covers abuse at home. The register gives each entry one `family` with one `barred` list. P02 also says that for the five bare words the guard applies "as listed per search, not by family", while G13 applies the family list less `stay`. I found no conflict on v0.14.0 with the 65 additions, but the import must state how it maps them. Fix: let an entry name several guard lists; lead entries use their own list only.

### C10. Minor. Two "Touches" lists are short
Item 5 omits `eval/scripts/import-crisis-pages.mjs`. Item 3 or 5 omits the two golden fixtures if C1 is settled that way.

## 6. Final challenge
C1. The plan promises that no rule of its own refuses an approved page. The gate it makes blocking does.

## 7. Unverified
- I read only the two permitted files on the mount, so I have not seen the document Jesse read or the second reader's ledger. C5 rests on DESIGN.md's and `pages.json`'s own words.
- I ran no suite, gauntlet or source build. C1 follows from the fixture files and the comparison code.
- My reading of hostile verses in C3 is one reader's. It shows that the listed removals are not complete; it is not the final list.
- P02's older guard table (`guard-families.json`) was not checked against the pages.

## 8. Suggestions
- Show Jesse the lead pages in one short document with the tail as it would appear. That settles C2 and C3 together.
- If the lead pages take time, release without them. The plan already allows it in how it imports them, but the release order waits for them.

## 9. Scores

| Lens | Score |
|---|---|
| Intent fidelity and theological integrity | 7 |
| Code truth | 9 |
| No regression | 5 |
| Security | n/a |
| Executability and handoff | 7 |
| System strength | 7 |
| Consistency | 7 |
| Coverage | 7 |
| Top-tier result | 7 |
