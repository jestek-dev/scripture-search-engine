# Item 6, round 8. Commit 588dee0 (range aebafbf..588dee0). Verdict: PASS. Line 6.4 is met

No blockers or majors. J24 is fixed. Two new minors.

**CI, run 52909627417 on 588dee0.** In `battery (full artifact) — build`, `Fetch pinned sources` is green after a cache miss, and `Build release artifact` is green. The job is red at `Committed descriptor matches the rebuilt artifact`, as release step 2 says. `verify` was still running.

**J24: fixed.** Tried against a real local server, with short pauses:
| The host | Result |
|---|---|
| breaks off midway twice, then answers | fetched at the third try |
| answers 503 | asked once, "HTTP 503" |
| drops the first connection, then serves other bytes | asked twice, refused by checksum |
| serves cut-off bytes with nothing to show it | asked once, refused by checksum |
| redirects | fetched |
| answers 204 | asked three times, "unreachable" (J26) |

The retry hides no wrong bytes: every answer still goes through the checksum. It cannot turn a build input into a lost one: that is decided after the tries, by `buildReads`. 94 of 94 tests in four files, type check 0, both workflow files parse, and the Torrey check gives the same counts.

**New defects**
- **J25 (minor). No test holds the retry in the command.** With `fetcher: askingAgain(fetch)` taken out of `main()`, 19 of 19 tests in `fetchAll.test.ts` pass. The function is tested, its use is not. The comment "It asks the closed port three times" is not checked. Fix: in the command test, count the connections on a local server that drops them, or have the command print each new try and look for that.
- **J26 (minor). "Unreachable is the network ... It is not a reason to re-pin" says too much.** A host that no longer exists and a mistyped address both print "unreachable (fetch failed)", and running again will never help. An empty answer (204) is asked for three times and called unreachable too, because `new Response(body, {status: 204})` throws. Fix: "usually the network: run this again; if it stays, the address is gone or wrong", in the script, `gauntlet.yml` and release steps 2 and 5. The CI message also says nothing about an HTTP status such as 404 or 503.

**Done when.** 6.1, 6.2, 6.3 met. 6.4 met: the choice is made and the fetch step is green in CI. 6.5 open, RELEASE.

**Scores.** Plan 10, intent 10, correctness 9 (J26), security 10, evidence 10, system strength 9 (J25).

**Suggestions.** Print a line when an address is asked again, so that a host that is often down is seen.

**Not checked.** Whole suites; `verify` in this run; the mint itself.
