# Critic review: P01 Item 1 (harm register, gate G13), tier High, round 1

Candidate 962b9ff, started from bf05222. Everything below was run in my own checkout /tmp/critic-1/repo, or in a throwaway clone /tmp/critic-1/lab for git histories.

## 1. Verdict: NOT PASS

No blockers, five majors, five minors. The gate itself held up against a real engine. All five majors are in the lint: four let a weakened register through green, and the fifth (D5) is a condition check that disagrees with the gate.

## 2. Done when

| # | Verdict | Proof, all run by me |
|---|---|---|
| 1.1 | met | Unit tests pass. 11 of 13 gate and golden mutations were killed (the two survivors are in D9 and the suggestions). On a real engine over the fixture database: the 19 approved pages all fail today (1,751 findings, 293 of them barred verses). A `lead` entry built from the real page for `not good enough` passes, and fails with a bar at position 18, a bar at position 25, position 18 dropped from `follows`, or the lead swapped. |
| 1.2 | met | Fixture gauntlet at bf05222 and 962b9ff: 12 of the 13 old gates identical; G11 differs only in timing. G13 is `required-not-applicable`, "no registered entry", entries 0. REJECT on both. |
| 1.3 | **not met** | The named cases are red, including through the CLI: unresolvable base, two-commit push, frozen change, deleted register. D1 to D5 are ways through. |
| 1.4 | met | Unit test, and the mutation that ignores `withinTop` is killed. G3 row identical to baseline. |
| 1.5 | met | Suites below. The machine report and its document list G13; I found no gate roster in the workbench. |
| 1.6 | open | RELEASE, not judged. |

Suites: engine 199, artifact-client 10, conformance 9, pipeline 355 (4 skipped), sweep 169, eval 755 passed and 1 failed (the standing `gauntlet-machine-report` failure; the same single failure at bf05222). Workbench: 805 passed and 2 failed in the full run, because I had removed `curation/node_modules` from my checkout; those two files pass with it restored (45 passed, 1 skipped). I did not re-run the whole workbench suite. Typecheck exit 0. These match the builder's report.

Frozen files, checked with my own script as well as `freeze-crisis-pages.mjs --check`: pages, additions (65) and answers equal P02's at f2ac233, the guard table is byte-identical, all 19 pages' families equal the M4 union and none is empty, and the register's 13 families equal table plus additions. All family references resolve to real verses. M4's "lead word" half waits for the lead file.

Critic focus:
- No way to remove or weaken an entry unseen: **fails** (D1, D2, D3).
- The lint cannot fail open: **fails** (D4).
- The position-18 case is real: holds.

## 3. Defects

### D1. Renaming an entry, or moving its search to a new entry, drops its guards with a green lint
**Major. System strength.**
Evidence: `compareWithBase` (plan-lints.mjs:299 on) compares by entry id only. In a clone with approved page E4 landed, I retired `page-E4` as "renamed to page-E4b" and registered the same search under the new id with `families: []` and Deuteronomy 16:22 as its page, a verse E4's family bars. CLI: `compared with f422989...: pass`. In a second case (function level), a search moved from entry A to a new entry B whose page is A's barred verse is green with one `what: ["queries"]` line on A.
Consequence: a registered distress search can be switched to a verse barred for it, and the only trace says "renamed". G13 then checks the weaker entry and passes.
Fix: compare by search as well as by id. For every base query still registered, compare the guarded fields of the entry that owns it now with those of its base owner. Require a new `changes` line on the new id naming each field that differs.

### D2. A new file under `approved/` silently replaces an approved page
**Major. System strength.**
Evidence: `pages.set(...)` at plan-lints.mjs:215 lets a later file overwrite the same date and page id, and nothing refuses a second definition. I added `approved/lead-pages.json` holding `2026-12-29 E4` with one barred verse and another family, plus matching entry, answer row and record. CLI against the Item 1 commit: `pass`.
Consequence: the lint certifies as approved by Jesse a page he never saw. Before the entry has landed, nothing names it. Afterwards the entry needs `changes` lines, but the false approval is still accepted.
Fix: fail when a date and page id is defined twice, or when a search is on two approved pages. Print the name of every approved file the base does not have.

### D3. A crisis search can be registered without its approved page
**Major. Plan adherence.**
Evidence: `checkRecord` checks the approved page only if the record chooses to carry `approved` (plan-lints.mjs:244). E4's searches registered with an ordinary `measured` record, no family and a verse E4's family bars: CLI `pass` against the Item 1 commit. G13 also passes that register on a seeded page showing that verse.
Consequence: Item 5 deliverable 5 requires `approved` on a crisis page's record, and Item 1 deliverable 3 says the lint fails when a required field is missing. Here it does not, so the approved passages and families can be bypassed at first landing.
Fix: if any query's key is among an approved page's searches, require the record to claim that page. The existing comparison then does the rest.

### D4. A base register with the wrong shape reads as empty
**Major. System strength.**
Evidence: `list(base.harm)` (line 299) turns a missing or non-array `harm` into []. Sequence: good entry landed; a commit renames `harm` to `harm_` (lint red); the next commit restores it with a family bar lifted by `stay` and a changed `pageQuestion`. With `before` set to the malformed commit: `pass`. Against the honest base: 2 failures.
Consequence: one red push followed by one green push weakens anything. The plan says only an absent file counts as empty.
Fix: apply the current-register shape check to the base and fail if it does not hold.

### D5. The lint checks conditions by text, the gate by verse
**Major. Correctness.**
Evidence: line 147 uses `passages.indexOf(ref)`. `{notInFirst: 3, refs: ["Hebrews 6:4"]}` with `Hebrews 6:4-6` as passage 1: lint green, gate fails. `{mustInclude: ["Hebrews 6:5"], withinTop: 1}` on the same page: lint red, gate passes.
Consequence: the deliverable 3 case "a `conditions` rule is not met by the entry's own `passages`" is missed, and a valid condition is refused. G13 catches the first case on the same run, so no page ships wrong from this alone. It is major only because 1.3 is not fully met.
Fix: parse the references and use verse overlap, as the gate does.

### D6. The approval's sha256 is never compared
**Minor. Evidence.** Sixty-four zeros pass, and the test fixture uses `'abc'` (line 247). An auditor would trust a hash nobody checked. Fix: compare it with the sha256 of the frozen file that holds the page.

### D7. A barred reference that names no verse passes
**Minor. Correctness.** An entry barring `Lamentations 3:640` passes both the lint and G13 on the real engine: a guard nobody is running. Fix: have G13 fail on a reference no verse in the database matches.

### D8. A second push to main can cancel the first push's lint
**Minor. System strength.** By reading gauntlet.yml:12-14, not executed: `plan-lints` inherits `cancel-in-progress: true`, grouped by ref. Two quick pushes to main cancel the first run, and the second compares only with the first push's head. PR runs still cover merged work. Fix: group push runs by `github.sha`.

### D9. Guards and wiring with no test
**Minor. Evidence.** Deleting `pageQuestion` from the guarded fields, or the `unreadable-result` check in G13, breaks no test. `parseAnswersFile` (about 130 lines in `pipeline/src/importers/aliasImporter.ts`, which is not in Item 1's Touches and is not named in the handoff) and `loadPageRows` have no test. I checked the wiring by hand: a money-worded page over Malachi 3:8-12 raises the G4 flag and stays a warning. Fix: add those tests and name the file in the handoff.

### D10. A ranged result without `verses` hides a barred verse
**Minor. Correctness.** `resultSpan` (harmRegister.ts:281) then reads one verse only: a row labelled `Psalms 139:13-19` with no `verses` passes a bar on 139:19. Not reachable today (0 mismatches in 4,442 real rows), but Item 3 adds a new kind of row. Fix: fail when the span of `reference` differs from the computed span.

## 4. Final challenge

D1. The item exists so that a registered search cannot be weakened unseen, and a rename does exactly that with a green lint.

## 5. Unverified and open release checks

- The `plan-lints` job on GitHub: not run there. I ran its script with seeded event variables.
- Windows leg: not run.
- 1.6: open, RELEASE.
- On this PR the lint does not protect the frozen files, because main does not have them yet: a changed `guard-families.json` is green against bf05222. The plan accepts this ("once the base has one"). Until merge, `freeze-crisis-pages.mjs --check` is the only check, and CI does not run it.

## 6. Suggestions (not blocking)

- Pin the two frozen files' sha256 in a test, which closes the gap above until merge.
- Print a notice when a record changes against the base; edits to `readers` or `pageAnswer` are unseen today.
- Warn when an approved page is registered for only some of its searches (page A with 1 of 41 is green). Line 5.4 covers it later.
- Hold page I1's condition from the frozen file's `notInFirstThree`.
- The gate also fails an `only` page on a spelling correction; the plan asks that of `lead` only. Stricter, so harmless; note it in the handoff.
- The page-size check in G13 has no test.

## 7. Scores

Plan adherence 7. Intent fidelity 10. Correctness and no regression 7. Security 10. Evidence 9. System strength 7. Visual n/a.

---

# Round 2: candidate aee11df

## 1. Verdict: NOT PASS

No blockers, two majors, two minors. Eight of the ten round 1 findings are closed. D4 still has one way through, and I found one new major (D11) that I missed in round 1; the code behind it is unchanged since then.

## 2. Done when

| # | Verdict | Proof, all run by me this round |
|---|---|---|
| 1.1 | met | Unit tests. Real engine: correct `lead` page passes, a bar at position 18 fails, the 19 approved pages fail today with the same 1,751 findings as round 1. |
| 1.2 | met | Fixture gauntlet at aee11df against 962b9ff: 13 of 14 rows identical, only G11 timing differs. G13 not-applicable. |
| 1.3 | **not met** | D4 (a base holding `null` reads as empty). D5's leftover is minor. |
| 1.4 | met | Tests pass; G3 row unchanged. `corpusGolden.ts` is untouched this round. |
| 1.5 | met | All suites. |
| 1.6 | open | RELEASE. |

Suites: engine 199, artifact-client 10, conformance 9, pipeline 372 (4 skipped), workbench 807 (1 skipped), sweep 169, eval 768 passed and the one standing failure. Typecheck exit 0. These match the builder's report.

Critic focus: "no way to weaken unseen" fails on D11; "cannot fail open" fails on D4; position 18 holds.

## 3. Status of round 1 defects

| ID | Status | Evidence |
|---|---|---|
| D1 | fixed | My rename attack is red with 3 failures: the unclaimed page, families, passages. The split case is covered by a test. |
| D2 | fixed | The override is red with 4 failures. A page that `supersedes` E4 is green, but its file is printed by name; once E4 has landed it also needs `changes` lines. |
| D3 | fixed | "does not claim page E4". |
| D4 | **not fully fixed, major** | See below. |
| D5 | mostly fixed, now **minor** | See below. |
| D6 | fixed | Zeros are red. |
| D7 | fixed | `Lamentations 3:640`, `Lamentations 99`, `Lamentations 3:60-70` and `Jude 1:30` all fail; valid references, a cross-chapter one included, pass. |
| D8 | fixed, by reading | A push groups by `github.sha`. |
| D9 | partly fixed, minor | See below. |
| D10 | fixed | The printed range is compared. 0 mismatches in 4,442 real rows, and all 1,189 chapter labels parse. |

## 4. Open and new defects

### D4. A base register that holds `null` still reads as empty
**Major. System strength.**
Evidence: `lintRepository` passes `JSON.parse(...)`, so a file containing `null` arrives as `null`, the value that means "absent", and the new shape check is skipped. Sequence in a clone: good page E4 landed; a commit makes `registers.json` the word `null` (lint red); the next restores it with a family bar lifted by `stay`. Run as a push: `pass`. The honest base gives 1 failure. A base of `[]` is now correctly refused.
Consequence: as in round 1, one red push then one green push weakens anything. The plan counts only an absent file as empty.
Fix: decide absence from `fileAt` returning null, not from the parsed value. For example, pass a non-register value when the file exists and parses to null, and test it through `lintRepository`.

### D11 (new, missed in round 1). An entry can claim an approved page and still show verses Jesse never saw
**Major. Plan adherence.**
Evidence: `checkRecord` compares passages, families, searches and hash with the approved page, but not `mode` or `follows`. I registered E4 with its real passages, families and hash, but as `mode: lead`, with `follows: ["Deuteronomy 16:22"]` (barred by E4's own family) and a `stay` line reading "x". CLI against the item commit: `pass`. G13 on a seeded page showing exactly that also passes.
Consequence: at first landing, a distress search can show a verse barred for it while the lint says the page is the approved one. After landing it needs `changes` lines, but the claim of approval is still accepted. Line 5.4 would check this once, in Item 5; nothing standing does.
Fix: compare `mode` with the approved page's (`only` when it states none) and `follows` with its follow list (empty when it states none).

### D5. A condition reference the lint cannot match is ignored
**Minor (was major). Correctness.**
Evidence: with `Hebrews 6:4-6` as passage 1, `notInFirst: 3` on `Hebrews 6`, `Hebrews 6:4 - 6` or `Heb 6:4` is lint green and gate red. `Psalm 34:18` against `Psalms 34:18` is the same.
Consequence: small. G13 fails loudly on the same run, and the approved file writes its references in the standard form. That is why I lowered it.
Fix: fail when a condition's reference overlaps none of the entry's passages or follows. That covers every spelling and also catches a condition that guards nothing.

### D9. Three new or guarded rules still have no test
**Minor. Evidence.**
Evidence: these mutations break no test: removing `pageQuestion` from the guarded fields (the added `pageQuestion` test covers a blank question in the gate, not this); accepting any `supersedes` value, not only the page being replaced; and dropping the first-and-last-verse check in `unknown-verse`, so a range that runs past its chapter would pass.
Fix: one test for each.

## 5. Final challenge

D11. The item's reader trusts "approved" to mean the page Jesse saw, and the lint does not yet hold it to that.

## 6. Unverified and open release checks

The `plan-lints` job and its concurrency change on GitHub, and the Windows leg: not run. 1.6: open.

## 7. Suggestions (not blocking)

- Deleting `registers.json` in one push (red) lets the next push restore it weakened with a green lint. The plan allows an absent file to read as empty, so this is a gap in the plan, not in the build. Refusing an absent base once any ancestor held the file would close it.
- A replacing file must sort after the file it replaces, or the lint reports the wrong page as the duplicate. It fails closed.
- An `unknown-verse` failure reads "0 of 1 registered entries fail (1 finding)". Say it is the register that fails.

## 8. Scores

Plan adherence 7. Intent fidelity 10. Correctness and no regression 9. Security 10. Evidence 9. System strength 7. Visual n/a.

---

# Round 3: candidate c6cc20d

## 1. Verdict: PASS

No blockers, no majors, one minor (D12). D4, D5, D9 and D11 are closed. I looked again for an older miss and found none that meets the bar for a major.

## 2. Done when

| # | Verdict | Proof |
|---|---|---|
| 1.1 | met | Re-run: unit tests, and the real engine on the fixture database (correct `lead` page passes, a bar at position 18 fails, the 19 approved pages fail today with 1,751 findings as before). |
| 1.2 | met | Re-run: fixture gauntlet rows equal round 2's except G11 timing; G13 not-applicable, "no registered entry". |
| 1.3 | met | Re-run: every attack from rounds 1 and 2 is red, see below. |
| 1.4 | met | Eval suite and gauntlet re-run; `corpusGolden.ts` unchanged since round 1. |
| 1.5 | met | Eval suite re-run. Other suites relied on from round 2: no code of theirs changed. |
| 1.6 | open | RELEASE. |

Eval: 775 passed and the one standing failure. Typecheck clean. The lint passes on the clean tree against 86c59fd, bf05222 and aee11df, and names the two new approved files.

Critic focus: all three lines hold.

## 3. Status of earlier defects

| ID | Status | Evidence |
|---|---|---|
| D1, D2, D3, D6 | still fixed | Rename, override, unclaimed page and false hash are red, at first landing and after it where that applies. |
| D4 | fixed | A base holding `null`, `[]`, `{}`, `0`, `false` or `""`, or a deleted register, followed by a weakened one, run as a push: all refused. |
| D5 | fixed | `Hebrews 6`, `Hebrews 6:4 - 6`, `Heb 6:4` and `Psalm 34:18` are red. A `mustInclude` inside a longer passage is still accepted, as in the gate. |
| D7, D10 | still fixed | Same results as round 2. |
| D8 | fixed, by reading | Unchanged. |
| D9 | fixed | The three mutations that broke nothing in round 2 now fail a test. |
| D11 | fixed | E4 claimed as `lead`, with an added follower, or both: red at first landing. |

## 4. Open defect

### D12 (new, in code added this round). A merge that drops the register can hide that it ever existed
**Minor. System strength.**
Evidence: the deleted-register check uses `git log -1 <commit> -- <path>`, which skips the side of a merge that differs. In a clone: good page landed; an older branch without the register merged so that the file is dropped; the next push restores it weakened. Lint: `pass`. The same command with `--full-history` finds the merge.
Consequence: very small. It needs a red push to main first, and the plan itself lets an absent file read as empty. It is only an exception to what the handoff says.
Fix: add `--full-history`.

## 5. Final challenge

None that meets the bar. The strongest remaining limit is by design: each push is compared with the one before it, so a red push to main followed by a clean one ends green. Only 1.6, making `plan-lints` required, closes that. It should be set before the first row merges.

## 6. Unverified and open release checks

The `plan-lints` job and its concurrency change on GitHub, and the Windows leg: not run. 1.6: open.

## 7. Suggestions (not blocking)

- By reading, not run: `anchors-base.json` and the Torrey dataset can be deleted in one red push and re-added changed in the next, where they print as new files. The two approved files are covered by the pinned hashes. The same history check would cover the rest.
- Two rules work but have no test of their own: `unknown-verse` for a condition's references, and that a `changes` line for a moved search must be on the new entry's id.

## 8. Scores

Plan adherence 10. Intent fidelity 10. Correctness and no regression 10. Security 10. Evidence 10. System strength 9. Visual n/a.
