# Item 2, recheck at 625d648. Verdict: NOT PASS

One major (a missing test), three minors. No verse is lost and no reason is false in the 96 pages as built. Which verses are chosen was not judged.

## The two questions

**Can a verse that prints a listed form be lost silently?** No. I recomputed it with my own reading of the text, not the build's: every verse printing a word form, a synonym or an exact search of two or more words is shown or named in `leftOff`, on all 96 pages. Each page's rows in the database match the file. All 4,362 rows come back from the engine, in order. Two escapes in the code can still leave verses out under one unprinted reason (E22); no page uses either to hide a verse today.

**Can a result carry a false reason?** Not in the built data. I ran every search on the 96 pages: 4,362 results, each with a reason.
- "Shared word" (254 results) and "Similar word" (581): every word named is printed in the passage and stands in the right list. No result says "Similar" where the passage prints the word itself.
- "Theme" (1,871): each theme holds exactly that passage in the base list.
- "Chosen for this search" (3,561): on chosen passages only.

Whether a synonym really is one is a reader's judgment. The code accepts any word given with a reason, and the lint then requires the approved page to list it.

## Defects

**E20, major, evidence. The rule that a synonym's other plain forms must be listed has no test** (`pipeline/src/importers/aliasImporter.ts`, the form scan `for (const form of printed)`).
The rule works: with `wound` and `wounds` listed, the build refuses over `wounded` and `wounding`. But with the scan cut back to the word's own forms, all 166 page tests stay green, and so do the page tests in eval and the schema-10 candidate test. Without the rule such verses vanish unnamed, which is what the maintainer objected to. Line 2.3 asks for a test that fails without each refusal. Fix: one test with a synonym whose other form a verse prints, expecting "that synonyms do not list".

**E21, minor, correctness. The build says verses hold a word they do not print** (`pipeline/src/loadAnswerPages.ts`, the "word page" line).
The count includes synonyms and the line names only the word's forms: "crisis-w-suicide: 9 verses hold the word (suicide)", where no verse prints it. The same is true of suicidal, depression, depressed, alcoholism and hopeless: each is given as the only form, and no verse prints it. The refusal "holds the word, but is neither shown nor in leftOff" has the same fault. The printed `notForms` counts (the fix for E17) can also be removed with every test green. Fix: print the synonyms apart, and test the line.

**E22, minor, correctness. Two escapes leave verses out without naming or counting them** (`aliasImporter.ts`, `asSentence` and `notAQuotation`).
A trial `only` page for `hurt` with the reason "No verse prints the word" is accepted, though verses print it. A trial page for a search that 27 verses print is accepted on one `notAQuotation` reason. Today all five `asSentence` words are printed by no verse, and every verse under a `notAQuotation` is also shown or in `leftOff`. Fix: print the number of verses each one covers.

**E23, minor, evidence. Reading `similar_words` back is untested** (`pipeline/src/buildAliasLayer.ts`, `similar_words AS similarWords`).
Replacing the column with NULL leaves the page tests, the candidate test and the eval page tests green. The fingerprint would then stop covering synonyms. It covers them now: I changed one value among the real rows and the fingerprint changed. Fix: give one row of `PAGE_ROWS` a `similarWords` value.

## Runs

Page tests 166 passed. Lint, script and whole-search tests 134 passed. Pipeline type check clean. `plan-lints` against 86c59fd passes. The frozen files match commit 63dafd2 and the three written files are up to date. `rows.db` has the stated sha256. Every refusal in the page compiler and the file reader was switched off one at a time and a test failed each time; 29 further weakenings of the changed lines were tried.

## Scores

Plan 7 (line 2.3), intent 10, correctness 9, security 10, evidence 7, strength 9.
