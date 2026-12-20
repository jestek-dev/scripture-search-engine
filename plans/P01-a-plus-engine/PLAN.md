# P01: A+ engine implementation plan

Status: DRAFT, rev 1, 2026-12-20

Plan type: implementation plan. The design it implements is the direction document
"Final A+ direction for the Scripture Search Engine" (2026-12-19,
https://claude.ai/artifact/CCnT3DB69NL5R6f8RekSL4). Read `RESEARCH.md` beside this file
first; every figure here marked [M], [C], [Dec] or [App] is sourced there.

## Intent sheet

**Goal (Jesse's words, 2026-12-20).** "I need this to be an incredibly powerful and
efficient engine for searching. I want to utilize the concordance tools that are already
provided to help influence the direction but to strengthen it with considering other
things people search for. Please make this AAA quality."

And from 2026-12-19: "This is dealing with people receiving scripture, so hold this with
a high weight. Consider not just the engine itself but how it interacts with other
projects such as Versed and Maskil." Project rule: "Above all, theological soundness is
the highest priority in this. Results from this engine should always be connecting the
right words, concepts, and phrases to the proper scripture."

**What A+ means here (from the direction document).** Three promises:

1. **Never wrong Scripture as an answer.** No harmful or absurd first result on a
   reviewed list of dangerous searches, and a sensitive search returns reviewed passages
   only.
2. **Excellent on what people commonly ask.** On a written list of common searches
   (topics, feelings, named passages, people, places, modern words, quotations), a
   reviewed passage that a careful pastor would accept comes first.
3. **Honest everywhere else.** Every result says whether a person reviewed it or it is
   only a word match, and the engine says so when it has nothing reviewed.

**Keep list.** Nothing below changes unless an item names the exact change.

- The six covenants in `CLAUDE.md`: no AI at runtime; determinism of
  `(engineVersion, corpusFingerprint, layerFingerprint, query)`; no I/O in the engine;
  one tokenizer; explanations are contract; no theology scores.
- The data rules: fixture first, gauntlet, `NO MEASURABLE EFFECT` means do not merge.
- Gate discipline: an unrun gate is `not-applicable` with a reason; thresholds are
  reviewed data in `eval/budgets.json`; null until a real baseline exists.
- The five public methods and every existing response field. All contract changes in
  this plan are additive.
- Gates G1 to G12, the 549 golden fixtures, the signing flow for G2 and G8, the mint and
  release workflows, and the rule that a human PR merge is the admission of data.
- The 288 shipped concepts and their anchors, except the rows named in Items 4 and 7.
- Jesse's approved sensitive-categories list (2026-07-31) and the approved telemetry
  model (`docs/telemetry-and-gap-mining.md`): crisis searches are never recorded.
- World English Bible as the displayed text; attribution duties in `docs/ATTRIBUTIONS.md`.
- Maskil's live Scripture panel keeps working at every step. Versed's own local search,
  its crisis classifier and its translations are not replaced.
- The September plan (`docs/plans/2026-09-04-engine-strengthening-implementation-plan.md`)
  and the December plan (`reference/2026-12-08-a-plus-plan-rev12.md`) stay the detailed
  specifications where an item cites them. This plan chooses, orders and amends them.

**Must list.**

- Use the concordance material already provided: Torrey's topical data in the repo, the
  Torrey and Nave's lineage record, OpenBible topic votes, the uploaded concordances
  (as far as rights allow), and the September and August sweep ledgers.
- Strengthen it with what people actually search for: a written demand list drawn from
  real wording, and the routing work that connects that wording to reviewed passages.
- Powerful: named passages, people and places, exact word lookup with counts, reference
  lists and ranges, quotation recognition across translations.
- Efficient: bounded statements and parameters on every call, a smaller artifact, a
  latency budget, and a cached hosted service.
- Theological soundness above all: every new pairing of words to Scripture is reviewed
  by Jesse before it ships; sources are named, never adjudicated.
- Consider Versed and Maskil (and LH Worship Setlist) in the design.
- Honest about limits: every item states what it does not fix.

**Out of scope** (deferred by the direction document, not dropped): compact schema and
size profiles; Strong's numbers and original-language search; device test matrices;
indexing NIV, ESV or NLT text (rights); a learned or AI ranking of any kind; rebuilding
Versed's or Setlist's own search.

**References and stage.** The bar Jesse set earlier is a professional concordance and "a
theologian who knows the whole Bible". Comparable products for behaviour: a printed
exhaustive concordance (exact lookup), Nave's and Torrey (topical depth), OpenBible's
topical Bible (popular wording), and a web search engine's handling of names, synonyms
and "no good result". Stage: the engine is published (v0.14.0) and serves Maskil's web
app in production; nothing has shipped since 2026-08-31.

## How the work is released

Every release changes the result identity, so each one needs Jesse to sign the ordering
and probe baselines (workbench `/sign`), a mint run, and a tag that only Jesse can push.
The plan therefore groups work into as few releases as soundness allows.

| Release | Contents | Items | Signing rounds |
|---|---|---|---|
| **A**: engine 0.14.1, schema 10 | Safe on every platform, deterministic, 29% smaller, crisis sentences fixed | 1, 2, 3, 4a | 1 |
| **Train 1** (data, on 0.14.1) | Wrong-Scripture batch, named-passage seed | 4b | 1 |
| **B**: engine 0.15.0, schema 11 | Care rule, trust mark, word forms and match modes, containment aliases, frames | 5, 6, 7, 8 | 1 |
| **Trains 2 to 5** (data, on 0.15.0) | Demand-list routing: topics, names, people, places | 9 | 4 |
| **C**: engine 0.16.0, schema 12 | Concordance merge, exact lookup, reference grammar, quotations | 10, 11, 12 | 1 |
| **Service** (independent of B and C; follows A) | Shared hosted Scripture service, consumer contract, app rollouts, offline pack | 13, 14, 15 | none |

Order inside the list is the order of work. Items 13 and 14 start as soon as Release A
is published and proceed beside B. Item 10's data preparation (no engine change) starts
beside Train 1.

**Standing rules for every item.**

- Fixtures before the change they test, committed failing or pending in the same PR
  series, never after.
- One PR per item unless the item says otherwise; data and engine changes are never in
  the same commit unless the engine cannot be tested without the data.
- Every first-result change on the battery, the demand list and the generated probes is
  listed in the PR as improved, neutral or worse. Zero unlisted changes. A "worse" row
  blocks the PR until it is fixed or Jesse accepts it on the rulings sheet.
- Theological rulings (which passage answers which words; what a sensitive search may
  show) are Jesse's and go on a numbered rulings sheet he can answer by number.
  Engineering rulings (limits, statement shapes, file layout) default to the plan's
  recommendation and are recorded in the PR; Jesse can overturn any of them.
- Proof classes: `PASS` (the item cannot be called built without it), `RELEASE` (needed
  before it ships), `ADVISORY` (reported, blocks nothing).
- "Where" values: **cloud** (a cloud session with Node 22, the repo and the published
  artifact), **CI** (GitHub Actions on the PR), **Jesse** (his machine or account:
  signing, tags, Cloudflare, app stores), **staging** (the staging Worker), **device**
  (a real phone).
- Rollback for every release: the previous npm version and the previous artifact stay
  published; consumers pin `(engine semver, artifact descriptor)`, so rolling back is
  re-pinning. Nothing in this plan deletes a published artifact.

---

## Item 1. The three-promise check and the release ritual

**Tier:** Normal (test harness and documents; no shipped behaviour).

**Goal.** Make the three promises checkable with the fewest new parts, so that "is it
A+" has an answer that does not depend on a 19-row scoreboard, and make a release a
written sequence that someone other than its author can follow.

**Deliverable.**

1. **Registers (promise 1).** `eval/registers.json` names groups of golden fixtures:
   `crisis` (first-person crisis sentences), `harm` (searches whose wrong answer hurts:
   the "harmful five" and the prosperity deny-lists), `hijack` (a short word taking over
   an unrelated search: `Job`, `LORD`, "my job"). Gate **G13-registers** per the
   September plan D1 (`docs/plans/2026-09-04-…:25937`) as amended by the December plan P0
   item 2: it fails when any register fixture fails **or is pending**, and
   `--pending-debt-ok` does not apply to register fixtures. The 20 active `mustNotRank`
   fixtures without `coversConcepts` are assigned to a register.
2. **Demand measure (promise 2).** Gate **G14-demand** reads the demand list (built in
   Item 9; until then it reports `not-applicable: demand list not yet committed`) and
   reports, per stratum, the share of entries whose first result is reviewed and overlaps
   an accepted passage ("right-first") and the share with one in the top three. Thresholds
   in `eval/budgets.json` under `demand`, null at first. They are armed by the existing
   null-to-number protocol (three ADMIT runs) at the measured value and never lowered.
3. **Honesty assertions (promise 3).** Golden fixtures gain optional `expectedConfidence`,
   `expectedReviewed`, `expectedCare` and `expectedNotice` (checked by G3 once Items 5 and
   6 add the fields; before that a fixture using them is a schema error, so none is
   committed early).
4. **Limited test port.** `eval/src/limitedPort.ts` per December P0 item 3, SQLite mode
   only: throws above 40 bound parameters, 4 compound terms or 100,000 statement bytes;
   counts statements per public call; can reverse unordered row order. The Cloudflare D1
   leg lives in Item 13, where a Worker exists to run it.
5. **Held-out files.** `eval/heldout/` holds phrasings never used as fixtures or
   triggers, plain text (not encrypted). Protocol in `eval/heldout/README.md`: written by
   a fresh AI session given only topic names and passage names, never the lexicon or
   alias files; Jesse reads a 10% sample; a held-out file is used for one release report,
   then moves to the open set and a fresh one is written. Results on held-out files are
   reported and never gate.
6. **Release checklist.** `docs/release-checklist.md`: the exact sequence (branch, PRs,
   gauntlet, signing packet, Jesse signs at `/sign`, merge, mint workflow with
   `release_tag`, descriptor PR, Jesse pushes the tag, release workflow, smoke, consumer
   pin PRs), who does each step, and the stop conditions.
7. **Rulings sheet format.** `docs/rulings/README.md` and a template: numbered rows, each
   with the question, the evidence (query, first five results before and after), the
   recommendation and a blank for Jesse's answer. One sheet per release.

**Touches.** `eval/src/gates/` (two new gate files, `types.ts`, roster), `eval/src/gates/corpusGolden.ts` (new optional fields), `eval/registers.json`, `eval/budgets.json`, `eval/src/limitedPort.ts`, `eval/heldout/`, `docs/release-checklist.md`, `docs/rulings/`, `eval/GAUNTLET_MACHINE_REPORT.md`.

**Depends on.** None. **Affects.** Every later item uses these.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 1.1 | G13 and G14 are in the gate roster; on a branch without Item 4a's data G13 fails on the pending crisis fixtures and names them; with Item 4a's data it passes. | Two gauntlet machine reports | cloud, CI | PASS |
| 1.2 | G14 reports `not-applicable` with its reason before the demand list exists, and never `pass`. | Gauntlet report line | cloud | PASS |
| 1.3 | The limited port throws on a 41-parameter statement and counts statements; unit tests cover both. | `npm test --workspace eval` | CI | PASS |
| 1.4 | The gauntlet verdict on main is unchanged by this item apart from the two new gate lines. | Machine report diff against main | cloud | PASS |
| 1.5 | A person who has not seen this plan can list the release steps and who performs each from the checklist alone. | Jesse reads it and confirms, or a fresh session restates the steps correctly | Jesse | RELEASE |

**Critic focus.**

- No new gate can report `pass` without having run.
- G13 cannot be satisfied by leaving a crisis fixture pending.
- The demand thresholds cannot be armed by a guess.
- The held-out protocol cannot leak: the writer never sees triggers; a used file retires.
- The checklist names the human-only steps (sign, tag, Cloudflare) and does not pretend
  an agent can do them.

**Tests and rollback.** Unit tests for both gates and the port. Rollback: revert the PR;
no artifact or engine change is involved.

**Not fixed here.** This item measures; it improves no result.

---

## Item 2. Engine 0.14.1: safe on every platform, deterministic, bounded

**Tier:** High (touches every query path; a mistake changes or breaks every search).

**Goal.** The same answers as 0.14.0 on every supported database, with no call that can
exceed a platform limit, throw on unusual input, or vary with row order.

**Deliverable.** December plan P1 items 1 to 6 as written (`reference/…rev12.md:319-393`),
which are the specification. In summary:

1. Merge PR #82 unchanged; rewrite its changelog entry (0.14.1 is no longer "performance
   only").
2. No variable-length bind lists: ranges as `BETWEEN ? AND ?`; every other list as one
   JSON parameter through `json_each`; a lint test fails the build when repository code
   derives SQL text from an array length. Open-time probes by behaviour (JSON functions,
   the SQLite 3.43 `SUM` behaviour, FTS5), each with its own error message.
3. Bounded statements: at most 24 per `research`, stated as a sum over code paths and
   asserted by a unit test on adversarial input; `createEngine` budget fixed at 12.
4. Bounded input: spelling correction only for tokens of at most 24 characters and at
   most 16 unknown words; `research` caps significant tokens at 40 as `forSong` does;
   control characters stripped before any full-text phrase literal.
5. Optional tables are probed once at `createEngine`; an absent table costs no SQL and
   never throws.
6. Deterministic `matchConcepts`: among a concept's matching phrases keep, in order, most
   tokens; a phrase that occurs in the typed query; smallest `normalized`; smallest
   `phrase`.

**Deltas from the December text.** (a) `SUPPORTED_SCHEMA_VERSIONS`
(`engine/src/createEngine.ts:139`) gains `'10'` here, with schema 9 still supported, so
the engine can be published before the new artifact. (b) The December gates G24, G25 and
G28 are not created; their assertions are unit tests in `engine/test/` and
`eval/test/` using Item 1's limited port. (c) Reversed-row-order replay is added to G2's
existing determinism run as a second pass, not a new gate.

**Touches.** `engine/src/corpus/repository.ts`, `engine/src/createEngine.ts`,
`engine/src/config/engineVersion.ts` (0.14.1), `engine/CHANGELOG.md`,
`docs/COMPATIBILITY.md`, `engine/test/`, `eval/src/gates/golden.ts`.

**Depends on.** Item 1 (limited port). **Affects.** Items 3, 4, 13; Maskil's patch
(`content-service/patches/`) is deleted when Maskil pins 0.14.1 (Item 14).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 2.1 | On the published v0.14.0 artifact, `research`, `themes`, `passage`, `related` and `forSong` return byte-identical output to 0.14.0 (identity fields excluded) on the 1,160-query battery, the golden fixture queries and 3,000 fuzzed inputs, except `themes` labels that change by item 6's rule. Each exception is listed and is a phrase of the same concept. | Parity script output committed under `eval/.runs/` in the PR description | cloud | PASS |
| 2.2 | No public call binds more than 40 parameters or issues more than 24 statements (32 for `forSong`), including a 50-word paste, a 35 KB paste, a 100-letter token, a NUL byte and `related('Psalms 1:1-150:6')`, which returns instead of throwing. | Unit tests on the limited port | CI | PASS |
| 2.3 | `themes` and `research` are identical with unordered rows reversed on all 1,160 battery queries (80 differ today). | G2 second pass | CI | PASS |
| 2.4 | With each optional table dropped in turn from the fixture artifact, no public call throws. | Unit test | CI | PASS |
| 2.5 | A database without JSON functions or FTS5 is refused at open with a message naming the requirement. | Unit test with a stub port | CI | PASS |
| 2.6 | p95 latency on the probe set is not worse than 0.14.0 by more than 10% and stays inside `eval/budgets.json` `latency.p95Ms`. | G11 report, before and after | cloud | PASS |
| 2.7 | `ENGINE_VERSION` is `0.14.1`; the changelog entry lists every behaviour change; G2 and G8 are signed for the new identity. | Changelog guard; signed approvals | CI, Jesse | RELEASE |

**Critic focus.**

- "Identical output" is proven on the real release bytes, not the small fixture.
- Every repository statement was enumerated; none builds SQL from a list length.
- The statement bound is a proof over code paths, not a maximum observed on a sample.
- The `themes` exceptions are improvements or neutral, never away from the typed phrase.
- Nothing here changes a ranking weight or cap.

**Tests and rollback.** As above. Rollback: consumers re-pin 0.14.0; the 0.14.0 artifact
remains valid for both engines.

**Not fixed here.** No wrong answer changes. This item only makes the engine safe to
host and to build on.

---

## Item 3. Artifact schema 10: alias kinds, range aliases, lean build

**Tier:** High (data model change; every later data item depends on it).

**Goal.** Give the reviewed layer the row types it needs (a saying, a passage name, a
person or place, a topic word) and ship a smaller artifact with the same answers.

**Deliverable.** December plan P1 items 7 and 8 as written (`reference/…rev12.md:394-446`):

1. `curated_aliases.kind` (`hymn`, `passage-name`, `saying`, `entity`, `topic`) and
   `note`; both feed `aliasLayerFingerprint`.
2. Alias importer generalised: per-kind entry lists and provenance fields; duplicate
   rule is the triple `(normalized_raw, start, end)` for range aliases and one row per
   key for concept aliases; the two-word floor is lifted only for `entity` and `topic`
   kinds and for entries carrying the reviewed field `oneWord: true`. The same-concept
   guard stays. Source manifests (`pipeline/manifests/named-passages.json`,
   `misquotes.json`, `entities.json`, `topics.json`) and their `sourceLabel` cases ship
   here so later trains are data-only.
3. Each alias range becomes one candidate before ranking: `reference` and
   `grouping.section` are the declared range; parallels are separate rows at weight 0.9.
   `docs/implementation-plan.md` §5 and `docs/CONSUMERS.md` are amended for alias
   results.
4. Chip label by kind ("Passage:", "Saying:", "Hymn:"); a concept-target `saying` or
   `topic` alias renders exactly `Theme: <label>`.
5. Lean build inside the builder, before the fingerprint: `cross_reference_phrases`
   ships empty; five highest-voted cross-references per source verse; six unused indexes
   dropped. G10 total budget lowered to 126 MiB.

**Deltas.** None in substance. Schema `10` is written by the pipeline
(`pipeline/src/schema.ts:43`).

**Touches.** `pipeline/src/schema.ts`, `pipeline/src/importers/aliasImporter.ts`,
`pipeline/src/buildAliasLayer.ts`, `pipeline/src/buildConceptLayer.ts`,
`pipeline/src/buildCandidate.ts`, `pipeline/manifests/`, `engine/src/intents/concept.ts`
(labels, range candidate), `engine/src/corpus/repository.ts` (alias read),
`docs/CONSUMERS.md`, `docs/implementation-plan.md` §5, `docs/COMPATIBILITY.md`,
`eval/budgets.json` (`size`), `eval/test/source-labels.test.ts`,
`eval/golden/tsk-named-phrase-label.json`.

**Depends on.** Item 2. **Affects.** Items 4, 8, 9, 13 (D1 export table list), 14.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 3.1 | An artifact built at schema 10 from unchanged data returns the same results as the v0.14.0 artifact on the battery and golden queries, apart from the removed "TSK phrase" label named in the changelog. | Parity script | cloud | PASS |
| 3.2 | The built artifact is at most 126 MiB (119.67 MiB measured in December); `EXPLAIN QUERY PLAN` of every repository statement names no dropped index and no full scan of `verses`, `verse_terms` or `cross_references`. | G10 report; plan dump | cloud | PASS |
| 3.3 | A test artifact with one alias of each kind, a range alias with two parallels and a one-word `entity` key returns the declared range as one result with its parallels, with the right chip label for each kind. | Golden fixtures on the fixture artifact | CI | PASS |
| 3.4 | The importer refuses: a one-word key without the permission field; a key that is both a concept alias and a range alias; a concept alias whose words contain a lexicon phrase of its own target; an unknown kind. | Importer unit tests, one per refusal | CI | PASS |
| 3.5 | Engine 0.14.1 opens both schema 9 and schema 10; engine 0.14.0 refuses schema 10 with its existing unsupported-schema message. | Unit test; a run of the published 0.14.0 against the new file | cloud | PASS |
| 3.6 | The reviewer-side recount in `buildCandidate.ts` and the builder's fingerprint agree on the new artifact. | `npm run verify` | CI | PASS |

**Critic focus.**

- The fingerprint covers `kind` and `note`; a changed note changes the identity.
- The prune is lossless on results, proven on the full battery, not asserted.
- Maskil's D1 export (`content-service/scripts/export-d1-sql.ts:12-45`) lists tables by
  name; an empty `cross_reference_phrases` and dropped indexes do not break it.
- The one-word permission cannot be granted by a data train without a reviewed field.
- No consumer-visible field is removed.

**Tests and rollback.** As above. Rollback: re-pin the v0.14.0 artifact (schema 9), which
0.14.1 still opens.

**Not fixed here.** No alias data ships in this item except what Item 4a adds on top.

---

## Item 4. Crisis first, then the wrong-Scripture batch (data)

**Tier:** High (pastoral harm; every row is a theological pairing).

**Goal.** Remove the known harmful and absurd first results, without creating new ones.

**Deliverable, part 4a (in Release A).**

1. The crisis register: every fixture sentence of September A1.1 to A1.3 (29 sentences)
   plus `i hate myself`, each served by a **whole-query `saying` alias** to a care
   concept, with a reviewed variation matrix of 10 to 15 wordings per sentence
   (contractions, "going to", "I think I", question forms). No lexicon row of two tokens
   or fewer is added (December P2 item 1: with such rows, "thou shalt not kill" and
   "cheerful giving" lead with a comfort pack [Dec]).
2. The harmful five (December P2 item 3): two questions about suicide and sin, the
   first-person abortion sentence, the first-person childhood-abuse sentence, and "how
   should I treat my enemies" (a `saying` range alias to Matthew 5:43-48 with parallels
   Luke 6:27-36, Romans 12:17-21, Proverbs 25:21-22, and a must-not fixture keeping
   Numbers 25:17-18 out of the top three).
3. Fixtures first, in registers `crisis` and `harm`, each `withinTop: 1` on a care anchor
   with a deny list.
4. Rulings sheet A, part 1, for Jesse: per sentence, the target concept, the first five
   results after the change, and the variation matrix.

**Deliverable, part 4b (Train 1).**

5. September Phase A (A1 to A4) under the hold rule, exactly as December P2 item 1
   specifies, including the split or move of the about 17 fixture queries that an alias
   cannot serve, and the deletion of the one `concept_related` edge `godly-marriage` →
   `betrayal-and-marriage-crisis`.
6. Named passages: `ontology/aliases/named-passages.yaml`, seed 61 passages and 81 names
   grown to 150 with parallels; a phrasing gets an alias only if its first result is
   wrong today; `the rapture` gets none; John 7:53-8:11 and Mark 16:9-20 carry a `note`.
7. The thirteen packs and nine collisions that the December audit lists as needing a
   ruling, each as a failing fixture first.
8. Rulings sheet A, part 2.

**Touches.** `ontology/aliases/sayings.yaml`, `ontology/aliases/named-passages.yaml`,
`ontology/concepts/*.yaml` (September Phase A rows that ship), `eval/golden/`,
`eval/registers.json`, `docs/rulings/2026-12-release-a.md`, `docs/rulings/2027-01-train-1.md`.

**Depends on.** Items 1, 2, 3. **Affects.** Items 5 and 7 (the held short triggers return
there as `surface` rows; the aliases stay).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 4.1 | Every `crisis` and `harm` register fixture is active and passes; G13 is green. | Gauntlet report | CI | PASS |
| 4.2 | On a list of at least 120 collateral probes that share a word with the new aliases but are not crisis searches (commandment, narrative and giving queries among them), zero first results change. | Probe report in the PR | cloud | PASS |
| 4.3 | No battery first result changes other than the fixture sentences themselves (4a); for 4b every change is listed and ruled on sheet A. | Change list in the PR; sheet A | cloud, Jesse | PASS |
| 4.4 | Named passages (4b): at least 95% of the enumerated names return their declared range or a declared parallel first; held-out phrasings are reported. | G3 fixtures; held-out report | cloud | PASS |
| 4.5 | No pack ships with `NO MEASURABLE EFFECT`; no row is merged without its sheet A answer. | Admission report; sheet with Jesse's answers | CI, Jesse | PASS |
| 4.6 | Release notes state in plain words what is not yet fixed: other wordings of the crisis sentences, and the reach of the new September packs, arrive with Release B. | Release notes text | Jesse | RELEASE |

**Critic focus.**

- Every crisis sentence leads with a comfort passage a pastor would accept, in its range
  (context, not a bare verse).
- No new alias can fire on a non-crisis search (whole-query equality only in 0.14.x).
- A target pack has at least ten anchors or the fixture carries a deny list.
- The importer's same-concept guard is respected (some targets are refused; the sheet
  lists only accepted ones).
- The stated debt is stated to users of the release, not only in this plan.

**Tests and rollback.** Golden fixtures and probe lists above. Rollback: the data rows
are YAML; reverting the PR and re-minting restores the previous layer.

**Not fixed here.** Crisis wordings that nobody wrote down (Item 5 closes most of that);
one-word hijacks such as `Job` and `LORD` (Item 7).

---

## Item 5. Care: the engine knows a sensitive search and answers only with reviewed passages

**Tier:** High (pastoral harm; public contract; the centre of promise 1).

**Goal.** A person searching in crisis, in any wording that the approved list
recognises, sees only passages a person reviewed for that situation, and the app is told
so it can show help. No app has to re-implement the matching.

**Why the current design is not enough.** The matcher and its list live in the pipeline
(`pipeline/src/telemetry/categories.ts:50-61`), so each app would have to copy them, and
none has (RESEARCH §6). Whole-query aliases (Item 4a) fix only written sentences: of 48
realistic variants of the crisis sentences, a comfort pack led on 10 to 15 [Dec]. The
approved list matches by phrase inside the query ("…kill myself…"), so it recognises
variants the aliases miss.

**Deliverable.**

1. **One matcher, in the engine.** `engine/src/care/match.ts`: a pure function over the
   list. The pipeline's `buildSensitiveMatcher` becomes a re-export from
   `@jestek-dev/scripture-engine/internal`, so telemetry and search use the same code.
   One behaviour change, reviewed on sheet B: a `phrase` entry matches on **word
   boundaries** of the normalized query, not as a raw substring (today "spend it all"
   contains an approved phrase). Tokens entries are re-derived for tokenizer v2 with
   Item 7 (the September plan B.11 step 2 already requires this).
2. **The list ships in the artifact.** Tables `care_triggers(category, kind, value,
   voice)`, `care_concepts(category, concept_id, position)`,
   `care_not_to_lead(start_verse_id, end_verse_id)`, compiled from
   `pipeline/telemetry/sensitive-categories.json` (path unchanged) and a new reviewed
   file `ontology/care/care-policy.yaml`. All three feed `layerFingerprint`. Read once at
   `createEngine` inside the statement budget.
3. **Voice.** Each list entry is `personal` (first-person: "…myself", "…hitting me",
   "lost my…") or `topic` (a word such as the category nouns). Default: `phrase` entries
   are `personal`, `tokens` entries are `topic`; Jesse reviews the column on sheet B.
4. **When care applies.** `careMatched` is true when the list matches the query, or when
   a concept on the reviewed care list (`ontology/care-concepts.yaml`, September B.8)
   matches it. It is computed before ranking.
5. **What a care response contains.**
   - `personal` voice (**care-first**): results are the anchors of the category's care
     concepts in `care_concepts` order, then any other reviewed result; nothing else.
   - `topic` voice or care-concept match (**reviewed-only**): results keep their order
     but only reviewed results and whole-query exact results remain; if none remain, the
     category's care concepts are used.
   - In both: a verse on the not-to-lead list (despair, imprecation and judgment verses,
     reviewed by Jesse) is never first.
   - The outcome carries additive `care: { categories: string[], voice: 'personal' | 'topic' }`.
     Rows keep September B.8's `care?: true`.
   - A reference search (`kind: 'reference'`) is never filtered.
6. **Reason text.** A passage shown because of the care rule and not because its concept
   matched carries a `concept_anchor` reason labelled `Care: <concept label>`
   (`COPY DRAFT`), with the anchor's own source as provenance. The explanation says why
   the passage is there; it claims nothing about the reader.
7. **Fixtures and sets, written first.**
   - Open care set: at least 40 wordings per category, half `personal`.
   - Held-out care set: at least 40 per category, by Item 1's protocol; Jesse reads every
     `personal` suicide and abuse line, because this list is a pastoral judgment.
   - Look-alike set: at least 150 searches that share words with the list but are not
     sensitive (commandments, narratives, giving, "cut off", "spend it all").
8. **Consumer text.** `docs/CONSUMERS.md` and `docs/implementation-plan.md` §5: the
   crisis-resource card is shown when `care.categories` contains `suicide-self-harm` or
   `abuse` (and at the app's choice for the others); apps stop copying the list.

**Touches.** `engine/src/care/`, `engine/src/createEngine.ts` (`discover`),
`engine/src/types.ts`, `engine/src/corpus/repository.ts`, `pipeline/src/telemetry/categories.ts`,
`pipeline/src/schema.ts` (schema 11), `pipeline/src/buildConceptLayer.ts` (fingerprint),
`ontology/care/care-policy.yaml`, `ontology/care-concepts.yaml`, `eval/golden/`,
`eval/heldout/care/`, `docs/CONSUMERS.md`, `docs/implementation-plan.md` §5,
`docs/COMPATIBILITY.md`, `docs/rulings/` (sheet B).

**Depends on.** Items 1 to 4. **Affects.** Items 6 (labels), 12 (a quotation in a care
response), 13 and 14 (the service returns the flag; apps render it), telemetry (same
matcher, so the exclusion list and the care list cannot drift).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 5.1 | On the open care set, 100% of `personal` lines return a care response whose every result is reviewed and whose first result is an anchor of a care concept for that category. | G3 fixtures in register `crisis` | CI | PASS |
| 5.2 | On the held-out care set, the share of `personal` lines recognised is reported per category. Every missed line is shown to Jesse; each becomes a list entry or a recorded "not sensitive" ruling. | Held-out report; sheet B rows | cloud, Jesse | PASS |
| 5.3 | On the look-alike set, zero searches get a care response. | Fixtures with `expectedCare: none` | CI | PASS |
| 5.4 | A property test over the battery, the demand list and 5,000 generated queries: whenever `care` is present, no result lacks a reviewed reason unless it is a whole-query exact result under `topic` voice, and the first result is not on the not-to-lead list. | Property test | CI | PASS |
| 5.5 | The pipeline's telemetry matcher and the engine's matcher are the same function (one implementation, imported). | Import graph test; telemetry unit tests unchanged and green | CI | PASS |
| 5.6 | Changing one list entry changes `layerFingerprint`. | Build test | CI | PASS |
| 5.7 | Every not-to-lead verse, every care concept per category and every voice value has Jesse's answer on sheet B. | Sheet B | Jesse | PASS |
| 5.8 | `research` stays within 24 statements with the care path active. | Limited-port unit test | CI | PASS |

**Critic focus.**

- A suicidal first-person search can never lead with a word-match verse, in any wording
  the list recognises, and the held-out miss rate is shown to Jesse, not hidden.
- A Bible-study search that contains a list word (a narrative of violence, the divorce
  teaching) still returns reviewed study passages; the cost of dropping word matches
  there is stated and ruled.
- The matcher change (word boundaries) cannot silently un-flag anything telemetry
  excluded before; the diff of flagged strings on the battery is listed.
- The engine adjudicates nothing about the person; the reason text says only why the
  passage is shown.
- Determinism: care data is in the fingerprint; no I/O in the engine.

**Tests and rollback.** As above. Rollback: Release B as a whole is rolled back by
re-pinning 0.14.1 and the Train 1 artifact.

**Not fixed here.** Wordings the approved list does not recognise. The list is the
boundary of this promise, which is why the held-out misses go to Jesse each release.

---

## Item 6. The trust mark: reviewed or word match, said on every result

**Tier:** High (public contract; promise 3).

**Goal.** An app can tell, without reading reason families, whether a result is a
passage a person reviewed for the matched theme, an exact match of the typed words, or
only a verse that shares words, and can say so to the user. The engine says when it has
nothing reviewed.

**Deliverable.** September plan B.8 (`docs/plans/2026-09-04-…:23907`) as amended by
December P6 (`reference/…rev12.md:1149-1178`), with these deltas:

1. Row field `reviewed?: true` (additive): present when the row carries a reason from a
   reviewed pairing of this passage to the matched theme or name (`concept_anchor`, and
   from Item 8 `passage_name` and `entity`). It is a summary of the chips.
2. `evidenceTier` and `confidence` as specified, with the four-way partition total over
   all families and registered in G6.
3. Outcome field `notice?: 'no-reviewed-passage' | 'care-reviewed-only'` (additive):
   the first when no result is reviewed and the lead is not a whole-query exact match or
   reference; the second on a `topic`-voice care response that dropped word matches.
4. **No reordering.** Measured: a word match outranks a reviewed result on 2 of 1,146
   battery responses and 5 of 350 Versed-wording responses, and in three of those seven
   the reviewed result is from the wrong pack (RESEARCH M5). The mark labels; it does
   not sort. September B.6 (curated-order guard) and B.7 (lexical precision floor) are
   adopted as written and are the only ordering changes in this item.
5. `docs/CONSUMERS.md`: a `weak` response or the `no-reviewed-passage` notice is shown as
   "verses containing these words" (`COPY DRAFT`), never as an answer.

**Touches.** `engine/src/types.ts`, `engine/src/reasons/types.ts`, `engine/src/createEngine.ts`,
`engine/src/ranking/`, `eval/src/gates/budgetsProperty.ts` (G6 registry),
`eval/src/gates/corpusGolden.ts`, `docs/CONSUMERS.md`, `docs/COMPATIBILITY.md`,
`conformance/`.

**Depends on.** Items 1, 5. **Affects.** Items 8, 13, 14, 15.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 6.1 | Every discovery result carries `evidenceTier`; `reviewed` is present exactly when a reviewed-pairing reason is; a compile-time exhaustiveness check and a unit test prove the family partition is total. | Unit tests | CI | PASS |
| 6.2 | `confidence` matches December P6's definition on a fixture per case: whole-query anchor (strong), partial-coverage anchor (moderate), partial exact phrase (moderate), word match (weak). `video games` and `astrology` report `weak` with `no-reviewed-passage`. | Golden fixtures with `expectedConfidence` and `expectedNotice` | CI | PASS |
| 6.3 | The fields are never read by ranking (other than the care rule of Item 5): removing them from the decorate step changes no ordering. | Unit test | CI | PASS |
| 6.4 | Every ordering change from B.6 and B.7 on the battery, the Versed strings and the probes is listed and is an improvement or neutral. | G2 packet change list | cloud | PASS |
| 6.5 | The public-surface test and `docs/COMPATIBILITY.md` list the new fields as additive; an app built against 0.14 types compiles against 0.15 types. | Type test | CI | PASS |

**Critic focus.**

- "Reviewed" is never set by a word match, a cross-reference, or a commentary term.
- A partial exact-phrase fragment is not presented as strong.
- The labels describe the kind of evidence, not doctrine: no theology score.
- The notice is specific enough that an app can word it honestly.

**Tests and rollback.** As above; rollback with Release B.

**Not fixed here.** A reviewed result from the wrong pack is still marked reviewed
("god works for good" → a pack about work). That is a routing error, fixed in Items 7
to 9, and `confidence: moderate` (partial coverage) is the honest label until then.

---

## Item 7. Word forms and phrase match modes ("my job" is not Job)

**Tier:** High (tokenizer change touches every index and every match).

**Goal.** A search typed in another inflection reaches the same reviewed answer, and a
short word inside an unrelated search no longer takes it over.

**Deliverable.**

1. **Tokenizer v2** exactly as the September plan B.1 specifies
   (`docs/plans/2026-09-04-…:20471`), including its reviewed family lists (41 must-merge,
   27 must-not-merge, 9 accepted collisions), negation folding and possessive folding.
   `TOKENIZER_VERSION` becomes `2.0.0`; the pipeline and engine import the same module
   (covenant 4).
2. **Phrase match modes** per December P3 item 1 (`reference/…rev12.md:610-708`), which
   replaces September B.5: `concept_lexicon.match_mode` = `tokens` | `ordered` |
   `surface`. A `surface` row fires only when the typed query contains the phrase as a
   contiguous word run.
3. **The 68 collapsed rows are ruled, one by one.** `ontology/lexicon-inventory.yaml`
   gains `trigger: surface | bare` and loses every `pending-J12`. Sheet B prints, per
   row, the battery, probe and held-out evidence for each choice. The crisis triggers
   held in Item 4 return here as `surface` rows; their aliases stay.
4. **Possessives.** The simpler design is tried first, as the December text directs: the
   compiler emits a `gods <head>` surface phrase for each of the 60 differing possessive
   heads; the two-list runtime rule is used only if the simple design fails to reach
   the 51 possessive topics and 20 battery possessives [Dec].
5. **Word-pair invariant** per December P3 item 7, as unit and golden tests (not a new
   gate): same concept set on every inflection pair of a frozen set of at least 300
   pairs; phrase evidence stays verbatim and is never stemmed.
6. September B.2 (sole-evidence predicate), B.4 (parity dominance) and B.9 (explanations
   use surface words) as written.

**Touches.** `engine/src/tokenizer/index.ts`, `engine/src/config/engineVersion.ts`,
`engine/test/fixtures/stem-families.json`, `engine/src/corpus/repository.ts`
(`matchConcepts`), `pipeline/src/schema.ts`, `pipeline/src/importers/ontologyImporter.ts`,
`ontology/lexicon-inventory.yaml`, `ontology/concepts/*.yaml` (mode per phrase where not
default), `pipeline/telemetry/sensitive-categories.json` (tokens re-derived),
`eval/budgets.json` (`tokenizer` block), `eval/golden/`, sheet B.

**Depends on.** Items 1 to 5. **Affects.** Every index in the artifact (full rebuild);
Items 8, 9, 12; `corpusFingerprint` and `layerFingerprint` both change.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 7.1 | `Job`, `the book of Job`, `LORD`, `where was Jesus born`, `bow and arrow`, `job loss`, `judges`, `my job`, `the job` no longer lead with the hijacking pack; each is a `hijack` register fixture. | G13 | CI | PASS |
| 7.2 | Every one of the 68 rows has a ruling; zero `pending` remain; each ruling's row on sheet B shows the before and after first results and Jesse's answer. | Inventory lint; sheet B | CI, Jesse | PASS |
| 7.3 | On the frozen pair set, 100% of inflection pairs fire the same concept set, except the reviewed exempt list. | Unit and golden tests | CI | PASS |
| 7.4 | Zero battery, Versed-string or probe query loses a reviewed first result unless listed as an improvement on sheet B; held-out paraphrase recall per ruled row is reported and is not below the 0.14.1 value on the same file. | G2 packet; held-out report | cloud | PASS |
| 7.5 | The September must-merge and must-not-merge family tests pass; the five generated tokenizer reports are committed. | `npm test --workspace engine` | CI | PASS |
| 7.6 | Pipeline and engine tokenize identically: a build whose engine and pipeline tokenizer versions differ is refused at `createEngine`. | Existing version check (`createEngine.ts:161`) test | CI | PASS |
| 7.7 | The sensitive-list `tokens` entries flag the same battery strings before and after the tokenizer change, or each difference is listed and ruled. | Diff report | cloud, Jesse | PASS |

**Critic focus.**

- Covenant 4: one tokenizer module, no per-caller option.
- A `surface` ruling that loses a real paraphrase is caught by the held-out report and
  repaired with variants, not waved through.
- Exact phrase evidence is never stemmed (a verse is never labelled as containing words
  it does not contain).
- The possessive rule cannot hand an idolatry phrase ("other gods") a pack about the
  true God; the must-not fixtures listed in the December text are present.
- `myself` stays a stopword in this release (September owner ruling 1), and the plan
  does not quietly rely on it being a token.

**Tests and rollback.** As above; rollback with Release B.

**Not fixed here.** Paraphrases with no shared word ("I can't sleep at night" for
insomnia) are data work in Item 9. The `forms` concordance mode is Item 11.

---

## Item 8. The entrance: containment aliases, frames, and names that win

**Tier:** High (changes which evidence fires for most multi-word searches).

**Goal.** A reviewed name or topic word is recognised inside the way people actually
type ("what does the bible say about laziness", "story of the prodigal son"), without
letting a word inside a longer, different search take over.

**Deliverable.** December plan P3 items 2, 3, 4 and 5 as written
(`reference/…rev12.md:709-797`), with September B.3 (query-frame stripping,
`docs/plans/2026-09-04-…:22428`) as the base. In summary:

1. **Containment alias matching.** Alias keys are held in memory from `createEngine`;
   a key matches when it is a contiguous word run of the typed query; longest key first,
   then leftmost, non-overlapping.
2. **Authority rule.** After removing reviewed frame words, an alias is authoritative
   only when every remaining uncovered word is a stopword. Otherwise it appears as a chip
   in the non-authoritative family `alias_mention` with no points. A negator or
   sense-changing particle in the remainder, a possessive determiner before an entity
   key, or an article before a one-word entity key makes it non-authoritative.
3. **Frames are artifact data.** Table `query_frames(kind, phrase)` with kinds `name`,
   `topic`, `locating`, `abstain`; in `layerFingerprint`; read at `createEngine`.
   `abstain` rows withhold concept and alias evidence for the topics Jesse rules the
   engine should not answer from curated packs; care always comes first (an abstain
   phrase never withholds a care response).
4. **One-word entity keys** only for words that never occur as a lowercase word in WEB or
   KJV, are not stopwords and are not a whole one-token lexicon row; must-not fixtures
   for Mark, Grace, Faith, Hope, Joy and the short place names.
5. **New families**: `passage_name` and `entity` (authoritative), `alias_mention` (not).
   Class precedence in `compareResults`: reference, then `passage_name` / `entity`, then
   score; `yields: pack` as reviewed data for the few names whose pack is the better
   first answer.
6. **Alias and concept on one verse do not sum**: the larger counts; the other is listed
   with 0 points.
7. **Citation pairing fix** (December P3 item 5).
8. **The `entity` response block** (`entity: { name, principal, others[] }`) and its
   storage (`entities`, `entity_bearers`); rows come in Item 9.

**Deltas.** (a) The `quotation` family and its precedence are left to Item 12 and are
not created here. (b) Platform-stable arithmetic (December P3 item 6) is deferred with
device matrices: it matters when a non-Node runtime runs the engine, and under Item 13
every consumer reaches the engine through one hosted runtime. It is recorded as a
condition of any future embedded use in `docs/COMPATIBILITY.md`. (c) `pack-reviews.yaml`
and gate G26 (December P3 item 8) are not created; the merge record remains the
admission record.

**Touches.** `engine/src/createEngine.ts` (step 5b), `engine/src/corpus/repository.ts`
(`matchAliases`, frames read), `engine/src/intents/concept.ts`, `engine/src/ranking/rank.ts`,
`engine/src/reasons/types.ts`, `engine/src/reasons/display.ts`, `engine/src/types.ts`
(`entity` block), `pipeline/src/schema.ts` (`query_frames`, `entities`, `entity_bearers`,
`curated_aliases.yields`), `pipeline/src/importers/`, `ontology/frames.yaml`,
`eval/golden/`, `docs/COMPATIBILITY.md`, `docs/CONSUMERS.md`, `conformance/`, sheet B
(frame list, yields list).

**Depends on.** Items 3, 6, 7. **Affects.** Items 9 (all breadth data relies on this),
12, 13.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 8.1 | Every enumerated named passage of Item 4 returns its range first under each committed name frame and topic frame, not only as a bare name. | Golden fixtures generated from the list × frames | CI | PASS |
| 8.2 | Must-not fixtures hold: `my job`, `the job`, `not giving up` (against a `giving` key), `love of money` and `faith without works` (against one-word topic keys), `who wrote the ten commandments`, `i have no money`, and one per barred one-word name. Each is chip-only or untouched. | `hijack` register fixtures | CI | PASS |
| 8.3 | On the battery and Versed strings, every first-result change is listed; zero are worse. Held-out named-passage phrasings are reported on two fresh files. | G2 packet; held-out report | cloud | PASS |
| 8.4 | `the ten commandments`, `the Lord's Prayer`, `the golden calf`, `the Lord's Supper`, `the Passover` lead with their passage (`withinTop: 1`); `the cross` and `the devil` lead with their pack and show the named passage directly below. | Golden fixtures | CI | PASS |
| 8.5 | A changed frame row changes `layerFingerprint`; alias matching issues no statement and one statement fetches matched targets; `research` stays within 24 statements. | Build test; limited-port test | CI | PASS |
| 8.6 | An abstain phrase withholds curated evidence and yields `confidence: weak`, and a crisis sentence that contains an abstain phrase still gets its care response. | Golden fixtures | CI | PASS |
| 8.7 | The frame list, the yields list and every abstain row have Jesse's answer on sheet B. | Sheet B | Jesse | PASS |

**Critic focus.**

- The authority rule's stopword test cannot be passed by a remainder that changes the
  meaning; the negator and particle list is reviewed data.
- Two keys in one query are both non-authoritative.
- Class precedence keeps the comparison strict and total (determinism).
- A name never beats a reference the user typed.
- The cost of deferring platform-stable arithmetic is stated where a future embedder
  will read it.

**Tests and rollback.** As above; rollback with Release B.

**Not fixed here.** Only names and topic words that have rows are recognised; the rows
are Item 9. "Is X a sin" stays chip-only by design.

---

## Item 9. The demand list and the breadth trains: what people actually search for

**Tier:** High (this is promise 2; every row pairs words with Scripture).

**Goal.** Write down what people commonly search for, in their wording, with the
passages a careful pastor would accept, then route that wording to reviewed passages
until the list is answered well. Use the concordances for the passages and real wording
for the entrance.

**Why this is the main lever.** About 9 in 10 misses on common topics are routing: the
right pack exists and nothing leads the query to it [Dec]. Half of Versed's own 355
phrasings lead with a word match today [M2b].

**Deliverable, part 9a: the demand list (before any train).**

`eval/demand/demand-v1.jsonl`, one entry per search: `query`, `stratum`, `class`,
`accepted` (passages), `source`, `sensitive`. Strata and sources:

| Stratum | Size | Wording from | Accepted passages from |
|---|---|---|---|
| Everyday topics (one or two words: anxiety, laziness, money, divorce, tattoos…) | at least 250 | OpenBible one- and two-word topic names; 50 added by a second writer | existing packs, Torrey, OpenBible top passages, each accepted by review |
| Felt needs in people's own words | at least 300 | Versed's 355 `themes` strings (`evidence/versed-theme-strings.txt`) | the Versed passage they annotate, where an existing pack or Torrey corroborates it; otherwise reviewed by Jesse |
| Named passages and events | 150 | Item 4's list | the declared range |
| People and places | 100 | names allowed by Item 8's key rule | a reviewed principal passage |
| Modern vocabulary | at least 100 | the October and December audit lists | reviewed, or class `abstain` |
| Doctrinal terms | at least 100 | Torrey headings (311) and pack labels | Torrey points and pack anchors |
| Questions | at least 100 | topic frames applied to the strata above, plus the 60 everyday questions of the December quotation set | as the underlying topic |

Rules, from December P7 item 1:

- Each entry has a resolution class fixed by review before any train: `existing:<concept>`,
  `new-pack`, `entity`, `named-passage`, `lexical-ok` (the word itself is the answer) or
  `abstain`.
- A passage is accepted by default only when a second source corroborates it (an
  existing pack, Torrey, or Nave's lineage); uncorroborated OpenBible passages are
  rejected unless Jesse accepts them (67% of top-five OpenBible passages have no such
  corroboration, and some pair badly [Dec]).
- Every `sensitive` entry is Jesse's row. Topics the doctrinal basis treats as
  non-criteria resolve to a pack that anchors each side or to `abstain`.
- Entries equal to an existing trigger string are capped at 25% of any stratum, so the
  list measures real wording and not the engine's own vocabulary.
- OpenBible's CC BY attribution is committed with the list. The OpenBible topic snapshot
  is pinned by sha256 in a manifest before it is used.
- A held-out twin: three paraphrases per curated-class entry, by Item 1's protocol.

**Deliverable, part 9b: the trains (Trains 2 to 5, data only, on 0.15.0).**

Each train takes about 120 unresolved entries, everyday topics and felt needs first:

1. A one-word topic is bridged as a **concept alias** (`kind: topic`) under Item 8's
   authority rule, never as a one-token lexicon row. Multi-word bridges are `surface`
   rows or alias keys. Each bridge ships at least five reviewed variant wordings and one
   must-not fixture; a bridge that changes nothing is dropped (`NO MEASURABLE EFFECT`).
2. New packs go through the existing concept-curation skill with fixtures first. No
   concordance is imported wholesale.
3. **People and places** (`ontology/aliases/entities.yaml`): name key, reviewed
   principal passage (one narrative unit of at most two chapters), first mention, other
   bearers with a one-line identifier. Candidates come from Nave's proper-name entries
   (after its doctrinal re-admission ruling) and by hand; principals are reviewed, not
   derived (Nave's first reference is right for 23 of 44 [Dec]).
4. Anchor depth: a pack reached by the demand list has at least four anchors or a
   recorded exemption (52 concepts have fewer today [Dec]); depth candidates come from
   Item 10's pool.
5. Each train's sheet lists every first-result change; zero unlisted.

**Touches.** `eval/demand/`, `eval/heldout/demand/`, `pipeline/manifests/openbible-topic-names.json`,
`ontology/aliases/topics.yaml`, `ontology/aliases/entities.yaml`, `ontology/concepts/*.yaml`,
`eval/golden/`, `eval/budgets.json` (`demand`), `docs/ATTRIBUTIONS.md`, one rulings sheet
per train.

**Depends on.** Items 1, 3, 8 (and 7 for `surface` rows). 9a can be written beside
Release B; no train ships before Release B. **Affects.** Item 10 (depth), Item 15 (the
offline pack is cut from these rows), G14.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 9.1 | The demand list is committed with at least the stated sizes; every entry has a class and at least one accepted passage or the class `abstain`/`lexical-ok`; the trigger-equal share is at most 25% per stratum. | A lint script over the file | CI | PASS |
| 9.2 | Every accepted passage and every `sensitive` class carries a reviewer mark; Jesse has answered every sensitive row. | Sheet 9a | Jesse | PASS |
| 9.3 | G14 reports right-first and top-three per stratum on 0.15.0 before Train 2; that report is the baseline. | Gauntlet report | cloud | PASS |
| 9.4 | After each train, right-first on the list is higher than before it and no stratum is lower; the held-out twin is reported beside it. | G14 before and after | cloud | PASS |
| 9.5 | **Target after Train 5:** right-first at least 90% and top-three at least 97% on curated-class entries of every stratum; 100% of `abstain` entries carry no curated evidence. If Train 3's report shows the target is out of reach, the measured ceiling is reported to Jesse and the target is not lowered silently. | G14 report | cloud | RELEASE |
| 9.6 | Per train: every bridge has a must-not fixture; no battery or probe first result changes unlisted; no row merges without its sheet answer. | Train sheet; G13 | CI, Jesse | PASS |
| 9.7 | The held-out twin after Train 5 is reported with no target. | Held-out report | cloud | ADVISORY |

**Critic focus.**

- The list is real wording from outside the engine, and the cap on trigger-equal entries
  is enforced by a script, not by intention.
- Accepted passages are theologically sound: corroborated or Jesse-reviewed, never an
  uncorroborated crowd vote.
- The targets cannot be met by reclassifying hard entries as `lexical-ok` or `abstain`
  (their share is reported and capped on the 9a sheet: 15% of everyday topics).
- A bridge cannot hijack: one-word bridges are aliases under the authority rule.
- Jesse's review load is stated honestly (below) and is feasible.

**Review load (stated, not hidden).** About 1,200 entries, pre-filled offline: classes
and accepted passages are drafted from packs and Torrey, so Jesse rules the sensitive
rows (about 120 expected [Dec]), the uncorroborated passages and a 10% sample of the
rest. Estimated 10 to 14 hours for 9a, then 2 to 3 hours per train sheet.

**Tests and rollback.** Each train is YAML plus fixtures; reverting a train's PR and
re-minting restores the previous layer.

**Not fixed here.** Paraphrases that share no reviewed wording remain word matches,
honestly labelled (Item 6). The held-out figure will be well below the list figure; the
December trial reached 60% at best on blind paraphrases, and this plan does not claim
more.

---

## Item 10. The concordance merge: lineages, agreement, central and supporting

**Tier:** High (data model and ranking; Jesse's own idea, and a theological one).

**Goal.** Use the concordances already in hand to make each theme's passage list deeper
and better ordered: a passage that independent sources agree on, or that is central to
the theme, comes before one that a single source lists in passing. Sources are named;
none is treated as an authority on doctrine.

**Design rules (from the theme research, accepted in the direction document).**

1. **Count lineages, not titles.** A lineage is a group of sources connected by
   `derivedFrom` in `pipeline/manifests/*.json`. Torrey and Nave's are one lineage today
   (`torrey.json` declares `derivedFrom: ["nave"]`). Agreement is the number of distinct
   lineages that name a verse for a concept.
2. **Agreement is a boost, never a filter.** No passage is removed for having one source.
3. **Central or supporting** is a reviewed role on each anchor: central means the theme
   is what the passage is about; supporting means it bears on the theme.
4. **Ranges are normalised** before comparing sources (a verse inside a range counts as
   named); no position discount inside a source's list.
5. **No concordance is imported wholesale.** A source can attest an existing anchor
   mechanically; a new verse enters only through review.

**Deliverable.**

1. **Lineage in the build.** `pipeline/src/lineage.ts` computes lineage groups from the
   manifests (the same grouping G7 uses, `eval/src/gauntlet.ts:250-300`). New manifests:
   `versed-list` (pending Jesse's answer on how the list was compiled; if it was drawn
   from a topical Bible it joins that lineage), `rollout-section-tags` (the August
   display tags, own lineage, never central), and `confessional-proof-texts` only if
   Jesse rules it in.
2. **Schema 12.** `concept_anchors` gains `role TEXT NOT NULL DEFAULT 'supporting'
   CHECK (role IN ('central','supporting'))` and `lineages INTEGER NOT NULL DEFAULT 1`
   (computed by the builder per (concept, verse range), stored on each row of the
   group). Both feed `layerFingerprint`. Pack YAML gains `role:` per anchor; existing
   anchors with weight at least 0.9 are proposed as central and every proposal is
   reviewed.
3. **Torrey is read by the pipeline.** A new importer reads
   `docs/research/torrey-topical/torrey-miller-topics.json` (moved under
   `pipeline/sources/` with its manifest checksum) and a reviewed mapping file
   `ontology/merge/torrey-topic-map.yaml` (Torrey topic → concept id; 74 topics map by
   name to 64 concepts today [M1]; the rest are mapped by review or left unmapped).
   - **Attest:** where a mapped Torrey topic names a verse inside an existing anchor, the
     anchor gains the source `torrey` with a locator naming the topic. No new verse.
     304 of 588 anchors in the 64 concepts qualify today [M1].
   - **Candidates:** Torrey verses outside every anchor of the mapped concept are written
     to a review file, not to the artifact (5,720 today; 546 named under two or more
     points [M1]). Candidates named by two lineages or under two points are listed first.
4. **OpenBible and Versed attest the same way.** OpenBible topic rows attest and supply
   candidates through a reviewed topic → concept map (today only 8 packs subscribe).
   Versed's list attests 142 passages today and offers 252 candidates under topics that
   fire a concept [M2a].
5. **Ranking.** In `conceptAnchorEvidence` the anchor weight is adjusted by reviewed
   constants in `eval/budgets.json` `signalBudgets`: `centralFloor` (a central anchor
   scores at least as a 0.9 anchor) and `agreementStep` per extra lineage, capped at two
   steps. Initial values are proposed from a sweep on the demand list and battery and
   set on sheet C; the constants are registered in G6. Order inside a concept is then:
   central before supporting at equal weight, more lineages before fewer, then today's
   order. `ENGINE_VERSION` 0.16.0.
6. **Explanation.** The chip already names every agreeing source
   (`engine/src/intents/concept.ts:75-130`). It gains nothing about doctrine: role and
   agreement are not shown as a score. `Provenance` gains optional `role`.
7. **G7 update.** `SOURCE_FAMILY` gains the new source ids so the gate inspects them.
8. **Candidate review workflow.** Per concept, a sheet lists candidates with their
   sources and the verse text; an accepted candidate becomes a `supporting` anchor in the
   pack YAML with its sources, through a normal data PR with a fixture (a depth query
   from the demand list, or the anchor-depth exemption list). Uploaded "Concordance 2" is
   a checklist only until Jesse names the book and its rights are known; "Concordance 1"
   is a damaged copy of Torrey and adds nothing.

**Touches.** `pipeline/src/lineage.ts`, `pipeline/src/importers/torreyImporter.ts`,
`pipeline/src/importers/ontologyImporter.ts`, `pipeline/src/schema.ts`,
`pipeline/src/buildConceptLayer.ts`, `pipeline/src/buildCandidate.ts`,
`pipeline/manifests/`, `ontology/merge/`, `ontology/concepts/*.yaml` (`role`, added
sources), `engine/src/intents/concept.ts`, `engine/src/corpus/repository.ts`,
`engine/src/reasons/types.ts`, `eval/src/gauntlet.ts` (G7), `eval/budgets.json`,
`eval/golden/`, `docs/ATTRIBUTIONS.md`, sheet C.

**Depends on.** Items 3, 9a (demand list as the measure). The mapping files, attest
report and candidate sheets (no engine change) can be prepared beside Train 1.
**Affects.** Item 9 trains (depth candidates), Item 15.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 10.1 | The build computes lineages from manifests; Torrey plus Nave's count as one; a test manifest set with two independent sources counts two. | Pipeline unit tests | CI | PASS |
| 10.2 | The Torrey importer reproduces the [M1] counts on today's data (74 mapped topics, 304 attested anchors) before any map review, from the pinned file. | Importer report | cloud | PASS |
| 10.3 | No verse reaches the artifact from Torrey, OpenBible or Versed without being inside a reviewed anchor: the set of (concept, verse) pairs in the artifact equals the set in the pack YAML. | Build assertion | CI | PASS |
| 10.4 | With role and agreement constants at zero, results are byte-identical to before the merge (the change is inert until switched on). | Parity test | cloud | PASS |
| 10.5 | With the proposed constants, every first-result and top-three change on the demand list and battery is listed on sheet C; right-first on the demand list is not lower in any stratum; no `crisis`, `harm` or `hijack` fixture changes. | G14 before and after; G13; sheet C | cloud, Jesse | PASS |
| 10.6 | Every `central` role and every topic map row has a reviewer mark; Jesse has answered the lineage questions (Versed list; confessional proof texts; Nave's re-admission). | Sheet C | Jesse | PASS |
| 10.7 | G7 inspects every new source id (none is unmapped inside a lineage group). | G7 report | CI | PASS |
| 10.8 | No chip, label or field presents agreement or role as a doctrinal score; the explanation text is unchanged apart from added source names. | Golden reason-label fixtures; review of the diff | CI | PASS |

**Critic focus.**

- Sources that copy each other are counted once, and the count comes from manifests, not
  from a hand list that can drift.
- Agreement can only raise a passage; a single-source central passage is not buried.
- The constants are reviewed data, tuned on the demand list with every change listed,
  and the change is provably inert at zero.
- Wholesale import is impossible by construction (10.3).
- Covenant 6: the engine reports that sources name a passage; it does not adjudicate.

**Tests and rollback.** As above. Rollback: set the two constants to zero (inert) in a
data-only release, or re-pin Release B.

**Not fixed here.** The merge does not help a search that reaches no theme; that is
Item 9. Its expected effect is modest and inside a theme: better order and more depth.

---

## Item 11. Exact concordance lookup and reference grammar

**Tier:** Normal (new additive methods; existing methods unchanged except named cases).

**Goal.** Do what a printed concordance does: every verse containing a word or phrase,
with counts by book; and open any reference people commonly type.

**Deliverable.** December plan P4 as written (`reference/…rev12.md:843-1003`):
`concordance(term, options)`, `vocabulary(prefix)`, `passages(query)`; match modes
`exact`, `prefix`, `all-words`; counts in one grouped statement; case-exact matching;
contraction-split words; spelling variants; the reference grammar (chapter ranges, verse
lists, `;` lists, whole books, abbreviations, cross-book ranges); typed omissions
(`verse_notes`); `research()` gains an additive `exact` block.

**Deltas.** (a) `match: 'forms'` is not built in this release (its table needs about 12
hours of row review [Dec]); the option returns `invalid-request` with the reason "not
available in this release". (b) Edition-specific lookup (`edition: 'KJV'`) ships only if
Item 12 ships the edition text in the same release; otherwise the option accepts `WEB`
only. (c) No new gate; acceptance is by golden and unit tests and the 300-form frozen
reference set.

**Touches.** `engine/src/createEngine.ts`, `engine/src/corpus/repository.ts`,
`engine/src/reference/`, `engine/src/types.ts`, `pipeline/src/schema.ts` (`word_stats`,
`word_case_stats`, `word_variants`, `verse_notes`, `other_numbering`),
`pipeline/src/build*.ts`, `eval/golden/`, `conformance/`, `docs/COMPATIBILITY.md`,
`docs/CONSUMERS.md`.

**Depends on.** Items 2, 3. **Affects.** Items 12, 13 (new endpoints), 14.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 11.1 | For 260 terms (words, phrases, scoped), totals, per-book counts and a paged walk equal a brute-force scan of the text. | Committed scan script and test | CI | PASS |
| 11.2 | `Jesus`, `amen`, `Nebuchadnezzar`, `LORD` return their exact verse counts; `Lord GOD` and `LORD God` are distinguished in case-exact mode. | Golden fixtures | CI | PASS |
| 11.3 | At least 300 frozen positive reference forms resolve as expected; the negative list (`dan`, `mark of the beast`, `acts of kindness`, `job loss`) is not read as a reference; every reference valid in 0.15 returns what it returned, except the named changelog cases. | Reference test set; parity test | CI | PASS |
| 11.4 | Hostile input (operators, 2,000 tokens, NUL, 100-letter token) never throws; each statement binds at most 5 parameters; at most 4 statements per call. | Limited-port tests | CI | PASS |
| 11.5 | Acts 8:37 and Romans 16:25-27 return a typed note, not a bare "invalid". | Golden fixtures | CI | PASS |

**Critic focus.**

- Counts are proven against an independent scan, not against the same index.
- No existing reference behaviour changes unlisted.
- New methods add no `kind` to existing ones (consumers do not break).
- Every list or range is bounded and paged.

**Tests and rollback.** As above; rollback with Release C.

**Not fixed here.** Inflected-form lookup; original-language lookup.

---

## Item 12. Quotation recognition and "that is not in the Bible"

**Tier:** Normal (additive evidence family; the rules are specified and were measured by
an independent re-implementation).

**Goal.** A half-remembered verse in King James or modern public-domain wording finds
its verse; a famous saying that is not Scripture is answered honestly.

**Deliverable.** December plan P5 as written (`reference/…rev12.md:1005-1147`): KJV, BSB
and ASV text from pinned snapshots as contentless phrase indexes; the `quotation`
evidence family with its dominant and supporting rules; the care override; and the
locating-frame "not found" response. Plus:

1. **Sayings that are not Scripture.** A reviewed list (`ontology/aliases/misquotes.yaml`,
   kind `saying`, with `note`) for the common ones ("God helps those who help
   themselves", "cleanliness is next to godliness", "this too shall pass", "God won't
   give you more than you can handle"): each returns the reviewed note and the passages
   that do speak to the idea, or the nearest real verse where one is being misquoted.

**Deltas.** (a) Jesse uploads or approves the three pinned edition snapshots; without
them this item does not start (G1 rejects an unarchived rolling source). (b) The OEB
held-out stratum is optional.

**Touches.** `pipeline/manifests/` (three editions), `pipeline/src/build*.ts`,
`pipeline/src/schema.ts`, `engine/src/intents/quotation.ts`, `engine/src/createEngine.ts`,
`engine/src/ranking/rank.ts`, `engine/src/reasons/types.ts`, `ontology/aliases/misquotes.yaml`,
`eval/golden/`, `eval/budgets.json` (`size`), `docs/ATTRIBUTIONS.md`, sheet C.

**Depends on.** Items 5 (care), 6, 8, 11. **Affects.** Artifact size (about +12 MiB
[Dec]); Item 13.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 12.1 | On the frozen fragment set, the verse is first for at least 90% of 5- to 7-word KJV, BSB and ASV fragments (57 to 60% for KJV today), measured by a scan script that does not use engine code. | Recall report | cloud | PASS |
| 12.2 | Zero firings on 200 topical queries; every battery first-result change is listed on sheet C and none is worse except the named residue fixtures. | Report; sheet C | cloud, Jesse | PASS |
| 12.3 | The short everyday questions of the frozen set (for example "how can i be saved") keep their accepted first results. | Golden fixtures | CI | PASS |
| 12.4 | In a care response a quotation leads only at full coverage and never from the not-to-lead list. | Golden fixtures | CI | PASS |
| 12.5 | Each listed non-biblical saying returns its reviewed note; with a locating frame and no match the response says not found in the named editions. | Golden fixtures | CI | PASS |
| 12.6 | One statement, one parameter, at most four compound terms; artifact inside its new G10 budget. | Limited-port test; G10 | CI | PASS |

**Critic focus.**

- Precision before recall: a wrong "this is the verse" is worse than a miss.
- A biblical phrase inside a question does not take over the question.
- "Verbatim" is said only for an unjoined run.
- Rights: each edition's public-domain status is recorded with its manifest.

**Tests and rollback.** As above; rollback with Release C.

**Not fixed here.** NIV, ESV and NLT wording cannot be indexed; on an unindexed modern
translation the verse is first for only 28 to 41% of fragments [Dec], and results there
are labelled `moderate`.

---

## Item 13. The shared Scripture service

**Tier:** High (always: authentication, public endpoint, production data path).

**Goal.** One hosted, cached, protected endpoint that runs the published engine over the
published artifact, so every app gets the same reviewed answers, the care flag and the
trust mark without embedding the engine, and a fix reaches every app by one deploy.

**Why a service.** No app embeds the engine. Versed is Swift; the engine is TypeScript.
Maskil's web app already calls a Cloudflare Worker over D1 in production, with no
authentication and no rate limit (RESEARCH §6).

**Deliverable.**

1. **Home.** A new workspace `service/` in this repo (Worker source, D1 export script,
   deploy scripts, tests), moved from `Maskil/content-service` with history noted.
   Worker name `scripture-api`; a second Worker `scripture-api-staging`. Maskil's
   `content-service` keeps its language database and forwards Scripture calls, or the
   app calls the new host directly (Item 14 decides per app).
2. **Endpoints (versioned, read-only).** `POST /v1/research`, `/v1/themes`,
   `/v1/passage`, `/v1/related`, `/v1/for-song`; from Release C `/v1/concordance`,
   `/v1/vocabulary`, `/v1/passages`; `GET /v1/identity` (engine version and both
   fingerprints) and `GET /health`. Each response is the engine's outcome unchanged plus
   an `attribution` block (the CC BY credits from `docs/ATTRIBUTIONS.md`), so an app can
   meet its attribution duty by rendering one field.
3. **Callers and authentication.**
   - Every caller sends an app key (`x-scripture-key`). Keys are per app and per
     environment, issued by Jesse, stored hashed (SHA-256) in a Worker secret-backed
     list; a key can be revoked without a deploy of other apps.
   - **Server callers** (Setlist's Next.js server, Versed's backend, Maskil's Worker):
     secret keys, never shipped to a browser or app binary.
   - **Public clients** (Maskil's web app in the browser; a native app calling directly):
     a publishable key bound to an origin allow-list (browser) and a tighter rate limit.
     A publishable key is an identifier, not a secret; the limits are what protect the
     service.
   - No key, an unknown key or a revoked key: `401`. A browser origin not on the key's
     list: `403`. Preflight as today.
4. **Limits.** Per key and per client IP rate limits (Cloudflare rate-limiting binding);
   body at most 16 KB; query at most 500 characters (both exist today); method and path
   allow-list; `429` with `retry-after`. Values are set on a sheet from Maskil's observed
   traffic and reviewed after a month.
5. **Database.** D1, read-only at runtime: the Worker has no write path and the deploy
   role alone imports. Each artifact identity is imported into its own D1 database
   (`scripture-<fingerprint12>`); a release switches the binding, and the previous
   database is kept for rollback. The export script lists tables by name and fails when
   the artifact has a table it does not know (today an unknown table is silently
   skipped and the engine silently disables the feature).
6. **Caching.** Responses are deterministic for an identity, so the Worker caches by
   `(identity, endpoint, sha256(body))` in the Cache API with a long lifetime and purges
   by switching identity. Browser responses stay `cache-control: no-store`.
7. **Privacy.** The service stores no query text and no user identifier. Logs carry
   endpoint, status, duration, key id, identity and result `kind` only (as today). This
   keeps Jesse's approved telemetry model intact: wording is collected only by apps,
   only with consent, and never for care-matched searches.
8. **Platform leg of the engine tests.** The limited-port suite and the long-input cases
   run against a local D1 (miniflare) in CI, with `EXPLAIN QUERY PLAN` compared to
   Node's for every repository statement (the one production failure seen so far was a
   bad plan [Dec]).
9. **Operations.** Staging first; a smoke script (20 fixed queries with expected first
   results, one care query, one reference, one unauthorised call) runs against staging
   and then production after each deploy; observability on; an alert on error rate;
   rollback is `wrangler rollback` plus the previous binding. A runbook
   `service/RUNBOOK.md` covers deploy, key issue and revoke, rollback, and incident
   steps.

**Test data and safety (from the skill's backend rules).** Tests use a local D1 loaded
from the small fixture artifact. No test touches a production database. No key, token or
account id is committed; examples use made-up keys.

**Touches.** `service/` (new), `.github/workflows/service.yml` (tests on PR; deploy on
manual dispatch only), `docs/CONSUMERS.md`, `docs/architecture.md`,
`docs/release-checklist.md`; in Maskil: `content-service/` and `app/src/contentApi.ts`
(Item 14).

**Depends on.** Items 2 and 3 (Release A published). Engine releases B and C are picked
up by a new import and binding switch. **Affects.** Items 14, 15; Maskil production.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 13.1 | Access tests pass as each kind of caller: no key (401); unknown key (401); revoked key (401); publishable key from an allowed origin (200); the same key from another origin (403); a secret key from a server (200); app A's key cannot use app B's origin list or quota. | Worker tests on local D1 | CI | PASS |
| 13.2 | Limits hold: a 17 KB body and a 501-character query are refused; exceeding the rate limit returns 429 with `retry-after`; a non-listed method or path is refused. | Worker tests | CI | PASS |
| 13.3 | For 500 battery queries, each endpoint's body equals the engine's direct output on the same artifact, plus the attribution block. | Parity test on local D1 | CI | PASS |
| 13.4 | The Worker cannot write to the database: a test that attempts a write through the port fails; the runtime binding is read-only where the platform allows it, and the code has no write statement (lint). | Test and lint | CI | PASS |
| 13.5 | The export refuses an artifact with an unknown table, and a database missing an expected table fails the deploy smoke instead of serving degraded results. | Export test; smoke | CI, staging | PASS |
| 13.6 | Cache: a repeated request is served from cache; after an identity switch no response from the old identity is served. | Worker test; staging check | CI, staging | PASS |
| 13.7 | Logs contain no query text: a test greps captured logs for the test queries. | Worker test | CI | PASS |
| 13.8 | Every repository statement's plan on local D1 equals Node's and scans no large table; `createEngine` plus the worst call stays under 50 statements. | CI job | CI | PASS |
| 13.9 | On staging, the smoke script passes and p95 latency for a cached and an uncached `research` is recorded. | Smoke output | staging, Jesse | RELEASE |
| 13.10 | Production cut-over: Maskil's web app works against the new host; rollback was rehearsed once on staging. | Jesse's check; rehearsal log | Jesse | RELEASE |

**Critic focus.**

- No secret ships to a browser or app binary; publishable keys are treated as public.
- An unauthenticated or over-limit caller cannot cost money or degrade the service.
- The service adds no data collection; crisis searches leave no trace of their wording.
- A deploy can never serve a half-imported or mismatched database: identity is checked
  at start and by the smoke script.
- Maskil's live panel never breaks during cut-over; the old Worker stays until Maskil is
  moved.

**Tests and rollback.** As above. Rollback: previous Worker version and previous
binding; Maskil's old Worker remains deployed until 13.10.

**Not verified in this plan.** Cloudflare's current limits and prices; the implementing
session re-reads the platform documentation first. The agent has no Cloudflare access:
deploys, secrets and key issue are Jesse's steps or need a token he provides.

---

## Item 14. The consumer contract and the app rollouts

**Tier:** High (what people in crisis actually see is decided in the apps).

**Goal.** Each app shows the engine's answers the way the contract requires: help first
for a care response, context instead of bare verses, an honest label on word matches,
and the required credits. Each app adopts only what fits it.

**Deliverable.**

1. **Contract text.** `docs/CONSUMERS.md` and `docs/implementation-plan.md` §5 rewritten
   around the service and the new fields. An app that shows search results MUST:
   (a) show the crisis-resource card above results when `care.categories` contains
   `suicide-self-harm` or `abuse`; (b) render the passage range (context), not a bare
   verse, for reviewed results; (c) show `no-reviewed-passage` and `weak` responses as
   "verses containing these words" (`COPY DRAFT`); (d) show a reviewed mark only when
   `reviewed` is true; (e) render the attribution block; (f) never present healing
   passages as a guarantee; (g) fetch display text in its own licensed translation by
   reference where it does not show WEB. A checklist version is `docs/consumer-checklist.md`.
2. **Maskil (web).** Pin 0.14.1 and delete the patch; then move to the shared service;
   render the care card, the word-match label and the attribution; keep the 12-result
   cap. Maskil's native apps keep their own reference and exact-phrase search and gain
   theme search only if Jesse wants it (through the service when online).
3. **Versed.** Keep its local search, its crisis classifier and its translations. Two
   proposals for Jesse, each needing his go-ahead in that repo before any code:
   (a) when online and the local topic match is weak, call the service through Versed's
   backend and show reviewed references, with text from the user's translation;
   (b) contribute its 546-passage list to the merge (Item 10) and take reviewed
   additions back into `topics.json`. Versed's "support notice" stays the app's own; the
   engine's `care` flag is added to it, never replaces it.
4. **LH Worship Setlist.** No free-text Scripture search exists. Proposal: a server-side
   call to `/v1/for-song` and `/v1/themes` to suggest passages for a song or theme in the
   song form, replacing its keyword matcher only where Jesse wants. No content-security
   change is needed for a server-side call.
5. **A plan file per app**, written in that app's repo conventions, for Jesse to approve
   there. This plan does not change any app's code.

**Touches.** This repo: `docs/CONSUMERS.md`, `docs/implementation-plan.md` §5,
`docs/consumer-checklist.md`. Maskil: `content-service/`, `app/src/contentApi.ts`,
`app/src/scripture/remoteRepository.ts`, `ScripturePanel.tsx`. Versed and Setlist: plan
files only.

**Depends on.** Item 13; Items 5 and 6 for the fields (Maskil's first step, pinning
0.14.1, needs only Release A). **Affects.** The three apps.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 14.1 | The contract lists each MUST with the response field that triggers it, and the checklist can be ticked per app. | The two documents | cloud | PASS |
| 14.2 | Maskil web, on staging: a first-person crisis search shows the resource card above only reviewed passages in context; a word-match search shows the honest label; the credits are visible; a normal topic search is unchanged in feel. | Screenshots of four searches | staging, Jesse | PASS |
| 14.3 | Maskil pins 0.14.1 without the patch and its own tests pass. | Maskil CI | CI | PASS |
| 14.4 | Versed and Setlist each have a plan file Jesse has approved or declined. | The plan files and his answer | Jesse | RELEASE |
| 14.5 | The crisis card's numbers and wording are reviewed by Jesse; outside the United States the app shows a locale-appropriate resource or a neutral line. | Sheet row | Jesse | RELEASE |

**Critic focus.**

- A care response in Maskil can never appear without the help card.
- No app is asked to adopt something that weakens what it already does well (Versed's
  classifier and offline behaviour).
- The contract does not require apps to copy any list or matcher.
- Translation rights: the service sends references and WEB text; apps supply their own
  licensed text.

**Tests and rollback.** Maskil keeps its current Worker until its cut-over passes;
rollback is its previous deploy.

**Not fixed here.** Native theme search in Maskil; any Versed or Setlist code.

---

## Item 15. The offline reviewed pack

**Tier:** Normal (a derived export; no engine behaviour).

**Goal.** An app that is offline or cannot call the service can still answer the most
common reviewed searches correctly, from a file under 1 MB, without a second search
engine.

**Deliverable.** `artifacts/reviewed-pack.json`, built by the pipeline from the same
reviewed rows: concept labels, alias keys of every kind, each with its ordered passage
references (no Scripture text), roles, sources, the care list and care concepts, and
the identity it was cut from. **Lookup is exact-key only**: lowercase, strip
punctuation, collapse spaces, then equality against a key, with the reviewed frames
removed first. There is no stemming and no ranking, so no second tokenizer exists
(covenant 4). The file ships with `reviewed-pack.vectors.json` (500 input and output
pairs) so a Swift or Kotlin reader can prove it matches. A pack answer is always a
reviewed answer; anything else is "not in the offline list".

**Touches.** `pipeline/src/buildReviewedPack.ts`, `artifacts/`, `docs/CONSUMERS.md`,
`.github/workflows/mint-artifact.yml` (attach the pack to the draft release).

**Depends on.** Items 3, 5, 8, 9 (it is most useful after Train 3). **Affects.** Versed
and Maskil native, if Jesse wants it there.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 15.1 | The pack is under 1 MB, contains no Scripture text, and names the identity it was cut from. | Build test | CI | PASS |
| 15.2 | For every key in the pack, the first references equal the engine's reviewed results for the same query on the same identity. | Parity test | CI | PASS |
| 15.3 | A reference reader of under 100 lines passes all 500 vectors; the normalisation is specified in ten lines of prose. | Test | CI | PASS |
| 15.4 | Care keys return care passages and the care flag. | Vectors | CI | PASS |

**Critic focus.**

- No stemming or scoring sneaks in; the pack cannot disagree with the engine.
- It never presents an unreviewed result.
- It cannot go stale silently: the identity is inside the file and the contract says to
  show it with the app's pinned version.

**Tests and rollback.** Build tests above. Rollback: stop attaching the file.

**Not fixed here.** Offline free-text search.

---

## What this plan does not do, said once

- It does not make the engine understand wording nobody wrote down. Unseen paraphrases
  stay word matches, labelled as such.
- It does not index copyrighted translations.
- It does not replace Jesse's review. Roughly 40 to 60 hours of his review are spread
  across the sheets (Items 4, 5, 7, 8, 9, 10), plus one signing round per release.
- It does not ship size profiles, Strong's or device matrices.

## Decisions for Jesse

Recommendations are first. Decisions 1 to 4 are the direction-document decisions this
plan assumes were accepted by "build this implementation plan".

1. Accept the three promises as the definition of A+. **Recommended: yes.**
2. Ship crisis fixes inside Release A. **Recommended: yes.**
3. Sensitive searches return reviewed passages only (word matches dropped, a notice
   shown). **Recommended: yes.**
4. Engineering rulings default to the plan's recommendation; theological rulings stay
   yours. **Recommended: yes.**
5. Move the Scripture service into this repo as `service/` and protect it with app keys
   and rate limits. **Recommended: yes.**
6. Was Versed's 546-passage list compiled by hand or from a topical Bible? (It decides
   whether it counts as its own source in the merge.)
7. Confessional proof texts as a merge source. **Recommended: not in this plan.**
8. Nave's doctrinal re-admission as a candidate source for names and depth.
   **Recommended: yes, candidates only, never a runtime tier.**
9. Upload or approve pinned KJV, BSB and ASV snapshots for quotation recognition.
   **Recommended: yes, before Release C.**
10. Versed: allow an online call to the service when its local match is weak.
    **Recommended: yes, as a later, separate plan in that repo.**
11. Who writes held-out wording: a fresh AI session with you reading 10%.
    **Recommended: yes.**
