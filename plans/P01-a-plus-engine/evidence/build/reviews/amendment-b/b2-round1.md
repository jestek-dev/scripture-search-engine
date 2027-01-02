# B2 critic, round 1 (commit b8e1d55, base origin/main 86c59fd)

## 1. Verdict: NOT PASS (0 blockers, 2 majors, 3 minors)

The new comparisons work and are tested. Two real holes remain against `main`:
- The theme check has nothing to compare on any real page.
- The approved file that carries the whole stay table is itself held by nothing.

## 2. "Done when" and "Critic focus"

I ran every proof myself.

| Line | Result | Proof |
|---|---|---|
| B2.1 `stay` equals the newest approved table; adding one to `crisis-a` with a `changes` line fails; the eight pages pass | Met | Real data: the `crisis-a` addition is RED; removing, rewording, dropping or adding a stay on `crisis-w-divorced`, `crisis-i1` and `crisis-w-hopeless` is RED each time. The unedited tree, with its eight stay pages, passes. See B2-C2 for the file behind it. |
| B2.1 `oppositeWords` compared | Met | Change or drop on `crisis-w-hopeless`: RED |
| B2.1 follower `themeRange` (B4.4) | Met | Change or drop on `crisis-w-addiction`: RED |
| B2.2 deleting `crisis-c2` from all three files fails against `main`; every owned search is held | Met | RED, "claimed by 0 records". One search dropped: RED. Two records on one page: RED. 77 of 97 records claim a page (the plan said 76, before B0's new page). |
| B2.3 a chosen passage's theme and same-subject mark, "where it holds them"; a test drops one | Met to the letter only | The test passes on an invented approved file. No real approved file holds a theme (B2-C1). |
| B2.4 hashed read | Not mine | Belongs to the final sweep. Its sentence about a test: B2-C3. |
| Critic focus: every audited mutation of an approved page's passages, followers, word lists, `stay`, themes or membership is red against `main`; the rest is named in point 4 | **NOT MET** | Themes stay green and point 4 does not name them (B2-C1). |

B2-D1 is confirmed. `eval/test/plan-lints.test.ts` does not exist at 86c59fd, so the diff you named shows only additions. I used `git diff 573c456 b8e1d55` instead. The one changed assertion is `expect(second({})).toBe('')` to `expect(second({}, undefined, true)).toBe('')`. The expected value is the same, and the later assertions are untouched.

## 3. Defects

### B2-C1, major. Plan adherence / correctness. The theme check compares nothing on real data, so Google's finding 11.1 still escapes
- **Evidence, cause:** `plan-lints.mjs`, `checkRecord`: `if (!isRecord(chosen)) continue;`. In the six approved page files all 1,100 chosen passages are plain strings; none is `{range, theme}`. The check never runs on a real page. Themes come from `docs/rulings/crisis-page-declarations.yaml` (`themeOf` in `import-crisis-pages.mjs`), which the lint does not read.
- **Evidence, against origin/main, each GREEN with exit 0:**
  - drop one theme from `crisis-a` in the answers and the record (Google's exact mutation);
  - drop every chosen-passage theme on every approved page, with the record lines;
  - rename a `crisis-a` theme to `grief-and-loss` in both files.
- **Also GREEN with the finished branch as base:** the first and third. The next release's lint does not catch it by this route either; only a committed snapshot difference would.
- **Through the importer:** I deleted the `themes:` line of page J3 in the declarations and ran the importer. The lint is GREEN against both bases and `import --check` says "up to date".
- **What does catch part of it:** `fixed-page-scripts.test.ts` runs `import --check`, so a hand edit that skips the declarations should fail there. G13's snapshot should fail until it is regenerated. I ran neither for this case.
- **Consequence:** a result on a crisis page can lose its stated reason, or name a wrong theme, with the lint green. Explanations are part of the contract (CLAUDE.md, non-negotiable 5). HANDOFF lists the check as built and does not say it has no real data to act on.
- **To close:** put the chosen-passage themes in a frozen approved file (for example a `themes: [{page, range, theme}]` table, read as `stay` is), compare both ways, and test the three mutations on the repository's real files. Or have the plan's owner add themes to point 4's list; that changes an approved plan, so it is not the builder's to do alone.

### B2-C2, major. System strength / evidence. The newest approved file, source of the whole stay table and 28 pages, is held by nothing on this release
- **Evidence, cause:** approved files are absent from `main`, so the lint cannot see them change. The repository's answer is the hash pins in `plan-lints.test.ts`, "the approved files" ("Until they are on main the lint has nothing to compare them with, so their bytes are pinned here"). Six files are pinned. `crisis-pages-2026-12-31-after-audits.json` is not.
- **Evidence, run:** in that file I removed the last passage of page A and added a stay row for A (Matthew 27:5), then ran the importer. Lint against origin/main: pass. `plan-lints.test.ts` and `fixed-page-scripts.test.ts`: 111 passed. Control: one added newline in the pinned `...29b-second-set.json` fails its pin test.
- **Consequence:** Google's finding 5 returns one file further back. A guard can be lifted from a crisis page, or a passage removed, in the "approved" file. A removed passage would still need the snapshot regenerated; an added stay changes no row. Point 4 does not name this limit. With the finished branch as base it is RED ("frozen input changed"), so the hole closes after the merge.
- **To close:** pin its sha256 (14ef2f21...4fa44), and add a test that every file in `ontology/aliases/approved/` has a pin, so the next one cannot be missed.

### B2-C3, minor. Evidence. The test named in point 4 is not there
- **Evidence:** B2.4 says "a test here shows it for the condition of `crisis-h` and a bar of `treating-an-enemy`, with a base that holds the register". Neither id appears in any `eval/test/*.ts`. The seeded test "fails on every guarded change" covers the rule in general.
- **Behaviour is right:** with b8e1d55 as base both removals are RED; against origin/main both are GREEN, as point 4 states.
- **Consequence:** the plan cites a proof that does not exist.
- **To close:** add the two cases on the real register, or point to the general test in the log.

### B2-C4, minor. Correctness. The stay check switches itself off when no table is readable
- **Evidence:** `if (approved.stay !== null)`, and the table is read only `if (Array.isArray(parsed.stay))`. With the newest file's `stay` renamed, or made an object, and a stay added to `crisis-a`: GREEN against origin/main in both cases.
- **Consequence:** a malformed table reads as "no rule". It is reachable only through B2-C2's hole today, hence minor.
- **To close:** fail when `stay` is present and not a list, and when an approved page has stay lines but no approved file has a table.

### B2-C5, minor. Maintainability. The route for an honest change is not in the README
- **Evidence:** `ontology/aliases/README.md` lists what the lint compares (forms, synonyms, followers, left off). It never mentions `stay`. The rule that the newest table replaces the earlier one whole is only in the header of `import-crisis-pages.mjs`.
- **Consequence:** someone who adds a file with a short stay table drops every other page's lines and sees up to eight pages red with no guidance.
- **To close:** two sentences in the README.

## 4. Final challenge
B2-C1. The plan's own test for this item is that the audits' theme mutation turns the lint red, and it does not.

## 5. The attacks you asked for (against origin/main unless said)

| Attack | Lint |
|---|---|
| Remove, reword or drop a stay; add one the table lacks | RED |
| Change or drop an opposite word; change or drop a themeRange | RED |
| Chosen theme changed in the answers only | RED |
| Chosen theme changed in answers and record | **GREEN** (C1) |
| Delete an approved page's record; delete the page from all three files; drop one search | RED |
| Two records claim one page | RED |
| Delete the newest approved file, or `guard-families.json` | RED (174 and 49 failures) |
| Newest approved file not JSON; `answers.yaml` missing | RED |
| Edit the newest approved file and carry it through | **GREEN** (C2) |
| New approved file supersedes `crisis-c2` with two passages, carried through | GREEN, by design: it is the documented way to change a page. RED with b8e1d55 as base until a `changes` line. |
| The same, register not moved; or superseded with no searches and the page deleted | RED |
| Remove a family bar | RED |
| Remove an own bar of `treating-an-enemy`; the condition of `crisis-h`; the negatives of `crisis-c` | GREEN, named in point 4. RED with b8e1d55 as base. |
| Superseded older file only: whitespace | RED (other pages' hashes) |
| Superseded older file only: superseded page J1 edited, hashes updated | GREEN in the lint. That file is pinned by the test, and the page is not shown. |

**Base commit reading:** safe, by reading the code. The register, frozen files and snapshot of the base come from `git show <commit>:<path>`, never the working tree. An unresolvable base throws, and an unparseable base register ends in exit 1.

**Honest change:** possible. A new approved file that names the page it supersedes passes.

## 6. Commands and output
All in /tmp/crit-b2 at b8e1d55.
- `npm ci`; `npm ci --prefix curation --ignore-scripts`; `npm run build:engine`: completed.
- `npx vitest run test/plan-lints.test.ts` (in eval): 80 passed.
- `npm run typecheck`: no errors in the output I read (its last lines).
- `node .github/scripts/plan-lints.mjs --base origin/main`: "compared with 86c59fd...: pass", exit 0.
- A mutation script outside the repository (/tmp/critb2h/m.mjs) edited the files, ran the lint and restored them. Its control, the files only rewritten, passes against both bases.
- New checks switched off one at a time, then the test file run: stay, opposite words, themeRange, owned searches, passage theme: 1 test fails each. Page claim: 7 fail. So every new check has a test that would notice its loss.
- My first set of runs with b8e1d55 as base overlapped another run in the same worktree. I threw those results away and ran a subset again on a clean tree; only the clean results are reported.

**Not run:** the full suites, the gauntlet and G13, a database build, GitHub Actions. What I say of G13 and the snapshot comes from the code and HANDOFF. No RELEASE proof in B2.

## 7. Suggestions (not blocking)
- Compare a chosen passage's `warrant.maintainer` with the page it claims. A false date and page on `crisis-a` is green in the lint.
- The lint prints the wording of a crisis search in its failure messages, and so in public CI logs. A page id and key number would do.

## 8. Scores
Plan adherence 7. Intent fidelity 10. Correctness and no regression 7. Security n/a. Evidence 7. System strength 7.
