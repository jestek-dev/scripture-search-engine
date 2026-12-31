# B2 critic, round 2 (commit 6c83e93, base 86c59fd; round 1 was b8e1d55)

## 1. Verdict: PASS (0 blockers, 0 majors, 3 new minors)

Both round 1 majors are closed on the repository's real files, against `main` and against the finished branch. The four-search data change moves nothing it should not.

## 2. Round 1 findings

| ID | Status | What I ran |
|---|---|---|
| B2-C1 major | **Fixed** (a gap at the edge: B2-C6, B2-C7) | Theme dropped, and theme renamed, on `crisis-a` in answers and record: RED against both bases. The J3 theme removed from the declarations, then the importer run: RED, though `import --check` is clean. Declarations deleted or broken, or the reading record deleted: RED. The repository test that drops every theme passes; with the comparison switched off 2 tests fail, with the digest check off 3 fail. |
| B2-C2 major | **Fixed** | All eight approved files are pinned, and a test compares the folder with the list. |
| B2-C3 minor | **Fixed** | Both cases stand in "the lint on the repository's own files", and pass. |
| B2-C4 minor | **Fixed** | Newest table made an object: RED. Each new branch switched off: 1 test fails. |
| B2-C5 minor | **Fixed** | The README bullets match what the lint does. |

B2-D3 is confirmed fixed: `npm run typecheck` exit 0, no TypeScript error. B2-D2 is acceptable: setup only.

## 3. "Done when" and "Critic focus"

| Line | Result | Proof |
|---|---|---|
| B2.1 stay, opposite words (and themeRange) | Met | RED on real data against both bases: stay removed, stay added with a `changes` line, opposite words dropped, themeRange dropped |
| B2.2 every standing page claimed once, with its searches | Met | `crisis-c2` deleted: RED. One of the four new searches dropped from page D: RED. D's record pointed back at the superseded approval: RED |
| B2.3 theme and same-subject mark | Met | Themes as above. No approved page states a same-subject mark; adding one is B2-C6 |
| B2.4 hashed read | Not mine | Final sweep. Its named test now exists |
| Critic focus | Met | The audits' mutations of passages, followers, word lists, stay, themes and membership are red. I re-ran those the fixes touch and rely on round 1 for passages, word lists and leftOff, whose code is unchanged |

## 4. New findings

### B2-C6, minor. Correctness. A same-subject mark or a false approval can still be put on an approved passage
- **Evidence:** the new comparison in `.github/scripts/plan-lints.mjs` (`checkRecord`, "The theme a chosen passage names") reads only `written.theme`. On a `crisis-a` passage with no theme I set `sameSubject: true` with an anchor warrant naming `grief-and-loss`, and added the record line: lint GREEN against both bases. A false `warrant.maintainer` date and page is GREEN too. This was my round 1 suggestion; with the first case it is now one defect.
- **Consequence:** the code comment and README say "both ways" and that an added theme is refused. By this route a result could be credited to a theme nobody declared. A hand edit still fails `import --check`, which the eval suite runs, hence minor. I did not build a database from this edit.
- **To close:** for a page whose approved file gives plain passages, require `sameSubject` to be absent and `warrant` to equal `{maintainer: {approved, page}}` of the page claimed.

### B2-C7, minor. Evidence. The reading record is not tied to the reading it names
- **Evidence:** I removed J3's theme from the declarations, ran the importer, and put the new sha256 in `crisis-page-declarations.reading.json`, leaving `review` at the old reading. Lint GREEN against both bases, `import --check` clean. `review: "docs"`, a folder, is accepted too (`existsSync` in `lintRepository`).
- **Consequence:** someone who renews the digest and forgets the reading gets green, and the record then says a reader read bytes that reader never saw. The change is visible in the pull request, and the page snapshot should also differ (not run), hence minor.
- **To close:** require the review to be a file whose text contains that sha256. `declarations-round4.md` already does.

### B2-C8, minor. Correctness. The four-search freeze accepts a little more than its note says
- **Evidence:** `fourSearchesSet` in `eval/scripts/freeze-crisis-pages.mjs`, called directly. Accepted: a third page (J7) with its title and condition rewritten; every stay reason rewritten; `cameOff` missing or a number. The written note always says "One title and one stay reason are corrected".
- **Consequence:** none for the file taken in. The source bytes are pinned in `SETS`, and I compared the result myself. The function's promise is wider than its check.
- **To close:** require the page ids to be exactly D and A-take-my-life, and at most one reworded reason.

## 5. The data change

**What moved,** from my own comparison of the new approved file with the pages it replaces:
- Page D: searches 20 to 24, `joined`, `condition`, `supersedes`. Passages, order and families unchanged.
- A-take-my-life: title and `supersedes` only.
- Stay table: 18 lines, the same lines; one reason reworded (`W-being-hurt`, 1 Peter 2:18-25), and the new wording is the more accurate one.
- Four searches only, matching the quoted answer "Only four now, no limit change". I cannot see the card itself.

**What the freeze refuses:** a passage reordered, a new themes field, `notInFirstThree` or `statesJudgment` on a page, a case variant of one of the four, a fifth search on another page, a stay line with its row removed. A top-level `families` list is dropped, not written. Its own tests cover the rest.

**Scripture.** The nine passages of page D answer someone in danger with God's care and with refuge. None speaks for or against divorce. This is plainly better than the submission passages that stood first before.

**R4-1 is still open and is rightly to be told to Jesse.** The condition on page D says "gives no verdict on leaving or staying", while Proverbs 27:12 on that page says to take refuge from danger. I agree that the verse stays and the note is what is wrong. The wrong note is in the approved file and in `docs/rulings/harm-register.yaml`, which people read before signing, so say so there or in the closing report. No searcher sees it.

**B0-D1: accepted.** `git diff b8b6b4a HEAD` on the lint test changes the file named as newest, the helper that edits each table, and one new pin, and adds two setup assertions. No expected value changed or was loosened.

## 6. Final challenge
None that meets major. The strongest is B2-C7: the digest proves which bytes are meant, not that the named reading covers them.

## 7. Commands and output
In my own clone, /tmp/crit-b2r2, at 6c83e93, with `origin/main` set to 86c59fd.
- `npm ci`, the curation install, `npm run build:engine`, `npm run typecheck`: exit 0 for the type check.
- `plan-lints.mjs --base origin/main`: pass. `import-crisis-pages.mjs --check`: up to date.
- `plan-lints.test.ts` and `fixed-page-scripts.test.ts`: 133 passed. `harm-register.test.ts` and `whole-search-pages.test.ts`: 83 passed.
- `freeze-crisis-pages.mjs --source-ref 81a071a --check`: all eight approved files verified.
- `npm run gauntlet` (fixture build): REJECT on G2 and G8 only, as you said. G3 warns with the 15 pending. G13 passes: 97 entries, 502 searches, 152 negatives.
- 19 mutations of the real files, each against 86c59fd and against 6c83e93, one at a time; the control passes both.
- 18 variants given to `fourSearchesSet`. Four lint checks switched off in turn; tests fail each time.

**Not run:** the whole suites, a full database build (so not the table size), GitHub Actions. No RELEASE proof in B2.

## 8. Suggestions
- The lint still prints the wording of crisis searches in its failure messages, and so in CI logs. I do not hold it as a defect: the same wording is in the repository's files.

## 9. Scores
Plan adherence 10. Intent fidelity 10. Correctness and no regression 9. Security n/a. Evidence 9. System strength 10.
