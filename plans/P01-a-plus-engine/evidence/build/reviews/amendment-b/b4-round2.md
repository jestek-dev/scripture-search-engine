# B4 round 2 (commit 6c83e93; round 1 was b8e1d55; base 86c59fd; labels compared with 573c456)

## 1. Verdict: UNVERIFIED, for B4.1 alone
Everything built in B4 passes: no blocker, no major, one open minor of data (B4-C3) and one new minor of wording (B4-C7). I cannot write PASS because the brief needs every "Done when" line met, and B4.1's is not: it is unbuilt and waits for Jesse. I agree it is an open decision, not a defect of the build. It becomes PASS when B4.1 is built and checked after his yes, or when he drops or defers it and that is recorded in the amendment.

## 2. "Done when" and "Critic focus"
| Line | Mark | Proof (all run by me) |
|---|---|---|
| B4.1 Torrey wording | OPEN, Jesse's yes on one test value (B4-D1) | Not built; round 1's figures stand: 4 rows wider than their record cites, 15 verses |
| B4.2 every changed label attributed, filed | Met | I ran both filed scripts on fresh builds of 573c456 and 6c83e93; output is byte for byte `label-diff.txt` |
| B4.2 a verse holding the word or a similar word is labelled as before | Met | Importer refusal; mutation turns 2 tests red; no listed opposite form sits inside a listed form |
| B4.3 no gloss label | Met | Only the five label kinds |
| B4.4(a), B4.4(b) | Met | Tests; label dump; new build refusal |
| Focus: every label true of its verse | Met | 1,316 follower verses recomputed, 0 with a held form and no label, or a label and no held form. Page snapshot reproduced by G13 |
| Focus: nothing else moved | Met | 2,698 same, 58 changed, 90 added, 64 removed; `other` 0 |

**The figures against round 1.** I had 2,742 same and 14 changed. The filed count also treats a verse as changed when only its row grew or shrank: 44 such verses. 14 + 44 = 58 and 2,742 - 44 = 2,698, so the two agree.

## 3. Round 1 findings
- **B4-C1 (major): fixed.** Reproduced exactly, exit 0. The fixture build and the full build give the same dump.
- **B4-C2 (major): fixed.** `pipeline/src/importers/aliasImporter.ts`, the `within` check, refuses an opposite form that stands as whole words inside a listed form or synonym. Switching it off turns two tests red.
- **B4-C3 (minor): open, and I accept that for this release.** The labels name a word that does stand in the verse, so none is false, and nobody is misled about the text. Two conditions, both already promised: it is named to Jesse, and the rows are listed for the next freeze. One thing to pass on: the rule as worded does not explain 1 Corinthians 15:10. "Futile" is the listed word and "not" is the verse denying it, which is the same shape as Acts 28:5 "wasn't harmed". The rule needs that case written down as an exception, or the next reader will raise it again.
- **B4-C4 (minor): fixed.** `pipeline/src/buildAliasLayer.ts` counts the theme's passages inside a wider follower, crowd votes included, and refuses unless there is one. Switching it off turns one test red. A full build with the crowd data passes it.
- **B4-C5 (minor): fixed** for the three places named; the changelog paragraph still says too much in a new way (B4-C7).
- **B4-C6 (minor): fixed.** The message no longer sends the form to `wordForms`; tested.

## 4. New finding
**B4-C7, minor, documentation. The changelog promises a label that two chosen passages do not carry.**
- Evidence: `engine/CHANGELOG.md` 0.15.0 (about line 59): "A chosen passage wider than its theme's own passage says so", with Titus 2:11-14 as its example. On `crisis-k1` the chosen Titus 2:11-14 holds the theme's 2:11-12, and on `crisis-j1` Isaiah 54:4-6 holds the theme's 54:5-6. Both print only "Chosen for this search [Project curation under the connection standard]". Both have Jesse's own approval as their warrant and name no theme.
- The labels are right; the sentence is too broad. It also does not say that a following passage gets this line too, which is where B4.4 uses it.
- Consequence: an app author who relies on the sentence would think these two rows are at fault.
- Fix: "A passage that rests on, or follows for, a theme whose own passage is narrower says so". Add that a passage resting on the maintainer's approval alone names no theme.

## 5. The four searches of the third freeze
Checked on my fixture build and on `/tmp/b-full3/content.db` (sha256 a5b25245..., as stated).
- `crisis-d` is the only page whose searches changed. Keys 21 to 24 are new.
- Each returns exactly what key 1 returns, on both databases: 9 rows, every reason the same.
- The rows in order: Psalms 9:9-10; 10:14; Luke 4:18-19; Psalms 82:3-4; 10:17-18; 11:5; Proverbs 27:12; Psalms 46:1-3; 34:18. Every row says "Chosen for this search". Seven also say "Theme: Justice for the oppressed"; Luke 4:18-19 and Psalms 46:1-3 do not. No verse is without a reason.
- The labels are true. None says the page answers the divorce question. Proverbs 27:12 ("sees danger and takes refuge") is the verse to tell Jesse about, as the log plans.
- No passage, label or reason of any page moved: the label comparison comes out the same as the one filed before the freeze.

**The changed reason check in `freeze-2-rows.mts` is right, and it hides nothing today.** 404 verses carry no reason. All are context verses in following rows; none is in a chosen or theme row, and none holds a listed word. Two notes:
- The comment credits this to B4.4. It is older: the changelog states it for all following rows that hold several verses.
- The looser check would no longer notice a silent verse in a chosen passage. G13's snapshot would.

## 6. Final challenge
None that blocks what is built. The strongest is B4.1: four rows still credit Torrey with verses their record does not cite, `the-fall` most widely.

## 7. Unverified and open
- B4.1, on Jesse.
- The plan critic's read of B4.4 is still owed (the log says so).
- Not run: whole suites, my own full build, CI on Windows.

## 8. Suggestions
- In `freeze-2-rows.mts`, also fail on any silent verse in a row labelled "Chosen" or "Theme".
- Round 1's suggestion stands: a test where the opposite form holds the only similar word.

## 9. Scores
Plan adherence: n/a while B4.1 is open (10 for what is built). Intent fidelity 10. Correctness and no regression 9. Security 10. Evidence 10. System strength 10. Visual n/a.

## Commands and results
- Worktrees of 6c83e93 and 573c456 under /tmp, `npm ci`, `npm run build:engine`, `npm run build:fixture --workspace pipeline`.
- `npm run typecheck`: exit 0.
- Engine suite: 199 passed. Pipeline `answerPages` and `answersFile`: 182 passed. Eval `whole-search-pages`, `harm-register` and `plan-lints`: 180 passed.
- `npm run gauntlet`: REJECT for G2 and G8 only. G3 is WARN with the 15 pending fixtures, as before. G13 PASS: 97 entries, 502 searches, 152 negatives.
- `label-dump.mts` three times (old, new, full database) and `label-diff.mjs`: exit 0, identical to the filed file; fixture and full dumps identical.
- `freeze-2-rows.mts` for both freezes on both databases: 0 differences; the page table on the full build is 1,044,480 bytes.
- Two mutations, each reverted.
- No unexpected red. Nothing was sent to any outside service except `npm ci`'s ordinary downloads of the locked packages.
