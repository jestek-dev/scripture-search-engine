# P01 rev 5, Release A only, draft c (589ec46): critic B, round 3

Lens: regression, security and buildability against the real code. Review only. Nothing in the main checkout, the release database or the mount was changed. Runs were made in a private copy at the same product code (589ec46 changes only `plans/`).

**Verdict: NOT PASS.** 1 blocker, 1 major, 6 minors. All eleven round 2 defects are closed.

## Round 2 defects

| Id | State | Evidence |
|---|---|---|
| B18 mint step | closed | I ran the script as specified on a fresh source build: gauntlet exit 1, today's checker exit 0, report sha256 at `identity.target.database.sha256` equals `sha256sum` of the file. 73 s. Side conditions in B34. |
| B19 importer refuses approved pages | closed | Rerun below: nothing refused once declared. |
| B20 line 3.3 | closed | Now 0.14.0 on schema 9 against 0.15.0 on schema 10. |
| B21 unpack directory | closed | Item 6 deliverable 1, line 6.1 with real zips. |
| B22 anchor list | closed | Moved to `ontology/aliases/`, frozen by the lint, line 2.8. |
| B23 lint base | closed | Three rules match the workflow's three triggers. A manual run on `main` compares `main` with itself, harmless because the push run already compared. |
| B24 `replacesTheme` list | closed | |
| B25 extra alias read | closed | The read sits where `discover()` is called, after reference handling. |
| B26 G13 applicability | closed | Static `required`; an empty register gives REJECT by `gauntletMachineReport.ts:1016`, and the plan says so. |
| B27 G11 | closed | Only G2 and G8 fail on a source build; G11 53.5 ms of 150; G9, G10, G12 pass; G1b is optional and not-applicable. G11 is the only extra gate that needs to be advisory. |
| B28 line 2.5 | closed | One-time script. |

## What I ran

**Lead mode, five bare words, on the published database, a source build and the fixture database (0.14.0 plus the plan's filter).**

| Word | Lead | Today | Removed | Word matches kept (published and source build) | Kept (fixture) |
|---|---|---|---|---|---|
| hopeless | 10 | 5 | Psalms 22:15, 42:5, Matthew 8:12 | 2 (Acts 28:21, Psalms 89:43) | **0** |
| giving up | 10 | 25 | Job 11:20 | 15 | 15 |
| worthless | 8 | 25 (fixture 16) | none | 17 | 16 |
| not good enough | 8 | 25 | Isaiah 30:14, 1 Kings 19:4 | 17 | 17 |
| being hurt | 7 | 25 | Jeremiah 30:12, Proverbs 23:35 | 18 | 18 |

- The lead is always first and its scores stand above every word match. No withheld verse remains, and no barred verse from the 65 additions or P02's existing guard lists, except the three Jesse's file keeps on `worthless`.
- No correction fires on any of the five, on any of the three databases.
- Post-filtering is safe: collapse, chip polish and the correction pin are finished inside `discover()`, and no result field depends on its position. No merged row appears on these pages.

**Schema.** DDL tried in SQLite. Two `withhold` rows for one key work only with different ordinals. Mode, credit and `withhold`-in-`only` checks refuse as intended. The hymn record is unchanged, so 2.1 holds. The presence probe still works.

**Importer rules over the approved file.** 19 pages plus 5 lead pages, 171 distinct keys. Refused after declarations: none. No duplicate, hymn or reference-shaped key; no overlapping passages; no withhold overlapping a lead.
- `notAQuotation`: 6 keys (A four, A2 one, `giving up`). The seventh run-in-verse key is one word (DS), so `oneWord` covers it.
- `oneWord`: 5 keys (A two, DS one, `hopeless`, `worthless`).
- `replacesTheme`: 37 keys on 9 pages (A, A2, D, DS, E3, E4, F1, F2, H).
- `maintainer`: 6 passage uses (E2 two, F1, F2, H, I1). Each is checkable against `pages[].passages` and `searches`. No lead page needs one.

**Torrey.** 311 topics, unique names, 21,002 references, all with book, chapter, start and end verse, all books resolve. The warrant is mechanically checkable.

**The 19 pages through the gates.** I added a minimal answer-only path to the engine copy, with the label and single reason the plan states, and ran both gauntlets. See B29.

## Open defects

### B29 · blocker · executability, no regression
**The approved pages turn G3 red on two active golden fixtures, and the plan does not know it.**
- Evidence: `do-not-lose-heart-give-up-phrasings` (key on page A2) requires the label `Theme: Do not lose heart`. `pastoral-despair-no-reason` (key on page A) requires `Theme: Hope in despair` twice. Item 3 deliverable 2 gives each result exactly one reason, labelled "Chosen for this search". Both gauntlets, fixture and release, went from G3 `warn` (pending only) to `fail` with three `expected-top-reason-label` findings. G12 still passes.
- P02's README says its fixture check did not test the reason fields.
- Consequence: 4.2 and 5.4 cannot both hold. Item 4's own checker blocks the mint, and the mint's first step rejects. Editing the fixtures is not free: `pastoral-despair-no-reason` is the only active fixture that demonstrates `hope-in-despair` (`corpusGolden.ts:851-905`), so relabelling it fails concept coverage.
- Closes it: when an `anchor` warrant credits a theme, the result also carries that theme's reason, `Theme: <label>`, family `concept_anchor`. All three passages have base anchors in the required themes. I ran that variant: G3 returns to `warn`, pending findings only. Fit deliverable 2, line 3.1 and the label Jesse approves to it. Or name the two fixtures, move their searches, and add a new active fixture for `hope-in-despair`, with Jesse's approval. Either way add a line: every active golden fixture whose search is a registered key passes.

### B30 · major · security (the safety check itself)
**The register cannot hold the guard lists the approved pages belong to.**
- An entry has one `family`. By P02's `candidates.json` and the approved additions, 10 of the 19 pages and all five lead pages fall under two to four guard families (`worthless`: suicide, self-harm, self-hatred). With one family, G13 does not test the others' barred verses. That matters most on lead pages, where word matches can shift with any rebuild.
- The approved file holds only the 65 additions. The existing lists are in P02's `evidence/rev2/guard-families.json`, on its branch. Item 5 deliverable 3 says the script writes "the guard lists" from the approved file.
- That existing list bars Hebrews 6:4-6 and 10:26-27 for the left-the-faith family, "until Decision 2C is answered". Page I1 shows both, as Jesse answered. G13 would fail I1, and `stay` is allowed on lead pages only.
- Closes it: `families` as a list on the entry; name `guard-families.json` (pinned) as the second input; allow `stay` with a reason in either mode, or drop the two Hebrews bars and record 2C; a test that every approved page passes G13 with the full lists.

### B31 · minor · executability
**`mustFollow` and the lead score are undefined when no word match survives.** On the fixture database `hopeless` keeps none, so no `mustFollow` can hold there, while G13 checks every entry in full on every database. `base` is also undefined in that case. Closes it: `mustFollow` names only verses present on both databases and may be empty with a stated reason; `base` is 0 when nothing follows.

### B32 · minor · executability
**The approved file is not in the repository the build runs in.** The importer checks `maintainer` warrants against it on every build, including the mint, but no "Touches" commits it; it is on P02's branch. Also, the YAML example warrants a bare-word lead by page A2, which the plan's own rule refuses, because A2 does not list that word. Closes it: commit the pinned copy at a named path; correct the example to an `anchor` warrant (Psalms 42:5 is one).

### B33 · minor · security
**The `torrey` warrant is looser than the `anchor` one.** It checks only the verses the warrant "claims", so one cited verse could carry a long passage. Its YAML fields are not given. The dataset and the approved file's pin are not frozen by the lint as `anchors-base.json` is. Closes it: fields `topic` and `range`; the cited range whole inside the passage; added verses need the same reason as around an anchor; the lint covers the dataset and the pin.

### B34 · minor · executability
**Three facts the script needs.**
- The gauntlet aborts with no report unless `artifacts/content-artifact.json` is the descriptor of that same build (it did in my first run). True in the mint; line 4.2 must say it.
- In the `battery` job the file is already at the target path, so a plain `cp` fails as "same file".
- That job also runs on Windows, where a `.sh` needs `shell: bash`.

Closes it: say so, or write it as a Node script.

### B35 · minor · order
**Items 4 and 5 depend on each other.** Item 5 depends on Item 4, but 4.2 ("every entry checked", an altered row) and 4.3 need Item 5's rows. Closes it: prove the script in Item 4 with a seeded row; move 4.2 and 4.3's full runs after Item 5.

### B36 · minor · consistency
**Small gaps between the two files and in the rows.**
- The lint compares passages only, not `mode` or `withhold` against `withheld`. A withheld row with no register line would remove a right verse unseen.
- `withhold` rows need ordinals 1..n; the plan gives them none, and the default 0 fails on the second.
- Line 4.3 must compare by key: 10 audit searches are registered keys, and 5 of them differ in text from the approved wording.

Closes it: one sentence each.

## Done when, by item

| Item | Result |
|---|---|
| 1 | 1.1 to 1.5 achievable; 1.1 needs B30 and B31 settled |
| 2 | 2.1 to 2.6 and 2.8 achievable; 2.9 confirmed in simulation, after B32 |
| 3 | 3.1 to 3.6 and 3.8 achievable; 3.1's "the stated reason" must change for B29 |
| 4 | 4.1 achievable; 4.2 fails with the approved pages (B29) |
| 5 | 5.4 conflicts with G3 (B29) and with the full guard lists (B30) |
| 6 | 6.1 to 6.3 achievable |

RELEASE lines wait on Jesse or GitHub, as stated.

## Final challenge
The likeliest failure was that the pages were checked against fixtures for passage and position but never for the reason shown. The gates treat the reason as part of the contract, and that is where it broke.

## Not verified
- Torrey in the Actions cache.
- Maskil's handling of `score`.
- The full test suites after a bump with pages in place (only the gauntlets were run with pages).
- Lead mode was simulated outside the engine, not inside the gauntlet.
- G13 itself, which does not exist yet.

## Scores
Intent 9 · code truth 9 · no regression 9 · security 7 · executability 5 · system strength 9 · consistency 9 · order 9. (B29 is scored once, under executability; it also bears on no regression.)
