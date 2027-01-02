# Final sweep, round 4: coverage, consistency, top-tier result

Commit aebafbf against base 86c59fd; new since round 3: f7df854..aebafbf (22 files). Review only. Nothing in the repository was changed.

## Verdict

**PASS. No blocker, no major, four minors (SA13 to SA16).** Every PASS-class line of the plan is met. The two points that waited for the maintainer are answered, and what was made fits the rest.

One proof is **not in yet, and must not be reported as in**: on this commit `Fetch pinned sources` in the `battery` job is **red** (run 52905483211, job 163790240842). Torrey is not the cause: it is reported as lost and the fetch goes on, as designed. The cause is `kd`: `https://www.crosswire.org/.../KD.zip: unreachable (fetch failed)`, 4 ms after the file before it came in from the same host. `kd` came in on all five earlier runs I read, so this looks like a passing network fault; I did not prove it. The rebuild and the descriptor step did not run. Line 6.4 is RELEASE class and HANDOFF lists it as open, so the gate is not touched. It needs one more run.

## Done when, whole release

| Lines | State |
|---|---|
| 1.1 to 1.5, 2.1 to 2.9, 3.1 to 3.7, 4.1, 4.2, 5.1 to 5.4 | Met. `ontology/`, `eval/registers.json`, `eval/baselines`, `engine/src` and `docs/rulings` are byte for byte those of f7df854, which I passed in round 3. G13 here: 96 entries, 498 searches, 150 negatives hold |
| 6.1 | Met. `fetchAll.test.ts` 16 of 16 here |
| 6.2 | Met by the builder's log: two full builds, before and after, are the same bytes. I did not repeat it. No build input changed |
| 6.3 | Met. F1 was the open part; its change is approved and made (5 of 5 here). On 7b900c3, the last commit CI finished, `gauntlet-machine-report` is the only failing test on Windows and on Linux. Not finished on aebafbf |
| 1.6, 4.3, 5.5, 6.5 | RELEASE, open, rightly listed |
| 6.4 | RELEASE. The choice is made; the green fetch in CI is still missing (above) |

## Defects

**SA13. Minor (correctness, evidence). One dropped connection stops the fetch, and the message gives the wrong advice.** `selectCandidate` (`pipeline/scripts/fetchSources.ts`) asks each address once. With a stub that fails once and would then serve the right bytes it makes one request and gives up. Of the fetched sources only three have a second address. It happened on this very commit.
Consequence: the job prints "sources unfetchable — re-pin required", and the fetch says to re-admit the source. The right act is to run it again. In the mint the fetch comes after the full suites, so one dropped connection costs the whole run. An outside auditor who meets it must report it, since the prompt says any other red is a finding. Nothing wrong can ship: it fails closed.
Fix: on a network error only (not on an HTTP status or other bytes), try the same address again, two or three times with a short wait, with a test. At the least, one sentence in steps 2 and 5 and in the audit prompt: "`unreachable` is the network: run it again; it is not a re-pin."

**SA14. Minor (consistency). The text of pull request 83 is out of date.** It says "Three existing expectations changed": F1 is a fourth, approved. It says the download "stops at the lost Torrey file, which he has been asked about", and "repaired, except Torrey": he has answered, and the fetch goes on. This contradicts HANDOFF and the audit prompt, and it is what a signer or auditor opens first. Fix: those three sentences.

**SA15. Minor (evidence). HANDOFF's Item 6 row says of the Torrey change "its critic confirms it"; no such review is on file.** Round 6 read an earlier commit (d490ccb), before J20 to J22 were taken; the log's last line names the confirmation as the next step. Fix: file the confirmation and name it in the row. If SA13 is fixed in code, one reading can cover both.

**SA16. Minor (consistency). PLAN.md, "What needs Jesse", point 3, and Item 6 deliverable 2 still put Torrey as an open choice.** The approved text should stay; nothing beside it says that (b) was chosen. Fix: when the status line changes, let it say "Torrey: option (b), 2026-12-31 (`HANDOFF.md`)".

## Does it tell one true story?

HANDOFF, the release steps, the audit prompt and the changelog agree with each other and with the code, but for SA15 and for the fetch that step 2 expects to be green. PLAN.md differs in SA16 and its status line (yours, on purpose; INDEX.md has the same "two answers open"). Checked again:

- The Torrey record is honest: the source is excused only if no build step reads it, the build refuses to open a source that is not on the list, G1 names it, and the weekly check stays red.
- The 1897 check repeats: I ran the script on the staged files and got the filed result (21,002 held, 0 not found).
- `ATTRIBUTIONS.md` is what its generator writes. `plan-lints` against 86c59fd passes. The gauntlet is red in G2 and G8 alone.
- F1's test asks for an unmet precondition only while the descriptor carries its `stale` block, and for a met one again after the mint. That fits release steps 4 to 6.

## Left before the outside audit, and ours

1. When run 52905483211 ends, run `battery` again. `Fetch pinned sources` and the build must be green, and the red must be the stale descriptor. Until then nobody says 6.4 is proved.
2. Read `verify` on aebafbf, on both systems: one failing test, browser step green, `Ordering snapshot updated`, byte comparison green.
3. SA13 (or its sentence), SA14, SA15, SA16 and the status lines.

Nothing of these changes a page or a result.

## Earlier IDs

SA1 to SA10: closed before. SA11 (step names, the red regenerate step): closed in step 2. SA12 (the build time behind the byte claim): closed in the 07:40 entry. F1: closed by 32a9fad. Torrey: closed by 33dd42d, its CI proof open.

## Final challenge

What would embarrass this release now? Not the pages; they have not moved since round 3. It would be telling the maintainer "CI is as expected" on a commit whose fetch is red for a new reason. The remedy is a second run, not a new change of data.

## Not checked

`verify` on aebafbf (still running at 05:07 UTC); a full source build; whether the `kd` fault is the host, the connection or the runner; the pages word by word (unchanged since round 3); the mint; the regression and security side (the other critic).

## Suggestions (do not block)

- `torrey.json` dates the check 2026-12-31 (UTC), the log 2026-12-30 23:55 Eastern. Name one zone.
- `battery` saves its cache of sources only when the whole job is green, so until the mint every run downloads all of them again. Saving it right after a good fetch would make SA13 rarer.

## Scores

Coverage 10. Consistency 9 (SA14, SA15, SA16). Top-tier result 9 (SA13).
