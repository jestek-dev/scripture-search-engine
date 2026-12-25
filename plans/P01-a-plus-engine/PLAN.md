# P01: A+ engine implementation plan

Status: AWAITING APPROVAL, rev 4, 2026-12-25. Overall review only (no per-item reviews, by Jesse's instruction): round 4, both critics PASS on commit ac32dd8. Eight minors from that round are in the minors table, unreviewed.

Plan type: implementation plan. Rev 4 is rev 3 with Jesse's row-by-row rulings replaced
by a written connection standard, at his direction (below). Earlier revisions are kept
whole at `reference/PLAN-rev3.md`, `PLAN-rev2.md` and `PLAN-rev1.md`; where this plan
says "rev 1 Item N" it means that item's text in the last. CRITIC-LEDGER.md records what
was reviewed.

## What changed from rev 3, and why

Jesse, 2026-12-25, on the plan's rule that a passage is called an answer only where he
approved that match: "I won't have time to do 2. There are way too many connections.
I'm going to put trust in the connections that are there and that you will add.
However, I want the absolute priority to be biblical integrity and theological
accuracy. Put that in your core documentation as you build. Every decision must align
with the goal of ensuring everything is valid theologically with a non denominational,
Jesus centered view of scripture. Use the resources for connections and trusted
sources. Build off the connections already made."

So in rev 4:

1. **The governing rule is written into the core documentation** and is already
   committed with this revision: "First principle" at the head of `CLAUDE.md`, and the
   procedure in `docs/DOCTRINAL-BASIS.md` §6, **the connection standard**. Every item
   below is subject to it.
2. **No item waits on Jesse ruling a row.** Everywhere rev 3 said "Jesse rules",
   "Jesse names the passage", "sheet A, B or C" or "ruled by Jesse", the decision is
   now made under the connection standard: a trusted source outside the project names
   the passage, it is read in context, it passes the first principle, a second
   independent reader agrees, and **a row either reader doubts is dropped**. The
   record is kept in `docs/rulings/`. This applies equally to text kept by reference
   from rev 1: wherever it says "Jesse's answer", "Jesse reads" or "sheet A, B or C",
   read the connection standard for a connection, and for a row that is not a
   connection (a numbering or spelling mapping in rev 1 Item 11) read: a named source
   per row, a second reader's check, and a record.
3. **The existing connections are trusted.** A theme match on an anchor a trusted source names
   is a reviewed result in its own right. Rev 3's `wording_answers` table and its
   "answer rulings" (hundreds of per-wording approvals) are removed. "No reviewed
   passage" is said only when a search has neither a direct answer nor a theme match.
4. **What Jesse still does** is acts, not rulings: merge PRs, sign the two approvals
   per release, push tags, three repository settings, and say go for Maskil. The
   decisions list is closed: each engineering decision takes the plan's recommendation.

What this costs, said once: two careful readings under a written standard are not the
maintainer's own review. Both readers are AI sessions and can share a blind spot. The standard lowers the chance of a wrong connection and
cannot remove it. Every row stays attributed and removable by a data-only release.

## What changed from rev 2, and why

Jesse, 2026-12-25: "I don't really want to press any more into the safer part with
cards and all that. I just want to worry about connecting to scripture. So, let's pull
back on that aspect of the plan."

So rev 3 removes, and adds nothing in their place:

- **Rev 2 Item 4, whole:** the care decision, the engine-side sensitive matcher and its
  rules (folded, squeezed, after correction, one slip), the per-situation passage lists,
  results exceptions, `enforceCare`, the `care` register, the held-out crisis sample.
- **The care tables** of schema 10 and their mandatory check (Item 3), the `care`
  standing and the `sensitive` and `care` outcome fields (Items 4, 7).
- **The help-card and privacy MUSTs** this plan would have added to the consumer
  contract, the native Maskil matcher, and Decisions 2, 3 and 6.

What sensitive searches get after rev 3 is **what they get today**: the engine has no
sensitive field and treats them as any other search; `pipeline/telemetry/` keeps its
list and its rule, untouched, for telemetry; and `docs/implementation-plan.md` §5 keeps
its existing requirement that an app show a crisis card, which this plan neither changes
nor implements in Maskil.

What stays, because it is about connecting a search to the right Scripture: the
known-harm register (Item 5), which fixes the searches the audits found leading with a
hostile or plainly wrong verse, as ordinary matching fixes. The audits' crisis-worded
searches that lead with such a verse are rows of that register like any other (rev 3 had Jesse
name each passage; rev 4 chooses it under the connection standard); they get no card, flag or special path from this plan.

Item numbers are unchanged so that references hold; Item 4 is an empty stub. Decision
numbers are unchanged; 2, 3 and 6 are withdrawn.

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
   26 flagged, 0 flagged hyphenated, identical engine tokens). Rev 2 put a care
   decision in the first release (rev 2 Item 4). **Withdrawn in rev 3.**
3. **The "not found in these editions" answer is cut.** It failed four review rounds
   and Codex showed it cannot be made true (a teaching can be in the Bible without the
   typed words). Only positive quotation evidence remains (Item 11).
4. **The release ritual could approve bytes other than the ones shipped.** Fixed in
   Item 1.
5. **The plan was over-built.** Rev 1 had 15 items and 28 decisions. Rev 2 had 11
   items and 10 decisions; rev 3 had 10 items and 7 decisions; rev 4 has 10 items and no open decision. Deferred work is listed at the end with where its text lives.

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

**What A+ means.** The direction's three promises, with promise 1 restated so
that it can be kept on an open vocabulary:

1. **Never wrong Scripture as an answer.** The engine marks a passage as an *answer*
   only when a reviewed connection ties this wording directly to this passage (a named
   passage, a saying, a question key), and as *reviewed for the theme* when the wording
   matches a curated theme and a trusted source names the passage for that theme (Item
   7). Both kinds of connection are admitted only under the connection standard.
   Everything else is shown as what it is: verses that contain the typed words, or
   related passages. When a search has neither, the engine says so, and that is a
   correct outcome.
2. **Excellent on what people commonly ask.** On common searches a correct reviewed
   passage comes first. This is earned by data trains (Item 9) and measured on a sealed
   sample nobody tuned against.
3. **Honest everywhere else.** Every result carries its standing (answer, theme, text match
   or related) and the sources that support it; counts are complete only where the engine
   can prove completeness (Item 10).

A passing test list can disprove safety but cannot prove it. So promise 1 is kept by
restricting what may be called an answer, not by enumerating bad searches.

**Keep list.** The six covenants in `CLAUDE.md`. The public outcome kinds and every
existing field (all changes are additive unless an item says otherwise and names the
consumer step). The gauntlet gates and signed approvals. `forSong`, `themes`, `passage`
and `related` behaviour except where an item names a change. Maskil's reader routes.
The telemetry sensitive list and its matcher (`pipeline/telemetry/`), untouched by this plan. Rev 1's Items 2 and 3,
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
merges every PR and signs every release. Theological decisions on rows are made under
the connection standard (`docs/DOCTRINAL-BASIS.md` §6), not by his ruling on each.

## How the work is released

| Release | Engine / schema | Items | What a user gets |
|---|---|---|---|
| A | 0.15.0 / 10 | 1 to 3, 5, 6 | The known harmful and plainly wrong results fixed; bounded and faster; a smaller database |
| B | 0.16.0 / 11 | 7, 8 | Every result marked answer, theme, text match or related; "no reviewed passage" said plainly where there is none; one-word hijacks gone |
| Trains | data only | 9 | More searches get a reviewed passage; measured on a sealed sample |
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
- Release A is not claimed to be A+. It removes the known harms. The promise in "What A+ means" holds from Release B, and promise 2 is
  claimed only when the sealed sample says so (Item 9).

---

## Item 1. Gates that test what ships

**Tier:** High. **Depends on:** none. **Affects:** every later item.

**Goal.** The bytes Jesse approves are the bytes that ship, and a known failure cannot
leave the test set quietly.

**Deliverable.**

1. **Registers** (`eval/registers.json`, gate G13, from rev 1 Item 1 deliverables 1 to
   3, trimmed to two registers): `harm` (searches whose result was hostile or commanding, Item
   5) and `hijack` (wrong-topic leads, Items 7 and 8). Each entry names a golden
   fixture. Rules kept from rev 1: a pending, failing or missing fixture fails G13 even
   under `--pending-debt-ok`; an id may leave every register only with a `retired`
   entry citing its record under the connection standard; a variant that still fails **stays in the register as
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
   `.github/workflows/` and `.github/CODEOWNERS` are CODEOWNERS paths;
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
8. **The record lint** (`.github/scripts/plan-lints.mjs`, connection standard 6.3) is
   built here, because Item 5 needs it in Release A: every new row has a credited
   source from the closed list with a locator, or the passages shown; point, speaker,
   polarity, extent; two different reader references; dropped rows are logged.
   Presence only. The existing §3 watchlist scan (`eval/src/gates/doctrinalGuardrail.ts`)
   reads concept anchors only; it is extended to alias keys that target a range, so a
   new direct answer does not bypass it.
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
| 2.11 | Every battery first-result change caused by delta 2 is listed; none is judged worse by the second reader (connection standard); a worse one is fixed before release. | G2 packet change list; record | cloud | PASS |

**Critic focus.** No unordered read before a cut remains. The D1 comparison covers
reasons, not only ids.

**Tests and rollback.** Rollback: the previous engine version and artifact stay
published; Maskil keeps its previous Worker version and database (Item 6).

---

## Item 3. Schema 10: lean build and alias kinds

**Tier:** High. **Depends on:** Items 1, 2. **Affects:** Items 5, 6.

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
3. *(Rev 2's care tables are withdrawn in rev 3. Schema 10 has no care table.)*
4. **One-word keys.** Today's importer refuses keys under two words
   (`aliasImporter.ts:194`). Rev 2 keeps that refusal except for an entry marked
   `oneWord: true` that cites its record under the connection standard; there is no other route to a one-word key.
5. **The example in rev 1 lines 515-523 is wrong and is replaced**: the prodigal son
   entry has no `parallels` (Matthew 5:43-48 is not a parallel of Luke 15), and the
   importer refuses `title`/`author`/`year` on any kind but `hymn`. A `parallels` entry
   must be a passage a trusted source lists for that key, recorded under the connection standard; the importer does not infer parallels.
6. **A fifth alias kind, `question`,** for a whole question that targets a passage
   (Item 5's answer-only keys, and question keys in trains). Rev 1's kinds would label
   such a row "Passage:" or "Saying:". Its chip label is "Reviewed answer to: <the
   question>" (COPY DRAFT). `ontology/aliases/answers.yaml` is its file. Its rows, and every
   other row this plan adds, are stored under the source id `standard-curation` with a
   manifest `pipeline/manifests/standard-curation.json` that states the process
   truthfully (connection standard 6.4: named by the outside source the row credits,
   read by two independent AI sessions, merged by the maintainer) and its own row in
   `ontology/doctrinal-reviews.yaml`. Its chip names the outside source ("Torrey",
   an expositor), never "LH editorial". New rows are never stored under `editorial`. Because the chip must name
   the outside source and `sourceLabel` reads only the source id today
   (`intents/concept.ts`), each `standard-curation` row, alias or anchor, carries a
   `credited_source` column (a source id from the closed list) and its locator; the
   column is in the fingerprint, and G7 maps the row to the lineage of the source it
   credits. `standard-curation` can never itself be a credited source. Rev 1 keyed
   the misquote label and some import refusals to the source id `misquotes` and gave
   each alias file its own source id; those rules key on `kind` and `note_class`
   instead. This lands in Release A, before any data train.
   A `question` row with `answer_only = 1` may have **no target** (Item 5's "no
   passage" case): the `curated_aliases` check and the importer, which today require
   exactly one of concept or range, allow neither for such a row and for no other.
7. **Order among a key's passages is an explicit ordinal** stored on the row and kept
   through final selection, not a 0.01 score decrement (rev 1), which another evidence
   family could erase.

Rev 1 line 3.1's parity run (the same engine on the schema-9 and schema-10 artifacts)
and rev 1 line 3.7 (the engine after the release commit opens schema 9 and schema 10;
published 0.14.0 refuses schema 10) stand as rev 1 wrote them.

**Touches.** As rev 1 Item 3, plus `pipeline/manifests/standard-curation.json`, `ontology/doctrinal-reviews.yaml`, and the two curator guides that still tell a curator to mark new rows `editorial` (`ontology/README.md`, `.claude/skills/concept-curation/SKILL.md`), which are rewritten to the connection standard in the same PR that adds the source id.

**Done when.** Rev 1 lines 3.1 to 3.8 as written (3.8, the reviewer-side fingerprint recount, is kept), plus:

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 3.9 | Changing any one value in any new column changes `layerFingerprint`; null and default encode identically across two builds. | Build tests | CI | PASS |
| 3.11 | A targetless `answer_only` question row imports; a targetless row of any other kind is refused; no new row is stored under `editorial`; a `standard-curation` row without a `credited_source` from the closed list is refused, and its chip shows the credited source. | Importer tests | CI | PASS |
| 3.10 | The importer refuses hymn fields on a non-hymn entry, a one-word key without `oneWord` and a record, and the old example file. | Importer tests | CI | PASS |

**Tests and rollback.** As Item 2.

---

## Item 4. (Withdrawn in rev 3)

Rev 2's Item 4, the care decision, is withdrawn at Jesse's direction (see "What changed
from rev 2"). Its text is in `reference/PLAN-rev2.md`. Nothing in rev 3 depends on it.

---

## Item 5. The known-harm register: answer-only keys

**Tier:** High. **Depends on:** Item 3. **Affects:** Item 7.

**Goal.** The searches the audits found returning a hostile or commanding verse to a
sincere question stop doing so in Release A, at every displayed position, without
waiting for Release B.

**Deliverable.**

1. **The register.** The implementing session lists every such search from the
   September, October and December audits and Codex's audit (for example a question
   about how to treat enemies that leads with a command against Midian). The
   crisis-worded searches those audits found leading with a hostile verse are rows
   here too, as the same kind of matching fix, and nothing else about them changes. Each is a
   row of `docs/rulings/harm-register.md` with its variants. Expected
   size: about a dozen searches; the count is measured, not assumed.
2. **Answer-only keys.** For each, the passage that answers it (range and any
   parallels) is chosen under the connection standard (6.2): a passage a trusted source
   names for the question's subject, read in context, agreed by the second reader. If
   no passage meets the standard, the key is given **no passage**: the search then
   shows nothing rather than the hostile verse, and the row says so. It becomes a whole-query alias key of kind `question` (Item 3) with `answer_only = 1`.
   When the whole query to `research` (after trimming and the
   existing normalization; never inside `forSong`) equals an
   answer-only key, the response contains **that key's passages and nothing else**: no
   word matches, no other packs, no cross-references.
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
`engine/src/createEngine.ts` (the answer-only short path), `docs/rulings/harm-register.md`.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 5.1 | Every `harm` register entry and variant returns only its key's passages; no barred verse at any position. | G13 on the candidate database | CI | PASS |
| 5.2 | A query that merely contains an answer-only key (extra words) is not short-circuited; it is searched normally. | Golden fixtures | CI | PASS |
| 5.4 | A targetless answer-only key returns an empty result (from Release B, with its key claim and the notice). | Golden fixtures | CI | PASS |
| 5.3 | Every row has its passage (or "none"), source, context note and both readers' references. | `docs/rulings/harm-register.md`; record lint | CI | PASS |

**Critic focus.** The list is drawn from the audits completely. Exact-match only, so no
answer-only key fires on a different question.

**Tests and rollback.** Data; rollback is a train that removes a key.

---

## Item 6. Maskil adopts each release

**Tier:** High. **Depends on:** the release it adopts. **Affects:** Maskil only.

Maskil web is the only caller of the engine (through `content-service`, a Cloudflare
Worker with a D1 database, pinned to engine 0.14.0 with PR #82 applied by patch).
Changes in the Maskil repo need Jesse's go-ahead there; this item is the specification
and a Maskil plan file.

**Deliverable.**

1. **Consumer contract** (`docs/implementation-plan.md` §5, `docs/CONSUMERS.md`,
   `docs/consumer-checklist.md`, new). Rev 3 adds three MUSTs and leaves §5's existing
   text, its pastoral-crisis requirement included, exactly as it is. An app that shows
   engine search results MUST:
   - (f) let the engine decide what is a reference: the app does not run its own
     reference or phrase parser ahead of the engine on free text;
   - (g) from Release B, show rows under separate headings by `standing` (answer,
     theme, text, related), with the words of Item 7's copy, and show the "no reviewed
     passage" line only when the outcome carries `notice: 'no-reviewed-passage'`, and not
     re-sort `research` rows by score;
   - (h) show labels verbatim.
   (The letters are rev 2's, kept so references hold; (a) to (e), (i) and (j) were the
   care MUSTs and are withdrawn.) `forSong` is only for song fields.
   The contract also states what "reviewed" means in a heading or label: the
   connection is in the curated layer, either as it stood at v0.14.0 or added under
   the connection standard (named by an outside trusted source, read by two
   independent AI sessions, merged by the maintainer). It does not mean a person
   reviewed that passage for that search.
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
   MUSTs (f) and (h); (v) staging check, then production. The previous Worker version
   and database are kept; rollback is the previous version and binding.
3. **Native Maskil** does not call the engine and is not changed by this plan.
4. **Release B and C steps** repeat step 2 with the new artifact and pin, plus MUST (g)
   for B. Release C changes reference grammar (`Romans 8-9` becomes a valid range,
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
| 6.1 | The contract documents carry MUSTs (f), (g) and (h); §5's existing text is otherwise unchanged. | Doc review | repo | PASS |
| 6.2 | On Maskil staging: the import passes counts, digests and integrity check, and fails on a doctored row, a missing row, a truncated table and an omitted table. | Import log | staging | RELEASE |
| 6.3 | On Maskil staging: a topic search, a reference and a harm-register search return the same results as the engine run directly on the release database; labels are verbatim (MUST h); from Release B the headings and the "no reviewed passage" line follow MUST (g). | Screenshots; comparison log | staging, Jesse | RELEASE |
| 6.4 | Rollback to the previous Worker version and binding answers a topic search from the untouched previous database. | Rollback log | staging | RELEASE |

**Critic focus.** Does Maskil show exactly what the engine returned, under the right
heading? Is the rollback real at each step?

**Tests and rollback.** As above.

---

## Item 7. Answer, text match, related: eligibility separated from ranking

**Tier:** High (always: it defines what the engine may call an answer).
**Depends on:** Items 1 to 3 and 5. **Affects:** Items 8, 9, 11; Maskil (MUST g).

**Goal.** The engine marks a passage as an answer only when a reviewed connection says that
this passage answers this wording. `not by works` no longer presents Genesis 2:15 as a
reviewed answer; it says there is no reviewed passage and shows Titus 3:5 as the verse
that contains the words.

**The distinction this item rests on.** A concept match joins two separate approvals:
a curator approved "this wording belongs to this theme", and a source approved "this
passage belongs to this theme". Nobody approved "this passage answers this wording".
Measured on the battery (overall review, round 1): `abrahamic covenant` is a curated
phrase of the general covenant pack and leads with Jeremiah 31:31-34, the *new*
covenant; `knowing god` leads with Hosea 4:6. So a theme match is reported as a theme
match, and only a direct wording-to-passage connection makes an answer.

This item replaces rev 1 Item 6 (the trust mark).

**Deliverable.**

0. **Frames and neutral words are artifact data, built here** (rev 2 draft b had them
   in Item 8, which depends on this item): `query_frames(kind, prefix, suffix)` and
   `query_neutral(word)`, from `ontology/frames.yaml`, each row recorded under the connection standard. A
   frame whose words are all stopwords is refused. Longest frame first, then by
   phrase. Both feed `layerFingerprint`. The neutral list starts as "the", "a", "an",
   "about" and nothing else; "of", "in" and "for" can change meaning and are added only
   with a record that shows the battery claims that need them and that none changes meaning.
1. **The claim.** Each free-text query yields **at most one intent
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
   - `answer`: a reviewed connection ties this wording directly to this passage: a
     key claim whose target is a range (a named passage, a saying, a question key),
     at the key's range or a parallel recorded for it. Displayed at exactly that
     range. A grouped or widened row is an answer only if every member is.
   - `theme`: there is a key or theme claim to a concept, and this passage is an anchor
     of that concept **whose own sources include a trusted source**: `editorial` or Torrey
     as they stand at v0.14.0 (trusted under connection standard 6.1), or
     `standard-curation` (rows added under 6.2); never OpenBible votes alone. It is shown
     as "Reviewed for the theme: <label>", naming the source.
   - `text`: the row has literal evidence that the typed words are in the verse
     (whole-query exact phrase, or a phrase fragment).
   - `related`: everything else (partial concept matches, token overlap, cross
     references, translation variants, spelling-corrected matches).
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
   conceptId?, sources: { id, lineage, locator, names: VerseRange[] }[] }`. `names` is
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
   `answerCount`, `themeCount`, and `notice: 'no-reviewed-passage'` when both counts
   are 0. A search with theme rows and no direct answer carries no notice: a theme
   match is a reviewed result. `forSong` also returns kind
   `discovery` and is **not** touched by this item: no claim, standing, notice or
   reordering (its own score sort would undo answer-first order, and the Keep list bars
   unnamed changes to it).
5a. **A claim is searched on its own wording.** Frames and neutral words are removed
   to decide the claim, so they are removed for the search too: when there is a claim,
   matching and ranking run on the claim's **curated wording** (the key, or the
   lexicon phrase as curated), not on the full typed text. `query` still echoes what
   was typed. Every framed or padded form of a claimable wording therefore returns
   exactly the results of the bare curated wording, which is the form the lead audit
   reads. Measured in review on v0.14.0, where today's order is computed on the full
   typed text: after "what does the bible say about", 471 of 1,646 lexicon phrases
   lead with a different passage than their bare form, among them `saved not by
   works`, which bare leads with Ephesians 2:8-9 and framed leads with Genesis 2:15,
   the fault this item exists to remove (the frame's own words match other curated
   phrases out of order). Two details: where a full framed question is itself a
   curated phrase or key, that phrase is the claim and is searched as curated; and a
   no-claim search has its frames removed for the search as well, by the same table.
   This changes results for framed searches, so its first-result changes are in line
   7.5's change list.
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
   `tune` list in which every first-result change is better or neutral in the second
   reader's judgment under the connection standard; a harmful change is fixed with a key and a fixture, not by widening the rule.
7. **Copy (COPY DRAFT).** Section headings an app shows: "Reviewed for this
   search" (answers only), "Reviewed for the theme: <label>", "Verses containing these
   words", "Related passages". Notice: "No reviewed passage for this search."
8a. **The lead audit** (connection standard 6.2b). A theme match is now shown as a
   reviewed result with no notice, so what it *leads* with is checked for **every
   wording that can make a claim**: every lexicon phrase and every concept-target key
   in the artifact, typed as curated (about 1,650 on v0.14.0), plus every theme claim
   the battery and the Versed strings make. Two reader sessions, under 6.2a, are
   shown each wording, its theme and its first three passages, and judge whether the
   first passage suits the wording itself. Measured in review, wrong leads exist and
   about half of them lie outside the battery: `abrahamic covenant` leads with
   Jeremiah 31:31-34, `speaking in tongues` with Romans 12:4-8, `being a good
   husband` with the instruction to wives in 1 Peter 3, `qualifications of an elder`
   with Luke 22:24-27, and `repay evil for evil` with the imprecation of Lamentations
   3:64-66. That last one is hostile and is added to the harm register (Item 5) for
   Release A. The audit reads imprecatory, commanding and role-specific passages
   first. Each lead either reader rejects goes to `docs/rulings/lead-audit.md` and is
   **fixed before Release B** in train 1: a direct passage key under 6.2, a
   re-ordering, or the phrase removed from that theme, which is always possible. A
   rejected lead may be entered in the `hijack` register, but a failing entry there
   holds the release (Item 1), so it is not a way to ship one. The audit's counts are
   in the Release B record.
   **Afterwards, nothing changes a lead unread.** Any train or engine change that
   alters the first three passages of any claimable wording re-runs 6.2a on that
   wording before release (measured in review: adding one Torrey-named verse to a
   thin concept changed an audited lead in 21 of 92 trials, once to a verse about the
   working of Satan). The build produces that list of changed wordings mechanically
   (`eval/scripts/changed-leads.mjs`: first-three lists of every claimable wording, old
   build against new; measured, a full pass takes about a minute).
8. **Measurement uses the same predicate.** Rev 1's evidence script counted any anchor
   as reviewed (`evidence/m4.mjs:12`), which is the defect this item removes. The
   battery is re-measured with `standing`: how many leads are answers, text, related;
   every lead that was "reviewed" under the old count and is not an answer now is
   listed for the `hijack` register or a train.

**Touches.** `engine/src/types.ts`, `engine/src/reasons/types.ts`,
`engine/src/intents/concept.ts`, `engine/src/intents/lexical.ts`,
`engine/src/createEngine.ts` (claim, search on the curated wording, standing, partition, grouping), `eval/scripts/changed-leads.mjs` (new),
`engine/src/ranking/`, `pipeline/src/importers/` (per-source `names` on anchors;
`query_frames`; `query_neutral`; schema 11), `ontology/frames.yaml` (new), `eval/golden/`, `plans/P01-a-plus-engine/evidence/`, `docs/rulings/`.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 7.1 | `not by works`: no claim, the notice is present, Titus 3:5 is first with standing `text`, Genesis 2:15 is `related`. `the cross` still leads with Romans 5:8 and `he is risen` with its present lead (must-not fixtures for the mockery verses). | Golden fixtures | CI | PASS |
| 7.1b | No row reached through a theme claim ever has standing `answer` (`abrahamic covenant`, `knowing god` as fixtures); `after death` and `before marriage` make no claim. | Golden fixtures | CI | PASS |
| 7.2 | `a mighty fortress` at limit 100: no row's reason attributes an anchor to `hymn-aliases`; rows named only by votes are `related`. | Golden fixture | CI | PASS |
| 7.3 | Property test over the battery, Versed strings, `tune` list and 5,000 generated queries: every `answer` row is a key's own range or recorded parallel; every `theme` row has a chain whose claim matches the query by the rule of deliverable 1 and whose sources include a trusted source (deliverable 2) naming a verse inside the displayed range; no claim exists when a typed word outside the matched phrase is not on the neutral list; a grouped row holds a standing only if all members do. | Property test | CI | PASS |
| 7.4 | Negative fixtures: a negated topic, two topics joined by "or", a topic word used in another sense, a one-word collapsed row (`Job`), each has no claim. | Golden fixtures | CI | PASS |
| 7.5 | The change list for both ordering rules is produced on the release candidate; each first-result change is better or neutral in the second reader's recorded judgment, and each harmful one has a key and a fixture. | Change list; record | cloud | PASS |
| 7.6 | The battery re-measure is in RESEARCH.md with the four standings (a first estimate: about 784 of 1,150 battery queries make a theme claim and about 370 leads would be neither answer nor theme); each lead that was "reviewed" under rev 1's count and has no standing now is in a register or on a train record. | Evidence script output | cloud | PASS |
| 7.9 | For every claimable wording, with every frame of `query_frames` and with each neutral word placed before it, result ids, ranges, order, standings and notice equal the bare curated wording's. Framed fixtures: `saved not by works` (Ephesians 2:8-9 first, Genesis 2:15 absent from the first three), `marriage`, `learn war no more`, `faith`. | Generated property test over the whole lexicon and key list; golden fixtures | CI | PASS |
| 7.8 | The lead audit covers every lexicon phrase and concept-target key in the release candidate, typed as curated, and every battery and Versed theme claim (a generated list; the lint fails if any is missing a record); every rejected lead is fixed in the candidate; no failing `hijack` entry remains. | `docs/rulings/lead-audit.md`; record lint; G13 | CI | PASS |
| 7.7 | Explanations: every reason's source is the source that names that link (covenant 5); G3 goldens updated and passing. | G3 | CI | PASS |

**Critic focus.** Can any row be an `answer` without a connection, admitted under the
connection standard or already in the layer, that ties this wording to this passage? Can a `theme` row be mistaken for one, in the data or in the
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
   when its surface phrase occurs in the query at word boundaries**. This is the rule
   for all of them. An exception (a row kept firing on the bare token) needs a record
   under the connection standard showing the bare word means the theme in ordinary
   use; the plan expects none. The mode is a column, in the fingerprint.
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
   and Versed strings with each first-result change better or neutral in the second
   reader's recorded judgment.

Not carried over from rev 1 Items 7 and 8: tokenizer v2, the 17 twins, the possessive
`gods` rows, containment aliases, entities and mentions (see Deferred).

**Touches.** `pipeline/src/importers/` (mode column), `engine/src/types.ts` (`bookHint`),
`ontology/lexicon-inventory.yaml`,
`engine/src/corpus/repository.ts`, `engine/src/intents/concept.ts`,
`eval/src/gates/lexiconInventory.ts`, `eval/golden/`, `docs/rulings/`.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 8.1 | `Job`, `the book of Job`, `LORD`, `where was Jesus born`, `bow and arrow` no longer lead with the collapsed row's passage; each is in the `hijack` register with a must-not fixture. | G13 | CI | PASS |
| 8.2 | Each of the 68 rows still fires on its own surface phrase. | Generated test | CI | PASS |
| 8.3 | Zero `pending-J12` rows remain; every exception has its record. | G4; record lint | CI | PASS |
| 8.4 | Change list: every first-result change is better or neutral in the second reader's recorded judgment. | G2 packet; record | cloud | PASS |
| 8.5 | A bare book name carries `bookHint` to chapter 1 and resolves nothing by itself. | Golden fixtures | CI | PASS |

**Tests and rollback.** As Item 7.

---

## Item 9. Reviewed answers for what people search: the data trains

**Tier:** High. **Depends on:** Items 7, 8. **Affects:** promise 2.

**Goal.** Common searches get a correct reviewed passage first. The biggest measured gap
is routing: 826 of the top 1,000 OpenBible topics fire no pack [Dec]. Trains close it
with reviewed keys and anchors, drawn from the concordances already in the repo and
from what people search for, and the result is measured on a sample nobody tuned on.

**Deliverable.**

1. **What a train adds.** Each row is one reviewed link, the only things Item 7 accepts:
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
     places to look, nothing more. They are AI-written worklists (the rulings ledger's
     calls were never answered), so a candidate found there is admitted only if a
     trusted source names the passage (connection standard 6.2);
   - **OpenBible's topic list**: wordings people use (candidate *keys* only; its votes
     never make an answer);
   - **Versed's 38 topics and 546 passages**: its wordings are candidate keys; its
     passages are candidates only where a trusted source also names them (the list's
     origin is not recorded);
   - **the audits' miss lists** and, later, real searches (Deferred).
   The lineage record stays as it is: Torrey and Nave's are one lineage
   (`pipeline/manifests/torrey.json`), so "two sources agree" is not claimed anywhere.
3. **Every row is admitted under the connection standard** (`docs/DOCTRINAL-BASIS.md`
   §6: trusted source, context, first principle, second reader, drop when in doubt). The passage is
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
   - **The sealed sample:** at least 300 searches, a third of them typed as questions or with a frame, with accepted passages and, where
     right, "no reviewed passage is correct here", written by a fresh session that has not seen the
     engine's data, the battery or `tune`, judged blind by another fresh session
     against the connection standard, kept outside the repo, and run with
     `eval/scripts/sealed-run.mjs` against a pinned release. Every report says in its
     first line that the sample was written and judged by AI sessions, not by people.
     If Jesse or someone he names ever writes or judges one, that report says so and
     outranks the others. The same model family may write the rows, read them, write
     the sample and judge it, so a shared blind spot can pass all four; the label
     "measured on an AI-written, AI-judged sample" is part of any grade or A+ claim
     made from it, wherever that claim is repeated. It is run at releases, not per PR, and a sample is
     retired once its results have steered a train.
   - **What is reported, per stratum and overall, with denominators and intervals:**
     all inputs; inputs with an answer; correct answer first; correct in the first
     three; correct "no reviewed passage"; **wrong reviewed leads** (an `answer` or `theme` row
     first that the judgment rejects); any barred verse at any
     position.
   - A single harmful output (a barred verse of the harm register at any position)
     vetoes the release whatever the percentages.
5. **When A+ is claimed.** Only when, on a fresh sealed sample: zero wrong `answer`
   leads, wrong `theme` leads at or under 2% with each one fixed by the next train,
   zero barred verses, and a correct reviewed passage first on at least 80% of common
   searches. The 80% is the plan's target, not a promise. Until then the grade is whatever
   the sample says.
6. **Train mechanics.** A train is a data-only PR: fixtures first, gauntlet, the
   Admission Report read (`NO MEASURABLE EFFECT` means do not merge), Item 1's release
   order with an `artifact/<date>` tag (Item 1 deliverable 3, line 1.7), Maskil import
   (Item 6). Train 1 ships inside Release B's artifact and needs no tag of its own.
7. **The trains this plan commits to, in order.** `tune.v1` holds at least 600
   searches, 100 per stratum.

   | Train | Scope | Source | Done when (on `tune`, and reported on the sealed sample at the next release) |
   |---|---|---|---|
   | 1, with Release B | Named passages, sayings and misquotes from the October audit; the theme leads Item 7's lead audit rejected, each fixed with a direct passage key or by removing the phrase from the theme | Audits; lead audit | Every listed named passage leads as an answer; `abrahamic covenant` leads with a passage of the covenant with Abraham that a trusted source names; each rejected lead is fixed |
   | 2 | The top 200 of the 826 OpenBible topics that fire no pack: a key to an existing concept where one fits under the connection standard, otherwise listed as a new-concept candidate | OpenBible's wordings; existing packs | At least 120 of the 200 make a claim; none wrongly |
   | 3 | Anchors for the concepts with fewer than four (52, less the `remembered-*` packs, which hold one remembered verse by design and are exempt by name): candidates read in context | Torrey's topical data and the admitted expositors (the sweep ledgers only as places to look) | Each of the 52 has at least four anchors named by a trusted source or a recorded reason why not |
   | 4 | Feelings and questions: the 268 of 355 Versed theme strings that make no claim, and the questions stratum | Versed's wordings (keys only; its passages are candidates that need a trusted source); `tune` | At least 60% of them make a claim; none wrongly |
   | 5 | New concepts from train 2's candidate list, fixtures first, anchors from Torrey and the admitted expositors | Train 2; Torrey; expositors | Each new concept has fixtures, at least four anchors named by a trusted source and a measured effect |

   **Stop rule.** After train 5, or earlier if two trains in a row raise
   correct-reviewed-first on `tune` by less than two points, the trains stop and the
   sealed result is reported to Jesse with a recommendation: more trains, the deferred
   recall work, or stop. The baseline sealed run is made on the Release B candidate **without** train 1.

**Touches.** `ontology/`, `eval/golden/`, `eval/demand/`, `eval/scripts/sealed-run.mjs`
(new), `pipeline/src/importers/` (Torrey candidate reader, offline tool only),
train records under `docs/rulings/`, `.github/scripts/plan-lints.mjs` (record lint, connection standard 6.3: every new row has a source id from the closed list with a locator, or the three passages shown; point, speaker, polarity, extent; two different reader references; dropped rows are logged; presence only).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 9.1 | The Torrey candidate reader emits candidates with exact named verses and never writes to the layer. | Tool test | CI | PASS |
| 9.2 | Each of trains 1 to 5: fixtures precede data; every row has its source, context, point, polarity and extent and both readers' references, each new anchor has its weight and the reason for it, and no row either reader doubted is present; every claimable wording whose first three passages the train changed has a fresh 6.2a record and none is worse; the Admission Report shows a measured effect; the train's own line in the table above is met or its shortfall is reported with the reason. | PR; train record; record lint; `tune` report | CI | PASS |
| 9.3 | `sealed-run.mjs` prints the report of deliverable 4 from a local file, sends nothing anywhere, and refuses to run against an unpinned build. | Script test | CI | PASS |
| 9.4 | A baseline sealed run exists for Release B before the first tuned train, and one for each release after. | Result file, labelled with who wrote and judged the sample | cloud | RELEASE |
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
   `TOKENIZER_VERSION`; there is no second version constant. The sentence in `CLAUDE.md` covenant 4 that admits the second projection is part of
   this item's PR, which Jesse merges.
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

**Touches / Done when.** As rev 1 Item 11, with every "Jesse's answer on sheet C" and
"Jesse reads every row" in it (line 11.6, deliverable 5) replaced: each row of the five
mapping lists has a named source, a second reader's check and a record. Its lines 11.1 to 11.8 are this item's
10.1 to 10.8 (10.8 is rev 1's "unchanged kinds"; its clause about a care response is void, there
being none; where rev 1 names a `book: { id, chapters }` hint, the field is Item 8's
`bookHint: { book, reference }` and the tests use that name), plus:

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 10.9 | For every WEB verse, `exactWords` and the index tokenizer give the same token sequence. | Sequence test over 31,098 verses | CI | PASS |
| 10.11 | The build's list of claimable wordings whose first three passages this release changes is produced (`eval/scripts/changed-leads.mjs`, the same script Item 9's trains use); each has a fresh 6.2a record and none is worse. The same line applies to Item 11. | Generated list; record lint | CI | PASS |
| 10.10 | The first 18 words of John 3:16, alone and after "what verse says", lead with John 3:16 with whole-phrase evidence. | Golden fixtures | CI | PASS |

**Tests and rollback.** Additive method; rollback is Release B.

---

## Item 11. Recognising a verse in KJV, BSB or ASV wording (positive only)

**Tier:** High. **Depends on:** Item 10; pinned edition snapshots (below). **Affects:** Maskil labels.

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
6. *(Rev 2's care clause is withdrawn.)*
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
| 11.3 | On 200 topical queries and the battery, no first result changes except where the whole query is a verbatim phrase; each change is listed and is better or neutral in the second reader's recorded judgment. | Change list; record | cloud | PASS |
| 11.4 | Hard cases: a saying with a dropped qualifier, a verse followed by other words, a quotation spoken by an adversary in the text, a parallel account, a span across two verses. None leads by quotation alone unless verbatim whole-query; the misquote label outranks where a key exists. | Golden fixtures | CI | PASS |
| 11.5 | One statement, one parameter, at most four compound terms; hostile input never throws or changes the statement shape; `createEngine` stays within 12 statements. | Limited-port tests | CI | PASS |
| 11.6 | An artifact with a failing edition probe is refused at open; a local D1 loaded from the import asset returns the same quotation results as Node on 100 fragments per edition. | Tests on miniflare | CI | PASS |
| 11.7 | The artifact is within the G10 size set for this release from its measured size. | G10 | CI | PASS |

**Critic focus.** Is there any output that asserts absence? Any quotation lead that is
not a verbatim whole-query phrase?

**Tests and rollback.** Rollback is Release B plus trains. The three editions are public-domain texts; the builder pins each from a
source already used by the repo's manifests, with its hash, under `docs/source-snapshots-errand.md`.
If a snapshot cannot be pinned and verified, this item waits and Release C ships Item 10 alone. Each edition's manifest gets its own row in `ontology/doctrinal-reviews.yaml`
(Scripture text).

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
| Rev 2 Item 4 | The care decision: engine-side sensitive matcher, per-situation passage lists, help-card and privacy MUSTs, native Maskil matcher | Withdrawn by Jesse, 2026-12-25: the plan is about connecting searches to Scripture. Text and its four review rounds are in `reference/PLAN-rev2.md` and the ledger if it is ever wanted. |
| Direction | Collecting real searches in Maskil (with consent, never sensitive ones) | A Maskil plan after Release B; until then promise 2 is measured on written samples and the plan says so. |
| December | Size profiles, Strong's numbers, device matrices | Unchanged from rev 1. |

## What this plan does not do

- It does not make Release A an A+ engine. It fixes the listed harms.
- It does not change how a sensitive or crisis search is handled. Such a search is
  searched like any other, as today. The audits found some of them leading with an
  unsuitable verse; this plan fixes those only where the wording is a row of the harm
  register (Item 5), and a wording nobody listed is not covered. The crisis card that
  `docs/implementation-plan.md` §5 already requires of an app is not built in Maskil
  by this plan.
- It does not promise a score. Promise 2 is claimed only from a sealed sample.
- The engine does not judge doctrine at runtime. A reviewed result means a named
  trusted source ties this wording or theme to this passage, and the result says which
  source. The judgment is made when the data is built, under the connection standard.
- It does not give Jesse's own review of each connection. He chose to trust the
  existing connections and those added under the connection standard. What it asks of
  him is listed under "What still needs Jesse".

## Minors carried from rev 2's passing round (binding on the builder)

Rev 2's round 4 passed with thirteen minor findings. The ones that concerned the care
work went with it; these remain, to be applied when the item is built. IDs are the
ledger's.

| ID | Item | What to do |
|---|---|---|
| A4-1 | 7, 9 | Write `eval/demand/tune.v1.jsonl` (wordings only) before Item 7's change lists; accepted passages are added in Item 9. |
| A4-2 | 7, 11 | A phrase **fragment** is not `text`. Only a whole-query contiguous match is `text` ("Verses containing these words"); a fragment or an edition window match is `related` and keeps its "Contains …" reason. Add a `text` clause to line 7.3. (Measured: 29 battery leads rest on a fragment alone, one of them the opposing party's demand in Acts 15:5.) |
| A4-6 | 3, 6 | Rev 1 Item 3's "Item 9's data allow-list" and its 0.01 parallel step with the matching refusal are dropped; `docs/consumer-checklist.md` is a new file. |
| B4-5 | 1 | A dispatched gauntlet run uses distinct job names, and branch mode is refused when an open PR to `main` has that head commit. |
| B4-6 | 7 | Engine 0.16.0 opens schema 11 only and refuses it when `query_frames` or `query_neutral` is missing. |

| C1-1 / D1-5 | 1, 5 | One definition of a harm-register row throughout: a search whose lead is **hostile, commanding or plainly wrong for the question**. Required rows at least: battery Q1098, Q1099, Q1100, Q1108 and September audit rows 1 to 4 and 9. The release table's Release A line reads "the listed harmful results fixed" (`prodigal son` and `Job` wait for Release B). |
| C1-2 | 3, 5 | A `question` row's chip label is the fixed text "Reviewed for this search" (COPY DRAFT), not an echo of the typed wording. |
| C1-3 | intro | "What they get today" means: treated like any other search, so later releases change them as they change any search. |
| C1-4 | 5, 10 | An answer-only outcome carries no `exact` block, hint or correction field. |
| C1-5 / D1-4 | 2, 10 | Every care clause in text kept by reference is void (rev 1 Item 11 deliverable 4's care sentence and its dependency on rev 1 Item 5; the December `createEngine` budget entry for care lists). Deliverable 4's note that `concordance()` is not an app's search box stays. |
| C1-6 | 1 | Deliverable 2's "any gate an item marks release target" means G13; no other gate is so marked. |
| D1-1 | 9 | On the sealed sample the blind judge may mark any returned passage as harmful for that search; that count is reported and is what the release veto and the A+ claim use (a "barred verse of the harm register" alone could hardly fire on new searches). |
| D1-2 | 3 | Reading a schema-9 artifact, the engine defaults the new columns: `answer_only` 0, `note_class` null, ordinal in declared order. |
| D1-3 | 3, 6 | Line 6.1 reads: §5 unchanged except Item 3's alias-result amendment; the pastoral-crisis requirement is untouched. |
| E4-1/F4-1 | 7 | Line 7.9 excepts a framed form that is itself a curated phrase or key: it equals its own curated form, not the bare wording's (17 such forms measured, e.g. `covenant in the bible`). A key claim also ignores a leading neutral word. Line 7.9 may be run by comparing the resolved claim and search string for every form, plus full results on a sample. |
| F4-2 | 7 | Frame removal checks for a claim after each strip and stops at the first stripped form that makes one (`women teaching in the bible` is curated; `women teaching` is not). |
| E4-2/F4-3 | 6, 7, 9 | The lead audit (standard 6.2b) and `changed-leads.mjs` also cover the first `answer` or `theme` row when it lies outside the first three passages (8 wordings measured, e.g. `hope in god`, `how to seek god`), since apps show it at the head of the reviewed section. |
| F4-4 | 5 | Add `the wicked get away with it` (leads with Psalm 139:19 through a match across a sentence end) to the harm register for Release A. |
| F4-5 | 7, 9 | Five curated phrases belong to two concepts and so make no claim (`want to give up`, `hallowed be your name`, `confidence in what we hope for`, `consider it pure joy`, `overdose`). Train 1 gives each a direct passage under the standard or removes it from one theme. |
| E4-3/F4-6 | 7 | A frame is not removed when nothing would remain; the typed text is searched. |
| E4-4 | 8 | `bookHint` is tested after frame removal ("verses about Job"). |
| S4 | 7 | Suggestions taken: seed `frames.yaml` from the framed forms already in the lexicon; record framed searches whose lead changes as fixtures. Keep the curated-wording substitution in `research()`, out of `discover()`, which `forSong` shares. |

Notes: a data-only release is not marked latest; the Release B record reports how many theme
claims come from a one-word phrase.

## What still needs Jesse

No theological ruling and no open decision. Rev 3's remaining decisions are closed as
follows, each by the plan's own recommendation or by his message of 2026-12-25:

| Rev 3 decision | Closed as |
|---|---|
| 1, what may be called an answer | Replaced by his message: existing and source-backed connections are trusted (Item 7). |
| 4, one-word hijack rows | Fire only on their full phrase (Item 8). |
| 5, covenant 4 sentence | Included in Item 10's PR. |
| 7, who writes the sealed sample | Fresh AI sessions, labelled as such (Item 9). |
| 8, origin of Versed's list | Treated as unrecorded: wordings only (Item 9). |
| 9, edition snapshots | Pinned by the builder from public-domain sources (Item 11). |
| 10, scope of trains and the target | Five trains, 80% target, stop rule (Item 9). |

His acts, which nothing else can replace:

- merge each PR (`CLAUDE.md` non-negotiable 1: a human PR merge);
- sign G2 and G8 once per release, from the packet;
- push each tag (this environment cannot);
- say go before any change in the Maskil repository (Item 6).

Repository settings only you can make (Item 1): mark `plan-lints` required, turn on
code-owner review for `main` and `release-*`, and allow Actions to open pull requests.
