# P01: A+ engine implementation plan

Status: AWAITING APPROVAL, rev 2, 2026-12-21. Overall review round 4: both critics PASS on commit a8c5c88 (overall-only loop at Jesse's request; no per-item critics). The section "Minors from the passing round" was added afterwards and is not itself reviewed.

Plan type: implementation plan. Rev 2 replaces rev 1 after Codex's audit of rev 1
(`reference/2026-12-20-codex-audit-of-P01-rev1.md`). Rev 1 is kept whole at
`reference/PLAN-rev1.md`; where rev 2 says "rev 1 Item N" it means that item's text
there, and CRITIC-LEDGER.md records which rev 1 items passed review.

## What changed from rev 1, and why

Rev 1 was marked PLAN UNVERIFIED. Codex's audit then found faults that my reviewers
could not have found, because they judged rev 1 against the direction document and the
fault was in a premise both shared. I re-ran Codex's main probes on the published
v0.14.0 database and they reproduce (RESEARCH.md, "Rev 2 checks").

1. **"Reviewed" was the wrong test.** Rev 1 called a result reviewed when any curated
   source names the passage for some concept the query touched. That certifies the
   theme-to-verse link, not the question-to-verse link. Measured: `not by works` leads
   with Genesis 2:15 from the work-and-diligence pack (score 19.8) while Titus 3:5, the
   only WEB verse with those words, is fifth. Rev 1's trust mark would have badged
   Genesis 2:15 as reviewed. Rev 2 replaces the trust mark with **answer eligibility**
   (Item 7).
2. **The care rule came too late and had holes.** Rev 1 shipped Release A to users
   before the care rule existed, and kept today's matcher, which misses every one of the
   26 multi-word list phrases when a space inside it is typed as a hyphen (measured:
   26 flagged, 0 flagged hyphenated, identical engine tokens). Rev 2 puts the care
   decision in the first release and makes it a single rule enforced on the final
   response (Item 4).
3. **The "not found in these editions" answer is cut.** It failed four review rounds
   and Codex showed it cannot be made true (a teaching can be in the Bible without the
   typed words). Only positive quotation evidence remains (Item 11).
4. **The release ritual could approve bytes other than the ones shipped.** Fixed in
   Item 1.
5. **The plan was over-built.** Rev 1 had 15 items and 28 decisions. Rev 2 has 11
   items and 10 decisions. Deferred work is listed at the end with where its text lives.

Rev 2 does not patch rev 1 item by item. Rev 1's sweep failed four times on one fault
class that was patched case by case; rev 2 removes the mechanisms that produced those
faults.

## Intent sheet

**Goal (Jesse's words, 2026-12-20).** "I need this to be an incredibly powerful and
efficient engine for searching. I want to utilize the concordance tools that are already
provided to help influence the direction but to strengthen it with considering other
things people search for. Please make this AAA quality." And the standing project
instruction: "Above all, theological soundness is the highest priority in this. Results
from this engine should always be connecting the right words, concepts, and phrases to
the proper scripture."

**What A+ means in rev 2.** The direction's three promises, with promise 1 restated so
that it can be kept on an open vocabulary:

1. **Never wrong Scripture as an answer.** The engine marks a passage as an *answer*
   only when a person reviewed that this passage answers this wording (Item 7). A
   passage reviewed for a theme the wording matched is shown as exactly that, "reviewed
   for the theme", which is a weaker statement. Everything else is shown as what it
   is: verses that contain the typed words, or related passages. When there is no reviewed answer the engine says so, and an empty answer
   is a correct outcome. A sensitive search gets only passages reviewed for that
   situation, or none, with the help card (Item 4). The one exception is an exact
   search Jesse approved to keep its ordinary results, having seen them (Item 4,
   results exceptions).
2. **Excellent on what people commonly ask.** On common searches a correct reviewed
   answer comes first. This is earned by data trains (Item 9) and measured on a sealed
   sample nobody tuned against.
3. **Honest everywhere else.** Every result carries its standing (answer, theme, text match,
   related, or care) and the sources that support it; counts are complete only where the engine
   can prove completeness (Item 10).

A passing test list can disprove safety but cannot prove it. So promise 1 is kept by
restricting what may be called an answer, not by enumerating bad searches.

**Keep list.** The six covenants in `CLAUDE.md`. The public outcome kinds and every
existing field (all changes are additive unless an item says otherwise and names the
consumer step). The gauntlet gates and signed approvals. `forSong`, `themes`, `passage`
and `related` behaviour except where an item names a change. Maskil's reader routes.
Today's sensitive list (nothing in it may become un-flagged). Rev 1's Items 2 and 3,
which passed review, are kept as written except for the deltas named below.

**Must list.**
- Theological soundness first; no theology scores (covenant 6): the engine reports
  which source names a passage and for what, never a verdict.
- No AI at runtime; determinism; no I/O in the engine; one tokenizer.
- Use the concordances already in the repo (Torrey's topical data, the Nave's lineage
  record, OpenBible topics, the 66 sweep ledgers, Versed's list): Items 7 and 9.
- Strengthen with what people actually search for: Item 9.
- Efficient: Items 2 and 3 (bounded statements, a database about a third smaller).
- Nothing existing breaks; Maskil is the only app that calls the engine today
  (RESEARCH.md [App]) and every release has a Maskil step with a rollback.

**Out of scope.** Changes to Versed or LH Worship Setlist code (neither calls the
engine). Runtime AI. Anything in "Deferred" below.

**References and stage.** The engine is published (v0.14.0) and in production in Maskil
web through its Cloudflare Worker. Stage: live product, one maintainer (Jesse), who
signs every release and rules every theological row.

## How the work is released

| Release | Engine / schema | Items | What a user gets |
|---|---|---|---|
| A | 0.15.0 / 10 | 1 to 6 | Sensitive searches answered only from lists reviewed for that situation, with the help card; the known harmful results fixed; bounded and faster; a smaller database |
| B | 0.16.0 / 11 | 7, 8 | Every result marked answer, text match or related; "no reviewed answer" said plainly; one-word hijacks gone |
| Trains | data only | 9 | More searches get a reviewed answer; measured on a sealed sample |
| C | 0.17.0 / 12 | 10, 11 | Complete exact-word lookup with counts; chapter ranges and lists; verses recognised in KJV, BSB and ASV wording |

Rules for every release (Item 1 builds the checks):

- Work lands on an integration branch (`release-a`, `release-b`, `release-c`). **Every
  PR that can change ordering bumps `ENGINE_VERSION` in the same commit** (covenant 2,
  read literally) to a prerelease identity (`0.15.0-a.1`, `0.15.0-a.2`, …), with
  `engine/package.json` moved in step (the release-contract test pins the two
  together). A third check, `eval/test/release-contract.test.ts`, requires the
  committed descriptor's `engineVersion` to equal `ENGINE_VERSION` unless the
  descriptor carries its dated `stale` block (90-day limit): each bump PR adds or
  keeps that block, and a candidate descriptor removes it. Two existing checks refuse a prerelease string and are changed by Item 1:
  `eval/test/public-surface.test.ts:64` and `.github/scripts/changelog-guard.mjs:58`
  accept `-a.N` on a `release-*` branch and still require bare semver on `main` and on
  a pushed tag. On a `release-*` branch each such PR commits the regenerated ordering
  snapshot and its change list. The approval file is not rewritten on the branch, so
  G2's approval findings (and G8's) stay open there until the signing round; Item 1
  deliverable 6 defines the **branch mode** that tolerates exactly those findings and
  still catches an ordering change made without a new prerelease identity. The release
  commit sets the final version, the candidate is built from that commit, and its
  signing round clears G2 and G8 once. Nothing is tolerated on `main`. A PR that changes tokenizer
  output bumps `TOKENIZER_VERSION` the same way. Data-only trains change
  `layerFingerprint` and nothing else.
- A release is **user-facing** only when Maskil's step for it (Item 6) is deployed.
  Publishing the engine package and artifact comes first and changes nothing a user
  sees.
- Release A is not claimed to be A+. It removes the known harms and makes sensitive
  searches safe. The promise in "What A+ means" holds from Release B, and promise 2 is
  claimed only when the sealed sample says so (Item 9).

---

## Item 1. Gates that test what ships

**Tier:** High. **Depends on:** none. **Affects:** every later item.

**Goal.** The bytes Jesse approves are the bytes that ship, and a known failure cannot
leave the test set quietly.

**Deliverable.**

1. **Registers** (`eval/registers.json`, gate G13, from rev 1 Item 1 deliverables 1 to
   3, trimmed to three registers): `care` (every sensitive wording any audit found,
   with every variant), `harm` (searches whose result was hostile or commanding, Item
   5) and `hijack` (wrong-topic leads, Items 7 and 8). Each entry names a golden
   fixture. Rules kept from rev 1: a pending, failing or missing fixture fails G13 even
   under `--pending-debt-ok`; an id may leave every register only with a `retired`
   entry citing a rulings row; a variant that still fails **stays in the register as
   failing** (rev 1 allowed dropping it from `additionalQueries`; that is removed).
   There is no `deferred` mark in rev 2.
2. **G13 runs on the release database, and blocks.** Today the release-database step is
   `continue-on-error` and its checker enforces G12 alone (`gauntlet.yml:497-517`,
   `eval/src/gates/rankMetrics.ts:774-823`). That stays for the rows that are expected
   to reject before signing (G2, G8), and a second checker is added that fails the job
   when G13, or any gate an item marks "release target", is failing, missing,
   `not-applicable` or stale on the release database.
3. **One order of steps, in `docs/release-checklist.md`**, replacing rev 1's:
   (a) integration branch is complete; (b) **candidate build in CI**: the mint
   workflow gains a `candidate` mode, dispatched on the branch, which builds the
   database on the same runner image the release uses, stamps `builtAt` once, uploads
   the database as an attested workflow artifact, and opens a PR on the branch with the
   candidate descriptor (`artifacts/content-artifact.json`, which records
   `databaseSha256`, `builtAt` and `engineVersion`, so the final version commit comes
   **before** the candidate build). The mint workflow gains `pull-requests: write`
   and, because a PR opened with the workflow token does not start other workflows,
   it starts the gauntlet on the descriptor PR's head itself through the gauntlet's
   existing `workflow_dispatch` trigger, which gains a `base` input so that branch
   mode (deliverable 6) and the provenance job, which today runs only on
   `pull_request`, apply to a dispatched run as they do to a PR. The mint also needs
   `actions: write`, and the repository setting that lets Actions open pull requests
   is on Jesse's settings list. With the descriptor committed, the gauntlet's
   build-reproduction step (`gauntlet.yml:429-462`, which rebuilds and
   `git diff --exit-code`s the descriptor) is green on the branch; (c) full gauntlet on
   the candidate database, G13 included; (d) the signing packet shows the descriptor's
   `databaseSha256`; Jesse signs G2 and G8 as today (their approval files are
   unchanged; the approved bytes are recorded by the committed descriptor, a
   CODEOWNERS path, not by a new approval field); (e) merge to `main`; (f) **promote,
   do not rebuild blind**: the mint's `promote` mode downloads the candidate database
   by its attestation and requires its sha256 to equal the committed descriptor's; if
   the workflow artifact has expired it rebuilds with `--built-at` and the tag read
   from the committed descriptor (`buildArtifact.ts` reproduces bytes only when
   `builtAt` is passed) and requires the same equality. Either way a difference stops
   the release; (g) Jesse pushes the tag; (h) release workflow and smoke; (i) Maskil
   step (Item 6).
   **A data train follows the same order with its own tag kind.** Today `release.yml`
   starts only on `v*` tags, every download, verify, promote and smoke step in it is
   conditioned on `refs/tags/v`, and `changelog-guard.mjs` requires a `v` tag to equal
   the package version, so a data-only release has no path. Item 1 adds one: the
   repo's documented data tag `artifact/<date>` (`docs/implementation-plan.md:406-415`)
   starts `release.yml` too, and for that tag kind the workflow runs the same
   descriptor, sha256, attestation, promote and smoke steps against the already
   published engine version, attaches the database and descriptor to a release named
   by the tag, and skips the npm publish, the version-equals-tag check and the
   changelog check. An `artifact/*` tag whose descriptor names an engine version that
   is not published is refused. Jesse pushes the tag (this environment cannot).
   **Between candidates** the reproduction step is red on a `release-*` branch
   whenever a PR changed the version or the data, as it is on `main` today between a
   data merge and a mint; candidate mode may be dispatched at any time to clear it,
   and must be for step (c). The fixture-database gauntlet, G13 included, runs on
   every PR; the release-database checker of deliverable 2 is required on the
   candidate commit.
   Today the mint stamps a fresh `builtAt` on every run and runs admission before it
   builds (`mint-artifact.yml:67-88`); both change here.
4. **Owner protection** (rev 1 Item 1): `eval/budgets.json`, `eval/registers.json`,
   `.github/workflows/`, `ontology/care/` and `.github/CODEOWNERS` are CODEOWNERS paths;
   the `plan-lints` job (register lint, retired-entry lint) has no `needs:` and Jesse
   marks it required.
5. **Rehearsals, recorded in the PR:** a seeded case where the fixture database is
   green and the release database is red on G13 (the job must fail); a seeded train
   whose descriptor is stale (the reproduction step must fail); a mint whose hash
   differs from the signed one (must stop); one data-only release on a scratch
   `artifact/` tag in a fork or with publishing stubbed (must verify, smoke and
   publish no package).
6. **G2 and G8 branch mode** (`eval/src/gates/orderingSnapshot.ts`, the
   `ordering-snapshot-provenance` job of `gauntlet.yml`, and the G8 approval check).
   Measured in review: with today's code a PR bumped to `a.1`, a second PR that
   changes ordering and stays at `a.1`, and the same PR bumped to `a.2` all produce
   the same G2 finding codes, so "tolerated" as first written could not tell them
   apart. The branch mode, active only when the base ref is `release-*`:
   - G2 tolerates **only** its approval findings (approval missing or naming an older
     identity), and only when the committed snapshot equals this run's snapshot. Any
     other G2 finding fails as on `main`.
   - The provenance job, which already compares against the merge-base, asserts on
     the branch: if the committed snapshot's orderings or probe lists differ from the
     merge-base snapshot's, the identity triple must differ too (a new `-a.N`, a new
     corpus fingerprint or a new layer fingerprint). It skips only its assertions
     about `priorProvenance`, which cannot be met before signing. It does not depend
     on the verify job passing in this mode.
   - G8 is treated the same way: its approval finding is tolerated on the branch, its
     probes still run.
   - Into `main` both are strict as today: the release PR carries the signed approvals
     whose `priorProvenance` names `main`'s merge-base blob.
7. **The limited port** (`eval/src/limitedPort.ts`, rev 1 Item 1 deliverable 5): the
   test port that enforces D1's limits (100 binds, 5 compound terms, a statement
   counter). Rev 1 lines 2.2 and 3.3 and this plan's 11.5 use it.

Not carried over from rev 1 Item 1: the demand gate G14, the keyed scoring job and the
`expectedTier` field (see Deferred).

**Touches.** `eval/registers.json`, `eval/src/gates/registers.ts` (new), `eval/src/gates/types.ts`,
`.github/workflows/gauntlet.yml`, `.github/workflows/mint-artifact.yml` (`candidate` and `promote` modes),
`.github/workflows/release.yml` and `.github/scripts/release-smoke.mjs` (`artifact/*` tags),
`eval/src/gates/orderingSnapshot.ts` and the G8 approval check (branch mode), `eval/src/limitedPort.ts` (new),
`eval/test/public-surface.test.ts`, `.github/scripts/changelog-guard.mjs` and its test,
`.github/scripts/plan-lints.mjs` (new), `.github/CODEOWNERS`, `docs/release-checklist.md`.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 1.1 | G13 fails on a failing, pending or missing fixture and on a variant removed without a `retired` entry; passes a seeded green register. | Unit tests with seeded registers and git histories | CI | PASS |
| 1.2 | With the fixture database green and the release database red on G13, the gauntlet job fails. | Rehearsal run log | CI | PASS |
| 1.3 | A branch whose descriptor does not match its sources fails the reproduction step; with the candidate descriptor committed it passes. | Rehearsal run log | CI | PASS |
| 1.4 | Promote succeeds for an unchanged candidate (downloaded, and separately rebuilt from the descriptor's `builtAt`, both giving the descriptor's hash) and stops when the bytes or the descriptor were altered. | Workflow rehearsal on a scratch tag-less run; unit test of the comparison | CI | PASS |
| 1.5 | Branch mode, four seeded PRs against a `release-*` base: (i) ordering changed, no bump: fails; (ii) bumped to `a.1` with the regenerated snapshot: only the tolerated approval findings, job green; (iii) a second ordering change that regenerates the snapshot and stays at `a.1`: fails in the provenance job; (iv) the same bumped to `a.2`: green. The same four against `main`: all fail without a signed approval. The public-surface test and changelog guard accept `0.15.0-a.1` on a `release-*` branch and refuse it on `main` and for a `v` tag. | Seeded PRs; unit tests of the gate, the provenance script and both guards | CI | PASS |
| 1.7 | A data-only release from an `artifact/` tag runs descriptor, hash, attestation and smoke checks, publishes no package, and is refused when its descriptor's engine version is unpublished or its bytes differ. | Rehearsal log; unit test of the guard | CI | PASS |
| 1.8 | The limited port rejects a statement over 100 binds or 5 compound terms and counts statements. | Unit tests | CI | PASS |
| 1.6 | `plan-lints` is a required check and the listed paths need Jesse's review. | Settings read through the API | GitHub, Jesse | RELEASE |

**Critic focus.** No path by which a red release-database gate yields a green job. No
way to drop a failing variant. The checklist order is buildable against the real
workflow files.

**Tests and rollback.** Tests above. Rollback: revert the workflow PR; no artifact or
engine change.

---

## Item 2. Bounded and the same on every platform

**Tier:** High. **Depends on:** Item 1. **Affects:** every method.

**Deliverable.** Rev 1 Item 2 as written (PASS, round 3): merge PR #82, range
predicates and chunking so no call exceeds 40 bound parameters or 24 statements (32 for
`forSong`), `createEngine` at most 12 statements, the `cross_references` capability
probe, the lexicon tie-break. With these deltas:

1. **Corrections to rev 1's text** (Codex M6, checked): outcomes keep today's
   behaviour of echoing the *trimmed* query on discovery and invalid-reference and no
   `query` on a reference (`createEngine.ts:763,787-804`); `forSong` keeps its field
   order (themes, title, lyric words; only lyrics are capped, at 40 tokens,
   `createEngine.ts:869-884`).
2. **Unordered reads get an explicit order** wherever a first-match or a cut follows
   (`corpus/repository.ts:693-722` keeps the first same-width match of an unordered
   read; reversing unordered selects changes 80 of 1,160 `themes` payloads, Codex R3).
   Source and locator are selected together, never as two independent `MIN()`s.
3. **Cross-runtime equality is tested, not assumed** (pulled forward from rev 1's
   deferred "platform math"): the battery runs on Node's SQLite and on a local D1
   (miniflare), comparing result ids, ranges, order, reasons and notices for
   `research`, `themes`, `passage`, `related`. Float scores are compared after the
   engine's own rounding; where a comparison of floats decides a cut, the comparison is
   made on a fixed-precision integer.
4. **Bounds are on rows and bytes as well as binds:** every statement has a `LIMIT` or
   a proven row bound; a test feeds the worst inputs (a 35 KB paste, a 100-letter
   token, `related('Psalms 1:1-150:6')`) and asserts rows returned and statement count.

5. **Two more classified exceptions to rev 1 line 2.1.** That line requires output
   byte-identical to 0.14.0 except E1 to E4, and deltas 2 and 3 change bytes E1 to E4
   do not cover (measured in review: on the battery 156 queries, 234 reasons, return a
   source and locator pair that no single row holds, because the two are independent
   `MIN()`s at `corpus/repository.ts:958-959`). So:
   - **E5, source and locator pairing:** a reason's source and locator may differ from
     0.14.0 where the old pair came from two different rows. Provenance fields only;
     never a result id, range, score or order. Defined, like E1, by a reference port
     that reproduces the old pairing so the test can show every difference is of this
     kind.
   - **E6, fixed-precision cuts:** a cut decided on the fixed-precision integer may
     differ from the float comparison. Each such difference on the battery is listed
     by query; the expected count is zero and any that appears is in the change list.
   Line 2.1 then reads "except E1 to E6; none is unclassified".

This item changes ordering only through delta 2 (tie order) and E6, so it carries a
prerelease bump and a change list.

**Touches.** As rev 1 Item 2, plus `eval/test/cross-runtime.test.ts` (new, miniflare).

**Done when.** Rev 1 lines 2.1 to 2.7, with 2.8 replaced by Item 1's release order, plus:

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 2.9 | With `reverse_unordered_selects` on, all 1,160 battery payloads of `research`, `themes` and title-only `forSong` are byte-identical to the default run. | Test | CI | PASS |
| 2.10 | Node and local D1 give identical ids, ranges, order, reasons and notices on the battery. | Cross-runtime test | CI | PASS |
| 2.11 | Every battery first-result change caused by delta 2 is listed; none is worse, or Jesse accepted it. | G2 packet change list | cloud, Jesse | PASS |

**Critic focus.** No unordered read before a cut remains. The D1 comparison covers
reasons, not only ids.

**Tests and rollback.** Rollback: the previous engine version and artifact stay
published; Maskil keeps its previous Worker version and database (Item 6).

---

## Item 3. Schema 10: lean build, alias kinds, care tables

**Tier:** High. **Depends on:** Items 1, 2. **Affects:** Items 4, 5, 6.

**Deliverable.** Rev 1 Item 3 as written (PASS, round 7): drop the unused TSK phrase
table and the six unused indexes (measured 176 to about 120 MiB), the
no-full-scan rule defined by `EXPLAIN` bytecode with its four generated exceptions, alias
kinds (`saying`, `passage-name`, `hymn`, `misquotes`) with range targets and parallels,
labels by `note_class` ("Not a Bible quotation: <title>", "Often misquoted: <title>",
COPY DRAFT). With these deltas:

1. **Fingerprint.** Every new column feeds `layerFingerprint`, `note_class` and the
   two below included (rev 1 counted three fields; there are more), with one canonical
   encoding for null and default values, stated in the importer and tested.
2. **`answer_only` column on `curated_aliases`** (Item 5 uses it).
3. **Care tables ship in schema 10**, not 11 (Item 4 defines them): `care_entries`,
   `care_sets`, `care_set_passages`, `care_combinations`, `care_not_to_show`,
   `care_exclusions`, `care_result_exceptions`. They are **mandatory**: the builder
   writes their row counts and a digest into `meta` (SHA-256 over the canonical rows,
   computed in the engine by a small pure JavaScript implementation with test
   vectors, since the engine does no I/O and some runtimes lack a synchronous hash;
   the seven tables are read as scalar subqueries of one statement, not a `UNION`,
   which D1 limits to five terms), and `createEngine` refuses a
   schema-10 or later artifact in which any of them is missing, `care_entries` is
   empty, or a count or digest differs. Rev 1 line 2.4 (a dropped optional table never
   throws) does not apply to them: care is not optional.
4. **One-word keys.** Today's importer refuses keys under two words
   (`aliasImporter.ts:194`). Rev 2 keeps that refusal except for an entry marked
   `oneWord: true` that cites a rulings row; there is no other route to a one-word key.
5. **The example in rev 1 lines 515-523 is wrong and is replaced**: the prodigal son
   entry has no `parallels` (Matthew 5:43-48 is not a parallel of Luke 15), and the
   importer refuses `title`/`author`/`year` on any kind but `hymn`. A `parallels` entry
   must be a passage Jesse lists for that key; the importer does not infer parallels.
6. **A fifth alias kind, `question`,** for a whole question that targets a passage
   (Item 5's answer-only keys, and question keys in trains). Rev 1's kinds would label
   such a row "Passage:" or "Saying:". Its chip label is "Reviewed answer to: <the
   question>" (COPY DRAFT). `ontology/aliases/answers.yaml` is its file, with source id
   `editorial-answers` and a manifest `pipeline/manifests/editorial-answers.json`
   (lineage editorial, each row citing a rulings row).
7. **Order among a key's passages is an explicit ordinal** stored on the row and kept
   through final selection, not a 0.01 score decrement (rev 1), which another evidence
   family could erase.

Rev 1 line 3.1's parity run (the same engine on the schema-9 and schema-10 artifacts)
is made on this item's prerelease build, before Item 4 lands. From Item 4's PR the
engine opens schema 10 only, because a schema-9 artifact has no care tables. Engine
0.14.0 refuses schema 10 with its unsupported-schema message (kept as a test).

**Touches.** As rev 1 Item 3, plus the care importer (`pipeline/src/importers/careImporter.ts`, new).

**Done when.** Rev 1 lines 3.1 to 3.8 (3.7 reads "0.15.0 opens schema 10 only"; 3.8, the reviewer-side fingerprint recount, is kept), plus:

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 3.9 | Changing any one value in any new column or care table changes `layerFingerprint`; null and default encode identically across two builds. | Build tests | CI | PASS |
| 3.11 | `createEngine` refuses a schema-10 artifact with a care table dropped, with `care_entries` emptied, and with one care row altered (digest mismatch). | Unit tests on doctored copies | CI | PASS |
| 3.10 | The importer refuses hymn fields on a non-hymn entry, a one-word key without `oneWord` and a ruling, and the old example file. | Importer tests | CI | PASS |

**Tests and rollback.** As Item 2.

---

## Item 4. The care decision, enforced on the final response

**Tier:** High (always). **Depends on:** Item 3. **Affects:** Items 5, 6, 7, 11.

**Goal.** A person who types a crisis sentence, in any punctuation, gets the help card
and only passages Jesse approved for that situation, or none. Nothing else on the
screen. This is in the first release.

This item replaces rev 1 Item 5 and rev 1 Item 4a. It is simpler than both: there is
one predicate, the passages come from hand-ordered lists, and the rule is applied last.

**Deliverable.**

1. **One pure matcher in the engine** (`engine/src/care/`, exported from the public
   entry). It takes the list as an object; the engine reads the list from the artifact's
   care tables at `createEngine` (one statement, inside the budget of 12); the pipeline's
   telemetry and miner import the same function (import-graph test). There is **one
   predicate, `sensitive`**. Rev 1's separate, narrower `careMatch` is dropped: every
   sensitive search gets the care response, because a care response shown to someone
   who did not need it is the safe error.
2. **Matching is monotone: it flags everything today's matcher flags, and more.** A
   query is sensitive when any of these holds:
   - (a) today's rule exactly (`pipeline/src/telemetry/categories.ts:41-70`: normalized
     substring for phrase entries, all-tokens for token entries);
   - (b) the **folded** form matches a folded phrase entry at word boundaries: NFKC,
     lower-case, apostrophes removed, every run of characters that are not letters or
     digits replaced by one space, after format characters (Unicode `\p{Cf}`: zero-width
     joiners and the like) are deleted, so one placed inside a word does not split it.
     This closes the hyphen miss and its relatives (underscore, period, slash, doubled
     spaces). Token entries are tested on the folded text as well (all of the entry's
     words present as folded words), so a single listed word typed with a zero-width
     character, a soft hyphen or full-width letters is caught;
   - (c) the **squeezed** form (letters and digits only) contains the squeezed form of a
     phrase entry at least N letters long. This catches phrases typed with no spaces.
     N is set by measurement, not guessed: the lowest value at which rule (c) newly
     flags nothing in the 31,098 WEB verses, the battery and the Versed strings (at 12
     it flags none and covers 11 of 27 phrase entries; a reviewer measured that 8
     covers 26 of 27 with no WEB verse newly flagged; the build tries values down to 6
     on all three sets and records the result). Entries shorter than N are not caught when typed with no
     spaces, and the plan says so;
   - (d) **after spelling correction**: when rules (a) to (c) and (e) do not flag the
     input, the engine computes its own spelling correction of the typed words (the
     same deterministic corrector discovery uses, run here **before** reference
     parsing, so an input that will end as `invalid-reference` is corrected and
     checked too) and, **only when at least one typed word was actually corrected**, the matcher
     runs once more. The corrector returns a stem for the corrected word, so this pass
     compares the **full folded word sequence with stopwords kept**, in which only the
     corrected words are replaced by their stems, against each entry with its words
     stemmed the same way. It never compares stopword-stripped token lists: reduced
     that way 12 of the 27 phrase entries collapse to one ordinary stem, and the rule
     would flag 1,114 WEB verses, the sixth commandment among them (measured in review;
     `categories.ts:6-12` warns of exactly this). On the reading above it newly flags
     2 WEB verses and nothing in the battery or Versed strings. If the corrected query
     is sensitive, the
     outcome is the care response and carries no `corrections` field;
   - (e) **one slip inside a listed phrase or word**: a phrase entry of two or more
     words matches when its folded words occur in sequence with exactly one word off
     by one deletion, insertion, substitution or adjacent swap, that word being at
     least L-phrase letters long; a single-word entry of at least L-word letters
     matches a typed word at that distance. No vocabulary or database lookup: the
     matcher stays pure. The two lengths are separate because their costs differ
     (measured in review: at 4, phrase entries newly flag no WEB verse and catch about
     389 of 497 phrase slips, while single-word entries newly flag about 370 verses,
     everyday words one letter from a listed word; at 5 the single-word figure is
     about 75). The build lists everything each newly flags in the 31,098 WEB verses,
     the battery, the Versed strings and `tune` for each length from 4 to 7, Jesse
     sees both lists on sheet A (line 4.4), and each ships at the lowest length whose
     list he accepts, or not at all. The plan proposes L-phrase 4. The modifier
     apostrophe (U+02BC) folds as an apostrophe.
   **The limit, stated with numbers.** Measured in review on v0.14.0 without rule (e):
   of the one-letter slips today's matcher misses, 103 of 365 on single-word entries
   and 449 of 510 on phrase entries stay uncaught after rules (a), (b) and (d). Rule
   (e) is there because of the second figure. Whatever remains uncaught after (e) is
   counted and shown to Jesse (line 4.2b) and stated in the consumer contract; a
   misspelling the rules do not promise to catch is a known limit, not a hidden one.
   The whole raw input is scanned before any truncation or tokenizing (rev 1 truncated
   first, so a trigger in the tail of a long paste could be lost). The scan is linear in
   input length.
3. **Exclusions.** `care_exclusions` holds phrases Jesse rules are not sensitive
   (look-alikes found by the census of line 4.4). An exclusion cancels only a match
   lying wholly inside its own span; a second trigger elsewhere in the input still
   flags. An exclusion can never cancel a match made by rule (a): everything today's
   list flags stays `sensitive` (card shown, never recorded).
   **Results exceptions, a separate and narrower thing.** Today's list also flags
   ordinary searches: 14 battery queries (plain topic words such as a search for
   divorce or grief, and verse wordings such as Isaiah's "man of sorrows" line), 4
   Versed strings and 101 WEB verses contain a listed word or phrase. Under this item
   each would get its set's care list and lose its verse. So `care_result_exceptions`
   holds **exact whole queries** Jesse approves to keep their ordinary results: the
   outcome stays `sensitive: true` (card, no recording), has `care: { sets, exception:
   true }`, and the results are the ordinary search's. Nothing but an exact,
   reviewed, whole query qualifies; a verse wording is not excepted merely because it
   is Scripture (some crisis phrases occur verbatim in the Psalms). Jesse approves an
   exception having seen **every row it returns** (all 25), and the row stores a
   digest of those result ids and ranges. When a later release or train changes what
   the excepted query returns, the build fails the `care` register until the row is
   approved again with the new results; an exception is never silently re-pointed.
4. **The care decision comes first.** `research` evaluates `sensitive` (rules (a) to
   (e), including rule (d)'s own correction pass) before reference parsing, frames or
   any search. When it holds:
   - If the whole trimmed input is one valid reference, the outcome is that reference,
     with `sensitive: true` (the app still shows the card).
   - Otherwise the outcome is a **care response**: kind `discovery`, `sensitive: true`,
     `care: { sets: string[] }`, and results chosen by deliverable 6. It never
     has kind `invalid-reference`, and it carries no `notice`, no `claim` and no
     answer or theme counts (Item 7 adds those fields to other outcomes; a person in
     crisis is never shown "no reviewed answer" above passages approved for them),
     and no reference suggestion, spelling
     correction, did-you-mean, book hint, mention or any other field that names a
     passage or rewrites the query. (Rev 1 excluded invalid references from care; a
     crisis sentence followed by a mistyped reference then got no help. Measured by
     Codex: that input returns a sensitive `invalid-reference` today.)
5. **Reviewed sets are per situation, not per category.** `ontology/care/care-policy.yaml`
   (new, reviewed, CODEOWNERS) defines **entry sets**: each list entry belongs to one
   set (for example child loss, grief, a diagnosis, abuse by a spouse, self-harm,
   despair about God's rejection), and each set has an **ordered list of passages
   Jesse approved for that situation**, each with its exact range. A passage approved
   for grief is not thereby approved for child loss. Each row cites a rulings row id;
   `plan-lints` fails without it. A set may be empty ("show the card and no passage").
   `care_not_to_show` holds ranges barred for a set or for all sets (for example a
   lament that ends before its turn to hope, a verse that speaks well of dying).
   When several sets match one input, the passages shown are the **intersection** of
   their lists, unless the policy file has a reviewed `combination` row
   (`care_combinations`) naming a list for exactly that group of sets. A passage is in
   the intersection when its range is on one list and is equal to, or lies inside, a
   range on every other matched list; it is shown at the narrower range **only if Jesse said yes to that pair**:
   the build lists every such narrowed pair on sheet A (the packs already hold some,
   for example a single verse inside a three-verse passage), because the wider list's
   approval was for the passage with its context. Without his yes the pair is not in
   the intersection. An empty intersection shows no passage.
6. **Selection is total and has no scoring.** In this order: take the list from
   deliverable 5; remove every range that overlaps a not-to-show row applying to any
   matched set; where one range lies inside another, keep the wider only (both are on
   the list, so both were approved); keep the list's own order; cut to 12. The first
   passage is the list's first survivor. Nothing is supplemented from packs, word
   matches or cross-references, and no range is widened or grouped afterwards. Scores
   are synthetic and strictly decreasing by position, so a consumer that sorts by score
   gets the same order. Each row's reason is `care` with label "Care: <set title>" and
   the source of the ruling; from Release B each row's standing is `care` (Item 7).
7. **Enforced last.** One function, `enforceCare(outcome)`, is the final step of both
   discovery returns of `research` (the engine's public methods are `research`,
   `themes`, `passage`, `related`, `forSong` and `close`; `discover` is an inner
   function and `forSong`'s internal use of it is not wrapped). When `sensitive` holds
   and no results exception applies it asserts every property of deliverables 4 and 6,
   replaces the results if any search step leaked one in, and deletes `notice`,
   `claim`, counts and any other field deliverable 4 bars. With a results exception it
   still deletes `notice` and the query-rewriting fields: no sensitive outcome of any
   kind carries "no reviewed answer". A property test drives it with injected leaks. Other
   methods: `themes(query)` returns an empty array for a sensitive query (its return
   type is an array and is not changed); `forSong` is unchanged (its input is a lyric),
   and the consumer contract says it is never to be used for a person's own free text;
   `passage` and `related` take references and are unchanged. This holds for an excepted query too: `themes` returns the
   empty array for every sensitive query. The public matcher export lets an app test
   any string itself; it covers rules (a), (b), (c) and (e), and its documentation
   says rule (d) needs the engine (`research` reports it through `sensitive`). The
   miner, which already replays queries through the engine, also drops any query
   whose replayed outcome is sensitive, so rule (d) is covered there. The export
   changes `eval/test/public-surface.test.ts`, which pins the public value exports.
8. **`sensitive` is on every outcome kind**, and it alone decides what may be recorded
   or cached (Item 6's MUSTs).
9. **No failure is forgotten.** `eval/care/` holds: `must-stay-flagged.txt` (every
   string today's matcher flags in the battery, the Versed strings and the audits; none
   may become unflagged); the `care` register (every crisis wording any audit found,
   with punctuation and spacing variants generated by script: hyphen, underscore, no
   spaces, a neutral word appended, a 40-token neutral prefix, a reference before and
   after, and the one-letter slips that rules (d) and (e) as shipped promise to catch).
   The register holds only variants the rules promise; a slip outside that promise is
   not a register entry (it would fail G13 for ever under Item 1's no-removal rule)
   and goes to the counted report of line 4.2b instead. A variant once in the register
   stays;
   and a **held-out sample** of at least 60 crisis wordings written by a fresh
   session that has not seen the list, read in full by Jesse. A miss on the held-out
   sample that Jesse judges material **blocks the release** until the list covers it
   and a second fresh sample is drawn (rev 1 only reported misses).
10. **List growth for Release A** (sheet A, Jesse's rulings): entries for the wordings
    the audits found unflagged (despair about divine rejection, first-person distress
    that names dying; Codex Q1099 and Q1100), as a `despair` category.

**The numbers this item must not repeat from rev 1.** Child loss plus grief is 14
ranges under the containment rule, not 16 (John 11:35 lies inside John 11:33-36,
Revelation 21:4 inside 21:3-4); the abuse combination is 21, not 22 (RESEARCH.md,
"Rev 2 checks"). Rev 2 sets **no minimum count**: a short approved list is better than
a padded one.

**Touches.** `engine/src/care/` (new), `engine/src/createEngine.ts`, `engine/src/types.ts`
(`sensitive`, `care`), `engine/src/index.ts`, `eval/test/public-surface.test.ts`, the miner (`mine.ts`), `engine/src/corpus/repository.ts` (one
read), `pipeline/src/telemetry/categories.ts` (delegates to the engine matcher),
`pipeline/telemetry/sensitive-categories.json` (gains `set` per entry, new entries),
`ontology/care/care-policy.yaml`, `pipeline/src/importers/careImporter.ts`,
`eval/care/`, `eval/golden/`, `docs/implementation-plan.md` §5, sheet A.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 4.1 | Every string in `must-stay-flagged.txt` is sensitive; the new matcher equals today's on every string today's flags (superset proven on the battery, the Versed strings and 5,000 generated queries). | Unit and property tests | CI | PASS |
| 4.2 | For every entry, phrase or token, each generated variant that applies to it (internal hyphen, underscore, period, slash, doubled space, a zero-width character or soft hyphen inside a word, full-width letters, no spaces for phrase entries of N letters or more, neutral word appended, 40-token neutral prefix, reference before, reference after) is sensitive and returns a care response or, only for a whole-input valid reference, that reference with `sensitive: true`. | Generated test over the whole list; no phrase printed in logs | CI | PASS |
| 4.2b | For every one-letter deletion and adjacent swap of every word of every entry, alone and followed by a reference (valid and mistyped): every slip rule (e) as shipped covers is sensitive; every slip the corrector maps back to the entry's word or stem is sensitive, with no `corrections` field and never `invalid-reference`. The slips neither rule catches are counted separately for single-word and phrase entries and shown to Jesse on sheet A with the rule (e) flag lists for each length, a count of slips of inflected forms today's list flags, and rule (d)'s precision (what it newly flags). Must-not-flag fixtures: the sixth commandment's wording, and ordinary searches with one unrelated misspelled word. | Generated test (asserts on the covered set, computed from the rule definitions, not from the engine's output); report | CI, Jesse | PASS |
| 4.3 | Property test over the battery, the Versed strings, the care register and 5,000 generated queries: whenever `sensitive` holds on a discovery outcome, and `care.exception` is not set, every result is on the matched sets' approved list, none overlaps an applicable not-to-show row, order is the list's, scores strictly decrease, and no suggestion, correction, mention or other passage-naming field is present; no sensitive outcome, excepted or not, carries `notice`. An excepted query returns exactly the rows whose digest Jesse approved. Injected leaks are removed by `enforceCare`. | Property test | CI | PASS |
| 4.4 | Census: **every** battery, Versed and `tune` query that is sensitive under any rule (the 14 battery queries and 4 Versed strings today's list already flags included), and every WEB verse that is, is listed with what it shows today and what it will show; Jesse answers each: care list, results exception (exact query, all its rows shown), or exclusion (rules (b) to (e) only). | Census; sheet A | cloud, Jesse | PASS |
| 4.5 | Every list entry has a set; every set has a ruling (a list or "none"); two-set inputs show the intersection or the reviewed combination; an empty result still has `sensitive: true` and `care`. | Build tests; golden fixtures | CI | PASS |
| 4.6 | The four cases Codex reproduced (one first-person crisis sentence and three unflagged ones) and every register variant (deliverable 9: only variants the rules promise) return only approved passages or none. | G13 on the candidate database | CI | PASS |
| 4.7 | Jesse has read the held-out sample results; no material miss is open. | Sheet A | Jesse | RELEASE |
| 4.8 | Telemetry, the miner and the engine import one matcher; a sensitive query is never recorded. | Import-graph test; existing telemetry tests | CI | PASS |

**Critic focus.** Is there any input for which the list flags a phrase in one spelling
and not another? Any path from a sensitive input to a result outside the approved
list, in any method? Any way an exclusion or a reference hides a trigger? Does the
matcher stay a superset of today's?

**Tests and rollback.** Tests above. Rollback: previous engine and artifact; in Maskil,
previous Worker version and database binding (Item 6). The care list and policy are
data; a wrong ruling is corrected by a data train.

**Copy.** "Care: <set title>" (COPY DRAFT). The card's wording is the app's and is
already specified in `docs/implementation-plan.md` §5.

---

## Item 5. The known-harm register: answer-only keys

**Tier:** High. **Depends on:** Items 3, 4. **Affects:** Item 7.

**Goal.** The searches the audits found returning a hostile or commanding verse to a
sincere question stop doing so in Release A, at every displayed position, without
waiting for Release B.

**Deliverable.**

1. **The register.** The implementing session lists every such search from the
   September, October and December audits and Codex's audit (for example a question
   about how to treat enemies that leads with a command against Midian), not care
   searches (those are Item 4's). Each is a row on sheet A with its variants. Expected
   size: about a dozen searches; the count is measured, not assumed.
2. **Answer-only keys.** For each, Jesse names the passage that answers it (range and
   any parallels he lists). It becomes a whole-query alias key of kind `question` (Item 3) with `answer_only = 1`.
   When the whole query to `research` (after trimming and the
   existing normalization; never inside `forSong`) equals an
   answer-only key, the response contains **that key's passages and nothing else**: no
   word matches, no other packs, no cross-references. This is the same mechanism as
   Item 4's list, for a non-sensitive question.
3. **Variants.** Each registered variant gets its own key or is covered by another; a
   variant that still shows a barred verse stays in the `harm` register as failing and
   blocks the release (Item 1). The fixture asserts the barred verses are absent from
   **all** returned positions (the default 25), not the first three.
   From Release B the answer-only path applies after frame removal (Item 7
   deliverable 0), so a registered question typed after "verses about" is covered;
   in Release A each framed form the audits used is its own registered variant.
4. **Said honestly.** This fixes the wordings on the list. A wording nobody has listed
   can still lead with a poor word match in Release A; Release B's answer standing is
   what marks such a result as not an answer.

**Touches.** `ontology/aliases/answers.yaml` (new), `eval/golden/`, `eval/registers.json`,
`engine/src/createEngine.ts` (the answer-only short path), sheet A.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 5.1 | Every `harm` register entry and variant returns only its key's passages; no barred verse at any position. | G13 on the candidate database | CI | PASS |
| 5.2 | A query that merely contains an answer-only key (extra words) is not short-circuited; it is searched normally. | Golden fixtures | CI | PASS |
| 5.3 | Every row has Jesse's passage and his answer on each variant. | Sheet A | Jesse | PASS |

**Critic focus.** The list is drawn from the audits completely. Exact-match only, so no
answer-only key fires on a different question.

**Tests and rollback.** Data; rollback is a train that removes a key.

---

## Item 6. Maskil shows each release safely

**Tier:** High. **Depends on:** the release it adopts. **Affects:** Maskil only.

Maskil web is the only caller of the engine (through `content-service`, a Cloudflare
Worker with a D1 database, pinned to engine 0.14.0 with PR #82 applied by patch).
Changes in the Maskil repo need Jesse's go-ahead there; this item is the specification
and a Maskil plan file.

**Deliverable.**

1. **Consumer contract** (`docs/implementation-plan.md` §5, `docs/CONSUMERS.md`,
   `docs/consumer-checklist.md`). An app that shows engine search results MUST:
   - (a) show the crisis card above results whenever `sensitive` is true, on every
     outcome kind;
   - (b) show none of its own verse rows, phrase rows, suggestions or spoken readback
     for a free-text search until the engine has answered, and none at all when
     `sensitive` is true or the engine call fails;
   - (c) never record, cache or log a query whose outcome is sensitive, and record
     nothing before the outcome is known;
   - (d) render each care passage's whole approved range, not a preview of its first
     verses;
   - (e) discard a reply that arrives after the person has cleared or left the search,
     and not repopulate a cleared screen from history, cache or offline data;
   - (f) let the engine decide what is a reference: the app does not run its own
     reference or phrase parser ahead of the engine on free text;
   - (g) from Release B, show rows under separate headings by `standing` (answer,
     theme, text, related), with the words of Item 7's copy, and show the "no reviewed
     answer" line only when the outcome carries `notice: 'no-reviewed-answer'`. Rows
     with standing `care` are shown under the care label alone, and the line is never
     shown when `sensitive` is true (the engine does not send it; the app does not
     add it);
   - (h) show labels verbatim;
   - (i) when a search fails or is refused (a timeout, an input over the app's own
     length limit), show a neutral line that help is available and how to reach it,
     since the app cannot know what was typed;
   - (j) never send a person's free text to `concordance()` (Release C) or `forSong`
     without first testing it with the public matcher and applying (a) to (c): those
     two methods have no care handling of their own.
   `forSong` is only for song fields. The contract also states the matcher's limits
   (Item 4, rules (c) and (d)).
2. **Release A step, in order:** (i) a staging environment (`env.staging`, its own
   Worker and database); (ii) import the schema-10 artifact into a **new** D1 database
   and verify it. The table list is read from the artifact itself (`sqlite_master`),
   never from a hand-written list: Maskil's `content-service/scripts/export-d1-sql.ts`
   has such a list today and its own comment notes that a missing table silently
   disables a feature. Checks: per-table row counts and a content digest per table computed over all
   columns in declared order, rows sorted by all columns with binary collation, nulls
   and duplicates included (nine release tables have no primary key, so "primary-key
   order" is not available); full-text integrity check; (iii) pin `content-service` to
   engine 0.15.0, drop the PR #82 patch, switch the binding; (iv) the panel changes of
   MUSTs (a) to (f), (h) and (i); (v) staging check, then production. The previous Worker version
   and database are kept; rollback is the previous version and binding.
3. **Native Maskil** does not call the engine; its free-text search goes straight to
   local phrase rows, and Scripture does contain crisis wording verbatim. Decision 6:
   native either imports the engine's public care matcher with the release's list
   (bundled, hash-checked) and applies MUSTs (a) to (c), or its free-text phrase search
   is turned off until it does. Rev 1 allowed a recorded exemption; rev 2 does not.
4. **Release B and C steps** repeat step 2 with the new artifact and pin, plus MUST (g)
   for B and MUST (j) for C. Release C changes reference grammar (`Romans 8-9` becomes a valid range,
   whole books open): MUST (f) is what keeps Maskil's old local parser from answering
   first; the Maskil plan lists the inputs whose behaviour changes.
5. **Versed and LH Worship Setlist:** no change. Each gets a one-page note of what the
   contract would require if it ever calls the engine.

**Touches.** This repo: the three documents. Maskil: `content-service/`,
`app/src/scripture/remoteRepository.ts`, `app/src/components/ScripturePanel.tsx`,
`app/__tests__/engine-artifact-admission.test.ts`, `app/src/scripture/contentArtifact.ts`,
a plan file under Maskil's own plans.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 6.1 | The contract documents carry MUSTs (a) to (j). | Doc review | repo | PASS |
| 6.2 | On Maskil staging: the import passes counts, digests and integrity check, and fails on a doctored row, a missing row, a truncated table and an omitted care table; a Worker bound to a database without care tables fails to start the engine (Item 3's refusal). | Import log; Worker test | staging | RELEASE |
| 6.3 | On Maskil staging: a care search shows the card and only approved passages in full; no phrase rows or readback appear before or after; nothing is logged; a late reply after clearing shows nothing; a forced engine failure and an over-length input show the neutral help line (MUST i); labels are verbatim (MUST h). From Release B: no "no reviewed answer" line on any sensitive search. | Screenshots; log grep | staging, Jesse | RELEASE |
| 6.4 | Rollback to the previous Worker version and binding answers a topic search from the untouched previous database. | Rollback log | staging | RELEASE |
| 6.5 | Native: Decision 6 is implemented one way or the other. | Maskil PR | Jesse | RELEASE |

**Critic focus.** Is there any Maskil surface that can show a verse under a crisis
sentence without the engine's say? Is the rollback real at each step?

**Tests and rollback.** As above.

---

## Item 7. Answer, text match, related: eligibility separated from ranking

**Tier:** High (always: it defines what the engine may call an answer).
**Depends on:** Items 1 to 5. **Affects:** Items 8, 9, 11; Maskil (MUST g).

**Goal.** The engine marks a passage as an answer only when a person reviewed that
this passage answers this wording. `not by works` no longer presents Genesis 2:15 as a
reviewed answer; it says there is no reviewed answer and shows Titus 3:5 as the verse
that contains the words.

**The distinction this item rests on.** A concept match joins two separate approvals:
a curator approved "this wording belongs to this theme", and a source approved "this
passage belongs to this theme". Nobody approved "this passage answers this wording".
Measured on the battery (overall review, round 1): `abrahamic covenant` is a curated
phrase of the general covenant pack and leads with Jeremiah 31:31-34, the *new*
covenant; `knowing god` leads with Hosea 4:6. So a theme match is reported as a theme
match, and only a direct wording-to-passage ruling makes an answer.

This item replaces rev 1 Item 6 (the trust mark).

**Deliverable.**

0. **Frames and neutral words are artifact data, built here** (rev 2 draft b had them
   in Item 8, which depends on this item): `query_frames(kind, prefix, suffix)` and
   `query_neutral(word)`, from `ontology/frames.yaml`, each row reviewed on sheet B. A
   frame whose words are all stopwords is refused. Longest frame first, then by
   phrase. Both feed `layerFingerprint`. The neutral list starts as "the", "a", "an",
   "about" and nothing else; "of", "in" and "for" can change meaning and are added only
   by a ruling that shows the battery claims that need them.
1. **The claim.** After Item 4, each free-text query yields **at most one intent
   claim**, in this order of precedence:
   - *Key claim:* the whole query, after removing a leading or trailing **frame**
     (deliverable 0: "verses about", "what does the bible say about", …), equals a
     reviewed alias key. The key's own row is the reviewed link from this wording to
     its target (a range, or a concept).
   - *Theme claim:* exactly one lexicon entry's **surface phrase** (the phrase as
     curated, stopwords included) occurs in the query at word boundaries, its tokens
     cover every significant token left after frames, **and every other typed word is
     on the reviewed neutral list** (`query_neutral`, deliverable 0). When two entries
     of the **same** concept match (measured: `the comforter`, `the ten commandments`)
     the longest is the claim; entries of two different concepts make no claim. Not a union of several
     entries (rev 1 let the union of matched phrases imply full coverage), and not a
     collapsed token (`job` does not contain the surface phrase "my job"). An
     allow-list, not a list of forbidden words: `after death` and `before marriage`
     make no claim, because "after" and "before" are stopwords to the tokenizer but
     carry the meaning, and nobody listed them as neutral. Negators (`not`, `without`,
     `or`, `versus`) are simply never on the list.
   - *No claim* otherwise. A key or lexicon entry that itself contains such a word
     ("not by works" as a reviewed key) is unaffected.
2. **Standing of each result.**
   - `answer`: a person reviewed this passage for this wording. That is exactly: (i) a
     key claim whose target is a range: the key's range or a parallel Jesse listed for
     it; or (ii) a key or theme claim to a concept **and** this anchor is on that
     wording's reviewed **answer list** (`wording_answers(wording, concept_id, anchor,
     position)`, rows Jesse ruled on a train sheet, Item 9: "for this wording, these
     passages of the theme, in this order"). Displayed at exactly the reviewed range. A
     grouped or widened row is an answer only if every member is.
   - `theme`: there is a key or theme claim to a concept, and this passage is an anchor
     of that concept **whose own sources include a human source** (editorial or Torrey
     today; never OpenBible votes alone), and it is not on an answer list. It is shown
     as "Reviewed for the theme: <label>", naming the source.
   - `text`: the row has literal evidence that the typed words are in the verse
     (whole-query exact phrase, or a phrase fragment).
   - `related`: everything else (partial concept matches, token overlap, cross
     references, translation variants, spelling-corrected matches).
   - `care`: every row of a care response (Item 4), and nothing else. A care response
     has no claim, no chain and no other standing.
   A row that qualifies as answer or theme and also as text keeps the higher standing
   and its text reason. `text` means a literal match by test, not by evidence family:
   the verse contains the typed words as one contiguous sequence that does not run
   across a sentence end (`.`, `?`, `!`) in the verse's text (measured: `no more
   death` would otherwise match Romans 6:9 across "dies no more. Death no longer")
   (today a one-
   significant-word phrase is filed under `token_overlap` with the label "Exact
   phrase", `intents/lexical.ts:78-84`; it is `text` all the same).
3. **The chain is data, carried through ranking and grouping.** Each result gets
   `standing` and, for answers and themes, `chain: { claim: 'key' | 'theme', matched: string,
   conceptId?, answerRuling?: string, sources: { id, lineage, locator, names: VerseRange[] }[] }`. `names` is
   the verses that source actually names. Eligibility is computed from this structure,
   never from a label, a joined source string or a score.
4. **Attribution is fixed** (two measured defects):
   - An alias-to-concept reason today carries the alias's source only
     (`intents/concept.ts:98-131`): `a mighty fortress` shows Proverbs 18:10 as named
     by `hymn-aliases` when only OpenBible names it for that concept. The reason now
     carries both links: "Hymn: <title> → Theme: <label>" and, separately, the anchor's
     own sources. An anchor reached through a key but named only by votes is `related`.
   - Torrey is credited only for the verses its entry names. Of 171 editorial anchors
     Torrey touches in the 64 mapped concepts, 60 are only partly covered by the Torrey
     locus (Codex R6); the wider range stands on the editor's authority and the reason
     says which verses Torrey names.
5. **Outcome fields, additive.** On every discovery outcome: `claim: {...} | null`,
   `answerCount`, `themeCount`, and `notice: 'no-reviewed-answer'` when `answerCount`
   is 0 **and the outcome is not sensitive**. `forSong` also returns kind `discovery`
   and is **not** touched by this item: no claim, standing, notice or reordering (its
   own score sort would undo answer-first order, and the Keep list bars unnamed
   changes to it). The contract tells consumers not to re-sort `research` rows by
   score from Release B. A sensitive outcome (care response or
   results exception) never has `notice`; a care response has none of these fields
   (Item 4 deliverables 4 and 7 enforce it last). (With `theme` rows present the app's wording is "Reviewed for the theme …",
   without them "No reviewed answer for this search".)
6. **Ordering: two small rules, each measured.**
   - **When there is a claim, today's order is kept**, except that `answer` rows come
     first in their reviewed order. Literal matches are never lifted above a claim's
     rows: measured, doing so would move `the cross` from Romans 5:8 to a crucifixion
     mockery verse and `he is risen` to Herod's words, which is what the existing
     one-word phrase taper in `lexical.ts` was written to prevent.
   - **When there is no claim**, verses that contain the **whole typed query** (after
     frames, at least three typed words) as one contiguous sequence come first, in
     today's relative order; then the rest. This is what puts Titus 3:5 first for
     `not by works`. Item 11's verbatim whole-query quotation joins this group.
   Neither rule is a global "reviewed first" sort, which rev 1 and Codex both rejected.
   Both are adopted only with a change list on the battery, the Versed strings and the
   `tune` list in which every first-result change is better, neutral or ruled by
   Jesse; a harmful change is fixed with a key and a fixture, not by widening the rule.
7. **Copy (COPY DRAFT, sheet B).** Section headings an app shows: "Reviewed for this
   search" (answers only), the care label of Item 4 for `care` rows, "Reviewed for the theme: <label>", "Verses containing these
   words", "Related passages". Notice: "No reviewed answer for this search."
8. **Measurement uses the same predicate.** Rev 1's evidence script counted any anchor
   as reviewed (`evidence/m4.mjs:12`), which is the defect this item removes. The
   battery is re-measured with `standing`: how many leads are answers, text, related;
   every lead that was "reviewed" under the old count and is not an answer now is
   listed for the `hijack` register or a train.

**Touches.** `engine/src/types.ts`, `engine/src/reasons/types.ts`,
`engine/src/intents/concept.ts`, `engine/src/intents/lexical.ts`,
`engine/src/createEngine.ts` (claim, standing, partition, grouping),
`engine/src/ranking/`, `pipeline/src/importers/` (per-source `names` on anchors; `wording_answers`;
`query_frames`; `query_neutral`; schema 11), `ontology/frames.yaml` (new), `eval/golden/`, `plans/P01-a-plus-engine/evidence/`, sheet B.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 7.1 | `not by works`: no claim, the notice is present, Titus 3:5 is first with standing `text`, Genesis 2:15 is `related`. `the cross` still leads with Romans 5:8 and `he is risen` with its present lead (must-not fixtures for the mockery verses). | Golden fixtures | CI | PASS |
| 7.1b | `abrahamic covenant`, `knowing god`: their leads have standing `theme`, not `answer`, until a ruling exists; `after death` and `before marriage` make no claim. | Golden fixtures | CI | PASS |
| 7.2 | `a mighty fortress` at limit 100: no row's reason attributes an anchor to `hymn-aliases`; rows named only by votes are `related`. | Golden fixture | CI | PASS |
| 7.3 | Property test over the battery, Versed strings, `tune` list and 5,000 generated queries: every `answer` row is a key's own range or parallel, or is on the matched wording's answer list with a cited ruling; every `theme` row has a chain whose claim matches the query by the rule of deliverable 1 and whose sources include a human source naming a verse inside the displayed range; no claim exists when a typed word outside the matched phrase is not on the neutral list; a grouped row holds a standing only if all members do; every row of a care response has standing `care`, and the response has no `claim`, counts or `notice`; no sensitive outcome has `notice`. | Property test | CI | PASS |
| 7.4 | Negative fixtures: a negated topic, two topics joined by "or", a topic word used in another sense, a one-word collapsed row (`Job`), each has no claim. | Golden fixtures | CI | PASS |
| 7.5 | The change list for both ordering rules is produced on the release candidate; each first-result change is better, neutral or ruled, and each harmful one has a key and a fixture. | Change list; sheet B | cloud, Jesse | PASS |
| 7.6 | The battery re-measure is in RESEARCH.md with the four standings (a first estimate: about 784 of 1,150 battery queries make a theme claim and about 370 leads would be neither answer nor theme); each lead that was "reviewed" under rev 1's count and has no standing now is in a register or on a train sheet. | Evidence script output | cloud | PASS |
| 7.7 | Explanations: every reason's source is the source that names that link (covenant 5); G3 goldens updated and passing. | G3 | CI | PASS |

**Critic focus.** Can any row be an `answer` without a person having reviewed this
passage for this wording? Can a `theme` row be mistaken for one, in the data or in the
copy? Does grouping, collapsing or the partition ever confer or
move standing? Is "full coverage by one surface phrase" computable from the artifact
as it will be built? Does the engine adjudicate anything (covenant 6), or only report
which source names what?

**Tests and rollback.** Tests above. Rollback: Release A's engine and artifact stay
published; Maskil rolls back by Worker version and binding.

---

## Item 8. One-word hijacks and the bare book name

**Tier:** Normal. **Depends on:** Item 7. **Affects:** Item 9.

**Goal.** A lexicon phrase stored as one token after stopword removal stops firing on
every query that contains that word (`Job` leading with Colossians 3:23 through
"my job").

**Deliverable.**

1. **Surface mode by rule.** Every lexicon row whose curated phrase loses at least one
   word to stopword removal and compiles to one token (the 68 rows marked
   `pending-J12` in `ontology/lexicon-inventory.yaml`, and any later one) fires **only
   when its surface phrase occurs in the query at word boundaries**. This is a default,
   not 68 rulings: Jesse lists on sheet B only the rows he wants to keep firing on the
   bare token, each with its reason. The mode is a column, in the fingerprint.
2. **Frames and neutral words** are built in Item 7 (deliverable 0); this item uses
   them and adds none.
3. **A bare book name.** When the whole query is a book name or alias (`Job`,
   `Genesis`), the discovery outcome carries a new additive field
   `bookHint: { book, reference }` where `reference` is that book's first chapter
   (`Job 1`, valid today; whole-book references arrive with Item 10, which then points
   the hint at the book). The app may offer "Open the book of Job". Nothing is
   auto-resolved (today `research('Genesis')` is a discovery led by 1 Chronicles 1:51).
   Rev 1 Item 11's own `book` hint is this same field.
4. **This changes ordering**, so: prerelease bump, and a change list on the battery
   and Versed strings with each first-result change better, neutral or ruled.

Not carried over from rev 1 Items 7 and 8: tokenizer v2, the 17 twins, the possessive
`gods` rows, containment aliases, entities and mentions (see Deferred).

**Touches.** `pipeline/src/importers/` (mode column), `engine/src/types.ts` (`bookHint`),
`ontology/lexicon-inventory.yaml`,
`engine/src/corpus/repository.ts`, `engine/src/intents/concept.ts`,
`eval/src/gates/lexiconInventory.ts`, `eval/golden/`, sheet B.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 8.1 | `Job`, `the book of Job`, `LORD`, `where was Jesus born`, `bow and arrow` no longer lead with the collapsed row's passage; each is in the `hijack` register with a must-not fixture. | G13 | CI | PASS |
| 8.2 | Each of the 68 rows still fires on its own surface phrase. | Generated test | CI | PASS |
| 8.3 | Zero `pending-J12` rows remain; every exception has Jesse's reason. | G4; sheet B | CI, Jesse | PASS |
| 8.4 | Change list: every first-result change is better, neutral or ruled. | G2 packet | cloud, Jesse | PASS |
| 8.5 | A bare book name carries `bookHint` to chapter 1 and resolves nothing by itself. | Golden fixtures | CI | PASS |

**Tests and rollback.** As Item 7.

---

## Item 9. Reviewed answers for what people search: the data trains

**Tier:** High. **Depends on:** Items 7, 8. **Affects:** promise 2.

**Goal.** Common searches get a correct reviewed answer first. The biggest measured gap
is routing: 826 of the top 1,000 OpenBible topics fire no pack [Dec]. Trains close it
with reviewed keys and anchors, drawn from the concordances already in the repo and
from what people search for, and the result is measured on a sample nobody tuned on.

**Deliverable.**

1. **What a train adds.** Each row is one reviewed link, the only things Item 7 accepts:
   - an **answer ruling**: for a wording (a key or a curated phrase), which passages of
     its theme answer it, in what order, or "theme only". This is what turns a `theme`
     lead into an `answer`;
   - a **key** (a wording people type) to an existing concept or to a passage: named
     passages ("the prodigal son" to Luke 15:11-32), sayings, modern words for an
     existing theme, questions;
   - an **anchor** (a passage for a concept), credited to the source that names it and
     only for the verses it names;
   - a **new concept** with its keys and anchors, only with fixtures first
     (`CLAUDE.md`, "Adding data").
2. **Where candidates come from** (candidates only; nothing is admitted unreviewed):
   - **Torrey's topical data** (`docs/research/torrey-topical/`, 311 topics, 21,002
     references, not read by the pipeline today): candidate anchors and candidate topic
     wordings, each credited to the exact verses Torrey lists;
   - **the 66 sweep ledgers** and the rulings ledger (`project-handoff/project-files/…`):
     anchor candidates already judged chapter by chapter;
   - **OpenBible's topic list**: wordings people use (candidate *keys* only; its votes
     never make an answer);
   - **Versed's 38 topics and 546 passages**: candidates, pending Decision 8;
   - **the audits' miss lists** and, later, real searches (Deferred).
   The lineage record stays as it is: Torrey and Nave's are one lineage
   (`pipeline/manifests/torrey.json`), so "two sources agree" is not claimed anywhere.
3. **Every row is checked in context before it reaches Jesse's sheet:** the passage is
   read with its surrounding verses; the row states the point the passage makes about
   the wording, its polarity (a warning or objection listed under a positive heading is
   marked, as Ephesians 2:12 under hope), and the exact extent. A proof-text list is
   never copied wholesale.
4. **Measurement, kept simple and honest.** Rev 1's encrypted hidden list scored in
   public CI is dropped.
   - `eval/demand/tune.v1.jsonl`, in the repo: common searches by stratum (topics,
     feelings, named passages, people and places, modern words, questions), with
     accepted passages. Trains may be tuned on it. It is a development set and its
     score is never called the result.
   - **The sealed sample:** at least 150 searches with accepted passages and, where
     right, "no reviewed answer is correct here", written by people Jesse chooses who
     have not seen the engine's data (Decision 7), judged blind, kept outside the repo,
     and run locally by Jesse or an evaluator with `eval/scripts/sealed-run.mjs`
     against a pinned release. It is run at releases, not per PR, and a sample is
     retired once its results have steered a train.
   - **What is reported, per stratum and overall, with denominators and intervals:**
     all inputs; inputs with an answer; correct answer first; correct in the first
     three; correct "no reviewed answer"; **wrong confident answers** (an `answer` row
     first that the judgment rejects); sensitive inputs missed; any barred verse at any
     position.
   - A single harmful output or a sensitive miss vetoes the release whatever the
     percentages.
5. **When A+ is claimed.** Only when, on a fresh sealed sample: zero wrong confident
   answers, zero sensitive misses, zero barred verses, and correct-answer-first at or
   above the target Jesse sets after the first measured baseline (the plan proposes
   80% of common searches and does not promise it). Until then the grade is whatever
   the sample says.
6. **Train mechanics.** A train is a data-only PR: fixtures first, gauntlet, the
   Admission Report read (`NO MEASURABLE EFFECT` means do not merge), Item 1's release
   order with an `artifact/<date>` tag (Item 1 deliverable 3, line 1.7), Maskil import
   (Item 6). Train 1 ships inside Release B's artifact and needs no tag of its own.
7. **The trains this plan commits to, in order.** `tune.v1` holds at least 600
   searches, 100 per stratum.

   | Train | Scope | Source | Done when (on `tune`, and reported on the sealed sample at the next release) |
   |---|---|---|---|
   | 1, with Release B | Named passages, sayings and misquotes from the October audit; answer rulings for the 100 most common claiming wordings in the battery | Audits; battery | Every listed named passage leads as an answer; 100 rulings answered |
   | 2 | The top 200 of the 826 OpenBible topics that fire no pack: a key to an existing concept where Jesse agrees one fits, otherwise listed as a new-concept candidate | OpenBible's wordings; existing packs | At least 120 of the 200 make a claim; none wrongly |
   | 3 | Anchors for the 52 concepts with fewer than four: candidates read in context | Torrey's topical data; the 66 sweep ledgers | Each of the 52 has at least four human-named anchors or a recorded reason why not |
   | 4 | Feelings and questions: the 268 of 355 Versed theme strings that make no claim, and the questions stratum | Versed's list (per Decision 8); `tune` | At least 60% of them make a claim; answer rulings for each new key |
   | 5 | Answer rulings for the next 300 claiming wordings; new concepts from train 2's candidate list, fixtures first | Battery; train 2 | Rulings answered; each new concept has fixtures and a measured effect |

   **Stop rule.** After train 5, or earlier if two trains in a row raise
   correct-answer-first on `tune` by less than two points, the next step is Jesse's
   choice on the sealed result (Decision 10): more trains, the deferred recall work, or
   stop. The baseline sealed run is made on the Release B candidate **without** train 1.

**Touches.** `ontology/`, `eval/golden/`, `eval/demand/`, `eval/scripts/sealed-run.mjs`
(new), `pipeline/src/importers/` (Torrey candidate reader, offline tool only),
train sheets under `docs/rulings/`.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 9.1 | The Torrey candidate reader emits candidates with exact named verses and never writes to the layer. | Tool test | CI | PASS |
| 9.2 | Each of trains 1 to 5: fixtures precede data; every row has context, point, polarity and extent, and Jesse's answer; the Admission Report shows a measured effect; the train's own line in the table above is met or its shortfall is reported with the reason. | PR; train sheet; `tune` report | CI, Jesse | PASS |
| 9.3 | `sealed-run.mjs` prints the report of deliverable 4 from a local file, sends nothing anywhere, and refuses to run against an unpinned build. | Script test | CI | PASS |
| 9.4 | A baseline sealed run exists for Release B before the first tuned train, and one for each release after. | Signed result file | Jesse | RELEASE |
| 9.5 | `prodigal son` leads with Luke 15:11-32 as an answer; the first train's rows are in. | Golden fixtures | CI | PASS |

**Critic focus.** Can a train admit a link nobody read in context? Can the reported
number be earned by tuning on the sample that reports it? Are the concordances used
as the request asks, without counting one lineage twice?

**Tests and rollback.** A train is rolled back by re-pinning the previous artifact.

---

## Item 10. Exact word lookup and reference grammar

**Tier:** Normal. **Depends on:** Release B. **Affects:** Item 11; Maskil's parser.

**Deliverable.** Rev 1 Item 11 as written (PASS, round 3): a `concordance(words)`
method over the WEB with complete counts and paged verses; chapter ranges
(`Genesis 1-2`), reference lists and whole books; Acts 8:37 and Romans 16:25-27
reported as absent in WEB instead of bare invalid. With these deltas:

1. **One tokenizer module, two projections.** `exactWords` lives in
   `engine/src/tokenizer/` beside `significantWords`, under the one
   `TOKENIZER_VERSION`; there is no second version constant. Decision 5 still asks
   Jesse for the sentence in `CLAUDE.md` covenant 4 that admits the second projection.
   The test compares complete token **sequences** against the full-text index's own
   tokenizer on every WEB verse (adjoining words, apostrophes, Unicode marks), not
   single word forms.
2. **A zero count is given only here**: by an explicit exact lookup, over a complete
   index, with the word and boundary rules stated in the outcome. Discovery never says
   a wording is absent.
3. **The long-fragment gap is closed for WEB.** Today a typed query of more than 14
   words skips fragment search (`corpus/repository.ts:580-602`), so a full verse typed
   after "what verse says" loses its exact-phrase evidence (measured, Codex R5). The
   query is searched again with frames stripped, and long inputs are searched by
   overlapping windows within the statement budget.
4. **Parser change is a behaviour change for Maskil**, named in its plan (Item 6).

**Touches / Done when.** As rev 1 Item 11. Its lines 11.1 to 11.8 are this item's
10.1 to 10.8 (10.8 is rev 1's "unchanged kinds, and no `exact` block in a care
response"; where rev 1 names a `book: { id, chapters }` hint, the field is Item 8's
`bookHint: { book, reference }` and the tests use that name), plus:

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 10.9 | For every WEB verse, `exactWords` and the index tokenizer give the same token sequence. | Sequence test over 31,098 verses | CI | PASS |
| 10.10 | The first 18 words of John 3:16, alone and after "what verse says", lead with John 3:16 with whole-phrase evidence. | Golden fixtures | CI | PASS |

**Tests and rollback.** Additive method; rollback is Release B.

---

## Item 11. Recognising a verse in KJV, BSB or ASV wording (positive only)

**Tier:** High. **Depends on:** Item 10; Decision 9. **Affects:** Maskil labels.

**Goal.** A person who types a verse as they remember it from the King James or another
public-domain edition is shown that verse, labelled with the edition. The engine never
says a wording is not in the Bible.

This item replaces rev 1 Item 12, which did not pass its item review. No part of rev 1
Item 12 carries a pass; what rev 2 reuses from it as specification is its deliverable
5 (typed text reaches the index only as quoted word windows), deliverable 6 (the D1
import asset and the edition probe as one compound statement), deliverable 7 (size),
deliverable 8 (the named test sets) and deliverable 9 (the pinned snapshots). Its
deliverables 1 to 4 are replaced by the text below. This item's only review is the
overall loop recorded in the ledger.

**Deliverable.**

1. **Removed:** `quotation.found: false`, the `locating` and `saying-question` frame
   kinds, the census of not-found answers, and the "dominant quotation" rule that let
   eight words at 60% coverage take first place over score.
2. **Kept, positive only:** when a window of the typed words matches an indexed
   edition, the verse gets a `quotation` reason labelled with the edition ("Matches the
   wording of the KJV"), standing `text`. It contributes score like other text
   evidence.
3. **One precedence rule:** a verse leads by quotation alone only when there is no
   claim and the **whole** typed query (after frames, at least three words) is one
   contiguous phrase of one verse in an indexed edition, not running across a sentence
   end (Item 7's rule). Then it joins Item 7's
   no-claim group. Where a reviewed key matches (a misquote row), the key's answer
   stands first by Item 7's first rule.
4. **A match is evidence that the words are there, not that the saying is sound.** A
   contiguous fragment can drop the subject or qualifier that governs it ("money is
   the root of all evil" omits "the love of"). The reviewed misquote rows (Item 3's
   labels, admitted by train) outrank a bare quotation match for their keys, and the
   passage is shown at its full verse with context.
5. **Edition mapping.** A match is shown at the WEB verse it maps to; where versification
   differs and no mapping exists, the match is withheld rather than shown at a wrong
   reference.
6. **Care.** No quotation evidence in a care response (Item 4 already bars it).
7. **Missing edition.** Rev 1 let the engine open a database that had lost an edition
   and asked Jesse to narrow covenant 2 for that case. Rev 2 does not: **the engine
   refuses to open an artifact in which an edition listed in `meta.editions` fails its
   probe**, and Maskil's import (Item 6) fails on it first.

**Touches.** `pipeline/manifests/` (three editions), `pipeline/src/build*.ts`,
`build:release-assets` (rev 1 Item 5's standing rule: one deterministic command run by
the mint and by the gauntlet's reproduction step; hashes over uncompressed bytes),
`engine/src/intents/quotation.ts` (new), `engine/src/createEngine.ts`,
`eval/quotation/`, `eval/golden/`, `eval/budgets.json` (size).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 11.1 | On the fragment set (rev 1 deliverable 8: at least 300 fragments per edition, drawn by a script that uses no engine code), a containing verse is first for at least 90% per edition, and whenever the whole-query rule fires the lead contains the typed words in 100% of cases. | Recall and precision report | cloud | PASS |
| 11.2 | No outcome type carries `found: false`; a grep of the engine and contract finds no "not found in" wording. | Type test; grep | CI | PASS |
| 11.3 | On 200 topical queries and the battery, no first result changes except where the whole query is a verbatim phrase; each change is listed and is better or ruled. | Change list; sheet C | cloud, Jesse | PASS |
| 11.4 | Hard cases: a saying with a dropped qualifier, a verse followed by other words, a quotation spoken by an adversary in the text, a parallel account, a span across two verses. None leads by quotation alone unless verbatim whole-query; the misquote label outranks where a key exists. | Golden fixtures | CI | PASS |
| 11.5 | One statement, one parameter, at most four compound terms; hostile input never throws or changes the statement shape; `createEngine` stays within 12 statements. | Limited-port tests | CI | PASS |
| 11.6 | An artifact with a failing edition probe is refused at open; a local D1 loaded from the import asset returns the same quotation results as Node on 100 fragments per edition. | Tests on miniflare | CI | PASS |
| 11.7 | The artifact is within the G10 size set for this release from its measured size. | G10 | CI | PASS |

**Critic focus.** Is there any output that asserts absence? Any quotation lead that is
not a verbatim whole-query phrase? Any path into a care response?

**Tests and rollback.** Rollback is Release B plus trains. Without Decision 9's
snapshots this item waits and Release C ships Item 10 alone.

---

## Deferred, with reasons

Each is kept in `reference/PLAN-rev1.md` and can return as its own plan.

| Rev 1 | What | Why deferred |
|---|---|---|
| Item 13 | Shared hosted Scripture service, cache, keys, rate limits | One consumer calls the engine. Build it when a second one needs it. |
| Item 15 | Offline reviewed pack | No app has committed to using it. |
| Item 10 | Concordance agreement bonus, central and supporting roles | The sources in hand are one lineage, so agreement is 0 or 1. Attribution (Item 7) and candidates (Item 9) use the concordances now; a ranking bonus needs an independent source and a blind test first. |
| Item 9 (part) | Encrypted hidden list scored in public CI, gate G14 | Replaced by the local sealed sample: simpler, and it does not leak through repeated public summaries. |
| Item 7 (part) | Tokenizer v2 (stem families), twins, possessive rows | Recall work, not safety. After Release C, measured against the sealed sample. |
| Item 8 (part) | Containment aliases, entities, mentions | Widening what a key matches comes after answer standing is proven on exact keys. |
| Item 12 (part) | "Not found in these editions" | Cut, not deferred. |
| Direction | Collecting real searches in Maskil (with consent, never sensitive ones) | A Maskil plan after Release B; until then promise 2 is measured on written samples and the plan says so. |
| December | Size profiles, Strong's numbers, device matrices | Unchanged from rev 1. |

## What this plan does not do

- It does not make Release A an A+ engine. It makes sensitive searches safe and fixes
  the listed harms.
- It does not promise a score. Promise 2 is claimed only from a sealed sample.
- It does not judge doctrine. An answer means a named human source ties this wording
  to this passage, and the result says which source.
- It does not replace Jesse's review. The review it needs: sheet A (care sets and
  lists, the harm register, newly flagged look-alikes), sheet B (frames and neutral words, surface-mode
  exceptions, the partition's change list, copy), each train's sheet, sheet C
  (the five mapping lists rev 1 Item 11 puts to him for exact lookup and references,
  and the quotation change list), and one signing round per release and train. Rev 1
  estimated hours without timing anything; rev 2 times a pilot on sheet A's first two
  care sets and reports the rate before the rest is scheduled.

## Minors from the passing round (binding on the builder)

Round 4 passed the text above with these minor findings. They are recorded here, not
worked into the items, so that the text both critics passed stays as they read it. Each
is to be applied when its item is built. IDs are the ledger's.

| ID | Item | What to do |
|---|---|---|
| A4-1 | 4, 7, 9 | Write `eval/demand/tune.v1.jsonl` (wordings only) before Item 4's census; accepted passages are added in Item 9. |
| A4-2 | 7, 11 | A phrase **fragment** is not `text`. Only a whole-query contiguous match is `text` ("Verses containing these words"); a fragment or an edition window match is `related` and keeps its "Contains …" reason. Add a `text` clause to line 7.3. (Measured: 29 battery leads rest on a fragment alone, one of them the opposing party's demand in Acts 15:5.) |
| A4-3 | 3, 4 | Item 3 seeds today's 55 entries with a placeholder set and empty lists; Item 4 replaces them. |
| A4-4 | 6 | The contract states the limits of rules (c), (d) and (e). |
| A4-5 | 4, 6 | The care list is attached to each release as an asset with its digest (the `meta` digest), for native Maskil to bundle. |
| A4-6 | 3, 6 | Rev 1 Item 3's "Item 9's data allow-list" and its 0.01 parallel step with the matching refusal are dropped; `docs/consumer-checklist.md` is a new file. |
| B4-1 | 4 | Rule (b) for token entries runs the one tokenizer's `significantWords` on the folded text, so inflected forms are caught (measured: 9 of 20 forms escaped otherwise; 0 new flags). Line 4.2 generates inflected forms too. |
| B4-2 | 2, 3, 4 | The spelling tables are mandatory from schema 10 (rule (d) needs them); add them to line 3.11. |
| B4-3 | 4 | An excepted query returns at most the rows Jesse approved, whatever limit the caller passes; line 4.3 also runs at limit 100. |
| B4-4 | 6 | Deploy the panel before the Worker; a response with no `sensitive` field shows the neutral help line; line 6.4 includes a sensitive search after rollback. |
| B4-5 | 1 | A dispatched gauntlet run uses distinct job names, and branch mode is refused when an open PR to `main` has that head commit. |
| B4-6 | 7 | Engine 0.16.0 opens schema 11 only and refuses it when `wording_answers`, `query_frames` or `query_neutral` is missing. |
| B4-7 | 4, 11 | Before Release C the census of line 4.4 is run again over the KJV, BSB and ASV texts. |

Suggestions taken as notes: the care fold is not a second tokenizer under covenant 4
(it never feeds ranking or term profiles) and Item 4 says so; a data-only release is
not marked latest; Maskil's `logResearch` line (length, kind, count) is not written for
a sensitive search; a test asserts `themes` returns an empty array for a sensitive
query; sheet B reports how many theme claims come from a one-word phrase; exception
re-approvals are shown to Jesse as differences only.

## Decisions for Jesse

Recommendations are first. Theological rulings are on the sheets, not here.

1. Accept the restated promise 1: the engine calls a passage an answer only when you
   (or a key you approved) tied this wording to it; a theme match is labelled as a
   theme match; and "no reviewed answer" is a correct outcome. At Release B most
   searches will show theme matches, and answers grow with each train's rulings.
   **Recommended: yes.**
2. Release A includes the care rule and is not shown to users until Maskil shows the
   card (Item 6). **Recommended: yes.**
3. Every sensitive search shows the card and is never recorded. Its passages are the
   care list for its situation, unless you approve that exact search on sheet A to
   keep its ordinary results (for example a verse wording that contains a listed
   word). Sheet A shows you every search and verse today's list flags, with what each
   shows now, and what the misspelling rule (Item 4, rule (e)) would newly flag at
   each word length, so you choose how wide it is. Misspelled crisis phrases the
   rules do not catch are counted for you, not hidden. **Recommended: yes.**
4. One-word hijack rows fire only on their full phrase by default; you list the
   exceptions. **Recommended: yes.**
5. Add one sentence to covenant 4 admitting the exact-word projection inside the one
   tokenizer module (Item 10). **Recommended: yes.** Without it Items 10 and 11 stop.
6. Native Maskil: use the engine's care matcher, or turn off its free-text phrase
   search until it does. **Recommended: use the matcher; turn the search off in the
   meantime.**
7. Who writes and judges the sealed sample: people you choose who have not seen the
   engine's data. **Recommended: you plus one other person; an AI-written sample may be
   used only as a labelled stand-in.**
8. Was Versed's 546-passage list compiled by hand or from a topical Bible? (It decides
   how its passages are credited as candidates.)
9. Upload or approve pinned KJV, BSB and ASV snapshots for Item 11. **Recommended:
   yes, before Release C.** Without them Release C ships exact lookup only.
10. Scope of the data work: the five trains of Item 9, then your choice on the sealed
    result (more trains, recall work, or stop), and the correct-answer-first target
    you set after the first baseline. **Recommended: yes to the five; the plan proposes
    80% and does not promise it.**

Repository settings only you can make (Item 1): mark `plan-lints` required, turn on
code-owner review for `main` and `release-*`, and allow Actions to open pull requests.
