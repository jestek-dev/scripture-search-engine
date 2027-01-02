# Sweep critic B, round 4: regression and security (aebafbf against 86c59fd; new since round 3: f7df854..aebafbf)

## Verdict: PASS
F1 and Torrey are both closed in the code. No blocker, no major, two new minors (SB9, SB10). No search result can have moved: the database is the same bytes as in round 3.

One RELEASE proof stays open. Line 6.4 asks for the source fetch green in CI, and **on this commit it is red**. The cause is not Torrey: one download from another host (`kd`) broke off. See SB9.

## Your questions

| Question | Answer | How I checked |
|---|---|---|
| Can a source the build needs be skipped? | **No** | I marked every manifest as removed and served 404, then a dead network. All 16 sources the build reads failed the fetch both times. Only `torrey` and `stepbible-tvtms` were let go, and the build reads neither. With the manifests as committed, only `torrey` is let go and 17 fail |
| Can the list of build inputs fall behind the build? | **No** | `readVerified` refuses an unlisted id, and every pinned source in `buildArtifact.ts` goes through it before its files are read. A test holds the list against the calls |
| Can a mint go out built from less than it says? | **No** | The mint fetches, builds and then judges the database, and each step stops on an error. A missing build input fails the fetch, and would fail the build too. `manifestFingerprint` is the same with and without the new record (8c7ee93d...), because the pinned checksum stays |
| Does the database stay the same bytes? | **Yes** | Rebuilt from sources without the Torrey file, at the build time of round 3: `bd799862...`. The release check accepts it, exit 0 |
| Are the register, the frozen pages and the rows untouched since round 3? | **Yes** | No change in `ontology/` (with the approved crisis files), `eval/registers.json`, `docs/rulings/`, `docs/research/`, the baselines, budgets, engine source, page importer, workflows or committed descriptor. G13: 96 entries, 498 searches, 150 negatives. `plan-lints` against 86c59fd passes |
| Is any test weaker than Jesse approved? | **No** | Below |

## F1 (32a9fad): closed
The test follows the descriptor's `stale` block, as he approved. I tried eight descriptors:
- Pass, rightly: as committed; minted.
- Fail, rightly: block removed too early; block left after the mint; a block that does not hold back a release; `stale` null; `stale` empty.
- Pass: an invented older version with the block in place. This test does not ask which version it is, and need not.

`sweep/src/preconditions.ts` is unchanged, so a certified sweep is still refused until the mint.

## Torrey (33dd42d, aebafbf): closed in the code
CI shows it working: `torrey ... not found (recorded as removed upstream; the build does not read it)`, and the run went on. The pinned checksum still decides: a file with other bytes at that address is not taken.

Six deliberate breaks each turned a test red: the build-input question dropped; the removed-upstream question dropped; `tsk-text` or `openbible-sections` off the list; the guard in `readVerified` off; `kd` marked as removed.

G1 now says "every checksum names a file" and names Torrey as removed. That is weaker wording and a truer statement. What G1 fails on is unchanged.

## Tests changed since 86c59fd
In tests that existed at the base, the only expectations changed are the approved ones: the source count (23 to 24, two lines), the schema number (9 to 10), and F1. No test is deleted, skipped or marked `only`. In `fetchAll.test.ts`, which is this branch's own, one expected report gained the new empty `lost` list.

## CI on aebafbf (I read the logs)
- **Windows and Linux:** one failing test each, `gauntlet-machine-report`, on its verdict. It waits for the signatures. Sweep is 169 of 169 on both.
- Browser workflow green on both. `Ordering snapshot updated` is in both logs, and the byte comparison is green on both.
- `plan-lints` green.
- `battery`: red at `Fetch pinned sources` (SB9), so nothing after it ran.

## New defects

**SB9 (minor, open proof). The fetch is still red in CI, and one dropped connection is enough to cause it.**
Evidence: job 163790240842: `kd ... KD.zip: unreachable (fetch failed)`, 4 ms after it began. The same file came through in the run on 7b900c3. I downloaded it a few minutes later and it has the pinned checksum. The fetch tries each address once, and `kd` has no archive address. While the descriptor is stale this job always ends red, so its cache step never saves (`Post Restore pinned sources: skipped`), and every run downloads everything again.
Consequence: HANDOFF release step 2 tells the reader to see `Fetch pinned sources` and the build green. On this commit neither is. The job's message, "re-pin required", also points the wrong way for a dropped connection. The mint can stop the same way. It stops before anything is built, so it costs a new run and nothing else.
Why minor: it fails closed, the base commit has the same single try, and a RELEASE proof may stay open.
Fix now: run the failed job again on this commit, read that the fetch and the build are green, and log it. Later: one more try after a network error only, never after a checksum mismatch.

**SB10 (minor, record). Three sentences are behind.**
- `plans/INDEX.md` and the status line of `PLAN.md` still say that two answers from Jesse are open.
- `.github/workflows/mint-artifact.yml:73` says "Every manifest checksum must verify". One recorded loss is now allowed.

Fix: three sentences.

## Security
Nothing new. The change adds no address, secret or permission, and runs no new program. The new record is only printed.

## Suggestion (not blocking)
The weekly `sources.yml` check stays red for Torrey, as the log says. An alarm that is always red hides the next source that disappears. Let it name the recorded loss without failing on it, in a later release.

## Not checked
- The rest of `battery`, `cross-platform ordering`, `ordering snapshot provenance` and a mint: none has run on this commit.
- Whole suites here; I read them from CI.
- The check of our Torrey references against the 1897 book: I read its result file and did not run it.
- Search parity again: no engine code changed, and the database is the same bytes.
- Whether the passages are right, which is the other critic's part.

## Final challenge
The strongest case against passing is that a guard which used to stop on every missing source now lets one go, and such exceptions tend to grow. Here it takes two conditions: a reviewed record in the manifest, and a source the build does not read. The build itself enforces the second, and a test fails if any source but Torrey carries the record.

## Scores
Plan adherence 10, intent 10, correctness and regression 10, security 10, evidence 9 (SB9, SB10), system strength 9 (SB9).
