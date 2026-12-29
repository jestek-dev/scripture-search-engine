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
