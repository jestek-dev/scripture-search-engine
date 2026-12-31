# B5, B7, B8: review round 2

Commit 6c83e93 (base 86c59fd; round 1 was b8e1d55). Fresh clone from GitHub, own installs. Nothing in the repository was changed, committed or pushed. Pages are named by id only.

## Verdicts

| Item | Verdict | Open |
|---|---|---|
| B5 | **PASS** | nothing |
| B7 | **PASS** | RELEASE proofs only: Jesse's word on the wording, and his statement |
| B8 | **PASS** | four minors: C5 (one line), C9, C10, C11 |

No blocker and no major is open.

## Round 1 findings

| ID | Was | Now | Evidence |
|---|---|---|---|
| C1 | blocker | fixed | Own `npm test`: sweep 169 passed; the only failure in the repository is the known test in `eval/test/gauntlet-machine-report.test.ts`. Running both sweep commands again gives no diff. |
| C2 | major | fixed | Step 2 no longer asks for a check that cannot run before signing. CI run 53036676744 on 6c83e93 behaves as the step says: on Linux and Windows the unit tests are red by the one known test, the gauntlet step is skipped, the regenerate step is red, and both byte-for-byte steps are green. The two uploaded page snapshots and the committed one have the same SHA-256 (95fcf590...). |
| C3 | major | fixed | Rows 3 and 10, the `cameOff` sentence and the widened verses now say what was asked and done. Galatians 6:9 is third, directly before 1 Kings 19:4-7 and Matthew 11:28-29, on all four pages named. The new section on the 15:07 answer matches the card in the project thread: question, chosen option, the four searches named, "the rest wait". |
| C4 | minor | fixed | Both outcomes of the regeneration runs are described. My three runs ended with exit 1 and no diff, as written for a fresh clone. |
| C5 | minor | fixed in the changelog, stale again in the record | See below. |
| C6 | minor | fixed | Recounted from the file: 3,505 / 2,325 / 1,728 for all pages, 2,844 / 1,833 / 1,311 for the distress-sentence pages. Both match the changelog. |
| C7 | minor | fixed | "At least a day before", with the reason. |
| C8 | minor | fixed | Node, git, unzip and a signed-in `gh` are named. |

## Open findings, all minor

**C5 (correctness, minor, remaining part).** `docs/rulings/jesse-answers-2026-12-31.md:32` says "On the pages as they now stand: 268, and 57". That was true before the third freeze. I ran `rewordings.mjs` on the full database: 271 tried, 58 first, 114 in the first five, and the same three numbers on the database built from main. The changelog is right. Consequence: two documents of one release disagree. Fix: 271 and 58, or name the commit the figures belong to.

**C9 (evidence, minor, new).** The signing evidence shows a packet digest that is no longer the one Jesse will see. `plans/P01-a-plus-engine/HANDOFF.md:128` cites `signing-dry-run.txt` as "our dry run of both"; that file and `signing-page-round1-fixes.txt` give dafb7ad1.... At 6c83e93 the page and the independent command both give 2b50f18ed2c3367b9818017ff8a0424260361575e01e07c8b5ea028cf2333d49, because 08de1b3 moved the layer fingerprint. The second digest (unsigned movement, 0b41f753...) is unchanged. Consequence: someone who compares with the cited file sees a mismatch at the moment of signing. Fix: rerun the dry run after the last regeneration, or say in step 3 that the first digest moves with the layer and only page and command must agree.

**C10 (intent, minor, new).** The outside reread prompt was not brought up to the third freeze. `plans/P01-a-plus-engine/OUTSIDE-AUDIT-PROMPT-amendment-b.md` sends the reader only to `crisis-pages-2026-12-31-after-audits.json` and to "the maintainer's eleven answers", and its "Known" paragraph still says "If the maintainer has answered on that class". `crisis-d` is among the 28 pages, but the file named there does not hold its four new searches; they are in `crisis-pages-2026-12-31b-four-searches.json`. Consequence: the newest searches, on a page for people in danger, can pass the outside reread without being read for. The nine passages themselves did not move. Fix: name the second file, ask for `crisis-d` to be read for its four new searches (with Proverbs 27:12 in view), and state the 15:07 answer. Do this before step 1 is started.

**C11 (plan, minor, new).** `HANDOFF.md:99` cannot be followed off the builder's machine. The `measure-harm.mjs` command it points to uses `/tmp` paths, and "the changed-results file" has no command. Consequence: a later session must work out both. It matters only if a page changes again. Fix: write both commands with named inputs (0.14.0 engine unpacked, database built from main, new full build).

## What the later commits touched

- **B5: touched, so rechecked.** `eval/src/gates/harmRegister.ts`, `eval/src/gauntlet.ts`, the new `eval/src/harmRegisterRun.ts`, `eval/test/harm-register.test.ts`, the page snapshot and `gauntlet.yml` changed. `checkReleaseDatabase.mjs` and `mint-artifact.yml` did not.
- **B7: the note was not touched.** `docs/governance/` and `AMENDMENT-B.md` have no change since round 1, so the word-for-word comparison of round 1 stands. `sign.html` changed elsewhere; the pointer to the exception is still at line 177 and shows on the page. The note's statement that the decisions are recorded in full still holds: the 15:07 answer is in the new approved file's `approvals` and in `docs/rulings/`.

## B5 on the real path

I fetched the sources, built the database and ran the mint's own check, `eval/scripts/checkReleaseDatabase.mjs`, on copies. For each damaged copy the descriptor was rewritten to match, so the refusal comes from the gate and not from the hash.

| Database | Result |
|---|---|
| undamaged | accepted |
| theme removed from one chosen passage | refused, G13 |
| one similar word altered on a follower | refused, G13 |
| one search removed from its page | refused, G13 |
| two characters added to the text of Psalms 34:18 | refused, G13: 54 entries, names the verse (new since round 1) |
| page snapshot deleted | refused, G13 |
| old descriptor | refused, hash |

A change to a maintainer passage's internal approval note was accepted. That is right: the engine prints that field only for Torrey passages, so no result changed.

## Figures

- 97 pages, 502 searches, 152 negatives: counted in the register, and G13 reports the same.
- Page table with its indexes: 1,044,480 bytes (753,664 + 122,880 + 163,840 + 4,096), 4,096 under the limit.
- My build from freshly fetched sources has the builder's SHA-256, a5b25245..., 168.91 MiB.
- Suites: engine 199; artifact-client 10; conformance kit 9; pipeline 557 passed and 4 skipped (the builder reports 561 passed; my clone held no fetched sources when the suite ran, which I take to be the reason but did not check); eval 957 passed, 1 failed (known); workbench 823 passed, 1 skipped; sweep 169. `npm run typecheck` exit 0.
- Plain gauntlet: REJECT for G2 and G8 only. `plan-lints --base origin/main`: pass.
- `/sign` on port 8812: merge base 86c59fd, third case for both files, 0 of 25 orderings changed, no page errors. Nothing was previewed or written.

## Final challenge

What would make B8 fail for Jesse? A step that stops them, or a false statement they sign on. I found neither. The nearest is C9: a digest in a cited file that differs from the page. The step itself tells them to compare page and command, and those agree.

## Not checked, and open release checks

- Relied on from round 1: the smoke test of step 7 with local copies, the deadline arithmetic, the Vitest timeout option.
- Cannot run yet: the signatures, the checks that wait for them, the mint, the descriptor pull request, the draft's own bytes, the tag.
- I did not judge the scripture on `crisis-d`; that belongs to the reviewers of B0.

## Scores

| Item | Plan | Intent | Correctness | Security | Evidence | System strength |
|---|---|---|---|---|---|---|
| B5 | 10 | 10 | 10 | 10 | 10 | 10 |
| B7 | 10 | 10 | 10 | n/a | 10 | 10 |
| B8 | 9 | 9 | 9 | 10 | 9 | 10 |
