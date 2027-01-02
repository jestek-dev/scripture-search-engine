# B1 (page gate compares the whole result), critic round 2

Commit 6c83e93, base 86c59fd, fix commit c907800. Tier High. Runs in my own worktree /tmp/crit-b1.

## 1. Verdict: NOT PASS

One new blocker (B1-C6), caused by the fix for C5: the `verify` job in CI can never go green, even after Jesse signs. All five round 1 findings are otherwise closed.

## 2. Round 1 findings

| ID | Status | What I checked |
|---|---|---|
| B1-C1 major | **fixed** | Text of all verses on the 79 `only` pages replaced: 79 of 79 fail (0 in round 1). `grouping` changed or dropped, member scores and references, reason family, row targetId and one row's `weight` now fail too. Making either digest constant turns 4 or 5 tests red |
| B1-C2 major | **fixed** | `harmRegisterForRun` reads both files. Passing `undefined` to the gate inside it now turns a test red. No other caller in eval/src, eval/scripts, workbench/src or .github/scripts |
| B1-C3 major | **fixed** | The two changes that survived in round 1 now turn 3 tests and 1 test red |
| B1-C4 minor | **fixed** | `what` must hold `page`; `retired` counts only for a page that is gone. Undoing either turns a test red |
| B1-C5 minor | **fixed, but caused a new problem** | A run that writes nothing would now leave a deletion, which `git diff --exit-code` reports. See B1-C6 |

**B1-D2: acceptable.** The assertion is in B1's own new test. The two new fields are matched by pattern, every earlier value is still required, and a check that no Scripture is copied was added. Nothing is weakened.

## 3. New defect

### B1-C6. The regenerate step in CI now always exits 1, so `verify` stays red after signing. Correctness / regression. BLOCKER
- **Where:** `.github/workflows/gauntlet.yml:141-148` (`rm -f eval/baselines/pages.snapshot.json`) together with the identity check in `eval/src/gauntlet.ts` ("Gauntlet repository identity changed while gates were running; refusing report and success exit").
- **Why:** the gauntlet records the state of the working tree at the start and at the end. With the file removed first, the run itself puts it back, so the two states always differ. It then sets exit code 1 and returns before any verdict is reached. Signatures make no difference.
- **Evidence:**
  - Local, file removed first: "Page snapshot updated", then "repository identity changed", exit 1, with git clean afterwards. File not removed: a normal report, rejected by G2 and G8 only.
  - Signed state simulated by forcing the final verdict to ADMIT in my worktree: with the removal, exit 1; without it, exit 0.
  - CI run 53036676744 on 6c83e93: both systems' logs show the "identity changed" line in this step. In round 1 (run 53017545779) the same step printed a normal report rejected by G2 and G8 only, so it would have gone green once signed.
- **Consequence:** after Jesse signs, `verify` is still red on both systems. `cross-platform ordering (G2)` and `ordering snapshot provenance` need `verify`, so they never run, and the B1.3 RELEASE proof can never be obtained. HANDOFF says these must be green before the merge. It would be found only after the signature, and every later pull request would be red too.
- **HANDOFF.md:71 is wrong as well.** It calls the step "red by design, because that run ends with exit code 1 whether or not it rewrote a file". That was not true before this fix: an unchanged file gave a normal verdict and exit code.
- **Fix:** do not remove the tracked file. Prove the write another way, for example touch a marker in `$RUNNER_TEMP` before the run and have the difference step also require the snapshot to be newer than the marker. Correct HANDOFF line 71. Show that the step exits 0 when the verdict is not REJECT.

## 4. "Done when" and "Critic focus"

| Line | Verdict | Proof |
|---|---|---|
| B1.1 | met | Tests run; round 1 checks relied on, that code is unchanged |
| B1.2 | met | Tests and real gauntlet run |
| B1.3 difference step green on both, log shows it was written | met | CI run 53036676744: green on both, "Page snapshot updated" in both logs, both uploaded files sha256 95fcf590..., the committed file's |
| B1.3 cross-leg job green (RELEASE) | open, and **unobtainable** until C6 is fixed | |
| B1.4 | met | Tests in temporary git repositories, and mutations |
| B1.5 | met | Relied on round 1 |
| Focus: cannot pass on a damaged row | met | C1 above |
| Focus: not regenerated around one platform's difference | met before signing; the later compare is blocked by C6 | |
| Focus: no existing finding removed | met | Diff read |

**The third freeze's claim is true.** `pages.snapshot.json` has the same sha256 (95fcf590...) at c907800, 3778e36, db44e06 and 6c83e93, and regenerating it at 6c83e93 gives those bytes. The register gained four searches on one page; the gate now counts 502. No page's passages changed.

**Full database.** On a copy of /tmp/b-full3/content.db (engine 0.15.0, layer daf09974...) G13 passes all 502 searches, and the snapshot written from it is byte for byte the committed one. So the whole-row digest does not depend on the fixture build. I did not build that database myself.

## 5. Final challenge
B1-C6. Nothing else I found reaches major.

## 6. Unverified and open release checks
- Cross-leg job: RELEASE, blocked by C6.
- The signed state was simulated, since no session can sign.

## 7. What I ran
- `npm ci` (both), `npm run build:engine`: fine. `npm run typecheck`: exit 0.
- harm-register and plan-lints tests: 140 passed. Seven mutations: all caught.
- Gauntlet with both update flags: G13 PASS (97 entries, 502 searches, 152 negatives), G2 and G8 red only.
- `plan-lints.mjs --base origin/main`: pass.
- CI unit tests on both systems: only the known `gauntlet-machine-report` test fails. The two sweep tests I reported in round 1 no longer fail.

## 8. Suggestions
None.

## 9. Scores
Plan adherence 10. Intent fidelity 10. Correctness and no regression 5. Security 10. Evidence 10. System strength 5 (same defect, C6).
