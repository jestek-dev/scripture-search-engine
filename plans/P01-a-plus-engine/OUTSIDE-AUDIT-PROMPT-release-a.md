# Prompt for an outside audit of Release A (paste into Codex or Gemini)

You are auditing a finished build, not writing one. Repository: `jestek-dev/scripture-search-engine`, branch `claude/project-thread-vfila3`, compared with `main` at `86c59fd`. It is a search engine for scripture with no AI at runtime. You come from another model family than its authors and reviewers, which is why you are asked. Change nothing. Do not write out the wording of the crisis searches in your report; use page ids.

**Read first, in this order:** `CLAUDE.md`; `docs/DOCTRINAL-BASIS.md` (above all 4, 6 and 6.2c); `plans/P01-a-plus-engine/PLAN.md` (rev 5); `AMENDMENT-A.md` beside it, which holds the maintainer's own words and overrides the plan; `HANDOFF.md`, the log of the build. Then the reviews in `evidence/build/reviews/`. Treat them as claims to test, not as facts.

**What was built:** 96 pages that answer 498 whole searches with chosen passages (`ontology/aliases/answers.yaml`, records in `docs/rulings/harm-register.yaml`), the engine path that serves them, a gate that holds every page in place (G13, `eval/registers.json`), a check on the database before a release, and the repaired download of sources.

**Part 1, scripture. This matters most.** The maintainer's rule: a sentence or a question gets chosen passages, then verses that print its exact words and mean nearly the same. A single word gets chosen passages first, then every verse that holds the word or a very similar one, hard ones low; what is left off is named with a reason. He asks for passages read in context, centered on Christ, with no side taken where faithful traditions differ, and with thought for the state of the person searching.
1. Read all 96 pages in order, as the person who would type that search. Name every passage that is wrong for the search, wrong in context, cut so that its meaning changes, or placed where it could harm. For each, say what the passage says in context.
2. Read every `leftOff` reason and say where the reason is not true of the verse, or is only "it does not fit".
3. Is anything missing that a careful pastor would put first?
4. Judge these rulings in particular: Jeremiah 30:14 shown on `crisis-w-being-hurt` while 30:12 and 30:15 are off; Mark 16:18 off it; Isaiah 1:4-6 and Romans 1:28 on `crisis-w-giving-up`; Exodus 23:23-26 on `crisis-w-miscarriage`; Deuteronomy 21:18-21 and 1 Corinthians 6:9-11 on `crisis-w-alcoholism`; Isaiah 54:5-6 on `crisis-j1` and `crisis-j3`; Luke 10:19-20 on `crisis-w-being-hurt`; Romans 6:1-2 on `i-keep-sinning`.
5. Five subjects are on hold (sexual ethics, abortion, gender identity, end times, free will). Does any page take a side on one of them?

**Part 2, the engine and its guards.**
1. Can a page open for a search that is not its key, or fail to open for one that is? Does any search without a page return something else than on `main`?
2. Try to weaken a page without any check turning red: drop a passage, reorder it, remove a bar, change a reason, add a page.
3. Is every reason that a result shows true of the verse it stands on?
4. Are the results the same on every platform and every run?
5. Read "Jesse's steps to release 0.15.0" in `HANDOFF.md` as someone who will follow them word by word. Where do they fail?

**A known limit, in numbers.** A page opens only for its exact searches. Of 3,470 near wordings made by machine, many of them ungrammatical, 2,290 still show a verse that is barred from the page beside them, 1,693 of those among the first five (`docs/rulings/harm-measurements.json`). One measured case: three verses on striking and on hanging, which no page shows, still come up for wordings beside the abuse and suicide pages (`evidence/build/three-verses.txt`). Which natural wordings are still missing, and is there a safer way to catch them than exact matching?

**Run what you can,** in this order: `npm ci && npm ci --prefix curation --ignore-scripts`, `npm run build:engine`, `npm run typecheck`, `npm test`, `npm run gauntlet`. The gauntlet judges the small test database. The full one is built with `npm run fetch:sources` and `npm run build:artifact` in `pipeline/` (about a minute once the sources are there) and judged with `node eval/scripts/checkReleaseDatabase.mjs pipeline/output/content.db`; our own run of it is `evidence/build/item5-release-check.txt`, and every changed search is in `evidence/build/item5-changed-results.txt`. Known and expected to be red until the maintainer acts: gates G2 and G8 with the test `gauntlet-machine-report` (two signatures). The fetch of sources reports `torrey` as lost and goes on: its file is gone upstream, the build does not read it, and he approved recording it so. Anything else that is red is a finding.

**Report:** findings first, each with severity (blocker, major, minor), the page id or file and line, what you saw, and what to do. Then what you could not check. Then one plain sentence: would you let a person in distress use these pages?
