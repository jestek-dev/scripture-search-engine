# Item 2 (schema 10: page rows): critic's review, rounds 1 and 2

Crisis searches are named by page id only.

## Round 1 (commit d1e66cc): NOT PASS

No blockers, two majors, two minors. No route found for a passage to rest on a crowd-vote anchor, a later anchor, a one-verse overlap or an approval not shown.

| ID | Severity | Defect |
|---|---|---|
| E1 | major | The importer refused every key with a digit, not every key the parser reads as a reference. One search of P02's page L1 was refused. |
| E2 | major | Seven admission guards could be weakened, and four shape or register checks removed, with the page tests still green. |
| E3 | minor | `ontology/README.md` promised a build check for removed anchors that did not exist. |
| E4 | minor | The handoff log did not list refusals the plan does not name. |

Lines 2.1, 2.2, 2.4, 2.5, 2.6 and 2.8 met by the critic's own runs. 2.3 was not fully met. 2.9 was a trial only.
The text of DOCTRINAL-BASIS 6.2c, 6.3 and 6.4 matched the plan word for word.

## Round 2 (commit ac20f05): NOT PASS

No blockers, five majors, three minors.

### Earlier defects

| ID | Status | Check |
|---|---|---|
| E1 | fixed | `readsAsReference` agrees with the engine's own reference step in both directions. P02's L1 case no longer meets a digit rule. One untested branch: E11. |
| E2 | fixed | All seven weakenings re-applied: each now fails a test. Every refusal in `compileAnswerPages` and `parseAnswersFile`, disabled one at a time, now fails a test. |
| E3 | fixed, with a new gap | The build stops when the anchor is gone, unless a crowd-vote copy of it remains: E8. |
| E4 | fixed | Logged in the handoff. |

### New defects

**E5, major, correctness.** `wordForms` is never compared with the key (`aliasImporter.ts`, the "A word's page" block).
A page keyed `worthless` with the one form `worthles` (misspelt) or `potsherd` is accepted, and none of the 16 verses that hold the word is mentioned. Adding `potsherd` as an extra form lets Job 2:8 and Psalm 22:15 follow, labelled as holding the word.

**E6, major, intent.** A sentence can be given followers.
A made-up sentence key on a `lead` entry is accepted, and so is one entry holding both the word and the sentence. Nothing in the importer, table or build ties `lead` to a word. The lint catches it only for searches with an approved page.

**E7, major, correctness.** One wide range can swallow the word's verses.
`leftOff: {"1 Samuel 1:1-31:13": "one reason"}` is accepted and drops four verses under one reason. The same range is accepted as one follower. Followers and `leftOff` have no length limit.

**E8, major, correctness.** The new anchor check accepts a crowd-vote anchor.
`assertCoherentPages` does not look at the source. 27 base anchors have a crowd-vote copy of the same theme and range. With the editorial anchor of `faith-and-works` at James 2:14-26 deleted, the build passed and the row still said `editorial`.

**E9, major, intent.** The amendment leaves out things Jesse must see. See the list in the hand-back.

**E10, minor.** "The maintainer sees each one" is not enforced: the lint passes a word's page with no approval and an unseen `leftOff`, and never compares the reasons.

**E11, minor.** The near-miss branch of `readsAsReference` and the empty-form check can be removed with every test green.

**E12, minor.** PLAN.md does not point to the amendment, and the two proposed sentences disagree about verses left off.

### Runs

Type check clean. Pipeline 444 passed, 4 skipped. Engine 199. plan-lints, doctrinal-guardrail and hymn-aliases tests 97. Lint passes. A fresh source build keeps layer `25f8ce45…`. The gauntlet output equals round 1's apart from latency.

## Round 3 (commit 6c68307, Item 2 parts of 0f4b469): NOT PASS

No blockers, one major, three minors. None affects P02's nine drafts or the approved pages.

### Earlier defects

| ID | Status | Check |
|---|---|---|
| E5 | fixed for the attacks raised; a gap remains (E13) | Misspelt, unrelated-only and unrelated-extra forms are all refused. |
| E6 | fixed | A sentence key, alone or beside its word, is refused. It can pass only with `asWord`, a reason, a reader and an approved page. |
| E7 | fixed | The 1 Samuel range is refused in `leftOff` and as a follower. |
| E8 | fixed | The warrant's own source must still hold the passage. The theme half works but is untested (E15). |
| E9 | fixed | All five points are in the amendment. The three questions are open with Jesse. |
| E10 | fixed | A word's page must claim an approval, and reasons are compared. |
| E11 | fixed | Both weakenings now fail a test. |
| E12 | fixed | PLAN.md points to the amendment and the two sentences agree. |

### New defects

**E13, major, correctness.** The check for unlisted forms misses regular inflections in silence (`wordFamily`, `aliasImporter.ts`).
A page listing only the key is not told about: sinned (120 verses), sinning (6), cried (155), cries (16), died (213), dying (15), married (40), stopped (43), robbed (14), begged (46), lying (67), bodies (58), babies (9), pitied (6). The guide says a plain form is refused, and names only `grief` and `grieve` as beyond it.

**E14, minor, correctness.** The same check joins unrelated words, with no way to say so: mad/made, fire/firs, war/wares, wine/win, rage/rags, scared/scar, rob/robe. A page for `mad` is refused over `made`, which stands in 1,266 verses.

**E15, minor, evidence.** Weakenings that leave every page test green: either half of `wordFamily` removed; the crowd-vote exclusion for a named theme removed; `own.every` to `own.some`; `own.length > 0` dropped; `asSentence` judged by the exact spelling only.

**E16, minor, correctness.** A form that is only a part of a phrase needs no reason. On `not good enough`, the form `enough` is accepted as "plainly the key's own word" and 51 verses follow. P02 told Jesse such verses do not follow.

### Runs

Type check clean. Pipeline 468 passed, 4 skipped. Eval 807 passed and the standing failure. Engine 199. Lint passes. A fresh source build keeps layer `25f8ce45…`. All nine drafts compile. The 19 approved pages compile, with `asSentence` asked for on page DS only.
