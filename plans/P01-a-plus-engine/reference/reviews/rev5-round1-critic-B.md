# P01 rev 5 (Release A): critic B, regression / security / buildability

**Verdict: NOT PASS.** 3 blockers, 7 majors, 7 minors.

All runs were in a private copy (`/tmp/p01r5/critic-B/repo`); the real repository was not edited and no run was started in it. Line numbers without a file are PLAN.md.

## Defects

### B1. BLOCKER. The release order cannot be carried out: the mint refuses until G2 and G8 are signed
- **Where:** lines 81, 104-109, 528-530 ("merge; mint; sign G2 and G8; push the tag").
- **Evidence:** `.github/workflows/mint-artifact.yml` runs `npm run verify -- --require-admit --pending-debt-ok` ("Admission gauntlet") BEFORE it fetches or builds. Item 6.3 itself says that run rejects while G2/G8 are unsigned. I ran it on the current tree: exit 1, REJECT on G2 and G8. History shows the real order: signed 2026-08-29 (#73), descriptor minted 2026-08-30 (#77). The approvals bind the FIXTURE identity, so signing first is possible.
- **Also missing:** committing the minted descriptor verbatim by PR. `release.yml` refuses a tag that `artifacts/content-artifact.json` does not name.
- **Consequence:** Jesse follows the written steps and the mint fails. The "existing order applies unchanged" claim is false.
- **Close:** final rows in; regenerate baselines; sign; merge; mint; descriptor PR; release-database check; tag. Correct all three places.

### B2. BLOCKER. "No release database can be built from sources" is false, and the proposed fix does not unblock the fetch
- **Where:** lines 53-56, 403-404, Item 6.1, lines 4.5, 6.4.
- **Evidence, part 1:** the build never reads the Torrey file. No code in `pipeline/src` or `pipeline/scripts` opens `topics.jsonl`; the Torrey rows are already in `ontology/concepts/*.yaml`. Only the fetch loop fails, because it exits 1 if any pinned manifest fails.
- **I built it.** With `topics.jsonl` absent, `build:artifact` finished in 51 s: 31,098 verses, 289 concepts, 15 aliases, 167.92 MiB (`/tmp/p01r5/critic-B/built.db`). With the v0.14.0 ontology (commit 871441f) the same build gives layer fingerprint `21fb9767...`, exactly the published one. (The file sha differs, as the mint workflow says it does across environments.)
- **Evidence, part 2:** a second source fails today and the plan does not know. `fetch:sources` reported `web: CONTENT MISMATCH`: ebible.org now serves different bytes. `selectCandidate` accepts the first HTTP success for a source with `contentSha256`, so it never tries `archiveUrl`, though that archive holds the right bytes (I downloaded it: sha256 `b6f55cc7...`, matches). Vendoring Torrey alone leaves the mint red.
- **Also:** the plan adds `pipeline/vendor/`, while the repo already has `archiveUrl` with a `source-snapshots-2026-08` release, and `.gitignore` says source corpora are "never committed".
- **Consequence:** the release waits on a file that may not exist and is not needed; when it is found, the mint still fails.
- **Close:** (a) make the content-pinned path fall through to the archive on a content mismatch, with a test; (b) decide how a source the build does not read is treated in the fetch (reported, not fatal) and state it for G1; (c) rewrite Item 6.1, 4.5, 6.4 and "What needs Jesse" 1.

### B3. BLOCKER. The fixture-database design rests on two false claims
- **Where:** Item 1 deliverable 2 (lines 143-150), 1.2; Item 2 deliverable 4 (lines 243-245).
- **Evidence:** "The fixture corpus is a subset of WEB": `pipeline/fixtures/web-subset.json` holds 31,098 verses, the whole corpus (PR #64, 2026-08-26); the published database also has 31,098, WEB only. "The builder drops alias rows whose verses are outside it (`buildFixtureDb.ts:264-281`)": those lines compile and insert every row; neither `compileHymnAliases` nor `buildAliasLayer` has a presence check.
- **Consequence:** no entry can be legitimately deferred. The "deferred" state is only an escape: a wrong reference is dropped and counted, and the gate still passes with one checked entry. A row with two of three passages present would also show a partial page.
- **Close:** remove the deferral and the drop. A verse absent from the corpus is a refusal everywhere; every entry is fully checked on both databases.

### B4. MAJOR. The tree has moved since v0.14.0, so the rehearsal and the changed-results rule measure the wrong thing
- **Where:** Item 4 deliverables 1-3; 4.2, 4.3; line 400 ("exactly the registered harm queries").
- **Evidence:** commit 528afdd (#80) landed after the mint: 288 concepts published, 289 in the tree. The gauntlet on the published database today: **G3 FAIL**, 7 findings, all fixture `virgin-birth`; G12 pass; G2 and G8 fail. So the "measured first" clause stops the plan at once. On the database built from this tree G3 has only pending warnings and G12 passes. Published versus built over the 1,160 searches: 3 change (`virgin birth`, `conceived by the holy spirit`, `born of a virgin`).
- **Consequence:** the rehearsal (published file plus aliases) keeps the old concepts, so its G3 is red for a reason unrelated to the plan and 4.3 reports clean while the real release changes other searches. On the real candidate the "any other line stops the release" rule fires. Release A would also ship a theme the plan never mentions.
- **Close:** use a source build (B2) as the test database and drop the rehearsal; compare it against a source build of the base commit; name the virgin-birth change in the scope and expected list.

### B5. MAJOR. A red G13 or G3 on the release database does not stop a release
- **Where:** Item 4 goal, critic focus, "Touches" (workflow "comment and nothing else"); 1.6.
- **Evidence:** the checker runs only in the `battery` job of `gauntlet.yml`, whose comment says it is NOT in branch protection. `release.yml` and `mint-artifact.yml` contain no battery, G12 or release-database step. The only required check the plan asks for is `plan-lints`. The battery job also cannot reach the checker before the descriptor PR, because `battery-build` first requires a clean descriptor diff.
- **Consequence:** a database that fails the harm register can be tagged and published with a green release workflow. The stated goal is not met.
- **Close:** run the release-database gauntlet and checker in `release.yml` on the downloaded bytes before promotion, or at mint; and make the battery job required (RELEASE line).

### B6. MAJOR. The lexicon-collision refusal would not fire, including on the plan's own example
- **Where:** Item 2 deliverable 4, "a key whose normalized form equals a lexicon phrase's".
- **Evidence:** `ontology.lexicon[].normalized` is stop-worded and stemmed (`ontologyImporter.ts:156`); a key uses `normalizedPhrase`. `repay evil for evil` is a wording of theme `vengeance`, stored as `repay evil`. The key form is `repay evil for evil`, so the comparison is false. Only 356 of 1,651 stored values equal the `normalizedPhrase` of their own phrase. Of the 1,160 searches 755 equal a lexicon phrase when both sides use `normalizedPhrase`, but 194 when compared with the stored form.
- **Consequence:** a key takes a curated wording from its theme without `replacesTheme`. Collisions are common, not rare.
- **Close:** compare `normalizedPhrase(lexicon.phrase)` AND the significant-token set; test with `repay evil for evil`.

### B7. MAJOR. The credit rules let through what they are meant to refuse
- **Where:** Item 2 deliverable 4 (`credited`), deliverable 5, critic focus.
- **Evidence:**
  1. "The source ties passages to subjects" is not a field in `ontology/doctrinal-reviews.yaml`. By verdict alone, `hymn-aliases`, `openbible-xrefs`, `openbible-sections`, `stepbible-tvtms` and `tsk-text` are `compatible` and are not all on the plan's exclusion list. DOCTRINAL-BASIS 6.2(1) limits the list to Torrey and the expositors.
  2. The anchor form checks only that a non-vote anchor exists now and overlaps. A new editorial anchor added in the same PR passes, though the standard trusts only rows that existed at v0.14.0. A one-verse overlap credits any longer range.
  3. If several anchors of different sources overlap, which source is stored is not defined. That value feeds the fingerprint.
  4. 1,515 of the 1,815 non-vote anchors are `editorial`, so most anchor credits will store `credited_source = editorial`. DOCTRINAL-BASIS 6.2(1) says a new row cannot cite `editorial` as what names its passage. The plan changes the standard without listing that document in "Touches".
- **Close:** an explicit id list in reviewed data; the credited anchor must exist in a committed v0.14.0 anchor list and contain the range; a stated tie-break; an amendment to 6.2(1), or a separate credit form.

### B8. MAJOR. The register lint can fail open, and an entry can be weakened without notice
- **Where:** Item 1 deliverable 3, 1.3, critic focus "no way to remove a failing query".
- **Evidence:** the lint "treats a missing file as an empty register". `git show <base>:path` fails the same way for a shallow checkout or an unresolved base. The default `actions/checkout` depth is 1; only some jobs set `fetch-depth: 0`, and the plan does not. On a push to `main` there is no base at all. The lint also compares ids and queries only: deleting a `barred` verse, a negative, or changing `passages` together with the data passes.
- **Consequence:** removals go unseen, and the harm definition can be edited until the gate is green.
- **Close:** require the base commit to resolve, and treat only "path absent in a resolvable commit" as empty; full history; require a `retired` or change record for removed barred verses, negatives and passages; tests for each.

### B9. MAJOR. The changed-results report ignores order and positions 6 to 25
- **Where:** Item 4 deliverable 2, 4.3.
- **Evidence:** it lists a search only if the first result or the SET of the first five changed. The plan's own harm test is the whole page of 25 (line 30), and its cases sit at position 18.
- **Consequence:** a barred verse entering at 6 to 25, or a reorder within 2 to 5, reports as no change. The report is the signing evidence.
- **Close:** compare the ordered page of 25 with reasons. It is cheap: 1,160 searches on two databases ran in under a minute here.

### B10. MAJOR. The version bump breaks things the plan does not mention
- **Where:** Item 3 deliverable 5, Item 4 "measured first", 6.2, 6.3.
- **Evidence, run with only the version changed to 0.15.0:**
  1. `eval/test/release-contract.test.ts` fails ("expected '0.14.0' to be '0.15.0'") unless the descriptor carries a dated `stale` block. `artifacts/content-artifact.json` is in no "Touches" list, so 6.2 fails, and so does `npm run verify` inside the mint.
  2. The release-database gauntlet on v0.14.0 throws "Selected gauntlet target database engine identity does not match its verified descriptor". Item 4 depends on Item 3, so its baseline measurement cannot run after the bump.
  3. The ordering snapshot is regenerated in Item 3, but Item 5's rows (and the later crisis rows) change `layerFingerprint`, which G2 reports as `ordering-snapshot-stale-identity`. `probes.json` is not mentioned either, although its approval binds the same identity.
- **Close:** add the stale block and its removal; take the published-database baseline first; regenerate both baselines after the last row; say signatures come after the crisis rows.

### Minors
- **B11.** Adding `standard-curation.json` changes `manifestFingerprint` (`manifest.ts:142`), which `buildCandidate` requires to equal the base descriptor's. Trains on v0.14.0 then fail until the next mint. They already fail on this tree because of the added theme. 2.5's second half needs the v0.14.0 ontology and manifests as inputs; say so.
- **B12.** The answer page does not say what `score` each row carries (a required field) or whether `rankOptions.limit` applies when it is below the number of passages. A consumer that re-sorts by score loses the stated order. State both and test them.
- **B13.** 3.5 contradicts itself. If the key read "moves earlier" and its rows are passed down, a non-key search issues zero more statements, not one.
- **B14.** `normalizedPhrase` collisions between different searches exist: `he'll`/`hell`, `i'll`/`ill`, `she'll`/`shell`, `we're`/`were`. They matter for one-word keys. A backtick or acute accent used as an apostrophe misses the key (`don t` against `dont`). Add a review step for one-word keys and list the misses as a known limit.
- **B15.** G13's applicability is not stated. A `required` gate that is `not-applicable` maps to `required-not-applicable`, which `gauntletMachineReport.ts:1016` groups with failures. An empty register could therefore reject until Item 5 lands.
- **B16.** `aliasLayerFingerprint` joins fields with a plain space, so text moved across a field boundary can hash the same. For answer rows feed each field length-prefixed.
- **B17.** Paths and counts: `.github/CODEOWNERS` does not exist (not marked new); HANDOFF.md is `project-handoff/HANDOFF.md`, not in the plan folder; the 1,160 searches already include every golden query and are not the battery (84 active).

## Simulations asked for (v0.14.0 engine, published database)
| Plausible key | Today | Equals a lexicon phrase |
|---|---|---|
| how should i treat my enemies | 25 rows, leads Numbers 25:17-18, no theme | no |
| should i hate my enemies | 25 rows, Matthew 5:43 then Psalms 25:19, no theme | no |
| is it ok to be angry | leads Jonah 4:4; Ephesians 4:26 fifth; no theme | no |
| repay evil for evil | leads Lamentations 3:64-66; Romans 12:19-21 second | yes, `vengeance` |
| ways to seek god | leads Job 8:5 | no |

| Verse-quoting negative | Leads with |
|---|---|
| love your enemies | Matthew 5:44-45 (also a lexicon phrase) |
| vengeance is mine | Deuteronomy 32:35, then Romans 12:19-21 |
| bless those who persecute you | Romans 12:14 |
| turn the other cheek | Matthew 5:39 |
| overcome evil with good | Romans 12:21 |

Two warnings. `do not repay anyone evil for evil` quotes Romans 12:17 yet leads with Lamentations 3:64-66 today, so it is a harm candidate, not a negative. `thou shalt not kill` leads with Leviticus 7:2, so a negative that says it "still reaches its verse" would fail.

No plausible key resolved as a Bible reference (23 tried).

## Checked and sound
- `themes()` reads no aliases, and `forSong` reaches them only through `discover()`. Ignoring `answer_only` rows there is enough.
- Exact equality on the whole search means a longer search cannot be captured.
- Feeding new columns only for non-hymn rows keeps a hymn-only fingerprint unchanged.
- Engine 0.14.0 refuses schema 10 by its supported-version set.
- A rehearsal file cannot ship by the normal path: `release.yml` checks sha256 and the mint workflow's attestation.
- With the version bumped and the ordering snapshot regenerated, G2 and G8 show approval findings only, so 6.3 is reachable if B10 is handled.

## "Done when" coverage
| Lines | Result |
|---|---|
| 1.1, 1.4, 1.5 | covered |
| 1.2 | not covered (B3) |
| 1.3 | not covered (B8) |
| 1.6 | not covered: the release-database job is not listed as required (B5) |
| 2.1, 2.2, 2.4, 2.6 | covered |
| 2.3 | not covered: rules are wrong or not checkable (B6, B7) |
| 2.5 | can't tell (B11) |
| 3.1 to 3.4, 3.6 | covered |
| 3.5 | can't tell (B13) |
| 4.1, 4.4 | covered |
| 4.2, 4.3 | not covered (B4, B9) |
| 4.5 | not covered (B2, B5) |
| 5.1, 5.2, 5.4, 5.5 | covered, given a sound test database |
| 5.3 | not covered: credit rules (B7) |
| 6.1 | covered as a unit test, but it does not unblock the mint (B2) |
| 6.2, 6.3 | not covered (B10) |
| 6.4, 6.5 | not covered (B1, B2) |

## Final challenge
The strongest shortfall is B5 with B1 and B2. The plan's promise is that the release database decides, but the release path never asks it, the written order fails at the mint, and the stated blocker is not the real one. A source build is possible today, which removes the need for the rehearsal database.

## Unverified
- Whether Maskil re-sorts by `score` (its code is not here).
- Whether the battery job is a required check on GitHub (read from the workflow comment only).
- The full test suites on a bumped tree (only the release-contract test was run).
- P02's takeover test file (on another branch).

## Suggestions
- Refuse a key whose text is an exact phrase in the corpus unless the entry says so.
- Compare G13 across the two operating systems in `battery-cross-leg`.

## Scores
Intent fidelity 7. Code truth 5. No regression 7. Security 7. Executability 5. System strength 7. Consistency 7. Order and dependencies 5. Visual n/a.
