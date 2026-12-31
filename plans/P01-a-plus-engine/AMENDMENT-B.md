# P01 rev 5, amendment B: what the two outside audits change

Status: AWAITING APPROVAL (Jesse). Nothing below is built. The pages part (B0) goes ahead under
his standing approval and his answers of 2026-12-31; B1 to B8 change checks, engine code and
release steps that rev 5 does not name, so they wait for his yes to this amendment.

## Why

Codex and Google audited Release A at 041e4d3
(`evidence/build/reviews/outside-audits/`). Both said to hold the release. What reproduced is in
`HANDOFF.md` (entries of 2026-12-31) and `evidence/build/outside-audits-check/results.txt`.
Jesse answered "Agree with all" on 2026-12-31, 11:41 Eastern, to eleven numbered questions in the
build thread. His answers that bind this amendment:

1. Fix what the audits found before releasing.
2. Everyday rewordings wait for the next release.
3. He signs the two baselines himself.
4. to 11. Verse decisions, listed under B0.

## Intent (added to the rev 5 intent sheet)

- **Must:** no result of any page changes except by B0's data and B4's labels. Every check below
  is added to what exists; none replaces or loosens an existing check.
- **Keep:** `ENGINE_VERSION` stays 0.15.0 and schema stays 10 (neither is released). The byte
  limit of `curated_aliases` in `eval/budgets.json` is not raised. No test's expected value
  changes except the two baselines, regenerated once as rev 5 already says.
- **Out of scope, by his answer 2:** opening a page for a rewording of its search. Recorded for
  the next release in "Not done here".

## B0. The pages (data; P02's thread and its critic; no approval asked)

Owner: the P02 thread. Its critic's ruling is on `claude/project-thread-mak7f4` at 8e79f1f,
`plans/P02-verse-connections/evidence/rev2/lead-pages/critic-ruling-outside-audits-2026-12-31.md`.

- Off for harm: Jeremiah 30:14 (`being hurt`), Romans 1:28 (`giving up`), Exodus 23:23-26
  (`miscarriage`), Isaiah 13:16 and Zechariah 14:1-3 (`raped`). Not counted as matches: Isaiah
  1:4-6, Genesis 31:38, 1 Corinthians 15:8-10. About twenty widened, lowered or relabelled, as the
  ruling lists. Pages N3, J1, J3, J11 change as it lists.
- By Jesse's answers: Ecclesiastes 6:3-5, Job 21:10 and Judges 20:4-5 stay, low (4, 5, 6).
  2 Kings 6:29 is off, and a verse that holds the searched words in another meaning stays off (7).
  Deuteronomy 21:18-21 is off `alcoholism` (8). 1 Corinthians 6:10-11 is shown there without
  verse 9 (9). Galatians 6:9 stays third; fixture `do-not-lose-heart-give-up-phrasings` is not
  touched (10). The self-harm search of `crisis-b` may move to a page the critic proposes (11).
- Still owed by P02's critic before the freeze: a ruling on every other scripture finding in the
  two audits (Codex M1 to M8 and its section 2; Google 15 and 16), each kept, changed or refused
  with a reason, and the `leftOff` reasons the audits call inaccurate rewritten.
- The new freeze carries, per page, `stay` (verses a family bars that this page keeps, with the
  reason) and `oppositeWords` (B4). The build takes it in as rev 5 Item 5 does: frozen by script
  and hash into `ontology/aliases/approved/`, `answers.yaml` and the register rebuilt from it.

Done when: P02 names the commit and hashes; its critic's read of the built pages is filed; this
build's item critic rereads every changed page against the ruling (proof: review file in
`evidence/build/reviews/`; where: this branch; class PASS).

## B1. The page gate compares the whole result (Item 1, G13). Tier High

Touches: `eval/src/gates/harmRegister.ts`, `eval/baselines/pages.snapshot.json` (new),
`eval/src/gauntletMachineReport.ts` and `eval/src/gauntlet.ts` (flag), `.github/workflows/gauntlet.yml`, `eval/test/`.
Depends on: B0, B4 (the snapshot is generated after both). Affects: Item 1, Item 6 steps.

Today G13 compares the first and last verse of each row, and asks only that a reason exists.

1. For every row of every registered search G13 opens the printed reference with
   `engine.passage` and requires the row's verses to be exactly those verses in that order.
   Done when: a test removes an inner verse, and another reverses two verses, and G13 fails with
   `unreadable-result` (proof: `eval/test/harm-register.test.ts`; where: cloud; PASS).
2. A committed snapshot holds, for each page id, its rows as the engine returns them: reference,
   every verse id, score, and every reason's label and provenance label. It holds no search text.
   G13 requires every search of the page to return exactly those rows, and fails with
   `snapshot-mismatch` (naming page, key number, row) or `snapshot-missing`.
   `npm run gauntlet -- --update-page-snapshot` rewrites it.
   Done when: tests change one reason's text, one score and one verse in a result and G13 fails
   each time; the unchanged build passes (proof: tests; cloud; PASS).
3. Both CI legs regenerate the snapshot and fail on any difference from the committed file, and
   the cross-leg job byte-compares the two, as it does for the ordering snapshot.
   Done when: the run on the pull request shows both steps green on Windows and Linux (proof: CI
   run link in HANDOFF; where: GitHub Actions; PASS).
4. `plan-lints --base`: a page whose snapshot rows differ from the base needs a line in the
   register's `changes` naming that page. Done when: a test changes a page's rows without the
   line and the lint fails (proof: `eval/test/plan-lints.test.ts`; cloud; PASS).

Critic focus: the check cannot pass on a damaged row; the snapshot cannot be regenerated around
a difference on one platform only; no existing G13 finding is removed.
Rollback: revert the commits; the snapshot is a new file.

## B2. The lint holds the approved pages whole (Item 1). Tier High

Touches: `.github/scripts/plan-lints.mjs`, `eval/test/plan-lints.test.ts`. Depends on: B0. Affects: Item 5.

1. `stay` on a page with an approved record must equal that page's `stay` in the approved file
   (none there means none allowed). Done when: adding a `stay` to `crisis-a` with a `changes`
   line fails (proof: test reproducing Google's finding 5; cloud; PASS).
2. Every page of every approved file is claimed by exactly one record of the register, and its
   searches are all present. Done when: deleting approved page `crisis-c2` from the answers, the
   register and the declarations together fails against `main` (proof: test reproducing Codex's
   row; cloud; PASS).
3. A chosen passage's theme and same-subject mark on an approved page are compared with the
   approved file where it holds them. Done when: a test drops one and the lint fails (PASS).

Critic focus: each of the audits' mutations that touch an approved page now turns the lint red
against `main`, not only against the branch.

## B3. A result limit must be a whole number, zero or more (Item 3). Tier Normal

Touches: `engine/src/createEngine.ts`, `engine/test/`, `docs/implementation-plan.md` section 5.
`rankOptions.limit`, when given, must be an integer of zero or more; anything else throws a
`RangeError` that names the value, before any query runs. Zero returns no rows. Absent keeps
today's behaviour (a page returns every row; ordinary discovery uses its default).
Done when: tests give -1, 2.5, NaN and Infinity and each throws; 0 and 25 behave as stated; the
consumer contract says so (proof: engine tests; cloud; PASS). Maskil passes no negative or
fractional limit (proof: grep of its call sites recorded in HANDOFF; ADVISORY).
Critic focus: a page's closing row can no longer be cut off by a bad limit.

## B4. Labels say only what is true (Items 2 and 3). Tier High

Touches: `engine/src/intents/concept.ts`, `engine/src/createEngine.ts`,
`pipeline/src/loadAnswerPages.ts`, `pipeline/src/importers/aliasImporter.ts`, tests in
`engine/test`, `pipeline/test`, `eval/test/whole-search-pages.test.ts`.

1. **Torrey.** Where a page shows a passage wider than the verses Torrey cites, the provenance
   label reads `...; includes <cited verses>, named in Torrey's topical textbook under: <heading>`.
   Where the two are equal the label is unchanged. Done when: the four pages the audit names
   (`good-samaritan`, `the-fall`, `i-keep-sinning`, `give-me-strength`) print the cited verses,
   and the five equal ones are byte for byte as before (proof: tests; cloud; PASS).
2. **Opposite words.** A page may list `oppositeWords`. A verse counted only for one of them is
   labelled `Opposite word: <form>` (plural as for the other two labels), never `Similar`. It is
   stored inside the page's existing word columns with a marker, so no column is added. If the
   table would pass its byte limit the build stops and asks Jesse.
   Done when: `unharmed` on `being hurt` and the two Proverbs rows on `hopeless` (defect E26)
   print `Opposite`; no other label in the snapshot differs from before except by B0 (proof: a
   diff of the snapshot's labels before and after, filed in `evidence/build/`; cloud; PASS).
3. No gloss label is built. By Jesse's answer 7 a verse holding the words in another meaning is
   left off, so there is nothing to gloss.

Critic focus: every label on every page is true of its verse; nothing else moved.

## B5. The release database is checked against the snapshot (Item 4). Tier Normal

Touches: `eval/scripts/checkReleaseDatabase.mjs`, `eval/test/release-report.test.ts`.
The release check runs every registered search on the database it is given and compares
references, verses and reason labels with B1's snapshot. A page whose rows are missing or
differ fails the check, so a database that has lost page rows cannot be admitted.
Done when: a test deletes one page's rows from a copy and the check fails; the full database
built from sources passes (proof: test; and the battery job's run; PASS).
The engine itself still cannot tell a missing page from an unregistered search; it does no I/O
and the descriptor's hash is what binds an app to an accepted database. Recorded, not changed.

## B6. Signing shows the reviewer the packet the record names (Item 6). Tier High

Touches: `workbench/src/signingOperations.ts`, `workbench/test/signingOperations.test.ts`, `plans/P01-a-plus-engine/prior-provenance.mjs`
(deleted), HANDOFF steps.
The sign page takes the earlier baseline from the merge base with `origin/main`, the one CI's
provenance check requires, shows which commit that is, renders the packet from it, and writes
both approvals from the same source. Nothing is rewritten after signing.
Done when: a test with a merge base whose baseline differs from the last signed one produces a
packet whose digest matches the approval and a `priorProvenance` that CI's check accepts; the
script is gone; a dry run on this branch (no signature written) prints packet digest
`b38f33e4...` for base 86c59fd, the value Codex measured (proof: tests; dry-run output in
`evidence/build/`; cloud; PASS).
Critic focus: there is no path by which the approval names one earlier baseline and the packet
another.

## B7. Who may sign (governance). Tier Low, wording is Jesse's to approve

`docs/governance/probe-baseline-review.md`, "Who can sign", point 2 now reads that the reviewer
"is a distinct identity from the repository owner acting alone". Jesse signed v0.14.0 himself
and has decided to sign this release (answer 3). COPY DRAFT of the replacement for point 2:

> 2. **is Jesse, or a person Jesse names for that review.** When Jesse signs, the second pair of
>    eyes is the review the change already carries and the approval names: the filed reviews of
>    readers who did not write the change and, for a release, at least one audit by a model of
>    another family, with its findings settled.

Point 1 (the signer did not author the change) stays. Done when: the document reads so and the
approval's statement names the reviews and audits (class RELEASE; his words at signing).

## B8. The release steps (Item 6). Tier Low

`HANDOFF.md`, "Jesse's steps to release 0.15.0", rewritten: commands that work on a fresh clone
(`git fetch origin main claude/project-thread-vfila3`, `git checkout -B ...`, `npm run
build:engine`), the regeneration commands for both baselines and the page snapshot, full paths,
`mktemp -d` for the smoke test, shell variables for run number and merge commit, a fetch check
that is not served from cache, and the descriptor's deadline: the suite fails from
2027-03-29T00:00:00Z and the mint runs the suite first, so the mint must start before then; if
it has passed, a reviewed pull request re-dates the descriptor's `stale.since` with the reason,
and the mint follows. Also: `pipeline/vitest.config.ts` timeouts moved under `test:`, and
Jesse's eleven answers recorded in `docs/rulings/`.
Done when: a critic follows every command on a fresh clone as far as a session can (no merge,
no signature, no tag) and each works (proof: its transcript; cloud; PASS).

## Not done here, and why

- **Everyday rewordings** (Codex 4; Google "Known limit"). His answer 2. Measured: 265 plain
  changes to crisis sentences, a barred verse first in 47 and in the first five in 111, the same
  on v0.14.0. Next release: a closed, reviewed list of lead-ins and endings and a table that
  stores each page once.
- **Proof that a new page's measured harm is real, and prose that says something** (Google 11.3,
  11.4; Codex "first release" 3, 4). These are what the readers and Jesse's merge are for. From
  the next release the lint compares against a register on `main`, which Codex showed catches
  the changes it tried.
- **Removing a bar where no result changes** (Google 11.2). Needs a `changes` line today and is
  visible in the pull request. Kept as is.
- **The fetch's message when a host is down** (Codex minor). Next release.

## What needs Jesse

One answer: approve amendment B to build. His approval covers the COPY DRAFT in B7 unless he
says otherwise. Signing, merging, the mint and the tag stay his, as in rev 5.
