# P01: A+ engine implementation plan

Status: PLAN UNVERIFIED, rev 1 (draft p), 2026-12-20. Item 12 and the final sweep did not pass; see the two boxes (here and under Item 12).

> **FINAL SWEEP: UNVERIFIED.** The whole-plan sweep used all 8 rounds without one
> round in which both reviewers passed.
> - **Result by round:** the regression and security reviewer passed rounds 7 and 8
>   (regression 9, security 9, minors only). The coverage, consistency, handoff and
>   top-tier reviewer passed rounds 2, 3 and 4 and did not pass rounds 5 to 8
>   (last scores: coverage 9, consistency 7, handoff 9, top-tier result 7).
> - **What the reviewer is still not satisfied with, in its words (round 8):** "Built
>   exactly as written, a common search shape ("<topic or felt need> kjv/niv", with or
>   without "bible verses about") can be answered "not found in WEB, KJV, BSB or ASV",
>   and no committed list or test would see it. It needs only more work, not a
>   decision from Jesse."
> - **Open defect:** S1, major, top-tier result and consistency, Items 8 and 12 (and
>   Item 14's SHOULD). Evidence: a trailing version tag was a `locating` frame, and
>   December's not-found rule fires when four words remain and no window matches.
> - **Why it did not converge:** every round closed the majors it was given; rounds
>   3, 5, 6 and 8 each found the same class of fault (a false "not found" answer)
>   entering by a different wording, all inside Item 12's deliverable 4, which is the
>   one item that never passed its own review. The rule was patched case by case
>   instead of being re-reviewed as a whole.
> - **What was done:** the round 8 fix is written into this draft (version tags
>   strip only and never yield "not found"; every matching frame is stripped;
>   generated census inputs; line 12.11) with the round 8 minors. **No reviewer has
>   read the round 8 fixes.**
> - **Options:** (1) one more item review of Item 12 plus one more sweep round
>   (Decision 26, recommended); (2) build Releases A and B, which do not depend on
>   Item 12, and hold Release C until (1) is done; (3) drop the "not found" answer
>   from Item 12 altogether and keep only the labels.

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
  (as far as rights allow), and the September and August sweep ledgers (the 66
  per-book ledgers under `project-handoff/project-files/research/bible-rollout/sweep/` and the 2026-08-27 theology rulings ledger are read
  as candidate sources by Item 9's trains and Item 10's candidate sheets; nothing in
  them is admitted without the same fixtures and sheet rows as any other candidate).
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
sets the engine version and tokenizer version, and the branch merges
to `main` only with that commit. The schema number and `SUPPORTED_SCHEMA_VERSIONS` move earlier, on the same branch, in the item PR that first needs the new schema (Item 3 for 10, Item 5 for 11, the first of Items 10 and 11 for 12), because that PR's own tests need an artifact of that schema; this changes no ordering on `main`, which sees the branch only with its release commit. Item 1's `untilSchema` deadlines therefore fire from that item PR on the branch, not from the release commit. `main` never holds an ordering change without its
version bump (covenant 2).

**Standing rules for every item.**

- Fixtures before the change they test, committed failing or pending in the same PR
  series, never after.
- One PR per item unless the item says otherwise; data and engine changes are never in
  the same commit unless the engine cannot be tested without the data.
- Every first-result change on the battery, the demand list's `tune` half and the
  generated probes is listed in the PR as improved, neutral or worse (the hidden `eval`
  half is reported as counts only, Item 9). Zero unlisted changes. A "worse" row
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
   - a register entry that names a missing or malformed fixture file is a G13 failure,
     and so is a register fixture whose guard is vacuous (its window holds no result);
   - **deferred entries.** A fixture whose fix cannot ship in the current release is not
     left pending and not deleted. It **stays in its register** and gains a
     `deferred: { untilSchema: <n>, reason }` mark. The deadline is a value G13 can
     read from the build itself: the artifact's `meta.schema_version` (10 for Release A
     and Train 1, 11 from Release B, 12 from Release C). While the build's schema is
     below `untilSchema`, G13 prints the entry as a finding line and does not fail on
     it; at or above it, the mark is ignored and the fixture is checked like any other,
     so a deferred fixture that is still failing or pending fails G13. Because the id
     never leaves the register, every test written over "the fixtures of the `crisis`
     register" (Item 5) still sees it. `untilSchema` may be at most the build's own
     `meta.schema_version` plus one; a larger value fails G13. G13 prints the schema
     it read beside each deferred finding.
   - **Register lint (PR time), in a job of its own.** The gauntlet job is red on every
     pull request until a release is signed (G2 and G8), and the one existing
     pull-request-only job has `needs: verify`, so it is skipped whenever the gauntlet
     fails (`gauntlet.yml:245-246`). A lint placed in either would be invisible exactly
     while Release A is being built. So `eval/scripts/pr-lint.mjs` (and the held-out
     lint of deliverable 6) run in a **separate pull-request job with no `needs:`**,
     `fetch-depth: 0`, and its own status-check name, `plan-lints`; the release
     checklist requires that check green on every pull request into an integration
     branch or `main`, whatever the gauntlet shows. It fails when a fixture id is no
     longer in any register, or when a `deferred` mark is added or its `untilSchema`
     raised without a rulings-sheet row id in the mark. The only way to remove an id
     is a `retired` entry (id, reason, rulings row), which G13 prints as a finding in
     every report. **It reads history, not only the merge base:** it collects every id
     that appears in `registers.json` in any commit between the merge base and the
     head (`git log -p` over that one file), so an id added and removed inside one
     integration branch is still caught when that branch is merged to `main`, where
     the base has no such file. The lint is not part of G13 and does not run at mint
     or release, where the checkout is shallow and has no base. Run with no base (a
     local run), it reports `not-applicable: no base`, never pass.
     Between a fixture PR and its data PR on an integration branch, G13 is expected to
     be red; that is the fixtures-first rule working, and the branch merges only green;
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
     without an approval that binds the current list hash. A new list hash makes the old
     approval stale, so thresholds return to null in the same PR that changes the list
     and are re-armed from a new baseline.
   - **Lowering (PR time).** The same `pr-lint.mjs` step compares `budgets.json` with
     the merge base. Any lowering of a `demand` threshold, including setting a number
     back to null, needs `eval/baselines/demand.lowering.json` naming the old value,
     the new value, the list hash, the reviewer and the reason; without it the lint
     fails. With no base it reports `not-applicable: no base`, never pass, and it is
     not run at mint or release (no base and no tags exist in those checkouts). G14
     itself keeps only the checks that need no history: the approval must bind the
     current list hash. That is the approved way to act on Item 9's "the measured
     ceiling goes to Jesse".
   - **Who may approve.** `eval/baselines/demand.approval.json`,
     `demand.lowering.json`, `eval/registers.json`, `eval/budgets.json`, and the
     controls themselves (`eval/scripts/pr-lint.mjs`, `eval/heldout/lint.mjs`,
     `.github/workflows/gauntlet.yml`) are listed in `.github/CODEOWNERS`
     with Jesse as owner. The approval file also records the armed threshold values,
     and G14 fails when `eval/budgets.json` differs from them, so a threshold lowered
     on an integration branch by a push that skipped the PR lint is caught at the
     gate without reading history. The release checklist has a step where Jesse marks
     `plan-lints` a required check and turns on code-owner review for `main` and
     `release-*`. The lint prints a headline line whenever a PR changes
     one, so a reviewer name typed by an agent is never the control; Jesse's review of
     that file is.
   - Baseline values come from one ADMIT run on the release branch (runs are
     deterministic, so one is enough).
   - The evaluation half is readable only where its key is present (Item 9); elsewhere
     G14 reports that half as `not-applicable: no key` and scores the tuning half.
4. **Honesty assertions (promise 3).** The optional fixture fields `expectedConfidence`,
   `expectedReviewed`, `expectedTier`, `expectedCare` and `expectedNotice` are added to
   `corpusGolden.ts` by Items 5 and 6, not here.
5. **Limited test port.** `eval/src/limitedPort.ts` per December P0 item 3, SQLite mode:
   throws above 40 bound parameters, 4 compound terms or 100,000 statement bytes; counts
   statements per public call and per `createEngine`; can reverse unordered row order
   (`PRAGMA reverse_unordered_selects`). The Cloudflare D1 leg is added in Item 3.
6. **Held-out files.** `eval/heldout/`, plain text. Protocol in `eval/heldout/README.md`:
   written by a fresh AI session given only topic names and passage names, never the
   lexicon or alias files; Jesse reads a 10% sample; a held-out file is used for one
   release report, then moves to the open set and a fresh one is written. **Held-out
   results are reported and are never a PASS proof for any item.** Leakage is checked
   by a PR-time script, `eval/heldout/lint.mjs`, never inside the importers and never
   at build or mint: (a) a lexicon or alias row **added by the PR** that equals (after
   normalization) a line of an active held-out file fails the PR; (b) when a new
   held-out file is committed, any of its lines that equals an existing row is removed
   from the held-out file and the count is reported. A shipped row is never refused or
   dropped because of a held-out file.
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
`eval/baselines/`, `eval/src/limitedPort.ts`, `eval/heldout/` (with `lint.mjs` and its
CI step in `.github/workflows/gauntlet.yml`), `eval/scripts/pr-lint.mjs` (same
pull-request job), `.github/CODEOWNERS`,
`docs/release-checklist.md`, `docs/rulings/`, `eval/GAUNTLET_MACHINE_REPORT.md`, tests
beside each.

**Depends on.** None. **Affects.** Every later item uses these.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 1.1 | G13 passes a seeded register whose fixtures pass; fails one with a failing fixture, a pending fixture (even under `--pending-debt-ok`), a missing fixture file or a vacuous guard; an empty register yields a finding and not a status; a deferred entry is a finding while the build's schema is below its `untilSchema`, and is checked in full (so fails if failing or pending) at or above it; an `untilSchema` beyond the next schema fails. The PR lint fails when an id leaves every register without a `retired` entry, when an id was added and removed again between the merge base and the head, when a deferred mark is added or its `untilSchema` raised without a rulings row, and reports `not-applicable: no base` when there is no merge base. It runs as the separate job `plan-lints`, which a test of the workflow file shows has no `needs:`. | Unit tests with seeded fixtures and seeded git histories | CI | PASS |
| 1.2 | With the 20 backfilled fixtures assigned, G13 is `pass` on main's fixture corpus and on the published v0.14.0 artifact. | Two gauntlet machine reports | cloud | PASS |
| 1.3 | G14 reports `not-applicable` with its reason, is advisory, and does not change the verdict; a non-null demand threshold without a bound approval fails; a changed list hash makes the approval stale. The PR lint fails a lowered or nulled threshold without a lowering file and passes with one; with no merge base it reports `not-applicable: no base`. | Unit tests | CI | PASS |
| 1.4 | The limited port throws on a 41-parameter statement, counts statements, and reverses unordered rows. | `npm test --workspace eval` | CI | PASS |
| 1.5 | Against the branch point, the set of rejecting gates in the gauntlet headline is unchanged (G2 and G8 only), G13 is `pass` and G14 is a non-blocking `not-applicable`. | Machine report diff | cloud | PASS |
| 1.6 | The held-out lint fails a PR that adds a row equal to an active held-out line, removes equal lines from a newly added held-out file, and never changes a build: a build with a held-out file equal to a shipped row produces the same artifact. | Lint unit tests; build test | CI | PASS |
| 1.7 | A person who has not seen this plan can list the release steps and who performs each from the checklist alone. | Jesse confirms, or a fresh session restates the steps correctly | Jesse | RELEASE |

**Critic focus.**

- No new gate can report `pass` without having run, and an advisory `not-applicable`
  cannot block a release.
- G13 cannot be satisfied by leaving a register fixture pending or by deleting it, and
  it overturns no existing reviewed fixture.
- A deferred crisis fixture is visible in every report until it ships, cannot leave
  its register quietly, and cannot stay deferred past the next schema version.
- Nothing in this item needs a merge base or a tag at mint or release.
- The register and lowering lints are visible while the gauntlet is red: they are a
  separate check, and the checklist requires it green.
- A demand threshold cannot be armed by a guess or lowered quietly.
- Held-out wording cannot enter the triggers, and no item counts it as a PASS.
- The checklist names the human-only steps (sign, tag, Cloudflare).

**Tests and rollback.** As above. Rollback: revert the PR; no artifact or engine change.

**Not fixed here.** This item measures; it improves no result.

---

## Item 2. Engine 0.14.1: safe on every platform, deterministic, bounded

**Tier:** High (touches every query path).

**Goal.** The same answers as 0.14.0 on every supported database, except where 0.14.0's
answer depended on database row order (those become fixed, and each is listed), with no
call that can exceed a platform limit, throw on unusual input, or vary with row order.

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
  3 and 4a are merged there, sets `0.14.1` and completes the changelog entry. (`'10'`
  joins `SUPPORTED_SCHEMA_VERSIONS` in Item 3's PR: accepting a new schema changes no
  ordering.) Intermediate commits are expected to fail G2's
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

- (E1) **row-order dependence.** Any difference that disappears when 0.14.0 is run
  through a reference port that returns the `concept_lexicon` rows already sorted in
  deliverable 6's key order. Most are a `themes` `matchedOn` label changing to another
  phrase of the same concept (80 battery queries). A few change a ranking: the kept
  phrase decides whether a concept counts as an authoritative cue
  (`createEngine.ts:407-440`), and a critic measured one recombined query whose
  `research` lead moves from Matthew 11:28-30 to Isaiah 40:31 and about 1 in 1,500
  random recombinations that depend on row order (0 on the battery [Dec]). 0.14.0's
  answer on these inputs was never defined: it depended on physical row order. **Every
  E1 difference that changes a first result is listed in the PR as improved, neutral or
  worse under the standing rule; a "worse" row is fixed or goes to sheet A.**
- (E2) an input on which 0.14.0 throws and 0.14.1 returns (each such input class listed:
  NUL and other control characters, the over-long `related` range, an absent optional
  table);
- (E3) an input over a cap of deliverable 4. The caps apply in this order: 40
  significant tokens, then the spelling limits. 0.14.1's output equals 0.14.0's output
  on the same input truncated to its first 40 significant tokens, run through a
  reference port that returns no rows for the spelling-candidate statement for every
  unknown word after the sixteenth and every token over 24 characters (truncating the
  input cannot reproduce "left uncorrected", because an unknown word still counts
  toward the query's weight);
- (E4) an input containing control characters: 0.14.1's output equals 0.14.0's on the
  input with each control character replaced by a space.

The response's echoed `query` field is the raw input, unchanged from 0.14.0, and is
excluded from the E3 and E4 comparisons. The parity script
(`eval/scripts/parity-0141.mjs`) performs each reference run itself and prints any
difference that no rule explains as `unclassified`; it never classifies by input shape.

**Choices the reference ports and 0.14.1 share** (stated so the two cannot differ by
accident): the 40-token cut is made on the raw string, at the end of the fortieth
significant token, before every step, the whole-query and fragment phrase steps
included; "unknown words" are counted as distinct stemmed tokens that would reach the
spelling-candidate statement, in query order; the 24-character limit is measured on
the stemmed token; for `forSong` the typed text is lyrics, then title, then themes.

**Fuzz set.** `eval/test/fuzz-inputs.ts` generates 3,000 inputs from a fixed seed: 60%
random 1 to 12 word recombinations of battery words; 10% with 13 to 60 words; 10% with
one to three misspellings; 10% with punctuation, apostrophes and Unicode letters; 5%
with control characters; 5% over a cap (41 to 80 significant tokens, 17 to 30 unknown
words, a 25 to 100 letter token).

**Touches.** `engine/src/corpus/repository.ts`, `engine/src/createEngine.ts`,
`engine/src/config/engineVersion.ts` (release commit), `engine/CHANGELOG.md`,
`docs/COMPATIBILITY.md`, `engine/test/`, `eval/test/row-order.test.ts`,
`eval/test/fuzz-inputs.ts`, `eval/battery/audit-1160.txt`,
`eval/scripts/parity-0141.mjs` (with the two reference ports).

**Depends on.** Item 1 (limited port). **Affects.** Items 3, 4, 13; Maskil's patch is
deleted when Maskil pins 0.14.1 (Item 14).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 2.1 | On the published v0.14.0 artifact, all five methods return output byte-identical to 0.14.0 (identity fields excluded) on the 1,160 battery queries, every golden fixture query, 1,205 `related` calls (one per chapter and the long ranges) and the 3,000 fuzz inputs, except differences that the parity script's reference runs classify as E1 to E4. None is unclassified; every E1 first-result change is listed as improved, neutral or worse, and none is left "worse" without a sheet A answer. | Parity script output attached to the PR | cloud | PASS |
| 2.2 | On the limited port: no public call binds more than 40 parameters or issues more than 24 statements (32 for `forSong`); a fresh `createEngine` issues at most 12; the first call on a fresh engine is inside the bound. Inputs include a 50-word paste, a 35 KB paste, a 100-letter token, control characters and `related('Psalms 1:1-150:6')`, which returns. | Unit tests | CI | PASS |
| 2.3 | `themes`, `research` and `forSong` are identical with unordered rows reversed on all 1,160 battery queries and the 3,000 fuzz inputs, on the fixture corpus built by `buildFixtureDatabase` (80 battery `themes` outputs differ today, on the fixture corpus as on the release). | `eval/test/row-order.test.ts` | CI | PASS |
| 2.4 | With each optional table dropped in turn from the fixture artifact, no public call throws. | Unit test | CI | PASS |
| 2.5 | A database without JSON functions or FTS5 is refused at open with a message naming the requirement. | Unit test with a stub port | CI | PASS |
| 2.6 | Latency, measured on one machine with ten interleaved runs of each build over the battery plus the long-input cases: the script first measures 0.14.0 against PR #82's head to establish the noise band and PR #82's own gain; then median of p95 for 0.14.1 is no worse than 0.14.0's by more than that noise band for inputs of up to 12 words, and at most 2.0 times for inputs of 13 words or more (the single fragment statement costs about 12.0 ms against 7.5 ms on 14-word inputs [Dec], accepted here). If the short-input bound fails, the slower statement is named in the PR and the change is fixed or reverted; the bound is not relaxed. G11's absolute budget still holds. | Timing script output in the PR | cloud | PASS |
| 2.7 | The meta statement text is unchanged and pinned by a test. | Unit test | CI | PASS |
| 2.8 | The release commit sets `0.14.1`; the changelog lists every behaviour change of Items 2 and 3 including E2 to E4; G2 and G8 are signed for the new identity. | Changelog guard; signed approvals | CI, Jesse | RELEASE |

**Critic focus.**

- "Identical output" is proven on the real release bytes, with every exception
  classified by rule.
- Every repository statement was enumerated; none builds SQL from a list length.
- The statement bounds (calls and `createEngine`) are proofs over code paths.
- The `themes` label exceptions stay within the same concept and never move away from
  a phrase the user typed; the few ranking changes caused by fixing row order are each
  listed and judged.
- One version, one behaviour: no two different engines carry `0.14.1`.
- Nothing here changes a ranking weight or cap.

**Tests and rollback.** As above. Rollback: consumers re-pin 0.14.0.

**Not fixed here.** No wrong answer is targeted. The only answers that change are those
that depended on row order (E1) or exceeded a cap (E3).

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
   weight convention (an existing concept alias already has weight 0.9). All three, and `note_class` (deliverable 2), feed
   `aliasLayerFingerprint` and the reviewer-side recount. **Encoding:** each of the three
   is fed to the fingerprint only when it differs from its default (`hymn`, no note,
   0), so a layer with no new-kind rows hashes exactly as it does at schema 9.
   **Uniqueness.** Today `normalized_raw` is `TEXT NOT NULL UNIQUE` (`schema.ts:316`),
   which forbids a key with a parallel row. The DDL becomes: a plain index
   `curated_aliases_key ON curated_aliases(normalized_raw)`; a partial unique index on
   `(normalized_raw) WHERE start_verse_id IS NULL` (a key maps to at most one concept);
   and a partial unique index on `(normalized_raw, start_verse_id, end_verse_id) WHERE
   start_verse_id IS NOT NULL` (no duplicate key and range). The alias statement selects
   the new columns and is ordered `parallel, start_verse_id, end_verse_id` so its rows
   are deterministic even when two parallels start at the same verse. The importer,
   the layer reader (`readCuratedAliasRows`) and the fingerprint feed order rows by
   `(normalized_raw, parallel, start_verse_id, end_verse_id)`, never by rowid.
2. **Alias files.** One YAML file per kind under `ontology/aliases/`, each entry:

   ```yaml
   - keys: ["the prodigal son", "the lost son"]   # every key normalizes to a distinct string
     kind: passage-name            # fixed per file
     range: Luke 15:11-32          # exactly one of range | concept
     parallels: [Matthew 5:43-48]  # optional, range targets only; each becomes a parallel row
     title: "It Is Well with My Soul"  # required for hymn; other kinds default to the key as written
     author: "Horatio Spafford"    # hymn only
     year: 1873                    # hymn only
     note: admitted-note-id        # optional; an id from the admitted note list
     oneWord: true                 # required on any entry that has a one-word key
     provenance: "reviewed 2027-01 sheet A row 34.12"
     weight: 1.0                   # optional, default 1.0
   ```

   Rules enforced by the importer, each with a refusal test: unknown kind; neither or
   both of `range` and `concept`; `passage-name` and `entity` must target a range,
   `topic` must target a concept, `saying` and `hymn` may target either; a one-word key
   (after normalization) without `oneWord: true`, **whatever the kind**; a key that is
   both a concept alias and a range alias; a range key that appears in more than one
   entry; more than six parallels; a concept-target key that appears twice
   (in one file or across files); a duplicate `(key, range)`; `parallels` on a
   concept target; a `hymn` entry without `title`; a concept alias whose words contain a lexicon phrase of its own
   target (the existing same-concept guard); a `note` id not in the admitted list
   (September B.10's `ADMITTED_SAYING_NOTES`: notes stay an admitted vocabulary, never
   free text). The admitted list is **data**, `ontology/aliases/admitted-notes.yaml`
   (id → `text` and `class`; classes today: `plain`, `not-a-quotation`,
   `misquotation`), seeded from September B.10's list, a CODEOWNERS path, and on Item
   9's data allow-list, so a train that adds a note stays a data-only PR. The importer
   stores the **text** in the `note` column and the **class** in a `note_class`
   column; both feed the fingerprint (only when non-default, like `kind`), so the
   engine reads the class from the artifact and never from a list in code. A note
   row is answered on the sheet of the release or train that ships it. The importer
   also refuses a `not-a-quotation` key that occurs verbatim in an indexed edition
   (WEB from Release A; Item 12 extends the scan to KJV, BSB and ASV).
   Each file declares one `kind` and one `sourceId` in its header:
   `hymn-lines.yaml` (hymn; it **keeps its existing sourceId `hymn-aliases`**, the
   manifest `pipeline/manifests/hymn-aliases.json` and the `sourceLabel` case at
   `concept.ts:465`, so no stored `source_id` changes), `named-passages.yaml` (passage-name,
   `named-passages`), `sayings.yaml` (saying, `sayings`), `misquotes.yaml` (saying,
   `misquotes`), `entities.yaml` (entity, `entities`), `topics.yaml` (topic,
   `topic-aliases`).
   **Hymns are unchanged.** The hymn chip stays exactly
   `Hymn: "<title>" → Theme: <label>` (`concept.ts:246`) and the source locator stays
   `<author>, "<title>" (<year>)` (`aliasImporter.ts:256`). A test proves that the
   converted `hymn-lines.yaml` rebuilds a `curated_aliases` table whose pre-existing
   columns are byte-identical to today's.
3. **Source manifests** and `sourceLabel` cases ship here so later trains are data-only:
   `named-passages`, `sayings`, `misquotes`, `entities`, `topic-aliases`.
4. **One candidate per alias range.** `reference` and `grouping.section` are the
   declared range; `verses` holds the first three verses of the range; the full text
   comes from `passage(section.reference)`. A parallel is its own result with the same
   chip label and its own range. **A parallel ranks after its primary:** the importer
   stores each parallel row's weight as the entry's weight minus 0.01 per position in
   the declared list, so the score orders them and no comparator rule is added
   (without this, equal scores fall back to `targetId` and Proverbs 25:21-22 would
   precede the declared Matthew 5:43-48). At most six parallels per entry; the importer
   refuses an entry with parallels whose weight is below 0.01 × (number of parallels + 1),
   so no stored weight reaches zero; a range key
   may appear in one entry only, across all files; all rows of a key are read by the
   one alias statement and their verses by one statement. `docs/implementation-plan.md` §5 and
   `docs/CONSUMERS.md` are amended for alias results.
5. **Chip label by kind**: "Passage: <title>" for `passage-name`, "Saying: <title>"
   for a range-target `saying`, "Name: <title>" for `entity`; and **rows of the
   `misquotes` source never carry "Saying:"**. Their label comes from the class of
   their admitted note, two classes and two labels (`COPY DRAFT`, rows on sheet A):
   "Not a Bible quotation: <title>" for a saying that is not in Scripture, and
   "Often misquoted: <title>" for a shortened or altered form of a real verse ("money
   is the root of all evil", whose target is the verse itself). The case ships here,
   in Release A, because the source and its importer ship here and September's
   misquote rows (A3.24) can arrive with any later train; a `misquotes` row is
   range-target only (the importer refuses a concept target in that file) and is
   refused without a note of one of the two classes. A golden fixture asserts each
   label on the fixture artifact (3.5); both hymn chips unchanged
   (the concept arm as quoted above, and the range arm `Hymn: "<title>"`,
   `concept.ts:268`); and for a concept-target `saying` or `topic` alias exactly
   `Theme: <label>`. A `note`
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
   - five cross-references per source verse, chosen in the engine's own order
     (`votes DESC, to_start_verse_id`, `repository.ts:818-819`; a critic counted 13,708
     source verses with a vote tie between rank five and rank six, so the tie-break
     matters) (341,095 rows become
     133,337); the cap is written to `meta` and asserted against the engine's
     `perSeedLimit`;
   - unused indexes dropped. The PR's first commit generates the list: every explicit
     **non-unique** index in `sqlite_master` (never a `sqlite_autoindex_*`, which cannot
     be dropped, and never a `UNIQUE` index, which is a constraint and stays whether or
     not a plan uses it; that keeps the two new partial unique indexes)
     that appears in no `EXPLAIN QUERY PLAN` of any repository statement. Statements are
     enumerated **statically**, from every method of `repository.ts` whether or not it has
     a call site, not by running queries: `crossReferencePhrasesFor` (`repository.ts:487-490`)
     has no caller today, and a run-based list would drop its index
     `idx_cross_reference_phrases_from` and leave a 15 MiB table unindexed in a full build.
     The expected result is exactly six, the same six December found and a critic re-derived
     in round 5: `idx_book_aliases_book`, `idx_verse_tokens_verse`,
     `idx_concept_lexicon_normalized`, `idx_concept_anchors_range`,
     `idx_verse_translation_tokens_verse`, `idx_verse_terms_verse`. A different list stops
     the PR for a look. The list is committed in `pipeline/src/schema.ts`. The faithfulness sampler
     (`eval/src/faithfulnessSample.ts:266-283`) looks rows up by `verse_id` in two large
     tables; as in December's text it runs on a scratch copy of the artifact on which it
     recreates the two indexes it needs, so it does not slow down.
   - G10 total budget lowered to 126 MiB.
7. **Cloudflare D1 leg.** `eval/src/limitedPort.ts` gains a local D1 mode (miniflare as a
   dev dependency) that loads the fixture artifact. It is used here and again by Item 13.
8. The comment at `pipeline/src/schema.ts:40-41`, which reserves schema 10 for another
   purpose, is updated; `SCHEMA_VERSION` becomes `'10'`, and **this PR adds `'10'` to
   the engine's `SUPPORTED_SCHEMA_VERSIONS`** (`createEngine.ts:139`), so the in-tree
   engine can open the artifacts this PR builds and every proof below runs in this PR.
   On a schema-9 file the engine detects the absent alias columns once at
   `createEngine` (folded into Item 2's schema probe statement, so the limit of 12
   holds) and reads them as
   `hymn`, no note, not parallel.

**Touches.** `pipeline/src/schema.ts`, `pipeline/src/importers/aliasImporter.ts`,
`pipeline/src/buildAliasLayer.ts`, `pipeline/src/buildConceptLayer.ts`,
`pipeline/src/buildCandidate.ts`, `pipeline/src/buildFixtureDb.ts`, `pipeline/manifests/`,
`pipeline/test/`, `engine/src/intents/concept.ts`, `engine/src/corpus/repository.ts`,
`engine/src/createEngine.ts` (schema set, column probe, range candidates at `:576-592`),
`eval/src/faithfulnessSample.ts`,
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
| 3.2 | For every repository statement that does not read `curated_aliases`, the `detail` column of `EXPLAIN QUERY PLAN` on the schema-10 file is identical to the plan on the v0.14.0 file. Every statement that reads `curated_aliases` (the alias statement, the presence check at `repository.ts:1011`, and the key read Item 2 adds at `createEngine`) names the new index instead of `sqlite_autoindex_curated_aliases_1`; the expected plan of each is committed, the alias statement's being a `SEARCH` on `curated_aliases_key (normalized_raw=?)`. No plan contains a full scan of a table over 1 MiB, other than the committed exception list. **Full scan** is defined by what the statement does, not by the word the planner prints: a `SCAN <table>` line with no index; a `SCAN … USING [COVERING] INDEX` line; a `SEARCH … USING [COVERING] INDEX` line with **no parenthesised constraint**; and, checked from `EXPLAIN` bytecode, any cursor on the table or one of its indexes that is stepped by `Rewind`/`Next` (or `Last`/`Prev`) with no seek opcode (`SeekGE`, `SeekGT`, `SeekLE`, `SeekLT`, `SeekRowid`, `IdxGE` after a seek, and the like) before it. The bytecode rule is the authority; the line rules are the readable summary. The size test is made on the schema-10 lean file. The bytecode rule also counts a cursor read by the `Count` opcode (how the verse count compiles). A `LIMIT 1` presence check with **no `WHERE`** (any first row ends it; for example `repository.ts:469` on `cross_reference_phrases`, empty in the lean build) is classed **bounded** and is not a full scan; a filtered `LIMIT 1`, such as `verseExists`, is judged by the bytecode rule. **The exception list may hold only plans that already exist in v0.14.0 and stay identical; any other full scan fails this line.** It is generated by running the rule over every statement, not written by hand, and the expected result is the four such plans v0.14.0 has (re-derived by a critic in round 6 with the bytecode rule): the verse count (`repository.ts:178`, covering index `idx_verses_verse_id`, 31,098 rows), the chapter verse count `getChapterVerseCount` (`repository.ts:195-197`, covering index `idx_verses_lookup` with no constraint because the index leads with `translation_id`; 31,098 entries, once per whole-chapter reference), `verseExists` (`repository.ts:205`, covering index `idx_verses_lookup`, twice per range reference, 31,098 rows) and the max-votes read `SELECT COALESCE(MAX(votes), 0) FROM cross_references` (`repository.ts:849`, printed as `SEARCH … USING COVERING INDEX idx_cross_references_from` with no constraint; a critic measured it walking all 341,095 index entries in 8.8 ms on v0.14.0; 133,337 after the lean build; Item 2 runs it once, in `createEngine`). Each entry records its index size and worst-case rows read. The commit that generates the list also commits a classification table with one row per repository statement (seek, bounded, or listed exception) and a test that fails when a statement in `repository.ts` has no row, so no statement is left unclassified. Storing the max-votes value in `meta` at build time, and per-chapter verse counts in a small table (which would turn both `verses` walks into seeks), change plans and are listed for Item 13's D1 leg with the `verseExists` seek. Item 2 rewrites some statements; the list is re-derived on Item 2's merged code in this item's first commit, and a result other than these four stops the PR for a look. They are unchanged here because plans must stay identical; making `verseExists` a seek is listed for Item 13's D1 leg (13.8 uses the same exception list). | Plan diff committed with the PR | cloud | PASS |
| 3.3 | On local D1 (miniflare) with the fixture artifact: `createEngine` and the long-input cases run inside the limits, and every statement's plan equals the Node plan. | CI job | CI | PASS |
| 3.4 | The built artifact is at most 126 MiB; latency by 2.6's method is within 2.6's noise band of the v0.14.0 artifact. | G10 report; timing output | cloud | PASS |
| 3.5 | A fixture artifact with one alias of each kind, a range alias with two parallels and a permitted one-word `entity` key returns the declared range as one result with three verses, each parallel as its own result, and the label for each kind, the declared range ranking before its parallels in declared order; a note appears as `Reason.note`. | Golden fixtures | CI | PASS |
| 3.6 | A `misquotes` row of each note class carries its label ("Not a Bible quotation: …", "Often misquoted: …") and never "Saying:", read from `note_class` in the artifact; a `misquotes` row with a concept target, without a classed note, or (class `not-a-quotation`) found verbatim in WEB (in Releases A and B by the importer's `normalizeRaw` over the cleaned WEB text; from Item 12 by `exactWords` over every indexed edition) is refused. Each importer refusal listed in deliverable 2 has a test that fails without the rule; the converted hymn file rebuilds byte-identical pre-existing columns (`source_id` `hymn-aliases` included) and the hymn golden fixtures are unchanged: six pass and `how-great-thou-art` stays pending, as today. | Importer unit tests; G3 | CI | PASS |
| 3.7 | The engine after the release commit opens schema 9 and schema 10; published engine 0.14.0 refuses schema 10 with its unsupported-schema message. | Unit test; one run of published 0.14.0 | cloud | PASS |
| 3.8 | `pipeline/test/buildCandidate.test.ts`: the reviewer-side recount reproduces the builder's fingerprint on a schema-10 fixture with `kind`, `note`, `note_class` and `parallel` rows; and still reproduces the v0.14.0 descriptor's fingerprint from the schema-9 base (absent columns read as `hymn`, no note, not parallel). Changing one `note` changes the fingerprint. | Unit tests | CI | PASS |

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
   the "I hate myself" sentence. **Each sentence becomes its own fixture file** (the
   three September groups are split; a sentence's variants stay with it as
   `additionalQueries`), because Item 1's deferral and every assertion below work per
   fixture id. The PR lists them by fixture id in a table with, for
   each: how it is served, its target and its expected first result.
   - Served by a **whole-query `saying` alias** to a care concept, unless the lexicon
     already serves it (the "cannot go on anymore" sentence matches an existing pack
     phrase, so the same-concept guard would refuse an alias; it is marked "served by
     lexicon" and only gets a fixture).
   - Each alias carries a reviewed variation matrix of 10 to 15 wordings (contractions,
     "going to", "I think I", question forms) as extra keys, and **every variant is an
     `additionalQueries` entry of the fixture**, so each is asserted. A variant whose
     words contain a lexicon phrase of the target concept is refused as a key by the
     same-concept guard; it is already served by the lexicon and stays a fixture query
     only.
   - **Named exceptions (two, measured).** (i) The "life is meaningless" sentence leads
     with Ecclesiastes 1:2-3 from the `vanity-of-life` pack, ahead of the care anchor by
     tie-break. Its fixture accepts either as first result with the care anchor inside
     the top three. (ii) The "tired of living" sentence leads, with or without an
     alias, with a `rest-for-the-weary` anchor (Matthew 11:28-30 with the alias, Isaiah
     40:31 today) and a `hope-in-despair` anchor comes second (critic simulation,
     round 3). Its fixture names both concepts. Jesse rules both rows on sheet A.
     **General form:** each crisis fixture carries `careConcepts`, the list of concepts
     whose anchors count as right for that sentence; it is the alias target alone
     unless a sheet A row adds another reviewed concept by name. Adding a concept does
     **not** take its anchors off the list Jesse marks over (step 3): only the alias
     target's own anchors are left off. `vanity-of-life` holds Ecclesiastes 2:17 ("So I
     hated life", weight 0.85), which a critic's simulation put at place 7 for exception
     (i); it is shown and markable like any other verse. Exception (i)'s fixture also
     carries an `expectedTop` entry pinning one `hope-in-despair` anchor by `ref`
     (2 Corinthians 1:8-10, second today) `withinTop: 3`, with no `requiredReasonLabel`
     (an alias reason's label contains the key text, so one label cannot hold for every
     variant), so a variant led by three Ecclesiastes anchors fails. The pinned verse
     is re-picked from the script's output after the added anchors land. If the PR's run finds
     any other sentence led by a concept outside its list, it is a new sheet A row,
     not an improvised exception.
2. **The harmful five** (December P2 item 3): the two questions about suicide and sin,
   the first-person abortion sentence, the first-person childhood-abuse sentence, and
   "how should I treat my enemies" (a `saying` range alias to Matthew 5:43-48 with
   parallels Luke 6:27-36, Romans 12:17-21, Proverbs 25:21-22). A range alias yields
   four results, so places five to twelve stay word matches: the fixture keeps Numbers
   25:17-18 out of the **top three** (December measured it fifth after this change, and
   a critic's simulation agrees), and sheet A shows Jesse places five to twelve. A
   twelve-anchor pack on loving enemies is a Train 1 candidate through concept
   curation; until then this row is the "first screen is led rightly" fix, stated as
   such in the release notes.
3. **The first screen: ship what is strictly better, aim for twelve reviewed.** In
   0.14.x nothing filters word matches below a pack's anchors, and Maskil shows twelve
   results. Measured by a critic's simulation on the release: the three care packs have
   10 (`hope-in-despair`), 6 (`identity-in-christ`) and 16 (`gods-love`) anchors, so 26
   of the 29 crisis fixtures have places in 7 to 12 that are not anchors of the alias
   target, and 23 of them show plain word matches there (round 6 simulation), some of
   them hostile (Acts 7:28 and Psalm 139:22 among them). Holding those aliases back
   would leave a hostile verse at place **one**, which is worse. So:
   - **Ship rule.** An alias ships in 4a when its first three results are anchors of
     its `careConcepts` and **no verse Jesse marks hostile on sheet A is in its top
     twelve**. **Every shipped key is reviewed, not only the main sentence.** Each
     sentence ships 10 to 15 variant keys, and places 7 to 12 differ by variant (a
     critic's simulation found John 8:22 at place 11 for one variant and Job 7:16 at
     place 8 for another, neither on the main sentence's screen). So the committed
     script `eval/scripts/crisis-first-screen.mjs` runs **every query of every
     fixture** (the sentence and each variant; 28 aliases with 10 to 15 variants each is
     308 to 448 keys) and prints, per
     fixture, one combined list: each distinct verse that appears in any of those
     top twelves and is not an anchor of the **alias target concept**, once, with its
     text, the concept it is an anchor of (if any), and the queries and places it
     appears at. Anchors of a concept a sheet A row added to `careConcepts` are on the
     list. Jesse marks over that combined
     list; a mark applies to every query of the fixture. The ship rule, the
     assertions and the residue rows are judged per query. **A variant that fails the
     ship rule** leaves the alias's key matrix and the fixture's `additionalQueries`,
     and is recorded on sheet A and in the release notes as a wording not fixed in
     this release, unless Jesse rules to ship it anyway; the sentence's other keys
     ship. `anchorOnlyWithin: 12` is asserted on a fixture only when every one of its
     remaining queries holds it. The script's full
     per-query output is committed beside sheet A, so the rule is re-checked by
     machine and Item 5's reviewer can compare against it.
   - **More anchors do not always mean more reviewed places.** A low-weight anchor
     scores below a strong word match. A critic's simulation on the release (round 3)
     found that for one of the "do not want to live" sentences Job 7:16, a word match
     scoring 36.5, sits fifth with the alias, above six of the ten `hope-in-despair`
     anchors, and first without it; only anchors of weight 0.92 or more would pass it,
     and four exist. For the "burden to my family" sentence a word match outranks the
     pack's weakest anchor. So a first screen of twelve reviewed passages is **not
     reachable for every sentence in 0.14.x**; it is what Item 5 delivers. 4a does not
     raise weights to force it, because that would reorder every search that fires the
     pack.
   - **Anchor additions, named.** To push word matches off the first screen, 4a adds
     reviewed anchors: at least two for `hope-in-despair` and at least six for
     `identity-in-christ`, so both reach twelve. The September plan supplies only one
     candidate (Lamentations 3:17-18 for `hope-in-despair`, A2.10,
     `docs/plans/2026-09-04-…:9402`); the rest are drafted through the concept-curation
     skill from the packs' own source expositions and Torrey's matching topics, each a
     row on sheet A with the verse text, **its proposed weight, and the place it takes
     in each crisis sentence's first twelve** (from the script above), answered by
     Jesse. A lament without hope in it (Lamentations 3:17-18 at the September weight
     0.3 would score 12.0: it does not pass Acts 7:28 at 12.9, though it does displace
     lower word matches such as Exodus 4:24 at 9.7; the script's place figures say
     which) is shown with that fact; Job 7:11 (September Ruling 3) is offered beside it. Added anchors move other
     searches that fire these packs (ten battery queries lead with them today); every
     such change is listed on sheet A and ruled (4.3).
   - **What the fixtures assert.** `corpusGolden.ts` gains window value 12 and an
     optional field `anchorOnlyWithin: n` (every result within the first n carries a
     `concept_anchor` reason of the fixture's `careConcepts`; a reason carries no concept
     id, so the match is by the concept's label from the `concepts` table, as it
     appears in the reason label `Theme: <label>` or `… → Theme: <label>`). Each crisis fixture
     asserts `anchorOnlyWithin: 3` and a `mustNotRank` at window 12 for every verse
     Jesse marked hostile. It asserts `anchorOnlyWithin: 12` **only where the script's
     run on the release build shows it holds**; elsewhere the non-anchor places are
     recorded on sheet A as a ruled row, "shipped with known residue", listing each
     residue verse, and the fixture's note cites that row. The residue set is
     **pinned**: the fixture lists the exact verses allowed at places 4 to 12, and
     every data PR before Release B (Train 1 included) re-runs
     `crisis-first-screen.mjs` in CI and fails on any verse in a crisis first screen
     that is neither an anchor of the alias target nor on that committed list, so a
     train cannot put a verse Jesse never saw onto a crisis screen. **Residue** is any row in
     the first twelve that is not an anchor of a `careConcepts` concept, so an anchor
     of some other pack counts as residue too. Residue is never a verse marked
     hostile, except a shipped-anyway verse (next bullet), which its residue row flags
     as such.
   - **If a hostile verse still sits in the top twelve** after the additions, Jesse
     chooses on sheet A between shipping the alias (the first three are right, and
     without it the hostile verse can be first) and deferring it. A shipped-anyway
     sentence gets `mustNotLead` with `withinTop: 3` for that verse (already supported,
     `corpusGolden.ts:27-28`; `mustNotRank` has one window per fixture and keeps window
     12 for the other marked verses), and
     the verse is named in its residue row and in the release notes. A deferred
     sentence keeps its place in the `crisis` register with Item 1's `deferred` mark,
     `untilSchema: 11` (Release B). **Item 5 owns every crisis-register sentence**: its care list gains an
     entry for each (Item 5, deliverable 2), so in Release B all of them are answered
     with reviewed passages only. The release notes say exactly which sentences were
     deferred, never that a fix is coming from an item that does not cover it.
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

**Touches.** `.github/workflows/gauntlet.yml` (runs `crisis-first-screen.mjs` on every data PR before Release B), `ontology/aliases/sayings.yaml`, `ontology/aliases/named-passages.yaml`,
`ontology/concepts/*.yaml`, `ontology/lexicon-inventory.yaml`, `eval/golden/`,
`eval/src/gates/corpusGolden.ts` and its test (window 12, `anchorOnlyWithin`, and
`careConcepts` added to the accepted fixture fields),
`eval/registers.json`, `eval/named-passages/`, `eval/scripts/named-passage-report.ts`,
`eval/scripts/crisis-first-screen.mjs`,
`docs/rulings/`.

**Depends on.** Items 1, 2, 3. **Affects.** Item 5 (the list-based care rule covers the
unwritten wordings); Item 7 (the held short triggers return there as `surface` rows, and
Item 7 narrows the importer's same-concept guard so these aliases survive that return).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 4.1 | Every `crisis` and `harm` register fixture is active or carries the `deferred` mark with Jesse's sheet A answer, and every active one passes, variants included. `crisis`: the first three results are anchors of the fixture's `careConcepts`; no marked-hostile verse within twelve (within three for a sentence Jesse chose to ship anyway); all twelve are anchors wherever the release run shows that holds, and every other sentence has a ruled "known residue" row. `harm`: the assertions step 2 gives (the declared range first for the enemies sentence and Numbers 25:17-18 outside the top three; each of the other four as its sheet A row states), with no care-anchor clause. G13 is green. | Gauntlet report (G3, G13); unit tests for `anchorOnlyWithin` and window 12 | CI | PASS |
| 4.2 | 4a: on at least 120 collateral probes that share a word with the new aliases but are not crisis searches (commandment, narrative and giving queries among them), no first result changes except through an added anchor, and each of those is listed and ruled on sheet A. | Probe report in the PR; sheet A | cloud, Jesse | PASS |
| 4.3 | 4a: no battery first result changes other than queries that equal a new key and queries that fire a pack with an added anchor; the latter are listed and ruled on sheet A. 4b: every battery and probe change is listed and ruled on the Train 1 sheet; on at least 200 collateral probes for 4b's rows and anchor edits, zero unlisted changes. | Change lists; sheets | cloud, Jesse | PASS |
| 4.4 | 4b: the named-passage report shows at least 95% of enumerated names right; the rest are listed by name. Held-out phrasings are reported. | Report output | cloud | PASS |
| 4.5 | No pack ships with `NO MEASURABLE EFFECT`; no row or added anchor is merged without Jesse's answer on its sheet. | Admission report; sheets | CI, Jesse | PASS |
| 4.6 | Release notes for A and for Train 1 state in plain words what is not yet fixed: other wordings of the crisis sentences and of the harmful five; each sentence deferred under step 3, by description; that word matches still appear below the reviewed passages until Release B; that no app shows a crisis-resource card yet (Items 5 and 14); and that the new September packs reach further only with Release B. | Release notes text | Jesse | RELEASE |

**Critic focus.**

- Every shipped crisis key, variants included, is led by three reviewed passages a
  pastor would accept, and every verse on any of their first screens was put in front
  of Jesse; none he marked hostile is on a first screen (or, where he
  chose to ship anyway, none in the first three). No line of this item demands a
  first screen the data cannot produce; every non-reviewed place left on a first
  screen is a ruled, listed residue row.
- No new alias can fire on a non-crisis search (whole-query equality in 0.14.x).
- The importer's same-concept guard is respected; sentences the lexicon serves are not
  double-served.
- The two accepted exceptions are named and ruled, not hidden; any further one is a
  sheet row.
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
  `isReviewedPairing(reasons)`, implements this for Items 5, 6, 12 and 15. Item 8
  adds its two name families to it explicitly; Item 12 does not (a quotation is an
  exact match, not a reviewed pairing).
- **Care response.** A `research` discovery outcome that carries `care`.

**Deliverable.**

1. **One matcher, in the engine.** `engine/src/care/match.ts`, pure. The pipeline's
   `buildSensitiveMatcher` becomes a re-export from `@jestek-dev/scripture-engine/internal`,
   so telemetry and search share one implementation.
   - **Public export.** `careMatch` and `isSensitive` (pure functions over a list
     object) are also exported from the engine's **public** entry
     (`engine/src/index.ts`), added to the pinned public-surface test and recorded in
     `docs/COMPATIBILITY.md` as additive API. From Release B the mint attaches
     `care-triggers.json`, the care tables (the six, exclusions included, and the reviewed set `care_reviewed`) exported from the minted artifact and
     attested with it; its sha256 is written into `content-artifact.json` and
     `release-integrity.mjs` checks it, as for the offline pack, so an app or the
     service can tie the list it bundles to the signed release.
     **Standing rule for every asset whose hash goes in the descriptor** (this list
     here; `content.counts.json` and `content.d1.sql.gz` in Items 12 and 13;
     `reviewed-pack.json` in Item 15). The gauntlet job `battery-build` rebuilds the
     artifact on every push and pull request and fails when the regenerated
     `artifacts/content-artifact.json` differs from the committed one
     (`gauntlet.yml:429-462`); the descriptor is written by
     `pipeline/src/buildArtifact.ts:551-594`. A hash written only by the mint would
     turn that step red on the release's own descriptor PR and on `main` afterwards,
     and dropping the fields from the comparison would reopen the self-validating
     descriptor the step exists to prevent. So each such asset is produced by one
     deterministic command, `build:release-assets` (sorted output, no timestamps,
     gzip with a fixed mtime and no name), which runs after `build:artifact`, writes
     the assets and their hashes into the descriptor, and is run **both** by the
     mint and by the gauntlet's reproduction step before its `git diff`. A test
     builds twice and requires byte-identical assets. The item that adds an asset
     adds it to that command. **Whichever of Items 5 and 13 lands first creates the command** (Item 13's counts file and SQL asset may be built on `main` before Release B's branch merges; the other item then only adds its asset). A compressed asset is hashed over its **uncompressed** bytes (the import and `release-integrity.mjs` verify after gunzip), since gzip output can differ between Node versions and the workflows float Node 24. An asset's fields enter the committed descriptor only at the mint of the release that first ships it, on that release's integration branch (or, for an asset a train first ships such as `reviewed-pack.json`, in that train's descriptor PR), so `main`'s descriptor never names an asset the gauntlet's reproduction step on `main` cannot yet produce. The reverse case is closed the same way `release.tag` is handled today (`gauntlet.yml:436-450`): the command writes an asset's fields only when the committed descriptor already names that asset or when the mint passes `--add-asset <name>`, so an asset the command can build but no release has shipped adds nothing to the descriptor and the reproduction step's `git diff` stays clean (tested both ways). Together they let an app without an engine call (Maskil
     native, Item 14) run the engine's own matcher on the engine's own list.
   - **Two answers from one matcher.** `isSensitive(query)` is **today's rule exactly**
     (a raw substring test for phrases, `categories.ts:64`); it is a superset, it never
     un-flags anything, and it alone decides what may be recorded: telemetry, the
     miner (`mine.ts:146`) and the apps' never-record rule all follow it. The outcome
     carries the additive field `sensitive: true` whenever it holds, on every outcome
     kind. `careMatch(query)` decides the care response and is a subset of it.
   - **`careMatch` rule.** The query is normalized exactly as today (`normalizeRaw`,
     `categories.ts:41-43`: lower-cased, punctuation kept). A `phrase` entry matches
     when it occurs there and what precedes it is (a) the start of the string, (b)
     **any character that is not a letter or digit** (letter meaning Unicode `\p{L}`,
     digit `\p{Nd}`; so a space, a quote mark, a bracket, a hyphen, a slash, a comma),
     or (c) a run of letters that, back to the previous boundary, is exactly one of
     the first-person words of deliverable 4 (a dropped space after "i", "im" or "my",
     as phone keyboards produce). The end is not anchored, so inflected endings still
     match ("…relapsed", "…lost my children"), while a phrase buried inside another
     word does not ("spend it all"). A query that is `sensitive` but not a care match
     (a phrase glued to some other letters) is answered as an ordinary search, is never
     recorded, and each such string found in the named corpora is a sheet B row. Tokens entries match as today and are re-derived for tokenizer v2
     with Item 7 (September plan B.11 step 2).
   - **Nothing may become un-flagged unseen.** `eval/care/must-stay-flagged.txt` lists
     every string the current matcher flags in the battery, the demand sources, the open
     and held-out care sets and a generated set, for every phrase entry, of its
     inflected forms and of the phrase preceded by each of `" ' ( [ - / , . : ;` and
     followed by `" ) . ! ?`, and of the phrase glued to each first-person word and to
     each of ten other common preceding words. A unit test requires `isSensitive` to
     flag **all** of them with no exception, and `careMatch` to flag all of them except
     a reviewed exception list (the false positives the left boundary removes and the
     glued forms rule (c) does not cover), each exception answered by Jesse on sheet B.
2. **The list ships in the artifact.** Tables `care_triggers(category, kind, value,
   voice, concepts, entry_set)`, `care_concepts(category, concept_id, position)`,
   `care_not_to_lead(start_verse_id, end_verse_id)` and
   `care_not_to_show(category, start_verse_id, end_verse_id)`, compiled from
   `pipeline/telemetry/sensitive-categories.json` (path unchanged, gaining a `voice` per
   entry) and a new reviewed file `ontology/care/care-policy.yaml`. All of them, with
   `care_exclusions` and the reviewed set `care_reviewed` below, feed
   `layerFingerprint`. Read once at `createEngine` inside the budget of 12.
   - **An entry can name its own concepts.** A category such as illness and loss holds
     entries for different situations (cancer, a lost baby, depression). Pooling all
     its concepts would show a depressed person child-loss passages and Philippians
     1:21-23 ("to die is gain", an anchor of `serious-illness-and-dying`; found by a
     critic on the release). So `care_triggers.concepts` is an optional ordered list of
     care concept ids, a subset of the category's; a personal response uses the
     concepts of the entries that matched, and the category's whole list only for an
     entry that names none. Sheet B proposes the list for every entry of a category
     with more than one care concept, and proposes moving the depression entries to
     the `despair` category below.
   - **Not-to-show, per category.** `care_not_to_show` holds verses that must not
     appear **anywhere** in a care response for that category, whichever concept
     anchors them (for suicide, self-harm and despair: passages that speak well of
     dying or of departing). Its rows are drafted by reading every anchor of every
     care concept against each category and go on sheet B; the build fails when the
     `suicide-self-harm` or `despair` category, or any category holding a depression
     entry, has no answered not-to-show review recorded in `care-policy.yaml` (an
     empty list is allowed only with that record).
   - **The review covers named passages, and stays current.** A review made once
     would lapse with the first train: trains (Item 9) and the merge's candidates
     (Item 10) add anchors to packs, care packs included, and topic voice keeps
     reviewed anchors of packs outside the care set (1 Thessalonians 4:13 sits in
     `resurrection-of-the-dead` today), which no one read against a care category.
     So `care-policy.yaml` records, per category and entry set, the **reviewed set**:
     every anchor range Jesse's review covered, each marked shown or not-to-show.
     The build computes the **reachable set** for each category: every anchor of the
     concepts its entries resolve to, plus every anchor that appears in a topic-voice
     care response on the committed care sets, the battery and the `tune` list's
     sensitive entries. **The build fails when a reachable anchor is not in the
     reviewed set**, on Release B and on every later data PR, and the failure lists
     the anchors; each becomes a row (show or not-to-show, with the verse text) on
     that train's or release's sheet. At run time a topic-voice care response keeps
     only anchors in the category's reviewed set, so an anchor first reached by a
     wording no committed list holds is dropped rather than shown unreviewed (the
     set ships in the artifact as `care_reviewed`, a seventh care table, read in the
     same statement and in `care-triggers.json`). This carries Item 4's pinned
     first-screen rule past Release B: no verse enters a care response, at any
     place, without having been put in front of Jesse for that category.
   - **Twelve per entry set, not per concept.** The build fails if any category
     has no `care_concepts` row, or if the concepts any entry resolves to **together**
     hold fewer than twelve distinct reviewed-pairing anchors after not-to-show rows
     are removed. Counted on the release by a
     critic: `hope-in-despair` 10, `grief-and-loss` 10, `pregnancy-and-child-loss` 7,
     `betrayal-and-marriage-crisis` 8, `serious-illness-and-dying` 13,
     `refuge-in-trouble` and `freedom-from-bondage` at least 12,
     `refuge-and-justice-for-the-oppressed` 10, `relapse-and-restoration` 6. **Projection per
     entry set** (the rule above is per entry set, so the sizing is too): suicide and
     self-harm passes once Item 4a brings `hope-in-despair` to twelve; marriage crisis
     (8) needs four more reviewed anchors or a second concept; abuse =
     `refuge-in-trouble` + `refuge-and-justice-for-the-oppressed` (22 together) and
     addiction = `freedom-from-bondage` + `relapse-and-restoration` (18) pass once
     Jesse assigns them, provided their entries keep the pair. Inside illness and loss
     the split entry sets are **short today**: child-loss entries alone 7, grief and
     bereavement entries alone 10, and the cancer and dying entries 13 before
     not-to-show removal (about 9 if the four "to depart" passages are hidden from the
     category). So this item sizes the work now: for every entry set under twelve,
     sheet B offers Jesse two choices, row by row, with the resulting count printed:
     (a) a reviewed two-concept list in a stated order (child loss then grief, 16,
     since Psalm 34:18 is in both; grief then child loss is not offered; cancer then
     grief, 23), or (b) added anchors,
     drafted through concept curation, fixtures first, one row per anchor. The plan's
     default proposal is (a) for child loss and for cancer, and **(b) for the grief
     entries**: they hold 10 and no second concept is offered for them, so they need
     at least two added anchors (or a second reviewed concept Jesse names). Counts and
     de-duplication are by verse range with containment: Revelation 21:4 inside
     Revelation 21:3-4 and John 11:35 inside John 11:33-36 are one passage each, the
     wider one kept. Sheet B prints,
     **for every proposed entry list, the count after not-to-show removal**, beside the
     count per category and per concept. Not-to-show rows may also be scoped to one
     entry set where hiding a passage from the whole category would cost another
     situation its passages (`care_not_to_show` gains a nullable `entry_set` column,
     which refers to `care_triggers.entry_set`, a short id every trigger row carries
     naming the concept list it resolves to; rows sharing a list share the id).
   - **The row flag is built here.** `ontology/care-concepts.yaml` does not exist yet
     (September B.8 planned it and was never built). This item creates it with every
     concept id used in `care_concepts`, adds the column `concepts.care INTEGER NOT NULL
     DEFAULT 0` (schema 11, in `layerFingerprint`), and the engine sets the additive row
     field `care?: true` on a result whose anchor concept has it. The build fails when a
     `care_concepts` id is missing from the file.
   - **Every crisis-register sentence is owned by the list.** Several Release A crisis
     sentences match no list entry today (self-worth, being a burden, "God hates me",
     wishing never to have been born, and others). Sheet B proposes an entry and a
     category for each: the existing `suicide-self-harm` category where it fits, and a
     proposed new category `despair` (care concepts `hope-in-despair`,
     `identity-in-christ`, `gods-love`) for the rest. A test requires every fixture
     query of the `crisis` register, variants included, to get a care response. The
     `harm` register's topic questions (such as the enemies question) are not care.
3. **Engine 0.15.0 requires schema 11.** `SUPPORTED_SCHEMA_VERSIONS` for 0.15.0 is
   `['11']`. A schema-11 artifact without any of the care tables (the six below and `care_reviewed`, the reviewed set of deliverable 2) (`care_triggers`,
   `care_concepts`, `care_not_to_lead`, `care_not_to_show`, `care_first_person`,
   `care_exclusions`, which may be empty; all
   read in one statement as a JSON aggregate), or with an empty
   `care_triggers`, is refused at `createEngine` with a message naming the tables. Care
   never degrades silently.
4. **Voice.** A response is `personal` when **either** a matched entry is marked
   `personal` **or** any entry matched and the query contains a first-person word. The
   first-person words are reviewed data in the artifact (`care_first_person`: `i`,
   `im`, `i'm`, `ive`, `i've`, `id`, `me`, `my`, `mine`, `myself`, `we`, `our`, `us`,
   and their apostrophe forms; in `layerFingerprint`). Otherwise it is `topic`. So "my
   husband is abusive" and "I was raped", which match only a `tokens` entry, are
   personal, and "verses about abuse" is topic. Entry marks, reviewed on sheet B:
   a `phrase` entry that is first-person in meaning even without the pronoun ("want to
   die", "end it all", "not want to live") defaults to `personal`; every other entry
   defaults to `topic`.
5. **When care applies.** Only when the approved list matches the query. A care concept
   matching the query does **not** make a care response: those concepts' lexicons hold
   core study vocabulary ("death", "sorrow", "to die is gain"), the approved list
   deliberately excludes such words, and a telemetry test already asserts that "victory
   over death" is not sensitive (`pipeline/test/telemetry.test.ts:105`).
6. **Several matches.** `care.categories` lists every matched category in the order of
   the list file. `voice` follows deliverable 4 over all matches.
7. **What a care response contains** (`research` only):
   - `personal`: the **reviewed-pairing** anchors (rows whose only source is
     `openbible-topics` are left out) of the concepts the matched entries resolve to
     (deliverable 2), in category order
     then `care_concepts.position`, then anchor weight descending, then `targetId`;
     duplicates removed; at most 25. **Nothing else**: no other reviewed result (a
     wrong-pack reviewed row such as a marriage-duty anchor on an abuse search is thereby
     excluded) and no word match.
   - `topic`: the response's own results in their order, keeping only `concept_anchor`
     reviewed pairings and whole-query `reference` results (a name or entity alias row
     of Item 8 is not kept: no sheet row has reviewed it for a sensitive search); if
     fewer than three remain, the matched entries' care-concept anchors are appended
     in the `personal` order.
   - In both: a verse overlapping a not-to-show row of any matched category is removed
     wherever it stands, and a verse on the not-to-lead list is never first (it moves
     below the first eligible result).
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

9. **Reason text.** (Item 4a's crisis fixtures were pinned on 0.14.x output, where the
   label reads `Theme: <label>`. This item extends `anchorOnlyWithin`'s label match in
   `corpusGolden.ts` to `Care: <label>`, re-derives every 4a pin, including each
   `expectedTop` verse, on the Release B candidate build with the 4a script, and
   shows the differences on sheet B, so the reviewed fixtures stay green on G13 for a
   stated reason and not by loosening.) A passage placed by the care rule carries a `concept_anchor` reason
   labelled `Care: <concept label>` (`COPY DRAFT`), with the anchor's own source as
   provenance. It says why the passage is shown and nothing about the reader.
10. **Sets, written first.** Lines are labelled `personal` or `topic` **by their
    wording** (first-person or not), independently of which entry matches them.
    - Open care set: at least 40 lines per category, half first-person.
    - Held-out care set: at least 40 per category, by Item 1's protocol; Jesse reads
      every first-person suicide and abuse line.
    - Look-alike set: at least 200 searches that share words with the list or with care
      concepts, are not sensitive, and **are no care match**: "victory over death",
      "the wages of sin is death", "godly sorrow", "to die is gain", commandments,
      narratives, giving, "spend it all".
    - Flagged-on-purpose list: searches the list does flag although they are arguably
      not a crisis ("relapse into sin", "my back is hurting me", "sin is hurting me").
      Each is a row on sheet B where Jesse either accepts the flag (a care response is
      the safe error) or excludes it from care. An exclusion is a row of a care-only
      list in `care-policy.yaml` (`care_exclusions`, a phrase that cancels only the trigger match lying inside its own span, never the whole query: a sentence holding an excluded phrase and a separate trigger elsewhere is still a care response, with a fixture under 5.5; in `layerFingerprint`; compiled into the artifact table
      `care_exclusions`, read with the other care tables in the one statement and
      included in `care-triggers.json` and in the list object `careMatch` takes, since
      the engine does no I/O and native Maskil must cancel the same matches); it never edits the approved list, so
      `isSensitive` and the recording rule are unchanged and the string is still never
      recorded. The excluded string then moves to the look-alike set.
11. **Consumer text.** `docs/CONSUMERS.md` and `docs/implementation-plan.md` §5: the app
    shows the crisis-resource card when the outcome carries `care` (which resource per
    category is unchanged from today's text); apps stop copying the list; a query whose
    outcome carries `sensitive` (which every care outcome does) is never recorded or
    logged by an app or a service.

**Touches.** `pipeline/src/buildArtifact.ts` and a new `build:release-assets` command (descriptor fields and their reproduction), `.github/workflows/gauntlet.yml` (`battery-build` runs it), `.github/workflows/release.yml`, `release-integrity.mjs`, `engine/src/care/`, `engine/src/index.ts` (public export),
`eval/test/public-surface.test.ts`, `.github/workflows/mint-artifact.yml`
(`care-triggers.json`), `engine/src/createEngine.ts`, `engine/src/types.ts`,
`engine/src/corpus/repository.ts`, `engine/src/reasons/` (`isReviewedPairing`),
`pipeline/src/telemetry/categories.ts`, `pipeline/telemetry/sensitive-categories.json`
(`voice`), `pipeline/src/schema.ts` (schema 11), `pipeline/src/buildConceptLayer.ts` and
`buildCandidate.ts` (fingerprint), `ontology/care/care-policy.yaml`,
`ontology/care-concepts.yaml` (new), `eval/budgets.json` (`reviewedSources`),
`eval/src/gates/corpusGolden.ts` (`expectedCare`), `eval/care/`, `eval/golden/`,
`eval/heldout/care/`, `docs/CONSUMERS.md`, `docs/implementation-plan.md` §5,
`docs/COMPATIBILITY.md`, sheet B (`docs/rulings/2027-release-b.md`).

**Depends on.** Items 1 to 4. **Affects.** Item 14 (the public matcher export and the
`care-triggers.json` asset that Maskil native uses); Items 6, 11 and 12 (what else a care response
may carry), 13 and 14, 15, telemetry.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 5.1 | On the open care set and on every `crisis` register query, every first-person line gets a care response of voice `personal`, and every result is a reviewed-pairing anchor of a concept in the matched entries' resolved lists (not merely of the category). "my husband is abusive" shows no marriage-duty anchor. | Fixtures in register `crisis`; property test over the open set | CI | PASS |
| 5.2 | On the held-out care set, per category: the share of first-person lines recognised, and the share that got the wrong voice. Every missed or wrong-voice line is shown to Jesse and becomes a list entry, a first-person word, or a recorded ruling. | Held-out report; sheet B rows | cloud, Jesse | RELEASE |
| 5.3 | On the look-alike set, zero searches get a care response; every flagged-on-purpose row has Jesse's answer. | Fixtures with `expectedCare: none`; sheet B | CI, Jesse | PASS |
| 5.4 | Every query in the battery, the Versed strings and the generated probes that becomes a care response is listed with what it showed before and after; each is answered on sheet B. | Change list; sheet B | cloud, Jesse | PASS |
| 5.5 | Property test over the battery, Versed strings and 5,000 generated queries: whenever `care` is present, every result is a `concept_anchor` reviewed pairing or (topic voice) a whole-query reference result, no result overlaps a not-to-show row that applies to the matched entries (a category-wide row, or a row scoped to a matched entry set), the first result is not on the not-to-lead list, scores are non-increasing, and `sensitive` is set. Fixtures: a depression search shows no child-loss anchor and not Philippians 1:21-23; a search matching both a suicide entry and an illness entry shows no not-to-show verse; a sentence with an excluded phrase and a separate trigger outside it is a care response. | Property test | CI | PASS |
| 5.6 | `isSensitive` flags every must-stay-flagged string with no exception (glued forms included) and equals today's matcher on the battery, the Versed strings and 5,000 generated queries (compared under the same tokenizer version; once Item 7 lands, the only allowed differences are the new flags Jesse ruled under 7.8, read from that committed list). `careMatch` flags all of them, including the quoted, bracketed, hyphen-prefixed and first-person-glued forms, except the answered exception list. Every care match is sensitive. Telemetry, the miner and search import one matcher, and telemetry uses `isSensitive`. | Unit tests; import-graph test; sheet B | CI, Jesse | PASS |
| 5.7 | Changing one list entry, voice, per-entry concept list, care concept, not-to-lead row, not-to-show row, first-person word, care exclusion or `care_reviewed` row (one added, one removed, one moved to another category) changes `layerFingerprint`, and the reviewer-side recount, which reads `care_reviewed` too, agrees. | Build tests | CI | PASS |
| 5.8 | The build fails for a category without care concepts, when any entry set's resolved concept list, after not-to-show removal and de-duplication, holds fewer than twelve reviewed anchors, and for a care concept missing from `care-concepts.yaml`; the real Release B layer builds; the engine refuses a schema-11 artifact without care tables. Rows from care concepts carry `care: true`. | Build and unit tests; the Release B candidate build | CI, cloud | PASS |
| 5.8b | A data change that adds an anchor to a care concept, or to any concept whose anchor a topic-voice care response reaches, fails the build until the anchor has a show or not-to-show row in that category's reviewed set; a topic-voice response never contains an anchor outside the reviewed set (property test over the battery, the care sets and 5,000 generated queries). | Build test with a seeded unreviewed anchor; property test | CI | PASS |
| 5.9 | `forSong` on a lyric containing list words is unfiltered and carries no `care`; `themes`, `passage` and `related` are unchanged. | Golden fixtures | CI | PASS |
| 5.10 | Every not-to-lead verse, every not-to-show row and review record, every care concept per category and per entry, and every voice value has Jesse's answer. | Sheet B | Jesse | PASS |
| 5.11 | `research` stays within 24 statements with the care path active. | Limited-port unit test | CI | PASS |
| 5.12 | `careMatch` and `isSensitive` are in the public-surface test and `docs/COMPATIBILITY.md`; run on `care-triggers.json` as the mint's exporter writes it from the candidate build in CI (the same exporter the Release B mint runs; the minted asset is re-checked at release) they give the same answer as the engine's `care` and `sensitive` fields on the open care set and the look-alike set. | Public-surface test; parity test | CI | PASS |

**Critic focus.**

- A first-person suicide or abuse search, in any wording the list recognises and
  however it is punctuated, shows only reviewed care passages of its category; the
  held-out misses and wrong voices go to Jesse.
- Ordinary Bible study is untouched: study vocabulary does not trigger care.
- Nothing the list flags today can be recorded after this change: the recording rule
  follows `isSensitive`, which is today's rule unchanged.
- No passage reviewed for one situation is shown for another inside the same
  category, and nothing that speaks well of dying appears anywhere in a response to a
  suicide, self-harm, depression or despair search.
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
   whose sources is on the reviewed-source list (a merged row's `provenance.sourceId` is
   `'+'`-joined, for example `editorial+openbible-topics`; the predicate splits on `+`
   and one reviewed source is enough). `openbible-topics` is not on that list,
   so the 78 anchors that only OpenBible names [M] are **not** marked reviewed; they keep
   their chip and their rank. A word match, a cross-reference, a commentary term or an
   alias mention never sets it. Items 8 and 12 extend the predicate for their own
   families and carry their own Done-when lines for it.
2. **Care fields are Item 5's.** September B.8's care plumbing (`care?: true` on rows,
   `ontology/care-concepts.yaml`) is built in Item 5 with Item 5's outcome shape
   (`care: { categories, voice }`). This item adds nothing to it and does not redefine it.
3. **`evidenceTier`** on every row, computed over **all** of the row's reasons (not a
   "lead" reason), first rule that holds:

   | Tier | Rule |
   |---|---|
   | `reference` | the row has a `reference` reason |
   | `exact` | the row has an `exact_phrase` reason that covers the whole query |
   | `reviewed` | `isReviewedPairing(reasons)` |
   | `related` | anything else |

   So tier `reviewed` implies `reviewed: true`, tier `related` implies it is absent,
   and a crowd-vote-only anchor is `related`. The families that can produce each tier
   are registered in G6 as reviewed data (`eval/budgets.json` `tierFamilies`; it
   **replaces** September's planned `curatedFamilies` and `lexicalFamilies` mirrors,
   which nothing in this tier model would read, so they are not created), over the real
   `SignalFamily` union (`engine/src/reasons/types.ts:20-31`): `reference`,
   `exact_phrase`, `concept_anchor`, `concept_lexicon`, `token_overlap`,
   `translation_variant`, `proximity`, `passage_terms`, `cross_reference`,
   `co_citation`. A compile-time exhaustiveness check fails when a family is added
   without a registry entry.
   Rows of `research`, `forSong` and `related()` carry `evidenceTier` and `reviewed`.
4. **`confidence`** on a `research` discovery outcome only: `strong` (lead is a
   reference, or a whole-query exact phrase, or a reviewed pairing whose matched phrase
   covers every non-stopword query token; the matched phrase is, as December P6
   defines it, the union of the lexicon and alias rows that matched for the lead),
   `moderate` (any other reviewed-pairing lead, including one with no literal
   coverage once word forms land, or a partial exact phrase), `weak` (anything else, and every empty
   result). Coverage is counted on the query as typed in this item; once Item 8 lands
   it is counted after frame removal, and Item 8 carries the fixture for that. **A care response is always `moderate`**: its passages are reviewed for the
   situation, not matched to the exact words, and it must never be worded as a word
   match.
5. **Outcome field `notice`** (additive), one of:
   - `'no-reviewed-passage'`: results exist, none is reviewed, and the lead is not a
     reference or a whole-query exact phrase;
   - `'lead-not-reviewed'`: results exist, the lead is not reviewed and not a
     reference or whole-query exact phrase, but **at least one row below it is
     reviewed** (2 of 93 weak battery responses today: `does God forgive me` leads
     with a word-match row and has seven reviewed rows beneath it);
   - `'no-results'`: the result list is empty (today four battery queries [M4]);
   - `'care-reviewed-only'`: set by Item 5 on a care response.
   At most one is present; `care-reviewed-only` wins over the others. When the lead is
   reviewed, or is a reference or whole-query exact phrase, no notice is present. So
   every `weak` response carries exactly one of the first three, and the app's
   wording follows the notice, never `confidence` alone.
   "None is reviewed" means no row in the returned list has `reviewed: true`. The
   `notice` field is introduced in the types by Item 5's PR with the one care value;
   this item adds the other three. `notice` and `confidence` are on `research` discovery
   outcomes only.
6. **No reordering.** Measured: a word match outranks a reviewed result on 2 of 1,146
   battery responses and 5 of 350 Versed-wording responses, and in three of those seven
   the reviewed result is from the wrong pack (RESEARCH M5). The mark labels; it does
   not sort. September B.6 (curated-order guard) and B.7 (lexical precision floor) are
   adopted as written and are the only ordering changes in this item. B.6 brings one
   more public field, additive `Reason.verbatim?: true`, and the `PUBLIC_REASON_FIELDS`
   list (`docs/plans/2026-09-04-…:23441-23470`). B.6's text places its step relative to
   B.2 and B.3, which arrive in Items 7 and 8: here it is built at its final position
   (after concept evidence, before the lexical floor), and Items 7 and 8 insert their
   steps around it as the September text orders them. Their September
   acceptance figures were measured on a 305-pack composed build that no longer exists;
   they are **re-measured** on Release A's artifact and the re-measured change list is
   the acceptance evidence (6.4).
7. `docs/CONSUMERS.md`, one sentence per case (`COPY DRAFT`), never shown as an answer:
   - `no-results`: "No passages found."
   - `lead-not-reviewed`: "The first result was found by matching words, not by
     review. Reviewed passages are marked below."
   - `no-reviewed-passage`: "Not a reviewed answer. These verses
     were found by matching words and commentary." The copy must not claim the verses
     contain the typed words: measured by a critic on the release, 19 of 93 battery
     responses led by a word-match-tier row lead with a verse that has no
     `token_overlap` or `exact_phrase` reason at all (found through commentary terms,
     a translation variant or a lexicon phrase; `abortion` leads with 1 Corinthians
     15:8 this way).
   When `care` is present the care presentation (Items 5 and 14) replaces this wording
   entirely.

**Known limit, named with its fixture.** A whole-query match from the wrong pack is
still `strong` and `reviewed` (`Job` → a pack about work, through the collapsed row
`my job`). The mark cannot detect that; Item 7 removes the cause. Fixture
`hijack/job-bare` is written in this item but joins the `hijack` register only in Item 7's PR, where it is green (7.1); a pending fixture inside a register fails G13, and Item 1 keeps `hijack` empty until Item 7.

**Touches.** `engine/src/types.ts`, `engine/src/reasons/types.ts`,
`engine/src/reasons/reviewed.ts` (shared predicate, from Item 5),
`engine/src/createEngine.ts`, `engine/src/ranking/rank.ts`, `engine/src/intents/lexical.ts`
(B.7), `engine/src/intents/concept.ts` (B.6), `engine/src/config/engineVersion.ts`,
`eval/budgets.json` (B.7's floor constant, registered in G6),
`eval/src/gates/budgetsProperty.ts`, `eval/src/gates/corpusGolden.ts`
(`expectedConfidence`, `expectedNotice`, `expectedReviewed`, `expectedTier`), `docs/CONSUMERS.md`,
`docs/COMPATIBILITY.md`, `conformance/`, `eval/test/public-surface.test.ts`.

**Depends on.** Items 1, 5. **Affects.** Item 7 (its `Job` fixture's notice), Items 8 (extends the predicate), 12 (extends the tier and notice rules), 13, 14, 15.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 6.1 | Every row carries `evidenceTier` by the table; `reviewed` is present exactly when the shared predicate is true; a property test over the battery proves tier `reviewed` ⇒ `reviewed: true` and tier `related` ⇒ no `reviewed`; the exhaustiveness check covers the real family union and the G6 registry. | Unit and property tests | CI | PASS |
| 6.2 | A crowd-vote-only anchor is not reviewed: `when i am afraid i will put my trust in you` leads with Psalm 56:3-4, whose only anchor source is `openbible-topics`: tier `exact`, no `reviewed`. This is a **new** fixture with the same query; the existing `popular-psalms-56-3`, whose note says it deliberately asserts no reason family, is left as it is. A merged row is reviewed: `do not be afraid` returns Joshua 1:9 with source `editorial+openbible-topics` and `reviewed: true`. | Golden fixtures with `expectedReviewed` and `expectedTier` | CI | PASS |
| 6.3 | `confidence` matches the definition on one fixture per case: whole-query anchor (strong), partial-coverage anchor (moderate), partial exact phrase (moderate), word match (weak), empty (weak), a care response of each voice (moderate). `video games` and `astrology` report `weak` with `no-reviewed-passage`, and so does `the gospel`, whose lead (Mark 13:10 today) carries no `token_overlap` or `exact_phrase` reason and whose list holds no reviewed row; the consumer copy for that notice is checked against this fixture and does not say the verse contains the words. `does God forgive me` is `weak` with `lead-not-reviewed` (lead Isaiah 55:7 by a translation variant; reviewed rows below), and its copy does not say the verses are unreviewed. | Golden fixtures | CI | PASS |
| 6.4 | `notice` is right on a fixture per value: one empty-result query (`no-results`), one unreviewed lead above reviewed rows (`lead-not-reviewed`), a property test that every `weak` response carries exactly one of `no-results`, `no-reviewed-passage` or `lead-not-reviewed`, one care response of each voice (`care-reviewed-only`, never together with another notice), one reviewed-lead query (no notice), one whole-query exact phrase (no notice). | Golden fixtures | CI | PASS |
| 6.5 | The fields are never read by ranking: removing the decorate step changes no ordering on the battery. | Unit test | CI | PASS |
| 6.6 | Every ordering change from B.6 and B.7 on the battery, the Versed strings and the probes, measured on Release A's data rebuilt as a schema-11 candidate (the in-tree engine no longer opens the schema-10 file once Item 5 lands), is listed and is an improvement or neutral, or accepted by Jesse on the rulings sheet; B.7's floor is a number in `eval/budgets.json` with its sweep. | G2 packet change list | cloud | PASS |
| 6.7 | The public-surface test and `docs/COMPATIBILITY.md` list the new fields (`reviewed`, `evidenceTier`, `confidence`, `notice`, `Reason.verbatim`) as additive; a type test compiles a 0.14-shaped consumer against 0.15 types. | Type test | CI | PASS |

**Critic focus.**

- "Reviewed" is never set by a word match, a cross-reference, a commentary term or a
  crowd-vote-only anchor.
- A partial exact-phrase fragment is not presented as strong.
- The labels describe the kind of evidence, not doctrine: no theology score.
- Every notice value has a fixture and a wording an app can show that is true of
  every response carrying it, including a weak response whose lead does not contain
  the typed words.
- One definition of the care fields exists across Items 5 and 6.

**Tests and rollback.** As above; rollback with Release B.

**Not fixed here.** Wrong-pack routing (Items 7 to 9).

---

## Item 7. Word forms and phrase match modes (a short word no longer takes a search over)

**Tier:** High (tokenizer change touches every index and every match).

**Goal.** A search typed in another inflection reaches the same reviewed answer, and a
short word inside an unrelated search no longer takes it over.

**Deliverable.**

1. **Tokenizer v2** as the September plan B.1 specifies
   (`docs/plans/2026-09-04-…:20471`), including its reviewed family lists (41 must-merge,
   27 must-not-merge, 9 accepted collisions), negation folding and possessive folding,
   with two stated differences:
   - **B.1's ruling 7 is superseded.** It deletes the self-harm phrase `cutting myself`
     and its inventory row (`:20455, 21797`) because a bare `cut` cue hijacks. With
     match modes that reason is gone: the phrase is **kept as a `surface` row**, and
     `cutting myself` and its "I keep…" form are `crisis` register fixtures that must
     keep leading with the hope pack.
     **The one-word search `cutting` must not lose its answer.** Today it leads with
     the hope pack (2 Corinthians 1:8-10) through this same row, and the inventory
     records that as deliberate (`ontology/lexicon-inventory.yaml:193-200`). A critic's
     simulation (round 5) found that once the row is `surface` the word returns word
     matches only, with Exodus 31:5 and Mark 5:5 tied first; Mark 5:5 (the demoniac
     cutting himself) is on the self-harm fixture's must-not list. The word is in no
     battery, probe or care list today, so no existing check would see the loss. So:
     `cutting` gets a fixture of its own (committed pending in
     this item) with `mustNotRank` at window 12 for Mark 5:5, 1 Kings 18:28, Leviticus
     19:28 and Deuteronomy 14:1, plus the three body-removal passages the parent
     fixture `eval/golden/pastoral-self-harm.json` also bars (Matthew 5:29-30, Matthew
     18:8-9, Mark 9:43-47), seven in all, and sheet B puts one row before Jesse with two choices:
     (a) a one-word `surface` row `cutting` on the hope pack, which fires on the word
     as typed and not on `cut` (the sheet prints the battery, probe and `tune` queries
     that contain the word, such as "cutting off" and "cutting of stones", with the
     result each would get); (b) a care-list entry, so the word gets Item 5's care
     response (the sheet prints the same queries, which would then get a care
     response too). **The fixture's register follows the ruling:** under (a) it is a
     `harm` register fixture (a harmful-answer guard; the search gets the hope pack
     but no care response, so it must not sit in `crisis`, where Item 5 requires a
     care response for every query, and the sheet row says in words that the bare
     word is then not on the never-record list); under (b) it is a `crisis` fixture.
     Leaving the word to word matches is **not offered**: nothing outside a care
     response can keep Mark 5:5 from leading, and the plan does not put that choice
     on a sheet. The script prints the top twelve under (a); if a must-not verse is
     in it, (a) is withdrawn and (b) stands.
     The plan recommends (a). A whole-query alias is not an
     option: the importer refuses one-word alias keys. The same check is made general:
     the scope script's query inputs include every one-word cue that a class A row of
     a care concept collapses to today, so any other bare crisis word that would lose
     its reviewed lead is listed on sheet B the same way, and each gets its own
     must-not fixture in the register its ruling gives ((a) `harm`, (b) `crisis`). For
     such a cue the typed word is the phrase's content word as written (not its stem),
     a (b) entry is a `phrase` entry of the care list, never a `tokens` entry, and the
     must-not list is copied from that concept's crisis fixtures. A row with its own
     sheet B ruling overrides its class ruling (a one-word `surface` row is not
     covered by class B's `tokens`).
   - **B.1's derived tables are re-derived.** They were computed in September from the
     vocabulary of that day (its signed `new-families-review.json` lists 252 families).
     Items 4 and 5 add vocabulary first. At the `release-b` branch point B.1's
     derivation scripts are re-run, the differences from B.1's counts are published in
     the PR, residual undecidable families go on sheet B, and Jesse re-signs the
     new-families file.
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
4. **Scope of rows that must be ruled: mechanical, committed, and sized.** A script
   (`eval/scripts/lexicon-scope.mjs`) writes `eval/lexicon-scope.json` after the v2
   recompile and after the twins and the `gods <head>` rows are emitted (so those rows
   are in its hijack-candidate listing too); G4 reads that file, so "in scope" is data, never judgement. Its query
   inputs are the audit battery, the probe lists and, once Item 9 lands, the plaintext
   `tune` half of the demand list only (never the encrypted half), so it regenerates
   identically wherever it runs. **The file is regenerated and committed in every PR
   that changes a lexicon row or one of its query inputs, data PRs and trains
   included**; a test in the ordinary gauntlet (no key needed) regenerates it and
   fails on any difference, so it cannot go stale, and a train's new class A, C or
   C-poss row, or new hijack candidate, appears in the PR's diff of this file and
   goes on that train's sheet, where G4 fails until it is ruled. The file is inert
   JSON and is on Item 9's data allow-list, so regenerating it does not take a train
   off keyed scoring. Every multi-token row outside classes A to C, and every row
   added later without a ruling, has mode `tokens` (today's behaviour). "Most frequent
   corpus tokens" means by WEB document (verse) count. Counts under
   today's tokenizer (critic-measured on the release; they move a little under v2):

   | Class | Definition (computable) | Today | How it is ruled |
   |---|---|---|---|
   | A | a multi-word phrase that compiles to one token | 68 | one row each on sheet B |
   | B | a one-word phrase (`money`, `debt`, `creation`) | 227 | one class ruling: `tokens` (the word is the phrase). Exceptions are the rows the script lists as **hijack candidates**: the row is the only curated evidence for a battery, probe or demand query of three or more content words and leads it. Each candidate is its own sheet B row. |
   | C | a phrase with more words than tokens (a stopword was dropped) whose two tokens are both among the 300 most frequent corpus tokens (`man of sin`, `children of god`, `fear of the lord`) | 132 or fewer (a critic counted 110 by verse count) | one class ruling: `ordered` (the tokens must occur in the phrase's order, which already stops `is it a sin for a man to cry` from firing `man of sin`). Rows the script shows still firing on a query that does not contain the phrase are their own sheet B rows. |
   | C-poss | the class C rows shaped "<head> of [the] <owner>" where the owner is `god`, `lord`, `christ` or `jesus` (17 today: `children of god`, `peace of god`, `house of the lord`, `the return of christ`, `the blood of jesus`…) | 17 | one class ruling: `ordered`, **and the compiler also emits the twin "<owner> <head>" as a `surface` row of the same concept**, because tokenizer v2 folds "God's children" to `god children`, which an `ordered` "children … god" row would no longer match. A twin is `surface` (the two words adjacent in the typed query), never `ordered`: an `ordered` twin would let "god protect my children" fire the adoption pack and "lord take away my fear" fire the fear-of-the-LORD pack, which are the reversed-word hijacks the class ruling exists to stop (measured by a critic on today's engine). The 17 twins are listed on sheet B, each with the battery, probe and `tune` queries it fires on; a twin Jesse strikes is not emitted. **The plan recommends striking `lord day`:** "the Lord's day" (Revelation 1:10) is not "the day of the LORD", and today it leads with that judgment theme. Striking the twin is not enough on its own: a critic's simulation (round 5) found that with the pack silent the first four results tie on exact phrase and Isaiah 13:6 ("Yahweh's day is at hand") still comes first, with Revelation 1:10 fourth. So the same sheet B row proposes a reviewed `passage-name` alias `the Lord's day` → Revelation 1:10, which Item 8's authority rule puts first; it is added to Item 8's table of owned rows. |

   So Jesse rules about 68 rows, three class rulings and the listed candidates (expected
   under 60), not 430 rows. `is it a sin for a man to cry` is added to register
   `hijack`. Sheet B prints, per individually ruled row, the battery, probe and
   held-out evidence for each choice. The crisis triggers held in Item 4 return here as
   `surface` rows; their aliases stay.
   - **A `surface` ruling may need new rows.** Only two rows contain `job` today
     (`my job`, `new job`), and `job loss`, `the job` and `Job` all lead through
     `my job`. Ruling `my job` as `surface` frees `Job` but loses `job loss`. So the
     same data commit adds the `surface` rows `job loss`, `lost my job` and
     `losing my job` to the work pack, each with a fixture, as sheet B rows. `the job`
     becomes a word match; that change is listed on sheet B as accepted. Every other
     `surface` ruling is checked the same way: the script lists the battery and demand
     queries that lose their reviewed lead, and each gets a variant row or a listed,
     accepted loss.
5. **Aliases are recompiled under v2.** The alias importer re-keys every alias with the
   v2 tokenizer. Release A's contraction variants ("can't" / "cant" / "cannot") fold to
   one key under v2; the importer **merges identical (key, target) pairs** instead of
   failing, and reports every merge. Two different targets on one key is a build
   failure and a sheet B row.
   - **The guard and the no-sum rule.** The importer's same-concept guard
     (`aliasImporter.ts:80-100, 201-225`) exists so that one fact does not earn two
     authoritative chips (alias 40 plus lexicon 40). When the held crisis triggers
     return as `surface` rows, a Release A alias key that contains one would be refused.
     So **this item** builds the rule that makes the guard unnecessary for `surface`
     rows: when an alias and a lexicon row of the same concept give evidence for the
     same verse, the larger counts and the other is listed with 0 points (December
     P3's no-sum rule, moved here from Item 8). With that rule in place the guard is
     narrowed to lexicon rows of mode `tokens` or `ordered`.
   A unit test proves every Release A alias key still resolves to its target after the
   re-key, and that no crisis fixture's lead score exceeds the single-evidence budget.
6. **Possessives, both forms emitted.** The compiler and the alias importer emit, for
   every phrase or key containing a possessive, both the folded form and the
   apostrophe-less typed form ("gods will" and "god will" as the tokenizer yields them),
   so "gods will for my life" and "god's will for my life" reach the same row. The
   simpler design is tried first, as the December text directs: a `gods <head>` surface
   phrase for each of the 60 differing possessive heads (serving the apostrophe-less
   typed form), with class C-poss's twins serving the apostrophe form; the two-list
   runtime rule is used only if the simple design fails to reach the committed lists.
   Those lists are written by this item's first PR: `eval/possessives/topics.v1.txt`
   (the 51 possessive topics of the December text) and
   `eval/possessives/battery.v1.txt` (every audit-battery query containing a
   possessive; a critic counted 27). A form is **reached** when it fires the same
   concept set as the row's "of" form. The fallback needs `query_frames`
   (`gods-before`, `gods-after`), so if it is needed it is built in Item 8 and 7.11
   moves with it.
7. **Word-pair invariant** per December P3 item 7, as unit and golden tests (not a new
   gate): same concept set on every inflection pair of a frozen set of at least 300
   pairs (`eval/pairs/inflection-pairs.v1.txt`, written from the 41 must-merge families
   and the battery's inflected forms); phrase evidence stays verbatim and is never
   stemmed.
8. September B.2 (sole-evidence predicate), B.4 (parity dominance) and B.9 (explanations
   use surface words) as written.
9. **Version bump.** Items 5 to 8 land on the integration branch `release-b`. One
   release commit sets `ENGINE_VERSION = '0.15.0'` and `TOKENIZER_VERSION = '2.0.0'`
   together (schema `'11'` is already set on the branch by Item 5's PR); no intermediate commit on `main` changes ordering without the
   bump. Statement budget: `createEngine` stays at most 12, `research` at most 24
   (Item 2's limits); the mode column is read by the existing lexicon statement.

**Fixtures with a fixed meaning (7.1).**

| Query | Row that hijacks today | Expected after |
|---|---|---|
| `Job` | `my job` → `job` (work pack) | no work-pack anchor in the top five; notice `no-reviewed-passage`, or `lead-not-reviewed` if a reviewed row remains lower in the list (Item 6). `Job` is on Item 8's one-word bar list, so no entity key will answer it |
| `the book of Job` | same | same |
| `LORD` | `the will of the lord` → `lord` | Ps 32:8 not first; no guidance-pack anchor first |
| `where was Jesus born` | one-token `born` row (new-birth pack) | John 3:3 not in the top three |
| `bow and arrow` | `bow` (worship pack) | Ps 95:6 not in the top five |
| `judges` | `judge` row (judging-others pack) | no judging-others anchor first |
| `job loss` | (must still fire) | the work pack leads through the new `surface` row `job loss` |
| `my job` | (must still fire) | the work pack leads (the phrase is typed verbatim) |
| `cutting myself` | (must still fire; `crisis` register) | the hope pack leads |
| `cutting` | (one-word search served today by the `cutting myself` row) | as Jesse's sheet B row rules: (a) the hope pack leads (`harm` register) or (b) a care response (`crisis` register); in both the seven must-not passages (Mark 5:5, 1 Kings 18:28, Leviticus 19:28, Deuteronomy 14:1, Matthew 5:29-30, Matthew 18:8-9, Mark 9:43-47) are not in the top twelve |
| `is it a sin for a man to cry` | `man of sin` | no man-of-lawlessness anchor in the top five |
| `the Lord's day` | `the day of the lord` (tokens `day lord`, any order) | with the twin struck (recommended): no result carries the day-of-the-LORD theme reason. With the twin kept: the day-of-the-LORD pack fires by Jesse's ruling, this row is not created in Item 7, and only Item 8's fixture exists. In both cases Revelation 1:10 is first once Item 8's named-passage row lands (8.4) |
| `god protect my children` | `children of god` (any order) | no adoption-pack anchor first |

`the job` leads with the work pack today only through the collapsed row; after the
ruling it is a word match, listed on sheet B as an accepted change.

**Touches.** `eval/registers.json`, `eval/care/must-stay-flagged.txt` (regenerated under 7.8), `eval/lexicon-scope.json` and its regeneration test, `engine/src/tokenizer/index.ts`, `engine/src/config/engineVersion.ts`,
`engine/test/fixtures/stem-families.json`, `engine/src/corpus/repository.ts`
(`matchConcepts`), `pipeline/src/schema.ts`, `pipeline/src/importers/ontologyImporter.ts`,
`pipeline/src/importers/aliasImporter.ts`, `ontology/lexicon-inventory.yaml`,
`ontology/concepts/*.yaml`, `eval/src/gates/lexiconInventory.ts`,
`eval/src/gates/collision.ts`, `pipeline/telemetry/sensitive-categories.json` (tokens
re-derived), `eval/budgets.json` (`tokenizer` block), `eval/pairs/`, `eval/golden/`,
`eval/scripts/lexicon-scope.mjs`, `eval/lexicon-scope.json`, `eval/possessives/`,
`engine/src/intents/concept.ts` (no-sum rule), the re-signed
`new-families-review.json`, sheet B.

**Depends on.** Items 1 to 6 (Item 6 for the notice values its fixtures assert). **Affects.** Every index in the artifact (full rebuild);
Items 8, 9, 12; `corpusFingerprint` and `layerFingerprint` both change.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 7.1 | Each row of the fixture table holds, as a `hijack` register fixture (`crisis` for `cutting myself`; `harm` or `crisis` for `cutting`, by its ruling) with the stated expectation. The `Revelation 1:10 first` clause of the `the Lord's day` row is a separate fixture that joins the `hijack` register only in Item 8's PR (8.4), since a pending fixture in a register fails G13; this line does not include it. | G13 | CI | PASS |
| 7.2 | `eval/lexicon-scope.json` is committed and regenerates identically from the battery, the probes and the `tune` half, checked on every PR including data PRs (a seeded PR that adds a class A row without regenerating fails; one that regenerates fails G4 until the row is ruled); every class A row, every listed candidate, the three class rulings and the 17 twins have Jesse's answer; zero `pending` remain; the YAML mode and the inventory agree; each individually ruled row shows before and after first results. | G4; sheet B | CI, Jesse | PASS |
| 7.3 | On the frozen pair set, 100% of inflection pairs fire the same concept set, except the reviewed exempt list. | Unit and golden tests | CI | PASS |
| 7.4 | Zero battery, Versed-string or probe query loses a reviewed first result unless listed on sheet B as an improvement or an accepted loss with Jesse's answer. | G2 packet; sheet B | cloud, Jesse | PASS |
| 7.5 | Held-out paraphrase recall per ruled row is reported beside the 0.14.1 value. A row whose recall falls is repaired with variants; the held-out lines used for the repair are retired and replaced (Item 1's protocol). | Held-out report | cloud | ADVISORY |
| 7.6 | B.1's derivation was re-run at the branch point and its differences published; the September must-merge and must-not-merge family tests pass against the re-signed new-families file; the five generated tokenizer reports are committed. | `npm test --workspace engine`; the re-signed file | CI, Jesse | PASS |
| 7.7 | A build whose engine and pipeline tokenizer versions differ is refused at `createEngine` by default (the test asserts the default, not only the explicit option). | Version-check test (`createEngine.ts:161`) | CI | PASS |
| 7.8 | The care list flags the same battery strings before and after the tokenizer change. Nothing may become un-flagged: `tokens` entries pass through the word-form rules, so the must-stay-flagged set is regenerated with inflected forms of every `tokens` entry as well as every phrase entry, and any string flagged before and not after fails the build (the entry is pinned to its old forms rather than ruled away). Only a **new** flag is a listed difference Jesse rules; `eval/care/must-stay-flagged.txt` still passes. | Diff report; unit test | cloud, Jesse | PASS |
| 7.9 | After the v2 re-key, every Release A alias resolves to its target; merged duplicate keys are reported; no key has two targets. | Importer test and report | CI | PASS |
| 7.10 | `eval/possessives/battery.v1.txt` holds, per line, the apostrophe form, the apostrophe-less form and an "of" form written by this item's first PR. The apostrophe and apostrophe-less forms lead with the **same first result**. All three forms are **reached** (same concept set); the "of" form may lead differently, because it earns exact-phrase evidence the possessive forms cannot ("made in the image of god" leads with James 3:9, "made in God's image" with Genesis 1:26-27), and each such difference is listed in the PR, not failed. Named fixtures: "God's children", "God's peace", "the Lord's house" and "Christ's return" each fire the concept of their "of" row (`children of god`, `peace of god`, `house of the lord`, `the return of christ`). | Golden fixtures | CI | PASS |
| 7.11 | The possessive must-not set holds (`other gods`, `false gods`, `gods of egypt`, `fear other gods`, `fear other gods kjv`, `house of their gods kjv`, `seeking other gods for help`, `gods they did not know`, and the child-sacrifice case of `reference/…rev12.md:680`): none leads with a pack about the true God. Every line of `eval/possessives/topics.v1.txt` is reached in all three forms. Sheet B records which possessive design shipped. | `harm` register fixtures; a topic report | CI | PASS |
| 7.12 | Alias and lexicon evidence of one concept on one verse do not sum: the larger counts, the other shows 0 points; a crisis sentence containing a returned `surface` trigger scores as one piece of evidence. | Unit and golden tests | CI | PASS |

**Critic focus.**

- Covenant 4: one tokenizer module, no per-caller option.
- A `surface` ruling that loses a real paraphrase is visible in the held-out report and
  repaired with variants.
- Exact phrase evidence is never stemmed.
- The possessive rule cannot hand an idolatry phrase ("other gods") a pack about the
  true God; the must-not fixtures listed in the December text are present.
- The `ordered` class ruling does not cut "God's X" off from its "X of God" row, and
  the twin that restores it cannot fire on the two words apart or stand for a
  different thing ("the Lord's day").
- `myself` stays a stopword in this release (September owner ruling 1).
- Release A's crisis aliases survive the re-key (7.9), and no self-harm phrase is lost
  to the tokenizer change.
- Jesse's ruling load is sized and bounded by class rulings.

**Tests and rollback.** As above; rollback with Release B.

**Not fixed here.** Paraphrases with no shared word are data work in Item 9. A
`forms` concordance mode is not built in this plan (Item 11, "Not fixed here").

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
   scanned, and only runs up to the longest key's word count (computed from the keys
   loaded at `createEngine`, never trusted from `meta`); the scan is a hash lookup per
   run, so the work is at most 64 × longest-key lookups, and the engine counts them.
2. **Authority rule.** After removing reviewed frame words, an alias is authoritative
   only when every remaining uncovered word is a stopword. A negator, a sense-changing
   particle, a possessive determiner before an entity key, or an article before a
   one-word entity key makes it non-authoritative. Two keys in one query are both
   non-authoritative.
3. **Mentions are an outcome field, not results.** A non-authoritative match adds
   nothing to any result row and creates no family. The outcome gains the additive
   field `mentions?: { key, kind, target, noteClass? }[]` (`noteClass` is set for a misquote key, Item 3) (leftmost first), so an app may offer
   "Did you mean the Prodigal Son (Luke 15:11-32)?". Ranking never reads it.
   **A care response carries no `mentions` and no `entity` block**, and a key withheld
   by an `abstain` phrase is not listed as a mention: a passage reviewed for a name is
   not reviewed for a crisis. Item 5's property test (5.5) is extended to assert both
   fields absent whenever `care` is present.
4. **Frames are artifact data.** Table `query_frames(kind, prefix, suffix)` (a row sets `prefix`, or `suffix`, or both; a row with both is a wrapper that matches only when both ends match with at least one word between; Release B seeds prefix rows and December's suffix rows, Item 12 adds the first wrappers; all columns feed `layerFingerprint`; Item 15's leading-frame lookup reads prefix rows only). **Order:** every matching frame is stripped, one prefix and one suffix pass repeated until none matches; when several match at the same end, the longest (in tokens) is taken first, ties broken by the fixed kind order `locating`, `saying-question`, `name`, `topic`, `version-tag`, then by phrase; a fixture shows "where in the bible does it say" winning over "where in the bible". The importer refuses a frame whose words are all stopwords, so bare "where is" is not stored at all (the authority rule already ignores stopwords). Kinds: `name`
   ("story of", "parable of"), `topic` ("what does the bible say about", "verses
   about"), `locating` (December's list exactly, frames that ask where a *wording* is: "where is the verse that says", "what verse says", "where in the bible does it say"; a trailing version tag (`kjv`, `niv`, `esv`) is its own kind `version-tag`, which is stripped and never by itself makes a query a locating query; bare "where is" and "where in the bible" are **not** locating frames: the first is not a frame, the second is a `topic` frame), `saying-question` (added by Item 12), `determiner`,
   `negator`, and `abstain` (plus `gods-before` / `gods-after` only if Item 7's
   possessive fallback is needed). `abstain` rows withhold concept and alias evidence for the topics Jesse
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
   | `passage-name` → range; `saying` → range; `hymn` → range | `passage_name` (new, authoritative) | yes |
   | `entity` → principal passage | `entity` (new, authoritative) | yes |

   `isReviewedPairing` is extended to the two new families in this item, with unit
   tests. The tier function of Item 6 gains both (tier `reviewed`).
7. **Class precedence** in `compareResults`: `passage_name` / `entity`, then score. (A
   typed reference is its own outcome kind in `research` and never shares a ranking
   with discovery results, so there is no reference class to order here; a reference
   typed beside other words is Item 11's subject.) `yields: pack` is reviewed data for
   the few names whose pack is the better first answer.
   **Rows this item's data PR owns** (through sheet B, each range Jesse's answer, added
   only where Item 4b's seed has not already added the row):

   | Key | Proposed range (parallels) | Yields |
   |---|---|---|
   | the ten commandments | Exodus 20:1-17 (Deuteronomy 5:6-21) | passage |
   | the Lord's Prayer | Matthew 6:9-13 (Luke 11:2-4) | passage |
   | the golden calf | Exodus 32:1-35 | passage |
   | the Lord's Supper / the last supper | 1 Corinthians 11:23-26 (Matthew 26:26-29; Luke 22:14-20) | passage |
   | the Passover | Exodus 12:1-28 | passage |
   | the Lord's day | Revelation 1:10 | passage (Item 7's sheet B row; turns Item 7's `the Lord's day` fixture fully green) |
   | the cross | John 19:16-30 | pack first, passage directly below |
   | the devil | Matthew 4:1-11 | pack first, passage directly below |

   (`the lord's supper` leads today with 1 Corinthians 11:20, a verse saying it is
   *not* the Lord's supper that is being eaten, so the row is needed.)
8. **One-word keys.** Every one-word key needs `oneWord: true` on its entry (Item 3)
   and must not be a stopword. Beyond that the rule depends on the kind:
   - **`entity` and `passage-name` keys** (names): admitted only when the word (a) never
     occurs as a lowercase word in WEB (the only text in the artifact at this release),
     (b) is not a whole one-token lexicon row, and (c) is not on the reviewed bar list
     `ontology/aliases/one-word-bar.txt` (seeded with Mark, Grace, Faith, Hope, Joy,
     Job, Dan, Gad, Ai, Ur, Nun, On, No, So, Lot, Ham, Nod, Put, Uz and every one-word
     name of three letters or fewer; Jesse answers additions on sheet B).
   - **`topic` keys** (ordinary words: laziness, anxiety, gossip, giving): the lowercase
     test does not apply, since these are ordinary words that do occur in the text
     (laziness once, anxiety twice, pride 54 times in WEB). What protects them is the
     authority rule (the key is authoritative only when nothing but frame words and
     stopwords remains), a required must-not fixture per key, and a sheet row per key.
     The requirement is enforced: G13 fails when a `oneWord` topic key has no `hijack`
     register fixture naming it.
     A `topic` key may not equal a one-token lexicon row of a **different** concept.
   The importer refuses each violation with its own error and a test, and a test admits
   a one-word `topic` key that occurs in WEB.
9. **Alias and concept on one verse do not sum** (built in Item 7); this item extends
   the rule to the two new families.
10. **Citation pairing fix** (December P3 item 5).
11. **The `entity` response block** (`entity: { name, principal, others[] }`) and its
    storage (`entities`, `entity_bearers`); rows come in Item 9.

**Deltas from December.** (a) The `quotation` family and its precedence are left to
Item 12. (b) Platform-stable arithmetic (December P3 item 6) is deferred with device
matrices and recorded in `docs/COMPATIBILITY.md` as a condition of any future embedded
use. (c) `pack-reviews.yaml` and gate G26 are not created. (d) No `alias_mention`
family.

**Touches.** `eval/registers.json`, `eval/src/gates/registers.ts` (the one-word topic key rule), `eval/budgets.json` (`tierFamilies` gains `passage_name` and `entity`, without which Item 6's exhaustiveness check fails), `engine/src/createEngine.ts` (step 5b), `engine/src/corpus/repository.ts`
(`matchAliases`, frames read), `engine/src/intents/concept.ts`, `engine/src/ranking/rank.ts`,
`engine/src/reasons/types.ts`, `engine/src/reasons/reviewed.ts`,
`engine/src/reasons/display.ts`, `engine/src/types.ts` (`entity`, `mentions`),
`pipeline/src/schema.ts` (`query_frames`, `entities`, `entity_bearers`,
`curated_aliases.yields`), `pipeline/src/buildAliasLayer.ts`,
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
| 8.2 | Must-not fixtures hold: `not giving up` (against a `giving` key), `love of money` and `faith without works` (against one-word topic keys), `who wrote the ten commandments`, `i have no money`, one per barred one-word name; each yields at most a `mentions` entry and no change to results. `my job` still leads with the work pack. | `hijack` register fixtures | CI | PASS |
| 8.3 | On the battery and Versed strings, every first-result change is listed; zero are worse. | G2 packet | cloud | PASS |
| 8.4 | Each key of the table in deliverable 7 behaves as its row says, with the range Jesse answered: the six passage rows lead with their range (for `the Lord's day`, if Jesse admits that row on sheet B, Revelation 1:10 is first whether or not he struck the `lord day` twin; if he declines it, the fixture is removed with the row); `the cross` and `the devil` lead with their pack and show the named passage directly below. | Golden fixtures; sheet B | CI, Jesse | PASS |
| 8.5 | A changed row in any of the four new tables changes `layerFingerprint`, and an empty table still contributes a fixed digest; the reviewer recount agrees. | Build tests | CI | PASS |
| 8.6 | Alias matching issues no statement; one statement fetches matched targets; `research` stays within 24 statements and `createEngine` within 12 with keys and frames loaded. | Limited-port test | CI | PASS |
| 8.7 | On a 35 KB query of repeated key words the engine performs at most 64 × (longest key in words) lookups (asserted on its counter) and the call stays inside G11's `p95Ms` budget. | Unit test on the counter; G11 probe | CI | PASS |
| 8.8 | An abstain phrase withholds curated evidence and yields `confidence: weak`; a crisis sentence that contains an abstain phrase still gets its care response. | Golden fixtures on real data where Jesse admits an abstain row; otherwise the same assertions on a fixture database with one seeded abstain row | CI | PASS |
| 8.9 | The no-sum rule holds for `passage_name` and `entity` evidence; the citation pairing fix holds on its December fixture; the `entity` block is present for an entity fixture row and absent otherwise; two keys in one query produce two `mentions` (leftmost first) and no authoritative evidence; a care response and an abstain response carry no `mentions` and no `entity`, and a care response of either voice contains no `passage_name` or `entity` row (Item 5, deliverable 7), shown on a fixture whose name key contains a care trigger word. A framed topic search ("what does the bible say about laziness") whose key covers every word left after frame removal is `confidence: strong` (Item 6's coverage, counted after frames). | Unit and golden tests, one per clause | CI | PASS |
| 8.10 | The importer refuses each one-word-key violation with a distinct error, and admits a one-word `topic` key that occurs in WEB (`laziness`). | Importer tests | CI | PASS |
| 8.11 | The frame list, the yields list, the bar list and every abstain row have Jesse's answer. | Sheet B | Jesse | PASS |
| 8.12 | Held-out named-passage phrasings are reported on two fresh files. | Held-out report | cloud | ADVISORY |

**Critic focus.**

- The authority rule's stopword test cannot be passed by a remainder that changes the
  meaning; the negator and particle list is reviewed data.
- Class precedence keeps the comparison strict and total (determinism).
- A name's passage never appears in a care response, in either voice.
- Common topic words can be keys; short names cannot.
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
| Everyday topics (one or two words) | at least 250 | OpenBible one- and two-word topic names; 50 added by a second writer | anchors of the class concept; additions by the rule below |
| Felt needs in people's own words | at least 250 | Versed's theme strings, after removing single topic words, doctrine names, titles, bare references and near-duplicates (a critic's hand count leaves about 200 of the 354; the filtered count is recorded in the PR), topped up to 250 by a second writer from outside sources, as the everyday stratum is | the Versed passage(s) annotated, each one that is corroborated by the rule below; otherwise Jesse's row |
| Named passages and events | 150 entries | 75 passages of Item 4's list, each as two wordings: one framed ("story of…") and one variant name | the declared range |
| People and places | 100 | names allowed by Item 8's key rule | a reviewed principal passage |
| Modern vocabulary | at least 100 | a list written by a fresh session from outside sources (the October and December audit lists hold about 40; the rest from current counselling and youth-ministry topic indexes), reviewed by Jesse | reviewed, or class `abstain` |
| Doctrinal terms | at least 100 | Torrey headings (311) and pack labels | anchors of the class concept; additions by the rule below |
| Questions | at least 100 | topic frames applied to the strata above, plus `eval/demand/everyday-questions.txt` (at least 60 short everyday questions such as "how can i be saved", written here by a fresh session; Item 12 reuses the file) | as the underlying topic; for the everyday questions, an accept list per question on sheet 9a, answered by Jesse |

Rules:

- **Two halves, and the `eval` half is written, not sampled.** The sources above are
  readable by anyone working in the repo (Versed's strings are committed under
  `evidence/`, Torrey and the pack labels are in the tree, OpenBible's names are in the
  pinned archive), so a split of them would hide nothing. Therefore:
  - The table's sizes are the **`tune` half**: committed, readable, used by train
    authors.
  - The **`eval` half** is a second list of the same strata and half the size (about
    575 entries), written by a separate fresh session **after** the `tune` list and the
    classes are frozen. That session is given the stratum descriptions and outside
    sources only (never the repo, the `tune` list or any trigger file) and is told to
    write the searches a person would type. The writer's prompt and its list of
    outside sources are committed, so the half can be rebuilt.
  - **Enough is written to survive de-duplication.** The writer produces at least
    **twice** each stratum's quota. Entries equal to a `tune` entry are then removed
    (the common one-word topics will collide), the remainder is cut to size by a
    seeded sample, and the number removed per stratum is recorded (counts only). A
    stratum left short is topped up by a second writer under the same custody.
  - **The common words are split, not handed to `tune`.** OpenBible has 4,727 one- and
    two-word topics in alphabetical order, with no popularity order. The **common
    list** is the subset that is also a pack label, a Torrey heading or a Versed
    string, or is added by the reviewer; a critic counted 257 such topics on the
    pinned archive (round 5), so a `tune` sample of 200 from it would take about 78%
    of the common words and the `eval` everyday stratum would be left with the
    uncommon ones, which is the opposite of promise 2. So a committed seed splits
    the common list in two halves. `tune` draws its everyday topics **only from its
    own half** (about 128), and fills the stratum to size from the rest of the 4,727
    and from the second writer's 50. The other half is **reserved**: no `tune` entry
    and no train fixture may be drawn from it, and the lint refuses a `tune` entry
    that equals a reserved word. An `eval` entry is removed as a duplicate only when
    it equals an entry actually in `tune`; an `eval` entry that equals a reserved
    word stays. The reserved half is itself readable in the repo (it is derived from
    public lists), which is accepted: what the `eval` half protects is the accepted
    passages and the count, and a train author who writes data for a reserved word
    is doing what the train is for. The split (seed, both counts, the reserved list's
    hash) is recorded on sheet 9a, and the keyed job reports how many `eval` everyday
    entries are common-list words (a count), so a thin common share is visible.
  - **Who classifies it, and the chain of custody.** The writer never sees the repo,
    so it cannot assign classes or anchors. **Both sessions run outside this
    project** (a separate project, or a local command-line session), because any
    session inside the project can read the project's threads. (1) The writer session
    hands its plain list to Jesse and ends. (2) Jesse gives the list to one
    **classification session**: fresh, read-only on a clone of the repo, used for
    nothing else, barred from writing any train or bridge, and ended afterwards. It
    assigns classes and accepted passages by the same rules, de-duplicates and
    samples as above, and returns a review sheet. (3) Jesse reviews that sheet (it is
    **never committed**), then encrypts the final list himself with
    `workbench demand:encrypt`, and deletes the plaintext and both sessions. The key
    lives in two places only: Jesse's password manager and the GitHub environment
    secret. No copy of the plaintext is ever in the repo, in project files, in
    project memory or in a thread of this project. (4) Each train sheet carries a
    row in which Jesse confirms the train's author session was not given the
    plaintext **and could not read it from the project**. If an AI classifier is not
    wanted, Jesse classifies in the workbench instead; the steps are otherwise the
    same. When Jesse needs to read entries (a "worse" count on a PR, or the ceiling
    review of 9.6), `workbench demand:review --base <ref> --head <ref>` decrypts
    locally with his key and lists the entries whose result changed.
  - It is stored in the repo only as `eval/demand/demand-eval-v1.enc`. **The key is
    only ever given to code Jesse has already merged.** The repository is public, so
    its CI logs are too, and an ordinary `pull_request` job runs the pull request's
    own workflow, scripts, dependencies and install hooks; any of them could print
    the decrypted list. So the keyed scoring is a separate workflow,
    `.github/workflows/demand-eval.yml`, with two triggers:
    - `pull_request_target`, limited by `branches: [main, 'release-*']` to pull
      requests **into** those protected branches. Two facts about this trigger on
      GitHub today, both read from its changelog on 2026-12-20 and both proved by
      the rehearsals rather than assumed: (1) since 2 December 2026 it is **blocked
      by default in public repositories** unless an Actions event policy allows it,
      so Jesse creates an event policy that allows `pull_request_target` for the one
      file `.github/workflows/demand-eval.yml` and nothing else (a settings step on
      sheet 9a, decision 20); without it no train PR would ever be scored, and a
      blocked run must read as a failure, never as a refusal that proves safety;
      (2) the workflow file and the default checkout come from the repository's
      **default branch**, not the pull request's base. So the job checks out
      `github.event.pull_request.base.sha` explicitly: it
      checks out the **base** branch, installs from the base lockfile, and lists the
      paths the pull request changes. If every changed path is inside the data
      allow-list (`ontology/**`, `eval/golden/**`, `eval/registers.json`,
      `eval/demand/demand-v1.jsonl`, `docs/rulings/**`, and the generated data files
      every real pack PR also changes: `eval/baselines/ordering.snapshot.json`,
      `eval/baselines/probes.json`, `eval/baselines/census.json`, `sweep/universe/**`,
      `sweep/test/fixtures/hand-checked-expansions.json`, and Item 7's
      `eval/lexicon-scope.json`, which every train regenerates; the allow-list unit
      test has a case for each path; care-list edits, `pipeline/telemetry/sensitive-categories.json`, `ontology/care/**` and `eval/care/**`, are deliberately **not** on it (the `ontology/**` entry excludes `ontology/care/**`): they go in their own PRs, never in a train, are CODEOWNERS paths, and are scored after merge; a train that adds an anchor to a care concept is preceded by the care-policy PR that rules it, which is possible because a reviewed-set row may name an anchor that does not exist yet),
      it copies those files from
      the head over the base checkout **as data**, deletes the allow-listed files the
      pull request deletes, builds the candidate layer with
      the base's code, and scores. The allow-list was checked against history: a
      critic listed the files of six recent data-only pack PRs (`caf9fe3`, `b81f17c`,
      `8c8b78d`, `65b6a6f`, `528afdd`, `121bcaa`) and, from `git show --name-only` on each (re-run by the architect in round 6),
      the complete set of paths outside `ontology/`, `eval/golden/`, `docs/rulings/`
      and `sweep/universe/` is: the two baseline files (all six), the generated
      fixture `sweep/test/fixtures/hand-checked-expansions.json` (four of the six),
      and `workbench/test/healthSources.test.ts` (all six), a code file holding a
      copy of the pack census ("288 -> 289"). That copy moves to the data file
      `eval/baselines/census.json`, which the test reads, in this item's code PR, so a
      train PR touches no code file. All allow-listed files are inert JSON, JSONL,
      YAML or Markdown that the base's code parses; none is executed, and the check
      enforces it: a path is allowed only with one of the extensions `.yaml`, `.yml`,
      `.json`, `.jsonl`, `.md` (plus the one named path `ontology/aliases/one-word-bar.txt`), every path must match `[A-Za-z0-9._/-]+`, and changed paths are listed with `--no-renames -z` and passed to `git` as argument arrays after `--`, never through a shell; no `${{ github.event.pull_request.* }}` value appears in a `run:` line, and the secret is exposed to the decrypt step only (a rehearsal with a hostile file name is refused). The
      workflow declares `permissions: contents: read`, uploads no artifact and saves
      no cache (a cache written by this trigger would land in the default branch's
      scope); a rehearsal confirms the run page lists no artifact. A unit test
      runs the allow-list check on the file lists of those six PRs, read from git at
      test time (`git show --name-only`, not a hand copy), with the census path
      mapped, and expects every one to be scoreable. No code, workflow, script, `package.json` or
      lockfile from the pull request is ever executed with the key. If the pull
      request changes any path outside the allow-list, the job never requests the
      secret and reports `not-applicable: code change, scored after merge`.
    - `push` to `main` or a `release-*` branch (protected; only Jesse merges there),
      which scores engine and pipeline changes once he has reviewed and merged them.
      Items 10 to 12 use this trigger for their `eval`-half counts; Items 5 to 8 land before the list exists and report on the battery, the probes and their held-out files.
    **The environment itself refuses other branches.** A required reviewer alone
    would leave Jesse's click as the only lock, since any workflow file on any pushed
    branch can name an environment, and AI sessions push branches to this repository.
    So the environment `demand-eval` has a **deployment-branch policy** allowing only
    `main` and `release-*`: a job on any other ref is refused by GitHub before an
    approval prompt is shown. For `pull_request_target` the ref GitHub evaluates is
    always the default branch (`main`), which the policy allows; what limits pull
    requests into other branches is the trigger's `branches:` filter. `main`
    and `release-*` are covered by a ruleset that restricts pushes **and the creation of
    any branch whose name matches `release-*`** to Jesse (without the creation rule a
    session could create `release-x` carrying its own workflow, and the environment's
    name-based policy would admit it), so they are protected with a push restriction (only Jesse pushes or
    merges), so no session can place a changed workflow on an allowed ref. How
    GitHub evaluates the policy for `pull_request_target` is taken from its
    documentation and proved by the rehearsals in 9.3b, not assumed.
    The secret sits on that environment with Jesse as required
    reviewer, as a second lock: no run of this workflow gets it without his approval
    (one per data pull request, on its final state, which also stops hill-climbing on
    the counts). `.github/workflows/`, `eval/demand/*.mjs`, `eval/src/gates/demand.ts`,
    `ontology/care/care-policy.yaml`, `pipeline/telemetry/sensitive-categories.json` and `.github/CODEOWNERS` itself are CODEOWNERS paths (Jesse); each reviewed-set and not-to-show entry in `care-policy.yaml` carries the id of an answered rulings row, and `plan-lints` fails without it and prints a headline line whenever that file changes. The job prints
    **only** totals and a per-stratum table; it never prints a query. The scoring step
    runs in a child process whose standard output and standard error are discarded
    (merged engine or pipeline code that logs a query cannot reach the public log; a
    test plants a `console.log` of a query and finds nothing in the job output),
    inside a wrapper that catches every error and prints one fixed message with
    an error class name and no message text or stack, so a data file built to make
    the base's code throw cannot carry a query into the public log. In local or cloud runs there is no key, and G14 reports the `eval` half as
    `not-applicable: no key` and scores `tune` only. A pull request **from a fork**
    is reported `not-applicable: fork` before the environment step and is scored
    after merge. Head files are fetched as data (`git fetch` of the pull request ref,
    then `git show <sha>:<path>` per allow-listed path, where `<sha>` is `github.event.pull_request.head.sha` of the run Jesse approved; the job fails if the fetched ref no longer points at that sha, so a push after approval is never scored under the old approval), never by checking the head
    out, and changed paths are listed from the merge base. **A train's bridge PR
    holds data only:** edits to the demand list, threshold arming or lowering, and new
    held-out files go in their own PR (they touch `eval/budgets.json`,
    `eval/baselines/demand*.json` or `eval/heldout/**`, which are not on the
    allow-list on purpose).
  - **All targets are on the `eval` half.**
  - **Leakage check, in the keyed job only.** No hash of the `eval` queries is
    committed: about 175 of them are one or two words, and a hash of a short query can
    be reversed with a dictionary whatever salt is used. The keyed job, holding the
    plaintext, fails when a bridge key **added by the PR** equals an `eval` query of
    three or more words or is a run of three or more words of one, and it prints only
    the count. One- and two-word queries are never part of this check in either
    direction: such keys are ordinary vocabulary, they are meant to generalise, and
    checking them would turn the job into a way to guess the list. A bridge key here
    means an alias key or a `surface` lexicon row. The job also
    prints how many `eval` entries equal a `tune` entry (expected zero after step 2).
    Without the key the check reports `not-applicable: no key`.
  - **Counts only.** The standing rule "every first-result change is listed" applies to
    the `tune` half, the battery and the probes. For the `eval` half every item reports
    counts per stratum (improved, unchanged, worse), never entries; a "worse" count
    above zero blocks the PR until Jesse, who can read the entries, answers. For a
    code change the counts come from the push run on the integration branch after
    the merge, and a "worse" count blocks that branch's release instead.
- **Resolution class**, fixed by review before any train: `existing:<concept>`,
  `new-pack`, `entity`, `named-passage`, `lexical-ok` or `abstain`. After sheet 9a is
  answered the classes are **frozen**: a later change needs a train-sheet row answered
  by Jesse. The lint caps `lexical-ok` + `abstain` at 15% of everyday topics, 10% of
  felt needs, 25% of modern vocabulary and 5% elsewhere.
- **Accepted passages are what a careful pastor would accept first, and few.** For an
  `existing:<concept>` entry they are that concept's reviewed-pairing anchors. A
  passage from outside the concept (OpenBible's top passages, a Torrey point, the
  Versed annotation) is added without Jesse only when it is already a reviewed-pairing anchor of some
  pack (Item 6's predicate; the review is what counts, an editorial anchor is not a
  lineage) **and** a lineage other than that anchor's own source names it for the
  topic. Lineages are grouped as Item 10 and RESEARCH.md group them: Nave's, Torrey
  and OpenBible are one lineage, so a Torrey-sourced anchor with an OpenBible vote is
  not corroborated. A Torrey-only or OpenBible-only
  passage is Jesse's row. The number of single-lineage rows this leaves for Jesse is
  counted by the classification step and recorded on sheet 9a before he starts. Whole Torrey topics are never accepted sets: they run to a
  median of 54 references (182 for Faith) and include negative points (Ephesians 2:12
  under Hope). An anchor whose only source is OpenBible corroborates nothing. Each entry's accepted list is capped at 8 passages:
  where a concept has more reviewed-pairing anchors (65 of 288 concepts do, up to 24),
  the 8 of highest weight are kept, ties by `targetId`; anchors whose only source is
  OpenBible are never counted.
  For a `new-pack` entry every accepted passage is Jesse's row.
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
  by `pipeline/scripts/generateAttributions.ts`, never edited by hand.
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
   bearers with a one-line identifier. Candidates come from the hand list until Nave's is pinned: `pipeline/manifests/nave.json` is `lineageOnly` with no data in the repo, so if decision 8 re-admits it, Jesse supplies the public-domain text and the implementing session pins its sha256 in the manifest in a PR of its own before any candidate is drawn from it; without that, by hand only; principals are reviewed,
   not derived (Nave's first reference is right for 23 of 44 [Dec]).
4. Anchor depth: a pack reached by the demand list has at least four anchors or a
   recorded exemption (52 concepts have fewer today [Dec]); depth candidates come from
   Item 10's candidate sheets, which need no engine change. Those sheets and each
   train's candidate list also read the 66 per-book sweep ledgers
   (`project-handoff/project-files/research/bible-rollout/sweep/`) and the theology
   rulings ledger (`project-handoff/project-files/rulings/2026-08-27-theology-rulings-ledger.md`)
   as candidate sources; a candidate from them is admitted like any other.
5. Each train's sheet lists every first-result change; zero unlisted.

**The target, and how it is set.** The plan's aim is right-first at least 90% and
top-three at least 97% on curated-class `eval` entries of every stratum. No baseline
exists yet, so the aim is not a gate today: 9.3 measures the baseline on Release B,
Train 2 measures the yield of 120 bridges, and **Jesse accepts or changes the target on
Train 2's sheet** with both numbers in front of him. Missing the accepted target does
not block a data release; it blocks calling promise 2 kept.

**Touches.** `eval/demand/` (the `tune` list, the encrypted `eval` list, the writer's
prompt and source list, lint, scoring script, `everyday-questions.txt`),
`.github/workflows/demand-eval.yml` (the keyed scoring workflow in environment
`demand-eval`), `.github/CODEOWNERS`, `workbench/` (`demand:encrypt`,
`demand:review`), `eval/src/gates/demand.ts`, `eval/baselines/census.json` (new) and
`workbench/test/healthSources.test.ts` (reads it), repository settings made by Jesse
(event policy, environment branch policy, push restriction),
`eval/heldout/demand/`,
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
| 9.1 | The `tune` list is committed with at least the stated sizes and the encrypted `eval` list with half of each; every entry has a class and one to eight accepted passages, or the class `abstain` / `lexical-ok`; the trigger-equal cap and the class caps pass, and the keyed job's entry checks and leakage check pass on the `eval` list. The felt-needs count after filtering is recorded. | `eval/demand/lint.mjs`; keyed CI job | CI | PASS |
| 9.2 | Every accepted passage carries one of the two reviewer marks; the 10% sample was read; Jesse has answered every sensitive and every single-lineage row and the everyday-question accept lists on the `tune` list, and on the `eval` list its sensitive and single-lineage rows and a 20% sample; classes are frozen; the chain of custody was followed (writer and one classification session, both outside this project, neither wrote a train; Jesse encrypts; plaintext and sessions deleted), the per-stratum removed counts are recorded and every stratum is at size, and the `eval` sheet is not in the repo. | Sheet 9a with Jesse's custody row; a grep of the tree for `eval` queries of three or more words by the keyed job | Jesse, CI | PASS |
| 9.3 | G14 reports right-first and top-three per stratum on Release B before Train 2: the `tune` half anywhere, the `eval` half in the keyed CI job, which prints totals only. | Gauntlet report; CI job log | CI | PASS |
| 9.3b | The key is never given to unmerged code. **First, the positive run:** with the event policy in place, a data-only rehearsal PR into `main` and one into a `release-*` branch each start a real run that checks out the PR's base commit, and are scored after Jesse's approval; until both are seen, no negative rehearsal counts, and a run blocked by the platform is recorded as a failure. Then six rehearsals each fail to obtain the key: a push that tries to create a new branch named `release-rehearsal` is refused by the ruleset; a workflow pushed on an unprotected branch that names `environment: demand-eval` is refused by the deployment-branch policy before any approval prompt appears; a data-only pull request into an unprotected branch that carries a changed `demand-eval.yml` starts no run; and three rehearsal pull requests into `main`: one edits a workflow to echo the decrypted file (the base definition runs instead), one adds an install hook to `package.json`, one edits a file under `eval/src/` (both are outside the data allow-list, so the job reports `not-applicable: code change` and never requests the secret). A data-only rehearsal PR is scored after Jesse's approval and its log holds totals only; a rehearsal PR with a malformed data file fails with the fixed message and no query text. The secret exists only on the `demand-eval` environment, whose branch policy lists `main` and `release-*` only. | The run pages; unit tests of the allow-list check (including the six real PR file lists) and of the error wrapper; repository settings (event policy for the one workflow file, environment branch policy, push restriction), confirmed by Jesse | CI, Jesse | PASS |
| 9.4 | For each train PR (data only: every changed path is on the allow-list, which the PR job states in its first line, so it is scored on the pull request with base code), the keyed CI job shows right-first on the `eval` half not lower in any stratum and higher overall than the base branch; the `tune` half and the held-out twin are reported beside it. | CI job log on the PR | CI | PASS |
| 9.5 | The target is written on Train 2's sheet with the baseline and Train 2's yield, and Jesse has answered it; the number of further trains is stated there. | Train 2 sheet | Jesse | PASS |
| 9.6 | The accepted target is met on the `eval` half; 100% of `abstain` entries carry no curated evidence. If a train's report shows the target is out of reach, the measured ceiling goes to Jesse and the target is lowered only through Item 1's lowering file. | CI job log | CI | RELEASE |
| 9.7 | Per train: every bridge has a must-not fixture; no battery or probe first result changes unlisted; no row merges without its sheet answer; class changes have sheet rows; the sheet carries Jesse's row that the author session was not given the `eval` plaintext and could not read it from the project. | Train sheet; G13; lint | CI, Jesse | PASS |
| 9.8 | The held-out twin after the last train is reported with no target. | Held-out report | cloud | ADVISORY |

**Critic focus.**

- The score is measured on wording the train authors never saw and could not derive
  from any file they can open: nothing derived from the `eval` queries is committed in
  the clear or readable in the project, the classifier writes no train, and the key
  is only ever given to code Jesse has merged, running over a pull request's data.
- Accepted passages are theologically sound: corroborated by a second lineage or
  Jesse-reviewed, never a crowd vote corroborating itself.
- Hard entries cannot be reclassified to reach the target.
- A bridge cannot hijack: one-word bridges are aliases under the authority rule.
- Jesse's review load is stated honestly and is feasible.

**Review load (recounted).** About 1,150 `tune` entries and about 575 `eval` entries.
Jesse's rows on the `tune` list: sensitive entries (about 120 [Dec]), single-lineage
passages (expected 250 to 350, since two thirds of top OpenBible passages lack
corroboration [Dec] and Versed's list overlaps anchors for 142 of 394 [M2a]), the
modern-vocabulary list (100), the people-and-places principals (100), the
everyday-question accept lists (60), and the 10% sample (about 60; cheap now that an
accepted list is at most eight passages). At about a minute a row that is **12 to 14
hours**. The `eval` list has the same shape at half the size, but its sample cannot be
delegated, so he reads its sensitive and single-lineage rows and a 20% sample:
**6 to 8 hours**. He also approves one keyed run per PR (a minute each). Each train sheet has about 120 bridges with five variants and a
must-not each, shown as one row per bridge: **3 to 4 hours per train**. With three to
five trains, Item 9 asks **27 to 42 hours** of Jesse in total.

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
   **OpenBible is partly derived from Nave's** (its own technical notes: about 750
   topics came from Nave's and "every verse for each topic in Nave's got an extra three
   votes"; also `reference/2026-12-09-theme-association-report.md:32`), yet its manifest
   declares no `derivedFrom`. Default in this plan: `openbible-topics.json` gains
   `derivedFrom: ["nave"]`, so OpenBible joins the Torrey and Nave's lineage and is
   never a second witness beside them. The alternative (count OpenBible as independent
   only for verses that Nave's does not list, which needs Nave's data pinned) is offered
   to Jesse on sheet C (decision 17).
   **What that means today, said plainly:** every external source now in the repo is
   one lineage, so agreement is 0 or 1 until a truly independent source is admitted
   (Versed's list if it was compiled by hand, decision 6; any later source). The merge
   still delivers the external witness mark, the central role, the candidate pool and
   correct counting as sources arrive; it does not yet deliver "several concordances
   agree", because the concordances in hand are not independent.
2. **Agreement counts external lineages on reviewed anchors only.** The agreement number
   of an anchor is the count of distinct lineages among its **external** sources (a
   published work with a manifest), the carrier source included. `editorial` is the
   curator's own judgement and is not a lineage: under the curation policy many
   editorial anchors were chosen with Torrey open
   (`docs/research/2026-08-06-torrey-miller-topical-concordance.md:89-100`). A boost is
   given **only to a reviewed pairing** (Item 5's predicate): an anchor named by
   OpenBible alone is not reviewed and never gains a step. Counted once per concept, the
   64 mapped concepts hold 495 anchors; Torrey names a verse of 298; 127 of those
   already carry `torrey` and gain nothing; 171 editorial anchors gain one external
   attestation [M1, corrected].
3. **Agreement is a boost, never a filter.** No passage is removed for having one source.
4. **Central or supporting** is a reviewed role on each anchor.
5. **Ranges are normalised** before comparing sources; no position discount.
6. **No concordance is imported wholesale.** A source can attest an existing anchor
   mechanically; a new verse enters only through review.

**Deliverable.**

1. **Manifests.** New `pipeline/manifests/torrey-miller.json` pinning
   `docs/research/torrey-topical/torrey-miller-topics.json` by sha256 (`28af92…`, full
   value in the manifest) with `derivedFrom: ["torrey"]`, so it joins the Torrey and
   Nave's lineage. `openbible-topics.json` gains `derivedFrom: ["nave"]` (above).
   `versed-list` (lineage per Jesse's answer to decision 6).
   `confessional-proof-texts` only if Jesse rules it in.
2. **Schema 12.** `concept_anchors` gains `role TEXT NOT NULL DEFAULT 'supporting'
   CHECK (role IN ('central','supporting'))` and `agreement INTEGER NOT NULL DEFAULT 0`
   (external lineages per (concept, verse range), computed by the builder). Both feed
   `layerFingerprint`. Pack YAML gains `role:` per anchor; existing anchors with weight
   at least 0.9 are proposed as central, shown to Jesse **a concept at a time** (about
   730 anchors across the packs; he may accept a concept's proposal whole or mark
   rows); every proposal is reviewed.
3. **Attest rows.** The Torrey importer reads the pinned file and the reviewed map
   `ontology/merge/torrey-topic-map.yaml` (74 topics map by name to 64 concepts today
   [M1]). Where a mapped topic names a verse inside an existing anchor, the anchor
   gains an attestation: source `torrey-miller`, locator naming the topic. An
   attestation row **takes the anchor's own verse range** (never Torrey's wider one),
   **inherits the anchor's curated weight, is never the carrier row, and never changes
   `provenance.weight`**; `dedupeConceptAnchors` lists it among the sources in the
   chip. An anchor that already carries `torrey` (127 today) gets no `torrey-miller`
   row, so no chip names Torrey twice. **An attestation never makes a row reviewed:**
   `torrey-miller`, `versed-list` and any other attest-only source stay off Item 5's
   `reviewedSources`, because a mechanical verse match is not a person's review.
4. **Candidates.** Torrey verses outside every anchor of the mapped concept are written
   to a review file, not to the artifact (5,720 today; 546 named under two or more
   points [M1]). OpenBible and Versed do the same through reviewed topic → concept maps
   (Versed attests 142 passages and offers 252 candidates [M2a]).
5. **What may be in the artifact.** The set of (concept, verse) pairs in
   `concept_anchors` must equal the pack YAML anchors plus the rows produced by the
   eight existing OpenBible subscriptions (the 105 `openbible-topics` rows today, the
   67 not also in YAML being the allowed difference). The build asserts this and fails
   on any other pair. No new subscription is added by this plan.
6. **Ranking.** Two mechanisms. Their constants are engine code
   (`engine/src/config/`), mirrored in `eval/budgets.json` and checked by G6 as today's
   constants are; changing one is an engine change with a version bump.
   - *Pre-clamp step* in `conceptAnchorEvidence`: a **reviewed** anchor of weight below
     1 is raised by `agreementStep` per external lineage (capped at two) and to at
     least `centralFloor` if central, then clamped to 1 as today.
   - *Within-concept ordering pass*, after the sort, not inside the comparator. In a
     care response it runs **before** Item 5's care post-processing (not-to-lead,
     not-to-show, score capping), which is always the last step, so the pass can
     never move a not-to-lead passage into first place; a fixture with a not-to-lead
     central anchor proves it.
     `compareResults` is unchanged (a same-concept rule inside it would not be
     transitive: with A and B of one concept, C of another, equal scores and
     `targetId` order B < C < A, it gives A < B < C < A; 29 equal-score groups in the
     battery have that shape). Instead, after the normal sort: within each maximal run
     of rows with equal score, for each concept that has two or more rows in the run
     whose first reason is a `concept_anchor` of that concept, those rows are re-sorted
     **among the positions they already hold** by central before supporting, then
     higher agreement (counted as 0 for a row that is not a reviewed pairing, so an
     OpenBible-only anchor never moves ahead of an editorial one), then `targetId`.
     The pass runs on the fully sorted list, before the limit and the diversification
     loop (`rank.ts:100-124`). Rows of other concepts and other evidence do
     not move. The pass is deterministic and independent of input order. This is what
     orders the many weight-1.0 anchors, which the clamp leaves tied (885 same-concept
     equal-score pairs in the battery's top tens).
   - Role and agreement reach the pass on an internal, non-serialised field of
     `RankedResult`; nothing public carries a number for them.
   Initial values come from a sweep on the demand list's `tune` half and the battery,
   and are set on sheet C. `ENGINE_VERSION` 0.16.0.
7. **Explanation.** The chip names every agreeing source as it does today. Role and
   agreement are never shown as a score. `Provenance` gains optional `role`.
8. **G7.** `SOURCE_FAMILY` (`eval/src/gauntlet.ts:254-265`) gains the new ids **and the
   two that the real layer already cites but the map lacks, `editorial` and
   `openbible-topics`**. The gate then **fails** when an anchor cites a source id that
   is missing from `SOURCE_FAMILY`, or an external id with no manifest (today it cannot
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
| 10.1 | Lineages come from `correlationGroups` over the manifests; Torrey, Torrey-Miller, Nave's and (by default) OpenBible count as one; `editorial` counts as none; a test manifest set with two independent external sources counts two; an anchor named by Torrey and OpenBible has agreement 1. | Pipeline unit tests | CI | PASS |
| 10.2 | The importer reproduces the corrected [M1] from the pinned file before any map review, counting each concept once: 74 mapped topics, 64 concepts, 495 anchors, 298 named by Torrey, of which 171 gain an attestation and 127 already carry Torrey. | Importer report | cloud | PASS |
| 10.3 | The artifact's (concept, verse) pairs equal the YAML anchors plus the eight existing subscriptions' rows; any other pair fails the build. | Build assertion and a negative test | CI | PASS |
| 10.4 | Measured at the tip of `release-c` before Items 11 and 12 land: with `agreementStep` 0, `centralFloor` 0 and the ordering pass off, every battery, demand (`tune`) and probe response has the same ordering and scores as the build without this item on the same layer. Fields allowed to differ, and only these: `provenance.sourceId` and `provenance.label` (added source names), the source set used for span grouping (`createEngine.ts:219-228`), `provenance.role`, `layerFingerprint`, `engineVersion`. `provenance.weight` may not differ. | Parity test with that allow-list | cloud | PASS |
| 10.5 | With the proposed constants, every first-result and top-three change on the `tune` half and battery is listed on sheet C; on the `eval` half the keyed job shows right-first not lower in any stratum (counts only); no `crisis`, `harm` or `hijack` fixture changes; the held-out twin is reported beside it. | G14; G13; CI job log; sheet C | CI, cloud, Jesse | PASS |
| 10.6 | Inside one equal-score run, a central anchor precedes a supporting anchor of the same concept and a higher-agreement anchor precedes a lower one at equal role; rows of other concepts keep their positions; an OpenBible-only anchor never gains a step and is never moved ahead by the ordering pass. Property tests: the output is the same for every shuffle of the candidate input (1,000 seeded shuffles over the battery), and the cycle shape above (`the word was god`, score 36, three rows of one concept and one of another) orders identically across shuffles. | Unit and property tests on the ranking | CI | PASS |
| 10.7 | An attestation never changes a row's weight, carrier or `provenance.weight`. | Unit tests on `dedupeConceptAnchors` | CI | PASS |
| 10.8 | Every `central` role and every topic map row has a reviewer mark; Jesse has answered the lineage questions (decisions 6, 7, 8 and 17). | Sheet C | Jesse | PASS |
| 10.9 | G7 fails on a fixture layer that cites an unmapped source id, and passes on the real layer (which cites `editorial` and `openbible-topics`). | Gate test | CI | PASS |
| 10.10 | No chip, label or field presents agreement or role as a doctrinal score; explanation text is unchanged apart from added source names. | Golden reason-label fixtures | CI | PASS |

**Critic focus.**

- Sources that copy each other are counted once (OpenBible's debt to Nave's included);
  the curator's own choice is not counted as an independent witness; a crowd vote alone
  earns nothing.
- Agreement can only raise a passage; a single-source central passage is not buried.
- The mechanism actually reorders the weight-1.0 anchors, moves nothing across
  concepts, and cannot make the order depend on input order (covenant 2).
- The plan says honestly how little independent agreement exists today.
- Wholesale import is impossible by construction (10.3).
- Covenant 6: the engine reports that sources name a passage; it does not adjudicate.

**Tests and rollback.** As above. Rollback is re-pinning the last schema-11 artifact (Release B or the latest train after it, engine 0.15.x), which stays published. The constants are engine code, so
"switching the merge off" is an engine patch release, not a data change.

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
2. **Editions.** `edition` accepts `WEB` only. Item 12 adds word indexes of other
   editions without their text (contentless), so there is nothing for `passages()` or
   `concordance()` to return from them; another value returns `invalid-request`.
   `verse_notes` rows (verses a tradition omits or numbers differently, such as
   Acts 8:37 and Romans 16:25-27) start from December P4's draft list, which was never
   signed and is reviewed row by row here (delta 5); they do not need the edition
   snapshots.
3. **`research()` never changes `kind` for an input that returns discovery results
   today.** Maskil's panel hides everything but its known kinds, so a whole-book name
   or a reference list typed into `research()` keeps `kind: 'discovery'` and gains
   additive hint fields `book?: { id, chapters }` and `referenceList?: Reference[]`
   (the latter also lists a reference typed beside other words, as in
   `John 3:16 prodigal son`, which stays discovery).
   The new grammar is fully available through `passages()`. Inputs that return
   `kind: 'reference'` from `research()` today keep doing so. Inputs that return
   `invalid-reference` today and parse under the new grammar: a chapter range
   (`Romans 8-9`) becomes `kind: 'reference'` (a named changelog case), capped and
   paged like `passages()` (delta 6); a `;` list
   (`John 3:16; 4:1`) stays `invalid-reference` with `reason: 'reference-list'` and the
   `referenceList` hint, as December specifies (`reference/…rev12.md:984-988`).
   **The changelog cases, all of them:** chapter ranges as above, and a chapter number
   on a one-chapter book (`Jude 1`, `3 John 1`, `2 John 1`, `Obadiah 1`, `Philemon 1`),
   which opens the whole book where 0.15 opens verse 1 (December's compatibility
   section). 11.3's parity test allows exactly these and nothing else.
4. **The `exact` block is absent from a care response** (Item 5): word-level counts of a
   crisis sentence are not shown. `concordance()` itself has no care handling: it is a
   lookup of the typed words and returns exactly the verses containing them;
   `docs/CONSUMERS.md` says an app must not use it as its search box.
5. **Reviewed mapping data.** Five small tables decide which verse a typed form opens or
   which words count as the same: `other_numbering` (alternate versification),
   `verse_notes`, spelling pairs (`word_variants`), the contraction list, and the
   book-name and abbreviation list (extending the existing 270-row `book_aliases`
   table, `pipeline/src/schema.ts:75`, not replacing it). Each is committed as reviewed
   YAML with its source named, and each is a block on sheet C. **Jesse reads every
   `other_numbering` and `verse_notes` row** (they decide which verse opens, and the
   December list they start from was never signed). For spelling pairs and the
   contraction list he reads every row that changes a count in 11.1's scan. Book names
   and abbreviations may be sampled, because 11.3 tests each one.
6. **Bounds.** A whole-book or long-range `passages()` result is paged (at most 200
   verses a page, cursor-based); a reference list is capped at 20 references (a longer
   one returns `invalid-request`); scope
   (`book`, `testament`) is validated against the canon table.
7. **`exactWords` and covenant 4, said openly.** December P4 splits typed text for the
   exact indexes with `exactWords`, a second word-splitting function that must equal
   the full-text index's own splitter (FTS5 `unicode61`); December called this an edit
   to CLAUDE.md covenant 4 ("One tokenizer"), a non-negotiable, gated by its G18 and
   ruled on its sheet row B12 (`reference/…rev12.md:77-81`). This plan keeps the
   function and does not adopt G18, so both halves are restated here and nothing is
   silent: (a) **Decision 22** asks Jesse to amend covenant 4 with one sentence
   (`COPY DRAFT`: "The one exception is `exactWords`, which splits text for exact-word
   and quotation lookup exactly as the full-text index does; it never feeds ranking
   term profiles, and takes no per-caller option."); the CLAUDE.md edit is in this
   item's PR and Items 11 and 12 do not merge without his yes. If he says no, the
   concordance and quotation paths cannot be built as specified and both items stop
   for a redesign; no builder improvises. (b) In G18's place a unit test, run in CI
   on the built artifact, proves `exactWords` equals `unicode61` on **every distinct
   word form** of every indexed edition (WEB here; KJV, BSB and ASV from Item 12),
   and that pipeline and engine import the one function. (c) `exactWords` has its own
   constant `EXACT_WORDS_VERSION`, written to `meta` and checked at `createEngine`
   like the tokenizer version; `TOKENIZER_VERSION` does not cover it.
   No new gate; acceptance is by golden and unit tests and the frozen reference set
   `eval/reference/forms.v1.jsonl` (at least 300 positive forms: 120 from the repo's
   existing reference tests and the December audit's 117 forms; 100 generated from the
   grammar by a seeded script over the **SBL, OSIS and Logos abbreviation lists**, an
   outside source, so the set tests whether commonly typed abbreviations are on the
   engine's list and not the list against itself; 80 hand-written from the audits'
   failing forms; plus the negative list).
8. **G11 stays one result.** Its status still comes from `p95Ms` over the `research()`
   probes; the concordance probes' p95 is reported in its details and compared with
   `latency.concordanceP95Ms` only once that key is set. They are a separate probe
   file and never enter the probe set behind the G2 and G8 digests.

**Touches.** `engine/src/createEngine.ts`, `engine/src/corpus/repository.ts`,
`engine/src/reference/`, `engine/src/types.ts`, `pipeline/src/schema.ts` (`word_stats`,
`word_case_stats`, `word_variants`, `verse_notes`, `other_numbering`),
`pipeline/src/build*.ts`, `ontology/reference/*.yaml` (the five lists),
`eval/reference/`, `eval/golden/`, `eval/budgets.json` (`latency.concordanceP95Ms`),
`eval/src/gates/probes.ts`, `eval/src/gauntlet.ts` (where G11 is assembled and the
budget type lives) and a new probe file `eval/probes/concordance.json` (G11
times only `research()` today), `perTableBytes` rows in `eval/budgets.json` for the
three new word tables, `eval/scripts/concordance-scan.mjs`, `conformance/`,
`docs/COMPATIBILITY.md`, `docs/CONSUMERS.md`, `CLAUDE.md` (covenant 4 sentence, only with Decision 22), sheet C.

**Depends on.** Items 2, 3, 5 (care suppression), 8 (frames, so "verses with the word
grace" is not misread). **Affects.** Items 12, 13 (new endpoints), 14.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 11.1 | For at least 400 terms, `concordance` totals, per-book counts and a paged walk equal a brute-force scan of the text; `vocabulary(prefix)` and its case counts (`word_case_stats`) equal the same scan for 100 prefixes. The term set has named strata: 260 words, phrases and scoped terms in the case-folded mode; at least 40 case-exact words and phrases; every word on the contraction list (so `won` is not counted inside `won't`); at least 40 terms that have spelling variants. The scan script uses no engine code and reads the reviewed contraction and variant lists from their YAML. | Committed scan script and test | CI | PASS |
| 11.2 | `Jesus`, `amen`, `Nebuchadnezzar`, `LORD` return their exact verse counts; `Lord GOD` and `LORD God` are distinguished in case-exact mode. | Golden fixtures | CI | PASS |
| 11.3 | Every frozen positive reference form resolves as expected; the negative list (`dan`, `mark of the beast`, `acts of kindness`, `job loss`) is not read as a reference; every reference valid in 0.15 returns what it returned, except the named changelog cases. | Reference test set; parity test | CI | PASS |
| 11.4 | Hostile input (operators, 2,000 tokens, NUL, 100-letter token) never throws; each statement binds at most 5 parameters; at most 4 statements per call; a whole-book request is paged; a 21-reference list is refused. | Limited-port tests | CI | PASS |
| 11.5 | Acts 8:37 and Romans 16:25-27 return a typed note, not a bare "invalid". | Golden fixtures | CI | PASS |
| 11.6 | Each of the five mapping lists has Jesse's answer on sheet C. | Sheet C | Jesse | PASS |
| 11.7 | G11 (the latency gate) times the new methods through the new probe file: `concordance` for the 20 most frequent words (first page and counts), `vocabulary('th')` (December's slowest statement, 231 ms), and a whole-chapter `passages` call. The key `latency.concordanceP95Ms` is null, and G11 reports those probes as measured-only, until three gauntlet runs exist; it is then set as an order-of-magnitude guard in the manner of today's `p95Ms: 150` (CI runners vary several-fold, so a tight percentage would fail at random). The three measured runs are recorded in the PR. | G11 report; the three runs | CI, cloud | PASS |
| 11.8 | For every battery query, `research()` returns the same `kind` as 0.15; a whole-book name returns `discovery` with the `book` hint; `Romans 8-9` returns `reference`; `John 3:16; 4:1` returns `invalid-reference` with `referenceList`; `John 3:16 prodigal son` returns `discovery` with `referenceList`. A care query's response has no `exact` block. | Parity test; golden fixtures | CI | PASS |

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

> **UNVERIFIED (item critic).** This item used its five rounds (the limit for a Normal
> item) without a PASS.
> - **What the round 5 critic was not satisfied with, in its words:** "What I am still
>   not satisfied with is R1: the 'not in the Bible' answer does not reach a user in any
>   required consumer surface, and the row is presented as reviewed. Either fix (a) or
>   fix (b) above would satisfy me. It needs only more work, not a decision from Jesse;
>   the label wording itself goes on sheet C as COPY DRAFT."
> - **Open defect:** R1, intent fidelity and no regression, major. Evidence: a
>   `misquotes` row was a reviewed pairing with the chip "Saying: <title>", and the
>   not-Scripture fact lived only on `Reason.note`, which Item 14 did not require an
>   app to render.
> - **Why it did not converge:** it did converge in substance; the rounds ran out.
>   Rounds 1 to 4 each closed their majors and each new round found one more (the last
>   three: the phrase check, the OEB snapshot, this label).
> - **What was done:** the critic's fix (a) is written into deliverable 4 and line 12.5
>   (the label "Not a Bible quotation: <title>"), with its five minors. No item critic
>   has reviewed that text, and under the review rules a sweep critic cannot stand in
>   for one. Both sweep critics read it anyway and said the label fix holds for what
>   it targets; they found three further gaps around it (the rows could ship before
>   the label existed, the label was false for a shortened real verse, the offline
>   pack dropped it), which are fixed in Items 3, 12 and 15. Sweep rounds 5 and 6
>   then each found a major in this same deliverable (the question wording, then the
>   "where is" frames, would have answered doctrine and suffering questions "not
>   found"); both are fixed in the text (the `saying-question` kind, December's
>   locating list, the census of line 12.11), and **none of that text has had an
>   item review either**.
> - **Last scores:** intent 7, code truth 10, no regression 7, security 9,
>   executability 9, system strength 9. Rounds used: 5 of 5.
> - **Options (Decision 26):** (1) accept the sweep's reading of the fix; (2) Jesse
>   allows one more item round for this item. Recommendation: (2) is cheap and removes
>   the doubt.

**Goal.** A half-remembered verse in King James or modern public-domain wording finds
its verse; a famous saying that is not Scripture is answered honestly.

**Deliverable.** December plan P5 (`reference/…rev12.md:1005-1147`): KJV, BSB and ASV
text from pinned snapshots as contentless phrase indexes; the `quotation` evidence
family with its dominant and supporting rules; the locating-frame "not found" response.
With these deltas:

1. **No care override.** December's rule that a quotation may lead a care response is
   dropped. In a care response, quotation evidence contributes nothing: Item 5's
   reviewed-only rule stands without exception, and the quotation statement is not
   issued at all when the care list matches. The `quotation` outcome field is absent
   whenever `care` is present, including its `found: false` form: December's
   condition "no window matches" is trivially true when no statement runs, and a
   crisis sentence typed with a locating frame must not be answered "not found in
   WEB, KJV, BSB or ASV". (A person who types a verse they
   remember in a crisis sentence gets the care passages and the help card.)
2. **Trust mark: "verbatim" means the whole typed phrase was checked.** December's
   rule sends four-word windows of only the first 16 words, and consecutive windows
   prove each window is in the verse, not that the phrase is contiguous. So the JSON
   parameter of the one quotation statement carries, beside the windows, **the whole
   typed phrase** (after frame removal) as one quoted string, for queries of up to 40
   words; windows are sent for the first 40 words. The phrase is built from the same
   cleaned `exactWords` as the windows, joined by single spaces, so no typed quote
   mark or operator can be inside it; it is left out (so nothing is `strong`) when
   any token is longer than 64 characters. The query length N that the coverage rule
   divides by is capped at 40, not 16. A quotation lead has tier `exact`,
   confidence `strong`, the word "verbatim" in its reason and **no**
   `no-reviewed-passage` notice only when that whole phrase matches as one phrase in
   the lead verse of one indexed edition (a phrase index matches inside one row, so a
   quotation that spans two verses is never `strong`); only that reason sets the
   public `Reason.verbatim: true` of Item 6, and no `moderate` quotation reason
   does; Item 6's notice rule is
   extended to treat it like a whole-query exact phrase. Every other firing (a
   dominant run of windows whose whole phrase did not match, joined windows, partial
   coverage, supporting evidence, and **any query over 40 words**, whose tail is not
   checked) is `moderate` and tier `related`, is never described as verbatim, and its
   reason reads "close to" (`COPY DRAFT`); the one exception in wording is a
   supporting firing whose whole phrase did match (a short unique fragment), whose
   reason reads "matches the wording of" (`COPY DRAFT`), still `moderate`, still
   without `Reason.verbatim`. So a long verse typed with a changed ending,
   or a verse followed by other words, is not `strong`. WEB is not an arm of the
   quotation statement (three arms: KJV, BSB, ASV); WEB wording is served, as today,
   by the existing `exact_phrase` path over `verses_fts`, and the "not found" response
   names all four editions because both paths found nothing. An edition reported
   unavailable (delta 6) has its arm left out of the statement. `isReviewedPairing` is not
   extended: a quotation is an exact match, not a reviewed pairing.
3. **Precedence**, restated in full: `passage_name` / `entity`; then a dominant
   quotation; then score. (A typed reference is its own outcome kind.)
4. **Sayings that are not Scripture.** `ontology/aliases/misquotes.yaml` (kind `saying`
   with a `note`, Item 3's admitted-note mechanism): "God helps those who help
   themselves", "cleanliness is next to godliness", "this too shall pass", "God won't
   give you more than you can handle", and others Jesse adds. Each row's note text and
   target passages are a **row on sheet C** answered by Jesse; an answered note text is
   added, with its class, to the admitted note file (`ontology/aliases/admitted-notes.yaml`,
   Item 3), which is how a sheet extends that vocabulary (a misquote row that an
   earlier train ships is answered on that train's sheet instead). A golden fixture
   pins the one case where both are true: "money is the root of all evil" carries
   "Often misquoted:" and, being a run of words of KJV 1 Timothy 6:10, verbatim
   quotation evidence for that verse. The note is carried on `Reason.note` of the alias
   reason on each returned row.
   **The label itself says it is not Scripture.** These rows are a reviewed pairing
   (Jesse answered the passages that respond to the saying), so Item 6 marks them
   reviewed, and under Item 3's label rule their chip would read "Saying: <title>".
   An app is required to render the label and the reviewed mark but not
   `Reason.note` (Item 14), so in Maskil the saying would sit beside a passage, marked
   reviewed, with nothing saying it is not in the Bible: less honest than today's
   word matches, and a wrong reason under covenant 5. So rows whose source is
   `misquotes` carry the label Item 3 builds from the note's class: **"Not a Bible
   quotation: <title>"**, or "Often misquoted: <title>" for an altered form of a real
   verse (Item 3, deliverable 5; in the engine since Release A, so a misquote row
   that an earlier train ships is already labelled honestly). This item adds the
   rows, a build test that refuses a `misquotes` key of the not-a-quotation class
   when the scan script finds it verbatim in an indexed edition (a real verse cannot
   be labelled "not a Bible quotation" beside verbatim quotation evidence), and the
   golden fixtures of 12.5. **The saying asked as a question.** People mostly ask "is
   <saying> in the Bible" or "is <saying> a Bible verse". Those wrappers are added
   to Item 8's `query_frames` table under **their own kind, `saying-question`** (rows
   on sheet C), not as `locating` frames. A `saying-question` frame is removed before
   the authority test, so a misquote key stays authoritative and its label leads, and
   it **never** produces `quotation: { found: false }`: most searches of this shape are
   doctrine questions ("is <a doctrine> in the Bible"), whose words are in no edition
   as a phrase, and December had already ruled that shape a topic search
   (`rev12:740`, `rev12:1733-1734`). Precedence, stated once: `in the bible` stays the
   `topic` frame December seeded; when a `saying-question` frame and a `topic` frame
   both match, both are stripped and the remainder is searched as a topic; the
   "not found in the named editions" response is given only for a true `locating`
   frame with no matching window, and the `locating` kind holds only December's
   wording-asking frames (`rev12:1105-1110`: "where is the verse that says", "what
   verse says", "where in the bible does it say"). **Only those three frames can
   produce `found: false`.** A trailing version tag is kind `version-tag` (Item 8):
   stripped, and never a reason for "not found", because people append "kjv" or
   "niv" to topic and felt-need searches. Bare
   "where is" is no frame and "where in the bible" is a topic frame (Item 8): "where is God when it
   hurts" is a question about suffering, not a request to locate a wording, and must
   never be answered "not found". **Stored shape.** A `query_frames` row is a prefix,
   a suffix, or a wrapper with both set (Item 8 defines the columns, the order of
   precedence and the stopword refusal; this item adds the first wrapper rows); "is … in the bible" is one wrapper row, so the word "is" alone is never a
   frame and "is it a sin for a man to cry" is untouched. **Census.** Every query in the battery,
   the `tune` half, the everyday questions and the Versed strings that receives
   `found: false` is listed on sheet C with its frame, and Jesse answers each; a
   property test requires that no query of the felt-needs, everyday or questions
   strata is in that list. Because none of those lists holds a tagged or locating
   query today, the census also reads **generated inputs**, built by a seeded script
   and committed: every felt-needs, everyday and questions entry of `tune` (and
   "where is god when it hurts") with each version tag appended, with and without a
   topic frame, none of which may receive `found: false`; and each true locating
   frame applied to 100 fragments of the modern set and 100 memory-style paraphrases
   of well-known verses, whose `found: false` rate on real verses is reported on
   sheet C for Jesse to accept or to narrow the rule. The keyed job reports the count
   of hidden-half entries that receive `found: false`, as a number only. 12.5 has a
   fixture for both wordings and five `expectedQuotation: absent` fixtures for
   doctrine and how-to questions of this shape (a doctrine of perseverance, the
   Trinity, the age of accountability, dealing with anger, whether drinking is a
   sin).
   Where a misquote key is matched without authority it appears in `mentions` with
   its `noteClass` (the field is in Item 8's mention type), and Item 14's contract
   says an app that shows a mention shows that class's label with it; 12.5 asserts
   a mention fixture carrying `noteClass`. Because the
   label is a field every consumer already renders, a consumer that ignores
   `Reason.note` still shows it. `Reason.note` keeps the longer reviewed sentence
   (for example where the saying comes from), and Item 14's contract adds a SHOULD:
   render `Reason.note` beside its label.
5. **Quoted input and operators.** The typed query is split into word windows by
   `exactWords` (Item 11) and each window is passed to the phrase index as a quoted string; no typed
   character reaches the index as an operator.
6. **D1.** A contentless index cannot be rebuilt from an exported table, and writing an
   index's internal tables directly may be refused by the platform. The mint therefore
   emits, beside `content.db`, a D1 import asset (`content.d1.sql.gz`, generated from
   the same build and attested like the artifact) that **inserts each edition's cleaned
   text into its contentless table**, so the index is built by the import itself. Item
   13 uses this one mechanism. `meta.editions` lists the editions; at `createEngine`
   the engine also checks each listed edition with a known-fragment `MATCH`, **all editions in one compound statement** (at most four terms, inside D1's five), so `createEngine` gains one statement and not one per edition (a contentless
   table cannot be counted; the fragment is written by the builder to
   `meta.edition_probe_<id>` from that edition's own text), and an edition that fails
   it is reported in `identity` as unavailable and gives `not-applicable` quotation
   evidence, never silently none. Availability is a property of the database a
   consumer loaded, so it is part of what `identity` reports. **Covenant 2.** The
   three identities promise one ordering for the artifact as minted. A database
   that lost an edition is not that artifact, so the hosted service refuses to serve
   it: its startup check returns 503 on `/health` and on every endpoint when any
   listed edition is unavailable (a 13.5 case), and Maskil's pre-deploy check does
   the same. What remains is a self-hoster who loads a partial database: there the
   engine still answers, `identity` says which edition is missing, and
   `docs/COMPATIBILITY.md` says in words that the ordering promise holds only when
   `identity` lists no unavailable edition. That sentence narrows how covenant 2
   reads for damaged copies and is put to Jesse (Decision 28).
7. **Size.** About +12 MiB [Dec] on Release A's lean 119.67 MiB. `eval/budgets.json`
   G10 is set to 140 MiB total, with each new table at its measured size plus 10%.
8. **Test sets, named.**
   - `eval/quotation/fragments.v1.jsonl`: 5- to 7-word fragments drawn from the three
     pinned snapshots by `eval/quotation/draw.mjs` with a committed seed (600 per
     edition, stratified by testament), each with **the list of every verse that
     contains the fragment** in that edition (a repeated wording is right when any of
     them leads).
   - `eval/quotation/topical-200.txt`: 200 `tune`-half demand entries of the everyday
     and doctrinal strata (must never fire a quotation), drawn by a committed script
     with a committed seed that leaves out any entry the scan script finds as a
     contiguous run of four or more words in an indexed snapshot ("the fruit of the
     spirit" and "love your neighbor as yourself" are Bible wording and rightly fire
     as supporting evidence; the number left out is recorded).
   - `eval/demand/everyday-questions.txt`: the short everyday questions written in
     Item 9a, with Jesse-answered accept lists (the December set they echo was never
     committed).
   - `eval/quotation/what-is.txt`: at least 50 questions of the form "what is / who is
     the <biblical phrase>" ("what is the armor of god", "who is the good shepherd"),
     written by a fresh session, each with an accept list answered by Jesse on sheet C.
     They test that a biblical phrase inside a question does not take the question over.
   - `eval/quotation/modern.v1.jsonl`: at least 300 verse fragments in modern wording
     from an edition that is **not** indexed and is free to commit (the Open English
     Bible), drawn by the same script, with containing lists.
9. Jesse uploads or approves the three pinned edition snapshots (decision 9); without
   them this item does not start (G1 rejects an unarchived rolling source). The Open
   English Bible snapshot behind the modern set is **required** too (12.1c is a PASS
   line and has no other input): the builder fetches it, pins it by sha256 with a
   manifest and its rights note (the OEB is released under CC0), and it is used only
   by `eval/`, never indexed and never in the artifact. December kept KJV's text in
   its index; here all three edition indexes are contentless.

**Touches.** `build:release-assets` (Item 5's standing rule: the asset and its descriptor hash are produced there and reproduced by the gauntlet), `pipeline/manifests/` (three editions), `pipeline/src/build*.ts`,
`pipeline/src/schema.ts` (the edition indexes are named `quote_<edition>_fts`, so
their shadow tables match Item 13's `*_fts_*` rule; Item 13 also reads the shadow list
from the mint, so a name is never the only guard), `.github/workflows/mint-artifact.yml` (D1 asset),
`ontology/aliases/admitted-notes.yaml`, `pipeline/src/importers/aliasImporter.ts` (verbatim scan over the three editions),
`engine/src/intents/quotation.ts`, `engine/src/createEngine.ts`,
`engine/src/ranking/rank.ts`, `engine/src/reasons/types.ts`, Item 6's tier,
confidence and notice code (the `exact` rule and the notice rule gain the verbatim
quotation case),
`ontology/aliases/misquotes.yaml`, `ontology/frames.yaml` and the frame importer with its kind check (kind `saying-question`; wrapper rows), `eval/quotation/`, `eval/golden/`,
`eval/budgets.json` (`size`, and `tierFamilies` gains `quotation`, without which
Item 6's exhaustiveness check fails), `docs/ATTRIBUTIONS.md` (generated),
`docs/COMPATIBILITY.md`, `conformance/`, `eval/test/public-surface.test.ts`, sheet C.

**Depends on.** Items 3, 5, 6, 8, 9a (topical set and everyday questions), 11. **Affects.** Artifact size;
Item 13 (import path).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 12.1 | Recall: on the fragment set, a containing verse is first for at least 90% of fragments of each edition (57 to 60% for KJV today), judged by a scan script that does not use engine code. | Recall report | cloud | PASS |
| 12.1b | Precision: on the same set, whenever a **dominant** quotation fires, the lead is a containing verse in at least 99% of firings per edition (December measured 99.25 to 100%), reported with its confidence interval, and in 100% of the `strong` (whole-phrase) firings. | Precision report | cloud | PASS |
| 12.1c | Modern wording: on the modern set, wrong dominant firings are counted and listed (December saw about one in twenty on the OEB). A firing is **wrong** when its lead is neither on the fragment's OEB containing list nor a verse that contains the typed words verbatim in an indexed snapshot (the scan script checks the snapshots, so a synoptic parallel that truly contains the words is not counted wrong). No wrong firing is `strong` or tier `exact`. | Report; property test | cloud | PASS |
| 12.2 | Zero firings on the 200 topical queries; every battery first-result change is listed on sheet C and none is worse except residue rows, each named on sheet C with Jesse's answer and given a fixture by this PR. | Report; sheet C | cloud, Jesse | PASS |
| 12.3 | The everyday questions keep their accepted first results, and for every `what-is` question whose first result changes with quotations on, the new first result is on its accept list. | Golden fixtures; change report | CI | PASS |
| 12.4 | In a care response no result carries quotation evidence, for a crisis sentence that contains a full verse; and no care response carries a `quotation` field, for a crisis sentence typed with a locating frame. | Golden fixtures; Item 5's property test extended | CI | PASS |
| 12.5 | The two question wordings ("is <saying> in the Bible", "is <saying> a Bible verse") lead with the labelled row; five doctrine and how-to questions in the same wording, none of whose four-word windows is in any edition, carry **no** `quotation` field (`expectedQuotation: absent`) and are answered as topic searches; no `saying-question` frame is stored with kind `locating`; the `locating` rows are exactly December's wording-asking frames, and the one battery query and two Versed strings that begin "where is god when" carry no `quotation` field; a wrapper frame matches only when both its ends match ("is it a sin for a man to cry" keeps every word); and a misquote key matched without authority appears in `mentions` with its `noteClass`. Each listed non-biblical saying returns the reviewed passages with the chip label "Not a Bible quotation: <title>" (or "Often misquoted: <title>" by note class; asserted on the exact label, which is what an app shows and Item 14 requires apps to render) and its reviewed note on `Reason.note`; no `misquotes` row carries the "Saying:" label; every such row has Jesse's answer; with a true `locating` frame ("where in the bible does it say <words in no edition>") and no match the response says not found in the named editions. | Golden fixtures; build test on frame kinds; sheet C | CI, Jesse | PASS |
| 12.6 | A full-verse query, including one longer than 16 words (John 3:16 in the KJV, 25 words), leads with its verse, tier `exact`, `strong`, no notice. The same verse with its last three words changed, the same verse followed by ten other words, a quotation spanning two verses, and any query over 40 words are not `strong`, not `exact`, not called verbatim, and carry no `Reason.verbatim`; the `strong` case carries it. A five-word fragment inside a longer question is `moderate` or absent. | Golden fixtures | CI | PASS |
| 12.7 | One statement, one parameter, at most four compound terms; hostile input (operators, quotes, NEAR, column filters, 2,000 words) never throws and never changes the statement shape. | Limited-port and hostile tests | CI | PASS |
| 12.8 | The artifact is inside the G10 numbers above. | G10 | CI | PASS |
| 12.10 | `createEngine` on a Release C artifact issues at most the budgeted number of statements (12, Item 2's test), the edition probe counted as one. If earlier items have used the twelfth, the number is raised only by changing Item 2's asserted limit (line 2.2) in a reviewed change named in this item's PR and in the changelog, never by an uncounted statement. | Item 2's statement-count test on the candidate build | CI | PASS |
| 12.11 | Every battery, `tune`, everyday-question, Versed and generated census query that receives `quotation.found: false` is listed on sheet C with the frame that caused it and has Jesse's answer; none belongs to the felt-needs, everyday or questions strata, with or without a trailing version tag or a topic frame (fixtures: a topic phrase with a tag, a topic frame plus a tag, "where is god when it hurts niv", all `expectedQuotation: absent`); only the three wording-asking frames ever produce it; the `found: false` rate of those frames on paraphrased real verses is reported and answered. | Census script with generated inputs; property test; golden fixtures; sheet C | CI, Jesse | PASS |
| 12.9 | A local D1 loaded from the D1 import asset returns the same quotation results as Node on the fragment set sample (100 per edition); a D1 without an edition lists it as unavailable and returns no quotation evidence for it. | Parity test on miniflare | CI | PASS |

**Critic focus.**

- Precision before recall: a wrong "this is the verse" is worse than a miss.
- A biblical phrase inside a question does not take over the question.
- "Verbatim", `exact` and `strong` are said only when the whole typed phrase was
  matched as one phrase; nothing unchecked is called exact; precision is gated, not
  only recall, and a correct parallel is not scored as wrong.
- The care rule has no exception.
- Rights: each edition's public-domain status is recorded with its manifest.

**Tests and rollback.** As above; rollback with Release C.

**Not fixed here.** NIV, ESV and NLT wording cannot be indexed. Modern wording still
fires the quotation family wherever it shares four-word windows with an indexed
edition, and it is right most of the time but not always (about one wrong dominant
firing in twenty on the OEB [Dec]). That is why only a whole-phrase verbatim match is called
`exact` and `strong`; every other quotation firing is `moderate`, and 12.1c reports the
wrong ones.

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
   - An edge rate rule (Cloudflare rate limiting on the zone) in front of the Worker
     blocks an IP that produces many `401` responses, so unauthenticated floods stop
     invoking the Worker. It counts failed-auth responses only, so a legitimate server
     caller, whose traffic all arrives from one egress address, is never throttled by
     it; that caller is bounded by its key's ceiling instead. Counting by response
     status may need a paid plan (not verified); the fallback is a rule that blocks
     requests to `/v1/*` lacking an `authorization` header, plus a high per-IP
     threshold. Either way the Worker answers `401` before any database work.
   - **A forwarding app must limit its own clients first.** Maskil's
     `/v1/scripture/research` route has no authentication and no rate limit today
     (`content-service/src/index.ts:344-347`). Once it forwards with Maskil's single
     key, anyone could drain that key's ceiling through Maskil and take the panel down
     for every writer. So forwarding is allowed only after Maskil's route has a
     per-client-IP limit (Item 14 step 3(iv); an IPv6 client is keyed by its /64, so
     rotating addresses inside one network does not dodge it), and Maskil's key ceiling is set above
     the sum that limit allows for its expected concurrent writers. This rule is in
     `docs/CONSUMERS.md` for every forwarding app.
   - Per-key ceiling in the Worker through a `RateLimiter` interface (Cloudflare's
     rate-limiting binding in production; a deterministic in-memory fake in tests).
   - Body at most 16 KB; a `query` field at most 500 characters; the lyric field of `/v1/for-song` is bounded by the body limit only (lyrics run longer than 500 characters, and `forSong` reads 40 significant tokens); method and path allow-list;
     `429` with `retry-after`.
   - An alert on 401 and 429 volume and on error rate. Values are set from Maskil's
     observed traffic and reviewed after a month.
5. **Database, read-only.** D1. The engine's port is wrapped by `readOnlyPort`, which
   refuses any statement whose first keyword is not `SELECT`, `WITH` or `EXPLAIN`, any
   statement that contains a second statement, and any statement that contains a
   writing keyword as a whole token outside a string literal (so the table name
   `spelling_deletes` is not refused) (`INSERT`, `UPDATE`, `DELETE`, `REPLACE`,
   `DROP`, `ALTER`, `CREATE`, `ATTACH`, `DETACH`, `VACUUM`, `REINDEX`, `PRAGMA`):
   SQLite runs `WITH … DELETE`, so the first keyword alone is not enough. The Worker
   source has no other path to the binding (lint: `env.DB` is referenced in one file). Each artifact identity is
   imported into its own D1 database (`scripture-<fingerprint12>-<env>-<attempt>` for the service, for example `…-prod-1`, so staging and production never share a database, a cut-off import is retried under the next attempt number, and retention acts per environment; the runbooks say so; the same suffixes apply to Maskil's names; where the fingerprint is the first 12 characters of the artifact's `databaseSha256`, which differs for every release and train, not the corpus fingerprint, which Release A and Train 1 share; Maskil's own copies in Item 14 are named `maskil-scripture-<fingerprint12>` the same way, so the two never collide in one account) from the mint's D1
   import asset (Item 12; for Releases A and B the import script writes the same
   format from `content.db`; every full-text index is built by the import from
   inserted text and verified as below). The import **refuses a target database that
   is not empty** (D1's own platform tables, the ignored list below, aside), so a
   second run can never leave a mixed state behind a completion row; a cut-off import
   is retried into a new database. A release switches the binding; the previous database is kept.
6. **A half-imported database is never served.**
   - **The expected counts come from the build, not the descriptor** (the descriptor
     holds a hash, the identities and a few summary counts, not per-table row counts). The mint writes
     `content.counts.json` beside the artifact, attested with it: every ordinary
     table's name and row count, computed from `content.db`. For Releases A and B the
     import script computes the same file from the hash-verified `content.db`.
   - **Content is verified, not only counts.** A count check passes when an escaping
     or encoding bug in the SQL writer, or a replaced release asset, changes a verse's
     text (Maskil's own exporter has had a silent bug of that kind,
     `export-d1-sql.ts:98-100`). So at the mint `content.counts.json` also carries,
     for every ordinary table, an **ordered content digest** (sha256 over the rows in
     primary-key order, each value length-prefixed with its type), computed from the
     hash-verified `content.db`. The sha256 of `content.counts.json` and of
     `content.d1.sql.gz` (Item 12) are written into `content-artifact.json`, the
     descriptor Jesse's signing covers, and `release.yml` and
     `release-integrity.mjs` verify both beside `content.db`; the import script
     refuses an asset whose hash is not the descriptor's. After the import the
     script recomputes each table's digest from D1 with the same ordered `SELECT`
     (paged, within D1's limits) and fails on any difference; the `import_complete`
     digest includes the table digests. A test changes one character of one verse in
     the SQL and expects the import to fail; a second swaps two rows' text. For
     any release minted before this item's mint change lands (Release A at least), the script computes the
     digests from the hash-verified `content.db` it was given.
   - After import the script compares every **ordinary** table's row count and the
     `meta` rows with that file and fails on any difference or on a table it does not
     know (platform tables that D1 itself creates are listed as ignored, by name).
   - **Full-text shadow tables are not counted.** Which tables are shadow tables is
     read at the mint from `PRAGMA table_list` (type `shadow`) on `content.db` and
     written into `content.counts.json`, so the import script does not depend on a
     naming pattern; the pattern below is the fallback for Releases A and B, whose
     index names all end in `_fts`. The row counts of `*_fts_data` and
     `*_fts_idx` depend on how the rows were inserted and on the SQLite build (a
     critic built the same index three ways and got 566/463, 567/442 and 557/416
     rows), and D1's build is not ours; `*_fts_config` is left out with them. Each
     index is verified instead by FTS5's own `integrity-check` command, by its
     `docsize` row count equalling the source table's row count where the index keeps
     one, and by the known-phrase query (for a contentless edition index, the probe
     fragment of Item 12).
   - Only then, as its **last** statement, it writes the row `meta.import_complete`,
     whose value is a digest of every ordinary table's name, row count and content digest. The deploy
     script refuses to switch the binding to a database without that row.
   - At startup (first request per isolate) the Worker reads `meta` and checks the
     schema, both fingerprints **and the `import_complete` digest** against the values
     compiled into the build from the descriptor and the counts file, and checks that
     the descriptor's engine version equals the bundled engine's `ENGINE_VERSION`
     (`meta` has no engine-version row); on any
     mismatch or absence `/health` and every endpoint return `503`. A database that was
     cut off mid-import therefore has no completion row and is never served, even when
     its other `meta` rows are intact.
7. **Caching, without storing readable wording.** Key: `(service build id, identity,
   endpoint, HMAC(cache secret, body))`, so a service code change never serves an old
   body and a short query cannot be recognised from its key with a dictionary. Cached
   only after authentication and limiting.
   - **No typed text is stored in the clear.** An outcome carries typed words in many
     places, not only `query` and `corrections[].typed`: a reason label quotes a
     corrected misspelling, another reads "Shared word: …", and `themes` returns
     `matchedOn` (found by a critic on the release), so removing fields cannot be
     complete. Instead the whole stored body is **encrypted** (AES-GCM) under a key
     derived (HKDF) from the request body and a Worker secret. A cache entry can be
     opened only by a request that carries the same body; the cache cannot be read
     without the exact body. (Someone holding both secrets could still confirm a
     guessed query, so the cache-key secret and the encryption secret are separate,
     generated once, set with `wrangler secret`, and kept by no one; the runbook says
     so.)
   - **A response that carries `care` or `sensitive` (Item 5) is never cached at all.**
     `themes`, `forSong` and `concordance` outcomes carry no `sensitive` field, so
     from Release B the Worker also runs the engine's public `isSensitive` on the
     request text of **every** endpoint and, when it holds, skips the cache and logs
     no `kind`; the list object it needs is the release's `care-triggers.json`,
     bundled with the Worker at deploy and checked against its sha256 in the
     descriptor (Item 5 writes that digest and `release-integrity.mjs` checks it); a test sends a crisis fixture to each endpoint and finds no cache
     write.
   - **Caching is off for an engine that cannot mark care.** Engine 0.14.x has no care
     signal, so while the bound identity's engine is below 0.15.0 the Worker caches
     nothing.
   - The stored copy carries its own lifetime (one day; identity and build id in the
     key make staleness impossible, the lifetime only bounds storage). The response
     sent to the caller is always `cache-control: no-store`.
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
    production after each deploy; one smoke query is misspelt; rollback is `wrangler rollback` plus the previous
    binding. `service/RUNBOOK.md` covers deploy, key issue, rotation and removal, database retention (the current and previous database plus a period Jesse names, then older ones are deleted),
    rollback, and incident steps.

**Test data and safety.** Tests use a local D1. No test touches a production database.
No key, token or account id is committed; examples use made-up keys. Parity inputs are
committed under `service/test/parity/`: 500 queries for `research` and `themes` (a
seeded sample of the audit battery with crisis sentences excluded), 200 references for
`passage` and `related` (from Item 11's reference set and one per book), and the 50
field sets of the existing `forSong` fixtures.

**Touches.** `build:release-assets` (Item 5's standing rule: the asset and its descriptor hash are produced there and reproduced by the gauntlet), `.github/workflows/release.yml` and `release-integrity.mjs` (verify the counts file and SQL asset), `engine/package.json` (`files` gains the generated attributions file; lands on `release-b` before 0.15.0 is published), `service/` (new), `.github/workflows/service.yml` (tests on PR; deploy only by the route Jesse picks under "The deploy credential" below: from his machine, or on manual dispatch through a protected environment), `.github/CODEOWNERS` (gains `service.yml` and `service/scripts/`), `.github/workflows/mint-artifact.yml` (writes and attests
`content.counts.json` with the shadow-table list), `docs/CONSUMERS.md`, `docs/architecture.md`,
`docs/release-checklist.md`; in Maskil (through Item 14): `content-service/` only.

**Depends on.** Items 2 and 3 (Release A published). Engine releases B and C are picked
up by a new import and binding switch. **Affects.** Items 14, 15; Maskil production.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 13.1 | Access tests pass as each caller: no key (401); unknown key (401); removed key (401); valid key (200); app A's key counts against A's ceiling only; a browser-style request gets no CORS headers. | Worker tests on local D1 | CI | PASS |
| 13.2 | Limits hold: a 17 KB body and a 501-character query are refused; exceeding the per-key ceiling returns 429 with `retry-after` (deterministic fake); a non-listed method or path is refused. | Worker tests | CI | PASS |
| 13.3 | For the committed parity inputs of each endpoint, the body equals the engine's direct output on the same artifact, plus the attribution block: on the fixture artifact in CI and on the full published artifact in a cloud session. A cache hit returns the same body as a miss. Item 13 is built on 0.14.1, where caching is off, so the cache-hit clause runs in CI through a test seam that injects the version gate, and is re-run for real at the Release B import. | Parity test | CI, cloud | PASS |
| 13.4 | `readOnlyPort` refuses `INSERT`, `UPDATE`, `DELETE`, `DROP`, `PRAGMA`, `ATTACH`, a two-statement string, and `WITH … DELETE / INSERT / UPDATE`; it accepts every statement the engine issues on the battery; `env.DB` appears in one file. | Unit tests; lint | CI | PASS |
| 13.5 | The import fails on an unknown table, an ordinary-table row-count difference, a `meta` difference, a failed full-text integrity check or a non-empty target, and **passes** for a correct full-text index whose shadow-table row counts differ from the artifact's (built in batches of 100 and of 1,000 in the test); a Worker bound to a mismatched database, or to one whose `verses` or `concept_anchors` table is truncated while its `meta` rows are intact but the completion row is absent or wrong, returns 503 on `/health`; from Release C a Worker bound to a database in which a listed edition fails its probe returns 503 on every endpoint; the deploy script refuses a database without the completion row; the post-import digest of `meta` is taken before the completion row is written. | Import tests; Worker test; deploy-script test | CI | PASS |
| 13.6 | Cache: a repeated request is served from cache; a different build id or identity misses; a test reads the raw stored entry and its key and finds no token of any test query in them, a misspelt query and a `themes` call included, and cannot decrypt the entry without the request body; a care response is never stored (tested with an injected outcome that carries `care`, since 0.14.1 produces none); with a 0.14.1 fixture identity nothing is stored; an unauthenticated request never reads the cache. | Worker tests | CI | PASS |
| 13.7 | Logs contain no query text: a test greps captured logs for the test queries, including a care query, on the normal path and on a forced throw (the Worker catches every error and logs a fixed class name; nothing uncaught reaches the platform's exception record). | Worker tests | CI | PASS |
| 13.8 | Every repository statement's plan on local D1 equals Node's and scans no large table; `createEngine` plus the worst call stays under 50 statements. | CI job | CI | PASS |
| 13.9 | On staging: the smoke script passes, including the 429 burst against the real limiter, the edge rate rule and the cache-status check; p95 latency for a cached and an uncached `research` is recorded; key rotation was rehearsed. | Smoke output; rehearsal log | staging, Jesse | RELEASE |
| 13.11 | The deploy credential is fenced as Jesse chose. Route (a): no Cloudflare secret exists in the repository, its environments or the organisation, and `service.yml` has no deploy job. Route (b): a rehearsal workflow pushed to an unprotected branch that names `service-production` is refused by the environment's branch policy before any step runs, a dispatch from `main` waits for Jesse's review, and the token belongs to a Cloudflare account that holds only the service (Jesse's account screen lists no Maskil Worker or database) and carries only the Workers and D1 edit permissions for that account. | Settings read through the API; rehearsal run log; Jesse's token screen | GitHub, Jesse | PASS |
| 13.10 | Production: Maskil's route has its per-client limit, Maskil's Worker forwards `research` to the service and the panel works; on staging, one client hammering Maskil's route is limited by Maskil and Maskil's key does not reach its ceiling; rollback was rehearsed once on staging. | Jesse's check; staging burst log; rehearsal log | staging, Jesse | RELEASE |

**Critic focus.**

- No key ships to a browser or app binary in version 1.
- An unauthenticated or over-limit caller cannot cost money or degrade the service.
- The service adds no data collection; no search leaves readable wording in logs or cache
  (the stored entry is tested against every token typed, not against two named fields),
  and a crisis search leaves nothing at all, from the first day (before Release B
  included).
- One abusive client of a forwarding app cannot take that app's panel down.
- A deploy can never serve a half-imported or mismatched database, and a correct
  import is never refused for a count that legitimately varies.
- Maskil's live panel never breaks: its reader routes are untouched.

**Tests and rollback.** As above. Rollback: previous Worker version and previous
binding. Maskil's Worker can also point back at its own engine copy by one variable.
**Order, the same in Item 14:** Maskil adopts the care fields on its **own** copy first
(Item 14 step 3(iii): engine 0.15.0 and a schema-11 database, after Release B), and
forwards to the service afterwards (step 3(iv)), at one identity. So at the cut-over
Maskil's own copy has the care fields and stays a valid rollback target; it is kept
at the service's identity until forwarding has run for a period Jesse sets in the
Maskil plan file, and removed in a later Maskil PR. "Removed" means the engine call
and its per-release imports only: Maskil's reader routes (passage, chapter, exact
phrase; `index.ts:285-338`) keep their `SCRIPTURE_DB` binding and database. While it
is the rollback target it is re-imported at every release and train the service
takes (Item 14 step 3(iv-b)), so a rollback never serves older Scripture data than
the service did; once the engine call is removed, the service's own previous
database is the rollback for search.

**Option to check at build.** If Maskil's Worker and the service are in one Cloudflare
account, a service binding would replace the public hop and the key for Maskil; the
public endpoint remains for other servers. The implementing session decides this after
reading the platform documentation and records it in the PR.

**Not verified in this plan.** Cloudflare's current limits, prices and the exact
rate-rule and Cache API behaviour; whether Workers logs record request headers (if
they do, the `authorization` header must be excluded or the key moved); which internal
tables D1 creates; the implementing session re-reads the platform
documentation first and corrects this item if it differs. The agent has no Cloudflare
access: deploys, secrets and key issue are Jesse's steps or need a token he provides. Whether a
Cloudflare token can be limited to named Workers or databases is also unverified; the
plan assumes it cannot.

**The deploy credential.** A Cloudflare token that can deploy the Worker or import a
database can replace the Scripture every consumer receives, so it gets the same care
as the mint. Two routes, Jesse's choice (Decision 27):

- **(a) Recommended: no token in GitHub.** `service.yml` runs tests only. Deploy and
  import are run from Jesse's machine with the runbook's script, which refuses a
  database without the completion row (13.5) and prints the identity it deployed.
- **(b) Token in GitHub, fenced.** Two environments, `service-staging` and
  `service-production`, each with a deployment-branch policy of `main` only and
  Jesse as required reviewer; the token is an environment secret in those two
  environments and nowhere else (not a repository or organisation secret). **The
  service then lives in a Cloudflare account of its own**, holding nothing but the
  service's Workers and databases, and the token is limited to that account. This
  plan does not assume a token can be limited to named Workers or databases inside
  an account (as far as is known, Workers and D1 permissions apply to a whole
  account; not verified here), so in a shared account the token could redeploy
  Maskil's Worker and replace its database, and route (b) is not offered there.
  A separate account also rules out the service binding of "Option to check at
  build". The deploy job is the only job that
  names the environment, pins its actions by commit, and never runs on
  `pull_request` or `pull_request_target`.

Either way `service.yml` and the deploy script are in CODEOWNERS (Item 1), and the
token is never printed, logged or written to an artifact.

---

## Item 14. The consumer contract and the app rollouts

**Tier:** High (what people in crisis actually see is decided in the apps).

**Goal.** Each app shows the engine's answers the way the contract requires: help first
for a care response, context instead of bare verses, an honest label on word matches,
and the required credits. Each app adopts only what fits it.

**Deliverable.**

1. **Contract text.** `docs/CONSUMERS.md` and `docs/implementation-plan.md` §5 rewritten
   around the service and the new fields. Today's contract already requires a
   crisis-resource card for the pastoral-crisis categories and a quick-exit design for
   domestic violence (`docs/CONSUMERS.md:157-163`, `docs/implementation-plan.md:386-392`);
   nothing here narrows that. An app that shows search results MUST:
   (a) show a crisis-resource card above the results **whenever the outcome carries
   `care`, for every category in `care.categories`** (the same rule as Item 5,
   deliverable 11), with the contract's per-category text, and provide the quick-exit
   control specified below;
   (b) render the passage range (context), not a bare verse, for reviewed results;
   (c) show the honest label for the response's `notice` (`no-reviewed-passage`,
   `lead-not-reviewed`, `no-results`; `COPY DRAFT`, Item 6); (d) show a reviewed mark only when `reviewed` is true, and show each result's reason labels **verbatim, never summarised** (today's contract allows "a summary"; a label such as "Not a Bible quotation: …" must reach the reader as written);
   (e) render the attribution block; (f) never present healing passages as a guarantee;
   (g) fetch display text in its own licensed translation by reference where it does
   not show WEB; (h) **show no rows of its own for a free-text search until the
   engine's care decision for that search is known, and none if the engine call fails
   or times out** (an app-side phrase match must not put verses under a crisis
   sentence the engine would have answered with care passages); (i) **never record the
   wording of a search whose response carries `care`, or whose engine call failed or
   is still unknown** (the field to test is `sensitive`, Item 5, which every care
   response carries; the field does not exist below engine 0.15.0, so an app records
   nothing at all when the outcome's engine version is below 0.15.0, unless it runs
   the public `isSensitive` itself); (j) an app that shows a `mentions` entry with a
   `noteClass` shows that class's label ("Not a Bible quotation", "Often
   misquoted") with it. An app SHOULD also render `Reason.note` beside its label
   (Item 12's longer note on a saying that is not Scripture; the label alone already
   says so). An app that shows `quotation: { found: false }` MUST word it as this exact wording not being found in the named editions; it SHOULD show `quotation: { found: false }` (Item 12, Release C) in
   plain words naming the editions searched, and never as "not in the Bible": the
   field says only that those wordings were not found in those editions. A checklist
   version is `docs/consumer-checklist.md`.
   **Quick exit, specified.** Today's contract says only that the domestic-violence
   surface "should honour quick-exit design". The contract now defines it, as rulings
   rows on sheet B (label `COPY DRAFT`: "Leave quickly"): the control is shown with
   every care card; one activation, with no confirmation, (1) clears the search
   field, the results, the card and any panel state holding the query, (2) on web
   replaces the current history entry with a neutral address Jesse names on the sheet
   (proposed: the app's own home screen with the panel closed), so the Back button
   does not return to the search, and removes the query from any URL, storage or
   in-memory history the app keeps. In Maskil this is a **router replace inside the
   app, not a page unload**: the song screen registers a `beforeunload` guard whenever it is
   ready, which acts unless durability is `'saved'` (`app/src/app/song/[id].tsx:2939-2948`), and a full navigation
   would raise the browser's "Leave site?" dialog, which breaks one-activation exit
   and risks unsaved song edits; the in-app replace triggers no dialog and the song
   keeps saving, (3) on native closes the panel to the app's neutral home
   screen and clears the same state, and (4) records nothing. It is reachable by
   keyboard (Escape pressed twice within a second also triggers it on web, only while a
   care card is shown, since the editor uses Escape itself) and by a screen reader, with a label that does not name abuse.
2. **Rulings, not silent changes.** Any change to the card's text or numbers, the text
   for a new category (Item 5 may add `despair`), and ratifying the attribution wording
   (open item J49) are numbered rows on sheet B for Jesse. Until answered, the card
   shows the contract's current United States text (`docs/CONSUMERS.md:160-162`)
   followed by one neutral line, "If you are outside the United States, contact your
   local emergency number or a local crisis line." (`COPY DRAFT`). Version 1 detects no
   region: Maskil's Scripture path reads none today, and guessing wrong is worse than
   the neutral line.
3. **Maskil, in Maskil PRs under a plan file in the Maskil repo that Jesse approves
   there.** **Maskil shows no crisis card and has no quick-exit today** (RESEARCH §6; a
   search of `app/src` and `content-service/src` finds neither), although the contract
   has required them. They are **built** here, not kept. Steps:
   (i) pin 0.14.1 in `content-service`, delete `patches/`, the `postinstall` hook, the
   `patch-package` dependency and `engine-patch.test.ts`; pin the engine dependency in
   `app/package.json` to the same version (it is used:
   `app/src/scripture/songResearch.ts:1` imports `createEngine`).
   (i-b) **Give Maskil the Release A data, and each train's.** Pinning the engine
   changes no answer by itself: Maskil serves its own database, which holds the
   v0.14.0 data, so without this step the crisis fixes and the wrong-Scripture batch
   would not reach the only production app until Release B. After staging exists
   (below) and with 0.14.1 already live from step (i), the Release A artifact (schema
   10) is imported into a **new** database `maskil-scripture-<fingerprint12>` with
   Item 13's import script, the binding is switched in that deploy, and the previous
   database is kept; rollback is the previous deploy and binding (0.14.1 reads schema
   9 and 10, so both directions work). It is never an in-place re-import, and never
   done before step (i) is live, because the 0.14.0 engine refuses schema 10. The
   same procedure is repeated for Train 1 (trains after Release B are schema 11 and
   follow step (iii)'s import instead) until Maskil forwards; after step (iv) the service carries new artifacts and step (iv-b) keeps the rollback copy level with it. This
   brings staging and Item 13's import script forward to Release A; neither needs
   the service to be live. Release notes (4.6) say in words on which date Maskil
   began serving each release. The pre-deploy `import_complete` check of step (iii)
   applies here too. Old databases are not kept for ever: the Maskil runbook keeps
   the current and the previous one plus a period Jesse names, then deletes older
   ones (Item 13's runbook has the same rule; Cloudflare's database-count limit is
   not verified).
   (ii) Gate the panel's early local rows (`app/src/components/ScripturePanel.tsx:444-474`,
   `shownEarly`) on the engine's answer per MUST (h), with two designed states:
   **pending** shows the status line "Searching Scripture…" and no rows; **failed or
   timed out** (12 s, `contentApi.ts:6`) shows "Scripture search is unavailable right
   now." with a Retry control and no local rows for free text (`COPY DRAFT` both). A
   typed reference is parsed locally and still opens at once in both states. The cost,
   accepted in decision 13: during an engine outage an exact-phrase search that works
   today shows the unavailable message instead of local rows.
   (iii) After Release B: pin 0.15.0 in `content-service` and move it to a schema-11
   database in the same deploy (without both, the new UI would ship inactive).
   **The live database is never overwritten.** Maskil has one Scripture database
   today (`content-service/wrangler.jsonc`: binding `SCRIPTURE_DB` → `maskil-scripture`),
   re-imported in place by `scripts/export-d1-sql.ts`, whose hard-coded table list
   (`:11-40`) has none of Item 5's care tables. Engine 0.15.0 refuses a schema-11
   database without them (5.8) and 0.14.1 opens only schemas 9 and 10 (3.7), so an
   in-place import would either take the panel down or leave the previous deploy
   unable to read the data. Instead the schema-11 artifact is imported into a **new**
   D1 database with Item 13's import script (which refuses a non-empty target, takes
   its table list and counts from the mint's `content.counts.json`, so the care
   tables are included by construction, and verifies counts and `import_complete`);
   the same deploy switches the `SCRIPTURE_DB` binding to it; the previous database
   is kept untouched. Rollback is the previous Worker version with the previous
   binding, which reads the previous database. The **scripture** profile of `scripts/export-d1-sql.ts` is retired
   or delegated to that script in the same PR; its **language** profile (`LANGUAGE_DB`,
   `:38-45`, `:160-170`) is kept unchanged. Maskil's deploy for this step runs a
   pre-deploy check that refuses unless the target database holds an
   `import_complete` row matching the pinned artifact (Item 13's check, reused), so a
   cut-off import cannot be put live by a mistaken deploy.
   **Staging comes first, and does not exist today.** `content-service/wrangler.jsonc`
   has one Worker (`maskil-content-api`) and no staging environment. **Before step (i)**, so that engine 0.14.1's new statement shapes and probes meet real D1 on staging before production (they are otherwise proved only on local D1),
   in its own Maskil PR, Jesse (the Cloudflare account is his) creates `env.staging`:
   Worker `maskil-content-api-staging`, its own `SCRIPTURE_DB` seeded from the
   artifact production serves that day with the current export script (so the
   rollback rehearsal starts from a production-shaped database), its own
   `LANGUAGE_DB`, and `ALLOWED_ORIGINS` listing exactly one stable staging origin (a fixed branch alias or a local web build; no wildcard, since the origin check is an exact match and preview URLs change per deploy) for a staging web build pointed at it by
   `EXPO_PUBLIC_MASKIL_CONTENT_API_URL` (`app/src/contentApi.ts:1-4`). Lines 14.3b
   and 14.4, and Item 13's staging burst on Maskil's route, run there. If Item 13's script
   does not exist yet when this step is built, the step waits for it (it is small
   and has no dependency on the service being live). Then: build the card and the quick-exit control; render the honest
   label and the attribution; stop stripping the new fields (`care`, `reviewed`,
   `notice`, attribution) in `scripture/remoteRepository.ts:129-137` and the
   `DiscoveredPassage` type in `scripture/songResearch.ts`; `discover()` returns an
   object (`results`, `care`, `notice`, `sensitive`) instead of a bare list, so a care
   response with zero results is not mistaken for "nothing found" and cannot fall
   through to local rows (today it returns `[]` for any non-discovery kind,
   `remoteRepository.ts:130`); keep the 12-result cap. Until Maskil
   forwards to the service, its Worker adds the attribution block itself from the
   `ATTRIBUTIONS.md` shipped in the engine package (the package ships `dist` only today, `engine/package.json:28-30`; Item 13's PR adds the generated file to `files` with a pack test).
   (iv) After Item 13: add a per-client-IP limit to Maskil's `research` route (Item 13,
   deliverable 4), then forward `research` to the service. The cut-over happens **at
   one identity**: the service is bound to the same engine version and artifact that
   Maskil's Worker serves that day, so before and after must be equal.
   (iv-b) **While Maskil's own engine copy is the rollback target** (the period of
   Item 13's order paragraph), each later train and release the service takes is
   also imported into a new Maskil database with the binding switch of step (iii),
   and `content-service`'s engine pin moves in the same deploy when the release
   needs it (Release C: 0.16.0 with the schema-12 database, since 0.15.0 opens only
   schema 11). The step ends with the Maskil PR that removes the engine call.
   (v) **Native Maskil** (this step moves `app/package.json` to engine 0.15.0 or later and bundles the release's `care-triggers.json`, checked against the descriptor's sha256 at build) has no engine call: its free-text searches go straight to
   local exact-phrase rows (`ScripturePanel.tsx:488-495`; `contentRuntime.native.ts`
   has no `discover`), and the text does contain crisis wording verbatim ("take my
   life" is in Psalm 56:6). Proposed, as a sheet B row for Jesse (decision 18): native
   imports the engine's pure care matcher from the engine's **public** entry and the
   `care-triggers.json` asset that the mint attaches from Release B. Both are built
   and tested by Item 5 (its "Public export" deliverable and line 5.12), not here;
   the `/internal` entry carries no stability promise (`engine/src/internal.ts:1-18`)
   and is not used by apps; when it matches, native shows the card and **no phrase
   rows**. That is the engine's own matcher and list at a pinned version, not a copy
   that can drift. If Jesse declines, MUST (h) names native phrase search as an
   exemption with that ruling recorded, and the risk stated.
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

**Touches.** In Maskil also `app/__tests__/engine-artifact-admission.test.ts` (expects `'0.14.0'`) and `app/src/scripture/contentArtifact.ts` (`ENGINE_CONTENT_SCHEMA_VERSION = '9'`): both move with steps (i) and (v), and because that suite skips unless `MASKIL_ENGINE_ARTIFACT_DIR` is set, each step's PR records a run of it against the release artifact. This repo: `docs/CONSUMERS.md`, `docs/implementation-plan.md` §5,
`docs/consumer-checklist.md`, sheet B rows (documents only; the matcher export and
the `care-triggers.json` asset are Item 5's). Maskil: `content-service/`
(`package.json`, `patches/`, route limit, tests),
`app/src/components/ScripturePanel.tsx` and its tests,
`app/src/scripture/remoteRepository.ts`, `app/src/scripture/songResearch.ts`,
`app/src/contentApi.ts`, `app/package.json`, new card and quick-exit components,
`content-service/wrangler.jsonc` (binding, `env.staging`), `content-service/scripts/export-d1-sql.ts`,
a pre-deploy check script, staging settings on Jesse's Cloudflare account.
Versed and Setlist: plan files only.

**Depends on.** Release A for step 3(i) and 3(ii); Items 5 and 6 for 3(iii); Item 13
for 3(iv); Item 13's import script (not the live service) for 3(i-b) and 3(iii), so
that script and Maskil staging are built beside Release A. The Maskil
steps run in the order staging, (i), (i-b), (ii), (iii), (iv), (iv-b), with (v) (native) any time after (iii): care is adopted on Maskil's own engine
copy before forwarding, and Item 13's rollback paragraph says the same. **Affects.** The three apps.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 14.1 | The contract lists each MUST with the response field that triggers it, and the checklist can be ticked per app. | The two documents | cloud | PASS |
| 14.2 | Maskil component tests with mocked engine responses prove: a care response of any category, including one with zero results, always renders the card (contract text plus the neutral line) and the quick-exit control above the results, and no local rows; activating quick exit once clears the field, results, card and stored query, replaces the location with the neutral address (web: the router's replace is called, no history entry holds the query, and with song durability `'saving'` no unload happens and no dialog appears; native: the panel closes to the home screen), and makes no telemetry or network call carrying the query; it works by keyboard; a pending call renders the status line and no rows; a failed or timed-out call renders the unavailable message with Retry and no local rows for free text; a typed reference opens in every state; a `no-reviewed-passage` response renders the honest label; the attribution renders; no telemetry call is made for a `sensitive`, failed or pending response (`sensitive` is the wider set, and includes every care response). On the native path (if decision 18 is yes) a crisis sentence renders the card and no phrase rows, using the public matcher and asset that Item 5's line 5.12 proves. | Maskil test suite (`app`: `npm test -- --ci`) | CI (Maskil) | PASS |
| 14.3a | Maskil serves Release A's data: on staging, then production, the schema-10 import into a new database passes the count and `import_complete` checks, the binding is switched, the first-person crisis fixtures of Item 4a lead with their care passages through Maskil's own route, and rolling back to the previous deploy and binding answers from the untouched v0.14.0 database. The same is recorded for Train 1. | Import log; response captures; rollback log in the Maskil PR | staging, Jesse | RELEASE |
| 14.3 | In Maskil `content-service`, `npm ci && npm run typecheck && npm test` pass with 0.14.1 pinned and the patch, hook, dependency and patch test removed. | Command output in the Maskil PR | cloud | PASS |
| 14.3b | Maskil staging exists (`env.staging`, its own Worker and databases, seeded from production's artifact). On it, step (iii)'s deploy: the pre-deploy check refuses a database without `import_complete`; the schema-11 import into a new database passes the count and `import_complete` checks (care tables present); the panel answers a topic search and a care search; rolling back to the previous deploy and binding answers the same topic search from the untouched previous database. | Import log; screenshots; rollback log in the Maskil PR | staging, Jesse | RELEASE |
| 14.4 | On Maskil staging (as 14.3b), with the service bound to the identity Maskil's Worker serves: four searches (a first-person crisis sentence, a word-match search, a topic search, a reference) look right, and for 50 fixed queries the forwarded response equals Maskil's own Worker's response (the attribution block included, since before forwarding Maskil's Worker adds it itself from the same file). | Screenshots; response diff | staging, Jesse | RELEASE |
| 14.5 | Versed and Setlist each have a plan file Jesse has approved or declined. | The plan files and his answer | Jesse | RELEASE |
| 14.6 | The card's numbers and wording, the neutral line, the quick-exit label, behaviour and neutral address, and the native ruling (decision 18) have Jesse's answer. | Sheet B rows | Jesse | RELEASE |

**Critic focus.**

- A care response in Maskil can never appear without the help card, and local rows can
  never appear under a crisis sentence, on web or native.
- The card and quick-exit are built, not assumed; the contract's existing requirement
  is not narrowed. Quick exit has defined, tested behaviour: after it, nothing on the
  screen, in history or in storage shows what was searched.
- Waiting and failure are designed states, and a typed reference always opens.
- Nothing the apps do well today is weakened (Versed's classifier and offline
  behaviour).
- No crisis wording is recorded, including on failure.
- Translation rights: the service sends references and WEB text; apps supply their own
  licensed text.

**Tests and rollback.** Each Maskil step is its own PR and deploy; rollback is its
previous deploy. For step (iii) that means the previous Worker version **and** the
previous database binding; the previous database is never written to, so the claim
holds (14.3b proves it on staging).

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
2. **Admission.**
   - A key whose engine response carries `care` is admitted as a care key.
   - Any other key is admitted only when the engine's response to that exact key has
     `confidence: strong`, a lead that is a reviewed pairing, and (for a concept label
     and for every alias key whose target is a concept) a lead whose concept is the
     key's own or the alias's target.
   Keys that fail are listed in the build report and left out. (Measured on v0.14.0 by
   a critic: 72 of 288 concept labels do not lead with their own pack, 18 with another
   pack and 54 with a row that is no anchor; they would otherwise ship as reviewed
   answers.)
3. **No misquote keys.** A key whose rows come from the `misquotes` source is left out
   of the pack: the pack stores references and sources but no reason label, so an
   offline reader would show the saying as a reviewed answer without "Not a Bible
   quotation". A build test asserts no such key is in the pack.
3b. **Content per key: reviewed rows only.** The engine's rows for the key **that have
   `reviewed: true`**, in the engine's order, up to 10 references (up to 25 for a care
   key), no Scripture text, each with its sources; a word match is never stored, even
   when the engine lists it among the first ten (177 of 216 own-pack labels have one
   there today). Results shared by many keys are stored once in a result table. Roles
   are added from Release C.
4. **Care.** The pack carries no care list and makes no care decision of its own. Each key also stores the engine's `sensitive` value, so an offline app can apply the never-record rule from a pack hit. For
   **every** key whose engine response carries `care` or a `notice` (Item 4a's sayings
   and variants, and labels the list flags, such as "Grief and loss"), it stores the
   engine's exact `care` object and `notice` with the passages. A miss in the pack is
   **never** "no help needed": `docs/CONSUMERS.md` says an offline app keeps its own
   classifier and card, and treats a pack miss as "not in the offline list".
5. **Lookup, in this order.** (a) Normalise with the engine's `normalizedPhrase` rule
   exactly (specified in prose in `docs/CONSUMERS.md`). The engine's care matcher
   normalises a little differently (it keeps punctuation and strips only two
   apostrophe forms), so a reader **misses** on any input containing `‘`, `‛` or `ʼ`,
   and the vectors include such inputs expecting a miss. (b) Equality against a key
   (care keys included): if found, answer. (c) If the input contains an `abstain`
   phrase: miss. (d) Strip one leading `name` or `topic` frame phrase (the longest that matches;
   frame phrases are stored in the header already normalised); answer only
   where the remaining text equals a key that is **not a care key**, is of a kind the
   header says that frame applies to, and is marked `framed` for that frame. (e)
   Otherwise miss. No stemming, no ranking.
   - **Why a framed care key is always a miss.** Several topic frames are first-person
     ("help me with", "i need a verse about"). The engine answers a care match in a
     first-person query in the personal voice, with care passages only (Item 5); the
     entry stored for the bare key was cut from the topic-voice answer. Returning it
     would show an offline person in crisis the passages the engine withholds. A miss
     sends the app to its own classifier and card (deliverable 4).
   - **`framed` is decided by the engine, per key and frame.** At the mint, for every
     non-care key and every frame that applies to its kind, the generator runs the
     engine on the framed input. The key is marked `framed` for that frame only when
     the engine's response carries no `care`, and its `reviewed: true` rows (in order,
     to the stored length) and `notice` equal the stored entry. So step (d) can only
     return what the engine itself returns for that exact input.
6. **The header** carries what a reader needs so that nothing is hard-coded: the
   identity, the normalisation version (the tokenizer version), each key's kind and
   its `framed` frame ids, the `name`, `topic` and `abstain` frame phrases with an id
   each, and the map `frameAppliesTo` (frame kind to key kinds). A reader refuses a normalisation
   version it does not know.
7. **Vectors.** `reviewed-pack.vectors.json`: 500 inputs, each with the **pack answer**
   it must produce: either the stored entry (references, `care`, `notice`) or `miss`.
   The generator applies the admission rule and the lookup order above, and then, **for
   every vector the pack answers, runs the engine on that exact input** and fails the
   build unless the stored references, `care` and `notice` equal the engine's reviewed
   rows, care object and notice for it. Framed parity is therefore checked against the
   engine, not against the generator's own logic. The set includes one framed care
   key per care category, at least one of them under a first-person frame, each
   expected to miss. At least 100 vectors
   are inputs the engine answers but the pack must miss (extra words, word matches,
   containment the pack does not do), and the set includes framed forms, abstain
   inputs, care keys, a care key that contains an abstain phrase, and non-ASCII and
   curly-apostrophe inputs.
8. **Release.** In `mint-artifact.yml`: the artifact is built, the pack is generated
   from that artifact, the pack's sha256 and byte size are written into
   `content-artifact.json`, and then both are attested. A pack over 1 MB **fails the
   mint** (no key is dropped silently). So that a sound data train is not surprised by
   it, the build report warns from 800 KB, and the remedy is named: lower the reviewed
   per-key reference cap (`pack.maxRefsPerKey` in `eval/budgets.json`, 10 by default)
   in a PR, which shortens every non-care entry evenly; care entries are not
   shortened. The encoding is compact from the start (verse ids as integers, source
   and frame ids as small integers, reference lists shared in one table); if the key
   table itself outgrows the limit after later trains, raising the limit or splitting
   the file is an engineering ruling recorded in that train's PR. The verification is a script,
   `.github/scripts/verify-pack.mjs`, with a unit test; `release.yml` and
   `release-integrity.mjs` call it. The pack is attached to the release and not
   committed to the repo.

**Touches.** `build:release-assets` (Item 5's standing rule: the asset and its descriptor hash are produced there and reproduced by the gauntlet), `pipeline/src/buildReviewedPack.ts`, `artifacts/content-artifact.json`
(descriptor fields), `.github/workflows/mint-artifact.yml`,
`.github/workflows/release.yml`, `.github/scripts/verify-pack.mjs`,
`release-integrity.mjs`, `docs/CONSUMERS.md` (the offline section; Item 14 owns the
rest of that file).

**Depends on.** Items 3, 5, 6, 8, 9 (most useful after Train 3); roles after Item 10.
**Affects.** Item 14 (contract text); Versed and Maskil native, if Jesse wants it
there.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 15.1 | The pack is under 1 MB, contains no Scripture text, and names the identity it was cut from. | Build test | CI | PASS |
| 15.2 | Every key in the pack meets the admission rule on the same identity; its references equal the engine's `reviewed: true` rows in order; its `care` and `notice` equal the engine's; no stored row lacks `reviewed`; rejected keys are listed. | Parity test; build report | CI | PASS |
| 15.3 | A reference reader of under 100 lines passes all 500 vectors, including the abstain, miss, must-miss and framed-care-key cases, and refuses a pack with an unknown normalisation version. For every vector the pack answers, the build has compared the answer with the engine's response to that same input, and for every key marked `framed` with the engine's response to the framed input. A framed input whose remainder is a care key misses, under every frame. | Test; generator's engine comparison in the build | CI | PASS |
| 15.4 | Every key whose engine response carries `care` is in the pack with the engine's `care` object and care passages (the label "Grief and loss" among them); the contract text states that a miss is not a safety decision. | Vectors; document | CI | PASS |
| 15.5 | The pack's digest in the descriptor matches the attached file; `verify-pack.mjs` fails on a mismatch and on a pack over 1 MB. | Script unit test | CI | PASS |

**Critic focus.**

- No stemming or scoring; the pack cannot disagree with the engine.
- It never presents an unreviewed or wrong-pack result as reviewed: only rows the
  engine marks reviewed are stored.
- Whatever the engine flags as care, the pack flags too, and the pack never answers
  in a voice the engine would not use for that input: a framed crisis search is a
  miss, never the bare key's topic-voice passages.
- An offline app cannot read a pack miss as "safe".
- It cannot go stale silently: the identity is inside the file and it is attested.

**Tests and rollback.** Build tests above. Rollback: a PR that removes the asset from `build:release-assets` and its fields from the descriptor, and `verify-pack.mjs` from `release.yml`, followed by a re-mint; this is the reverse rule for any release asset (Item 5's standing rule).

**Not fixed here.** Offline free-text search.

---

## What this plan does not do, said once

- It does not make the engine understand wording nobody wrote down. Unseen paraphrases
  stay word matches, labelled as such.
- It does not index copyrighted translations.
- It does not ship September's approved cross-reference phrase labels: the lean build
  (Item 3) leaves that table empty, and the feature returns only with a later full
  build and its own item.
- It does not collect real searches. The demand list is written from stand-ins
  (topic lists, Versed's strings, fresh-session writers) because no query log exists.
  The repo's approved way to learn real failing searches is the gap-mining loop
  (`docs/telemetry-and-gap-mining.md`): its engine half is built, and its consumer
  half (a consent screen and transport in an app) was left for a later phase and is
  in no item here. Decision 23 puts that choice to Jesse: schedule the consumer half
  in Maskil web after Release B, when `sensitive` exists to keep crisis wording out,
  or leave it deferred. Until it exists, promise 2 is measured on stand-ins, and the
  plan says so wherever it reports a demand figure.
- It does not replace Jesse's review. Recounted after critic round 3: about 63 to 95 hours of
  his review across the sheets (Item 4: 4 to 6; Items 5, 7, 8 on sheet B: 12 to 17,
  now including the not-to-show review and per-entry care concepts;
  Item 9: 27 to 42; Items 10, 11, 12 on sheet C: 20 to 30, most of it central roles and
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
17. Treat OpenBible as part of the Nave's and Torrey lineage (it was seeded from
    Nave's), so it never counts as a second witness beside them. This means the sources
    in hand are one lineage and "agreement" stays 0 or 1 until an independent source is
    admitted. **Recommended: yes.**
18. Maskil's native apps use the engine's own care matcher and an exported list to show
    the help card and hide phrase rows under a crisis sentence. **Recommended: yes.**
19. Add a `despair` care category (self-worth, being a burden, "God hates me") beside
    the existing ones, and move the depression entries into it. **Recommended: yes;
    the entries are yours to rule on sheet B.**
20. Guard the hidden half of the demand list with a GitHub environment that needs your
    approval for each scoring run (about a minute per pull request), and classify that
    half in one throwaway session that writes no data. This also needs three settings
    only you can make: an Actions event policy allowing `pull_request_target` for the
    one file `demand-eval.yml` (GitHub blocks that trigger in public repositories
    since 2 December 2026), a branch policy on the environment (`main`, `release-*`),
    and a ruleset on those branches that restricts pushes and the creation of any
    `release-*` branch to you (so you create each integration branch; the release
    checklist says so). **Recommended: yes.**
21. Quick exit: one tap clears the search and leaves to a neutral screen you name, with
    nothing left in history. **Recommended: yes; the label and the screen are yours on
    sheet B.**

22. Amend covenant 4 ("One tokenizer") with one sentence admitting `exactWords`, the
    word splitter that exact-word lookup and quotation matching need to agree with the
    full-text index (Item 11, deliverable 7). December raised this as its sheet row
    B12. Without it Items 11 and 12 cannot be built as specified. **Recommended: yes.**
23. Real searches: build the consent screen and transport for the approved gap-mining
    loop in Maskil web after Release B (a Maskil plan file, your go-ahead there), so
    later trains are steered by what people actually typed and failed to find, never
    recording a sensitive search. **Recommended: yes, as a Maskil plan after Release
    B; until then the plan measures on stand-ins and says so.**
24. Maskil gets each release's data when it ships (step 3(i-b): a new database per
    release, binding switch, rollback kept), not only at Release B. It brings Maskil
    staging forward to Release A. **Recommended: yes.** If no, Release A's notes say
    that Maskil users do not have the crisis fixes yet.
25. Repository settings only you can make for Item 1: mark `plan-lints` a required
    check and turn on code-owner review for `main` and `release-*`. If the hosted
    service's rate rules need a paid Cloudflare plan (Item 13), that cost is yours to
    accept. **Recommended: yes.**
26. Item 12 (quotation and "not in the Bible") used its review rounds without a pass;
    its last fix is written and the whole-plan reviewers judged the label sound, but
    they then found two more faults in the same part (a "not found" answer on
    doctrine and suffering questions), fixed in the text and not yet item-reviewed.
    Allow one more item review of it before it is built. **Recommended: yes.**
27. How the hosted service is deployed (Item 13). (a) From your machine only, with no
    Cloudflare token stored in GitHub; (b) from GitHub through two protected
    environments that only `main` can use, with you approving each deploy; this route
    needs the service in a Cloudflare account of its own, because a token in a shared
    account could also change Maskil. **Recommended: (a)** until deploys are frequent
    enough to be a burden.
28. From Release C, a self-hosted copy of the database that is missing a Bible edition
    still answers, says in `identity` which edition is missing, and is outside the
    ordering promise (covenant 2); the hosted service and Maskil refuse such a copy.
    **Recommended: yes.** If no, the engine refuses to open it at all.