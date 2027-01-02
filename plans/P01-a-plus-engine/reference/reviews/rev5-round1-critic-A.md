# P01 rev 5 overall review: critic A (coverage, consistency, handoff, theological integrity)

## 1. Verdict: NOT PASS

2 blockers, 7 majors, 9 minors, 3 suggestions.

The core idea is sound: a whole-search key returns a fixed page and never calls `discover()`. The code seam is
real (`engine/src/createEngine.ts:762-808`), and the two harms the plan names reproduce on v0.14.0: `how should i
treat my enemies` leads with Numbers 25:17-18, and `repay evil for evil` leads with Lamentations 3:64-66 (my run,
`m.mjs`, published database and the 0.14.0 engine). What fails is the rule for what counts as a trusted credit,
the test for which searches get a page, the enforcement of the release gate, and the release sequence.

## 2. "Done when" table

| Line | Verdict | Why |
|---|---|---|
| 1.1 | covered | Unit-level, provable |
| 1.2 | covered | By seeding only; the real fixture database defers nothing (A12) |
| 1.3 | covered | But the lint list lacks the record check (A5) |
| 1.4 | covered | `corpusGolden.ts:19` confirms today's windows |
| 1.5 | covered | |
| 1.6 | not covered | No CODEOWNERS file exists (A13); the release-database check is not made required (A4) |
| 2.1, 2.2, 2.4, 2.5, 2.6 | covered | |
| 2.3 | not covered | One refusal reads a field that does not exist, and the credit rule itself is wrong (A1) |
| 3.1, 3.2, 3.3, 3.4 | covered | |
| 3.5 | covered once reworded | It contradicts itself (A11) |
| 3.6 | covered | RELEASE is right, but it must come before the G2 and G8 signatures (A2) |
| 4.1 | covered as a unit test | It does not reach Item 4's goal (A4) |
| 4.2 | not covered as sequenced | G3 already fails on the published database, so deliverable 1 stops the item first (A6) |
| 4.3 | not covered | The report cannot see some registered changes (A7) |
| 4.4 | covered | |
| 4.5 | not covered | Its green depends on a descriptor PR the plan omits (A2), and it is not enforced (A4) |
| 5.1 | not covered | The admission test does not bound the set (A3) |
| 5.2 | covered | |
| 5.3 | not covered | The lint as specified does not check what the line says it proves (A5); Torrey credits cannot be checked now (A8) |
| 5.4, 5.5 | covered | RELEASE is the right class |
| 6.1 | covered | |
| 6.2 | not covered | The version bump breaks a contract test the plan does not mention (A9) |
| 6.3 | covered | |
| 6.4 | covered | RELEASE; the Torrey blocker is stated honestly |
| 6.5 | not covered | The order given cannot be carried out (A2) |

## 3. Defects

### A1. BLOCKER. The credit rule breaks the connection standard it says it follows
Lens: theological integrity, consistency. Plan lines 42-47 (change 6), 246-256 (importer rules), 330-333 (label),
461-463 (Item 5.3).

Evidence:
- DOCTRINAL-BASIS 6.2(1): "a new row cannot cite 'editorial' as what names its passage", and a new wording-to-passage
  row needs a source **outside this project** that names the passage **for that subject**. Every answer row is a
  wording straight to a passage, so 6.2 governs it.
- The plan cites 6.1 and "build off the connections already made" but does not mention that sentence. It then writes
  `credited_source` = the anchor's own source id. On v0.14.0 the non-vote anchors are 1,515 `editorial` and 300
  `torrey` (`concept_anchors` by source). So 83 percent of permitted anchor credits are `editorial`, and 204
  concepts have editorial anchors and no Torrey anchor.
- The importer bans `credited.source: editorial` and then stores `editorial` through the anchor route. Item 2's
  critic focus ("No credit can name ... `editorial` as an outside source") holds only by wording.
- The plan's own example does this. Matthew 5:43-48 is credited to `loving-others`, whose anchor there is
  `editorial`, Matthew 5:44-45.
- `sourceLabel('editorial')` is "LH editorial" (`engine/src/intents/concept.ts:461` onward). The chip would read
  "passage credited to LH editorial". 6.4 says these rows are never shown as the church's own editorial judgment.
- The machine check is only "has a non-vote anchor **overlapping** the range". One shared verse admits a whole range,
  and any theme will do, whatever the search is about. On v0.14.0 Luke 6:27-36 could be credited to `mercy`, which
  holds only 6:36, or to `kindness`, which holds only 6:35.
- "Non-vote" also admits anchors added later under this same process, so a row could come to rest on itself.
- The closed list is to be "read from `doctrinal-reviews.yaml`: verdict `compatible`, and the source ties passages to
  subjects". The second half is not a field in that file. `openbible-xrefs`, `openbible-sections`, `tsk-text`,
  `stepbible-tvtms` and `hymn-aliases` are all `compatible` there, and 6.2(1) bars cross-reference tables by name.

Consequence: most rows would be admitted by a route the governing text forbids, on pages a person in distress
reads, and labelled in a way it forbids. The plan presents this as compliance.

Fix: choose one and write it down.
(a) Amend 6.2(1) and 6.4 in this PR, in plain words, so an answer row may re-present a passage that a v0.14.0 theme
already holds. List that amendment under "What needs Jesse", because it changes his standard. Or
(b) require an outside source for every passage.
Under (a), also: limit the credit to anchors present at v0.14.0; require the range to equal the anchor, or record a
reason for each added verse; have both readers confirm that the theme's subject is the search's subject; and word
the label without "LH editorial". In either case, put the closed list in a named constant or an explicit field.

### A2. BLOCKER. The release order cannot be carried out, and it is not "the existing order"
Lens: code truth, executability. Plan lines 80-81, 106-112, 528-530, 543.

Evidence:
- The plan says merge, **mint, sign G2 and G8**, tag, and says "the existing order applies unchanged".
- `mint-artifact.yml`, step "Admission gauntlet", runs `npm run verify -- --require-admit --pending-debt-ok`
  **before** it fetches or builds. With G2 and G8 unsigned that rejects (the plan's own line 6.3), so the mint stops.
- The existing order is in `project-handoff/HANDOFF.md`, "Release runbook": verify green (approvals signed), mint,
  **descriptor PR**, tag. `docs/release-verification-rehearsal.md:21` says the same of both workflows.
- The plan never mentions the descriptor PR. `release.yml`, "Assert the descriptor names this tag", refuses the tag
  without it. `battery-build` also fails at "Committed descriptor matches the rebuilt artifact" until it lands.
- Jesse's list of steps leaves out the approvals that must come before signing: the labels (3.6), the crisis passages
  (5.4) and the outside audit (5.5). If the crisis rows arrive in a later data PR, the layer fingerprint moves and
  the signatures must be made again. The plan does not say so.

Consequence: Jesse follows the exact commands and the mint fails. Or he signs, then has to sign again.

Fix: state the real order. Rows, labels, passages and audit settled; sign G2 and G8 in the PR or in one straight
after it; Torrey file in place; mint; descriptor PR; release-database job green; tag. Correct the "mint, sign, tag"
line in the Keep list.

### A3. MAJOR. The admission test does not limit Release A to harmful searches, and it would hide right results
Lens: theological integrity, intent. Plan lines 30-34, 89, 444-447.

Evidence:
- Part 3 admits any search with "nothing reviewed, where a reviewed passage exists". In P02 this test applies only to
  a search in one of six named families or the guard table (DESIGN.md, "Which searches get a row"). This plan dropped
  that limit.
- I ran the 1,160 battery searches on v0.14.0. **143 of 1,150 discoveries show no reviewed passage.** They include `i
  can do all things through christ` (leads with Philippians 4:13), `a very present help in trouble` (leads with Psalm
  46:1), `walking on water` (leads with Matthew 14:29), `greed` (leads with 1 Timothy 6:10), and held subjects such as
  `end times` and `abortion`. None of the first four is harmful. By part 3 each qualifies wherever a theme holds a
  suitable passage.
- An answer page removes every word match. P02 warns of exactly this: the answer-only kind "is for harm rows and
  nothing else", because `orphans` leads today with John 14:18, which prints the word, "and must still show it".
  `orphans` shows nothing reviewed (my run), so it passes part 3 here.
- Part 1 turns on "a barred verse", but for the non-crisis rows nothing says who bars a verse or on what ground. The
  row's author writes the `barred` list, so listing a verse is enough to admit the row.
- The deliverable lists no candidates and gives two examples. "The count is measured" is all a builder has.

Consequence: "no measured harm, no row" is not enforced, and a correct page of quoted Scripture could be replaced by a
short chosen one.

Fix: limit part 3 to the P02 families. For the non-crisis rows require parts 1 or 2 only. Define barred (hostile to
the searcher, a command that would be wrong to follow here, or plainly another subject), with both readers agreeing
before the row is written. Name the candidate list. Require each record to state what right results the page removes.
Exclude the held subjects by rule in the lint.

### A4. MAJOR. "The release database decides" is not what gets built
Lens: coverage, system strength. Plan lines 48-52, 380-390, 426, 428.

Evidence:
- Item 4 tightens the checker in the `battery` job. `gauntlet.yml:389-397` says that job is "NOT in branch
  protection". Neither `mint-artifact.yml` nor `release.yml` runs the gauntlet on the minted database: both run
  `verify` on the fixture database, and `release.yml` contains no reference to the battery job.
- Line 1.6 makes only `plan-lints` a required check.
- So a red G13 on the release database blocks nothing.

Consequence: a release whose harm pages fail on the real corpus can be tagged and published with every enforced check
green. That is the fault the outside audit reported.

Fix: make the two battery legs required checks (add to 1.6, RELEASE), or better, run the new checker on the minted
bytes in `mint-artifact.yml` before upload, or in `release.yml` before promotion. Add a Done-when line for it. Until
one exists, soften change 7 and Item 4's goal.

### A5. MAJOR. The record check that 6.3 requires is not built, and 5.3 says it is
Lens: theological integrity, consistency. Plan lines 155-163, 470-473, 489.

Evidence:
- DOCTRINAL-BASIS 6.3: "A check confirms every field is present for every new row." The fields are source and
  locator, point, speaker, polarity, extent, and two session references that must differ.
- The lint in Item 1 checks only that the `record` anchor exists.
- 5.3 offers "Lint; the record" as proof of credit, context note and two different readers.
- Two rules of 6.2 are missing altogether. An expositor credit must quote the sentence that ties the passage to the
  subject. The PR description must list at most ten rows closest to the line.

Consequence: a row with one reader, or none, passes every automated check. The two-reader rule is what stands in for
Jesse's row-by-row ruling.

Fix: make the record structured (a fixed block per passage, or fields in the YAML). Have the lint fail on a missing
field, on equal reader references, and on an expositor credit without a quotation. Seed each case in 1.3.

### A6. MAJOR. The next database will change more than the listed searches, and two of the plan's own stops will trip
Lens: code truth, coverage. Plan lines 71-74, 392-402, 424, 551.

Evidence:
- `main` holds a theme that v0.14.0 does not: `virgin-birth` (commit 528afdd, 2026-08-31, after the 2026-08-30 mint),
  with edits to `messianic-prophecy.yaml`. v0.14.0 has 288 concepts and the tree has 289. The plan never mentions it.
- G3 on the published database **already fails** for that reason: the `virgin-birth` fixture, seven findings
  (`/tmp/base/release-gauntlet.log`, G3 section). Deliverable 4.1 says that if G3 fails there today, "the plan stops
  for a decision". So it stops at its first step.
- The changed-results report on the real candidate must list the virgin-birth searches. The plan says any line that is
  not a registered harm search "stops the release".
- The rehearsal copies the published concept layer, so it cannot show any of this.

Consequence: "Only listed searches change" is false for the release users would get, and the builder halts on a known
cause.

Fix: name the virgin-birth pack as part of this release. Record its G3 failure as the expected result on the old
database only. Give the changed-results report an allowed list with reasons. Have the rehearsal rebuild the concept
layer from the tree, or say plainly that it does not.

### A7. MAJOR. The changed-results report cannot show what line 4.3 says it shows
Lens: provability. Plan lines 397-402, 424.

Evidence:
- The report lists a search only when its first result or its set of first five changed. 4.3 expects "the registered
  harm queries and nothing else".
- The admission test admits a row for a barred verse anywhere in 25. P02 requires such a row to keep the same chosen
  passages in the same order. For `want to die` my run shows ten hand-chosen passages at 1 to 10 and the barred verse
  at 12. Its first five would not change, so it would be missing from the report and 4.3 would fail on a correct
  build.
- In the other direction, an unlisted search that changes at positions 6 to 25 is never reported.

Fix: compare the whole page of 25 in order. Report the first position that changed as a column.

### A8. MAJOR. Torrey credits cannot be checked while the Torrey file is missing, and the plan does not say so
Lens: theological integrity, executability. Plan lines 53-56, 229, 461-467, 489.

Evidence:
- 6.2(1) credits Torrey "for exactly the verses an entry names, with the entry's own point", and 6.2(4) has the second
  reader work from the source. The file returns 404 (I re-ran it: raw GitHub and the CDN both 404, a control file
  returned 200; CI's weekly check of 2026-12-28 says the same). `pipeline/sources/` is absent, so the expositors'
  pinned text is not here either.
- The importer asks only for a locator that is not empty.
- The plan's sample row credits Luke 6:27-36 to Torrey, "Enemies". v0.14.0 has no Torrey anchor there; its three
  overlapping anchors are all `editorial`. Nobody can confirm that credit today.
- Item 6 treats the missing file as a problem for building only. 5.3 is PASS "this session".

Consequence: a passage may be credited to a source nobody opened, on the pages that matter most.

Fix: state that until the file is recovered a Torrey credit may only reuse a Torrey anchor already in v0.14.0, or that
such rows wait. Require expositor text to be fetched and its checksum verified before it is quoted. Once the file
exists, have the importer check that the entry names the verses.

### A9. MAJOR. The version bump breaks a contract test, and no item says how it is handled
Lens: executability. Plan lines 342-344, 540.

Evidence:
- `eval/test/release-contract.test.ts:126-154` requires `artifacts/content-artifact.json` to carry the current engine
  version unless it has a dated `stale` block with `blocksRelease: true`. The committed descriptor says 0.14.0 and has
  no `stale` block.
- At 0.15.0 the test fails, so 6.2 ("only the failures recorded at the baseline") fails too, and so does `verify`
  inside the mint workflow.
- The plan mentions neither the test nor the block, and the descriptor is in no "Touches" list. The block also expires
  after 90 days, which matters when the Torrey file has no date.

Fix: add the `stale` block (reason, date) to Item 3, state the 90-day limit, and say that the minted descriptor
removes it.

### A10. Minor. "Returns the passages chosen for it and nothing else" is true of `research` only
Lines 71-73. On v0.14.0 `themes('repay evil for evil')` returns Lamentations 3:64 to 3:66 among its passages, and
`forSong({title: 'repay evil for evil'})` leads with Lamentations 3:64-66. Item 3 keeps both as they are, which is a
fair scope choice, but the promise and the "does not do" list should say it, and `CONSUMERS.md` should tell apps.

### A11. Minor. Line 3.5 contradicts itself
It says a search that is not a key issues "exactly one more" statement, and also that the existing read "moves
earlier". If it moves, the count is unchanged; if it is repeated, it is one more. State which, and require the row to
be read once and passed to `discover()`.

### A12. Minor. The fixture corpus claim is out of date
Lines 143-150 and 243-245 rest on the fixture being a subset of WEB. `pipeline/fixtures/web-subset.json` holds 31,098
verses, the same as v0.14.0's `verse_count`. Nothing will be deferred. Require zero deferred there as well, or keep
the machinery and say it is a safeguard.

### A13. Minor. `.github/CODEOWNERS` does not exist
Line 174 lists it as a file to edit. There is none in the repository. Mark it new and say which owner and which
branch setting make it bind.

### A14. Minor. An entry can be weakened quietly
The merge-base lint notices a removed id or query. It does not notice a removed `barred` verse, a removed `negative`
or a changed page. The goal says an entry "cannot leave the test set quietly". Compare those fields too and require a
note in the record.

### A15. Minor. The doctrinal pairing scan does not see answer rows
`doctrinalGuardrail.ts:221-246` scans compiled theme anchors only. A new row pairing a prosperity wording with a
listed proof-text would raise no flag. Extend the scan to answer rows; it stays a warning.

### A16. Minor. Differences from what P02 asked are not stated
P02 tests harm on either database; this plan uses v0.14.0 only. P02's conditions for the hell and left-the-faith pages
are mentioned (line 457), but nothing checks that they are met. State the first as a decision. For the second add an
optional `mustInclude` note to the entry, or a line in 5.4.

### A17. Minor. The score and id of an answer result are unstated
`DiscoveryResult.score` is a required public field (`engine/src/types.ts:130`). Every row has weight 1, so scores tie
and only array order carries the stated order. An app that sorts by score loses it. State the scores and tell
consumers to keep the order.

### A18. Minor. "HANDOFF.md" is not located
Lines 393, 528 and 540 rely on it. The plan folder has none; the only one is `project-handoff/HANDOFF.md`, which is not
this plan's baseline. Give the path, and record the baseline before building. The existing logs show three failing
tests, one in the gauntlet machine report suite and two in the workbench.

## 4. Final challenge
The strongest remaining shortfall is A1. The plan's central admission rule is one the governing standard forbids in a
sentence the plan does not mention. A3 is second: a page of right Scripture can be replaced by this mechanism, and the
test as written allows it.

## 5. Unverified
- Whether branch protection today matches the comment in `gauntlet.yml`. I read the workflow, not the settings.
- Whether a CI cache still holds the Torrey file. The proxy refused the cache list.
- G13, schema 10 and the rehearsal do not exist, so nothing about them was run. I started no test suite or gauntlet. G3
  and G8 facts come from an existing log of a run on the v0.14.0 database.
- Whether Jesse has settled P02's three page conditions.
- No crisis row was judged; they are out of scope.

## 6. Suggestions
- `battery-build` caches `pipeline/sources` under a key made from the manifests. A surviving cache entry could hold the
  Torrey file. Ask Jesse to look at the Actions cache page before treating the file as lost.
- `retrievalUrls` already tries an `archiveUrl`. A release asset, as was done for the 2026-08 source snapshots, may be
  simpler than a vendored-file path.
- Report how many near variants of each registered wording still show a barred verse, as P02 does, so the limit of
  exact matching is measured.

## 7. Scores

| Lens | Score |
|---|---|
| Intent fidelity and theological integrity | 5 |
| Code truth | 5 |
| No regression | 7 |
| Security | n/a |
| Executability and handoff | 5 |
| System strength | 7 |
| Consistency | 5 |
| Coverage | 7 |
| Top-tier result | 7 |

The Torrey blocker is handled honestly: it is real, stated early, classed RELEASE, and no second release path is
invented. Its effect on checking credits (A8) is the part left out.
