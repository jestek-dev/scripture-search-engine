# Final sweep, critic A: coverage, consistency, top-tier result
Range 86c59fd..45d35fb. Verdict for this part: **NOT PASS** (no blocker, 2 majors, 5 minors).

## Done when
| Lines | State | Proof |
|---|---|---|
| 1.1-1.5 | Met | Item reviews relied on; plan-lints against 86c59fd run here: pass, 7 new frozen files named |
| 2.1-2.6, 2.8, 2.9 | Met | Item reviews relied on; import-crisis-pages --check run here: 76 pages, 369 searches, up to date |
| 3.1-3.6, 3.8, 3.9 | Met but for F1 (3.6 path), known | Item reviews; own run of all 469 keys |
| 4.1, 4.2 | Met | Logs read; rows.db sha256 f5741e28... equals the committed release-check log |
| 5.1 | Met | measure-harm rerun here: 150 candidates, 96 pages, nothing out of date |
| 5.2-5.4a, 5.6 | Met | 96 pages, 469 keys, 150 negatives; answers.yaml = registers.json = engine output, row for row; report says exactly the registered searches changed |
| 6.1, 6.2 | Met | relied on |
| 6.3 | Not met: F1 (known) | relied on |
| 1.6, 2.7, 3.7, 4.3, 5.4b, 5.5, 6.4, 6.5 | RELEASE | 2.7, 3.7, 5.4b answered by the maintainer per Amendment A |
Deliverable 5.7: numbers present, second half not done (SA1). Deliverable 5.9: not prepared, not listed open (SA2).

## Defects
**SA1. Major. Coverage. Near wordings that pass the harm test were not added, and the measured size of the gap is told to nobody.**
PLAN.md Item 5 deliverable 7: near wordings "are added as queries when they pass the admission test themselves". docs/rulings/harm-measurements.json: treating-an-enemy 205 near wordings, 144 still show a barred verse, 142 in the first five; repaying-evil 60/60/60; the-wicked-get-away 36/33/24; i-keep-sinning 53/38/28. Many are ungrammatical, but run here `how to treat enemies`, `how to treat our enemies`, `how do we treat our enemies`, `how should i treat enemies`, `treating enemies` all lead with Numbers 25:17-18 (harass and strike), the reported harm itself. None is in harm-candidates.yaml, admitted or refused. Over all pages: 2,093 of 3,255 near wordings show a barred verse, 1,538 in the first five; sentence crisis pages 1,798 of 2,809, 1,276 in the first five. HANDOFF, AMENDMENT-A, changelog, CONSUMERS and the audit prompt give no number.
Consequence: one small word's difference returns the harm the release exists to remove, and the maintainer would sign without knowing how often.
Fix: add the natural near wordings of the four pages (ungrammatical ones refused as a class, in writing); send the crisis ones to the P02 thread and the maintainer; put the totals in HANDOFF, the closing report and the changelog.

**SA2. Major. Coverage / release steps. The steps merge a pull request that does not exist and that no step opens.**
HANDOFF.md step 3 tells the signer not to use the sign page's last screen (which says to open a PR); step 4 (line 54) says "Merge the pull request". GitHub has no PR for this branch and no check run on 45d35fb. The PR text must list at most ten rows closest to the line (PLAN.md:842, DOCTRINAL-BASIS.md 6.2 point 6); no such list exists, and it is not among the open proofs.
Consequence: a non-developer stops at step 4; CI (Windows, plan-lints, snapshot provenance) has never run on this branch; the short look promised by the standard is missing.
Fix: a step "open the PR (a session does this), wait for these checks, these are red and why" before step 3; write the ten rows now.

**SA3. Minor. Consistency.** crisis-page-declarations.yaml:396 says every verse where hope is lost or perishes on crisis-w-hopeless is shown or left off with its reason. Acts 16:19 ("hope of their gain was gone") and Job 11:20 are neither. The reasons are only in the P02 branch (build-word-pages.py:351, second-reader-ledger.md:245). The seventh reading asked that Acts 16:19 be named. Fix: name both, or narrow the sentence.

**SA4. Minor. Consistency. Old wording left.** eval/GAUNTLET_MACHINE_REPORT.md, new G13 section: "the whole default page of 25"; the gate compares every row (grief 236). docs/descriptor-pr-template.md section 3: a rapid push to main cancels the run "per ref"; gauntlet.yml now gives each main push its own group. pipeline/test/spellingIndex.test.ts:91 title "schema is v9" expects '10'.

**SA5. Minor. Audit prompt.** Its commands leave out `npm run build:engine`. In a fresh clone at 45d35fb `npm run typecheck` fails with TS2307 (ontologyImporter.ts:18, scripture-engine/internal). The prompt says any other red is a finding, so the outside auditor reports a false one. The sign page and gauntlet do start in a fresh clone.

**SA6. Minor. Release steps for a non-developer.** Step 1 points to "the closing report", not to OUTSIDE-AUDIT-PROMPT-release-a.md. Steps 3, 6, 7 and 8 are terminal work; step 7 sends him to a form that gives four environment variables and no command. Nothing says which steps a session can do for him; only the signature, merge, mint and tag are his.

**SA7. Minor. Record.** HANDOFF header "Waiting on Jesse, both by decision card" names two things. The log leaves more to him: the label on `hope will not be cut off` (E26), promoting a pending fixture (S4), Isaiah 54:4-6 on j1 and j3, who signs. Fix: list them, with the thirteen things the eighth reading says he must be told.

## The 96 pages
Read whole, in the engine's order, on the checked database. No passage wrong for its search, no cut that turns the meaning, no page that takes a side on a held subject. The rule for words is carried out evenly: Amendment A's counts are true (55 left off: 40 another sense, 8 critic, 2 held, 5 his), no missed form found for giving up, faint, discouraged, divorce.

## Final challenge
SA1: the harm removed for a search is still there one word away.

## Suggestions
- Tell the maintainer that k2 and j8 touch the theme Sexual purity. They take no side; the record does not mention the hold.
- crisis-w-divorce ends on a neutral law (Leviticus 22:13), crisis-w-divorced on comfort. End both on comfort.
- being-hurt shows Luke 10:19-20 (row 84) while Mark 16:18 is off on similar ground. Verse 20 tempers it; name it to him.
- The second reader offered Luke 15:21-24 for worthless and not-good-enough if the maintainer wishes. I found no answer recorded.

## Scores
Coverage 7, consistency 9, top-tier result 7 (SA1, SA2).

## Not checked
Whole suites; regression and security (the other critic); CI, mint, tag, npm, Windows; Hebrew and Greek claims in the synonym reasons; whether the maintainer was in fact told what the log says.
