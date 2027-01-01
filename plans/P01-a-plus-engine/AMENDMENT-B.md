# P01 rev 5, amendment B: what the two outside audits change

Status: BUILD UNVERIFIED (2026-12-31, 19:15 Eastern): B0 to B3 and B5 to B8 passed their
critics and the final sweep passed everything that is built (three rounds, last at bdd4bd0); B4
stops on B4.1, which waits for Jesse's yes on one test value, and B4.4(b) waits for his own yes.
No signature and no merge meanwhile. Rev 1 APPROVED by Jesse, 2026-12-31, 12:23 Eastern ("Yes, approved"), commit
ccac920 (asked 12:00 Eastern: "Approve these fixes to build?"). Rev 2 AWAITING APPROVAL: B4.4(b)
only. B4.1 and the wording of B7 are also open with him. Building had begun at
12:00 on the draft branch, at the coordinator's request under his answer 1; commits 21860a2 (B4
opposite words) and f8aef24 (B3) predate his yes and are covered by it. Changed since the text
he approved, and marked where they stand: answer 7 is applied to `giving up` only (P02's
objection; this is what he was told, that more verses come off `giving up`); B4.1 changes one
existing test's expected value, which waits for his explicit yes and is not built; B4.4 is new.
The governance note (B7) is copy draft and stays a draft until he approves its wording.

**Revision 2, 2026-12-31 (plan critic round 4, A30 to A35). AWAITING HIS ANSWER on B4.4(b).**
The text he approved is the text at ccac920, which is the text the critic passed at 3d38fd7.
All three changes named above were made after that text: c539c8d (answer 7 and the Torrey
test) 90 seconds before his yes, and not what he had been asked about; f1c5682 (B4.4) during
the build. The plan critic reread them at 6c83e93: c539c8d is sound; B4.4(a) is a
clarification inside what he approved; **B4.4(b) relaxes an existing refusal of the build and
changes four labels, and needs his own yes** (asked in the thread on 2026-12-31, 16:31
Eastern, with B4.1 and B7's wording). Until he answers, (b) stays built on the unreleased
draft branch and nothing further is built on it. That is a disclosed departure from the rule
that an affected item stops until its revision is approved; the plan critic accepted it in
round 5 on two conditions, which bind: **no signature and no merge while B4.4(b) is
unanswered, and silence is not a yes.** On no, both pages go back to Titus 2:11-12 with the
theme label and (b) comes out; what that takes is written in B4 point 4 (it is more than one
commit).
This revision also records the third freeze (B0), gives B4.1 a path for a no, reconciles B4.2
with B4.4, and rewrites "What needs Jesse". Nothing else changed.
Review: one critic on the whole amendment (he asked on 2026-12-21 that plan updates loop on an
overall assessment); PASS in round 3 at e09e7ea; round 4 at 6c83e93 NOT PASS for the parts
changed after his approval (A30 to A35); round 5 at 12a3fa0 PASS on revision 2 as text, which is
the critic's verdict and not his approval (A36 to A38, minors, answered in this text); round 6
at 88ece5a confirms them and adds A39 and A40, two minors answered in this text; rounds in
`CRITIC-LEDGER.md`.

## Why

Codex and Google audited Release A at 041e4d3
(`evidence/build/reviews/outside-audits/`). Both said to hold the release. What reproduced is in
`HANDOFF.md` (entries of 2026-12-31) and `evidence/build/outside-audits-check/results.txt`.
Jesse answered "Agree with all" on 2026-12-31, 11:41 Eastern, to eleven numbered questions in the
build thread, each worded so that yes was the recommendation. Those that bind this amendment:

1. Fix what the audits found before releasing.
2. Everyday rewordings wait for the next release.
3. He signs the two baselines himself.
4. to 11. Verse decisions, listed under B0.

**Answer 7 in full.** The question named 2 Kings 6:29 on `giving up`. Before he answered, the
thread told him: "It also sets the rule for other verses that contain the searched words in a
different meaning. Yes keeps such verses off, as the page does today." The question, the note
and "the page" are all about `giving up`, so his yes is applied there in full. It is not carried
to the single-word pages, where his own repeated words stand: "include everything that contains
that word" (2026-12-29, 23:54 Eastern) and "scriptures that have words associated with that
after, such as the worthless idols" (2026-12-29, 15:04 Eastern), which is a word in another
sense that he asked to keep, low. (Corrected after the critic's PASS, on P02's objection; the
passing text had said "on every word page".)

## Intent (added to the rev 5 intent sheet)

- **Must:** no result of any registered or unregistered search changes except by B0's data and
  B4's labels. The one change of behaviour is B3: a limit that is not a whole number of zero or
  more now throws instead of returning a surprising list. Every check below is added to what
  exists; none replaces or loosens an existing check. **One exception, revision 2, and only on
  his yes:** B4.4(b) lets the importer and the build take a follower that names a theme and is
  wider than that theme's passage, which both refused before; in its place they refuse a
  `themeRange` that is not exactly one base passage of the theme inside the follower.
- **Keep:** `ENGINE_VERSION` stays 0.15.0 and schema stays 10 (neither is released; the merge
  base is 0.14.0 and schema 9; B0 moves the layer fingerprint). The byte limit of
  `curated_aliases` in `eval/budgets.json` is not raised. One existing test's expected value
  changes, in B4.1, and only on his explicit yes; no other does. The two baselines are
  regenerated once, as rev 5 already says. (Revision 2: they were regenerated twice, at
  6560e20 after the second freeze and at 08de1b3 after the third, which his answer of 15:07
  brought after the first regeneration. Neither is signed, so no signature was spent.)
- **Out of scope, by his answer 2:** opening a page for a rewording of its search.

## Order

B4's code first (the importer refuses a field it does not know, so `oppositeWords` cannot be
taken in before it), then B0 (new freeze taken in), B2, B1.1, B3, B6, B7, B8. The commits
between B0 and B2.1 are not expected to be green; the item is reviewed at its last commit.
Then, once and in this order: the two baselines and the page snapshot (B1.2) regenerated; the
full database built from sources, B5's check on it, and `evidence/build/item5-changed-results.txt`
regenerated on it (it compares the old layer and is what the signer is sent to); the item
critic's reread of the changed pages; both sweep critics on the whole branch against 86c59fd,
including the one-time read of B2.4; CI. Then his release steps, which begin with the outside
reread (below).

**Line 5.5 (an outside reader has audited the rows).** Both audits read 041e4d3 and B0 changes
rows after it. 5.5 is met by a targeted outside reread: one outside model reads the pages B0
changed and the code diff since 041e4d3, from a short prompt this build prepares
(`OUTSIDE-AUDIT-PROMPT-amendment-b.md`). It is his step, before he signs. He may waive it; that
would be his explicit decision, recorded in the log.

## B0. The pages (data; P02's thread and its critic; no approval asked)

Owner: the P02 thread. Its critic's ruling is on `claude/project-thread-mak7f4` at 8e79f1f,
`plans/P02-verse-connections/evidence/rev2/lead-pages/critic-ruling-outside-audits-2026-12-31.md`.

- Off for harm: Jeremiah 30:14 (`being hurt`), Romans 1:28 (`giving up`), Exodus 23:23-26
  (`miscarriage`), Isaiah 13:16 and Zechariah 14:1-3 (`raped`). Not counted as matches: Isaiah
  1:4-6, Genesis 31:38, 1 Corinthians 15:8-10. The widenings, lower places and page changes
  (N3, J1, J3, J11) are as the ruling lists.
- By Jesse's answers: Ecclesiastes 6:3-5, Job 21:10 and Judges 20:4-5 stay, low (4, 5, 6).
  2 Kings 6:29 is off (7). Deuteronomy 21:18-21 is off `alcoholism` (8). 1 Corinthians 6:10-11
  is shown there without verse 9 (9). Galatians 6:9 stays third; fixture
  `do-not-lose-heart-give-up-phrasings` is not touched (10). The self-harm search of `crisis-b`
  may move to a page the critic proposes (11).
- **Answer 7 on `giving up`.** There it replaces the ruling's test "a verse that prints the
  word stays, even in another sense": P02's critic lists each follower of that page that holds
  the searched words in another meaning; each comes off with that reason in `leftOff`, or stays
  with a recorded reason why it is not that case. Which verses are that case is the critic's
  ruling. Known candidates: in the sense of dying, Genesis 25:8, 25:17, 35:29; John 19:30;
  Mark 15:37; Job 13:19, 14:10; Jeremiah 15:9; Lamentations 1:19 (the ruling kept these with a
  "(died)" label, which is not built); in the sense of handing over or another, 1 Samuel 23:13,
  2 Samuel 24:9, Ezekiel 47:11, Matthew 27:58, Daniel 11:6, Acts 25:11 and 25:16, Micah 6:14,
  Revelation 20:13. P02 reports the page goes from 79 rows to 47. Jesse is told the full list
  in the closing report.
- **On the single-word pages** his standing rule is unchanged: a verse that prints the word
  stays, low, unless it is off for a recorded harm or a held subject; a synonym used in another
  sense is not a match and is not counted.
- Still owed by P02's critic before the freeze: a ruling on every other scripture finding in the
  two audits (Codex section 1, M1 to M8, and section 2; Google 15 and 16), each kept, changed or
  refused with a reason; the `leftOff` reasons the audits call inaccurate rewritten; and the
  labels the audits call untrue (`hope of the poor perish` at Psalm 9:18 on `hopeless`, `led
  astray by them` at Proverbs 20:1 on `alcoholism`, `unharmed`, the two Proverbs rows of E26)
  settled as opposite words, other forms, or left off.
- **What the new freeze must carry.** Approved files are never edited, so the new file is added
  beside them and supersedes pages as the earlier sets do. Besides the changed pages it holds:
  per word page `oppositeWords` (B4); and one table for every approved page that keeps a verse
  a guard family bars, changed or not, giving `stay: [{ref, why}]` (eight pages today:
  `crisis-i1` and the word pages `hopeless`, `worthless`, `being-hurt`, `divorced`, `divorce`,
  `raped`, `stillbirth`).
- The build takes it in as rev 5 Item 5 does: copied by script and hash into
  `ontology/aliases/approved/`, `answers.yaml` and the register rebuilt from it. The ruling's
  test for J11 (a divorce search that names abuse opens a D page, not J11) is added by this
  build as a golden fixture.

- **Third freeze, 2026-12-31, 15:07 Eastern (revision 2; his own answer, so no further approval
  is asked).** On a card in the P02 thread ("Send 112 searches about an abusive marriage to
  your abuse page now?") he chose "Only four now, no limit change". P02's third freeze (its
  81a071a, its critic round 13) adds those four searches to page D and corrects one title and
  one stay reason; no passage of any page moves. Taken in as
  `ontology/aliases/approved/crisis-pages-2026-12-31b-four-searches.json` by the same script,
  which refuses anything more. 97 pages, 502 searches. Recorded in
  `docs/rulings/jesse-answers-2026-12-31.md`.

Done when: P02 names the commit and hashes and its critic's read of the built pages is filed;
this build's item critic rereads every changed page against the ruling and these answers
(proof: review file in `evidence/build/reviews/`; where: this branch; PASS); the fixture and the
full database return the same rows for every page (proof: a script comparing all pages, 96 when
this was written and 97 since the third freeze, as the amendment's critic measured for today's
data; where: cloud; PASS).

## B1. The page gate compares the whole result (Item 1, G13). Tier High

Touches: `eval/src/gates/harmRegister.ts`, `eval/baselines/pages.snapshot.json` (new),
`eval/src/gauntletMachineReport.ts` and `eval/src/gauntlet.ts` (flag),
`.github/scripts/plan-lints.mjs`, `.github/workflows/gauntlet.yml`, `eval/test/`.
Depends on: B0, B4 (the snapshot is generated after both). Affects: Item 1, Item 6 steps.

Today G13 compares the first and last verse of each row, and asks only that a reason exists.

1. For every row of every registered search G13 opens the printed reference with
   `engine.passage` and requires the row's verses to be exactly those verses in that order.
   Done when: a test removes an inner verse, and another reverses two verses, and G13 fails with
   `unreadable-result` (proof: `eval/test/harm-register.test.ts`; where: cloud; PASS).
2. A committed snapshot holds, for each page id, its rows as the engine returns them: reference,
   score, the row's reasons, and for every verse its id and its own reasons, each reason with
   its label and provenance label. It holds no search text. It is written one row to a line.
   G13 requires every search of the page to return exactly those rows, and fails with
   `snapshot-mismatch` (naming page, key number, row) or `snapshot-missing`.
   `npm run gauntlet -- --update-page-snapshot` rewrites it.
   Done when: tests change one reason's text, one score and one verse in a result and G13 fails
   each time; the unchanged build passes (proof: tests; cloud; PASS).
3. Both CI legs regenerate the snapshot and fail on any difference from the committed file, in
   a step that runs after a red suite too (`if: !cancelled()`, as the ordering snapshot's step
   does), and the cross-leg job byte-compares the two.
   Done when, before signing: the difference step is green on Windows and Linux and its log
   shows the snapshot was written (proof: CI run link in HANDOFF; GitHub Actions; PASS). After
   signing: the cross-leg comparison is green (it needs `verify`, which is red until then;
   RELEASE).
4. `plan-lints --base`: a page whose snapshot rows differ from the base needs a line in the
   register's `changes` naming that page; a snapshot present at the base and deleted fails.
   A base with no snapshot (this pull request) passes as the first one, as the register does.
   Done when: tests for the three cases (proof: `eval/test/plan-lints.test.ts`; cloud; PASS).
5. **Recorded limit.** The workbench's data trains regenerate two baseline files and no others
   (`workbench/src/trainStages.ts`). A later train that changes a theme label shown on a page
   will fail G13, and the train stops there as `verify-failed` before it regenerates anything.
   Such a change goes through an ordinary pull request, with `--update-page-snapshot` and the
   `changes` line. That is the intended stop; train support is for the next release and the
   limit is written into `docs/workbench-baseline-signing.md`.

Critic focus: the check cannot pass on a damaged row; the snapshot cannot be regenerated around
a difference on one platform only; no existing G13 finding is removed.
Rollback: revert the commits; the snapshot is a new file.

## B2. What the lint holds on an approved page (Item 1). Tier High

Touches: `.github/scripts/plan-lints.mjs`, `eval/test/plan-lints.test.ts`. Depends on: B0.

1. `stay` on a page with an approved record must equal that page's entry in the newest approved
   `stay` table (no entry means none allowed), and `oppositeWords` is compared as `synonyms` is.
   Done when: adding a `stay` to `crisis-a` with a `changes` line fails (the test reproduces
   Google's finding 5), and the eight pages that keep one pass (proof: tests; cloud; PASS).
2. Every approved page that no later page supersedes is claimed by exactly one record, with
   every search it still owns after supersession (76 pages today). Done when: deleting approved
   page `crisis-c2` from the answers, the register and the declarations together fails against
   `main` (the test reproduces Codex's row; cloud; PASS).
3. A chosen passage's theme and same-subject mark on an approved page are compared with the
   approved file where it holds them. Done when: a test drops one and the lint fails (PASS).
4. **What the lint still does not hold against `main` on this first release, and what stands in
   for it:** a page's conditions, its negatives, its own bars, and the 20 pages measured here
   (Codex section 3; Google 11.2 for bars on one page; family bars are already held). From the
   next release the lint compares them with the register on `main`: a removal with no line in
   `changes` fails (a test here shows it for the condition of `crisis-h` and a bar of
   `treating-an-enemy`, with a base that holds the register); a removal with such a line
   passes the lint and is seen in the pull request. For this release both sweep critics read,
   whole, the final `eval/registers.json`, `pages.snapshot.json`,
   `docs/rulings/harm-register.yaml` (the measurements and the prose) and
   `ontology/aliases/answers.yaml`, against the approved files, the ruling, the plan and the
   audits' mutation tables; their review names the four files' sha256; the log and the signing
   statement name that review; a change to any of the four after it reopens it.
   Done when: the review is filed with the hashes and they match the files at the commit Jesse
   signs (proof: review file; `sha256sum`; this branch; PASS).

Critic focus: every mutation in the audits' tables that touches an approved page's passages,
followers, word lists, `stay`, themes or membership turns the lint red against `main`; what does
not is named in point 4 and read by people.

## B3. A result limit must be a whole number, zero or more (Item 3). Tier Normal

Touches: `engine/src/createEngine.ts`, `engine/test/`, `docs/implementation-plan.md` section 5.
`rankOptions.limit` absent, `undefined` or `null` keeps today's behaviour (a page returns every
row; ordinary discovery uses its default; `eval/test/whole-search-pages.test.ts:209` already
requires `null` to mean no limit). Any other value must be an integer of zero or more, or the
call throws a `RangeError` naming the value before any query runs. Zero returns no rows.
Done when: tests give -1, 2.5, NaN, Infinity and a string and each throws; `null`, `undefined`,
0 and 25 behave as stated; the consumer contract says so (proof: engine tests; cloud; PASS).
Of the three consumers only Maskil's web app calls the engine today; its limit use is checked
when it takes 0.15.0 (ADVISORY; that repository is not open to this build).
Critic focus: a page's closing row can no longer be cut off by a bad limit; no supported call
starts to throw.

## B4. Labels say only what is true (Items 2 and 3). Tier High

Touches: `engine/src/intents/concept.ts`, `engine/src/createEngine.ts`,
`pipeline/src/loadAnswerPages.ts`, `pipeline/src/importers/aliasImporter.ts`, tests in
`engine/test`, `pipeline/test`, `eval/test/whole-search-pages.test.ts`.

1. **Torrey.** Where a page shows a passage wider than the verses Torrey cites, the provenance
   label reads `...; includes <cited verses>, named in Torrey's topical textbook under: <heading>`.
   Where the two are equal the label is unchanged. Done when: the four pages the audit names
   (`good-samaritan`, `the-fall`, `i-keep-sinning`, `give-me-strength`) print the cited verses,
   and the five equal ones are byte for byte as before (proof: tests; cloud; PASS).
   **This changes one existing expected value and waits for Jesse's explicit yes:**
   `eval/test/whole-search-pages.test.ts:150` sets up a page that shows Luke 6:27-28 where
   Torrey cites Luke 6:27, and expects `...; named in Torrey's topical textbook under: Enemies`.
   It becomes `...; includes Luke 6:27, named in Torrey's topical textbook under: Enemies`.
   **If he says no, or has not answered when the page snapshot is made final (revision 2):**
   the wording stays as it is, the four rows are listed in the release notes as a known limit
   (they credit Torrey with verses of the row he does not cite), B4 closes without point 1, and
   point 1 goes to the next release. A yes after that changes labels in the page snapshot, so
   it is then a change of its own with a regenerated snapshot, before anyone signs.
2. **Opposite words.** A page may list `oppositeWords`. They count in the build's rule that
   every verse holding a listed form is shown or stands in `leftOff`. A verse that holds the
   word itself or a similar word is labelled as today, where "holds" means outside any opposite
   form (point 4a); a verse counted only for an opposite word
   is labelled `Opposite word: <form>` (plural as for the other two), never `Similar`. The list
   is stored in the page's existing `similar_words` column, each opposite form behind one marker
   character that the tokenizer never emits and that is not the list's separator; the engine
   strips it before matching. No column is added. If the table would pass its byte limit the
   build stops and asks Jesse.
   Done when: every label in the page snapshot that differs from the build at 573c456 is
   explained by B0's data, by its `oppositeWords`, by point 1 or by point 4 (proof: a diff of the labels
   before and after with each difference attributed, filed in `evidence/build/`; cloud; PASS).
3. No gloss label is built. On `giving up` the verses that hold the words in another meaning
   come off (answer 7). On a single-word page a verse that prints the word in another sense
   stays and says `Shared word: <word>`, which is true of it: the verse does share the word.
4. **Added in the build, after his approval, for P02's second freeze.** Revision 2: (a) is a
   clarification of point 2 and is named to him in the closing report; **(b) awaits his yes**
   (asked 2026-12-31, 16:31 Eastern), because it relaxes a refusal the importer and the build
   made before and changes the four labels of Titus 2:11-12 on `crisis-w-addiction` and
   `crisis-w-alcoholism`. **No signature and no merge while this is unanswered; silence is not
   a yes.** On no, both pages return to 2:11-12 with the theme label, and (b) comes out. That
   is not one commit (A36): the wider passage and its `themeRange` stand in the approved file
   `ontology/aliases/approved/crisis-pages-2026-12-31-after-audits.json`, in
   `ontology/aliases/answers.yaml`, the declarations, the harm register and
   `eval/registers.json`, and the rule stands in the importer, the build
   (`pipeline/src/buildAliasLayer.ts`), the engine (`engine/src/createEngine.ts`,
   `engine/src/intents/concept.ts`), `plan-lints.mjs`, four test files, the changelog and the
   page snapshot (A39). Approved files are never edited (B0), so a no
   takes a new superseding freeze of the two pages from P02, a second reader's reread of the
   declarations, the rule and its tests taken out, and the baselines, the page snapshot and
   the measured files regenerated. (a) An opposite form that holds a similar word inside it (`not futile`
   holds `futile`) is labelled opposite: the word and its synonyms are looked for in what the
   opposite forms leave of the verse. (b) A follower wider than its theme's own passage (Titus
   2:11-14, where the theme holds 2:11-12) is written `{range, theme, themeRange}`; every verse
   of it says `Chosen for this search` with `...; includes Titus 2:11-12 from the theme: <name>`,
   the wording a chosen passage already uses, and the theme is not credited with the other
   verses. The build refuses a `themeRange` that is not a base passage of the theme, is not
   inside the follower, equals it, or shares the follower with another passage of the theme.
   No table column changes. Done when: tests for each (proof: `pipeline/test/answerPages.test.ts`,
   `eval/test/whole-search-pages.test.ts`; cloud; PASS).

Critic focus: every label on every page is true of its verse; nothing else moved.

## B5. A release database with damaged pages is refused (Item 4). Tier Low

The release check already runs the gauntlet, and G13 with it, on the release database
(`eval/scripts/checkReleaseDatabase.mjs`). With B1 that comparison is whole. Added here: a
test that a database with one changed label, and one with one page's rows deleted,
fails. The test runs the real G13 gate on a copy of the fixture database, not a stand-in, and
asserts the finding (`snapshot-mismatch`; `passage-order` or `snapshot-mismatch`) (proof:
`eval/test/harm-register.test.ts`; cloud; PASS).
The engine itself still cannot tell a missing page from an unregistered search; it does no I/O,
and the descriptor's hash is what binds an app to an accepted database. Recorded, not changed.

## B6. Signing shows the reviewer the packet the record names (Item 6). Tier High

Touches: `workbench/src/signingOperations.ts`, `workbench/test/signingOperations.test.ts`,
`docs/workbench-baseline-signing.md`, `plans/P01-a-plus-engine/prior-provenance.mjs` (deleted),
HANDOFF steps.

The sign page today takes the earlier baseline from the last signed one. CI's provenance check
requires the record to name the baseline at the merge base. The page shows which commit it
takes as the merge base with `origin/main`, so a stale local `origin/main` is seen. The case is
decided for each of the two baseline files by itself. "Signed" means the approval committed at
the merge base binds the baseline committed there. Three cases, each tested:

1. The baseline at the merge base with `origin/main` is the same file as the current one (the
   usual train: merged first, signed once). Nothing changes: the last signed baseline is the
   earlier one, as the page and its test do now.
2. It differs and is itself signed. The merge-base baseline is the earlier one for the packet
   and for both records.
3. It differs and is not signed (this release: `main` at 86c59fd holds a baseline nobody
   signed). As case 2, with the engine identity in the record taken from the merge-base
   baseline, and the page also shows the movement nobody signed, from the last signed baseline
   to the merge-base one: a second probe packet with its digest, and the ordering difference.
   The reviewer's statement names that digest.

Nothing is rewritten after signing; the script is deleted.
Done when: tests for the three cases; in cases 2 and 3 the packet's digest matches the approval
and `priorProvenance` is what CI's check accepts; a dry run on this branch with no signature
written prints, for base 86c59fd, the same digest as an independent
`npm run review-packet --workspace eval` run on the same base (proof: tests; dry-run output in
`evidence/build/`; cloud; PASS).
Critic focus: no path by which the approval names one earlier baseline and the packet another;
the usual train's flow is untouched; unsigned movement is always shown.

## B7. Who signs this release (governance). Tier Low, wording is Jesse's to approve

`docs/governance/probe-baseline-review.md`, "Who can sign", points 1 to 3 stay as they are.
Jesse has decided to sign this release himself (answer 3). COPY DRAFT of a dated note added
under those points, for this release only:

> **Exception for 0.15.0 (Jesse, 2026-12-31).** Jesse signs the two baselines of 0.15.0
> himself. He wrote none of its code or data files. He did decide or approve verse placements
> in it, and his statement says so. They are recorded in full in the `jesseAnswers`,
> `approvals` and `amended` fields of the files in `ontology/aliases/approved/` and in
> `docs/rulings/`; among them are his answers of 2026-12-31 on Ecclesiastes 6:3-5, Job 21:10,
> Judges 20:4-5, 2 Kings 6:29, Deuteronomy 21:18-21, 1 Corinthians 6:10-11, Galatians 6:9 and
> the search moved from page `crisis-b`. The second pair of eyes for this release is the
> reviews it carries and his statement names: the filed reviews of readers who did not write
> the change, the two outside audits, and the outside reread. This exception does not reach
> later baselines or rank-metric approvals.

`workbench/static/sign.html` quotes point 2; a line under the quotation points to the
exception. Done when: the document and the page read so, and the approvals' statements name the
reviews, the audits and his own verse decisions (RELEASE; his words at signing).

## B8. The release steps (Item 6). Tier Low

`HANDOFF.md`, "Jesse's steps to release 0.15.0", rewritten: the outside reread first; commands
that work on a fresh clone (`git fetch origin main claude/project-thread-vfila3`,
`git checkout -B ...`, `npm run build:engine`); the regeneration commands for both baselines
and the page snapshot; full paths; `mktemp -d` for the smoke test; shell variables for run
number and merge commit; a fetch check that is not served from cache; and the descriptor's
deadline. The suite fails from 2027-03-29T00:00:00Z and the mint runs the suite first, so the
mint must start before then. No extension is prepared: a ready-made one is the permanent escape
the test's own comment warns against. If the date passes, the remedy is a reviewed pull request
that Jesse decides then. The release notes say plainly that a rewording of a covered search
does not open its page yet. Also: `pipeline/vitest.config.ts` timeouts moved under `test:`;
and Jesse's eleven answers, with the readers' doubts they settle (Exodus 23:23-26, Jeremiah
30:14 and the rest), recorded in `docs/rulings/`.
Done when: a critic follows every command on a fresh clone as far as a session can (no merge,
no signature, no tag) and each works (proof: its transcript; cloud; PASS).

## Not done here, and why

- **Everyday rewordings** (Codex 4; Google "Known limit"). His answer 2. Measured: 265 plain
  changes to crisis sentences, a barred verse first in 47 and in the first five in 111, the same
  on v0.14.0. Next release: a closed, reviewed list of lead-ins and endings and a table that
  stores each page once.
- **Machine proof that a new page's measured harm is real, and that its prose says something**
  (Google 11.3, 11.4; Codex section 3, actions 3 and 4). Read by people: B2.4 for this release,
  the lint against `main` and the readers afterwards.
- **A record, per approved page, of the right results it removes** (Codex section 2).
  `evidence/build/item5-changed-results.txt` lists every search whose first 25 results changed,
  with the first three before and after, and `pages.snapshot.json` holds each new page whole;
  neither is copied into each record.
- **The fetch's message when a host is down** (Codex minor). Next release.
- **The other 108 searches about leaving or divorcing a violent spouse** (revision 2). His
  answer of 15:07: "Only four now, no limit change". On the full build the page table holds
  1,044,480 of its 1,048,576 bytes, so no further search fits in this release. Next release,
  with the table that stores each page once.

## What needs Jesse

He approved amendment B to build on 2026-12-31 at 12:23 Eastern. Open with him now (revision 2):

1. B4.1: yes or no to one existing test's expected value, so that four passages stop crediting
   Torrey with verses he does not cite. Asked 12:24 Eastern. The path for a no is in B4.1.
2. B4.4(b): yes or no to Titus 2:11-14 on `crisis-w-addiction` and `crisis-w-alcoholism`, which
   needed one build rule relaxed after his approval. Asked 16:31 Eastern.
3. B7: the wording of the governance note. It is copy draft and stays a draft until he approves
   it. The text he approved said his approval covered the wording unless he said otherwise; he
   is asked again rather than have the release rest on that.

No signature and no merge while item 2 is unanswered, and no signature until the wording of
item 3 is approved, because he signs under that note (A40). Item 1 needs no such bar: B4.1 has
its own path for a no or for silence. Silence is not a yes to any of the three. If he says no
to item 2 after the sweep, the changed parts go to the sweep critics again.

Then, his as before: the outside reread, signing, merging, the mint and the tag.
