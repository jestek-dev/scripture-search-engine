# P01 rev 5, Release A only, draft d (12e4072): critic B, round 4

Lens: regression, security and buildability against the real code. Review only. The main checkout, the release database and the mount were not changed. Draft d changes only `plans/`. Runs were made in a private copy.

**Verdict: PASS.** No blocker, no major, 5 minors. All eight round 3 defects are closed.

## Round 3 defects

| Id | State | Evidence |
|---|---|---|
| B29 theme label | closed | Rebuilt with the reason taken only where the passage equals an anchor of the named theme (A: `hope-in-despair`; A2: `do-not-lose-heart`), all 19 pages and five lead pages in place. G3 is `warn`, pending findings only (13), on the fixture database and on a source build. G12 passes. No golden fixture changed. How to build the reason: B37. |
| B30 guard lists | closed | `families[]`, frozen guard table, `stay` in either mode. Where the families come from: B39. |
| B31 empty follow | closed | `mustFollow` may be empty with a reason; `base` 0. |
| B32 approved file | closed | Committed and frozen; example corrected. |
| B33 Torrey warrant | closed | Range inside the passage, point named, dataset frozen, discrepancies refused. |
| B34 script needs | closed | All three stated. |
| B35 order | closed | Seeded row in Item 4, full runs in 5.2 and 5.6. |
| B36 small gaps | closed | Lint compares mode and follow list; ordinals; compare by key. |

## Answers to the five questions

**1. Theme reason.** Both fixtures' three passages (1 Kings 19:4-7, Matthew 11:28-29, Galatians 6:9) equal base anchors of the theme each fixture names. Both reasons are in family `concept_anchor`, because the alias family is that family. G6 and G12 pass, and the conformance slice generates with the pages in place. The new columns alone do not carry enough to rebuild the reason (B37).

**2. Follow list.** Starting list: today's matches less the leads and every listed removal.

| Word | Listed | On page, published | Source build | Fixture |
|---|---|---|---|---|
| hopeless | 2 | 2 | 2 | 0 |
| giving up | 24 | 15 | 15 | 15 |
| worthless | 25 | 17 | 17 | 15 |
| not good enough | 23 | 17 | 17 | 16 |
| being hurt | 23 | 18 | 18 | 18 |

The order is the same on published and source build. Every match is a single verse today; none is merged. Results can be single verses or merged runs whose reference spans the verses that surfaced, so a range can differ between databases. Then the row is dropped, never shown, and `mustFollow` catches the loss. "Equals" is the right test: "inside a listed range" could show part of a passage that was read whole.

**3. Frozen inputs.** `guard-families.json` is usable: `families[].id` and `barred[]` in plain references. Nine families; the additions bring four more. All 19 pages against the full lists of all their families give exactly two overlaps, the two Hebrews passages on I1. With `stay` every page passes. The pages and additions are identical in P02 commits f318c0a (what Jesse saw) and f2ac233 (which adds his answers).

**4. Order and lines.** Every PASS line is obtainable here with G13 red until Item 5, with the corrections in B39. 3.9 is marked as run after Item 5.

**5. Tests and fixtures.** No golden fixture has to change. Three existing test files do: B38. The new rows fit the size gate: 1,471 page rows take about 0.36 MiB of the table's 1 MiB budget.

## Open defects

### B37 · minor · executability
**The theme reason is not fully specified.**
- On an approved page `credited_source` and `credited_locator` hold `standard-curation` and `approved <date>`, not the anchor's source and locator, and the plan only says the theme's label is joined. A builder could put the approval date on the theme's reason.
- "Exactly as the theme gives it today" is not defined. Today's strength depends on how many of the search's words matched the theme (`concept.ts:148-166`), and on some keys the theme does not fire.
- `points` is required on every reason and is not given for either.
- 27 concept-and-range pairs have two sources, so a plain join can return two rows.
- Closes it: read the anchor from `concept_anchors` by theme and exact range, through `dedupeConceptAnchors`; same family, label, source and locator as today; state fixed `points` for both reasons; test one approved passage and one two-source anchor. This is what I built.

### B38 · minor · no regression
**Three existing test files must change, and the plan says the suites show only the baseline's failures.** I applied the schema bump, the new manifest, the G13 roster row and the new checker rule, and ran the suites.
- `pipeline/test/spellingIndex.test.ts:91` expects schema `'9'`.
- `eval/test/doctrinal-guardrail.test.ts:97,102` expects 23 sources; the new manifest makes 24.
- `eval/test/battery.test.ts`: five cases give the checker "healthy" reports with no G13 row, which 4.1 makes red.
- None is a weakening. `source-labels.test.ts` also fails until `sourceLabel()` has a case for `standard-curation`; that is code, in a file already listed.
- Everything else matched the baseline: engine 199 of 199, conformance 9, artifact-client 10. I did not rerun workbench.
- Closes it: name the three files and the exact new values in Items 2 and 4, and put them on Jesse's list.

### B39 · minor · order
**Items 1, 2 and 5 share inputs the plan does not declare.**
- The importer refuses a `quotes` or `follow` verse "barred for the entry", but families and barred lists live in `eval/registers.json`. Item 2 says it depends on nothing and lists neither that file nor the approved inputs.
- 2.9 needs the approved pages as `answers.yaml` entries, which Item 5's script writes.
- The script writes `families` "from the frozen approved file", which has no page-to-family mapping. That is in P02's `candidates.json`, not frozen. A family left off is invisible to the lint and to G13.
- 5.4 requires all 19 pages, while 5.4a holds back any page with an open doubt.
- Closes it: Item 2 depends on Item 1 and reads the register; 2.9 runs with Item 5's script; freeze the mapping and test families against it; 5.4 says "every page with no open doubt", with the held ones named.

### B40 · minor · executability
**How a result's range is read is not stated.** A `DiscoveryResult` has no numeric range. `grouping.startVerseId` and `endVerseId` give the section's extent, not the verses shown. Closes it: range is the first to last verse in `verses`, or the single verse; test a merged row.

### B41 · minor · consistency
**Jesse's list shows the old label.** "What needs Jesse" point 2 still has "passage from the theme: …", and leaves out the three endings now in Item 3 deliverable 2. He would approve words that do not ship. Closes it: copy the labels from deliverable 2.

## Done when, by item

| Item | Result |
|---|---|
| 1 | 1.1 to 1.5 obtainable |
| 2 | 2.1 to 2.6, 2.8 obtainable; 2.9 after Item 5's script (B39) |
| 3 | 3.1 to 3.6, 3.8 obtainable; 3.9 shown in simulation |
| 4 | 4.1, 4.2 obtainable after B38's test updates |
| 5 | 5.1 to 5.4a, 5.6 obtainable; 5.4 subject to 5.4a |
| 6 | 6.1 to 6.3 obtainable; 6.3 after B38 |

RELEASE lines wait on Jesse or GitHub, as stated.

## Strongest remaining shortfall
On an answer-only page the harm gate compares the page with the same data that produced it. It proves the page was not altered. It cannot prove the page is right, and its barred lists can only really fire on the five lead pages. Whether a passage is right for a person in distress rests on Jesse's approval and on readers of one model family. The outside audit (5.5) is therefore the real check, and should be done before he signs, not treated as a formality.

## Not verified
- Torrey in the Actions cache.
- Maskil's handling of `score` and of two reasons on one row.
- The workbench suite with G13 in the roster.
- G13, the lint and the importer themselves, which do not exist yet.
- No theological judgment of the pages; that is the other critic's lens.

## Scores
Intent 10 · code truth 9 · no regression 9 · security 9 · executability 9 · system strength 9 · consistency 9 · order 9.
