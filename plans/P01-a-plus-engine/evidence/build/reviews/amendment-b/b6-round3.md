# B6 critic, round 3. Commit 12a3fa0 (fix 93f0b91), round 2 was 6c83e93, base 86c59fd. Tier High

## 1. Verdict: PASS
No blocker, no major, no new finding. The four round-2 minors are closed.

## 2. Findings
| ID | Status | What I checked |
|---|---|---|
| B6-C8 minor | fixed | My round-2 reproduction on the real page (Chromium, own clone, port 8813): one list of ordering.snapshot.json reversed after step 2, identity unchanged. Preview refused, `packet_changed (orderingSnapshotSha256)`. Step 2 again shows "1 of 25 probe orderings changed" and then the preview is offered. Edited while the preview was open, then Write pressed: refused. Comparison switched off: 1 test fails |
| B6-C9 minor | fixed | My round-2 mutation (neither route passes the values), which 823 tests missed, now fails 1 test; the write route dropping only the ordering digest also fails 1. I do not hold out for the required parameter: see section 4 |
| B6-C10 minor | fixed | Dry run and independent packet both give 2b50f18ed2c3367b9818017ff8a0424260361575e01e07c8b5ea028cf2333d49; JSON identical to the filed evidence; older browser evidence dated |
| B6-C11 minor | fixed | With my wrapper that rejects `--format`, the dry run completes and equals the filed evidence. The non-blob refusal (signingOperations.ts, `documentAt`) was read, not run |
| B6-C1 to B6-C7 | still fixed | C1 driven again: main moved after step 2, preview refused naming all changed fields. The rest rest on round 2; the changed lines touch C2 only through the git listing, and its tests pass |

## 3. The separate value beside `shown`
No gap found. Asked directly, both routes answer 400 `packet_not_shown` when only `shown` is sent, only the ordering digest is sent, or the ordering digest is null. With both, preview answers 200, and write with a wrong confirm digest 409 `stale_preview`. The page sets, clears and carries the two values together, and the write uses the pair stored with its own preview.

## 4. The text test for B6-C9
It is enough for a minor. It fails on the mutation that mattered, and a harmless rewording of the route fails loudly rather than passing. A required parameter would be stronger; it stays a suggestion.

## 5. "Done when" and "Critic focus": all met
- signingOperations.test.ts: 31 passed (31). No line of the round-2 test file removed or changed. `npm run typecheck` exit 0.
- Written through the page in my clone with a fake reviewer: CI's own provenance script exit 0; `npm run gauntlet` exit 0, ADMIT WITH WARNINGS, G2 and G8 pass.
- Dry run equals the independent run on 86c59fd (B6-C10).
- Usual train: case 1 logic unchanged since round 2, its tests pass; I rely on round 1's byte-for-byte comparison.

## 6. Final challenge
None.

## 7. Unverified and open release checks
- CI's job was run from its script text, not on GitHub. A real old git was simulated by a wrapper.
- The whole workbench suite (826 claimed) was not rerun this round.
- Jesse's signature and the outside reread remain release steps. If a page changes before signing, the packet digest moves again; the filed evidence now says so.

## 8. Suggestions (never blocking)
- Make `shown` and the ordering digest required parameters when those tests are next touched.
- The two from round 1 still stand (tip of origin/main differs from merge base; leftover unsigned-movement file).

## 9. Scores
Plan adherence 10. Intent 10. Correctness 10. Security 10. Evidence 10. System strength 10. Visual n/a (not judged).

All work was in my own clone, now removed. Server stopped by its id. Nothing written to the shared checkout, committed or pushed; the only signature was a fake one in the clone.
