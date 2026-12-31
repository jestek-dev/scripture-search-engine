# Sweep critic B, round 5: regression and security (588dee0; range aebafbf..588dee0)

## Verdict: PASS
SB9 is closed, in the code and in CI. SB10 is closed but for the two status lines, which you change after this round. No blocker, no major, one new minor (SB11: a missing test).

## Can a retry turn wrong bytes into an accepted source? No
`askingAgain` only decides how often an address is asked. The checksum, or the pinned content, is judged after it, in `selectCandidate`, which did not change. Each try reads a whole new answer, and nothing of a broken one is kept.

I ran the real `fetchAll` with the real `fetch` against a local server, 17 cases. Every file taken had exactly the pinned bytes, and every refusal left no file.

| The server does | Asked | Outcome |
|---|---|---|
| Drops the connection twice, then serves the file | 3 | taken |
| Breaks off midway, then serves the file | 2 | taken |
| Breaks off midway, then sends **only the rest** | 2 | refused, checksum mismatch: the halves are never joined |
| Breaks off midway three times (a fourth answer would have been good) | 3 | refused, unreachable |
| Sends a shortened body that ends cleanly | 1 | refused, checksum mismatch |
| Sends an error page with status 200, at once or after a dropped connection | 1 or 2 | refused, checksum mismatch |
| 503, 429, or 503 with the pinned bytes as its body | 1 | refused, the status named |
| 206 with part of the file | 1 | refused, checksum mismatch |
| Redirects; compressed in transit | as needed | taken |

## SB9: closed
- **CI on 588dee0:** `Fetch pinned sources` is green: 17 fetched, `kd` among them, Torrey reported and passed over. The build after it is green too. The job then stops at the stale descriptor, as release step 2 says.
- **The bytes agree across machines.** CI's database is `6f61e171...`. I built the same one here with the same build time and release tag, from the other copy of the sources: the same sha256. Layer `181157a2...`, as before. So the fetch part of line 6.4 is now shown.
- The new messages give the right advice for a network fault and for a mismatch.

## SB10
The comment in `mint-artifact.yml` is right now. The status lines in `plans/INDEX.md` and `PLAN.md` are still open, as you said.

## Nothing else changed
- No change in `ontology/`, `eval/`, `engine/`, `docs/`, `artifacts/`, `sweep/`, `workbench/` or `pipeline/src/`. In `torrey.json` one date moved from 12-31 to 12-30, which agrees with the log's entry of 12-30, 23:55 Eastern.
- `item6-round6.md` was replaced by `item6-round6-7.md`, which keeps the verdict of round 6 and all four of its findings in other words.
- My round 4 review is filed byte for byte.

## Is any test weaker? No
No expectation changed and none was removed. One existing test of this branch got its own limit of 30 s. The suite's limit is 60 s, so that is tighter, not looser. It took 7.4 s on Windows and 7.3 s on Linux.

Three of four deliberate breaks turned a test red: the body not read inside the retry; a status asked again; ten tries for three. The fourth is SB11.

## CI on 588dee0 (both logs read)
One failing test on Windows and on Linux, `gauntlet-machine-report`, which waits for the signatures. Browser workflow and byte comparison green on both, with `Ordering snapshot updated` in both logs. `plan-lints` green.

## New defect

**SB11 (minor, tests). Nothing tests that the command uses the retry.**
Evidence: I removed the line `fetcher: askingAgain(fetch),` from `main()`. All 19 tests in `fetchAll.test.ts` still pass. The test that runs the command says "It asks the closed port three times" in a comment, but does not check it.
Consequence: the retry could fall out unseen, and SB9 would be back. Wrong bytes could not get in that way.
Fix: in that test, serve the address from a small local server that drops the first connection, or count the tries. It can wait for the next change to this file.

## Suggestions (not blocking)
- A retry is silent. One line in the output ("asked again") would show a host that is getting worse.
- A 204 answer is asked again and called unreachable, because `Response` refuses a body with that status. It ends safely; only the comment "an answer is never asked for twice" is not quite true.
- The advice covers "unreachable" and "mismatch". A 503 or 429 is neither, and running again is right for those too.
- A host that accepts the connection and then says nothing can now hold a run up to three times as long as before.

## Security
Nothing new. Same addresses, no secret, no new permission. No status is retried, so a host that says "slow down" is not pressed.

## Not checked
- The rest of `battery`, `cross-platform ordering`, `ordering snapshot provenance` and a mint: none can run before the maintainer acts.
- A real dropped connection to one of the real hosts. In CI every source came without an error, and a retry would not have shown.
- Whole suites here; I read them from CI.

## Final challenge
The strongest case against passing is that a retry could hide a host that serves different things at different times. It cannot: the first complete answer from an address is final, and it must match the pin.

## Scores
Plan adherence 10, intent 10, correctness and regression 10, security 10, evidence 10, system strength 9 (SB11).
