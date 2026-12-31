# Critic, round 1: B5, B7, B8 (Low batch). Commit b8e1d55, base 86c59fd

**Verdicts: B5 PASS. B7 PASS (its RELEASE proof stays open). B8 NOT PASS (1 blocker, 2 majors, 5 minors).**

How it was run: fresh clone from GitHub (cloning worked here, no substitute was needed) in a new /tmp folder, plus two copies of it for damage tests and for a source build of main. Nothing was run in the shared checkout. No commit, push, signature or tag. Transcript: /tmp/reviews/b8-transcript-round1.txt.

Whole batch, `npm run typecheck` clean, `npm test`: engine 199, artifact-client 10, conformance 9, pipeline 558, workbench 812 (1 skipped) pass; **eval 929 passed, 1 failed; sweep 167 passed, 2 failed**. CI run 53017545779 on b8e1d55 shows the same three failures on Windows and on Linux.

---

## B5. PASS

| Done when | Verdict | Proof |
|---|---|---|
| A test runs the real G13 on a copy of the fixture database with one label changed: `snapshot-mismatch` | met | `eval/test/harm-register.test.ts:466`; file run by me, 39 of 39 |
| The same with one page's rows deleted: `passage-order` or `snapshot-mismatch` | met | `:477`, asserts both codes. The undamaged control (`:453`) passes, so the damage is what fails |

The mint's own path, tried on a full database I built from the fetched sources. I rewrote the descriptor's hash to match each damaged copy, so that only the gates could refuse it (`node eval/scripts/checkReleaseDatabase.mjs <db>`):
- undamaged: exit 0, accepted.
- `concepts.label` changed: exit 1, G13 fail, 45 `snapshot-mismatch` (G3 fails too).
- page `crisis-w-stillbirth` deleted: exit 1. G13 is the only blocking gate (22 findings).
- one key of `crisis-d` deleted: exit 1. G13 is the only blocking gate (18 findings).
- `pages.snapshot.json` removed: exit 1, G13 fail. **The mint cannot pass because the snapshot was not given:** `eval/src/gauntlet.ts` always passes `{ snapshot }`, null when the file is absent, and null fails.
- damaged file with the old descriptor: refused on the hash.

`mint-artifact.yml` runs this script before attesting or uploading, with no `continue-on-error`.

Defects: none. Final challenge: none.
Scores: plan 10, intent 10, correctness 10, security 10, evidence 10, system strength 10.

---

## B7. PASS

| Done when | Verdict | Proof |
|---|---|---|
| The document reads so | met | The note equals the amendment's COPY DRAFT text exactly (script comparison). It is marked COPY DRAFT in a comment. Points 1 to 3 are untouched in the diff. Its last sentence excludes later baselines and rank-metric approvals |
| The page reads so | met | One line at `workbench/static/sign.html:177`; seen in Chromium. It came in with commit 5727906, not d5941c4 |
| The approvals' statements name the reviews, the audits and his decisions | open, RELEASE | his words at signing |

Facts in the note, checked:
- `jesseAnswers` is in the first, second and third sets, `amended` in the amended set, `approvals` in the word pages and the after-audits file.
- All eight answers it lists are in `docs/rulings/jesse-answers-2026-12-31.md`.
- "Wrote none of its code or data files" agrees with git: of 122 commits since 86c59fd, one is his (b6a8a03), and it adds only the two audit reports.

Defects: none. Open release checks: his approval of the wording, then removal of the comment; his statement.
Final challenge: none.
Scores: plan 10, intent 10, correctness 10, security n/a, evidence 10.

---

## B8. NOT PASS

| Done when / required content | Verdict | Proof |
|---|---|---|
| Every command a session can run works on a fresh clone | met for the commands, but see C1 and C2 | transcript |
| Reread first; clone, fetch and checkout commands; regeneration commands; full paths; `mktemp -d`; variables; uncached fetch; no mention of `prior-provenance.mjs` in the steps | met | read; every path in the section exists |
| Deadline | met | `since` 2026-12-29 + 90 days = 2027-03-29T00:00Z = 8 PM Eastern on 03-28 (daylight time) |
| Release notes say plainly that a rewording does not open its page | met | `engine/CHANGELOG.md`, "What a page does not cover" |
| Vitest timeouts in force | met | A throwaway test with an 11 s hook and a 6 s test passes now; with the config before ddb6bb9 it dies with "Hook timed out in 10000ms". `answersFile.test.ts`: 32 pass |
| His answers recorded with the doubts they settle | **not met** | C3 |

What I ran, in order:
- Clone, fetch, checkout, both installs, engine build: exit 0.
- Uncached fetch: exit 0, 17 fetched, 3 from their archive, Torrey reported as removed.
- The three regeneration runs: exit 1 each. **All three files came out byte-identical to the committed ones.**
- Plain gauntlet: exit 1, red for G2 and G8 only.
- `/sign` on port 8812: merge base 86c59fd, case 3 for both files, packet dafb7ad1..., unsigned-movement packet 0b41f753..., 0 of 25 changed, no page errors.
- Independent packet: the same dafb7ad1... digest.
- Step 7 with local copies in place of the two downloads: `SMOKE PASS`. With today's stale descriptor it fails, as it should.

### Defects

**B8-C1. BLOCKER. Correctness and evidence. The branch has two red tests that nobody reported, and with them the release steps cannot be completed.**
- Evidence: step 2 (HANDOFF.md:68) says `verify` is red "only by the two tests of `eval/test/gauntlet-machine-report.test.ts`". In CI on both systems, and in my clone, the red tests are one test of that file plus two in `sweep/`:
  - `sweep/test/paraphrase.test.ts`, "selects identically twice and matches the committed seed list byte-for-byte"
  - `sweep/test/universe-sources.test.ts`, "is fresh: recompiling from committed inputs reproduces it byte-identically"
- Origin: both pass at b6a8a03 and fail from 391b594 (B0). The new files under `eval/golden/` feed two generated files in `sweep/universe/` that were not regenerated. The 13:35 log entry lists the pipeline, eval and workbench suites and never mentions sweep.
- Consequence: signing does not turn these green. `verify` stays red after the signatures, the cross-platform and provenance jobs never run, and the mint stops at its first gate, because `npm run verify` runs every suite. By the steps' own rule ("any other red is settled first") Jesse is stopped at step 2.
- Fix: run `npm run compile-universe --workspace sweep` and `npm run select-seeds --workspace sweep`, and commit the four files in `sweep/universe/`. I tried this in a copy: sweep 169 of 169. Correct step 2 to the one test that waits for the signatures. Run every suite before the next log entry, and add this regeneration to the "after the last page change" list for any later golden fixture.

**B8-C2. MAJOR. Correctness of the steps. Step 2 demands, before signing, a check that cannot run before signing.**
- Evidence: HANDOFF.md:69 says "the cross-platform job must find the two systems' page snapshots identical. These do not wait for a signature." That comparison is in job `cross-platform ordering (G2)`, which has `needs: verify` (gauntlet.yml:215), and `verify` is red until the signatures. The next bullet says so itself, and amendment B1.3 calls this comparison a RELEASE proof after signing. On b8e1d55 the job is `skipped`.
- Two more reds are visible at step 2 and not listed: the step `Regenerate ordering snapshot and page snapshot on this OS` inside `verify` (exit 1 by design), and the job `battery (full artifact) — cross-leg agreement`.
- Consequence: someone following word by word waits for a result that cannot come, or treats expected reds as faults.
- Fix: before signing, require only the two byte-for-byte steps (both are green on both systems on b8e1d55). Move the cross-platform comparison to after the signatures. Name the two extra reds.

**B8-C3. MAJOR. Intent fidelity and evidence. `docs/rulings/jesse-answers-2026-12-31.md` misstates what was asked and what was done.**
- Row 10: "An audit asked for it higher." The reverse is true. Google's finding 14 is headed "ranked too high (position 3)" and asks to move Galatians 6:9 **below** two passages; P02's critic offered "third to fifth". The row also limits the answer to `giving up`. He was asked about "the weary pages", and the finding is on `crisis-a2` and `crisis-a2-i-have-no-hope`.
- Lines 71-72: five verses "stay as they were". Only Leviticus 21:19 did. The other four were widened (2 Samuel 12:18-20, Micah 6:10-13, Psalms 15:1-5, Genesis 4:23-24), and Psalm 15 also went from row 89 to row 140, because the ruling says that alone "it tells an abused wife to keep her vow".
- Lines 7-8: `cameOff` "lists every verse that left a page". 1 Corinthians 6:9 left `W-alcoholism` and is not in it.
- Row 3: the "Answer" column adds "for this release only, and his statement names what he decided". The question was only "Will you sign the two baselines yourself?". Those conditions come from amendment B, which he approved at 12:23.
- Consequence: this is the permanent record of his rulings. The signing statement cites it and the outside rereader is told to read it first. It reverses the doubt that answer 10 settles, and "whose doubt it settles" is exactly what B8 asks to be recorded.
- Fix: correct the four places, and attribute row 3's conditions to his approval of the amendment.

**B8-C4. minor. The regeneration note describes a message that need not appear.** HANDOFF.md:88 says each of the three runs ends with "refusing report and success exit". On a fresh clone none did. That text prints only when a file really changed (`eval/src/gauntlet.ts:1240`). Otherwise the run prints a full report and exits 1 because of G2 and G8. Fix: say both outcomes.

**B8-C5. minor. The release notes' rewording figures are not those of this build.** `engine/CHANGELOG.md:86` gives 265 tried, 47 first, 111 in the first five. That was measured before B0 changed the pages. The same script on today's full database gives 268, 57 and 112, and the same three numbers on v0.14.0, so "the same on 0.14.0" holds. "Tried by hand" is wrong too: a script made and ran them, on one in four sentence searches. Fix: update the numbers, the wording and the results file. The same figures are in the amendment and in the answers record.

**B8-C6. minor. `docs/rulings/harm-measurements.json` is out of date.** `eval/scripts/measure-harm.mjs` exits 1 on it. The new page `crisis-e3-am-i-going-to-hell-for-cutting-myself` is missing, `crisis-b` still counts its moved search, and `the-wicked-get-away` lists Psalms 73:26 as removed though the page now shows it. The totals the changelog quotes (3,470 / 2,290 / 1,693 and 2,809 / 1,798 / 1,276) are unchanged. Fix: rerun with `--write yes`.

**B8-C7. minor. "Must start before" the deadline is too late.** The mint tests the clock when the suites run, minutes after it starts, so a mint begun just before the hour still fails. Fix: say to start it at least a day earlier.

**B8-C8. minor. No prerequisites are named.** The steps never say Node 22 or newer (`package.json` engines; CI uses 24), `unzip` for the fetch, or a signed-in `gh` for step 7. Fix: one line above the first block.

### Rest of the brief, checked
- `OUTSIDE-AUDIT-PROMPT-amendment-b.md`: every file it names exists. Its passage claims match the snapshot. Its commands run, including the full build and the release check. Its "Expected red" line has the same error as C1.
- Steps 4, 5, 6 and 8, read only: no error found beyond C1 and C7. Branch `sign-baselines` does exist on GitHub, as step 3 says.
- The changelog's label examples (Titus 2:11-12, `unharmed`, `not futile`) and its page counts (97, 498, 77) match the snapshot and the register.

**Final challenge:** B8-C1. As it stands the release cannot be minted.

**Unverified, and why:** the gauntlet after signing ("ADMIT WITH WARNINGS") needs the signatures; the two `gh` downloads need the draft and the mint run; the workflows of steps 5 and 8 are the maintainer's.

**Suggestion (never blocking):** the lint or a pre-push script could run the two sweep freshness checks, since any new golden fixture breaks them.

Scores: plan 7, intent 7, correctness 5, security 10, evidence 5, system strength 9.
