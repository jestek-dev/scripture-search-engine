# P01: A+ engine implementation plan

Status: BUILD UNVERIFIED with amendment B (2026-12-31, 19:15 Eastern; `AMENDMENT-B.md`, the fixes after the two outside audits): everything built passed its critics and the final sweep (last at bdd4bd0), and two points of item B4 wait for Jesse's own answers (B4.1, B4.4(b)); no signature and no merge meanwhile. Before the audits: BUILT, CHECKS PENDING, rev 5 (Release A only): every item and the final sweep passed on 2026-12-31 (commit 588dee0). Torrey: option (b), decided by Jesse on 2026-12-31. The release checks still open are in `HANDOFF.md`. APPROVED by Jesse, rev 5, 2026-12-29 16:52 Eastern, plan folder at commit 898df29. Overall review passed in round 5 (both critics, commit 81e2d90); the minors from that round are in the table at the end. Read with `AMENDMENT-A.md` (Jesse's rule for a single word, 2026-12-29), which replaces what Items 2, 3 and 5 say about lead pages.

Plan type: implementation plan. **Rev 5 covers Release A only: the fixes for searches
that return a harmful or plainly wrong passage.** Jesse agreed on 2026-12-29 to build
those before the rest of the plan. Everything after Release A (rev 4's Item 2, the
lean build in its Item 3, and its Items 6 to 11) is **withdrawn until it is
rewritten** around the review pilot (`pilot/REPORT.md`) as a later revision. Nothing
in it is approved or built. Rev 4 is kept whole at `reference/PLAN-rev4.md`, earlier
revisions beside it. CRITIC-LEDGER.md records what was reviewed; the reviews of
this revision's drafts are in `reference/reviews/`.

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
5. **What may stand on a page.** Jesse, 2026-12-25: "I'm going to put trust in the
   connections that are there and that you will add. … Use the resources for
   connections and trusted sources. Build off the connections already made." A
   passage on a page therefore has one of three warrants, and its record says
   which: (a) it contains, whole, a passage a curated theme already held at the
   base, from a source other than crowd votes, with only the context needed to
   read it; (b) Torrey's topical data names it for the subject, checked by machine
   against the dataset committed in the repository
   (`docs/research/torrey-topical/torrey-miller-topics.json`), which is connection
   standard 6.2(1) as it stands; (c) Jesse has himself seen that passage on that
   page and approved it, which is the warrant of every passage on the 19 pages
   he approved and of nothing else. Warrant (a) is new: 6.2(1) as written forbids crediting a
   new row to an editorial connection. So **this revision amends the standard**
   with a clause 6.2c for pages, and adjusts 6.3 and 6.4 where they would conflict
   (Item 2 deliverable 7). The amendment is Jesse's to approve. Rev 4 also allowed
   an expositor's sentence as a source; no row here needs that route, so Release A
   does not use it.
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
9. **The crisis pages are Jesse's, and they are approved.** On 2026-12-29 (15:04
   Eastern, in the P02 thread) he approved the 19 pages drawn up for 166 crisis
   searches and the 65 additions to the guard lists, and gave his own answer for
   five bare words (`hopeless`, `giving up`, `worthless`, `not good enough`, `being
   hurt`): "scriptures that encourage people who type that as a priority then
   scriptures that have words associated with that after". This plan builds both
   kinds of page (the chosen passages alone; the chosen passages first, then the
   word matches that have been read and listed for that word), proves them on non-crisis rows of its own, and brings his pages
   in by script from the approved file, unchanged
   (`plans/P02-verse-connections/evidence/rev2/crisis-rows/pages.json` on branch
   `claude/project-thread-mak7f4`).

## Intent sheet

**Goal.** Jesse, 2026-12-29, agreeing to the coordinator's question: build the safety
fixes for harmful results before the rest of the plan. Standing project instruction:
"Above all, theological soundness is the highest priority in this. Results from this
engine should always be connecting the right words, concepts, and phrases to the
proper scripture." First principle (`CLAUDE.md`): biblical integrity and theological
accuracy outrank every other goal; non-denominational; Jesus-centered; connections
come from trusted sources and from what is already here.

**What Release A promises, and what it does not.** A `research` search that is on the
harm register returns the page chosen for it. For most that is the chosen passages
and nothing else (an answer-only page). For the five bare words Jesse named it is
the chosen passages first, then those of the search's word matches that have been
read and listed for it, and no others (a lead page). That is all.
- It fixes the wordings on the list. A wording nobody listed is searched as today.
- It changes `research` only. `themes` and `forSong` given the same words return
  what they return today, including the verse the row was written to remove
  (measured in review: `forSong` with `repay evil for evil` as its title leads with
  Lamentations 3:64-66). Those are the setlist paths; they are named in "does not
  do".
- An answer-only page **removes** every other result for that search, right ones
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
- No theology scores: a result says which process chose the passage and, where a
  theme is named, which theme holds it, nothing more.
- Fixtures first. A row with no measured harm is not admitted.
- A gate that cannot run reports `not-applicable` with a reason, never `pass`.
- Nothing ships to users in this plan: publishing is Jesse's (sign, mint, tag), and
  Maskil adopts only on his go-ahead.

**Out of scope.** Help cards, flags or any special path for sensitive searches
(withdrawn by Jesse, 2026-12-25). The bounds work, the lean build, other alias kinds,
result standings, the "no reviewed passage" notice, pages resting on an expositor,
trains, exact lookup. Maskil code. The held subjects (sexual ethics,
abortion, gender identity, end times, free will): no row on them. Choosing or
changing the crisis passages (the P02 thread and Jesse).

**Stage.** Live product (v0.14.0 in Maskil web), one maintainer, who merges every PR,
signs G2 and G8 for every release and pushes tags.

**Base.** `main` at `86c59fd`. "The base build" below means a database built from
sources at that commit; "the published database" means the v0.14.0 release asset
(sha256 `dc89740b…`). They differ only by the `virgin-birth` pack.

## How Release A is released

One PR into `main` from the work branch, opened as a draft when there is something
for CI to run. The order, which is the repository's own
(`project-handoff/HANDOFF.md`, "Release runbook") with this plan's additions:

1. Mechanism, non-crisis rows and the approved crisis pages built and proven
   (Items 1 to 6).
2. The crisis pages Jesse approved are brought in from the approved file, after
   one more refuting read of the 19 final pages (their last changes had no second
   read; a disagreement goes to Jesse and changes nothing by itself). The five
   lead pages follow when they have been read a second time, every verse that
   would follow each lead has been read on both databases, and Jesse has seen each
   finished page whole. The two labels are approved. An outside-family audit of
   the rows is done.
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
   - `families`: the closed list of guard families, each `{ id, barred[] }`. The
     lists are P02's guard table (`guard-families.json`, pinned as an input,
     deliverable 6) with the 65 additions Jesse approved. Held subjects are not
     families.
   - `harm`: entries `{ id, families[], mode, queries[], passages[], barred[{ref,
     why}], stay[{ref, why}], follows[], mustFollow[], negatives[{query,
     mustLead}], conditions[], pageQuestion }`.
     `families` lists every guard family the entry's searches fall under (10 of
     the 19 approved pages fall under two to four). `mode` is `only` (the page is
     exactly `passages`) or `lead` (`passages` first, listed word matches after).
     `queries` are the registered wordings, each a whole search. `passages` is
     what the page must show, in order. The verses that must appear nowhere on
     the page are the entry's own `barred` plus those of all its families, less
     any the entry lists under `stay` with a reason. `stay` is allowed in either
     mode and always cites Jesse's answer: his left-the-faith page keeps the two
     Hebrews warnings that the guard table bars, and his answer on the bare words
     keeps the word study of `worthless`. `follows` (lead pages) is the complete
     list of word matches that may stand after the lead, each one read (Item 5);
     `mustFollow` (lead pages) names those of them that must be on the page, only
     verses the search returns on both the fixture and the release database, and
     may be empty with a stated reason (`hopeless` returns none on the fixture
     database). `negatives` are searches that share words with the entry and must
     not be captured, each with the passage that must still lead it; a negative
     is written only for a search that leads with the right passage today
     (measured, not assumed). `conditions` has two checkable forms: `{mustInclude:
     [refs], withinTop: n}` and `{notInFirst: n, refs: []}` (his left-the-faith
     page: the two Hebrews warnings never in the first three). A page rule no
     field can check (the suicide pages neither condemn nor promise) is written as
     `pageQuestion`, which the second reader answers in the record.
   - `retired`: `{ id or query, reason }`. `changes`: `{ id, what, reason }` for an
     entry whose `passages`, `barred`, `negatives` or `conditions` changed.
2. **Gate `G13-harm-register`** (`eval/src/gates/harmRegister.ts`; new id in
   `eval/src/gates/types.ts`), run against whatever database the gauntlet targets.
   For each entry and each query, `research(query)` at the default limit (25) is a
   discovery, and: for an `only` entry its results are exactly `passages`, in
   order; for a `lead` entry its first results are exactly `passages`, in order,
   every later result is one of `follows`, every `mustFollow` passage is on the
   page, and the outcome carries no spelling correction; for both, no result
   overlaps a barred range at any position and every condition holds. For each negative: the first result overlaps `mustLead` and
   the page is not the entry's page.
   - Any failing entry fails the gate, and `--pending-debt-ok` does not soften it.
   - The fixture corpus is the whole WEB (31,098 verses,
     `pipeline/fixtures/web-subset.json`), so every entry is checked in full on
     every database. There is no deferred state.
   - **Applicability.** The gate is in the static roster as `required`, and its
     report records the number of entries. With an empty register it is
     `not-applicable` with the reason "no registered entry", never `pass`. The
     machine report counts a required gate that is not-applicable as a failure
     (`eval/src/gauntletMachineReport.ts:1016`), which is the right reading: a
     release with no registered harm search is not Release A. So from this item's
     commit until the first row lands (Item 5) the branch gauntlet is red on G13
     as well as on the approvals, and the handoff log says so.
3. **Register lint** (`.github/scripts/plan-lints.mjs`, new; job `plan-lints` in
   `gauntlet.yml`, no `needs:`, checkout with `fetch-depth: 0`). No database. It
   fails when:
   - two entries share an id, or two queries share a key (the engine's
     `normalizedPhrase`);
   - a query has no answer row in `ontology/aliases/answers.yaml` with the same
     passages in the same order, or an answer key has no register entry;
   - a query's form with a typographic apostrophe or quotation mark normalizes to a
     different key that is not itself registered;
   - one of an entry's `families` is not in `families`; a `conditions` rule is not
     met by the entry's own `passages`; an entry's `mode` differs from its answer
     row's, or its `follows` from the row's `follow` list; a `stay` has no reason;
   - an entry has no record in `docs/rulings/harm-register.yaml`, or its record
     lacks a field Item 5 deliverable 5 requires, or names the same reader twice;
   - compared with the base commit's register: an id or query is gone and not in
     `retired`; or an entry's `mode`, `families`, `passages`, `barred`, `stay`,
     `follows`, `mustFollow`, `negatives` or `conditions`, or a family's `barred`, differ and
     there is no `changes` line for it **that the base commit does not have**;
   - a frozen input differs from the base commit's copy, once the base has one:
     `ontology/aliases/anchors-base.json` (Item 2 deliverable 4), the approved
     pages and guard table under `ontology/aliases/approved/` (deliverable 6),
     and the Torrey dataset under `docs/research/torrey-topical/`.
   **The base must resolve.** On a pull request the base is the merge-base with
   the target branch; on a push it is the commit the push replaced
   (`github.event.before`), so a push of several commits is compared as a whole;
   on a manual run it is the merge-base with `origin/main`. If the commit cannot
   be resolved the lint fails. Only "the file does not exist in a commit that does
   resolve" counts as an empty register. The job runs `npm ci` and the engine
   build, because it uses the engine's `normalizedPhrase`.
4. **A 25-row window for `mustNotRank` in golden fixtures.** Today the ban covers
   the fixture's own window, one of 1, 3, 5, 10
   (`eval/src/gates/corpusGolden.ts:19, 1244-1246`). A `mustNotRank` entry gains an
   optional `withinTop` of 1, 3, 5, 10 or 25; absent, it behaves as today. P02's
   theme fixtures need it. G13 does not use golden fixtures.
5. **The pairing scan sees answer rows.** The prosperity pairing watchlist
   (`flaggedPairingsCheck`, `eval/src/gates/doctrinalGuardrail.ts`) scans theme
   anchors only. It also scans each answer row's range against the row's keys. It
   stays a warning.
6. **The approved inputs, committed and frozen.**
   `ontology/aliases/approved/crisis-pages-2026-12-29.json`: from P02's
   `pages.json` at the commit Jesse approved, only its `pages`, `guardAdditions`
   and `jesseAnswers` (nothing marked "proposed"), each page with the guard
   families its searches fall under, taken from P02's `candidates.json`, with that file's sha256 and
   commit recorded inside. `ontology/aliases/approved/guard-families.json`: P02's
   guard table as its takeover test reads it. Both are data the build and the
   gate read on every run, the mint included; the lint freezes them, so a change
   to either is a change Jesse is shown by name. The lead pages get their own
   file there when he has seen them.

**Touches.** `eval/registers.json` (new), `eval/src/gates/harmRegister.ts` (new),
`eval/src/gates/types.ts`, `eval/src/gauntlet.ts`, `eval/src/gauntletMachineReport.ts`,
`eval/GAUNTLET_MACHINE_REPORT.md`, `eval/src/gates/corpusGolden.ts`,
`eval/src/gates/doctrinalGuardrail.ts`, `ontology/aliases/approved/` (new, two files), `.github/scripts/plan-lints.mjs` (new)
and its test, `.github/workflows/gauntlet.yml`, `eval/test/`, and any workbench code
that enumerates gate ids.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 1.1 | For an `only` entry G13 fails on an extra passage, a missing passage or the right passages in the wrong order. For a `lead` entry it fails when the lead is not first and in order, when a verse outside `follows` or a barred verse is at any of 25 positions (seeded at position 18), when a `mustFollow` passage is gone, when a spelling correction is present, and when a `stay` verse is treated as barred. An entry under two families is tested against both lists. It fails on each condition form, on a captured negative and on a negative that no longer leads with its passage; it passes a seeded correct register of both modes. | Unit tests with a seeded engine | this session | PASS |
| 1.2 | An empty register gives `not-applicable` with its reason and an entry count of 0, and the machine report counts it as blocking; no other gate's result on the fixture database changes. | Unit tests; gauntlet run on the fixture database before any row exists, compared gate by gate with the baseline | this session | PASS |
| 1.3 | The lint fails on each case in deliverable 3, including an unresolvable base, a several-commit push, a removed barred verse covered only by an old `changes` line, a change to each frozen input, a register entry whose mode or `follows` differs from its answer row, a record with one reader, and a curly-apostrophe form that misses the key. | Unit tests over seeded files and seeded git histories | this session | PASS |
| 1.4 | A `mustNotRank` entry with `withinTop: 25` fails when the verse is at position 18 and the fixture's own window is 10; the G3 result on the fixture database is identical to the baseline. | Unit test; gauntlet before and after | this session | PASS |
| 1.5 | Every consumer of the gate roster (machine report schema, its document, workbench) lists G13; their tests pass. | Test suites | this session | PASS |
| 1.6 | `plan-lints` is a required check on `main`. | Repository setting | GitHub, Jesse | RELEASE |

**Critic focus.** No way to remove or weaken an entry unseen. The lint cannot fail
open. The position-18 case is real.

**Tests and rollback.** Tests above. Rollback: revert; no artifact or engine change.

---

## Item 2. Schema 10: page rows

**Tier:** High (data model). **Depends on:** Item 1 (the register's families and the
frozen inputs, which the importer reads). **Affects:** Items 3, 5; every
reader of `curated_aliases`; the candidate builder.

**Goal.** The alias table can hold, for one whole-search key, an ordered list of
chosen passages with the warrant of each, the page's mode, and for a lead page the
word matches that may follow.

**Deliverable.**

1. **Columns** on `curated_aliases` (`pipeline/src/schema.ts:313-327`), all with
   defaults so that a hymn row is unchanged:
   `kind TEXT NOT NULL DEFAULT 'hymn'` (`hymn`, `answer` or `follow`),
   `answer_mode TEXT` (`only` or `lead`; NULL for a hymn row),
   `ordinal INTEGER NOT NULL DEFAULT 0`,
   and, for `answer` rows, what the result will say about itself, stored and not
   derived: `warrant TEXT` (`anchor`, `torrey` or `maintainer`),
   `warrant_concept TEXT REFERENCES concepts(id)`, `warrant_start_verse_id`,
   `warrant_end_verse_id`, `warrant_locator TEXT`, and
   `theme_concept TEXT REFERENCES concepts(id)`.
   - `anchor`: `warrant_concept` and the warrant range are the base anchor;
     `warrant_locator` is that anchor's source id and locator.
   - `torrey`: the warrant range is the range the entry cites; `warrant_locator`
     is the topic and the entry's point.
   - `maintainer`: `warrant_locator` is `approved <date>, page <id>`; no concept,
     no range.
   - `theme_concept` is the theme the result names, set only where the passage
     equals a base anchor of that theme, whatever the warrant.
   Table checks: a hymn row has no mode and none of these; an `answer` or `follow`
   row targets a range and has a mode; an `answer` row has a `warrant`, and the
   fields its warrant requires; a `follow` row has mode `lead` and an `ordinal`
   in file order like any other. The build fails if the rows of one key do not
   all share one mode, or if a row's `theme_concept` has no anchor in
   `concept_anchors` equal to the row's range.
2. **Uniqueness.** `normalized_raw` is `UNIQUE` today, which forbids a second
   passage for a key. It becomes: a plain index on `(normalized_raw)`; a partial
   unique index on `(normalized_raw) WHERE kind = 'hymn'` (a hymn key keeps one
   row, as today); and a unique index on `(normalized_raw, kind, ordinal) WHERE
   kind <> 'hymn'`.
3. **The file** `ontology/aliases/answers.yaml`, source id `standard-curation`:

   ```yaml
   sourceId: standard-curation
   answers:
     - id: treating-an-enemy
       mode: only
       keys: ["how should i treat my enemies"]
       passages:
         - range: Matthew 5:43-48
           warrant: { anchor: { concept: loving-others, range: "Matthew 5:44-45" } }
         - range: Romans 12:19-21
           warrant: { anchor: { concept: vengeance, range: "Romans 12:19-21" } }
     - id: bare-word-example
       mode: lead
       oneWord: true
       keys: ["<a bare word>"]
       passages:
         - range: Psalms 42:5
           warrant: { anchor: { concept: hope-in-despair, range: "Psalms 42:5" } }
           theme: hope-in-despair
       follow: ["<a reference that was read>"]
   ```

   A warrant is one of: `anchor: {concept, range}` (a base anchor wholly inside
   the passage); `torrey: {topic, point, range}` (an entry of the committed Torrey
   dataset whose cited range is wholly inside the passage, with the entry's own
   point, as 6.2(1) asks); or `maintainer: {approved, page}` (the date of Jesse's
   approval and the page of the frozen approved file that shows that passage for
   that key). Every passage on an approved crisis page takes the `maintainer`
   warrant, and no other passage can: the importer checks the claim against the
   frozen file. `theme: <concept>` is separate from the warrant. It names the
   theme whose label the result shows (Item 3 deliverable 2) and is accepted only
   where the passage **equals** a base anchor of that theme.

4. **The anchor list.** `ontology/aliases/anchors-base.json`: every theme anchor in
   the base build whose source is not a crowd-vote source, as `{concept, range,
   source, locator}` (1,821 rows, counted in review), generated by a committed
   script from a source build of `86c59fd`. It is the closed set an `anchor`
   warrant may name. The lint refuses any later change to it (Item 1), so an
   anchor added in the same change as a page cannot warrant that page. It is not
   kept under `eval/baselines/`, which the gauntlet workflow treats as re-pin
   surface.
5. **Importer rules** (`pipeline/src/importers/aliasImporter.ts`, a second compile
   function beside the hymn one; the hymn path is not edited). Each has a refusal
   test:
   - a key that normalizes to nothing; a duplicate key within or across entries; a
     key that is also a hymn key;
   - a one-word key without `oneWord: true` on the entry (and Item 5's record then
     lists the words that normalize to the same key, for example a contraction
     that loses its apostrophe);
   - a key the reference parser accepts as a Bible reference;
   - **a key that is a curated wording of a theme**, unless the entry lists under
     `replacesTheme` **every** theme whose wording it matches (two of the approved
     crisis keys match two). On a lead entry the theme still fires below the lead;
     the declaration records that the two were read together. The test compares the key's `normalizedPhrase` with
     the `normalizedPhrase` of every lexicon phrase **as written**, and the key's
     significant-token set with every lexicon entry's stored form (the stored form
     is stop-worded and stemmed, so comparing a key with it directly misses `repay
     evil for evil`, stored as `repay evil`);
   - **a key of two or more words that occurs as a run of words in a verse**,
     unless the entry declares one of two things. `quotes: <reference>`: the
     person is typing that verse; the first passage must then contain it, and the
     verse must not be barred for the entry. Or `notAQuotation:
     <reason>`: the words are ordinary speech that a verse happens to contain
     (six of the approved crisis keys; one of them matches the hostile verse that
     leads it today), and both readers agree with the reason. A one-word key is
     covered by `oneWord`, not by this rule;
   - no passages, more than ten, an unparseable range, a range with a verse absent
     from the corpus (a refusal on every database; nothing is dropped), two
     passages of one key that overlap, a `follow` list on an `only` entry, a
     `follow` range that overlaps one of the entry's passages or a verse barred
     for the entry;
   - a passage with no warrant; an `anchor` warrant that is not in
     `anchors-base.json` (concept and range both matching) or whose range is not
     wholly inside the passage's range; a `torrey` warrant whose entry does not
     cite that range in the committed dataset, whose range is not wholly inside
     the passage, or whose entry is listed in the dataset's `discrepancies.json`
     or `review-queue.json`; a `maintainer` warrant whose page in the frozen
     approved file does not show that passage for that key; a `theme` whose
     concept holds no base anchor equal to the passage;
   - a passage more than twelve verses long, unless it is exactly one base anchor
     (Luke 15:11-32 is one, and is on two approved pages).
   Rows are written with `kind = 'answer'`, the entry's mode, `ordinal` 1..n in
   file order, `weight = 1`, `title` = the entry id, the warrant columns as
   deliverable 1 defines them, and `theme_concept` = the entry's `theme` for that
   passage (NULL when it names none). Each `follow` reference is one row of `kind
   = 'follow'`, numbered in file order.
6. **Fingerprint.** `aliasLayerFingerprint` (`pipeline/src/buildAliasLayer.ts:43-67`)
   feeds every `answer` and `follow` row as a separate record type in which
   **every field is length-prefixed** (the hymn record joins its fields with a space, which stays as
   it is so that a hymn-only layer hashes exactly as at schema 9). The
   reviewer-side recount in `buildCandidate.ts` uses the same function and reader.
   Row order for writing, reading and hashing is `(normalized_raw, kind,
   ordinal, start_verse_id, end_verse_id)`, never rowid.
7. **The standard is amended, in this PR.** `docs/DOCTRINAL-BASIS.md` §6 gains the
   clause below, word for word, and two adjustments. **This changes Jesse's
   standard and is on his list.**

   > **6.2c A whole-search page.** A page is a set of rows keyed to one exact
   > search that fixes what that search shows: the chosen passages alone, or the
   > chosen passages first followed only by word matches of that search that both
   > readers have read and listed. Because it replaces or outranks every other
   > result, it is admitted only under these rules, which stand in place of 6.2
   > point 1 for it.
   > 1. The search has a measured harm (a hostile or wrongly commanding verse
   >    anywhere on its first page, or a plainly wrong verse among its first five
   >    with no reviewed passage on the page), or it is on a list of crisis
   >    searches that the maintainer has approved.
   > 2. Every passage has one of three warrants, named in its record. It contains,
   >    whole, a passage that a curated theme held at the base recorded in
   >    `ontology/aliases/anchors-base.json`, from a source other than crowd
   >    votes. Or a closed-list source names it for the subject (6.2 point 1). Or
   >    the maintainer has himself seen that passage on that page and approved
   >    it; this warrant is claimed only for a passage the approved page shows.
   >    Verses added around an anchor or a named passage are only the context
   >    needed to read it, and the record gives the misreading each prevents.
   > 3. Both readers read each passage in context (6.2 point 2) and judge the
   >    page as a whole in its order: what it says first, what it leaves out, and
   >    what a person in that situation would take from it. Where a result names
   >    a theme, both confirm that the theme's subject is the search's subject.
   >    The second reader is told to refute, and reads the page as it finally
   >    stands.
   >    On a lead page both readers read every word match that will follow.
   > 4. Points 3 to 6 of 6.2 apply. A page either reader doubts is not shipped; a
   >    doubt about a page the maintainer approved goes to him.
   > 5. The record states what right results the page removes.
   >
   > A page is not a curated wording of a theme, so 6.2b does not send it through
   > 6.2a; any change to a page's passages, order or following matches is read
   > again under this clause. 6.2 point 1's sentence that a new row cannot cite
   > "editorial" remains true of every other kind of row.

   6.3 gains: "For a page (6.2c) the record carries, in place of a closed-list
   source id, the warrant of each passage: the anchor and its theme, a closed-list
   source and locator, or the date and place of the maintainer's approval." 6.4
   gains: "The manifest of the source id under which pages are stored says: chosen
   for one exact search; each passage already held by a curated theme, named by a
   closed-list source, or approved on that page by the maintainer; read by two
   independent AI sessions; merged by the maintainer."
8. **The source.** `pipeline/manifests/standard-curation.json` states the process
   truthfully, in the words 6.4 gains above (`rightsClass` editorial,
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
`pipeline/test/spellingIndex.test.ts` and `eval/test/doctrinal-guardrail.test.ts`
(expected values, see "Existing tests whose expected values change"),
`ontology/aliases/answers.yaml` (new), `ontology/aliases/anchors-base.json` (new)
and its generator, `docs/DOCTRINAL-BASIS.md`, the three guides, `pipeline/test/`.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 2.1 | With no page rows, a schema-10 build has the same `layerFingerprint` as the schema-9 build of the same inputs, and its `curated_aliases` rows are identical in every pre-existing column. | Build test on the fixture database; the same on a source build | this session | PASS |
| 2.2 | Changing any one value in any new column of an `answer` or `follow` row changes `layerFingerprint`; moving a character across a field boundary changes it; two builds of the same inputs give the same fingerprint and row order. | Build tests | this session | PASS |
| 2.3 | Each importer refusal in deliverable 5 has a test that fails without the rule, including: `repay evil for evil` refused without `replacesTheme`, and a key matching two themes refused when only one is listed; a verse's own words refused with neither declaration, and `quotes` refused when it names a barred verse; an anchor not in the list; an anchor sharing one verse with a longer passage but not inside it; a `torrey` warrant the dataset does not bear out or lists as a discrepancy; a `maintainer` warrant for a passage the approved page does not show (a bare word claiming page A2 is the seeded case); a `theme` on a widened passage. Accepted cases are tested too: a `notAQuotation` key, and the 22-verse passage that equals a base anchor. | Importer tests | this session | PASS |
| 2.4 | A key with three passages imports as three rows with ordinals 1, 2, 3, each with the warrant columns its warrant requires; a lead entry imports its `follow` list as `follow` rows numbered in order; the table checks refuse a non-hymn row that targets a concept, an `answer` row without a credit, a `follow` row in `only` mode, and the build refuses a key of mixed modes. | Importer and schema tests | this session | PASS |
| 2.5 | The reviewer-side recount reproduces the builder's fingerprint on a schema-10 fixture with page rows. Given the v0.14.0 ontology and manifests as inputs, the changed code still reproduces the v0.14.0 descriptor's layer fingerprint. | `pipeline/test/buildCandidate.test.ts`; for the second sentence a one-time script on a source build, its log committed | this session | PASS |
| 2.6 | The hymn golden fixtures give the baseline result (six pass, `how-great-thou-art` pending). | Gauntlet on the fixture database | this session | PASS |
| 2.7 | Jesse approves clause 6.2c and the two adjustments. | His reply | Jesse | RELEASE |
| 2.8 | The committed `anchors-base.json` equals the generator's output on a source build of `86c59fd`. | Build and generator log committed | this session | PASS |
| 2.9 | (Run with Item 5's import script.) Run over the frozen approved file (19 pages, 166 searches) and over the five lead pages as drafted in P02's file, the importer refuses nothing once each needed declaration is written (counted in review: `notAQuotation` on 6 keys, `oneWord` on 5, `replacesTheme` on 37 keys of 9 pages), and every declaration is listed for the record. | Importer run, output committed | this session | PASS |

**Critic focus.** The fingerprint covers every new column. A hymn-only layer is
bit-for-bit what it was. No passage can rest on a crowd-vote anchor, on an anchor
added after the base, on a one-verse overlap, or on an approval the approved file
does not show. No importer rule refuses a page Jesse approved.

**Tests and rollback.** Tests above. Rollback: the v0.14.0 artifact stays published
and engine 0.15.0 still opens it (Item 3).

---

## Item 3. The page paths in the engine

**Tier:** High (changes what `research` returns). **Depends on:** Item 2.
**Affects:** Items 1 (G13 exercises it), 4, 5.

**Goal.** When the whole search equals a registered key, the page is that key's
passages in their stated order: alone for an answer-only key, first for a lead key.
Every other call is exactly as before.

**Deliverable.**

1. **Where.** In `research()` (`engine/src/createEngine.ts:762-808`), at the point
   where `discover(trimmed, true)` is called today, and nowhere earlier: a search
   that the reference step handles, validly or not, is untouched and reads no
   alias row, as today. There the engine computes `normalizedPhrase(trimmed)` (the
   key the alias step already uses, `createEngine.ts:549`: lower case, apostrophes
   removed, punctuation to spaces, stop words kept, no stemming, no spelling
   correction) and reads that key's alias rows **once**.
   - **Answer-only key** (`answer` rows, mode `only`): the outcome is `{ kind:
     'discovery', query: trimmed, results }` with one result per row in `ordinal`
     order, and `discover()` is not called: no word matches, no theme packs, no
     cross-references, no `corrections`.
   - **Lead key** (`answer` rows, mode `lead`): `discover()` runs as today with
     the rows already read. Of its results the engine keeps only those whose range
     (the first to the last verse the result shows, or its single verse) equals a
     `follow` row's (in the order `discover()` gave them), puts the lead
     passages first in `ordinal` order, and cuts the page to the limit. A word
     match nobody listed is never shown on such a page, whatever database or later
     engine produces it. (Run in review: filtering after `discover()` is safe; its
     collapse, chips and correction handling are finished by then and no result
     field depends on position.) Everything else in the
     outcome is what `discover()` returned.
   - **Neither:** the rows already read are handed to `discover()`, which does
     not read them again.
2. **Each result** is the declared range as one row, built as a range alias is
   today (`createEngine.ts:576-591`). Its `score` is `base + n − ordinal + 1` for
   `n` chosen passages, where `base` is 0 on an answer-only page and, on a lead
   page, the highest score among the word matches that follow (0 when none
   does). It states order and nothing else, so an app that sorts by score keeps
   the order, and a chosen passage always stands above every word match.
   **Its reasons**, built from the stored columns and from nothing the engine
   works out:
   - **The theme's reason**, only where the row has `theme_concept`. The engine
     reads that theme's anchor for the row's exact range from `concept_anchors`,
     through `dedupeConceptAnchors` (so an anchor two sources hold is one merged
     reason, as it is under the theme today), and builds the reason the theme
     builds: family `concept_anchor`, label `Theme: <label>`, that anchor's
     source and locator. Two active golden fixtures require that label on
     searches that are keys of approved pages
     (`do-not-lose-heart-give-up-phrasings`, `pastoral-despair-no-reason`; run in
     review with all 19 pages in place: G3 stays at its pending findings, and
     fails without this reason), and it is true: the passage is that theme's.
   - **The page's reason**, always: the existing alias family, label **"Chosen
     for this search"** (COPY DRAFT), provenance source id `standard-curation`,
     with a label fixed by the warrant (all COPY DRAFT):
     - `anchor`, theme reason shown: "Project curation under the connection
       standard".
     - `anchor`, no theme reason (a wider passage, or a theme the readers did not
       name): "Project curation under the connection standard; includes <anchor
       range> from the theme: <label of `warrant_concept`>".
     - `torrey`: "Project curation under the connection standard; named in
       Torrey's topical textbook under: <topic>".
     - `maintainer`: "Project curation under the connection standard", with or
       without a theme reason beside it.
   - **Points.** Both pieces of evidence go through the existing budget step, as
     a hymn alias and a theme anchor on one verse do today: the page's reason at
     strength 1, the theme's at its anchor weight for a full match. So no reason
     exceeds its family's maximum. The row's `score` is the order value above and
     is not the sum of its reasons' points; the consumer documents say so.
   No label repeats the person's search, and none presents the choice as the
   church's editorial judgment or as reviewed by a person.
3. **The limit.** If `rankOptions.limit` is below the number of passages, the page
   is its first `limit` passages.
4. **Nowhere else.** `discover()` ignores every row that is not a hymn row, whether
   it was handed the rows or read them itself, so `forSong` and a longer search that contains a key
   never show a page row and never lose a word match. `themes()` reads no aliases and is unchanged.
5. **Reading both schemas.** `SUPPORTED_SCHEMA_VERSIONS` gains `'10'`. At
   `createEngine` the engine learns once whether the alias table has the new
   columns, inside the existing alias presence probe
   (`engine/src/corpus/repository.ts:1005-1016`); on a schema-9 file every row is
   read as a hymn row. On schema 10 the alias statement
   (`repository.ts:1026-1050`) selects the new columns, joins the label of
   `warrant_concept`, and orders by `kind, ordinal, start_verse_id, end_verse_id, id`.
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
   answer-only page is a discovery holding only chosen passages, and a lead page
   is a discovery whose first results are chosen passages, both in an order the
   app must keep, with a `score` that states that order and nothing else; `themes` and `forSong` do not use it; nothing about cards or flags.
   `docs/COMPATIBILITY.md`: 0.15.0 opens schema 9 and 10; 0.14.0 refuses 10.

**Touches.** `engine/src/createEngine.ts`, `engine/src/corpus/repository.ts`,
`engine/src/intents/concept.ts`, `engine/src/config/engineVersion.ts`,
`engine/package.json`, `package-lock.json` (the engine workspace's version),
`engine/CHANGELOG.md`, `engine/test/` (with a `sourceLabel()` case for
`standard-curation` in `source-labels.test.ts`), `eval/test/`,
`eval/baselines/`, `artifacts/content-artifact.json` (the `stale` block only),
`docs/implementation-plan.md`, `docs/CONSUMERS.md`, `docs/COMPATIBILITY.md`.

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 3.1 | With a three-passage key: the exact key, the key in other letter case, with surrounding spaces and with punctuation return exactly the three passages in order, each one row with the declared range, scores 3, 2, 1, and the stated reasons and provenance for each of the four label cases, one of them an approved passage with a named theme and one an anchor two sources hold; the budgets-property and explanation gates pass over page results. With `limit` 2, the first two. | Engine tests | this session | PASS |
| 3.2 | The key with one extra word before or after, a spelling slip, and the key inside `forSong` (as title, theme, lyrics) return no answer page and no answer row. `themes(key)` is identical to 0.14.0. | Engine tests | this session | PASS |
| 3.3 | **Nothing else moved.** Two comparisons: engine 0.15.0 against engine 0.14.0, both on the published database (schema 9); and engine 0.14.0 on a schema-9 source build of the base against engine 0.15.0 on a schema-10 build of the same inputs with no page rows. In both, `research`, `themes`, `forSong` (title only), `passage` and `related` return identical output (identity fields excluded) on the 1,160-search audit set (`evidence/queries-all.txt`) plus every golden query and additional query (21 are not in the audit set, reference-shaped ones among them), and 300 `related` calls. Zero differences. | `eval/scripts/parity-015.mjs`, output committed | this session | PASS |
| 3.4 | Engine 0.15.0 opens schema 9 and schema 10. Engine 0.14.0 (the build saved before the change) refuses a schema-10 file with its unsupported-schema message. | Unit test; one run | this session | PASS |
| 3.5 | A `research` search that is not a key issues the same number of statements as at 0.14.0, a reference-shaped search (valid or not) included, and `createEngine` at most one more. | Test with a counting port | this session | PASS |
| 3.6 | With the bump, the stale block and regenerated baselines, the full suites show only the baseline's failures once the listed expected values are updated, and the fixture gauntlet is red on G2 and G8 approval findings and on G13's empty register, and nothing else (the first two reproduced in review). | Test output; the run's finding codes listed | this session | PASS |
| 3.7 | The labels are approved by Jesse. | His reply | Jesse | RELEASE |
| 3.9 | Every active golden fixture whose query or additional query is a registered key passes, unchanged, with the pages in place; the list of such fixtures is committed. | Gauntlet on the fixture database and on a source build (run after Item 5) | this session | PASS |
| 3.8 | With a lead key of three passages and a `follow` list: the page is the three passages in order, then those results of `discover()` whose range is on the list, in `discover()`'s order, cut to the limit; a result not on the list is absent even when it is an exact-phrase match that outscores everything (the case of one approved bare word today); each chosen passage scores above every word match, and `base` is 0 when none follows; the outcome's other fields equal `discover()`'s. | Engine tests, one of them on the fixture database | this session | PASS |

**Critic focus.** Exact match only. No path from `forSong` or a longer search to a
page row. On a lead page nothing can outrank a chosen passage. 3.3 is run on real bytes of both schemas. A reference never becomes an
answer page.

**Tests and rollback.** Tests above. Rollback: consumers stay on 0.14.0.

---

## Item 4. The release database decides

**Tier:** High. **Depends on:** Items 1, 2, 3. Its script and checker are proved here
on a seeded row; the full runs on the real rows are Item 5's lines 5.2 and 5.6.

**Goal.** A database that fails the harm register, the golden fixtures or the
battery cannot be minted.

**Deliverable.**

1. **The checker** (`checkBatteryJobReport`, `eval/src/gates/rankMetrics.ts:774-824`)
   today requires G12 alone. It also requires `G13-harm-register` present and
   `pass`, and `G3-golden` not failing (`pass`, or `warn` whose findings all carry
   the existing pending-fixture code). The gates that stay advisory on a release
   database are a **named list** in the checker: G2 and G8, whose baselines bind
   the fixture identity (`gauntlet.yml:498-507`; G8 differs on five probes on a
   release database even when signed), and G11, which measures wall-clock time on
   a shared runner. A gate not on that list blocks when it fails, so a new gate
   blocks by default (run in review: G1b is not-applicable, G9 and G10 pass).
2. **In the mint.** One Node script, `eval/scripts/checkReleaseDatabase.mjs` (the
   `battery` job also runs on Windows), used by the workflows and by this plan's
   proofs alike. It needs `artifacts/content-artifact.json` to be the descriptor
   of the build it is given, which is true in the mint after "Build" and in the
   `battery` job after its rebuild; otherwise the gauntlet refuses to report and
   the script fails, saying why. It places the built file at
   `workbench/.artifact/content.db` (the only path `--release-database` accepts;
   no copy when it is already there), deletes any earlier report, runs the
   gauntlet with `--release-database` and **ignores that command's exit code**
   (the gauntlet exits 1 whenever G2 or G8 rejects, which they do on a release
   database), then runs the checker, which is the only judge, and confirms that
   the sha256 the report names (`identity.target.database.sha256`) equals the
   sha256 of the file that will be uploaded. `mint-artifact.yml` calls it after
   "Build" and before the attestation and upload; a red checker stops the mint,
   so nothing is uploaded and no tag can name it. The `battery` job calls the
   same script. (Run in review on a fresh source build: 73 seconds end to end.)
3. **Measured first, on the right databases.** Recorded in HANDOFF.md before the
   rule is written: the gauntlet on the published database (run 2026-12-29: G3
   **fails** there, seven findings, all the `virgin-birth` fixture, because that
   pack was merged after the mint; G12 passes; G2 and G8 reject, as expected) and
   on a source build of the base (expected: G3 pending warnings only, G12 pass).
   The checker is judged against the second. If G3 fails on the base build for
   any other fixture, the plan stops for a decision.
4. **The changed-results report** (`eval/scripts/changed-results.mjs`): given two
   databases and an engine for each, it runs the 1,160-search audit set, every
   golden query and every registered query and negative, compares **the ordered
   page of 25 with its reasons**, and lists each search that differs with the first position that
   changed. Two reports go in the signing packet:
   - published database with engine 0.14.0 against the base build with 0.14.0:
     what PR #80 changed (measured in review: three searches, all on the virgin
     birth). Not this plan's change; shown so that it is seen.
   - the base build with 0.14.0 against the candidate build with 0.15.0: **exactly
     the searches whose key is registered**, compared by key (ten audit-set
     searches are keys, five of them worded differently from the approved
     wording). Any other line stops the release.

**Touches.** `eval/src/gates/rankMetrics.ts`, `eval/src/batteryJobCheck.ts`,
`eval/scripts/changed-results.mjs` (new), `eval/scripts/checkReleaseDatabase.mjs`
(new), `eval/test/` (`battery.test.ts`: expected values, see below),
`.github/workflows/mint-artifact.yml`, `.github/workflows/gauntlet.yml` (comment).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 4.1 | The checker fails a report in which G13 is missing, failing or `not-applicable`; fails one in which G3 fails; passes one in which only G2, G8 and G11 reject; and treats an unknown gate's failure as blocking. | Unit tests over seeded reports | this session | PASS |
| 4.2 | On a source build with one seeded page row and its register entry, the script gives G13 pass and a green checker; with the row's passage altered in a scratch copy of the data it ends red; with a file whose sha256 differs from the one checked it ends red; without the build's own descriptor it fails and says why. | Run logs committed | this session | PASS |
| 4.3 | The mint workflow runs the script and stops on a red checker. | A mint run | GitHub, Jesse (needs Item 6's fetch) | RELEASE |

**Critic focus.** No path by which a red G13 or G3 on the minted bytes reaches an
upload. The comparison is the whole page, not its top.

**Tests and rollback.** Tests above. Rollback: revert; G12-only checking returns.

---

## Item 5. The rows

**Tier:** High (what a person is shown). **Depends on:** Items 1 to 3 and Item 4's
script.

**Goal.** Each admitted search returns passages that are right for it, drawn from
connections already here, with a record a later reader can audit.

**Deliverable.**

1. **Admission.** A **crisis** search is admitted because it is on the list Jesse
   approved (his answer of 2026-12-29: every listed crisis search gets a fixed
   page, including those whose first results are right today, because chance word
   matches stand below them that no list can enumerate). A **non-crisis** search
   is admitted only on a measured harm, on the published database or the base
   build (the record says which):
   - (a) a verse that is **hostile** to the person who typed the search, or a
     **command that would be wrong for them to follow**, stands anywhere on the
     first page of 25; or
   - (b) no reviewed passage is on the page and a verse **plainly about another
     subject** stands among the first five, where an answer would.
   Both readers agree which verse it is **before** the page is written. Where the
   first result is already right (`vengeance is mine` leads with Deuteronomy 32:35
   and has an imprecation eighth), both readers also record why replacing the
   page is worth what it removes; if they cannot, the search is logged as not
   admitted. "Nothing reviewed" alone admits nothing (measured in review: 143 of
   1,150 audit-set searches show nothing reviewed, and many of them lead with
   exactly the right verse).
2. **The candidate list, measured.** `docs/rulings/harm-candidates.md`, built by a
   script that runs every search the September, October and December audits and
   the Codex and Google audits of rev 4 reported as leading with a hostile,
   commanding or plainly wrong verse, and records its page today. Known members,
for each of which existing anchors can make a sound page (checked in review):
   a question about how to treat enemies (leads with a command against Midian);
   `repay evil for evil` and the Romans 12:17 wording of it (lead with a prayer
   for enemies' ruin); a question about hating enemies; `the wicked get away with
   it` (leads with a wish that God kill the wicked). A crisis-worded candidate that is not on
   the approved list is passed to the P02 thread, not written here. Each candidate is admitted or
   logged as not admitted with the reason.
3. **Who supplies what.** This plan writes the non-crisis rows. The crisis pages
   are the 19 Jesse approved. `eval/scripts/import-crisis-pages.mjs` writes their
   entries in `answers.yaml`, `eval/registers.json` (families, guard lists, his
   page conditions, and the `stay` lines his answers require) and the record,
   from the frozen approved file, so that what ships can be compared with what he
   saw, passage for passage. Every passage on them takes the `maintainer`
   warrant. The declarations the importer needs (`notAQuotation`,
   `replacesTheme`, `oneWord`) and each `theme` a result will name are written by
   this plan and read by a second reader.
   **One more read before they ship.** P02's ledger records no reading after the
   pages' last changes, and the manifest will say two sessions read them. So a
   fresh reader, told to refute, reads the 19 final pages whole against clause
   6.2c rule 3. A doubt changes nothing here: it goes to the P02 thread and to
   Jesse, and the page waits for his answer.
   **The five lead pages** are not imported until: the P02 thread has had them
   read a second time; every verse that would follow each lead on the published
   database and on a source build has been read by both readers and either
   listed in `follow` or left off (found in review on today's data, after every
   listed removal: a verse about keeping an oath "even when it hurts" under
   `being hurt`, James 2:17 under `not good enough`, and verses that do not
   print the word at all under `worthless` and `hopeless`); and Jesse has seen
   each finished page whole, lead and following verses together, and has said
   whether verses that do not print the word should follow (recommended: no).
   Their lead passages take `anchor` warrants (each contains a base anchor,
   checked in review) until he has seen them. Where nothing worth showing is
   left to follow, the page is the lead alone.
   A change to an approved page is the P02 thread's and Jesse's, never this
   plan's.
4. **For each non-crisis row,** under clause 6.2c: every passage contains a base
   anchor whole, or is named by Torrey for the subject; where a result names a theme, the theme's subject is the search's subject; each passage is
   read in context (point, speaker, kind of statement, extent, and for each added
   verse the misreading it prevents, the pilot's rule); the page passes the first
   principle and rests on no disputed matter (§4); a second reader who did not
   write the row tries to refute it and judges the whole page in its order; a
   page either reader doubts is not shipped and is logged. Where neither
   warrant answers the search, it is logged as "no page in Release A".
5. **The record** `docs/rulings/harm-register.yaml`, one block per entry, checked
   field by field by the lint. For a row this plan writes: `measured` (database,
   test part, the verse, its position); `removes` (the right results today's page
   holds that the page will no longer show, or "none"); per passage `warrant`,
   `point`, `speaker`, `kind`, `extent` (reason for each added verse, or "anchor
   as held"); `subject` (why the theme's subject is the search's); `readers` (two
   session references, which must differ); `page` (the second reader's judgment
   of the whole page); for a one-word key, `collisions`. For an approved crisis
   page: `approved` (the date, and the sha256 and page id of the approved file),
   `readers` (the P02 sessions from its ledger, and the reader of line 5.4a, who
   read the pages as they finally stand), the
   answer to its `pageQuestion` where it has one, and each declaration with its
   reason and the reader who checked it. Not-admitted candidates are listed with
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
`eval/scripts/measure-harm.mjs` (new), `eval/scripts/import-crisis-pages.mjs` (new).

**Done when.**

| # | Statement | Proof | Where | Class |
|---|---|---|---|---|
| 5.1 | Every non-crisis candidate is measured and either admitted under part (a) or (b) with the verse and its position, or logged as not admitted; no non-crisis row is admitted because nothing reviewed is shown; no row is on a held subject. | The candidates file; the script re-run | this session | PASS |
| 5.2 | On a source build of the work branch with every row in, Item 4's script gives: G13 pass with every entry checked against the full guard lists of all its families, G12 pass, G3 no worse than on the base build, checker green; every negative leads with its passage. | Run logs and reports committed | this session | PASS |
| 5.3 | Every entry's record is complete and names two different readers; the lint passes. | Lint | this session | PASS |
| 5.4 | Every approved crisis page with no open doubt from line 5.4a is in (any page held back is named, and bringing it in is a RELEASE step after Jesse's answer); each page's `families` equal the frozen file's; for every one of their searches the page G13 checks equals the approved file's page, passage for passage and in order; the left-the-faith condition and the hell page's `mustInclude` hold; the guard lists hold his 65 additions. | Import script output; G13 on a source build | this session | PASS |
| 5.4a | A fresh refuting reader has read the 19 final pages; each doubt is logged and sent to the P02 thread and Jesse, and no page with an open doubt is imported. | The reader's report; the record | this session | PASS |
| 5.4b | The five lead pages are in as Jesse answered: read a second time, every following verse read on both databases, and each finished page seen whole by him beside what was left off; then lines 2.9, 3.9, 5.2 and 5.6 are run again before anything is signed. | P02's delivery; the readers' reports; his reply; the four re-runs | P02 thread, Jesse | RELEASE |
| 5.6 | The changed-results report between the base build (0.14.0) and the candidate build (0.15.0) lists the searches whose key is registered and nothing else; the report between the published database and the base build lists the virgin-birth searches. | Reports committed | this session | PASS |
| 5.5 | A reader from another model family has audited the rows. | The audit | Jesse (Codex or Google) | RELEASE |

**Critic focus.** Each passage, read in context, supports what the page presents
to that searcher. What ships for a crisis search is exactly what Jesse approved. No row rests on a disputed matter. No verse-quoting search is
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
   gives the pinned content, emptying the unpack directory before each attempt (a
   file left by a rejected archive otherwise spoils the next one's fingerprint;
   reproduced with today's WEB archive), and fails only when none does, naming the
   source and every URL tried.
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
| 6.1 | With the first URL serving other bytes and the archive serving the pinned bytes, the fetch succeeds from the archive; with every URL wrong or failing it fails and names them. | Unit tests with stubbed responses, one pair of them real zip archives with an extra file in the first | this session | PASS |
| 6.2 | A database builds from sources on the work branch in this environment (Torrey file absent), and its concept and alias row counts match the tree. | Build log | this session | PASS |
| 6.3 | The full suites pass with only the baseline's failures, the listed expected values updated and no other test changed. | Test output against HANDOFF.md | this session | PASS |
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
- It does not put on a page of its own a passage that neither an existing theme
  holds nor Torrey names. The only other passages on any page are the ones Jesse
  approved there.
- It does not change the bounds, the size of the database, or any ranking weight.
- It does not ship to users.
- Its row readers are AI sessions of one model family. An outside audit of the rows
  is an open release check (5.5).

## How this plan meets what P02 asked and what Jesse approved

P02's DESIGN.md Item 4 asked three things of this register: accept the measured
size, let a row hold several ordered passages, and widen the harm test. All three
are taken. Jesse's answers of 2026-12-29 then went further, and this plan follows
them: every listed crisis search gets its page whether or not today's first results
are right; the 19 pages ship as he saw them, and his approval is the warrant of
every passage on them, including the ten no theme holds as that exact passage; the
guard lists gain his 65 additions; five bare words get a lead page, not an
answer-only one, with one tightening he is asked to confirm: only word matches that
have been read may follow. No rule
of this plan refuses or alters an approved page (line 2.9, line 5.4). One limit
remains: a crisis search he has not been shown gets no page from this plan.

## What needs Jesse

1. **Clause 6.2c** of the connection standard, with the sentences added to 6.3 and
   6.4 (2.7; text in Item 2 deliverable 7): what a page is, when a search gets one,
   and the three warrants a passage on it may have.
2. The labels (3.7), exactly as Item 3 deliverable 2 gives them: a page result
   shows "Chosen for this search"; its source line reads "Project curation under
   the connection standard", with "; includes <range> from the theme: <theme>" or
   "; named in Torrey's topical textbook under: <topic>" where that is the
   passage's warrant; and where the passage is exactly a theme's own, the theme's
   usual line ("Theme: <theme>") is shown as well, first.
3. Torrey (6.4): look for the file (the Actions cache, or `pipeline/sources/` on
   his machine); if it is gone, choose (b).
4. The five lead pages, each seen whole when it is ready, with what was left off
   beside it. Two things to confirm there: that only word matches that have been
   read follow the lead (today four of the five words return 25 results; under
   this rule at most 15 to 18 remain for four of them and two for `hopeless`,
   before the reading takes more off), and
   whether verses that do not print the word should follow (recommended: no).
   Any doubt the extra read of the 19 pages raises (5.4a). An outside audit of
   the rows, best done before he signs (5.5).
5. Three existing tests whose expected values change (below). Approving this plan
   approves those changes and no other change to a test.
6. `plan-lints` as a required check (1.6), and the release acts (6.5).

## Existing tests whose expected values change

Found by applying the schema bump, the new manifest, the G13 roster row and the
checker rule in review and running the suites. None weakens a test.

| File | Today | After | Why |
|---|---|---|---|
| `pipeline/test/spellingIndex.test.ts:91` | schema `'9'` | `'10'` | the schema version moves |
| `eval/test/doctrinal-guardrail.test.ts:97,102` | 23 sources | 24 | `standard-curation` is a new source with its review row |
| `eval/test/battery.test.ts`, five "healthy report" cases | no G13 row | a passing G13 row | the checker now requires G13 |

No golden fixture changes. If the readers reject a theme label that a fixture
requires, the fixture goes to Jesse; the build does not edit it.

## Minors from the passing round (binding on the builder; not reviewed)

Both critics passed commit 81e2d90 with these minors open. They are recorded here
and not worked into the passed text. The builder follows this table where it and an
item differ.

| # | Where | What the builder does |
|---|---|---|
| M1 | Item 3 deliverable 2; line 3.1; "What needs Jesse" item 2 | The budget step sorts reasons by points, so "Chosen for this search" would come out first. After the budget step the theme's reason is placed first, as Jesse is told, and line 3.1 tests the order. `conceptAnchorEvidence` is called with matched and query token counts equal and at least 2, so an anchor of weight 1 gets its full points; line 3.1 tests one such anchor. |
| M2 | Item 3 deliverable 2, second `anchor` label; clause 6.2c rule 3 | The source line prints "; includes … from the theme: …" only when both readers have confirmed that theme's subject is the search's (recorded per passage). Otherwise it prints the plain sentence. |
| M3 | Item 2 deliverable 1 | `warrant_locator` does not pack two facts. Two columns: `warrant_source` (the anchor's source id, or `torrey`, or `standard-curation`) and `warrant_locator` (the anchor's locator, or the Torrey topic, or `approved <date>, page <id>`). The Torrey entry's point is kept in the record, not in the row. Both columns are in the fingerprint. |
| M4 | Item 1 deliverable 6; line 5.4 | A page's families are each of its search groups' `guards` in P02's `candidates.json` plus every `guardAdditions` family whose `groups` names that group. A test fails if any page or lead word has an empty list. |
| M5 | Line 3.1 | There is no separate explanation gate, and the budgets-property gate tests only evidence it generates. The proof is: a test that every page reason's points are within its family's maximum, and G3 passing with the pages in. |
| M6 | Item 3 "Touches" | `source-labels.test.ts` is in `eval/test/` and needs no edit; the new case is in `sourceLabel()` in `engine/src/intents/concept.ts`. |
| M7 | Line 2.4; release order step 2; Item 1 `changes` | "Without a credit" means "without a warrant". "The two labels" means the labels of "What needs Jesse" item 2. A `changes` line is required for every field the lint compares. The spelling test's `'9'` is on line 92. |
| M8 | Release order step 2; line 5.5 | Nothing checks by machine that the outside audit happened. The handoff log records it, with where the audit is, before Jesse is asked to sign. |
