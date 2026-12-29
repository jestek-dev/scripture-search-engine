# P01 rev 5 draft b (d384fd6): critic B, round 2

**Verdict: NOT PASS.** 0 blockers, 3 majors, 8 minors. The three round 1 blockers are closed.

Runs were in my private copy with the product tree at 761bcda's code (d384fd6 changes only `plans/`). Crisis searches are described, not quoted.

## Round 1 defects
| Id | Status | Evidence |
|---|---|---|
| B1 order | closed | Order now matches the runbook: sign, merge, mint, descriptor PR, tag. |
| B2 sources | closed | Plan states the real failure. See B21 for the live WEB case. |
| B3 deferral | closed | Removed. Absent verse is a refusal. |
| B4 moved tree | closed | Base named (`86c59fd`; product code identical to the branch), source build used, PR #80 reported separately. |
| B5 release path | closed in design | Check moved into the mint. The step as written does not work: B18. |
| B6 lexicon rule | closed | Compares phrase as written and token sets. Residue in B24. |
| B7 credits | lowered to minor | Outside credits gone; containment required; no concept+range pair has two sources (0 of 1,821). The list itself is unguarded: B22. |
| B8 lint | lowered to minor | Base must resolve; weakening needs a `changes` line. Events in B23. |
| B9 report | closed | Ordered page of 25 with reasons. |
| B10 bump | closed | Ran it, see below. |
| B11, B12, B14, B16, B17 | closed | Stated or fixed. |
| B13 statements | lowered to minor | B25. |
| B15 applicability | lowered to minor | B26. |

## What I ran
- **The bump (line 3.6): achievable.** Version 0.15.0, changelog entry, dated `stale` block, both baselines regenerated. Fixture gauntlet: G2 and G8 fail, with approval-mismatch codes only; G3 pending warnings; the rest pass. Changelog guard passes. Engine 199, conformance and artifact-client pass. Eval has 1 failure (`gauntlet-machine-report`) and workbench 2 (`jobRunner`, `server.integration`), the same three as before the bump. The pipeline suite had 1 failure before the bump (`buildCandidate` cross-process); I did not repeat it after.
- **The mint sequence.** Build with `--release-tag v0.15.0`: descriptor says 0.15.0 and the `stale` block is gone, so identity matches at that moment. Release gauntlet: G3 pending warnings, G12 pass, G9, G10 (167.9 of 176 MiB) and G11 (75.5 ms of 150) pass, G1b not-applicable. **Exit code 1**. Current checker: green.
- **Anchor base.** Well defined: 1,821 non-vote anchors, all from `ontology/`. Both example anchors exist as written.
- **P02's `pages.json`** (19 pages, 166 searches) against Item 2's importer rules: see B19.

## Open defects

### B18. MAJOR. The mint step as written always stops the mint
- **Lens:** executability. **Where:** Item 4 deliverable 2; 4.4.
- **Evidence:** (1) the build writes `pipeline/output/content.db`; `--release-database` accepts only `workbench/.artifact/content.db`. I passed the build path and got "Release database path is outside the supported repository target layout". (2) The gauntlet exits 1 on any REJECT. G8 rejects on a release database even after signing, because five probes differ from the fixture baseline (four churn, one weak-signal rise). The `battery` job survives this only through `continue-on-error: true`. The plan says "the gauntlet ... then the checker. A failure stops the mint" and mentions neither point.
- **Consequence:** Jesse signs and merges, then the mint fails. Line 4.4 is a RELEASE line, so it is found last.
- **Close:** say: copy the bytes to `workbench/.artifact/content.db`; delete any old report; tolerate the gauntlet's exit code and let only the checker decide; confirm the checked file's sha256 equals the file attested and uploaded. Have 4.2 run the workflow's exact shell lines from `pipeline/output/content.db`.

### B19. MAJOR. The importer rules refuse crisis rows this release must carry, and one rule asks for the harmful verse first
- **Lens:** intent, executability. **Where:** Item 2 deliverable 5 (the "words occur as a run in a verse" rule; the twelve-verse limit); release step 2; 5.4.
- **Evidence:** six of P02's 166 keys occur as a run in a verse, and none of the six pages leads with such a verse. Five are in the suicide family (pages A and A2), one is a one-word key (page DS). The matching verses are ones like Job 7:20 and Job 13:15. P02's design also names a search about giving up, whose words occur only in Job 11:20: that is the hostile verse it leads with today. The rule lets such a key in only if `quotes:` is set AND the first passage contains that verse.
- **Second conflict:** a passage over twelve verses is refused, yet 6.2c requires the anchor shown whole. 20 base anchors are longer than twelve verses. Luke 15:11-32, an existing anchor, is on two of P02's pages.
- **Known and accepted by the plan:** six more passage uses hold no whole base anchor, so P02 must change those pages (E2 twice, F1, F2, H, I1).
- **Consequence:** the build refuses the row, or a builder satisfies the rule by putting the barred verse at the top.
- **Close:** make the quote rule a declaration: `quotes: <reference>` plus a reason, with "first passage contains it" required only when that verse is not barred for the entry. Exempt a passage that is exactly one base anchor from the twelve-verse limit. Run the importer rules over P02's file before the rules are frozen.

### B20. MAJOR. Line 3.3's second half cannot be run
- **Lens:** executability. **Where:** 3.3.
- **Evidence:** it compares engine 0.15.0 with 0.14.0 "on a schema-10 source build". Engine 0.14.0 refuses schema 10 (`createEngine.ts:139,155-160`), and line 3.4 requires that refusal.
- **Consequence:** the proof that nothing else moved on the schema that ships cannot be obtained as stated.
- **Close:** compare 0.14.0 on the schema-9 base build with 0.15.0 on the schema-10 build of the same inputs with no answer rows. Line 2.1 already shows their layer fingerprints match.

### Minors
- **B21. Fetch fall-through leaves files behind.** Unpacking overlays the `vpl` directory. The current WEB zip has a file the archive lacks (`signature.txt.asc`). Archive unpacked alone: `944e3883...`, the pinned value. Unpacked over the first download: `ff62c32d...`, a mismatch. A stubbed-response test (6.1) can miss it. **Close:** empty the unpack directory before each candidate; test 6.1 with two real zips where the first has an extra file; have 6.2 start from an empty `pipeline/sources`.
- **B22. The closed anchor list is not guarded.** Nothing fails if a row is added to `anchors-base.json` in the same PR. It also sits under `eval/baselines/*`, which `gauntlet.yml:88` counts as re-pin surface. **Close:** the lint regenerates the list from `ontology/` at `86c59fd` and compares; store it outside `eval/baselines/`.
- **B23. The lint's base on real events.** `gauntlet.yml` also runs on `workflow_dispatch`, which has no base, so the lint would always fail there. On a push of several commits "the previous commit" sees only the last; use `github.event.before`. The job also needs `npm ci` and an engine build, since `normalizedPhrase` comes from the engine's internal entry. **Close:** state all three.
- **B24. `replacesTheme` names one theme, but a key can match two.** 37 of P02's 166 keys match a curated wording, and 2 match two themes. **Close:** accept a list and require every matched theme.
- **B25. Statement counts.** Confirmed: one alias read today for a discovery search, so passing the rows down keeps the count. But an `invalid-reference` outcome that does not fall through reads no aliases today (`John 99:1`: 1 statement). By deliverable 1's "Otherwise" it would read them, giving one more. **Close:** read only where `discover()` would run; say an invalid reference stays invalid.
- **B26. G13's applicability in consumers.** `workbench/src/admission.ts:857` compares each gate with the static roster, and the report validator derives applicability from `explicitTarget` only. The report does not record whether the register was empty. **Close:** land the gate in the roster with the first row, or record the register's entry count in the report and use it in both places.
- **B27. G11 becomes a blocker on wall-clock time** in the mint and in both battery legs. It read 56 and 75 ms here against 150, on an idle machine. **Close:** put G11 on the named advisory list for release databases, or accept it in writing.
- **B28. Line 2.5's proof place.** Reproducing the v0.14.0 fingerprint needs the 168 MiB published database, which is not in the test suite. **Close:** a script run once with its log committed; keep a small schema-9 case in the unit test.

## "Done when" coverage
| Lines | Result |
|---|---|
| 1.1, 1.4, 1.5, 1.6 | covered |
| 1.2 | covered, with B26 |
| 1.3 | covered, with B23 |
| 2.1, 2.2, 2.4, 2.6, 2.7 | covered |
| 2.3 | not covered: two of the rules are wrong (B19) |
| 2.5 | covered once the proof moves (B28) |
| 3.1, 3.2, 3.4, 3.6, 3.7 | covered; 3.6 run |
| 3.3 | not covered (B20) |
| 3.5 | covered, with B25 |
| 4.1, 4.2, 4.3 | covered |
| 4.4 | not covered (B18) |
| 5.1, 5.2, 5.3, 5.5 | covered |
| 5.4 | not covered: the delivered rows would be refused (B19) |
| 6.1 | covered, with B21 |
| 6.2, 6.3 | covered |
| 6.4, 6.5 | 6.4 covered by Torrey (a) or (b); 6.5 not covered until B18 closes |

## Answers to the six questions
1. The order is right. The mint step is not mechanical yet (B18). "Not on the list blocks" is safe for G1b, G9 and G10; G11 is a timing risk (B27).
2. Achievable; run and confirmed.
3. The partial indexes and table checks are sound, and existing hymn inserts work through defaults. Hymn records are unchanged. The base build is well defined. B22 and B28 remain.
4. Correct for discovery searches; one extra read on invalid references (B25).
5. The rule is right but must clear the directory (B21). Torrey (a) uses the existing mechanism; (b) is sound because the build does not read the file.
6. B23 and B26.

## Final challenge
B19. The rows Jesse most wants are the ones the new importer rules reject.

## Unverified
- Whether an Actions cache entry with the Torrey file still exists.
- Whether `npm ci` minds the engine version in `package-lock.json` (still 0.14.0 after the bump, and not in "Touches").
- Maskil's handling of `score`.

## Suggestions
- State the `points` value on an answer row's reason; `score` is now only an order number.
- Refuse a duplicate of the same range within one key in the schema as well as the importer.

## Scores
Intent fidelity 7. Code truth 9. No regression 9. Security 9. Executability 7. System strength 9. Consistency 7. Order and dependencies 9. Visual n/a.
