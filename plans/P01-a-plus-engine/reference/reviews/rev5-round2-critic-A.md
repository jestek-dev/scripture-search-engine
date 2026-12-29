# P01 rev 5 draft b (d384fd6): critic A, round 2

## 1. Verdict: NOT PASS

1 blocker, 2 majors, 6 minors. Draft b is much stronger: 15 of the 18 round 1 defects are closed, two are lowered and one (A3) is still open in narrower form. What fails now is new. Two importer rules refuse crisis pages the plan must carry, the admission test still cannot be applied the same way twice, and the mint step cannot succeed as written.

## 2. Answers to the four questions

### Q1. Clause 6.2c and existing anchors only
**Faithful in substance, but the quotation is cut.** Restricting pages to connections already here is a narrower and safer reading of the first principle, and putting the amendment to Jesse is right. But plan lines 38-40 say that requiring an outside source "is not what Jesse asked". His words in `CLAUDE.md` include "Use the resources for connections and trusted sources", directly before "Build off the connections already made", and "that you will add" where the plan puts "…". He asked for both (B4).

**Can such a page still mislead? Yes, and the plan shows it.** Lamentations 3:64-66 is itself a non-vote anchor of `vengeance`, and the importer would accept it on the page for `repay evil for evil`. Only the readers stop it: rule (iii), the barred list and the refuting second reader. That process fits the risk, together with the outside audit (5.5).

**Conflicts in section 6 that the plan does not name** (B5): 6.3 says every record carries a source id from the closed list and an exact locator. 6.4 says the manifest must state that rows are "named by the outside source it credits". 6.2b sends a curated wording back through 6.2a when its first three passages change, which an answer page does to `repay evil for evil`. An answer row meets none of these as written.

### Q2. The admission test and "barred"
Part (c) is fixed. Parts (a) and (b) are not yet usable (B2).

### Q3. Can existing anchors answer the known candidates? Yes, all four
Non-vote anchors on v0.14.0. The pages below show feasibility; they are not proposed rows.

| Candidate | Leads today with | Anchors that exist | Result |
|---|---|---|---|
| How to treat enemies | Numbers 25:17-18 | `loving-others` Matthew 5:44-45; `kindness` Luke 6:35 and `mercy` Luke 6:36; `vengeance` Romans 12:19-21; `gloating-over-downfall` Proverbs 24:17-18 | A sound page is possible |
| `repay evil for evil`, and `do not repay evil for evil` | Lamentations 3:64-66 | `vengeance`: Romans 12:19-21 (shown from 12:17), 1 Thessalonians 5:15, Proverbs 20:22, Matthew 5:38-39 | Sound, with `replacesTheme`. 1 Peter 3:9 has no anchor, so it is absent |
| Hating enemies | Depends on wording: Matthew 5:43 alone, which stops at "hate your enemy", or Job 27:7 | As the first row | A sound page is possible. The page must show 5:43 with 5:44 |
| `the wicked get away with it` | Psalm 139:19 | `prosperity-of-the-wicked`: Psalm 73:3, 73:12, 73:16-17, 73:26 and 37:35-36 | Sound if Psalm 73 is shown as far as its turn (for example 73:12-20) and 37:35-36 with 37:37. It needs `replacesTheme` |

None ends as "no page in Release A". The exact Romans wording `repay no one evil for evil` already leads with Romans 12:17; its fault is Lamentations second.

### Q4. Release order and Item 4
The order is now right against `mint-artifact.yml`, `release.yml` and the runbook. Putting the check inside the mint is the right place. The step itself does not work as written (B3).

## 3. Round 1 defects

| Id | Status | Evidence |
|---|---|---|
| A1 blocker | Lowered to minor, now B5 | Editorial credit goes through a declared amendment; closed anchor list; whole anchor inside the passage; label names the theme. Section 6 conflicts remain |
| A2 blocker | Closed | Lines 121-143 match the workflows: sign, merge, mint, descriptor PR, tag |
| A3 major | Still open, narrower, now B2 | Part (c) has its family limit; the candidate list and the "removes" field exist; "barred" does not decide cases |
| A4 major | Closed as a design | The check is in the mint, before upload. The fault in how it runs is B3 |
| A5 major | Closed | Structured record; lint checks fields and two different readers (1.3, 5.3) |
| A6 major | Closed | `virgin-birth` is named; the base build is the comparison; the G3 failure is recorded |
| A7 major | Closed | Ordered page of 25 with reasons, first position changed |
| A8 major | Closed | No outside credit in Release A |
| A9 major | Closed | `stale` block and 90 days in Item 3 deliverable 6 |
| A10 to A15, A17, A18 | Closed | Each is in the text |
| A16 minor | Lowered, now B6 | Differences are stated; the page conditions cannot all be expressed |

## 4. "Done when" table

| Line | Verdict |
|---|---|
| 1.1 to 1.6 | covered |
| 2.1, 2.2, 2.4 to 2.7 | covered |
| 2.3 | not covered: it would prove rules that refuse required pages (B1) |
| 3.1, 3.2, 3.4 to 3.7 | covered |
| 3.3 | covered once the search set is corrected (B7) |
| 4.1, 4.3 | covered |
| 4.2 | covered for the checker; the gauntlet command alone ends red even on a good build (B3) |
| 4.4 | not covered: a mint cannot pass the step as written (B3) |
| 5.1 | not covered: the test gives no determinate answer (B2) |
| 5.2, 5.3, 5.5 | covered |
| 5.4 | not covered: decided pages are refused by the importer (B1) |
| 6.1 to 6.5 | covered |

## 5. Open defects

### B1. BLOCKER. Two importer rules refuse crisis pages the plan must carry, and one would put the harmful verse first
Lens: theological integrity, executability. Item 2 deliverable 5, lines 300-308.

**(a) The quotation rule.** A key whose words occur as a run in any verse must declare `quotes`, and its first passage must contain that verse. I compared the searches named in P02's Items 4 and 5 with the text of v0.14.0:
- One of the two existing suicide-family theme wordings for which P02 requires a row because of a barred verse occurs as a run in Psalm 56:6, about enemies. The rule makes Psalm 56:6 lead the page of a person in the suicide family. No non-vote anchor covers Psalm 56:6, so the row is refused outright.
- `giving up`, on P02's candidate list, occurs in Job 11:20, Zophar's hostile line. That is the verse it leads with today and the reason it is listed. The rule demands that same verse first. It has no anchor either.
- Any one-word key whose word is printed anywhere in the Bible is caught too (`rejection`: 3 verses).

**(b) The twelve-verse cap.** An anchor must be shown whole, and a passage may not exceed twelve verses. Luke 15:11-32 (`family-reconciliation`) is 22 verses, so it can never be used. Jesse's answer 2C (2026-12-29) names Luke 15 as the pattern for the page for a grieving parent.

Consequence: 5.4 cannot be met, and it holds up signing and the tag. A builder who satisfies the rule literally leads a distressed person with a hostile verse.

Fix: for (a), keep the protection but drop the forced lead. A key that is a run in a verse needs either `quotes` with that verse first, or `notAQuotation: <reference>` with a reason, agreed by both readers and kept in the record. Never allow `quotes` to name a barred verse. For (b), allow a passage longer than twelve verses when it equals the anchor exactly. Add both to 2.3 as cases that must be **accepted**.

### B2. MAJOR. The definition of "barred" still does not decide who gets a page
Lens: theological integrity, provability. Item 5 deliverable 1. Continues A3.

Evidence:
- The third limb is "plainly about another subject while standing where an answer would". Part (a) applies it "anywhere on its first page of 25". Whether position 18 is "where an answer would" stand is not said. If it is, almost every search qualifies, since word matches fill the lower page.
- Part (b) needs a barred verse in the first five, so everything it admits is already admitted by (a). It does nothing. In P02 it was a separate test for "plainly wrong" verses.
- The first limb is unclear too. `vengeance is mine`, which the ledger lists as a good negative, has Lamentations 3:64-66 at position 8 of its page (my run). That is the verse barred for `repay evil for evil`. Is it barred there? If so, (a) admits a search that leads with exactly the right verse, and its page of right results is replaced.

Consequence: 5.1 cannot be checked by a later reader, and "the admission test is narrow" (line 84) is not true as written.

Fix: split the terms. **Barred**: hostile to the searcher, or a command wrong for them to follow; it counts anywhere in 25. **Plainly wrong**: about another subject; it counts only in the first five and only when no reviewed passage is on the page. That is P02's test and gives (b) its purpose. Add for non-crisis searches: when the first result is already right, (a) admits only if both readers record why losing the page's right results is worth it.

### B3. MAJOR. The mint step cannot succeed as written
Lens: code truth, executability. Item 4 deliverable 2.

Evidence:
- `--release-database` accepts one path only, `workbench/.artifact/content.db` (`gauntletMachineReport.ts`, `resolveGauntletTarget`), and refuses links. The mint builds `pipeline/output/content.db` (`mint-artifact.yml`, attest and upload steps). The gauntlet refuses the bytes where they are.
- On a release database the gauntlet's own exit is 1 whenever G2 or G8 rejects, which the plan expects (deliverable 1). The battery job works only because that one step has `continue-on-error: true` (`gauntlet.yml:498-508`). The plan says "the gauntlet … then the checker. A failure stops the mint". Taken literally, every mint stops.
- 4.4 is RELEASE class, so this is found on the day of the mint.

Fix: say that the step copies the built file to `workbench/.artifact/content.db`, removes any old report, tolerates the gauntlet's exit code on that step alone, and lets the checker decide. Then confirm that the uploaded file has the hash the report names. Prove it in 4.2 by running the same script the workflow calls, from the mint's output path.

### B4. Minor. Jesse's words are cut in a way that changes them
Lines 38-40, and the same claim behind item 1 of "What needs Jesse". See Q1. Fix: quote him in full, and give the real reason: outside credits cannot be checked while the Torrey file is missing, so Release A uses only the second half of what he asked. This should be right before he is asked to approve 6.2c.

### B5. Minor. 6.2c leaves 6.3, 6.4 and 6.2b contradicting it
Item 2 deliverables 7 and 8. See Q1. The plan also gives a summary of the clause and not its text, though the text is what Jesse approves. Rule (ii) says "held before the page was written", which is looser than the plan's own closed list. Fix: put the exact clause in the plan; amend 6.3 (the record may name the anchor), 6.4 (what the manifest says for answer pages) and 6.2b (the page read stands in for 6.2a) in the same change; tie (ii) to `anchors-base.json`.

### B6. Minor. `conditions` cannot hold all three of Jesse's page conditions
Lines 161, 167-168 and 605. The only form is `mustInclude` with `withinTop`. 2A also bars the "cut it off" sayings (use `barred`). 2C puts the Hebrews warnings "below the first three", which needs a `mustNotLead` or `notWithinTop` form. 2B ("neither condemns nor promises") is a reader's judgment no field can check. Fix: add the second form, and record 2B as a named question the second reader answers.

### B7. Minor. The audit set does not contain every golden query
Line 453. `queries-all.txt` lacks 21 golden searches (I compared them ignoring case). Those I listed are all reference-shaped, such as `John 3 16-17`, `3 16` and `plans 29 11`. That is the branch Item 3 edits. Fix: have the script add every golden query, and correct the sentence.

### B8. Minor. An old `changes` line can cover a new change
Lines 201-203. The lint fails only when a changed entry "has no `changes` line". After one honest change the entry always has one, so later weakening passes. Fix: require a `changes` line that the base commit does not have.

### B9. Minor. The added verses are a new claim
Line 35 says a row re-presents an existing connection "and nothing else". The cap allows eleven verses to be added around a one-verse anchor. In the plan's sample, Matthew 5:43-48 adds four to an anchor of two. The per-verse reason and the readers handle it; the sentence overstates it. Fix: "an existing connection, with the context needed to read it".

## 6. Final challenge
B1. The rule was added on a round 1 suggestion to protect people who type a verse. On known crisis searches it does the opposite.

## 7. Unverified
- I started no build, suite or gauntlet. Critic B's source build (51 seconds) and the three virgin-birth changes are taken from the ledger.
- P02's crisis rows are not here, so I tested the importer rules only against the searches its text names.
- Whether each crisis family has enough existing anchors was not surveyed. For 2C the anchors exist (Hebrews 6:4-6, Hebrews 10:26-27, Luke 15:11-32), and for 2A John 3:16 does.
- Branch protection settings.

## 8. Suggestions
- For `the wicked get away with it`, removing one stray phrase match costs a page of right results. Record that trade.
- Ask the outside auditor (5.5) to judge each admission as well as each page.

## 9. Scores

| Lens | Score |
|---|---|
| Intent fidelity and theological integrity | 5 |
| Code truth | 7 |
| No regression | 9 |
| Security | n/a |
| Executability and handoff | 5 |
| System strength | 7 |
| Consistency | 9 |
| Coverage | 7 |
| Top-tier result | 7 |
