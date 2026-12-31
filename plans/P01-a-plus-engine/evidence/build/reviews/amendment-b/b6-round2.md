# B6 critic, round 2. Commit 6c83e93 (fix commit 6158656), base 86c59fd. Tier High

## 1. Verdict: PASS
No blocker, no major. All seven round-1 findings are closed. Four new minors, none blocking.

## 2. Round-1 findings
| ID | Status | What I checked |
|---|---|---|
| B6-C1 major | fixed; narrow remainder is B6-C8 | Real page in Chromium, my clone, port 8812. origin/main stale at 1acf565: packet 29d1cb43... shown and preview offered. Moved to 86c59fd without reload: `packet_changed`, naming all six fields, instead of offering the write. After step 2 again, the preview quotes the packet shown (2b50f18e...). Main moved while the preview was open, then Write pressed: refused. Main moved back: written. Removing the check fails 2 tests |
| B6-C2 major | fixed | Code and tests read. No origin remote, unreadable blob, non-JSON and first baseline are each refused with a named error. Restoring the old remote rule fails 1 test; allowing a first baseline fails 1. The no-remote state has its own sentence |
| B6-C3 minor | fixed | `prior_not_found`; switching the check off fails 1 test |
| B6-C4 minor | fixed | Line above the second packet. Its digest is unchanged (0b41f753...) |
| B6-C5 minor | fixed | Separate message naming `git fetch --unshallow origin`, with a test |
| B6-C6 minor | fixed | All four passages now give the three-case rule |
| B6-C7 minor | fixed | Ordering-only case tested through the write; doc and page say there is no digest to name |

## 3. "Done when" and "Critic focus"
| Line | Result | Proof (run by me on 6c83e93) |
|---|---|---|
| Tests for the three cases | met | signingOperations.test.ts: 28 passed (28). No line of the round-1 test file was removed or changed |
| Packet digest matches the approval; priorProvenance is what CI accepts | met | Written through the page in my clone with a fake reviewer: CI's own provenance script exit 0; `npm run gauntlet` exit 0, ADMIT WITH WARNINGS, G2 and G8 pass |
| Dry run equals an independent run on 86c59fd | met | Both 2b50f18ed2c3367b9818017ff8a0424260361575e01e07c8b5ea028cf2333d49. The committed evidence shows an older digest: B6-C10 |
| Script deleted, nothing rewritten | met | Unchanged since round 1 |
| Focus: approval and packet name one earlier baseline | met | As B6-C1 |
| Focus: usual train untouched | met | Case 1 test and all earlier tests pass; the case 1 branch is unchanged. I rely on round 1's byte-for-byte old-against-new comparison |
| Focus: unsigned movement always shown | met | Shown in case 3, or refused |

## 4. New defects

### B6-C8. An ordering snapshot that changes by itself after step 2 is still signed unseen. Minor. Correctness
- `ShownPacket` (signingOperations.ts, the `shown` object at :851) holds both earlier blobs but nothing for the CURRENT ordering snapshot. The probe packet covers the current probe baseline only.
- Reproduced on the page: packet generated; one probe's list reversed in ordering.snapshot.json, identity unchanged; preview offered the write with the same packet and snapshotSha256 aed76207... in place of 0b27c853....
- Consequence: the ordering rationale would cover a difference the reviewer did not see. Minor because the identity must stay the same for this to pass (a moved identity changes the packet and is caught), and the repository's own rule requires an identity change with any reordering. A hand-edited file fails G2.
- My round-1 fix list also left this digest out; the builder followed it.
- Fix: add the current snapshot's digest to `shown`, and one test.

### B6-C9. The routes can stop passing `shown` and no test notices. Minor. Evidence
- `shown` is optional in `preview()` and `write()`, and `refuseUnlessShown` (:862) returns when it is undefined.
- Mutation: both routes in server.ts stopped passing it. Whole workbench suite still 823 passed, 1 skipped.
- The behaviour is right today; I drove it through the routes. A later edit could remove the protection silently.
- Fix: make the parameter required (tests pass it or an explicit marker), or test the routes.

### B6-C10. The filed digest is no longer the one the page shows. Minor. Evidence
- 08de1b3 regenerated both baselines (layer 6a1bbcc1... to b67fee36...), so the packet is now 2b50f18e.... signing-dry-run.txt:52, :71, :72 and signing-page-round1-fixes.txt:16 still say dafb7ad1....
- HANDOFF.md:128 sends the signer to signing-dry-run.txt as "Our dry run of both". A signer who compares sees a mismatch and may stop. The unsigned-movement digest, which the notes must name, is unchanged.
- Fix: rerun the dry run after the last regeneration, and date the older browser evidence as made before 08de1b3.

### B6-C11. The page now needs git 2.36 or newer and gives a misleading reason on an older one. Minor. System strength
- signingOperations.ts:740 uses `git ls-tree --format`, added in git 2.36. Ubuntu 22.04 ships 2.34. The round-1 code did not need it.
- Simulated with a wrapper that rejects the option (I have no old git here): "git could not list eval/baselines/probes.json at 86c59fd, so what that commit holds is unknown". It refuses safely, but nobody could sign there or tell why. HANDOFF.md:53 asks only for `git`.
- Fix: plain `git ls-tree <commit> -- <path>` and read the third column.

## 5. The data change beside this item
It changes what the page binds, correctly: new baseline and snapshot digests and a new packet digest, both files still case 3, the same earlier blobs (ca3bee39, 3d275763) and the same unsigned packet. Only the layer fingerprint line changed in each baseline. Nothing the item should have caught, apart from B6-C10.

## 6. Final challenge
Strongest remaining shortfall: B6-C8. It does not meet the definition of a major, for the reason given there.

## 7. Unverified and open release checks
- CI's job was run from its script text, not on GitHub.
- An old git and a real shallow or partial clone were not run this round; the tests stand in for the last two.
- The whole eval suite was not run. The whole workbench suite ran only with the B6-C9 mutation in place (823 passed, 1 skipped).
- Jesse's signature and the outside reread remain release steps.

## 8. Suggestions (never blocking)
- docs/workbench-baseline-signing.md:137 says a copy without git history is case 1; without a git repository the page refuses instead (`git_unavailable`, by reading).
- The two from round 1 still stand (tip of origin/main differs from merge base; leftover unsigned-movement file).

## 9. Scores
Plan adherence 10. Intent 10. Correctness 9. Security 10. Evidence 9. System strength 9. Visual n/a (not judged).

## Commands run
All in /tmp/b6r2, my own clone at 6c83e93 with origin/main set to 86c59fd: both `npm ci`, both builds, `npm run typecheck` (exit 0), the B6 tests, the dry run and independent packet with sha256sum, the page in Chromium, CI's script, the gauntlet, the old-git wrapper, five mutations (each restored). Server stopped by its id; clone removed. Nothing written to the shared checkout, committed or pushed; the only signature was a fake one in the clone.
