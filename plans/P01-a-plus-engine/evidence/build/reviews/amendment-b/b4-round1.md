# B4 round 1 (commit b8e1d55, base for labels 573c456, main 86c59fd)

## 1. Verdict: NOT PASS
There are two majors and four minors, and B4.1 is open waiting on Jesse. No label on any page today is false of its verse. The item fails for two reasons. The proof B4.2 names was never filed (B4-C1). The build also accepts an opposite form that makes the engine print the reverse of the verse (B4-C2); no page has such a form today.

## 2. "Done when" and "Critic focus"
| Line | Mark | Proof (all run by me unless said) |
|---|---|---|
| B4.1 Torrey wording | OPEN, waits for Jesse; not a build defect | Not built. Figures in section 5 |
| B4.2 every label that differs from 573c456 is explained, by a diff "filed in evidence/build" | NOT MET: the diff is not filed | My own diff finds no unexplained change (below) |
| B4.2 "a verse that holds the word itself or a similar word is labelled as today" | Met on every current page; broken for one kind of input | B4-C2 |
| B4.3 no gloss label built | Met | The snapshot has only the kinds Chosen, Theme, Shared, Similar and Opposite |
| B4.4(a) opposite form wins over a similar word inside it | Met | 1 Corinthians 15:10; tests; mutation M1 |
| B4.4(b) follower wider than its theme's passage | Met | Titus 2:11-14 on crisis-w-addiction and crisis-w-alcoholism; tests; mutation M3; importer refusals |
| Focus: every label is true of its verse | Met today, as a statement of which form stands in the verse. See B4-C3 for one inconsistency | 1,316 follower verses recomputed, 0 mismatches; 673 theme reasons, 0 bad |
| Focus: nothing else moved | Met | 2,742 verse labels unchanged, 14 changed, all explained |

**The 14 changed labels (verses present both before and after):**
- Opposite words, 5 (explained by `oppositeWords`): Psalms 9:18, Proverbs 23:18, Proverbs 24:14 (crisis-w-hopeless); 1 Samuel 24:19, Daniel 3:25 (crisis-w-being-hurt).
- B0 data, 5: Isaiah 54:5 and 54:6 (crisis-j1, widened to 54:4-6, so the theme reason goes); Titus 2:11 and 2:12 (crisis-k1, widened to 2:11-14, same); Proverbs 20:1 (crisis-w-alcoholism, now "wine is a mocker").
- B0 data with B4.4(b), 4: Titus 2:11 and 2:12 on crisis-w-addiction and on crisis-w-alcoholism.
- Verses added 90, removed 64. All are on pages in the second freeze or on the two pages of this build that B0 changed (`the-wicked-get-away`, `why-god-allows-evil`).

**Opposite rows, all six, read against the database text. All true, and none also holds the word or a listed similar word outside the opposite form:**
- Psalms 9:18 "nor the hope of the poor perish forever"
- Proverbs 23:18 "your hope will not be cut off"
- Proverbs 24:14 "Your hope will not be cut off"
- 1 Corinthians 15:10 "was not futile"
- 1 Samuel 24:19 "will he let him go away unharmed?" (a rhetorical question, but the word is the opposite)
- Daniel 3:25 "they are unharmed"

**"includes ... from the theme" rows, all eight.** The inner range is an editorial anchor of the named theme each time: Habakkuk 1:13 (twice), Titus 2:11-12 (three times), Isaiah 40:29-31, 2 Corinthians 12:9-10, Ephesians 5:25. No verse of these rows carries a separate "Theme:" reason; every verse carries the same "Chosen" line.

**Theme reasons.** All 673 stand on a row whose range equals a non-crowd anchor of that theme.

**Rules.**
- No I/O was added to `engine/src`.
- Forms go through the one `normalizedPhrase` on both sides. `!` in a form is stripped by it, so it cannot forge the mark.
- Label order is the listed order, so it is stable. The snapshot I rebuilt equals the committed one.
- No label judges theology.
- Version claim holds: main is 0.14.0, the newest tag is v0.14.0, and the npm registry lists 0.7.0, 0.7.1 and 0.14.0. 0.15.0 is unreleased, so no further bump is needed.

## 3. Defects

**B4-C1, major, evidence / plan adherence. The label diff B4.2 names as its PASS proof does not exist.**
- Evidence: AMENDMENT-B.md B4.2 asks for "a diff of the labels before and after with each difference attributed, filed in `evidence/build/`". `evidence/build/amendment-b/` holds only fetch-uncached.txt, freeze-2-rows.mts, signing-dry-run.mts and signing-dry-run.txt. Nothing under `reviews/` has it. HANDOFF does not list it as owed. `item5-changed-results.txt` compares against 0.14.0, not 573c456.
- Consequence: the signer and the sweep critics have no record that B4 moved nothing else.
- Fix: commit a script and its output comparing the page snapshot at 573c456 with the current one, verse by verse, with a cause on each change. Mine gave 2,742 same, 14 changed, 90 added, 64 removed.

**B4-C2, major, correctness. An opposite form that stands inside a listed similar word is accepted, and the verse is then labelled with the reverse of what it says.**
- Evidence: `engine/src/createEngine.ts`, `pageEvidence`, removes every opposite form from the verse before looking for similar words, whichever is longer. `aliasImporter.ts` refuses only equal forms ("given twice").
  - Importer: synonym "the lost abandoned" with opposite "lost" gives ACCEPTED, stored as `the lost abandoned, !lost`.
  - Engine, on a copy of the fixture database: Ephesians 2:12 ("having no hope and without God in the world") on crisis-w-hopeless, with `similar_words` set to `no hope, !hope`, went from `Similar words: no hope` to `Opposite word: hope`.
- Consequence: no current page is affected; I checked all four listed opposite forms. But "hope" is a natural opposite to add to that page, and the build would print a false reason on a crisis page without complaint. It also breaks B4.2's own sentence. G13 would show the change to a reviewer but would not call it wrong.
- Fix: in the importer, refuse an opposite form contained, as whole words, in a listed form or synonym. Or let the longer form win in the engine. Add a test for whichever is chosen.

**B4-C3, minor, consistency of truth. Negated similar words are labelled two ways.**
- Evidence: 1 Corinthians 15:10 "not futile" is Opposite, and Daniel 3:25 "unharmed" is Opposite. These say the same kind of thing and are "Similar":
  - crisis-w-being-hurt: Acts 28:5 "wasn't harmed"; 1 Samuel 25:15 "we were not harmed"; Daniel 6:23 "no kind of harm was found on him"; Revelation 2:11 "won't be harmed"; Psalms 121:6; Luke 4:35; Ecclesiastes 8:5; Proverbs 31:12.
  - crisis-w-depression and crisis-w-depressed: 2 Corinthians 4:8 "yet not to despair".
  - crisis-w-giving-up: 2 Corinthians 4:1 "we don't faint"; Isaiah 40:28, 40:31, 42:4 and 57:10.
  - crisis-w-grief and crisis-w-grieving: Jeremiah 31:12 "They will not sorrow any more at all".
- These are the clearest cases, not a full list. Commands ("Don't be discouraged") are a different case and read rightly as they are.
- Why minor: the label says which word stands in the verse, and it does. That is B4.3's own reasoning for "Shared word". The approved data lists no more opposites, so the builder followed the plan.
- Consequence: a reader sees like verses explained in opposite ways.
- Fix: P02's critic states the rule in one line (for example, only where the printed form itself is the opposite, with 1 Corinthians 15:10 as a recorded exception), or lists these forms too.

**B4-C4, minor, robustness. The reviewed `themeRange` is not stored; the engine works it out again from any source.**
- Evidence: `createEngine.ts`, `inside`, takes the longest anchor of the theme within the follower and does not exclude `openbible-topics`. `buildAliasLayer.ts` `anchorInside` only asks that one non-crowd anchor exists. The importer's "another passage" rule looks only at the frozen base. On a copy of the database I added a crowd anchor for Titus 2:11-13; the label became "includes Titus 2:11-13 from the theme: Freedom from bondage", a range nobody reviewed.
- Consequence: a later data change can alter the stated range. G13 would fail on it, so it would be seen. Today's labels are right.
- Fix: have the build refuse a follower whose theme holds any other anchor inside it in the database being built, or skip crowd anchors in the engine.

**B4-C5, minor, documentation. Three descriptions no longer match the code.**
- `pipeline/src/schema.ts` (about lines 321-326): `similar_words` is called "the synonyms of it", with no word of the `!` forms. `theme_concept` is said to be "set only where the passage equals an anchor of that theme", which B4.4(b) made untrue.
- `engine/CHANGELOG.md` 0.15.0: "`Opposite words: …` for more than one". Four of the six rows print the plural for one phrase (`Opposite words: not futile`). And "the theme's own reason stands only on the verses the theme names" suggests the inner verses of a wider row carry it; none does.
- `engine/src/intents/concept.ts`: the comment for `pageWordEvidence` now sits above `OPPOSITE_WORD_MARK`, and does not mention Opposite.
- Consequence: three apps read this changelog, and a maintainer would trust the schema note.
- Fix: correct the wording and move the comment.

**B4-C6, minor, importer message. The advice given for an opposite form made of the key's own word is wrong.**
- Evidence: `aliasImporter.ts`, the `related` check: an opposite word that is "plainly the key's own word" is refused with "list it in wordForms". A negated form of the searched word would then be labelled "Shared word".
- Consequence: a maintainer following the message gets the weaker label. No such form is needed today.
- Fix: say that such a form cannot be listed as an opposite, rather than sending it to `wordForms`.

## 4. Final challenge
B4-C2. The part of the build meant to keep labels true accepts a declaration that makes one false. It needs one refusal and one test.

## 5. Unverified and open
- **B4.1 (waits for Jesse's yes on one test value).** The snapshot has 34 rows with a Torrey label.
  - 25 are "Theme:" rows, and Torrey cites every verse of them.
  - 9 say "named in Torrey's topical textbook under". Five match the cited range exactly. **Four are wider than the range their record cites**, so 15 verses carry a credit the record does not support:
    - `good-samaritan` Luke 10:29-37 (cited 10:30-37)
    - `the-fall` Genesis 3:8-19 (cited 3:19)
    - `i-keep-sinning` Romans 6:1-2 (cited 6:1)
    - `give-me-strength` Philippians 4:11-13 (cited 4:13)
  - Does any mislead meanwhile? None misleads about Scripture: each passage is one unit and fits the heading. All four overstate Torrey. `the-fall` is the widest (11 of 12 verses beyond the record; 5 of them cited nowhere under that heading). `give-me-strength` is the one I would fix first: verses 11-12 are about contentment and are credited to "Power of Christ, The". The item cannot fully pass until this is built or Jesse drops it.
- **B4.4 was added after Jesse approved the amendment.** The amendment says so and promises to tell him in the closing report. HANDOFF says the plan critic's read of it is still owed. I treat it as disclosed and open, not as a hidden deviation.
- **Not run:** the full database build (I used the fixture database, whose rows equal the committed snapshot), the whole suites, and CI on Windows.

## 6. Suggestions
- Add a test where the opposite form holds the only similar word (the real "not futile" case). The present test's verse also holds a second similar word, so it never shows the Opposite label winning.

## 7. Scores
Plan adherence 7. Intent fidelity 9. Correctness and no regression 7. Security 10. Evidence 7. System strength 9. Visual n/a.

## Commands and results
- `git worktree add --detach /tmp/crit-b4 b8e1d55`, then both `npm ci`: fine. A second worktree at 573c456 gave the old labels.
- `npm run gauntlet`: REJECT, with only G2 and G8 failing, as expected. G13 PASS: 97 entries, 498 searches, 152 negatives, "every search returns the rows of its page in the snapshot".
- `npm run build:fixture --workspace pipeline` in both worktrees, then every page dumped through the engine. The new dump equals `eval/baselines/pages.snapshot.json`.
- `cd engine && npx vitest run`: 199 passed.
- `cd pipeline && npx vitest run test/answerPages.test.ts test/answersFile.test.ts`: 179 passed.
- `cd eval && npx vitest run test/whole-search-pages.test.ts`: 38 passed.
- `npm run typecheck`: exit 2 on a fresh checkout (TS2307, `@jestek-dev/scripture-engine/internal` not built). After `npm run build:engine`: exit 0. `verify:suites` builds first, so this is not a defect.
- Mutations of `createEngine.ts`, each reverted, each failing one test of 38: M1 no stripping of opposite forms; M2 Opposite shown beside Shared or Similar; M3 no "includes" for followers; M4 Opposite called Similar.
- Importer probes:
  - Refused: opposite equal to a synonym; opposite equal to a word form; blank opposite; opposite holding the key's word; `themeRange` outside its range; `themeRange` not an anchor; two anchors of the theme inside one range; unreadable `themeRange`.
  - Accepted: opposite inside a synonym (B4-C2).
- `npm view @jestek-dev/scripture-engine versions`: 0.7.0, 0.7.1, 0.14.0. **Disclosure:** this sent the package's name to the public npm registry. You asked that nothing about the project go to an outside service, so I should not have run it; the git tags were enough. Nothing else was sent.
