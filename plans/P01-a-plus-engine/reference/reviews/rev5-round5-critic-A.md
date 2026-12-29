# Critic A, round 5: P01 rev 5 draft e (81e2d90)

**Verdict: PASS.** No blockers, no majors, three new minors. None needs another round.

**Scores.** Intent/theology 9 · code truth 9 · no regression 10 · executability 9 · system strength 10 · consistency 9 · coverage 10 · handoff 9 · top-tier 9.

## Round 4 defects
| Id | Status | Evidence |
|---|---|---|
| D1 / 4A-1 major | Closed | Item 2 deliverable 1 stores warrant kind, concept, range and locator apart from `theme_concept`; 2.2 puts every new column in the fingerprint. Item 3 deliverable 2 reads the theme reason from `concept_anchors` by theme and exact range through `dedupeConceptAnchors`, which merges two sources as today. Every label can now be built from stored data and 3.1 tests each case. Two details remain (E1, E2). |
| D2 / 4A-2 | Closed | Exception gone from rule 3; a rejected label a fixture requires goes to Jesse. |
| D3 / 4A-3 | Closed | 5.4 holds only pages with no open doubt; held pages named and RELEASE; `readers` includes the 5.4a reader. |
| D4 / 4A-4 | Closed | 5.4b re-runs 2.9, 3.9, 5.2, 5.6 before signing. |
| D5 / 4A-5 | Closed | "What needs Jesse" item 4. Its figures hold: 25 results less leads of 10, 8, 8 and 7 gives 15, 17, 17, 18; `hopeless` leaves 2 on v0.14.0. |
| D6 / 4A-6 | Closed, but one word is wrong (E1) | |
| D7 / 4A-7 | Closed | Must list. |

## Done-when table
All lines 1.1-1.6, 2.1-2.9, 3.1-3.9, 4.1-4.3, 5.1-5.6 and 6.1-6.5 are covered by a deliverable and carry a fitting class.

## New defects
**E1, minor: the theme's line would not come first.** "What needs Jesse" item 2 says it is shown first. Item 3 sends both reasons through the existing budget step, which sorts by points, then family, then label (`engine/src/ranking/budgets.ts:229-233`). The page's reason has strength 1 and both use family `concept_anchor`, so it is first whenever the anchor weighs less than 1; at weight 1 the tie falls to the label, and "Chosen" sorts before "Theme". Of the 139 approved passage uses that equal a base anchor, 97 have weights below 1 and the other 42 tie, so the theme line would never be first. Consequence: Jesse approves an order the build does not give. No gate fails: the fixtures check that the label is present, not its place. Closes it: state the order in Item 3 deliverable 2 and test it in 3.1, or drop "first" from the ask. I recommend theme first, set after the budget step.

**E2, minor: one label case names a theme the readers did not confirm.** Clause rule 3 says that where a result names a theme, both readers confirm its subject. The label for an `anchor` warrant with "a theme the readers did not name" still prints "; includes … from the theme: …". The statement is true, but under the clause as worded that result needs the confirmation they withheld. Closes it: say the confirmation covers `warrant_concept` too whenever the label prints it, or print the plain label when they do not confirm it.

**E3, minor: stale wording.** 2.4 says "an `answer` row without a credit" (now a warrant); release step 2 says "the two labels are approved" (now the full set in item 2); the `changes` description in Item 1 deliverable 1 lists four fields while the lint covers nine and the family lists; the spelling test's `'9'` is on line 92, not 91. Closes it: edit the words.

## Last consistency pass
Item dependencies, release order, classes and the ask list agree apart from E1 to E3. The new test-changes section matches the code (`'9'`; 23 sources at lines 99 and 102). None of the three changes weakens a test.

## Strongest remaining shortfall
The page is only as right as its readers. The gates prove that what ships is what was chosen, not that it suits the person typing. Both readers are of one model family, and Jesse's look covers the crisis pages, not the non-crisis rows. The outside audit (5.5) is the real check, and it should be finished before Jesse signs. After that, exact matching: a wording one word off the list still gets today's page. Both limits are disclosed.

## Not verified
- No suite, build or gauntlet was run this round. Critic B's runs (G3 with all pages in, the 73-second script, full guard lists) are taken from the ledger.
- P02's `candidates.json` and `guard-families.json` were not opened, so the page-to-family mapping is unchecked.
- Torrey's outside state, the Actions cache and CI were not re-checked.
- The tail counts are from v0.14.0 only, not the fixture or a new source build.
