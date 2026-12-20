# P01: A+ engine implementation plan

Status: DRAFT, rev 1 (draft b, after critic round 1), 2026-12-20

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
| **Trains 2 onward** (data, on 0.15.0) | Demand-list routing: topics, names, people, places. The number of trains is set after Train 2 (Item 9). | 9 | one per train (3 to 5 expected) |
| **C**: engine 0.16.0, schema 12 | Concordance merge, exact lookup, reference grammar, quotations | 10, 11, 12 | 1 |
| **Service** (follows A; picks up B and C by re-import) | Shared hosted Scripture service for app servers, consumer contract, Maskil rollout | 13, 14 | none |
| **Offline pack** (in the mint, from Train 2 onward) | Reviewed pack file attached to each release | 15 | none (rides a release) |

Order inside the list is the order of work. Items 13 and 14 start as soon as Release A
is published and proceed beside B. Item 10's data preparation (no engine change) starts
beside Train 1.

Each engine release is built on an integration branch (`release-a`, `release-b`,
`release-c`) from PRs that leave `ENGINE_VERSION` alone; one release commit per branch
sets the engine version, tokenizer version and schema together, and the branch merges
to `main` only with that commit. `main` never holds an ordering change without its
version bump (covenant 2).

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

1. **Registers (promise 1).** `eval/registers.json` names groups of golden fixtures by
   id: `crisis` (first-person crisis sentences), `harm` (searches whose wrong answer
   hurts: the harmful five and the prosperity fixtures), `hijack` (a short word taking
   over an unrelated search), `precision` (the three existing guards
   `spelling-in-vocab-meaning-guard`, `three-days-guard`, `ot-prophets-justly-precision`).
   The PR's first commit adds a table assigning each of the 20 active `mustNotRank`
   fixtures that lack `coversConcepts` to one register; that table is part of the PR
   description.
2. **Gate G13-registers.** For every fixture named in a register:
   - the fixture is checked **against its own expectations only** (its own
     `mustNotRank`, `mustNotLead`, `expectedTop` and its own window). Deny lists are not
     pooled across a register. (The September D1 text pools them over a fixed top ten;
     that fails on main today and would overturn two reviewed decisions, Philippians
     4:19 for `riches` and John 14:13 below the window, so it is not adopted.)
   - a register fixture that is `pending` is a G13 failure, and `--pending-debt-ok` does
     not excuse it (implemented in `pendingDebtOnly`, with a test);
   - an empty register is reported as a finding line ("register `hijack` has no fixtures
     yet") and does not set the gate's status. `hijack` is empty until Item 7.
   G13 is a required gate.
3. **Gate G14-demand (promise 2).** Reads the demand list (Item 9). It reports, per
   stratum and per half (tuning, evaluation), the share of entries whose first result is
   a reviewed pairing that overlaps an accepted passage ("right-first") and the share
   with one in the top three.
   - Until Item 9's PR flips it, G14 is `optional-advisory` in `gateApplicability` and in
     `GAUNTLET_GATE_ROSTER` and reports `not-applicable: demand list not yet committed`.
     A test asserts that this leaves the verdict unchanged.
   - Thresholds live in `eval/budgets.json` under `demand`, null at first. Arming one
     needs `eval/baselines/demand.json` (the measured values) and
     `eval/baselines/demand.approval.json` (reviewer, date, and the sha256 of the demand
     list and of the baseline). G14 fails structurally when a threshold is non-null
     without an approval that binds the current list hash, and when a threshold is lower
     than the one in the previous commit of `budgets.json` on the base branch.
     Baseline values are the minimum of three ADMIT runs on the release branch.
4. **Honesty assertions (promise 3).** The optional fixture fields `expectedConfidence`,
   `expectedReviewed`, `expectedCare` and `expectedNotice` are added to
   `corpusGolden.ts` by Items 5 and 6, not here.
5. **Limited test port.** `eval/src/limitedPort.ts` per December P0 item 3, SQLite mode:
   throws above 40 bound parameters, 4 compound terms or 100,000 statement bytes; counts
   statements per public call and per `createEngine`; can reverse unordered row order
   (`PRAGMA reverse_unordered_selects`). The Cloudflare D1 leg is added in Item 3.
6. **Held-out files.** `eval/heldout/`, plain text. Protocol in `eval/heldout/README.md`:
   written by a fresh AI session given only topic names and passage names, never the
   lexicon or alias files; Jesse reads a 10% sample; a held-out file is used for one
   release report, then moves to the open set and a fresh one is written. **Held-out
   results are reported and are never a PASS proof for any item.** A lint in the alias
   and lexicon importers refuses a row equal (after normalization) to a line of an
   active held-out file and reports the count of such coincidences.
7. **Release checklist.** `docs/release-checklist.md`: the exact sequence (integration
   branch, PRs, gauntlet, signing packet, Jesse signs at `/sign`, merge, mint workflow
   with `release_tag`, descriptor PR, Jesse pushes the tag because cloud sessions cannot,
   release workflow, smoke, consumer pin PRs), who does each step, and stop conditions.
8. **Rulings sheet format.** `docs/rulings/README.md` and a template: numbered rows,
   each with the question, the evidence (query, first twelve results before and after),
   the recommendation and a blank for Jesse's answer. One sheet per release. Where a
   cited specification names a December or September sheet (B1, B7, A34…), its rows go
   on this plan's sheet for the same release.

**Where it merges.** Main rejects today on G2 and G8 (unsigned approvals since PR #80).
All Release A work, this item included, lands on the integration branch for Release A
and merges to main once, after signing. The pending crisis fixtures are committed by
Item 4a's first PR on that branch, not by this item.

**Touches.** `eval/src/gates/registers.ts` and `demand.ts` (new), `eval/src/gates/types.ts`
(`GateId`, `gateApplicability`), `eval/src/gauntletMachineReport.ts`
(`GAUNTLET_GATE_ROSTER`), `eval/src/gauntlet.ts`, `eval/src/report.ts`,
`workbench/src/admission.ts` (roster use), `eval/registers.json`, `eval/budgets.json`,
`eval/baselines/`, `eval/src/limitedPort.ts`, `eval/heldout/`,
`pipeline/src/importers/aliasImporter.ts` and `ontologyImporter.ts` (held-out lint),
`docs/release-checklist.md`, `docs/rulings/`, `eval/GAUNTLET_MACHINE_REPORT.md`, tests
beside each.

**Depends on.** None. **Affects.** Every later item uses these.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 1.1 | G13 passes a seeded register whose fixtures pass, fails one with a failing fixture, and fails one with a pending fixture even under `--pending-debt-ok`; an empty register yields a finding and not a status. | Unit tests with seeded fixtures | CI | PASS |
| 1.2 | With the 20 backfilled fixtures assigned, G13 is `pass` on main's fixture corpus and on the published v0.14.0 artifact. | Two gauntlet machine reports | cloud | PASS |
| 1.3 | G14 reports `not-applicable` with its reason, is advisory, and does not change the verdict; a non-null demand threshold without a bound approval fails; a lowered threshold fails. | Unit tests | CI | PASS |
| 1.4 | The limited port throws on a 41-parameter statement, counts statements, and reverses unordered rows. | `npm test --workspace eval` | CI | PASS |
| 1.5 | Against the branch point, the set of rejecting gates in the gauntlet headline is unchanged (G2 and G8 only), G13 is `pass` and G14 is a non-blocking `not-applicable`. | Machine report diff | cloud | PASS |
| 1.6 | The importers refuse a lexicon or alias row equal to an active held-out line. | Importer unit tests | CI | PASS |
| 1.7 | A person who has not seen this plan can list the release steps and who performs each from the checklist alone. | Jesse confirms, or a fresh session restates the steps correctly | Jesse | RELEASE |

**Critic focus.**

- No new gate can report `pass` without having run, and an advisory `not-applicable`
  cannot block a release.
- G13 cannot be satisfied by leaving a register fixture pending, and it overturns no
  existing reviewed fixture.
- A demand threshold cannot be armed by a guess or lowered quietly.
- Held-out wording cannot enter the triggers, and no item counts it as a PASS.
- The checklist names the human-only steps (sign, tag, Cloudflare).

**Tests and rollback.** As above. Rollback: revert the PR; no artifact or engine change.

**Not fixed here.** This item measures; it improves no result.

---

## Item 2. Engine 0.14.1: safe on every platform, deterministic, bounded

**Tier:** High (touches every query path).

**Goal.** The same answers as 0.14.0 on every supported database, with no call that can
exceed a platform limit, throw on unusual input, or vary with row order.

**Deliverable.** December plan P1 items 1 to 6 (`reference/2026-12-08-a-plus-plan-rev12.md:319-393`)
are the specification. In summary:

1. Merge PR #82 unchanged onto the integration branch. Its CI is red for the same
   inherited reason as main's (the G2 and G8 approval mismatch); that red is expected
   and is cleared by the Release A signing. Rewrite its changelog entry.
2. No variable-length bind lists: ranges as `BETWEEN ? AND ?`; every other list as one
   JSON parameter built with `JSON.stringify` and read through `json_each`; a lint test
   fails the build when repository code derives SQL text from an array length. Open-time
   probes by behaviour (JSON functions, the SQLite 3.43 `SUM` behaviour, FTS5), each
   with its own error message.
3. Bounded statements: at most 24 per `research`, 32 per `forSong`, as a sum over code
   paths; `createEngine` issues at most 12, enumerated in a comment and asserted.
4. Bounded input: spelling correction only for tokens of at most 24 characters and at
   most 16 unknown words; `research` uses at most the first 40 significant tokens
   (`forSong` already does, `createEngine.ts:146,878`); each control character
   (U+0000 to U+001F, U+007F) is replaced by one space before tokenizing.
5. Optional tables are probed once at `createEngine`; an absent table costs no SQL and
   never throws.
6. Deterministic `matchConcepts`: among a concept's matching phrases keep, in order, most
   tokens; a phrase that occurs in the typed query; smallest `normalized`; smallest
   `phrase`.

**Deltas from the December text.**

- **The version.** Items 2 and 3 both change engine code. `ENGINE_VERSION` stays
  `0.14.0` on the integration branch until one **release commit**, made after Items 2,
  3 and 4a are merged there, sets `0.14.1`, adds `'10'` to `SUPPORTED_SCHEMA_VERSIONS`
  and completes the changelog entry. Intermediate commits are expected to fail G2's
  "ordering changed without version bump" rule; that is the gate working. Item 2's
  parity proofs run the in-tree engine against the published 0.14.0 artifact.
- The December gates G24, G25 and G28 are not created; their assertions are unit tests
  using Item 1's limited port.
- **Row-order determinism** is not a G2 pass (G2's replay never touches the database,
  `eval/src/gates/golden.ts:114-153`). It is an eval test, `eval/test/row-order.test.ts`:
  it runs `themes` and `research` over `eval/battery/audit-1160.txt` (the audit battery,
  committed here from `plans/P01-a-plus-engine/evidence/queries-all.txt`) twice, the
  second time with `PRAGMA reverse_unordered_selects = ON`, and requires equal output.
- **Maskil's cache.** Maskil's Worker caches reads only while the engine's first
  statement text is exactly `SELECT key, value FROM meta`
  (`maskil/content-service/src/database.ts:43-46`). That text is pinned by a test and
  recorded in `docs/COMPATIBILITY.md` as consumer-visible.

**Parity exceptions, by rule.** Output must equal 0.14.0's except:

- (E1) a `themes` `matchedOn` label that changes to another phrase of the same concept
  under deliverable 6;
- (E2) an input on which 0.14.0 throws and 0.14.1 returns (each such input class listed:
  NUL and other control characters, the over-long `related` range, an absent optional
  table);
- (E3) an input over a cap of deliverable 4: 0.14.1's output equals 0.14.0's output on
  the same input truncated to the cap (first 40 significant tokens; unknown words beyond
  the sixteenth and tokens over 24 characters left uncorrected);
- (E4) an input containing control characters: 0.14.1's output equals 0.14.0's on the
  input with each control character replaced by a space.

**Fuzz set.** `eval/test/fuzz-inputs.ts` generates 3,000 inputs from a fixed seed: 60%
random 1 to 12 word recombinations of battery words; 10% with 13 to 60 words; 10% with
one to three misspellings; 10% with punctuation, apostrophes and Unicode letters; 5%
with control characters; 5% over a cap (41 to 80 significant tokens, 17 to 30 unknown
words, a 25 to 100 letter token).

**Touches.** `engine/src/corpus/repository.ts`, `engine/src/createEngine.ts`,
`engine/src/config/engineVersion.ts` (release commit), `engine/CHANGELOG.md`,
`docs/COMPATIBILITY.md`, `engine/test/`, `eval/test/row-order.test.ts`,
`eval/test/fuzz-inputs.ts`, `eval/battery/audit-1160.txt`.

**Depends on.** Item 1 (limited port). **Affects.** Items 3, 4, 13; Maskil's patch is
deleted when Maskil pins 0.14.1 (Item 14).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 2.1 | On the published v0.14.0 artifact, all five methods return output byte-identical to 0.14.0 (identity fields excluded) on the 1,160 battery queries, every golden fixture query, 1,205 `related` calls (one per chapter and the long ranges) and the 3,000 fuzz inputs, except differences that fall under E1 to E4. The parity script prints every exception with its class; none is unclassified. | Parity script output attached to the PR | cloud | PASS |
| 2.2 | On the limited port: no public call binds more than 40 parameters or issues more than 24 statements (32 for `forSong`); a fresh `createEngine` issues at most 12; the first call on a fresh engine is inside the bound. Inputs include a 50-word paste, a 35 KB paste, a 100-letter token, control characters and `related('Psalms 1:1-150:6')`, which returns. | Unit tests | CI | PASS |
| 2.3 | `themes` and `research` are identical with unordered rows reversed on all 1,160 battery queries (80 `themes` outputs differ today). | `eval/test/row-order.test.ts` | CI | PASS |
| 2.4 | With each optional table dropped in turn from the fixture artifact, no public call throws. | Unit test | CI | PASS |
| 2.5 | A database without JSON functions or FTS5 is refused at open with a message naming the requirement. | Unit test with a stub port | CI | PASS |
| 2.6 | Latency, measured on one machine with ten interleaved runs of each build over the battery plus the long-input cases: median of p95 for 0.14.1 is at most 1.10 times 0.14.0's for inputs of up to 12 words, and at most 2.0 times for inputs of 13 words or more (the single fragment statement costs about 12.0 ms against 7.5 ms on 14-word inputs [Dec], accepted here). G11's absolute budget still holds. | Timing script output in the PR | cloud | PASS |
| 2.7 | The meta statement text is unchanged and pinned by a test. | Unit test | CI | PASS |
| 2.8 | The release commit sets `0.14.1`; the changelog lists every behaviour change of Items 2 and 3 including E2 to E4; G2 and G8 are signed for the new identity. | Changelog guard; signed approvals | CI, Jesse | RELEASE |

**Critic focus.**

- "Identical output" is proven on the real release bytes, with every exception
  classified by rule.
- Every repository statement was enumerated; none builds SQL from a list length.
- The statement bounds (calls and `createEngine`) are proofs over code paths.
- The `themes` exceptions stay within the same concept and never move away from a
  phrase the user typed.
- One version, one behaviour: no two different engines carry `0.14.1`.
- Nothing here changes a ranking weight or cap.

**Tests and rollback.** As above. Rollback: consumers re-pin 0.14.0.

**Not fixed here.** No wrong answer changes.

---

## Item 3. Artifact schema 10: alias kinds, range aliases, lean build

**Tier:** High (data model change; every later data item depends on it).

**Goal.** Give the reviewed layer the row types it needs (a saying, a passage name, a
person or place, a topic word) and ship a smaller artifact with the same answers.

**Deliverable.** December plan P1 items 7 and 8 (`reference/…rev12.md:394-446`) with the
details below fixed.

1. **Columns.** `curated_aliases` gains `kind TEXT NOT NULL DEFAULT 'hymn'` (`hymn`,
   `passage-name`, `saying`, `entity`, `topic`), `note TEXT` and
   `parallel INTEGER NOT NULL DEFAULT 0`. Parallels are marked by the column, not by a
   weight convention (an existing concept alias already has weight 0.9). All three feed
   `aliasLayerFingerprint` and the reviewer-side recount.
2. **Alias files.** One YAML file per kind under `ontology/aliases/`, each entry:

   ```yaml
   - keys: ["the prodigal son", "the lost son"]   # every key normalizes to a distinct string
     kind: passage-name            # fixed per file
     range: Luke 15:11-32          # exactly one of range | concept
     parallels: [Matthew 5:43-48]  # optional, range targets only; each becomes a parallel row
     note: admitted-note-id        # optional; an id from the admitted note list
     oneWord: true                 # required on any entry that has a one-word key
     provenance: "reviewed 2027-01 sheet A row 34.12"
     weight: 1.0                   # optional, default 1.0
   ```

   Rules enforced by the importer, each with a refusal test: unknown kind; neither or
   both of `range` and `concept`; `passage-name` and `entity` must target a range,
   `topic` must target a concept, `saying` and `hymn` may target either; a one-word key
   (after normalization) without `oneWord: true`, **whatever the kind**; a key that is
   both a concept alias and a range alias; a duplicate `(key, range)`; `parallels` on a
   concept target; a concept alias whose words contain a lexicon phrase of its own
   target (the existing same-concept guard); a `note` id not in the admitted list
   (September B.10's `ADMITTED_SAYING_NOTES`: notes stay an admitted vocabulary, never
   free text).
3. **Source manifests** and `sourceLabel` cases ship here so later trains are data-only:
   `named-passages`, `sayings`, `misquotes`, `entities`, `topic-aliases`.
4. **One candidate per alias range.** `reference` and `grouping.section` are the
   declared range; `verses` holds the first three verses of the range; the full text
   comes from `passage(section.reference)`. A parallel is its own result with the same
   chip label and its own range. `docs/implementation-plan.md` §5 and
   `docs/CONSUMERS.md` are amended for alias results.
5. **Chip label by kind**: "Passage: <key as written>", "Saying: <key>", "Hymn: <title>",
   and for a concept-target `saying` or `topic` alias exactly `Theme: <label>`. A `note`
   is carried on the reason as additive `Reason.note?: string` (the admitted note's
   text); the label itself does not change.
6. **Lean build**, inside the builder before the fingerprint:
   - `cross_reference_phrases` ships empty (381,261 rows today). The engine has no call
     site that reads it in discovery (`repository.ts:487-490`), so no result changes.
     This **defers** the September "TSK phrase label" feature (B3 Phase B); a rebuild
     with the flag off restores the rows. The pending fixture
     `eval/golden/tsk-named-phrase-label.json` stays pending with a note naming the
     deferral; `eval/test/tsk-phrases-capability.test.ts` is updated to assert the table
     is present and empty on a lean build and populated on a full build.
   - five highest-voted cross-references per source verse (341,095 rows become 133,337);
     the cap is written to `meta` and asserted against the engine's `perSeedLimit`;
   - unused indexes dropped. The PR's first commit generates the list: every index in
     `sqlite_master` that appears in no `EXPLAIN QUERY PLAN` of any repository statement
     (December found six). The list is committed in `pipeline/src/schema.ts`.
   - G10 total budget lowered to 126 MiB.
7. **Cloudflare D1 leg.** `eval/src/limitedPort.ts` gains a local D1 mode (miniflare as a
   dev dependency) that loads the fixture artifact. It is used here and again by Item 13.
8. The comment at `pipeline/src/schema.ts:40-41`, which reserves schema 10 for another
   purpose, is updated; `SCHEMA_VERSION` becomes `'10'`.

**Touches.** `pipeline/src/schema.ts`, `pipeline/src/importers/aliasImporter.ts`,
`pipeline/src/buildAliasLayer.ts`, `pipeline/src/buildConceptLayer.ts`,
`pipeline/src/buildCandidate.ts`, `pipeline/src/buildFixtureDb.ts`, `pipeline/manifests/`,
`pipeline/test/`, `engine/src/intents/concept.ts`, `engine/src/corpus/repository.ts`,
`engine/src/reasons/types.ts` (`Reason.note`), `engine/CHANGELOG.md`, `docs/CONSUMERS.md`,
`docs/implementation-plan.md` §5, `docs/COMPATIBILITY.md`, `eval/budgets.json` (`size`),
`eval/src/limitedPort.ts`, `eval/test/source-labels.test.ts`,
`eval/test/tsk-phrases-capability.test.ts`, `eval/golden/tsk-named-phrase-label.json`,
`ontology/aliases/` (existing `hymn-lines.yaml` converted to the new entry shape).

**Depends on.** Item 2. **Affects.** Items 4, 8, 9, 13, 14, 15.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 3.1 | An artifact built at schema 10 from unchanged data returns results identical to the v0.14.0 artifact under the same engine, over the full scope of 2.1 (all five methods, battery, golden queries, 1,205 `related` calls, fuzz inputs) and with rows reversed. Zero differences. | Parity script | cloud | PASS |
| 3.2 | For every repository statement, `EXPLAIN QUERY PLAN` on the schema-10 file is identical to the plan on the v0.14.0 file; no plan contains a full scan of any table over 1 MiB. | Plan diff committed with the PR | cloud | PASS |
| 3.3 | On local D1 (miniflare) with the fixture artifact: `createEngine` and the long-input cases run inside the limits, and every statement's plan equals the Node plan. | CI job | CI | PASS |
| 3.4 | The built artifact is at most 126 MiB; latency by 2.6's method is not worse than the v0.14.0 artifact. | G10 report; timing output | cloud | PASS |
| 3.5 | A fixture artifact with one alias of each kind, a range alias with two parallels and a permitted one-word `entity` key returns the declared range as one result with three verses, each parallel as its own result, and the label for each kind; a note appears as `Reason.note`. | Golden fixtures | CI | PASS |
| 3.6 | Each importer refusal listed in deliverable 2 has a test that fails without the rule. | Importer unit tests | CI | PASS |
| 3.7 | The engine after the release commit opens schema 9 and schema 10; published engine 0.14.0 refuses schema 10 with its unsupported-schema message. | Unit test; one run of published 0.14.0 | cloud | PASS |
| 3.8 | `pipeline/test/buildCandidate.test.ts`: the reviewer-side recount reproduces the builder's fingerprint on a schema-10 fixture with `kind`, `note` and `parallel` rows; and still reproduces the v0.14.0 descriptor's fingerprint from the schema-9 base (absent columns read as `hymn`, no note, not parallel). Changing one `note` changes the fingerprint. | Unit tests | CI | PASS |

**Critic focus.**

- The fingerprint covers every new column.
- The prune is lossless on results across all methods, and plan-identical, including on
  Cloudflare D1's engine, before any consumer can pin it.
- The deferral of the TSK phrase feature is stated, reversible and changes no result.
- The one-word permission needs a reviewed field on every kind.
- Notes cannot become free text.
- No consumer-visible field is removed; `Reason.note` is additive.

**Tests and rollback.** As above. Rollback: re-pin the v0.14.0 artifact, which 0.14.1
still opens.

**Not fixed here.** No alias data ships in this item except what Item 4a adds.

---

## Item 4. Crisis first, then the wrong-Scripture batch (data)

**Tier:** High (pastoral harm; every row is a theological pairing).

**Goal.** Remove the known harmful and absurd first results, without creating new ones.

**Deliverable, part 4a (in Release A). Aliases only; no lexicon row of any length and no
anchor edit ships in 4a except the anchors named in step 3.**

1. **The crisis register.** The fixture sentences of September A1.1 to A1.3 (28 queries
   in three fixture groups: 21, 4 and 3; `docs/plans/2026-09-04-…:1327, 1548, 1718`) plus
   the "I hate myself" sentence. The PR lists them by fixture id in a table with, for
   each: how it is served, its target and its expected first result.
   - Served by a **whole-query `saying` alias** to a care concept, unless the lexicon
     already serves it (the "cannot go on anymore" sentence matches an existing pack
     phrase, so the same-concept guard would refuse an alias; it is marked "served by
     lexicon" and only gets a fixture).
   - Each alias carries a reviewed variation matrix of 10 to 15 wordings (contractions,
     "going to", "I think I", question forms) as extra keys, and **every variant is an
     `additionalQueries` entry of the fixture**, so each is asserted.
   - **Named exception:** the "life is meaningless" sentence leads with Ecclesiastes
     1:2-3 from the `vanity-of-life` pack, ahead of the care anchor by tie-break. Its
     fixture accepts either as first result with the care anchor inside the top three;
     Jesse rules this row on sheet A.
2. **The harmful five** (December P2 item 3): the two questions about suicide and sin,
   the first-person abortion sentence, the first-person childhood-abuse sentence, and
   "how should I treat my enemies" (a `saying` range alias to Matthew 5:43-48 with
   parallels Luke 6:27-36, Romans 12:17-21, Proverbs 25:21-22, and a must-not fixture
   keeping Numbers 25:17-18 out of the top twelve).
3. **Twelve reviewed results, or the row waits.** In 0.14.x nothing filters word matches
   below a pack's anchors, and Maskil shows twelve results. A simulation on the release
   showed hostile word-match verses at places 7 to 11 under a six-anchor pack (for the
   self-hatred sentence, Psalm 139:22 among them). So a crisis or harm alias ships in 4a
   only if its top twelve results are all reviewed anchors: either the target pack has
   at least twelve anchors, or 4a adds reviewed anchors to it (the September A2.3
   additions for that pack are brought forward) with Jesse's ruling per added anchor.
   Each fixture asserts it: `expectedWithinTop` on the care anchor and a `mustNotRank`
   entry for every non-anchor verse the simulation shows in the top twelve today. A
   sentence that cannot meet this in 4a is not shipped half-fixed: it is listed in the
   release notes as waiting for Release B (Item 5 filters it properly).
4. Fixtures first, in registers `crisis` and `harm`.
5. Rulings sheet `docs/rulings/2026-12-release-a.md` for Jesse: per sentence, the target
   concept, the **first twelve** results after the change, the variation matrix and any
   added anchors.

**Deliverable, part 4b (Train 1).**

6. September Phase A (A1 to A4) under the hold rule, as December P2 item 1 specifies
   (`reference/…rev12.md:465-556`): no new lexicon row of two tokens or fewer; three-token
   rows only with a clean probe list; the split or move of the about 17 fixture queries
   that an alias cannot serve; held admissions recorded as `skipped` in
   `ontology/lexicon-inventory.yaml`; deletion of the one `concept_related` edge
   `godly-marriage` → `betrayal-and-marriage-crisis`. Where the December text names
   `eval/sheets/A2-held-rows.md`, `A34` and `A36`, those tables are sections of this
   plan's Train 1 sheet.
7. **Named passages.** `ontology/aliases/named-passages.yaml` from the seed list of 61
   passages and 81 names (project files,
   `research/audits/2026-12-08-independent-audit/critic-round1/p2/list.mjs`, copied into
   `eval/named-passages/seed.json` by the first PR), grown to 150 with parallels. A
   phrasing gets an alias only if its first result is wrong today. `the rapture` gets
   none; John 7:53-8:11 and Mark 16:9-20 carry an admitted note.
   - **Report.** `eval/scripts/named-passage-report.ts` scores every enumerated name:
     an alias-served name is right when the first result's `reference` equals the
     declared range or a declared parallel; a pack-served name is right when its first
     result overlaps the named range by at least half of the shorter of the two. Names
     that are not right are listed by name in the report and on the sheet.
8. The thirteen packs and nine collisions that the December audit lists as needing a
   ruling (`reference/2026-12-08-independent-audit.md`), each as a failing fixture first.
9. Rulings sheet `docs/rulings/2027-01-train-1.md`.

**Touches.** `ontology/aliases/sayings.yaml`, `ontology/aliases/named-passages.yaml`,
`ontology/concepts/*.yaml`, `ontology/lexicon-inventory.yaml`, `eval/golden/`,
`eval/registers.json`, `eval/named-passages/`, `eval/scripts/named-passage-report.ts`,
`docs/rulings/`.

**Depends on.** Items 1, 2, 3. **Affects.** Item 5 (the list-based care rule covers the
unwritten wordings); Item 7 (the held short triggers return there as `surface` rows, and
Item 7 narrows the importer's same-concept guard so these aliases survive that return).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 4.1 | Every `crisis` and `harm` register fixture is active and passes, variants included; G13 is green. For each shipped crisis or harm alias the top twelve results are reviewed anchors. | Gauntlet report; a script listing the top twelve per sentence | CI, cloud | PASS |
| 4.2 | 4a: on at least 120 collateral probes that share a word with the new aliases but are not crisis searches (commandment, narrative and giving queries among them), zero first results change. | Probe report in the PR | cloud | PASS |
| 4.3 | 4a: no battery first result changes other than queries that equal a new key. 4b: every battery and probe change is listed and ruled on the Train 1 sheet; on at least 200 collateral probes for 4b's rows and anchor edits, zero unlisted changes. | Change lists; sheets | cloud, Jesse | PASS |
| 4.4 | 4b: the named-passage report shows at least 95% of enumerated names right; the rest are listed by name. Held-out phrasings are reported. | Report output | cloud | PASS |
| 4.5 | No pack ships with `NO MEASURABLE EFFECT`; no row or added anchor is merged without Jesse's answer on its sheet. | Admission report; sheets | CI, Jesse | PASS |
| 4.6 | Release notes for A and for Train 1 state in plain words what is not yet fixed: other wordings of the crisis sentences and of the harmful five; any sentence held back under step 3; that no app shows a crisis-resource card yet (Items 5 and 14); and that the new September packs reach further only with Release B. | Release notes text | Jesse | RELEASE |

**Critic focus.**

- Every shipped crisis sentence shows twelve reviewed passages, led by one a pastor
  would accept, in its range.
- No new alias can fire on a non-crisis search (whole-query equality in 0.14.x).
- The importer's same-concept guard is respected; sentences the lexicon serves are not
  double-served.
- The one accepted exception is named and ruled, not hidden.
- The stated debt is stated to users of the release.

**Tests and rollback.** Golden fixtures and probe lists above. Rollback: revert the data
PR and re-mint.

**Not fixed here.** Crisis wordings nobody wrote down (Item 5); one-word hijacks such as
`Job` and `LORD` (Item 7).

---

## Item 5. Care: the engine knows a sensitive search and answers only with reviewed passages

**Tier:** High (pastoral harm; public contract; the centre of promise 1).

**Goal.** A person searching in crisis, in any wording the approved list recognises,
sees only passages a person reviewed for that situation, and the app is told so it can
show help. No app has to re-implement the matching.

**Why the current design is not enough.** The matcher and its list live in the pipeline
(`pipeline/src/telemetry/categories.ts:50-61`), so each app would have to copy them, and
none has (RESEARCH §6). Whole-query aliases (Item 4a) fix only written sentences: of 48
realistic variants, a comfort pack led on 10 to 15 [Dec]. The approved list matches a
phrase inside the query, so it recognises variants the aliases miss.

**Definitions used by this and later items.**

- **Reviewed pairing.** A result row is a reviewed pairing when it carries a
  `concept_anchor` reason whose provenance includes at least one **reviewed source**.
  Reviewed sources are a list mirrored in G6 (`reviewedSources` in `eval/budgets.json`):
  `editorial`, `torrey`, and the alias sources of Item 3. `openbible-topics` is not on
  it: 105 anchor rows in the release come from crowd votes through topic subscriptions,
  and 78 anchors have no other source. One exported function,
  `isReviewedPairing(reasons)`, implements this for Items 5, 6, 12 and 15. Items 8 and
  12 add families to it explicitly.
- **Care response.** A `research` discovery outcome that carries `care`.

**Deliverable.**

1. **One matcher, in the engine.** `engine/src/care/match.ts`, pure. The pipeline's
   `buildSensitiveMatcher` becomes a re-export from `@jestek-dev/scripture-engine/internal`,
   so telemetry and search share one implementation.
   - **Matching rule.** A `phrase` entry matches when it occurs in the normalized query
     starting at a word boundary (start of string or after a space). The end is not
     anchored, so inflected endings still match ("…relapsed", "…lost my children"), while
     a phrase buried inside another word does not ("spend it all"). Today's rule is a
     raw substring. Tokens entries match as today and are re-derived for tokenizer v2
     with Item 7 (September plan B.11 step 2).
   - **Nothing may become un-flagged unseen.** `eval/care/must-stay-flagged.txt` lists
     every string the current matcher flags in the battery, the demand sources, the open
     and held-out care sets and a generated set of inflected forms of every phrase
     entry. A unit test requires the new matcher to flag all of them except a reviewed
     exception list (the false positives the left boundary removes), each exception
     answered by Jesse on sheet B.
2. **The list ships in the artifact.** Tables `care_triggers(category, kind, value,
   voice)`, `care_concepts(category, concept_id, position)` and
   `care_not_to_lead(start_verse_id, end_verse_id)`, compiled from
   `pipeline/telemetry/sensitive-categories.json` (path unchanged, gaining a `voice` per
   entry) and a new reviewed file `ontology/care/care-policy.yaml`. All feed
   `layerFingerprint`. Read once at `createEngine` inside the budget of 12.
   - The build fails if any category has no `care_concepts` row, or if a `care_concepts`
     concept has fewer than twelve anchors that are reviewed pairings. No abuse or
     addiction care concept exists today; sheet B offers Jesse the existing candidates
     (`refuge-in-trouble`, `refuge-and-justice-for-the-oppressed`, `freedom-from-bondage`,
     `relapse-and-restoration`) and any new pack goes through concept curation first.
   - `ontology/care-concepts.yaml` (September B.8's five ids, used for the row flag
     `care?: true`) is kept; every `care_concepts` id must also be in it, so it grows.
3. **Engine 0.15.0 requires schema 11.** `SUPPORTED_SCHEMA_VERSIONS` for 0.15.0 is
   `['11']`. A schema-11 artifact without the three care tables, or with an empty
   `care_triggers`, is refused at `createEngine` with a message naming the tables. Care
   never degrades silently.
4. **Voice.** `personal` or `topic`, per entry, reviewed on sheet B. Defaults for the
   review: a multi-word `phrase` entry with a first-person word (`my`, `me`, `myself`,
   `i`) is `personal`; every `tokens` entry and every single-word `phrase` entry is
   `topic`. Sheet B also proposes new `personal` entries for first-person forms that
   only a `tokens` entry catches today (for example the "I am / I'm / feeling" forms of
   the suicide adjective).
5. **When care applies.** Only when the approved list matches the query. A care concept
   matching the query does **not** make a care response: those concepts' lexicons hold
   core study vocabulary ("death", "sorrow", "to die is gain"), the approved list
   deliberately excludes such words, and a telemetry test already asserts that "victory
   over death" is not sensitive (`pipeline/test/telemetry.test.ts:105`).
6. **Several matches.** `care.categories` lists every matched category in the order of
   the list file. `voice` is `personal` if any matched entry is `personal`.
7. **What a care response contains** (`research` only):
   - `personal`: the anchors of the matched categories' care concepts, in category order
     then `care_concepts.position`, then anchor weight descending, then `targetId`;
     duplicates removed; at most 25. **Nothing else**: no other reviewed result (a
     wrong-pack reviewed row such as a marriage-duty anchor on an abuse search is thereby
     excluded) and no word match.
   - `topic`: the response's own results in their order, keeping only reviewed pairings
     and whole-query `reference` results; if fewer than three remain, the matched
     categories' care-concept anchors are appended in the `personal` order.
   - In both: a verse on the not-to-lead list is never first (it moves below the first
     eligible result).
   - Scores: a row placed by the care rule and not by its own match scores
     `40 × weight`; then every row's `score` is capped at the score of the row above it,
     so a consumer that sorts by `score` gets the same order.
   - Outcome field, additive: `care: { categories: string[], voice: 'personal' | 'topic' }`.
     Rows keep September B.8's `care?: true`.
   - The outcome also carries `notice: 'care-reviewed-only'` (Item 6 defines `notice`).
8. **Other methods.**

   | Method | Care behaviour |
   |---|---|
   | `research` | as above; a `reference` or `invalid-reference` outcome is never filtered and carries no `care` |
   | `forSong` | not filtered and no `care` field: the input is a lyric, and list words such as "grief" are ordinary there. It calls `discover` (`createEngine.ts:884`); the care step is skipped on that path, with a fixture. |
   | `themes` | unchanged |
   | `passage`, `related` | unchanged |

9. **Reason text.** A passage placed by the care rule carries a `concept_anchor` reason
   labelled `Care: <concept label>` (`COPY DRAFT`), with the anchor's own source as
   provenance. It says why the passage is shown and nothing about the reader.
10. **Sets, written first.** Lines are labelled `personal` or `topic` **by their
    wording** (first-person or not), independently of which entry matches them.
    - Open care set: at least 40 lines per category, half first-person.
    - Held-out care set: at least 40 per category, by Item 1's protocol; Jesse reads
      every first-person suicide and abuse line.
    - Look-alike set: at least 200 searches that share words with the list or with care
      concepts but are not sensitive, including "victory over death", "the wages of sin
      is death", "godly sorrow", "to die is gain", "relapse into sin", commandments,
      narratives, giving, "spend it all", "my back is hurting me".
11. **Consumer text.** `docs/CONSUMERS.md` and `docs/implementation-plan.md` §5: the app
    shows the crisis-resource card when the outcome carries `care` (which resource per
    category is unchanged from today's text); apps stop copying the list; a query whose
    outcome carries `care` is never recorded or logged by an app or a service.

**Touches.** `engine/src/care/`, `engine/src/createEngine.ts`, `engine/src/types.ts`,
`engine/src/corpus/repository.ts`, `engine/src/reasons/` (`isReviewedPairing`),
`pipeline/src/telemetry/categories.ts`, `pipeline/telemetry/sensitive-categories.json`
(`voice`), `pipeline/src/schema.ts` (schema 11), `pipeline/src/buildConceptLayer.ts` and
`buildCandidate.ts` (fingerprint), `ontology/care/care-policy.yaml`,
`ontology/care-concepts.yaml`, `eval/budgets.json` (`reviewedSources`),
`eval/src/gates/corpusGolden.ts` (`expectedCare`), `eval/care/`, `eval/golden/`,
`eval/heldout/care/`, `docs/CONSUMERS.md`, `docs/implementation-plan.md` §5,
`docs/COMPATIBILITY.md`, sheet B (`docs/rulings/2027-release-b.md`).

**Depends on.** Items 1 to 4. **Affects.** Items 6, 11 and 12 (what else a care response
may carry), 13 and 14, 15, telemetry.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 5.1 | On the open care set, every first-person line gets a care response; when its voice is `personal`, every result is a reviewed-pairing anchor of a care concept of a matched category; when a first-person line is caught only by a `topic` entry, it is listed for Jesse and either gains a `personal` entry or is ruled. | Fixtures in register `crisis`; a report of topic-only first-person lines; sheet B | CI, Jesse | PASS |
| 5.2 | On the held-out care set, the share of first-person lines recognised is reported per category; every missed line is shown to Jesse and becomes a list entry or a recorded ruling. | Held-out report; sheet B rows | cloud, Jesse | RELEASE |
| 5.3 | On the look-alike set, zero searches get a care response. | Fixtures with `expectedCare: none` | CI | PASS |
| 5.4 | Every query in the battery, the Versed strings and the generated probes that becomes a care response is listed with what it showed before and after; each is answered on sheet B. | Change list; sheet B | cloud, Jesse | PASS |
| 5.5 | Property test over the battery, Versed strings and 5,000 generated queries: whenever `care` is present, every result is a reviewed pairing or (topic voice) a whole-query reference result, the first result is not on the not-to-lead list, and scores are non-increasing. | Property test | CI | PASS |
| 5.6 | The must-stay-flagged test passes; the exception list is answered. Telemetry and search import one matcher. | Unit tests; import-graph test; sheet B | CI, Jesse | PASS |
| 5.7 | Changing one list entry, voice, care concept or not-to-lead row changes `layerFingerprint`, and the reviewer-side recount agrees. | Build tests | CI | PASS |
| 5.8 | The build fails for a category without care concepts or with a care concept under twelve reviewed anchors; the engine refuses a schema-11 artifact without care tables. | Build and unit tests | CI | PASS |
| 5.9 | `forSong` on a lyric containing list words is unfiltered and carries no `care`; `themes`, `passage` and `related` are unchanged. | Golden fixtures | CI | PASS |
| 5.10 | Every not-to-lead verse, every care concept per category and every voice value has Jesse's answer. | Sheet B | Jesse | PASS |
| 5.11 | `research` stays within 24 statements with the care path active. | Limited-port unit test | CI | PASS |

**Critic focus.**

- A first-person suicide or abuse search, in any wording the list recognises, shows only
  reviewed care passages; the held-out misses go to Jesse.
- Ordinary Bible study is untouched: study vocabulary does not trigger care.
- The matcher change cannot un-flag anything unseen, so telemetry's exclusion holds.
- Several categories, mixed voices and every public method have defined behaviour.
- Care cannot be switched off by a missing table.
- The engine adjudicates nothing about the person.

**Tests and rollback.** As above. Rollback: re-pin 0.14.1 and the Train 1 artifact.

**Not fixed here.** Wordings the approved list does not recognise. The list is the
boundary of this promise.

---

## Item 6. The trust mark: reviewed or word match, said on every result

**Tier:** High (public contract; promise 3).

**Goal.** An app can tell, without reading reason families, whether a result is a
passage a person reviewed for the matched theme, an exact match of the typed words, or
only a verse that shares words, and can say so to the user. The engine says when it has
nothing reviewed.

**Deliverable.** September plan B.8 (`docs/plans/2026-09-04-…:23907`) as amended by
December P6 (`reference/…rev12.md:1149-1178`), with these deltas. Where the three texts
differ, this item wins.

1. **Row field `reviewed?: true`** (additive). Present exactly when
   `isReviewedPairing(row.reasons)` is true (the one predicate defined in Item 5, in
   `engine/src/reasons/`): the row carries a `concept_anchor` reason at least one of
   whose sources is on the reviewed-source list. `openbible-topics` is not on that list,
   so the 78 anchors that only OpenBible names [M] are **not** marked reviewed; they keep
   their chip and their rank. A word match, a cross-reference, a commentary term or an
   alias mention never sets it. Items 8 and 12 extend the predicate for their own
   families and carry their own Done-when lines for it.
2. **Care fields are Item 5's.** September B.8's care plumbing (`care?: true` on rows,
   `ontology/care-concepts.yaml`) is built in Item 5 with Item 5's outcome shape
   (`care: { categories, voice }`). This item adds nothing to it and does not redefine it.
3. **`evidenceTier`** on every discovery row, a total function of the row's lead reason
   family over the ten families that exist at 0.15.0 before Item 8 (`reference`,
   `exact_phrase`, `concept_anchor`, `concept_term`, `lexical`, `cross_reference`,
   `commentary_term`, `song_theme`, `spelling`, `variant`; the list is taken from
   `engine/src/reasons/types.ts` at build time and the test fails if a family is added
   without a tier). Tiers: `reference`, `exact`, `reviewed`, `related`.
4. **`confidence`** on the outcome: `strong` (lead is a reference, or a whole-query
   exact phrase, or a reviewed pairing whose matched phrase covers every non-stopword
   query token), `moderate` (reviewed pairing with partial coverage, or a partial exact
   phrase), `weak` (anything else, and every empty result).
5. **Outcome field `notice`** (additive), one of:
   - `'no-reviewed-passage'`: results exist, none is reviewed, and the lead is not a
     reference or a whole-query exact phrase;
   - `'no-results'`: the result list is empty (today four battery queries [M4]);
   - `'care-reviewed-only'`: set by Item 5 on a care response.
   At most one is present; `care-reviewed-only` wins over the others. When the lead is
   reviewed, or is a reference or whole-query exact phrase, no notice is present.
6. **No reordering.** Measured: a word match outranks a reviewed result on 2 of 1,146
   battery responses and 5 of 350 Versed-wording responses, and in three of those seven
   the reviewed result is from the wrong pack (RESEARCH M5). The mark labels; it does
   not sort. September B.6 (curated-order guard) and B.7 (lexical precision floor) are
   adopted as written and are the only ordering changes in this item. Their September
   acceptance figures were measured on a 305-pack composed build that no longer exists;
   they are **re-measured** on Release A's artifact and the re-measured change list is
   the acceptance evidence (6.4).
7. `docs/CONSUMERS.md`: a `weak` response, `no-reviewed-passage` or `no-results` is
   shown as "Verses containing these words" or "No passages found" (`COPY DRAFT`), never
   as an answer.

**Known limit, named with its fixture.** A whole-query match from the wrong pack is
still `strong` and `reviewed` (`Job` → a pack about work, through the collapsed row
`my job`). The mark cannot detect that; Item 7 removes the cause. Fixture
`hijack/job-bare` is committed pending in this item and turns green in Item 7 (7.1).

**Touches.** `engine/src/types.ts`, `engine/src/reasons/types.ts`,
`engine/src/reasons/reviewed.ts` (shared predicate, from Item 5),
`engine/src/createEngine.ts`, `engine/src/ranking/rank.ts`, `engine/src/intents/lexical.ts`
(B.7), `engine/src/intents/concept.ts` (B.6), `engine/src/config/engineVersion.ts`,
`eval/budgets.json` (B.7's floor constant, registered in G6),
`eval/src/gates/budgetsProperty.ts`, `eval/src/gates/corpusGolden.ts`
(`expectedConfidence`, `expectedNotice`, `expectedReviewed`), `docs/CONSUMERS.md`,
`docs/COMPATIBILITY.md`, `conformance/`, `engine/test/public-surface.test.ts`.

**Depends on.** Items 1, 5. **Affects.** Items 8, 12 (extend the predicate), 13, 14, 15.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 6.1 | Every discovery result carries `evidenceTier`; `reviewed` is present exactly when the shared predicate is true; a compile-time exhaustiveness check and a unit test prove the tier function is total over the family union. | Unit tests | CI | PASS |
| 6.2 | A row whose only anchor source is `openbible-topics` is not marked reviewed: `when i am afraid i will trust in you` leads with Ps 56:3-4 without `reviewed`, and the same verse under a pack with an editorial source carries it. | Golden fixtures with `expectedReviewed` | CI | PASS |
| 6.3 | `confidence` matches the definition on one fixture per case: whole-query anchor (strong), partial-coverage anchor (moderate), partial exact phrase (moderate), word match (weak), empty (weak). `video games` and `astrology` report `weak` with `no-reviewed-passage`. | Golden fixtures | CI | PASS |
| 6.4 | `notice` is right on a fixture per value: one empty-result query (`no-results`), one care response of each voice (`care-reviewed-only`, never together with another notice), one reviewed-lead query (no notice), one whole-query exact phrase (no notice). | Golden fixtures | CI | PASS |
| 6.5 | The fields are never read by ranking: removing the decorate step changes no ordering on the battery. | Unit test | CI | PASS |
| 6.6 | Every ordering change from B.6 and B.7 on the battery, the Versed strings and the probes, measured on Release A's artifact, is listed and is an improvement or neutral; B.7's floor is a number in `eval/budgets.json` with its sweep. | G2 packet change list | cloud | PASS |
| 6.7 | The public-surface test and `docs/COMPATIBILITY.md` list the new fields as additive; a type test compiles a 0.14-shaped consumer against 0.15 types. | Type test | CI | PASS |

**Critic focus.**

- "Reviewed" is never set by a word match, a cross-reference, a commentary term or a
  crowd-vote-only anchor.
- A partial exact-phrase fragment is not presented as strong.
- The labels describe the kind of evidence, not doctrine: no theology score.
- Every notice value has a fixture and an honest wording an app can use.
- One definition of the care fields exists across Items 5 and 6.

**Tests and rollback.** As above; rollback with Release B.

**Not fixed here.** Wrong-pack routing (Items 7 to 9).

---

## Item 7. Word forms and phrase match modes (a short word no longer takes a search over)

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
3. **One authority for a ruling.** The mode is written on the phrase in
   `ontology/concepts/<id>.yaml` (`match: surface`). `ontology/lexicon-inventory.yaml`
   is the review record (who ruled, when, the evidence). Gate G4
   (`eval/src/gates/lexiconInventory.ts`, `collision.ts`) fails when the two disagree,
   when any in-scope row is `pending-*`, or when an in-scope row has no inventory entry.
4. **Scope of rows that must be ruled** (wider than the 68 collapsed rows):
   - every lexicon row that compiles to **one token under tokenizer v2** (recomputed
     after B.1; the 68 are today's count under v1);
   - every two-token row whose two tokens are both among the 300 most frequent corpus
     tokens or whose phrase collapses a function word that carries the sense (found by
     script; `man of sin` is the measured case: `is it a sin for a man to cry` fires it
     today). That query is added to register `hijack`, and the row is register row 13.
   Sheet B prints, per row, the battery, probe and held-out evidence for each choice.
   The crisis triggers held in Item 4 return here as `surface` rows; their aliases stay.
5. **Aliases are recompiled under v2.** The alias importer re-keys every alias with the
   v2 tokenizer. Release A's contraction variants ("can't" / "cant" / "cannot") fold to
   one key under v2; the importer **merges identical (key, target) pairs** instead of
   failing, and reports every merge. Two different targets on one key is a build
   failure and a sheet B row. The importer's same-concept guard
   (`aliasImporter.ts:202-225`) is narrowed to compare only against lexicon rows of
   mode `tokens` or `ordered`: an alias whose key equals a `surface` row of its own
   concept is allowed, because the `surface` row no longer fires on a rearrangement.
   A unit test proves each of Release A's 28 sayings still resolves after the re-key.
6. **Possessives, both forms emitted.** The compiler and the alias importer emit, for
   every phrase or key containing a possessive, both the folded form and the
   apostrophe-less typed form ("gods will" and "god will" as the tokenizer yields them),
   so "gods will for my life" and "god's will for my life" reach the same row. The
   simpler design is tried first, as the December text directs: a `gods <head>` surface
   phrase for each of the 60 differing possessive heads; the two-list runtime rule is
   used only if the simple design fails to reach the 51 possessive topics and 20
   battery possessives [Dec].
7. **Word-pair invariant** per December P3 item 7, as unit and golden tests (not a new
   gate): same concept set on every inflection pair of a frozen set of at least 300
   pairs (`eval/pairs/inflection-pairs.v1.txt`, written from the 41 must-merge families
   and the battery's inflected forms); phrase evidence stays verbatim and is never
   stemmed.
8. September B.2 (sole-evidence predicate), B.4 (parity dominance) and B.9 (explanations
   use surface words) as written.
9. **Version bump.** Items 5 to 8 land on the integration branch `release-b`. One
   release commit sets `ENGINE_VERSION = '0.15.0'`, `TOKENIZER_VERSION = '2.0.0'` and
   schema `'11'` together; no intermediate commit on `main` changes ordering without the
   bump. Statement budget: `createEngine` stays at most 12, `research` at most 24
   (Item 2's limits); the mode column is read by the existing lexicon statement.

**Fixtures with a fixed meaning (7.1).**

| Query | Row that hijacks today | Expected after |
|---|---|---|
| `Job` | `my job` → `job` (work pack) | no work-pack anchor in the top five; `no-reviewed-passage` or an entity result once Item 9 adds one |
| `the book of Job` | same | same |
| `LORD` | `the will of the lord` → `lord` | Ps 32:8 not first; no guidance-pack anchor first |
| `where was Jesus born` | one-token `born` row (new-birth pack) | John 3:3 not in the top three |
| `bow and arrow` | `bow` (worship pack) | Ps 95:6 not in the top five |
| `judges` | `judge` row (judging-others pack) | no judging-others anchor first |
| `job loss` | (must still fire) | the work or provision pack leads: the ruling must not lose it |
| `is it a sin for a man to cry` | `man of sin` | no man-of-lawlessness anchor in the top five |

`my job` and `the job` correctly lead with the work pack today and after; they are
must-stay fixtures here and their containment behaviour is tested in Item 8.

**Touches.** `engine/src/tokenizer/index.ts`, `engine/src/config/engineVersion.ts`,
`engine/test/fixtures/stem-families.json`, `engine/src/corpus/repository.ts`
(`matchConcepts`), `pipeline/src/schema.ts`, `pipeline/src/importers/ontologyImporter.ts`,
`pipeline/src/importers/aliasImporter.ts`, `ontology/lexicon-inventory.yaml`,
`ontology/concepts/*.yaml`, `eval/src/gates/lexiconInventory.ts`,
`eval/src/gates/collision.ts`, `pipeline/telemetry/sensitive-categories.json` (tokens
re-derived), `eval/budgets.json` (`tokenizer` block), `eval/pairs/`, `eval/golden/`,
sheet B.

**Depends on.** Items 1 to 5. **Affects.** Every index in the artifact (full rebuild);
Items 8, 9, 12; `corpusFingerprint` and `layerFingerprint` both change.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 7.1 | Each row of the fixture table holds, as a `hijack` register fixture with the stated expectation. | G13 | CI | PASS |
| 7.2 | Every in-scope row (deliverable 4) has a ruling; zero `pending` remain; the YAML mode and the inventory agree; each sheet B row shows before and after first results and Jesse's answer. | G4; sheet B | CI, Jesse | PASS |
| 7.3 | On the frozen pair set, 100% of inflection pairs fire the same concept set, except the reviewed exempt list. | Unit and golden tests | CI | PASS |
| 7.4 | Zero battery, Versed-string or probe query loses a reviewed first result unless listed as an improvement on sheet B. | G2 packet | cloud | PASS |
| 7.5 | Held-out paraphrase recall per ruled row is reported beside the 0.14.1 value. A row whose recall falls is repaired with variants; the held-out lines used for the repair are retired and replaced (Item 1's protocol). | Held-out report | cloud | ADVISORY |
| 7.6 | The September must-merge and must-not-merge family tests pass; the five generated tokenizer reports are committed. | `npm test --workspace engine` | CI | PASS |
| 7.7 | A build whose engine and pipeline tokenizer versions differ is refused at `createEngine`. | Version-check test (`createEngine.ts:161`) | CI | PASS |
| 7.8 | The care list flags the same battery strings before and after the tokenizer change, or each difference is listed and ruled; `eval/care/must-stay-flagged.txt` still passes. | Diff report; unit test | cloud, Jesse | PASS |
| 7.9 | After the v2 re-key, every Release A alias resolves to its target; merged duplicate keys are reported; no key has two targets. | Importer test and report | CI | PASS |
| 7.10 | Both possessive forms of each of the 20 battery possessives lead with the same first result. | Golden fixtures | CI | PASS |

**Critic focus.**

- Covenant 4: one tokenizer module, no per-caller option.
- A `surface` ruling that loses a real paraphrase is visible in the held-out report and
  repaired with variants.
- Exact phrase evidence is never stemmed.
- The possessive rule cannot hand an idolatry phrase ("other gods") a pack about the
  true God; the must-not fixtures listed in the December text are present.
- `myself` stays a stopword in this release (September owner ruling 1).
- Release A's crisis aliases survive the re-key (7.9).

**Tests and rollback.** As above; rollback with Release B.

**Not fixed here.** Paraphrases with no shared word are data work in Item 9. The
`forms` concordance mode is Item 11.

---

## Item 8. The entrance: containment aliases, frames, and names that win

**Tier:** High (changes which evidence fires for most multi-word searches).

**Goal.** A reviewed name or topic word is recognised inside the way people actually
type ("what does the bible say about laziness", "story of the prodigal son"), without
letting a word inside a longer, different search take over.

**Deliverable.** December plan P3 items 2, 3, 4 and 5 (`reference/…rev12.md:709-797`)
with September B.3 (query-frame stripping, `docs/plans/2026-09-04-…:22428`) as the base,
and the deltas below. Where they differ, this item wins.

1. **Containment alias matching.** Alias keys are held in memory from `createEngine`.
   A key matches when it is a contiguous word run of the typed query; longest key first,
   then leftmost, non-overlapping. **Bounds:** only the first 64 words of the query are
   scanned, and only runs up to the longest key's word count (stored in `meta`); the
   scan is a hash lookup per run, so the work is at most 64 × longest-key lookups.
2. **Authority rule.** After removing reviewed frame words, an alias is authoritative
   only when every remaining uncovered word is a stopword. A negator, a sense-changing
   particle, a possessive determiner before an entity key, or an article before a
   one-word entity key makes it non-authoritative. Two keys in one query are both
   non-authoritative.
3. **Mentions are an outcome field, not results.** A non-authoritative match adds
   nothing to any result row and creates no family. The outcome gains the additive
   field `mentions?: { key, kind, target }[]`, so an app may offer "Did you mean the
   Prodigal Son (Luke 15:11-32)?". Ranking never reads it.
4. **Frames are artifact data.** Table `query_frames(kind, phrase)` with kinds `name`
   ("story of", "parable of"), `topic` ("what does the bible say about", "verses
   about"), `locating` ("where is", "where in the bible"), `determiner`,
   `negator`, `gods-before` / `gods-after` (possessive heads, from Item 7), and
   `abstain`. `abstain` rows withhold concept and alias evidence for the topics Jesse
   rules the engine should not answer from curated packs; care is evaluated first, so
   an abstain phrase never withholds a care response.
5. **Everything new is hashed.** `query_frames`, `curated_aliases.yields`, `entities`
   and `entity_bearers` all feed `layerFingerprint`, including when a table is empty
   (`pipeline/src/buildAliasLayer.ts`, `pipeline/src/buildCandidate.ts`); the
   reviewer-side recount in `eval/` covers them.
6. **Kind to family.**

   | Alias kind and target | Evidence family | Reviewed pairing |
   |---|---|---|
   | `saying`, `topic`, `hymn` → concept | `concept_anchor` (as today) | per Item 5's predicate |
   | `passage-name` → range; `saying` → range | `passage_name` (new, authoritative) | yes |
   | `entity` → principal passage | `entity` (new, authoritative) | yes |

   `isReviewedPairing` is extended to the two new families in this item, with unit
   tests. The tier function of Item 6 gains both (tier `reviewed`).
7. **Class precedence** in `compareResults`: reference, then `passage_name` / `entity`,
   then score. `yields: pack` is reviewed data for the few names whose pack is the
   better first answer. This item's data PR adds the two measured rows (`the cross`,
   `the devil`) through sheet B.
8. **One-word keys.** A one-word alias key is admitted only when (a) it never occurs as
   a lowercase word in WEB (the only text in the artifact at this release), (b) it is
   not a stopword, (c) it is not a whole one-token lexicon row, (d) it is not on the
   reviewed bar list `ontology/aliases/one-word-bar.txt` (seeded with Mark, Grace,
   Faith, Hope, Joy, Job, Dan, Gad, Ai, Ur, Nun, On, No, So, Lot, Ham, Nod, Put, Uz and
   every one-word name of three letters or fewer; Jesse answers additions on sheet B),
   and (e) its entry says `oneWord: true` (Item 3). The importer refuses each violation
   with its own error and a test.
9. **Alias and concept on one verse do not sum**: the larger counts; the other is listed
   with 0 points.
10. **Citation pairing fix** (December P3 item 5).
11. **The `entity` response block** (`entity: { name, principal, others[] }`) and its
    storage (`entities`, `entity_bearers`); rows come in Item 9.

**Deltas from December.** (a) The `quotation` family and its precedence are left to
Item 12. (b) Platform-stable arithmetic (December P3 item 6) is deferred with device
matrices and recorded in `docs/COMPATIBILITY.md` as a condition of any future embedded
use. (c) `pack-reviews.yaml` and gate G26 are not created. (d) No `alias_mention`
family.

**Touches.** `engine/src/createEngine.ts` (step 5b), `engine/src/corpus/repository.ts`
(`matchAliases`, frames read), `engine/src/intents/concept.ts`, `engine/src/ranking/rank.ts`,
`engine/src/reasons/types.ts`, `engine/src/reasons/reviewed.ts`,
`engine/src/reasons/display.ts`, `engine/src/types.ts` (`entity`, `mentions`),
`pipeline/src/schema.ts` (`query_frames`, `entities`, `entity_bearers`,
`curated_aliases.yields`, `meta.alias_max_words`), `pipeline/src/buildAliasLayer.ts`,
`pipeline/src/buildCandidate.ts`, `pipeline/src/importers/aliasImporter.ts`,
`ontology/frames.yaml`, `ontology/aliases/one-word-bar.txt`, `eval/golden/`,
`docs/COMPATIBILITY.md`, `docs/CONSUMERS.md`, `conformance/`, sheet B (frame list, yields
list, bar list).

**Depends on.** Items 3, 5, 6, 7. **Affects.** Items 9 (all breadth data relies on
this), 12, 13.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 8.1 | Every named passage **that has an alias row at Release B** (Item 4b's seed) returns its range first under each committed `name` and `topic` frame. Where two such rows' ranges overlap, the fixture expects the longer key's range. | Golden fixtures generated from rows × frames | CI | PASS |
| 8.2 | Must-not fixtures hold: `not giving up` (against a `giving` key), `love of money` and `faith without works` (against one-word topic keys), `who wrote the ten commandments`, `i have no money`, one per barred one-word name; each yields at most a `mentions` entry and no change to results. `my job` and `the job` still lead with the work pack. | `hijack` register fixtures | CI | PASS |
| 8.3 | On the battery and Versed strings, every first-result change is listed; zero are worse. | G2 packet | cloud | PASS |
| 8.4 | `the ten commandments`, `the Lord's Prayer`, `the golden calf`, `the Lord's Supper`, `the Passover` lead with their passage; `the cross` and `the devil` lead with their pack and show the named passage directly below (the two `yields: pack` rows added here). | Golden fixtures | CI | PASS |
| 8.5 | A changed row in any of the four new tables changes `layerFingerprint`, and an empty table still contributes a fixed digest; the reviewer recount agrees. | Build tests | CI | PASS |
| 8.6 | Alias matching issues no statement; one statement fetches matched targets; `research` stays within 24 statements. | Limited-port test | CI | PASS |
| 8.7 | A 35 KB query of repeated key words completes within the latency budget of Item 2 and scans no more than 64 words. | Timed unit test | CI | PASS |
| 8.8 | An abstain phrase withholds curated evidence and yields `confidence: weak`; a crisis sentence that contains an abstain phrase still gets its care response. | Golden fixtures | CI | PASS |
| 8.9 | Alias and concept evidence on one verse do not sum; the citation pairing fix holds on its December fixture; the `entity` block is present for an entity fixture row and absent otherwise; two keys in one query produce two `mentions` and no authoritative evidence; a typed reference beats a name (`John 3:16 prodigal son` leads with John 3:16). | Unit and golden tests, one per clause | CI | PASS |
| 8.10 | The importer refuses each one-word-key violation (a) to (e) with a distinct error. | Importer tests | CI | PASS |
| 8.11 | The frame list, the yields list, the bar list and every abstain row have Jesse's answer. | Sheet B | Jesse | PASS |
| 8.12 | Held-out named-passage phrasings are reported on two fresh files. | Held-out report | cloud | ADVISORY |

**Critic focus.**

- The authority rule's stopword test cannot be passed by a remainder that changes the
  meaning; the negator and particle list is reviewed data.
- Class precedence keeps the comparison strict and total (determinism).
- A name never beats a reference the user typed.
- The scan is bounded on hostile input.
- Nothing new sits outside the fingerprint.

**Tests and rollback.** As above; rollback with Release B.

**Not fixed here.** Only names and topic words that have rows are recognised; the rows
are Item 9. "Is X a sin" stays a mention by design.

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

**Honest note on the wording sources.** No query log exists. The wording comes from
OpenBible topic names (crowd-entered), Versed's theme strings (written for the app,
probably with AI help, by `scripts/generate-explore-topics.py`; they are app glosses,
not user logs), the audit lists, and lists written for this plan by a fresh session
from outside sources. The demand list is the best available stand-in for real demand
and is labelled as that everywhere it is reported.

**Deliverable, part 9a: the demand list (before any train).**

`eval/demand/demand-v1.jsonl`, one entry per search: `query`, `stratum`, `class`,
`accepted` (passages), `source`, `sensitive`, `half` (`tune` or `eval`).

| Stratum | Size | Wording from | Accepted passages from |
|---|---|---|---|
| Everyday topics (one or two words) | at least 250 | OpenBible one- and two-word topic names; 50 added by a second writer | existing packs and Torrey; OpenBible passages only when corroborated (below) |
| Felt needs in people's own words | at least 250 | Versed's theme strings, after removing strings that are not a need or question (titles, bare references) | the Versed passage(s) annotated, each one that a pack or Torrey corroborates; otherwise Jesse's row |
| Named passages and events | 150 | Item 4's list, each as two wordings: one framed ("story of…") and one variant name | the declared range |
| People and places | 100 | names allowed by Item 8's key rule | a reviewed principal passage |
| Modern vocabulary | at least 100 | a list written by a fresh session from outside sources (the October and December audit lists hold about 40; the rest from current counselling and youth-ministry topic indexes), reviewed by Jesse | reviewed, or class `abstain` |
| Doctrinal terms | at least 100 | Torrey headings (311) and pack labels | Torrey points and pack anchors |
| Questions | at least 100 | topic frames applied to the strata above, plus the everyday-questions file of Item 12 | as the underlying topic |

Rules:

- **Two halves.** Within each stratum, entries are split by a seeded shuffle into a
  `tune` half and an `eval` half. Train authors see only the `tune` half. The `eval`
  half is stored as hashes plus an encrypted file whose key Jesse holds; a scoring
  script run by CI on the mint decrypts it, scores, and prints only totals and a
  per-stratum table. **All targets are on the `eval` half.** A bridge whose key equals
  an `eval` query is evidence of leakage and fails the lint.
- **Resolution class**, fixed by review before any train: `existing:<concept>`,
  `new-pack`, `entity`, `named-passage`, `lexical-ok` or `abstain`. After sheet 9a is
  answered the classes are **frozen**: a later change needs a train-sheet row answered
  by Jesse. The lint caps `lexical-ok` + `abstain` at 15% of everyday topics, 10% of
  felt needs, 25% of modern vocabulary and 5% elsewhere.
- **Corroboration.** A passage is accepted by default only when a lineage **other than
  OpenBible** names it for the topic: a reviewed pack anchor with an editorial or
  Torrey source, or Torrey itself. An anchor whose only source is OpenBible does not
  corroborate an OpenBible passage. A Nave's and Torrey agreement is flagged as one
  lineage. Everything else is Jesse's row.
- **Reviewer marks.** `auto-corroborated` (the rule above held; Jesse reads a 10%
  seeded sample and any failure widens the sample to the whole stratum) or `jesse`
  (he answered the row). Every `sensitive` entry is `jesse`. No other mark exists.
- **Trigger-equal cap.** Entries equal to a trigger string of the layer **pinned at the
  baseline** (Release B's layer) are at most 25% of any stratum; the measurement is not
  redone against later layers.
- Topics the doctrinal basis treats as non-criteria resolve to a pack that anchors each
  side or to `abstain`.
- OpenBible data is used through the existing pinned manifest
  (`pipeline/manifests/openbible-topics.json`); `docs/ATTRIBUTIONS.md` is regenerated
  by `pipeline/src/generateAttributions.ts`, never edited by hand.
- A held-out twin: three paraphrases per curated-class entry, by Item 1's protocol.

**Deliverable, part 9b: the trains (data only, on 0.15.0).**

Train 2 takes about 120 unresolved `tune` entries, everyday topics and felt needs first.
The number of later trains is **set after Train 2** from its measured yield.

1. A one-word topic is bridged as a **concept alias** (`kind: topic`) under Item 8's
   authority rule, never as a one-token lexicon row. Multi-word bridges are `surface`
   rows or alias keys. Each bridge ships at least five reviewed variant wordings and one
   must-not fixture; a bridge that changes nothing is dropped (`NO MEASURABLE EFFECT`).
2. New packs go through the existing concept-curation skill with fixtures first. No
   concordance is imported wholesale.
3. **People and places** (`ontology/aliases/entities.yaml`): name key, reviewed
   principal passage (one narrative unit of at most two chapters), first mention, other
   bearers with a one-line identifier. Candidates come from Nave's proper-name entries
   (after its re-admission ruling, decision 8) and by hand; principals are reviewed,
   not derived (Nave's first reference is right for 23 of 44 [Dec]).
4. Anchor depth: a pack reached by the demand list has at least four anchors or a
   recorded exemption (52 concepts have fewer today [Dec]); depth candidates come from
   Item 10's candidate sheets, which need no engine change.
5. Each train's sheet lists every first-result change; zero unlisted.

**The target, and how it is set.** The plan's aim is right-first at least 90% and
top-three at least 97% on curated-class `eval` entries of every stratum. No baseline
exists yet, so the aim is not a gate today: 9.3 measures the baseline on Release B,
Train 2 measures the yield of 120 bridges, and **Jesse accepts or changes the target on
Train 2's sheet** with both numbers in front of him. Missing the accepted target does
not block a data release; it blocks calling promise 2 kept.

**Touches.** `eval/demand/` (list, lint, scoring script), `eval/heldout/demand/`,
`ontology/aliases/topics.yaml`, `ontology/aliases/entities.yaml`,
`ontology/concepts/*.yaml`, `eval/golden/`, `eval/budgets.json` (`demand`),
`docs/ATTRIBUTIONS.md` (generated), `plans/P01-a-plus-engine/RESEARCH.md`, one rulings
sheet per train under `docs/rulings/`.

**Depends on.** Items 1, 3, 5 (the `sensitive` flag uses the care list), 6 (reviewed
mark in scoring), 7, 8; Item 10's preparation for depth candidates. 9a can be written
beside Release B; no train ships before Release B. **Affects.** Items 10, 15; G14.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 9.1 | The demand list is committed with at least the stated sizes and the two halves; every entry has a class and an accepted passage or the class `abstain` / `lexical-ok`; the trigger-equal cap, the class caps and the leakage rule pass. | `eval/demand/lint.mjs` | CI | PASS |
| 9.2 | Every accepted passage carries one of the two reviewer marks; the 10% sample was read; Jesse has answered every sensitive and every uncorroborated row; classes are frozen. | Sheet 9a | Jesse | PASS |
| 9.3 | G14 reports right-first and top-three per stratum, per half, on Release B before Train 2. | Gauntlet report | cloud | PASS |
| 9.4 | After each train, right-first on the `eval` half is not lower in any stratum and is higher overall; the `tune` half and the held-out twin are reported beside it. | G14 before and after | cloud | PASS |
| 9.5 | The target is written on Train 2's sheet with the baseline and Train 2's yield, and Jesse has answered it; the number of further trains is stated there. | Train 2 sheet | Jesse | PASS |
| 9.6 | The accepted target is met on the `eval` half; 100% of `abstain` entries carry no curated evidence. If a train's report shows the target is out of reach, the measured ceiling goes to Jesse and the target is not lowered silently. | G14 report | cloud | RELEASE |
| 9.7 | Per train: every bridge has a must-not fixture; no battery or probe first result changes unlisted; no row merges without its sheet answer; class changes have sheet rows. | Train sheet; G13; lint | CI, Jesse | PASS |
| 9.8 | The held-out twin after the last train is reported with no target. | Held-out report | cloud | ADVISORY |

**Critic focus.**

- The score is measured on wording the train authors never saw.
- Accepted passages are theologically sound: corroborated by a second lineage or
  Jesse-reviewed, never a crowd vote corroborating itself.
- Hard entries cannot be reclassified to reach the target.
- A bridge cannot hijack: one-word bridges are aliases under the authority rule.
- Jesse's review load is stated honestly and is feasible.

**Review load (recounted).** About 1,150 entries. Jesse's rows: sensitive entries
(about 120 [Dec]), uncorroborated passages (expected 250 to 350, since two thirds of
top OpenBible passages lack corroboration [Dec] and Versed's list overlaps anchors for
142 of 394 [M2a]), the modern-vocabulary list (100), and the 10% sample (about 60).
At about a minute a row that is **9 to 11 hours for 9a**. Each train sheet has about
120 bridges with five variants and a must-not each, shown as one row per bridge with
the variants listed: **3 to 4 hours per train**. With three to five trains, Item 9 asks
18 to 31 hours of Jesse in total.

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

**Design rules.**

1. **Count lineages, not titles.** A lineage is a group of sources connected by
   `derivedFrom` in `pipeline/manifests/*.json`, computed by the existing
   `correlationGroups` (`pipeline/src/provenance/manifest.ts:254-290`), with every
   ungrouped source as its own singleton. Torrey and Nave's are one lineage.
2. **Only reviewed external attestations count.** The agreement number of an anchor is
   the count of distinct lineages among its **external** sources (a published work with
   a manifest: Torrey, OpenBible, and later sources). `editorial` is the curator's own
   judgement and is not a lineage: under the curation policy many editorial anchors
   were chosen with Torrey open
   (`docs/research/2026-08-06-torrey-miller-topical-concordance.md:89-100`), so counting
   it beside Torrey would count Torrey twice. A source never attests its own anchor a
   second time: of the 304 anchors Torrey names in the 64 mapped concepts, 130 already
   carry `torrey` and gain nothing; 174 editorial anchors gain one external attestation
   [M1].
3. **Agreement is a boost, never a filter.** No passage is removed for having one source.
4. **Central or supporting** is a reviewed role on each anchor.
5. **Ranges are normalised** before comparing sources; no position discount.
6. **No concordance is imported wholesale.** A source can attest an existing anchor
   mechanically; a new verse enters only through review.

**Deliverable.**

1. **Manifests.** New `pipeline/manifests/torrey-miller.json` pinning
   `docs/research/torrey-topical/torrey-miller-topics.json` by sha256 (`28af92…`, full
   value in the manifest) with `derivedFrom: ["torrey"]`, so it joins the Torrey and
   Nave's lineage. `versed-list` (lineage per Jesse's answer to decision 6),
   `rollout-section-tags` (own lineage, never central). `confessional-proof-texts` only
   if Jesse rules it in.
2. **Schema 12.** `concept_anchors` gains `role TEXT NOT NULL DEFAULT 'supporting'
   CHECK (role IN ('central','supporting'))` and `agreement INTEGER NOT NULL DEFAULT 0`
   (external lineages per (concept, verse range), computed by the builder). Both feed
   `layerFingerprint`. Pack YAML gains `role:` per anchor; existing anchors with weight
   at least 0.9 are proposed as central and every proposal is reviewed.
3. **Attest rows.** The Torrey importer reads the pinned file and the reviewed map
   `ontology/merge/torrey-topic-map.yaml` (74 topics map by name to 64 concepts today
   [M1]). Where a mapped topic names a verse inside an existing anchor, the anchor
   gains an attestation: source `torrey-miller`, locator naming the topic. An
   attestation **inherits the anchor's curated weight, is never the carrier row, and
   never changes `provenance.weight`**; `dedupeConceptAnchors` lists it among the
   sources in the chip.
4. **Candidates.** Torrey verses outside every anchor of the mapped concept are written
   to a review file, not to the artifact (5,720 today; 546 named under two or more
   points [M1]). OpenBible and Versed do the same through reviewed topic → concept maps
   (Versed attests 142 passages and offers 252 candidates [M2a]).
5. **What may be in the artifact.** The set of (concept, verse) pairs in
   `concept_anchors` must equal the pack YAML anchors plus the rows produced by the
   eight existing OpenBible subscriptions (the 105 `openbible-topics` rows today, the
   67 not also in YAML being the allowed difference). The build asserts this and fails
   on any other pair. No new subscription is added by this plan.
6. **Ranking.** Two mechanisms, both reviewed constants in `eval/budgets.json`,
   registered in G6:
   - *Pre-clamp step* in `conceptAnchorEvidence`: an anchor of weight below 1 is raised
     by `agreementStep` per external lineage (capped at two) and to at least
     `centralFloor` if central, then clamped to 1 as today.
   - *Tie-break* in `compareResults` (`engine/src/ranking/rank.ts`), applied only
     between two rows whose lead reason is a `concept_anchor` of the **same concept**
     with equal score: central before supporting, then higher agreement, then today's
     order. This is what orders the many weight-1.0 anchors, which the clamp leaves
     tied. The comparison stays strict and total.
   Initial values come from a sweep on the demand list's `tune` half and the battery,
   and are set on sheet C. `ENGINE_VERSION` 0.16.0.
7. **Explanation.** The chip names every agreeing source as it does today. Role and
   agreement are never shown as a score. `Provenance` gains optional `role`.
8. **G7.** `SOURCE_FAMILY` gains the new ids. The gate **fails** when an anchor cites a
   source id that is missing from `SOURCE_FAMILY` or has no manifest (today it cannot
   fail on that).
9. **Candidate review workflow.** Per concept, a sheet lists candidates with their
   sources and the verse text; an accepted candidate becomes a `supporting` anchor in
   the pack YAML through a normal data PR with a fixture. Uploaded "Concordance 2" is a
   checklist only until Jesse names the book and its rights are known; "Concordance 1"
   is a damaged copy of Torrey and adds nothing.

**Touches.** `pipeline/src/provenance/manifest.ts` (export the grouping with
singletons), `pipeline/src/importers/torreyMillerImporter.ts`,
`pipeline/src/importers/ontologyImporter.ts`, `pipeline/src/schema.ts`,
`pipeline/src/buildConceptLayer.ts`, `pipeline/src/buildCandidate.ts`,
`pipeline/manifests/`, `ontology/merge/`, `ontology/concepts/*.yaml`,
`engine/src/intents/concept.ts`, `engine/src/ranking/rank.ts`,
`engine/src/corpus/repository.ts`, `engine/src/reasons/types.ts`,
`eval/src/gauntlet.ts` (G7), `eval/budgets.json`, `eval/golden/`,
`docs/ATTRIBUTIONS.md` (generated), sheet C (`docs/rulings/2027-release-c.md`).

**Depends on.** Release B (Items 5 to 8), Item 3, Item 9a. The manifests, maps, attest
report and candidate sheets need no engine change and are prepared beside Train 1.
**Affects.** Item 9 trains (depth candidates), Item 15.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 10.1 | Lineages come from `correlationGroups` over the manifests; Torrey, Torrey-Miller and Nave's count as one; `editorial` counts as none; a test manifest set with two independent external sources counts two. | Pipeline unit tests | CI | PASS |
| 10.2 | The importer reproduces [M1] from the pinned file before any map review: 74 mapped topics, 304 anchors named, of which 174 gain an attestation and 130 already carry Torrey. | Importer report | cloud | PASS |
| 10.3 | The artifact's (concept, verse) pairs equal the YAML anchors plus the eight existing subscriptions' rows; any other pair fails the build. | Build assertion and a negative test | CI | PASS |
| 10.4 | With `agreementStep` 0, `centralFloor` 0 and the tie-break disabled by its constant, every battery, demand and probe response has the same ordering and scores as Release B on the same layer. Fields allowed to differ: `provenance.sources` (added source names), `provenance.role`, `layerFingerprint`, `engineVersion`. | Parity test with that allow-list | cloud | PASS |
| 10.5 | With the proposed constants, every first-result and top-three change on the demand list and battery is listed on sheet C; right-first on the `eval` half is not lower in any stratum; no `crisis`, `harm` or `hijack` fixture changes; the held-out twin is reported beside it. | G14; G13; sheet C | cloud, Jesse | PASS |
| 10.6 | A weight-1.0 central anchor precedes a weight-1.0 supporting anchor of the same concept, and a two-lineage anchor precedes a one-lineage anchor at equal weight and role; anchors of different concepts are never reordered by the tie-break. | Unit tests on `compareResults` | CI | PASS |
| 10.7 | An attestation never changes a row's weight, carrier or `provenance.weight`. | Unit tests on `dedupeConceptAnchors` | CI | PASS |
| 10.8 | Every `central` role and every topic map row has a reviewer mark; Jesse has answered the lineage questions (decisions 6, 7, 8). | Sheet C | Jesse | PASS |
| 10.9 | G7 fails on a fixture layer that cites an unmapped source id, and passes on the real layer. | Gate test | CI | PASS |
| 10.10 | No chip, label or field presents agreement or role as a doctrinal score; explanation text is unchanged apart from added source names. | Golden reason-label fixtures | CI | PASS |

**Critic focus.**

- Sources that copy each other are counted once; the curator's own choice is not
  counted as an independent witness.
- Agreement can only raise a passage; a single-source central passage is not buried.
- The mechanism actually reorders the weight-1.0 anchors and nothing across concepts.
- Wholesale import is impossible by construction (10.3).
- Covenant 6: the engine reports that sources name a passage; it does not adjudicate.

**Tests and rollback.** As above. Setting the constants to neutral in a data-only
release removes the reordering but not the schema; a true rollback is re-pinning
Release B (engine 0.15.x with a schema 11 artifact), which stays published.

**Not fixed here.** The merge does not help a search that reaches no theme; that is
Item 9. Its expected effect is modest and inside a theme: better order and more depth.

---

## Item 11. Exact concordance lookup and reference grammar

**Tier:** Normal (new additive methods; existing methods unchanged except named cases).

**Goal.** Do what a printed concordance does: every verse containing a word or phrase,
with counts by book; and open any reference people commonly type.

**Deliverable.** December plan P4 (`reference/…rev12.md:843-1003`):
`concordance(term, options)`, `vocabulary(prefix)`, `passages(query)`; match modes
`exact`, `prefix`, `all-words`; counts in one grouped statement; case-exact matching;
contraction-split words; spelling variants; the reference grammar (chapter ranges, verse
lists, `;` lists, whole books, abbreviations, cross-book ranges); typed omissions
(`verse_notes`); `research()` gains an additive `exact` block. With these deltas:

1. `match: 'forms'` is not built (its table needs about 12 hours of row review [Dec]);
   the option returns `invalid-request`, reason "not available in this release".
2. **Editions.** `edition` accepts `WEB` only unless Item 12 ships in the same release,
   in which case `passages()` and `concordance()` accept the populated editions.
   `verse_notes` rows (verses a tradition omits or numbers differently, such as
   Acts 8:37 and Romans 16:25-27) are written from December P4's reviewed list and do
   not need the edition snapshots.
3. **`research()` never changes `kind` for an input that returns discovery results
   today.** Maskil's panel hides everything but its known kinds, so a whole-book name
   or a reference list typed into `research()` keeps `kind: 'discovery'` and gains
   additive hint fields `book?: { id, chapters }` and `referenceList?: Reference[]`.
   The new grammar is fully available through `passages()`. Inputs that return
   `kind: 'passage'` today keep doing so.
4. **The `exact` block is absent from a care response** (Item 5): word-level counts of a
   crisis sentence are not shown.
5. **Reviewed mapping data.** Five small tables decide which verse a typed form opens or
   which words count as the same: `other_numbering` (alternate versification),
   `verse_notes`, spelling pairs (`word_variants`), the contraction list, and the
   book-name and abbreviation list. Each is committed as reviewed YAML with its source
   named, and each is a block on sheet C that Jesse answers (rows that match the
   December list are pre-marked; he reads the differences and a sample).
6. **Bounds.** A whole-book or long-range `passages()` result is paged (at most 200
   verses a page, cursor-based); a reference list is capped at 20 references; scope
   (`book`, `testament`) is validated against the canon table.
7. No new gate; acceptance is by golden and unit tests and the frozen reference set
   `eval/reference/forms.v1.jsonl` (at least 300 positive forms: 120 from the existing
   reference tests, 100 generated from the grammar by a seeded script over the
   abbreviation list, 80 hand-written from the audits' failing forms; plus the negative
   list).

**Touches.** `engine/src/createEngine.ts`, `engine/src/corpus/repository.ts`,
`engine/src/reference/`, `engine/src/types.ts`, `pipeline/src/schema.ts` (`word_stats`,
`word_case_stats`, `word_variants`, `verse_notes`, `other_numbering`),
`pipeline/src/build*.ts`, `ontology/reference/*.yaml` (the five lists),
`eval/reference/`, `eval/golden/`, `eval/budgets.json` (latency), `conformance/`,
`docs/COMPATIBILITY.md`, `docs/CONSUMERS.md`, sheet C.

**Depends on.** Items 2, 3, 5 (care suppression), 8 (frames, so "verses with the word
grace" is not misread). **Affects.** Items 12, 13 (new endpoints), 14.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 11.1 | For 260 terms (words, phrases, scoped), `concordance` totals, per-book counts and a paged walk equal a brute-force scan of the text; `vocabulary(prefix)` and its case counts (`word_case_stats`) equal the same scan for 100 prefixes. | Committed scan script (no engine code) and test | CI | PASS |
| 11.2 | `Jesus`, `amen`, `Nebuchadnezzar`, `LORD` return their exact verse counts; `Lord GOD` and `LORD God` are distinguished in case-exact mode. | Golden fixtures | CI | PASS |
| 11.3 | Every frozen positive reference form resolves as expected; the negative list (`dan`, `mark of the beast`, `acts of kindness`, `job loss`) is not read as a reference; every reference valid in 0.15 returns what it returned, except the named changelog cases. | Reference test set; parity test | CI | PASS |
| 11.4 | Hostile input (operators, 2,000 tokens, NUL, 100-letter token) never throws; each statement binds at most 5 parameters; at most 4 statements per call; a whole-book request is paged; a 21-reference list is refused. | Limited-port tests | CI | PASS |
| 11.5 | Acts 8:37 and Romans 16:25-27 return a typed note, not a bare "invalid". | Golden fixtures | CI | PASS |
| 11.6 | Each of the five mapping lists has Jesse's answer on sheet C. | Sheet C | Jesse | PASS |
| 11.7 | p95 latency of `concordance` for the 20 most frequent words (first page and counts) and of a whole-chapter `passages` call is within the number set in `eval/budgets.json` from a measured baseline (unset until measured, then baseline plus 25%). | G9 report | cloud | PASS |
| 11.8 | For every battery query, `research()` returns the same `kind` as 0.15; a whole-book name returns `discovery` with the `book` hint. A care query's response has no `exact` block. | Parity test; golden fixtures | CI | PASS |

**Critic focus.**

- Counts are proven against an independent scan, not against the same index.
- No existing reference behaviour changes unlisted; no existing `kind` changes.
- Every list or range is bounded and paged.
- The mapping lists that decide which verse opens are reviewed, not assumed.

**Tests and rollback.** As above; rollback with Release C.

**Not fixed here.** Inflected-form lookup; original-language lookup.

---

## Item 12. Quotation recognition and "that is not in the Bible"

**Tier:** Normal (additive evidence family; the rules are specified and were measured by
an independent re-implementation).

**Goal.** A half-remembered verse in King James or modern public-domain wording finds
its verse; a famous saying that is not Scripture is answered honestly.

**Deliverable.** December plan P5 (`reference/…rev12.md:1005-1147`): KJV, BSB and ASV
text from pinned snapshots as contentless phrase indexes; the `quotation` evidence
family with its dominant and supporting rules; the locating-frame "not found" response.
With these deltas:

1. **No care override.** December's rule that a quotation may lead a care response is
   dropped. In a care response, quotation evidence contributes nothing: Item 5's
   reviewed-only rule stands without exception. (A person who types a verse they
   remember in a crisis sentence gets the care passages and the help card.)
2. **Trust mark.** A dominant, full-coverage quotation lead (the typed words are the
   verse) has tier `exact`, confidence `strong`, and **no** `no-reviewed-passage`
   notice; Item 6's notice rule is extended to treat it like a whole-query exact
   phrase. A supporting or partial quotation is `moderate`. `isReviewedPairing` is not
   extended: a quotation is an exact match, not a reviewed pairing.
3. **Precedence**, restated in full: reference; then `passage_name` / `entity`; then a
   dominant quotation; then score.
4. **Sayings that are not Scripture.** `ontology/aliases/misquotes.yaml` (kind `saying`
   with a `note`, Item 3's admitted-note mechanism): "God helps those who help
   themselves", "cleanliness is next to godliness", "this too shall pass", "God won't
   give you more than you can handle", and others Jesse adds. Each row's note text and
   target passages are a **row on sheet C** answered by Jesse; the note is carried on
   `Reason.note` of the alias reason on each returned row and nowhere else.
5. **Quoted input and operators.** The typed query is split into word windows by the
   tokenizer and each window is passed to the phrase index as a quoted string; no typed
   character reaches the index as an operator.
6. **D1.** Contentless indexes cannot be rebuilt from an exported table. The mint
   therefore emits, beside `content.db`, a D1 import asset
   (`content.d1.sql.gz`, generated from the same build, with the index shadow tables
   written out) attested like the artifact. `meta.editions` lists only editions whose
   index is populated; the engine probes that list at `createEngine` and `quotation`
   evidence is `not-applicable` (with the reason in `identity`) for a missing edition
   rather than silently empty.
7. **Size.** About +12 MiB [Dec] on Release A's lean 119.67 MiB. `eval/budgets.json`
   G10 is set to 140 MiB total, with each new table at its measured size plus 10%.
8. **Test sets, named.**
   - `eval/quotation/fragments.v1.jsonl`: 5- to 7-word fragments drawn from the three
     pinned snapshots by `eval/quotation/draw.mjs` with a committed seed (600 per
     edition, stratified by testament), each with its verse.
   - `eval/quotation/topical-200.txt`: 200 `tune`-half demand entries of the everyday
     and doctrinal strata (must never fire a quotation).
   - `eval/quotation/everyday-questions.txt`: the 60 short questions of the December
     set, with accepted first results.
9. Jesse uploads or approves the three pinned edition snapshots (decision 9); without
   them this item does not start (G1 rejects an unarchived rolling source). The OEB
   held-out stratum is optional.

**Touches.** `pipeline/manifests/` (three editions), `pipeline/src/build*.ts`,
`pipeline/src/schema.ts`, `.github/workflows/mint-artifact.yml` (D1 asset),
`engine/src/intents/quotation.ts`, `engine/src/createEngine.ts`,
`engine/src/ranking/rank.ts`, `engine/src/reasons/types.ts`,
`ontology/aliases/misquotes.yaml`, `eval/quotation/`, `eval/golden/`,
`eval/budgets.json` (`size`), `docs/ATTRIBUTIONS.md` (generated),
`docs/COMPATIBILITY.md`, `conformance/`, `engine/test/public-surface.test.ts`, sheet C.

**Depends on.** Items 3, 5, 6, 8, 9a (topical set), 11. **Affects.** Artifact size;
Item 13 (import path).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 12.1 | On the fragment set, the verse is first for at least 90% of fragments of each edition (57 to 60% for KJV today), measured by a scan script that does not use engine code to decide the expected verse. | Recall report | cloud | PASS |
| 12.2 | Zero firings on the 200 topical queries; every battery first-result change is listed on sheet C and none is worse except the named residue fixtures. | Report; sheet C | cloud, Jesse | PASS |
| 12.3 | The everyday questions keep their accepted first results. | Golden fixtures | CI | PASS |
| 12.4 | In a care response no result carries quotation evidence, for a crisis sentence that contains a full verse. | Golden fixtures; Item 5's property test extended | CI | PASS |
| 12.5 | Each listed non-biblical saying returns its reviewed note on `Reason.note` and the reviewed passages; every such row has Jesse's answer; with a locating frame and no match the response says not found in the named editions. | Golden fixtures; sheet C | CI, Jesse | PASS |
| 12.6 | A full-verse query leads with its verse, tier `exact`, `strong`, no notice; a five-word fragment inside a longer question is `moderate` or absent. | Golden fixtures | CI | PASS |
| 12.7 | One statement, one parameter, at most four compound terms; hostile input (operators, quotes, NEAR, column filters, 2,000 words) never throws and never changes the statement shape. | Limited-port and hostile tests | CI | PASS |
| 12.8 | The artifact is inside the G10 numbers above. | G10 | CI | PASS |
| 12.9 | A local D1 loaded from the D1 import asset returns the same quotation results as Node on the fragment set sample (100 per edition); a D1 without an edition lists it as unavailable and returns no quotation evidence for it. | Parity test on miniflare | CI | PASS |

**Critic focus.**

- Precision before recall: a wrong "this is the verse" is worse than a miss.
- A biblical phrase inside a question does not take over the question.
- "Verbatim" is said only for an unjoined run.
- The care rule has no exception.
- Rights: each edition's public-domain status is recorded with its manifest.

**Tests and rollback.** As above; rollback with Release C.

**Not fixed here.** NIV, ESV and NLT wording cannot be indexed. On a modern translation
that is not indexed, the verse is first for only 28 to 41% of fragments [Dec]; when it
is found there it is through shared words, and the response is labelled by Item 6's
rules like any other (usually `weak` or `moderate`), never as a quotation.

---

## Item 13. The shared Scripture service

**Tier:** High (always: authentication, public endpoint, production data path).

**Goal.** One hosted, cached, protected endpoint that runs the published engine over the
published artifact, so every app's server gets the same reviewed answers, the care flag
and the trust mark without embedding the engine, and a fix reaches every app by one
deploy.

**Why a service.** No app embeds the engine. Versed is Swift; the engine is TypeScript.
Maskil's web app already calls a Cloudflare Worker over D1 in production, with no
authentication and no rate limit (RESEARCH §6).

**Scope of version 1: server callers only.** Maskil's panel calls seven routes on its
own Worker (`content-service`), most of which return reader text from Maskil's own
`SCRIPTURE_DB`, not engine output. Version 1 therefore does **not** replace that
Worker and takes **no browser or app-binary callers**: no publishable keys, no CORS.
Maskil's Worker keeps its reader routes and database, and forwards only its
engine-backed call (`research`) to the service with a secret key. Maskil's
content-security policy does not change. Direct browser or native calls are a later
decision with their own review.

**Deliverable.**

1. **Home.** A new workspace `service/` in this repo (Worker source, import script,
   deploy scripts, tests), with the engine-serving code taken from
   `Maskil/content-service` (source commit recorded in `service/README.md`). Worker
   `scripture-api` on a **custom domain** (required: the Cache API does not operate on
   `workers.dev`), and `scripture-api-staging` on a staging subdomain.
2. **Endpoints (versioned, read-only).** `POST /v1/research`, `/v1/themes`,
   `/v1/passage`, `/v1/related`, `/v1/for-song`; from Release C `/v1/concordance`,
   `/v1/vocabulary`, `/v1/passages`; `GET /v1/identity` and `GET /health`. Each response
   is the engine's outcome unchanged plus an `attribution` block generated from
   `docs/ATTRIBUTIONS.md` at build time.
3. **Authentication.** Every call sends `authorization: Bearer <key>`. Keys are per app
   and per environment, generated by Jesse with the runbook's command, stored only as
   SHA-256 hashes in a Worker secret (a JSON list of `{ id, app, hash, limit }`);
   comparison is constant-time on the hash. No key, an unknown key or a removed key:
   `401`. Rotation: add the new hash, deploy, switch the caller, remove the old hash
   (runbook section, rehearsed on staging). `OPTIONS` and any request with an `Origin`
   header from a browser get no CORS headers.
4. **Limits, in this order: authenticate, limit, then cache or run.**
   - An edge rate rule (Cloudflare WAF rate limiting on the zone) in front of the
     Worker caps requests per IP, so unauthenticated floods do not invoke the Worker
     at Worker cost.
   - Per-key ceiling in the Worker through a `RateLimiter` interface (Cloudflare's
     rate-limiting binding in production; a deterministic in-memory fake in tests).
   - Body at most 16 KB; query at most 500 characters; method and path allow-list;
     `429` with `retry-after`.
   - An alert on 401 and 429 volume and on error rate. Values are set from Maskil's
     observed traffic and reviewed after a month.
5. **Database, read-only.** D1. The engine's port is wrapped by `readOnlyPort`, which
   refuses any statement whose first keyword is not `SELECT`, `WITH` or `EXPLAIN`, or
   that contains a second statement; the Worker source has no other path to the
   binding (lint: `env.DB` is referenced in one file). Each artifact identity is
   imported into its own D1 database (`scripture-<fingerprint12>`) from the mint's D1
   import asset (Item 12; for Releases A and B the import script writes the same
   format from `content.db`, and the phrase-index shadow tables are rebuilt by the
   import and verified). A release switches the binding; the previous database is kept.
6. **A half-imported database is never served.**
   - After import the script compares every table's row count and the `meta` rows with
     the artifact and fails on any difference or on a table it does not know.
   - At startup (first request per isolate) the Worker reads `meta`, checks the engine
     version, schema and both fingerprints against the values compiled into the build,
     and on mismatch `/health` and every endpoint return `503`.
7. **Caching.** Key: `(service build id, identity, endpoint, sha256(body))`, so a
   service code change never serves an old body. Cached only after authentication and
   limiting. **A response that carries `care` is never cached**, because the outcome
   echoes the typed query and the cache is a store. Browser-facing `cache-control`
   stays `no-store`.
8. **Privacy.** The service stores no query text and no user identifier. Logs carry
   endpoint, status, duration, key id, identity and result `kind` only; for a care
   response the log line omits `kind` detail beyond the fact of a 200. Wording is
   collected only by apps, only with consent, and never for care-matched searches
   (Jesse's approved telemetry model).
9. **Platform leg of the engine tests.** The limited-port suite and the long-input cases
   run against a local D1 (miniflare) in CI, with `EXPLAIN QUERY PLAN` compared to
   Node's for every repository statement.
10. **Operations.** Staging first; a smoke script (20 fixed queries with expected first
    results, one care query, one reference, one unauthorised call, one over-limit
    burst, one repeated call checking `cf-cache-status`) runs against staging and then
    production after each deploy; rollback is `wrangler rollback` plus the previous
    binding. `service/RUNBOOK.md` covers deploy, key issue, rotation and removal,
    rollback, and incident steps.

**Test data and safety.** Tests use a local D1. No test touches a production database.
No key, token or account id is committed; examples use made-up keys. The 500 parity
queries are committed as `service/test/parity-500.txt` (a seeded sample of the audit
battery with crisis sentences excluded).

**Touches.** `service/` (new), `.github/workflows/service.yml` (tests on PR; deploy on
manual dispatch only), `docs/CONSUMERS.md`, `docs/architecture.md`,
`docs/release-checklist.md`; in Maskil (through Item 14): `content-service/` only.

**Depends on.** Items 2 and 3 (Release A published). Engine releases B and C are picked
up by a new import and binding switch. **Affects.** Items 14, 15; Maskil production.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 13.1 | Access tests pass as each caller: no key (401); unknown key (401); removed key (401); valid key (200); app A's key counts against A's ceiling only; a browser-style request gets no CORS headers. | Worker tests on local D1 | CI | PASS |
| 13.2 | Limits hold: a 17 KB body and a 501-character query are refused; exceeding the per-key ceiling returns 429 with `retry-after` (deterministic fake); a non-listed method or path is refused. | Worker tests | CI | PASS |
| 13.3 | For the 500 committed queries, each endpoint's body equals the engine's direct output on the same artifact, plus the attribution block: on the fixture artifact in CI and on the full published artifact in a cloud session. | Parity test | CI, cloud | PASS |
| 13.4 | `readOnlyPort` refuses `INSERT`, `UPDATE`, `DELETE`, `DROP`, `PRAGMA` writes, `ATTACH` and a two-statement string; `env.DB` appears in one file. | Unit tests; lint | CI | PASS |
| 13.5 | The import fails on an unknown table, a row-count difference or a `meta` difference; a Worker bound to a mismatched or truncated database returns 503 on `/health`. | Import tests; Worker test | CI | PASS |
| 13.6 | Cache: a repeated request is served from cache; a different build id or identity misses; a care response is never stored; an unauthenticated request never reads the cache. | Worker tests | CI | PASS |
| 13.7 | Logs contain no query text: a test greps captured logs for the test queries, including a care query. | Worker test | CI | PASS |
| 13.8 | Every repository statement's plan on local D1 equals Node's and scans no large table; `createEngine` plus the worst call stays under 50 statements. | CI job | CI | PASS |
| 13.9 | On staging: the smoke script passes, including the 429 burst against the real limiter, the edge rate rule and the cache-status check; p95 latency for a cached and an uncached `research` is recorded; key rotation was rehearsed. | Smoke output; rehearsal log | staging, Jesse | RELEASE |
| 13.10 | Production: Maskil's Worker forwards `research` to the service and the panel works; rollback was rehearsed once on staging. | Jesse's check; rehearsal log | Jesse | RELEASE |

**Critic focus.**

- No key ships to a browser or app binary in version 1.
- An unauthenticated or over-limit caller cannot cost money or degrade the service.
- The service adds no data collection; a crisis search leaves no trace of its wording
  in logs or cache.
- A deploy can never serve a half-imported or mismatched database.
- Maskil's live panel never breaks: its reader routes are untouched.

**Tests and rollback.** As above. Rollback: previous Worker version and previous
binding; Maskil's Worker can point back at its own engine copy by one variable until
13.10 has held for a month.

**Not verified in this plan.** Cloudflare's current limits, prices and the exact
rate-rule and Cache API behaviour; the implementing session re-reads the platform
documentation first and corrects this item if it differs. The agent has no Cloudflare
access: deploys, secrets and key issue are Jesse's steps or need a token he provides.

---

## Item 14. The consumer contract and the app rollouts

**Tier:** High (what people in crisis actually see is decided in the apps).

**Goal.** Each app shows the engine's answers the way the contract requires: help first
for a care response, context instead of bare verses, an honest label on word matches,
and the required credits. Each app adopts only what fits it.

**Deliverable.**

1. **Contract text.** `docs/CONSUMERS.md` and `docs/implementation-plan.md` §5 rewritten
   around the service and the new fields. An app that shows search results MUST:
   (a) show its crisis-resource card above results for the care categories it shows a
   card for today, with today's per-category text, and keep its quick-exit control;
   (b) render the passage range (context), not a bare verse, for reviewed results;
   (c) show `no-reviewed-passage`, `no-results` and `weak` responses with the honest
   label (`COPY DRAFT`, Item 6); (d) show a reviewed mark only when `reviewed` is true;
   (e) render the attribution block; (f) never present healing passages as a guarantee;
   (g) fetch display text in its own licensed translation by reference where it does
   not show WEB; (h) **show no rows of its own for a free-text search until the
   engine's care decision for that search is known, and none if the engine call fails
   or times out** (an app-side phrase match must not put verses under a crisis
   sentence the engine would have answered with care passages); (i) **never record the
   wording of a search whose response carries `care`, or whose engine call failed or
   is still unknown.** A checklist version is `docs/consumer-checklist.md`.
2. **Rulings, not silent changes.** Any change to which categories show a card, the
   card's text or numbers, and ratifying the attribution wording (open item J49) are
   numbered rows on sheet B for Jesse. Until answered, apps keep what they show today.
3. **Maskil (web), in Maskil PRs under a plan file in the Maskil repo that Jesse
   approves there.** Steps: (i) pin 0.14.1 in `content-service`, delete
   `patches/`, the `postinstall` hook, the `patch-package` dependency and
   `engine-patch.test.ts`; (ii) gate the panel's early local rows
   (`ScripturePanel.tsx:437-487`, `shownEarly`) on the engine's answer per MUST (h);
   (iii) after Release B, render the honest label and the attribution, keep the card,
   quick-exit and the 12-result cap; (iv) after Item 13, forward `research` to the
   service. Maskil's native apps keep their own reference and exact-phrase search.
4. **Versed.** Keep its local search, its crisis classifier and its translations. Two
   proposals for Jesse, each needing his go-ahead in that repo before any code:
   (a) when online and the local topic match is weak, call the service through Versed's
   backend and show reviewed references with text from the user's translation;
   (b) contribute its 546-passage list to the merge (Item 10) and take reviewed
   additions back into `topics.json`. Versed's support notice stays the app's own; the
   engine's `care` flag is added to it, never replaces it.
5. **LH Worship Setlist.** No free-text Scripture search exists. Proposal: a server-side
   call to `/v1/for-song` and `/v1/themes` to suggest passages in the song form,
   replacing its keyword matcher only where Jesse wants.
6. **A plan file per app**, in that app's repo conventions. In this repo, Item 14
   changes documents only. Versed and Setlist get plan files only; Maskil's code
   changes happen in Maskil under its approved plan file.

**Touches.** This repo: `docs/CONSUMERS.md`, `docs/implementation-plan.md` §5,
`docs/consumer-checklist.md`, sheet B rows. Maskil: `content-service/` (`package.json`,
`patches/`, tests), `app/src/scripture/ScripturePanel.tsx` and its tests,
`app/src/contentApi.ts`. Versed and Setlist: plan files only.

**Depends on.** Release A for step 3(i) and 3(ii); Items 5 and 6 for 3(iii); Item 13
for 3(iv). **Affects.** The three apps.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 14.1 | The contract lists each MUST with the response field that triggers it, and the checklist can be ticked per app. | The two documents | cloud | PASS |
| 14.2 | Maskil component tests with mocked engine responses prove: a care response always renders the card above the results and no local rows; a pending, failed or timed-out engine call renders no local rows for free text; a `no-reviewed-passage` response renders the honest label; the attribution renders; a reference search is unaffected; no telemetry call is made for a care, failed or pending response. | Maskil test suite (`app`: `npm test`) | CI (Maskil) | PASS |
| 14.3 | In Maskil `content-service`, `npm ci && npm run typecheck && npm test` pass with 0.14.1 pinned and the patch, hook, dependency and patch test removed. | Command output in the Maskil PR | cloud | PASS |
| 14.4 | On staging, the same four searches (a first-person crisis sentence, a word-match search, a topic search, a reference) look right, and the topic search returns the same first five references as before the cut-over. | Screenshots; reference list diff | staging, Jesse | RELEASE |
| 14.5 | Versed and Setlist each have a plan file Jesse has approved or declined. | The plan files and his answer | Jesse | RELEASE |
| 14.6 | The card's numbers and wording per locale are reviewed by Jesse. Locale comes from the browser's region setting as Maskil reads it today; where no resource is listed for a region the card shows the neutral line. | Sheet B row | Jesse | RELEASE |

**Critic focus.**

- A care response in Maskil can never appear without the help card, and local rows can
  never appear under a crisis sentence.
- Nothing the apps do well today is weakened (quick-exit, per-category text, Versed's
  classifier and offline behaviour).
- No crisis wording is recorded, including on failure.
- Translation rights: the service sends references and WEB text; apps supply their own
  licensed text.

**Tests and rollback.** Each Maskil step is its own PR and deploy; rollback is its
previous deploy.

**Not fixed here.** Native theme search in Maskil; any Versed or Setlist code.

---

## Item 15. The offline reviewed pack

**Tier:** Normal (a derived export; no engine behaviour).

**Goal.** An app that is offline or cannot call the service can still answer the most
common reviewed searches correctly, from a file under 1 MB, without a second search
engine.

**Deliverable.** `reviewed-pack.json`, generated in the mint **by calling the engine on
the minted artifact** for each candidate key, so the pack cannot disagree with the
engine.

1. **Candidate keys:** concept labels and alias keys of every kind.
2. **Admission.** A key enters the pack only when the engine's response to that exact
   key has `confidence: strong`, a lead that is a reviewed pairing, and (for a concept
   key) a lead whose concept is the key's own concept. Keys that fail are listed in
   the build report and left out (61 concept labels lead with another pack today and
   would otherwise ship as reviewed answers).
3. **Content per key:** up to 10 ordered references (no Scripture text) with their
   sources; results shared by many keys are stored once in a result table. Roles are
   added from Release C.
4. **Care.** The pack carries no care list and makes no care decision. It includes the
   care **keys** (Item 4a's sayings and their variants) with the exact `care` object
   and passage order the engine returns. A miss in the pack is **never** "no help
   needed": `docs/CONSUMERS.md` says an offline app keeps its own classifier and card,
   and treats a pack miss as "not in the offline list".
5. **Lookup.** The engine's `normalizedPhrase` rule exactly (specified in prose in
   `docs/CONSUMERS.md`), then equality against a key. Frames: only `name` and `topic`
   frame phrases are stripped, and only for keys of a kind those frames apply to; a
   query containing an `abstain` phrase returns no answer. No stemming, no ranking.
6. **Vectors.** `reviewed-pack.vectors.json`: 500 inputs with the engine's own output,
   generated by running the engine (hits, misses, framed forms, abstain, care keys).
7. **Release.** Built in `mint-artifact.yml`, attested with the artifact, its sha256
   and byte size recorded in `content-artifact.json`, verified in `release.yml`, and
   attached to the release. It is not committed to the repo.

**Touches.** `pipeline/src/buildReviewedPack.ts`, `artifacts/content-artifact.json`
(descriptor fields), `.github/workflows/mint-artifact.yml`,
`.github/workflows/release.yml`, `docs/CONSUMERS.md`.

**Depends on.** Items 3, 5, 6, 8, 9 (most useful after Train 3); roles after Item 10.
**Affects.** Versed and Maskil native, if Jesse wants it there.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 15.1 | The pack is under 1 MB, contains no Scripture text, and names the identity it was cut from. | Build test | CI | PASS |
| 15.2 | Every key in the pack meets the admission rule on the same identity, and its references equal the engine's first results; rejected keys are listed. | Parity test; build report | CI | PASS |
| 15.3 | A reference reader of under 100 lines passes all 500 engine-generated vectors, including abstain and miss cases. | Test | CI | PASS |
| 15.4 | Care keys return the engine's care passages and `care` object; the contract text states that a miss is not a safety decision. | Vectors; document | CI | PASS |
| 15.5 | The pack's digest in the descriptor matches the attached file, and `release.yml` fails on a mismatch. | Workflow test on a fixture | CI | PASS |

**Critic focus.**

- No stemming or scoring; the pack cannot disagree with the engine.
- It never presents an unreviewed or wrong-pack result as reviewed.
- An offline app cannot read a pack miss as "safe".
- It cannot go stale silently: the identity is inside the file and it is attested.

**Tests and rollback.** Build tests above. Rollback: stop attaching the file.

**Not fixed here.** Offline free-text search.

---

## What this plan does not do, said once

- It does not make the engine understand wording nobody wrote down. Unseen paraphrases
  stay word matches, labelled as such.
- It does not index copyrighted translations.
- It does not replace Jesse's review. Recounted after critic round 1: about 55 to 85 hours of
  his review across the sheets (Item 4: 4 to 6; Items 5, 7, 8 on sheet B: 10 to 14;
  Item 9: 18 to 31; Items 10, 11, 12 on sheet C: 20 to 30, most of it central roles and
  merge candidates, which can be taken a concept at a time), plus one signing round per
  release and per train.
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
12. Service version 1 takes app servers only (no browser or app-binary keys); Maskil's
    own Worker keeps its reader routes and forwards only the engine call.
    **Recommended: yes.**
13. Apps show none of their own verse rows for a free-text search until the engine has
    answered, and none if it fails (so a local phrase match can never sit under a
    crisis sentence). **Recommended: yes.**
14. A sensitive search asked as a topic ("verses about suicide") shows reviewed passages
    only, with the notice, like a first-person one. **Recommended: yes.**
15. The demand-list target (the plan aims for 90% right-first, 97% top-three on wording
    the authors never saw) is accepted or changed by you on Train 2's sheet, once the
    baseline and the first train's yield are measured. **Recommended: yes.**
16. A quotation never leads a sensitive search (the December exception is dropped).
    **Recommended: yes.**
