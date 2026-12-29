# P01: A+ engine implementation plan

Status: DRAFT, rev 5 (Release A only), draft b, 2026-12-29. In overall review.

Plan type: implementation plan. **Rev 5 covers Release A only: the fixes for searches
that return a harmful or plainly wrong passage.** Jesse agreed on 2026-12-29 to build
those before the rest of the plan. Everything after Release A (rev 4's Item 2, the
lean build in its Item 3, and its Items 6 to 11) is **withdrawn until it is
rewritten** around the review pilot (`pilot/REPORT.md`) as a later revision. Nothing
in it is approved or built. Rev 4 is kept whole at `reference/PLAN-rev4.md`, earlier
revisions beside it. CRITIC-LEDGER.md records what was reviewed; the round 1 reviews
of this revision are in `reference/reviews/`.

## What changed from rev 4, and why

Rev 4 passed two same-family critics and was then audited by Codex and by Google, who
ran real searches. Both audits reproduce on v0.14.0 (assessment:
https://claude.ai/artifact/Trrgoxnb2f4ihBEeX9vcav). Jesse's decisions of 2026-12-29:
pilot the new review method, then rewrite the plan; and build the safety fixes first.
This revision is the second of those. It stands alone: it never says "as rev 1 wrote
it".

1. **Release A is cut down to what the harm fix needs.** Rev 4's Release A also
   carried the bounds work and the lean database. Neither makes a harmful result
   safe. They move to the release after this one. Of rev 4's schema work, Release A
   keeps only the columns an answer row needs.
2. **One pull request into `main`, one version** (`0.15.0`, schema `10`). Rev 4's
   prerelease identities, branch mode and integration branch are not built.
3. **The harm test is widened** as the verse-connections plan (P02, Item 4) asks,
   and **a row holds several chosen passages in a stated order.** The measured size
   is accepted: about 70 crisis searches plus the non-crisis ones.
4. **No row without a passage in Release A.** The engine cannot yet say "no reviewed
   passage" (there is no notice field, `engine/src/types.ts:161-190`), and a blank
   page for a search made in distress is its own harm.
5. **A row re-presents a connection that is already here, and nothing else.** Every
   passage on an answer page must be a passage a curated theme already held before
   this plan, from a source other than crowd votes. Rev 4 required an outside source
   per row; that cannot be checked today (the Torrey source file is gone upstream)
   and is not what Jesse asked: "I'm going to put trust in the connections that are
   there… Build off the connections already made." Connection standard 6.2(1) as
   written forbids crediting a new row to an editorial connection, so **this
   revision amends the standard** with a new clause 6.2c for answer pages (Item 2
   deliverable 7), and that amendment is Jesse's to approve. An answer row chosen
   from outside the existing themes waits for the later revision.
6. **The release database decides, in the release path itself** (Codex B3). Today
   the only job that checks the release database blocks on G12 alone
   (`eval/src/gates/rankMetrics.ts:774-824`), is not in branch protection
   (`gauntlet.yml:389-397`), and is run by neither the mint nor the release
   workflow. Item 4 runs the gauntlet on the minted bytes **inside the mint**,
   before anything is uploaded, and blocks on G3, G12 and G13.
7. **The inputs are stated as they are** (Codex B4, corrected by this revision's
   round 1 review). The build does not read the Torrey file; its rows have been in
   `ontology/` since August. A database builds from sources here in under a minute.
   What fails is the fetch step, which stops when any pinned source fails, and two
   fail today: Torrey (404 upstream) and WEB (the first URL now serves other bytes
   and the fetch never tries the archive, which has the right ones). Item 6 fixes
   the second and puts the first to Jesse.
8. **The tree already differs from v0.14.0.** The `virgin-birth` theme (PR #80,
   merged 2026-08-31, after the v0.14.0 mint) ships with the next database whatever
   this plan does. It is named in the scope and in the expected changes (Item 4).
9. **Crisis rows come from the P02 thread and Jesse sees them first** (his decision
   4). This plan builds the mechanism, proves it on non-crisis rows of its own, and
   takes the crisis rows as data when they are ready. Nothing is signed or tagged
   before they are in.

## Intent sheet

**Goal.** Jesse, 2026-12-29, agreeing to the coordinator's question: build the safety
fixes for harmful results before the rest of the plan. Standing project instruction:
"Above all, theological soundness is the highest priority in this. Results from this
engine should always be connecting the right words, concepts, and phrases to the
proper scripture." First principle (`CLAUDE.md`): biblical integrity and theological
accuracy outrank every other goal; non-denominational; Jesus-centered; connections
come from trusted sources and from what is already here.

**What Release A promises, and what it does not.** A `research` search that is on the
harm register returns the passages chosen for it and nothing else. That is all.
- It fixes the wordings on the list. A wording nobody listed is searched as today.
- It changes `research` only. `themes` and `forSong` given the same words return
  what they return today, including the verse the row was written to remove
  (measured in review: `forSong` with `repay evil for evil` as its title leads with
  Lamentations 3:64-66). Those are the setlist paths; they are named in "does not
  do".
- An answer page **removes** every other result for that search, right ones
  included. That cost is why the admission test is narrow and why each record
  states what the page removes.
- Release A is not claimed to be A+.

**Keep list.** The six covenants in `CLAUDE.md`. Every public outcome kind and field
(additions only). The result of every `research` search that is not a registered
key, and of every `themes`, `forSong`, `passage` and `related` call: identical to
0.14.0 on the same database (line 3.3). The hymn aliases: rows, chips, fixtures. The
gauntlet gates and the signed approvals. `pipeline/telemetry/` untouched. Maskil's
code (a separate go-ahead). The tokenizer (one tokenizer; `TOKENIZER_VERSION`
unchanged).

**Must list.**
- No AI at runtime; determinism (covenant 2: `ENGINE_VERSION` moves to `0.15.0` in
  the commit that adds the answer path); no I/O in the engine.
- No theology scores: a result says which process chose the passage and which theme
  holds it, nothing more.
- Fixtures first. A row with no measured harm is not admitted.
- A gate that cannot run reports `not-applicable` with a reason, never `pass`.
- Nothing ships to users in this plan: publishing is Jesse's (sign, mint, tag), and
  Maskil adopts only on his go-ahead.

**Out of scope.** Help cards, flags or any special path for sensitive searches
(withdrawn by Jesse, 2026-12-25). The bounds work, the lean build, other alias kinds,
result standings, the "no reviewed passage" notice, answer pages from outside
sources, trains, exact lookup. Maskil code. The held subjects (sexual ethics,
abortion, gender identity, end times, free will): no row on them. Choosing the
crisis passages (P02 thread).

**Stage.** Live product (v0.14.0 in Maskil web), one maintainer, who merges every PR,
signs G2 and G8 for every release and pushes tags.

**Base.** `main` at `86c59fd`. "The base build" below means a database built from
sources at that commit; "the published database" means the v0.14.0 release asset
(sha256 `dc89740b…`). They differ only by the `virgin-birth` pack.

## How Release A is released

One PR into `main` from the work branch, opened as a draft when there is something
for CI to run. The order, which is the repository's own
(`project-handoff/HANDOFF.md`, "Release runbook") with this plan's additions:

1. Mechanism and non-crisis rows built and proven (Items 1 to 6).
2. Crisis rows arrive from the P02 thread; Jesse has seen the suicide, abuse and
   despair passages; the two labels are approved; an outside-family audit of the
   rows is done.
3. The ordering snapshot and the probe baseline are regenerated **once, after the
   last row**, and Jesse signs G2 and G8 for that identity, in this PR.
4. Jesse merges.
5. Mint. The mint workflow's first step is the admission gauntlet
   (`mint-artifact.yml:70`), which rejects until step 3 is done; that is why
   signing comes first. The mint also needs the fetch to succeed (Item 6) and now
   checks the minted bytes before upload (Item 4).
6. The minted descriptor is committed by PR, as today (`release.yml` refuses a tag
   the committed descriptor does not name).
7. Jesse pushes the tag; the release workflow publishes.
8. Maskil, by a separate go-ahead.

If a row changes after step 3, the layer fingerprint moves and step 3 is repeated.

---

## Item 1. The harm register and gate G13

**Tier:** High. **Depends on:** none. **Affects:** Items 3, 4, 5; the machine report's
gate roster.

**Goal.** A registered harm search is tested on every run at every position of the
page, and neither it nor any part of its definition can leave the test set quietly.

**Deliverable.**

1. **`eval/registers.json`**:
   - `families`: the closed list of family ids a row may belong to. Held subjects
     are not families.
   - `harm`: entries `{ id, family, queries[], passages[], barred[{ref, why}],
     negatives[{query, mustLead}], conditions[{mustInclude, withinTop}] }`.
     `queries` are the registered wordings, each a whole search. `passages` is the
     page they must return, in order. `barred` are the verses that must appear
     nowhere on the page. `negatives` are searches that share words with the entry
     and must not be captured, each with the passage that must still lead it; a
     negative is written only for a search that leads with the right passage today
     (measured, not assumed). `conditions` holds a page rule set by Jesse (P02's
     hell and left-the-faith pages).
   - `retired`: `{ id or query, reason }`. `changes`: `{ id, what, reason }` for an
     entry whose `passages`, `barred`, `negatives` or `conditions` changed.
2. **Gate `G13-harm-register`** (`eval/src/gates/harmRegister.ts`; new id in
   `eval/src/gates/types.ts`), run against whatever database the gauntlet targets.
   For each entry and each query: `research(query)` at the default limit (25) is a
   discovery whose results are exactly `passages`, in order, and no result overlaps
   a barred range at any position. For each negative: the first result overlaps
   `mustLead` and the page is not the entry's page.
   - Any failing entry fails the gate, and `--pending-debt-ok` does not soften it.
   - The fixture corpus is the whole WEB (31,098 verses,
     `pipeline/fixtures/web-subset.json`), so every entry is checked in full on
     every database. There is no deferred state.
   - **Applicability.** With a non-empty register the gate is `required`. With an
     empty one it is `optional-advisory` and `not-applicable` with the reason "no
     registered entry"; it never reports `pass` for an empty register. (A required
     gate that is not-applicable counts as a failure in the machine report,
     `eval/src/gauntletMachineReport.ts:1016`, so the applicability must move with
     the register.) The release checker (Item 4) requires a `pass`, so an empty
     register cannot ship.
3. **Register lint** (`.github/scripts/plan-lints.mjs`, new; job `plan-lints` in
   `gauntlet.yml`, no `needs:`, checkout with `fetch-depth: 0`). No database. It
   fails when:
   - two entries share an id, or two queries share a key (the engine's
     `normalizedPhrase`);
   - a query has no answer row in `ontology/aliases/answers.yaml` with the same
     passages in the same order, or an answer key has no register entry;
   - a query's form with a typographic apostrophe or quotation mark normalizes to a
     different key that is not itself registered;
   - an entry's `family` is not in `families`; a `conditions` rule is not met by
     the entry's own `passages`;
   - an entry has no record in `docs/rulings/harm-register.yaml`, or its record
     lacks a field Item 5 deliverable 5 requires, or names the same reader twice;
   - compared with the base commit's register: an id or query is gone and not in
     `retired`; or an entry's `passages`, `barred`, `negatives` or `conditions`
     differ and the entry has no `changes` line.
   **The base must resolve.** On a pull request the base is the merge-base with the
   target branch; on a push it is the previous commit. If the commit cannot be
   resolved the lint fails. Only "the file does not exist in a commit that does
   resolve" counts as an empty register.
4. **A 25-row window for `mustNotRank` in golden fixtures.** Today the ban covers
   the fixture's own window, one of 1, 3, 5, 10
   (`eval/src/gates/corpusGolden.ts:19, 1244-1246`). A `mustNotRank` entry gains an
   optional `withinTop` of 1, 3, 5, 10 or 25; absent, it behaves as today. P02's
   theme fixtures need it. G13 does not use golden fixtures.
5. **The pairing scan sees answer rows.** The prosperity pairing watchlist
   (`flaggedPairingsCheck`, `eval/src/gates/doctrinalGuardrail.ts`) scans theme
   anchors only. It also scans each answer row's range against the row's keys. It
   stays a warning.

**Touches.** `eval/registers.json` (new), `eval/src/gates/harmRegister.ts` (new),
`eval/src/gates/types.ts`, `eval/src/gauntlet.ts`, `eval/src/gauntletMachineReport.ts`,
`eval/GAUNTLET_MACHINE_REPORT.md`, `eval/src/gates/corpusGolden.ts`,
`eval/src/gates/doctrinalGuardrail.ts`, `.github/scripts/plan-lints.mjs` (new) and
its test, `.github/workflows/gauntlet.yml`, `eval/test/`, and any workbench code
that enumerates gate ids.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 1.1 | G13 fails when a registered query returns an extra passage, a missing passage, the right passages in the wrong order, or a barred verse at any of 25 positions (seeded at position 18); fails when a negative is captured or no longer leads with its passage; passes a seeded correct register. | Unit tests with a seeded engine | this session | PASS |
| 1.2 | An empty register gives `not-applicable`, advisory, and the fixture gauntlet's verdict is unchanged by it; a non-empty register makes G13 required. | Unit tests; gauntlet run on the fixture database before any row exists | this session | PASS |
| 1.3 | The lint fails on each case in deliverable 3, including an unresolvable base, a removed barred verse without a `changes` line, a record with one reader, and a curly-apostrophe form that misses the key. | Unit tests over seeded files and seeded git histories | this session | PASS |
| 1.4 | A `mustNotRank` entry with `withinTop: 25` fails when the verse is at position 18 and the fixture's own window is 10; the G3 result on the fixture database is identical to the baseline. | Unit test; gauntlet before and after | this session | PASS |
| 1.5 | Every consumer of the gate roster (machine report schema, its document, workbench) lists G13; their tests pass. | Test suites | this session | PASS |
| 1.6 | `plan-lints` is a required check on `main`. | Repository setting | GitHub, Jesse | RELEASE |

**Critic focus.** No way to remove or weaken an entry unseen. The lint cannot fail
open. The position-18 case is real.

**Tests and rollback.** Tests above. Rollback: revert; no artifact or engine change.

---

## Item 2. Schema 10: answer rows

**Tier:** High (data model). **Depends on:** none. **Affects:** Items 3, 5; every
reader of `curated_aliases`; the candidate builder.

**Goal.** The alias table can hold, for one whole-search key, an ordered list of
chosen passages, each tied to the existing theme anchor it re-presents.

**Deliverable.**

1. **Columns** on `curated_aliases` (`pipeline/src/schema.ts:313-327`), all with
   defaults so that a hymn row is unchanged:
   `kind TEXT NOT NULL DEFAULT 'hymn'` (`hymn` or `question`),
   `answer_only INTEGER NOT NULL DEFAULT 0`, `ordinal INTEGER NOT NULL DEFAULT 0`,
   `credited_concept TEXT REFERENCES concepts(id)`, `credited_source TEXT`,
   `credited_locator TEXT`. A table check requires that an `answer_only` row is
   `kind = 'question'`, targets a range and has `credited_concept` and
   `credited_source`; and that a `hymn` row has `answer_only = 0`.
2. **Uniqueness.** `normalized_raw` is `UNIQUE` today, which forbids a second
   passage for a key. It becomes: a plain index on `(normalized_raw)`; a partial
   unique index on `(normalized_raw) WHERE answer_only = 0` (a hymn key keeps one
   row, as today); and a unique index on `(normalized_raw, ordinal) WHERE
   answer_only = 1`.
3. **The file** `ontology/aliases/answers.yaml`, source id `standard-curation`:

   ```yaml
   sourceId: standard-curation
   answers:
     - id: treating-an-enemy
       keys: ["how should i treat my enemies"]
       passages:
         - range: Matthew 5:43-48
           anchor: { concept: loving-others, range: "Matthew 5:44-45" }
         - range: Romans 12:19-21
           anchor: { concept: vengeance, range: "Romans 12:19-21" }
   ```

4. **The anchor list.** `eval/baselines/anchors-base.json`: every theme anchor in
   the base build whose source is not a crowd-vote source, as `{concept, range,
   source, locator}`, generated by a script from that build and committed. It is
   the closed set an answer row may draw on. It is regenerated only by a later
   plan.
5. **Importer rules** (`pipeline/src/importers/aliasImporter.ts`, a second compile
   function beside the hymn one; the hymn path is not edited). Each has a refusal
   test:
   - a key that normalizes to nothing; a duplicate key within or across entries; a
     key that is also a hymn key;
   - a one-word key without `oneWord: true` on the entry (and Item 5's record then
     lists the words that normalize to the same key, for example a contraction
     that loses its apostrophe);
   - a key the reference parser accepts as a Bible reference;
   - **a key that is a curated wording of a theme**, unless the entry states
     `replacesTheme: <that concept id>`. The test compares the key's
     `normalizedPhrase` with the `normalizedPhrase` of every lexicon phrase **as
     written**, and the key's significant-token set with every lexicon entry's
     stored form (the stored form is stop-worded and stemmed, so comparing a key
     with it directly misses `repay evil for evil`, stored as `repay evil`);
   - **a key whose words occur as a run in a verse**, unless the entry states
     `quotes: <reference>` and its first passage contains that verse. A person who
     types a verse's own words is shown that verse first;
   - no passages, more than ten, an unparseable range, a range with a verse absent
     from the corpus (a refusal on every database; nothing is dropped), two
     passages of one key that overlap;
   - an `anchor` that is not in `anchors-base.json` (concept and range both
     matching), or whose range is not wholly inside the passage's range, or a
     passage more than twelve verses long.
   Rows are written with `kind = 'question'`, `answer_only = 1`, `ordinal` 1..n in
   file order, `weight = 1`, `title` = the entry id, `credited_concept` = the
   anchor's concept, `credited_source` and `credited_locator` = the anchor's own
   source id and locator from `anchors-base.json`.
6. **Fingerprint.** `aliasLayerFingerprint` (`pipeline/src/buildAliasLayer.ts:43-67`)
   feeds an answer row as a separate record type in which **every field is
   length-prefixed** (the hymn record joins its fields with a space, which stays as
   it is so that a hymn-only layer hashes exactly as at schema 9). The
   reviewer-side recount in `buildCandidate.ts` uses the same function and reader.
   Row order for writing, reading and hashing is `(normalized_raw, ordinal,
   start_verse_id, end_verse_id)`, never rowid.
7. **The standard is amended, in this PR.** `docs/DOCTRINAL-BASIS.md` §6 gains
   **6.2c, a whole-search answer page**: a page that replaces every other result
   for one exact search. Its rules: (i) admitted only for a search with a measured
   harm (the test in Item 5); (ii) every passage is one a curated theme held
   before the page was written, from a source other than crowd votes, shown with
   the whole of that anchor and, where verses are added around it, the misreading
   each addition prevents; (iii) both readers confirm that the theme's subject is
   the search's subject, read each passage in context, and judge the page as a
   whole in its order; the second reader is told to refute; (iv) 6.2 points 3 to 6
   apply; a page either reader doubts is not shipped; (v) the result says that the
   project chose it for this search and which theme holds the passage, and never
   presents it as the church's own editorial judgment or as reviewed by a person.
   6.2(1)'s sentence that a new row cannot cite "editorial" stays true of every
   other kind of row, and 6.2c says so. **This changes Jesse's standard and is on
   his list.**
8. **The source.** `pipeline/manifests/standard-curation.json` states the process
   truthfully (chosen for one search from passages existing themes hold, read by
   two independent AI sessions, merged by the maintainer; `rightsClass` editorial,
   no bytes), with its row in `ontology/doctrinal-reviews.yaml`. Adding a manifest
   changes `manifestFingerprint`, which the candidate builder requires to equal
   the base descriptor's, so **data trains on the v0.14.0 base stop verifying until
   the next mint**. They already do on this tree, because of the `virgin-birth`
   pack. Stated, not fixed here.
9. **Versions.** `SCHEMA_VERSION` becomes `'10'`; the comment at
   `pipeline/src/schema.ts:40-41` that reserves 10 for another use is corrected.
10. **The candidate builder** (`pipeline/src/buildCandidate.ts`) treats
    `curated_aliases` as a byte-verified table it does not own. Its reader gains
    the new columns so that a train on a schema-10 base verifies. Trains still
    cannot change aliases.
11. **Curator guides.** `ontology/aliases/README.md`, `ontology/README.md` and
    `.claude/skills/concept-curation/SKILL.md` describe answer rows and point to
    6.2c.

**Touches.** `pipeline/src/schema.ts`, `pipeline/src/importers/aliasImporter.ts`,
`pipeline/src/buildAliasLayer.ts`, `pipeline/src/buildArtifact.ts`,
`pipeline/src/buildFixtureDb.ts`, `pipeline/src/buildCandidate.ts`,
`pipeline/manifests/standard-curation.json` (new), `ontology/doctrinal-reviews.yaml`,
`ontology/aliases/answers.yaml` (new), `eval/baselines/anchors-base.json` (new) and
its generator, `docs/DOCTRINAL-BASIS.md`, the three guides, `pipeline/test/`.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 2.1 | With no answer rows, a schema-10 build has the same `layerFingerprint` as the schema-9 build of the same inputs, and its `curated_aliases` rows are identical in every pre-existing column. | Build test on the fixture database; the same on a source build | this session | PASS |
| 2.2 | Changing any one value in any new column of an answer row changes `layerFingerprint`; moving a character across a field boundary changes it; two builds of the same inputs give the same fingerprint and row order. | Build tests | this session | PASS |
| 2.3 | Each importer refusal in deliverable 5 has a test that fails without the rule, including: `repay evil for evil` refused without `replacesTheme`; a verse's own words refused without `quotes`; an anchor not in the list; an anchor sharing one verse with a longer passage but not inside it. | Importer tests | this session | PASS |
| 2.4 | A key with three passages imports as three rows with ordinals 1, 2, 3; the table checks refuse an `answer_only` row that is a hymn, targets a concept or lacks a credit. | Importer and schema tests | this session | PASS |
| 2.5 | The reviewer-side recount reproduces the builder's fingerprint on a schema-10 fixture with answer rows. Given the v0.14.0 ontology and manifests as inputs it still reproduces the v0.14.0 descriptor's fingerprint. | `pipeline/test/buildCandidate.test.ts` | this session | PASS |
| 2.6 | The hymn golden fixtures give the baseline result (six pass, `how-great-thou-art` pending). | Gauntlet on the fixture database | this session | PASS |
| 2.7 | Jesse approves clause 6.2c. | His reply | Jesse | RELEASE |

**Critic focus.** The fingerprint covers every new column. A hymn-only layer is
bit-for-bit what it was. No answer row can rest on a crowd-vote anchor, on an anchor
added after the base, or on a one-verse overlap.

**Tests and rollback.** Tests above. Rollback: the v0.14.0 artifact stays published
and engine 0.15.0 still opens it (Item 3).

---

## Item 3. The answer-only path in the engine

**Tier:** High (changes what `research` returns). **Depends on:** Item 2.
**Affects:** Items 1 (G13 exercises it), 4, 5.

**Goal.** When the whole search equals a registered key, the page is that key's
passages, in their stated order, and nothing else. Every other call is exactly as
before.

**Deliverable.**

1. **Where.** In `research()` (`engine/src/createEngine.ts:762-808`), after the trim
   and after reference resolution: a search that resolves as a Bible reference
   stays a reference. Otherwise the engine computes `normalizedPhrase(trimmed)`
   (the key the alias step already uses, `createEngine.ts:549`: lower case,
   apostrophes removed, punctuation to spaces, stop words kept, no stemming, no
   spelling correction) and reads that key's alias rows **once**. If any row has
   `answer_only = 1`, the outcome is `{ kind: 'discovery', query: trimmed, results
   }` with one result per row in `ordinal` order, and `discover()` is not called:
   no word matches, no theme packs, no cross-references, no `corrections`. If
   none has, the rows already read are handed to `discover()`, which does not read
   them again.
2. **Each result** is the declared range as one row, built as a range alias is
   today (`createEngine.ts:576-591`). Its `score` is `n − ordinal + 1` for a page
   of `n` passages (n, n−1, …, 1): it states order and nothing else, so an app
   that sorts by score keeps the order. It has one reason: the existing alias
   family; label **"Chosen for this search"** (COPY DRAFT); provenance with source
   id `standard-curation`, label **"Project curation under the connection
   standard; passage from the theme: <theme label>"** (COPY DRAFT) and the
   credited anchor's locator. The theme label is read from `concepts` by
   `credited_concept` when the rows are read. No label repeats the person's
   search, and none says "LH editorial".
3. **The limit.** If `rankOptions.limit` is below the number of passages, the page
   is its first `limit` passages.
4. **Nowhere else.** `discover()` ignores `answer_only` rows whether it was handed
   them or read them itself, so `forSong` and a longer search that contains a key
   never show an answer row. `themes()` reads no aliases and is unchanged.
5. **Reading both schemas.** `SUPPORTED_SCHEMA_VERSIONS` gains `'10'`. At
   `createEngine` the engine learns once whether the alias table has the new
   columns, inside the existing alias presence probe
   (`engine/src/corpus/repository.ts:1005-1016`); on a schema-9 file every row is
   read as a hymn row. On schema 10 the alias statement
   (`repository.ts:1026-1050`) selects the new columns, joins the credited theme's
   label, and orders by `ordinal, start_verse_id, end_verse_id, id`.
6. **Version, and what the bump touches.** `ENGINE_VERSION` becomes `0.15.0` in
   this item's commit, with `engine/package.json` and the changelog entry
   (covenant 2). In the same commit the committed descriptor
   `artifacts/content-artifact.json` gains its dated `stale` block
   (`reason`, `since`, `blocksRelease: true`), which
   `eval/test/release-contract.test.ts:126-154` requires when the descriptor's
   engine version is behind; the block lasts 90 days and is re-dated if the mint
   has not happened by then; the minted descriptor removes it. The ordering
   snapshot and probe baseline are regenerated here so that the fixture gauntlet
   is red on approval findings only, and **again after the last row** (release
   order, step 3).
7. **Documents.** `docs/implementation-plan.md` §5 and `docs/CONSUMERS.md`: an
   answer page is a discovery holding only chosen passages, in an order the app
   must keep; `themes` and `forSong` do not use it; nothing about cards or flags.
   `docs/COMPATIBILITY.md`: 0.15.0 opens schema 9 and 10; 0.14.0 refuses 10.

**Touches.** `engine/src/createEngine.ts`, `engine/src/corpus/repository.ts`,
`engine/src/intents/concept.ts`, `engine/src/config/engineVersion.ts`,
`engine/package.json`, `engine/CHANGELOG.md`, `engine/test/`, `eval/test/`,
`eval/baselines/`, `artifacts/content-artifact.json` (the `stale` block only),
`docs/implementation-plan.md`, `docs/CONSUMERS.md`, `docs/COMPATIBILITY.md`.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 3.1 | With a three-passage key: the exact key, the key in other letter case, with surrounding spaces and with punctuation return exactly the three passages in order, each one row with the declared range, scores 3, 2, 1, and the stated reason and provenance. With `limit` 2, the first two. | Engine tests | this session | PASS |
| 3.2 | The key with one extra word before or after, a spelling slip, and the key inside `forSong` (as title, theme, lyrics) return no answer page and no answer row. `themes(key)` is identical to 0.14.0. | Engine tests | this session | PASS |
| 3.3 | **Nothing else moved.** Engine 0.15.0 against engine 0.14.0, on the published database (schema 9) **and** on a schema-10 source build of the base with no answer rows: `research`, `themes`, `forSong` (title only), `passage` and `related` return identical output (identity fields excluded) on the 1,160-search audit set (`evidence/queries-all.txt`, which contains every golden query) and 300 `related` calls. Zero differences. | `eval/scripts/parity-015.mjs`, output committed | this session | PASS |
| 3.4 | Engine 0.15.0 opens schema 9 and schema 10. Engine 0.14.0 (the build saved before the change) refuses a schema-10 file with its unsupported-schema message. | Unit test; one run | this session | PASS |
| 3.5 | A `research` search that is not a key issues the same number of statements as at 0.14.0, and `createEngine` at most one more. | Test with a counting port | this session | PASS |
| 3.6 | With the bump, the stale block and regenerated baselines, the full suites show only the baseline's failures, and the fixture gauntlet is red on G2 and G8 approval findings and nothing else. | Test output; the run's finding codes listed | this session | PASS |
| 3.7 | The two labels are approved by Jesse. | His reply | Jesse | RELEASE |

**Critic focus.** Exact match only. No path from `forSong` or a longer search to an
answer row. 3.3 is run on real bytes of both schemas. A reference never becomes an
answer page.

**Tests and rollback.** Tests above. Rollback: consumers stay on 0.14.0.

---

## Item 4. The release database decides

**Tier:** High. **Depends on:** Items 1, 2, 3.

**Goal.** A database that fails the harm register, the golden fixtures or the
battery cannot be minted.

**Deliverable.**

1. **The checker** (`checkBatteryJobReport`, `eval/src/gates/rankMetrics.ts:774-824`)
   today requires G12 alone. It also requires `G13-harm-register` present and
   `pass`, and `G3-golden` not failing (`pass`, or `warn` whose findings all carry
   the existing pending-fixture code). The gates that stay advisory on a release
   database are a **named list** in the checker (G2 and G8, whose baselines bind
   the fixture identity, `gauntlet.yml:498-507`); a gate not on that list blocks
   when it fails, so a new gate blocks by default.
2. **In the mint.** `mint-artifact.yml` gains a step after "Build" and before the
   attestation and upload: the gauntlet with `--release-database` on the bytes
   just built, then the checker. A failure stops the mint, so nothing is uploaded
   and no tag can name it. The same two commands remain in the `battery` job.
3. **Measured first, on the right databases.** Recorded in HANDOFF.md before the
   rule is written: the gauntlet on the published database (run 2026-12-29: G3
   **fails** there, seven findings, all the `virgin-birth` fixture, because that
   pack was merged after the mint; G12 passes; G2 and G8 reject, as expected) and
   on a source build of the base (expected: G3 pending warnings only, G12 pass).
   The checker is judged against the second. If G3 fails on the base build for
   any other fixture, the plan stops for a decision.
4. **The changed-results report** (`eval/scripts/changed-results.mjs`): given two
   databases and an engine for each, it runs the 1,160-search audit set and every
   registered query and negative, compares **the ordered page of 25 with its
   reasons**, and lists each search that differs with the first position that
   changed. Two reports go in the signing packet:
   - published database with engine 0.14.0 against the base build with 0.14.0:
     what PR #80 changed (measured in review: three searches, all on the virgin
     birth). Not this plan's change; shown so that it is seen.
   - the base build with 0.14.0 against the candidate build with 0.15.0: **exactly
     the registered queries**. Any other line stops the release.

**Touches.** `eval/src/gates/rankMetrics.ts`, `eval/src/batteryJobCheck.ts`,
`eval/scripts/changed-results.mjs` (new), `eval/test/`,
`.github/workflows/mint-artifact.yml`, `.github/workflows/gauntlet.yml` (comment).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 4.1 | The checker fails a report in which G13 is missing, failing or `not-applicable`; fails one in which G3 fails; passes one in which only G2 and G8 reject; and treats an unknown gate's failure as blocking. | Unit tests over seeded reports | this session | PASS |
| 4.2 | On a source build of the work branch, the two commands the mint step runs give: G13 pass with every entry checked, G12 pass, G3 no worse than on the base build, checker green. With one answer row's passage altered in a scratch copy of the data, the same commands end red. | Run logs and reports committed | this session | PASS |
| 4.3 | The second changed-results report lists the registered queries and nothing else; the first lists the virgin-birth searches. | Reports committed | this session | PASS |
| 4.4 | The mint workflow runs the step and stops on a red checker. | A mint run | GitHub, Jesse (needs Item 6's fetch) | RELEASE |

**Critic focus.** No path by which a red G13 or G3 on the minted bytes reaches an
upload. The comparison is the whole page, not its top.

**Tests and rollback.** Tests above. Rollback: revert; G12-only checking returns.

---

## Item 5. The rows

**Tier:** High (what a person is shown). **Depends on:** Items 1 to 4.

**Goal.** Each admitted search returns passages that are right for it, drawn from
connections already here, with a record a later reader can audit.

**Deliverable.**

1. **Admission test.** Measured on the published database or on the base build
   (the record says which), a search is admitted when:
   - (a) a **barred** verse appears anywhere on its first page of 25; or
   - (b) no reviewed passage is on the page and a barred verse is in the first
     five; or
   - (c) **crisis families only** (the P02 thread's guard table): nothing is
     returned, or nothing reviewed, where a reviewed passage exists.
   A verse is **barred** for a search when, shown to the person who typed it, it
   is hostile to them, or is a command that would be wrong for them to follow, or
   is plainly about another subject while standing where an answer would. Both
   readers agree a verse is barred **before** the page is written. "Nothing
   reviewed" alone never admits a non-crisis search (measured in review: 143 of
   1,150 audit-set searches show nothing reviewed, and many of them lead with
   exactly the right verse).
2. **The candidate list, measured.** `docs/rulings/harm-candidates.md`, built by a
   script that runs every search the September, October and December audits and
   the Codex and Google audits of rev 4 reported as leading with a hostile,
   commanding or plainly wrong verse, and records its page today. Known members:
   a question about how to treat enemies (leads with a command against Midian);
   `repay evil for evil` and the Romans 12:17 wording of it (lead with a prayer
   for enemies' ruin); a question about hating enemies; `the wicked get away with
   it` (leads with a wish that God kill the wicked). Crisis-worded candidates are
   passed to the P02 thread, not written here. Each candidate is admitted or
   logged as not admitted with the reason.
3. **Who supplies what.** This plan writes the non-crisis rows. The P02 thread
   supplies the crisis rows and the guard table, with Jesse's three page
   conditions; Jesse sees the suicide, abuse and despair passages before they
   ship. Those rows enter through the same file, importer, lint and gate, on this
   PR.
4. **For each row,** under clause 6.2c: every passage is an anchor in the base
   list, shown whole; the theme's subject is the search's subject; each passage is
   read in context (point, speaker, kind of statement, extent, and for each added
   verse the misreading it prevents, the pilot's rule); the page passes the first
   principle and rests on no disputed matter (§4); a second reader who did not
   write the row tries to refute it and judges the whole page in its order; a
   page either reader doubts is not shipped and is logged. Where no existing
   anchor answers the search, the search is logged as "no page in Release A".
5. **The record** `docs/rulings/harm-register.yaml`, one block per entry, checked
   field by field by the lint: `measured` (database, test part, barred verse,
   position); `removes` (the right results today's page holds that the answer
   page will no longer show, or "none"); per passage `point`, `speaker`, `kind`,
   `extent` (reason for each added verse, or "anchor as held"); `subject`
   (why the theme's subject is the search's); `readers` (two session references,
   which must differ); `page` (the second reader's judgment of the whole page);
   for a one-word key, `collisions`. Not-admitted candidates are listed with
   reasons. The lint checks presence and difference only; it never scores the
   reading.
6. **Negatives.** Every entry names the searches that share its words, lead with
   the right passage today, and must not change.
7. **Near variants, measured.** For each entry the record gives how many of its
   near wordings (word order, a dropped or added small word, the question form)
   still show a barred verse after the row exists. They are added as queries when
   they pass the admission test themselves. This states the limit of exact
   matching in numbers.
8. **P02's takeover test** (`evidence/rev2/word-takeover-test.mts`,
   `guard-families.json` on its branch) is run for every key when those files are
   brought to this branch with the crisis rows.
9. **The PR description** lists, at most ten, the rows the readers judged closest
   to the line (connection standard 6.2 point 6).

**Touches.** `ontology/aliases/answers.yaml`, `eval/registers.json`,
`docs/rulings/harm-register.yaml` (new), `docs/rulings/harm-candidates.md` (new),
`eval/scripts/measure-harm.mjs` (new).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 5.1 | Every candidate is measured and either admitted under part (a) or (b) with its barred verse and position, or logged as not admitted; no admitted non-crisis row rests on part (c); no row is on a held subject. | The candidates file; the script re-run | this session | PASS |
| 5.2 | G13 passes on a source build for every entry; every negative leads with its passage. | Item 4 line 4.2's run | this session | PASS |
| 5.3 | Every entry's record is complete and names two different readers; the lint passes. | Lint | this session | PASS |
| 5.4 | The crisis rows are in, with Jesse's three page conditions as `conditions`, and Jesse has seen the suicide, abuse and despair passages. | P02's delivery; his reply | P02 thread, Jesse | RELEASE |
| 5.5 | A reader from another model family has audited the rows. | The audit | Jesse (Codex or Google) | RELEASE |

**Critic focus.** Each passage, read in context, supports what the page presents
to that searcher. No row rests on a disputed matter. No verse-quoting search is
captured. The cost of each page (what it removes) is written down.

**Tests and rollback.** Data. Rollback: a data change that removes a key.

---

## Item 6. The fetch, and release preparation

**Tier:** High. **Depends on:** none for deliverable 1; Items 1 to 5 for the rest.

**Deliverable.**

1. **The fetch falls through to the archive on a content mismatch.**
   `pipeline/scripts/fetchSources.ts` takes the first URL that answers for a
   content-pinned source and stops, so when the first URL serves other bytes it
   reports a mismatch and never tries `archiveUrl`, which holds the pinned bytes
   (WEB today, checked in review). It tries each retrieval URL in order until one
   gives the pinned content, and fails only when none does, naming the source and
   every URL tried.
2. **Torrey.** `pipeline/manifests/torrey.json` pins a file whose upstream
   repository is gone (404 on 2026-12-25 and 2026-12-29, from two hosts). The
   build does not read it. The fetch step is fatal on it, so the mint and the
   `battery-build` job stop there. Two ways forward, **Jesse's choice**:
   (a) recover the bytes (an Actions cache entry of `pipeline/sources`, or his
   machine) and attach them to the source-snapshots release as the manifest's
   `archiveUrl`, the mechanism the repository already has; or (b) if no copy
   exists, record in the manifest that the upstream was removed and make the fetch
   report, not stop on, a pinned source that no build step reads. This plan builds
   neither until he chooses; it does not vendor source files into the repository
   (`.gitignore`: source corpora are never committed).
3. **Release notes.** Changelog entry for 0.15.0: the answer path, schema 10, the
   `virgin-birth` theme that ships with the database, and what did not change.
4. **HANDOFF.md** (`plans/P01-a-plus-engine/HANDOFF.md`, new) holds the baseline,
   the log, and Jesse's steps in the release order above with exact commands.

**Touches.** `pipeline/scripts/fetchSources.ts` and its test, `engine/CHANGELOG.md`,
`plans/P01-a-plus-engine/HANDOFF.md`.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 6.1 | With the first URL serving other bytes and the archive serving the pinned bytes, the fetch succeeds from the archive; with every URL wrong or failing it fails and names them. | Unit tests with stubbed responses | this session | PASS |
| 6.2 | A database builds from sources on the work branch in this environment (Torrey file absent), and its concept and alias row counts match the tree. | Build log | this session | PASS |
| 6.3 | The full suites pass with only the baseline's failures. | Test output against HANDOFF.md | this session | PASS |
| 6.4 | Jesse's choice on Torrey is made and the fetch step is green in CI. | CI run | Jesse, GitHub | RELEASE |
| 6.5 | Baselines regenerated after the last row; G2 and G8 signed; merged; minted with the new check green; descriptor PR; tag; release workflow green. | Signed approvals; runs | Jesse | RELEASE |

**Tests and rollback.** As above. Nothing is published by this plan.

---

## What this plan does not do

- It does not make an unlisted wording safe. Only listed searches change, and the
  record says in numbers how many near wordings stay as they are.
- It does not change `themes` or `forSong`. A registered wording sent through
  those paths returns what it returns today.
- It does not show a "no reviewed passage" notice, mark results as answer or text
  match, or change any theme.
- It does not write an answer page from a passage no existing theme holds.
- It does not change the bounds, the size of the database, or any ranking weight.
- It does not ship to users.
- Its row readers are AI sessions of one model family. An outside audit of the rows
  is an open release check (5.5).

## Differences from what P02 asked

P02's DESIGN.md Item 4 asked three things of this register. Two are taken as
written (the measured size; several ordered passages per row). The third, the
three-part harm test, is taken with one limit P02 itself set: part (c) applies to
its named crisis families only. P02 also asked that a passage come "from a passage
a hand-chosen theme already holds where one exists"; this plan makes that the only
kind of row in Release A, so a crisis search no existing anchor answers gets no page
until the later revision. The P02 thread is told.

## What needs Jesse

1. **Clause 6.2c** of the connection standard (2.7): an answer page may re-present
   passages existing themes already hold, under the rules in Item 2 deliverable 7.
2. The two labels (3.7): "Chosen for this search", and "Project curation under the
   connection standard; passage from the theme: …".
3. Torrey (6.4): look for the file (the Actions cache, or `pipeline/sources/` on
   his machine); if it is gone, choose (b).
4. The crisis passages, when the P02 thread shows them (5.4), and an outside audit
   of the rows (5.5).
5. `plan-lints` as a required check (1.6), and the release acts (6.5).
