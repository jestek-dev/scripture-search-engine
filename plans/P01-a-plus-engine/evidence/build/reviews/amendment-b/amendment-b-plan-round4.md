# Amendment B, plan review round 4: what changed from 3d38fd7 to 6c83e93

## 1. Verdict: NOT PASS for the changed parts. No blocker, one major (A30), five minors.

The major is about approval, not code. Closing it needs one line from Jesse and one edit to the
amendment. Nothing has to be rebuilt. I ran no tests this round; I read the text, the git history
and the code diffs. I did not judge individual verses (B0 belongs to P02 and its critic).

**Correction to the task message.** It says he approved the text "as it stood after c539c8d".
The amendment's Status line and HANDOFF (12:25 entry) both say he approved the text **at ccac920**,
asked at 12:00 Eastern. c539c8d was committed at 12:21:36, about 90 seconds before his yes.
ccac920's amendment is byte for byte the 3d38fd7 text. So all three changes came after the text he
approved. I judge on that basis. The amendment is right; do not repeat the message's version to him.

### The answers asked for

1. **c539c8d, answer 7 on `giving up` only: sound.** The question, its note and "the page" are all
   about `giving up`, and his 2026-12-29 words cover the single-word pages. It keeps more of what he
   asked to keep. I had asked for "every word page" in A19; that was my error, and P02's objection
   is right. He still has to be told it departs from the text he approved (A31).
   **B4.1 waiting for his yes: right.** The approved text promised that no existing expected value
   changes. That promise was false and my rounds 1 to 3 missed it. Not building it is correct.
2. **9174783, status line: accurate** on dates, commit, early commits and later changes. One
   conflict with an unchanged section (A32).
3. **B4.4: taken as written, it is a change that needs a revision and his approval.** Its parts differ:
   - **(a) opposite form holding a similar word: a clarification inside what he approved.** Approved
     B4.2 already says opposites are never labelled `Similar`. No new yes is needed.
   - **(b) follower wider than its theme's passage: not a clarification.** It adds a data form and
     relaxes a rule the build enforced. It needs his yes. A short one will do: see A30.
4. **Third freeze: no new revision and no further approval needed.** His card answer is itself the
   approval, it is data under B0, and it moved no limit, gate or rule. The amendment should carry
   one dated line for it, because several of its statements are now out of date (A33).

## 2. "Done when" lines that changed

| Line | Result |
|---|---|
| B0, answer 7 on `giving up`; single-word pages unchanged | covered |
| B4.1 Torrey, waits for his yes | not covered: not built, and no path if he says no (A34) |
| B4.2 every changed label attributed | covered: `evidence/build/amendment-b/label-diff.txt`, "other 0"; its list of allowed causes omits point 4 (A35) |
| B4.3 no gloss label; `Shared word` is true of the verse | covered |
| B4.4(a) tests | covered by reading: `eval/test/whole-search-pages.test.ts`, the Psalms 118:22 case |
| B4.4(b) tests | covered by reading: the Romans 12:17-21 case, and accept and refuse cases in `pipeline/test/answerPages.test.ts`; approval missing (A30) |

## 3. Findings

**A30. Major. Intent fidelity; consistency. B4.4(b) was added to an approved item without his approval.**
- Evidence that it is beyond the approval:
  - The project's own log says so. HANDOFF.md:565: "What the freeze asks of the engine, **beyond
    the amendment as approved** (B4.4, small)". The amendment's Status says "B4.4 is new".
  - It relaxes an existing refusal. Before f1c5682 the importer refused a follower whose theme
    "holds no base anchor equal to it" (`aliasImporter.ts:873` at f1c5682^), and refused one with
    neither the word nor a theme (`:874`). Titus 2:11-14 could not enter by either route.
    `buildAliasLayer.ts` was relaxed the same way, from an equal passage to one inside.
  - The approved Must line says every check "is added to what exists; none replaces or loosens an
    existing check". B4.4(b) makes that sentence untrue. The new form has its own strict checks,
    but the old rule no longer holds for every follower.
  - It changes what a searcher reads. On `crisis-w-addiction` and `crisis-w-alcoholism`, Titus
    2:11-12 went from `Theme: Freedom from bondage` to `Chosen for this search ... includes Titus
    2:11-12 from the theme` (label-diff.txt, cause "theme-follower", 4 labels).
  - The process rule: critic-loop-plan `SKILL.md:77`, changing an approved plan's items makes a new
    revision that he approves; critic-loop-implementation `SKILL.md:66` says the same mid-build.
- The other side, weighed: it serves widened data his approved B0 brings in, the wording already
  existed for chosen passages, it changes no existing expectation, order, schema or version, and
  the label is true. That is why this is major and not a blocker, and why the code can stay.
  His standing approval covers connections, not a build rule. "Named to him in the closing report"
  is notice, not approval.
- Consequence: he signs a release holding a rule change he was told of only afterwards, while a
  smaller matter (one test value in B4.1) was rightly held for his yes.
- Fix: ask him now, with the B4.1 question. For example: "On the addiction and alcoholism pages,
  Titus 2:11-12 now reads on to verse 14, so that Christ giving himself is included. Our topic list
  holds only 11-12. The label says so. This needed one build rule relaxed. Keep it?" On yes, record
  his words and the time, mark the amendment as a revision, change "named to him in the closing
  report" to the approval, and qualify the Must line. On no, both pages go back to 2:11-12 with the
  theme label, and (b) comes out.

**A31. Minor. Intent fidelity. The reversal on answer 7 is described too softly.** The approved text
said "on every word page" and promised him the list "page by page". The Status line says "this is
what he was told", which is true of the 12:00 question but not of the file he approved. The effect
is that verses stay on single-word pages that the approved file would have taken off.
Fix: say that plainly in the closing report, in one sentence.

**A32. Minor. Consistency. B7 has two rules.** Status: the governance note "stays a draft until he
approves its wording". "What needs Jesse" (lines 349-350): his approval "covers the COPY DRAFT in B7
unless he says otherwise". He approved the second text. The stricter reading is the safe one, and
HANDOFF follows it. Fix: rewrite "What needs Jesse" to what is open now: B4.1, B4.4(b), B7's
wording, the outside reread, and his release steps.

**A33. Minor. Consistency and handoff. The amendment does not record the third freeze or its limit.**
Evidence: B0 describes one new freeze; Keep and Order (lines 46-47, 55) say the baselines are
regenerated "once", but 6560e20 and 08de1b3 both regenerated them; B0's proof says "all 96 pages"
where there are 97; "Not done here" omits the other 108 searches and the fact that no further
search fits (4,096 bytes free). The rulings record and HANDOFF hold all of this, so nothing is lost.
Fix: one dated line in B0 citing the "twelfth answer" in `docs/rulings/jesse-answers-2026-12-31.md`,
one bullet in "Not done here", and "regenerated after each freeze, signed once".

**A34. Minor. Executability. B4.1 has no path for "no" or for silence.** Without it the label still
credits Torrey with verses he does not cite, on the four pages an audit named, and the item cannot
meet its Done-when. Fix: state that on "no" the wording stays, the finding is listed as a known
limit in the release notes, and B4 closes without point 1. The question must be answered before
the snapshot is final, since a yes changes labels in it.

**A35. Minor. Consistency. B4.2 was not reconciled with B4.4.** B4.2 still says a verse holding "a
similar word is labelled as today", which (a) qualifies, and its Done-when allows only B0's data,
`oppositeWords` or point 1 as causes. Fix: add "except where the similar word stands only inside an
opposite form", and add point 4 to the causes.

### Earlier findings
A1 to A28 stay closed, except that A19's remedy is withdrawn as stated above. A29 is closed:
"Not done here" now says the file lists every search whose first 25 results changed, with the first
three before and after, which matches `eval/scripts/changed-results.mjs`.

## 4. Final challenge
The strongest case against A30 is that (b) is supporting work for data he approved. It fails
because the approved text promised that no existing check would be loosened, and one was.

## 5. Unverified
No test, build or CI run was repeated. That Titus 2:11-14 is in P02's ruling was not checked: commit
8e79f1f is not in this clone. Whether he has since been told of B4.4 in chat is not visible to me;
the repository records no such answer. Round 2 of the B4 build critic was not on file at 6c83e93.

## 6. Suggestions (not defects)
Put B4.1, B4.4(b) and B7's wording to him in one message with three separate yes or no lines.

## 7. Scores, changed parts only
Intent fidelity 7 (A30). Code truth 10. No regression 10. Security and safeguards 10.
Executability and handoff 9 (A33, A34). System strength 10. Consistency and order 7 (A30; also
A32, A33, A35). Visual n/a.
