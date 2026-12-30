# Item 6 (P01 rev 5, tier High), round 1. Critic: Opus, fresh. HEAD 7151a93, base 86c59fd.

## 1. Verdict: NOT PASS
One blocker (J1), six majors (J2 to J7), five minors (J8 to J12).
J1 is not in this item's own files. It is in Item 5's register, and it stops this item's release list at step 4.

**Open only because of the maintainer (not counted as defects):** 6.4 (Torrey, and the fetch green in CI), 6.5 (sign, merge, mint, tag), and F1 (the sweep test).
**Open because it was announced for the next round:** 6.3.

## 2. "Done when"
| # | Verdict | How checked |
|---|---|---|
| 6.1 | **Not met in full** | Ran 38 tests in 4 files: all pass. Broke the code 21 ways: 17 caught, 4 not (two are J4, one is J5, one only leaves a temporary folder behind). The two cases the line names (first address wrong; every address wrong or failing) hold for `web`. A connection that breaks during the transfer neither goes on to the archive nor names the source (J3); reproduced against a local server. |
| 6.2 | **Met** | Built in my own copy from `pipeline/sources` as fetched by the new code: exit 0, 93 s, Torrey absent. Concepts 289 = 289 files. Alias rows 4,431 = 15 hymn + 3,558 answer + 858 follow; 3,558 = the sum over 96 pages of keys x passages in `answers.yaml`; 469 keys. Every table I compared equals `/tmp/p01-base/rows.db` row for row, except `meta` and `translations` (build time). Same layer fingerprint 1da81399. |
| 6.3 | **Can't tell yet** | The suites were still running. No existing test was changed or weakened in `pipeline/test`: `spellingIndex` '9' to '10' (listed), `buildCandidate` one import widened and one test added (Item 2). 1fb1ebd only adds a file. |
| 6.4, 6.5 | Open RELEASE | The maintainer's. |

## 3. Defects
### J1. Blocker. Evidence; no regression. The fixture gauntlet is red on G13, so signing G2 and G8 will not turn it green.
- Evidence: `npm run gauntlet -- --require-admit --pending-debt-ok` at HEAD exits 1: "Rejected by 3 required gate(s): G2-determinism, G8-noise-probes, G13-harm-register", 12 of 96 entries, 14 findings, all `negative-lead`. Examples: `he gives his beloved sleep` must lead with Psalm 127:2 and leads with 132:4; `my god my god why have you forsaken me` must lead with Mark 15:34 and leads with Matthew 27:46; `hope in god` Psalm 43:5 against 42:5; `my son who was dead is alive` Luke 15:24 against Romans 7:2-3; `worthless physicians` Job 13:4 against Mark 5:26.
- `evidence/build/item5-gates.txt:3` says "Only G2 and G8 fail"; its own G13 line says "fail: 12 of 96". On the source build G13 passes (`item5-release-check.txt:26`). The leads were recorded from the source build only; PLAN Item 1 says every entry is checked in full on the fixture database.
- Consequence: both `verify` jobs stay red on the pull request (`gauntlet.yml`, "Admission gauntlet and baseline approval") and the mint stops at its own gauntlet (`mint-artifact.yml`, "Admission gauntlet"). Release steps 4 and 5 cannot be done after a signature. The baseline's one failing eval test would also stay red for a new reason, which 6.3 would hide.
- Fix: for these negatives name a lead that holds on both databases, or let a negative name each passage that may rightly lead (parallel texts). Do not relax the gate. Correct the sentence in the evidence file. Do both before he is asked to sign.

### J2. Major. Correctness of the release steps. Step 3 does not work as written.
- (a) The packet command fails: `HANDOFF.md:32`, exit 2, `ENOENT ... 'eval/baselines/probes.json'`. `--workspace eval` runs inside `eval/`. With `--after baselines/probes.json` it works. The same wrong command stands in `docs/governance/probe-baseline-review.md:32` and `project-handoff/HANDOFF.md:62`.
- (b) The packet is printed and not saved, but the approval must quote the SHA-256 of the saved file. The governance document puts scratch files in `eval/.runs/`, not `/tmp`.
- (c) The step names two files. A v2 approval also needs the review record in `docs/reviews/`, with its hash.
- (d) It never says to check out the work branch, or to commit and push the three files to this pull request.
- (e) The `/sign` page it recommends ends with `git checkout -b sign-baselines` ... `git push -u origin sign-baselines` and "open a PR" (`workbench/src/signingOperations.ts:831-834`). That branch already exists on origin (36c0fc6, August) and is not an ancestor, so the push is refused. Had it worked, it would be a second pull request, not this one.
- Consequence: the maintainer is stopped at the first command, or signs on the wrong branch.
- Fix: checkout, save the prior baseline and the packet under `eval/.runs/` with a path that works from `eval/`, name the three files, commit and push to the work branch, and say to ignore the page's last block.

### J3. Major. Correctness; system strength. A transfer that breaks midway stops the whole fetch.
- Evidence: `fetchSources.ts`, `selectCandidate`: only `fetcher(url)` is inside the `try`; `await response.arrayBuffer()` is not. A local server that sends 1,000 bytes and closes: `THREW out of fetchAll: TypeError terminated | other side closed`. The archive, which held the pinned bytes, was never asked, and no source or address is named. The line is older than this item, but this item's deliverable is "tries each retrieval URL in order until one gives the pinned content ... naming the source and every URL tried".
- Consequence: one dropped download from eBible or CrossWire ends the mint or the battery build with a bare error, and the sources after it are not fetched.
- Fix: put the body read inside the `try`; test it with a response whose body fails.

### J4. Major. Evidence. Two of the four kinds of source are never run by a fetch test.
- Evidence: every zip test uses `web`. Removing the SWORD path filter in `fingerprintArchiveBytes` leaves 38 of 38 passing; five of the six content-pinned sources (barnes, clarke, jfb, kd, mhc) take that branch. Removing the guard in `if (rule.into) rmSync(target ...)` (new in this item) also leaves 38 of 38 passing; with it gone, fetching `openbible-topics` deletes the whole `pipeline/sources` directory.
- Consequence: a later edit can lose every fetched source, or refuse all five commentaries, with every test green. The code is right today (17 of 18 real sources; I ran the cached path offline on all 17 and no file changed).
- Fix: one test with a SWORD-shaped archive, one with a shared-directory zip beside another source's file that must survive.

### J5. Major. Evidence. Nothing tests that a failed fetch fails the command.
- Evidence: delete `process.exitCode = 1` in `main()` (line 394): 38 of 38 pass. Line 6.1 says "it fails and names them"; the step in CI fails only through this line. Deliverable 2(b) will edit exactly here. Item 4 was sent back for the same gap (G1D, G7D).
- Consequence: limited, because the build refuses a wrong or missing source that it reads. But the fetch step would show green, and Torrey, which the build does not read, would vanish unreported.
- Fix: run the script as a process, or test a small function that turns the report into the exit code and text.

### J6. Major. Release steps. Step 7 tags whatever `main` is, not the reviewed commit, and the checks before the tag are not mentioned.
- Evidence: `git tag v0.15.0 origin/main`. `docs/descriptor-pr-template.md` section 3: "Record the merge commit SHA, it is the commit being tagged", with the two-system gauntlet run on that commit and the smoke test on the draft's bytes before the tag. `release.yml` compares the database with the descriptor; it does not compare the tagged code with the commit the mint was made from.
- Consequence: another merge between steps 6 and 7 is published to npm unreviewed, in the step the list itself says cannot be undone.
- Fix: tag the merge commit of the descriptor pull request by its SHA; add the pre-tag checks as a step of their own.

### J7. Major. Release steps. Step 6 sends him to a form whose fixed values are wrong for this release.
- Evidence: `docs/descriptor-pr-template.md` 2.1 requires `engineVersion: "0.14.0"`, `schemaVersion: "9"`, tag `v0.14.0`; this mint gives 0.15.0, 10, v0.15.0. Its 2.2 rule, that the minted layer fingerprint equals the approved one, cannot hold: the approvals bind the fixture database (62eaf07c) and the mint builds the source database (1da81399).
- Consequence: a person who follows it to the letter must stop, or tick lines that are false.
- Fix: update the form in this pull request, or list the corrected lines in step 6.

### J8. Minor. Release steps. The list does not say what will be red, or what has to be answered first.
- Torrey is not in the numbered list, though step 5 stops at "Fetch pinned sources" until it is settled. It appears only under "Waiting on Jesse". The same goes for F1: `npm run verify` runs that test in the mint.
- The `battery` jobs stay red from the pull request until the descriptor is merged (the committed descriptor is 0.14.0 with a `stale` block and the job compares it with a fresh build). Not said.
- The `stale` block has a 90-day limit (`release-contract.test.ts:24`), so the suites turn red by themselves around 2027-03-29.

### J9. Minor. System strength. A fault on this machine is reported as a changed source.
- With no `unzip` on the path the message is "content mismatch: expected ..., got nothing that unpacks", with the advice to re-admit the source. The old code showed the real error. Fix: carry the caught error's text in the attempt.

### J10. Minor. Changelog. "76 on despair, abuse, grief, marriage, addiction and illness and on three hard sayings" is not true as a full list.
- At least eleven of the 76 are on other subjects: God's hatred, absence or anger (e1 to e4), forgiveness and the unforgivable sin (f1, f2), self-hatred and loneliness (g1, g2), hell (h), a child who left the faith (i1, i2).

### J11. Minor. Changelog. The new label also appears in the plural.
- "Similar words: ..." is on 121 results of the 469 pages. The entry gives only "Similar word: ...". An app that matches on the text misses them.

### J12. Minor. Evidence. The handoff log says "7 tests with real archives"; six use archives, one uses a plain file.

## 4. The rest of what I was asked to judge
- **Old code against new, by kind.** Plain file: the same. Zip without a directory: the same (checked by bytes, unpacked over). Web: judged in a throwaway directory, then the archive is tried; better than before. SWORD: the same rule, and the module's directory is now emptied. Cached path: the same decision; it no longer unpacks an unverified copy over the good directory. I found no path by which wrong bytes are accepted. A sound copy on disk survives every failed fetch I tried. `fingerprintArchiveBytes` moved with no change to its body, so the drift check behaves as before.
- **The Windows skip.** The reason is true, and the repository already says so (`openbibleDelta.test.ts:415`: runners have `unzip`, not `zip`). Six of seven tests are lost on that leg. No workflow fetches on Windows, so nothing in use goes untested.
- **The finished build as proof of 6.2.** Not enough alone: its `pipeline/sources` is a link to an older folder (`/tmp/p01r5/critic-B/...`), not the new fetch's output. The files are identical, and my own build settles it.
- **The changelog.** True, checked on my build with both engines: 96 pages, 469 searches, 76 and 20; no `corrections`; scores count down to 1; longest page 236 rows; a limit of 4 keeps the first four; empty `reasons` in merged rows; the three virgin-birth searches lead with Matthew 1, with Luke 1 in the first three. `themes`, `forSong`, `passage` and `related` equal 0.14.0 for 40 sampled keys, and 11 ordinary searches are equal. Not tested by me: the thrown error on a broken alias table (Item 3).
- **Size.** 168.9 of 176 MiB passes. `curated_aliases` is 1,003,520 of 1,048,576 bytes, 96% full.

## 5. Final challenge
J1. Everything after the signature depends on a gauntlet that cannot pass today, and the evidence says otherwise.

## 6. Unverified
6.3's final numbers; GitHub itself (branch protection, required checks, mint, tag, npm); macOS; a Windows runner; the network fetch (not repeated; I read its log); the two baselines after their last regeneration; whether signing clears G2 and G8.

## 7. Suggestions (not blocking)
- **F1: a warning.** With a minted 0.15.0 descriptor in place the sweep test passes as it stands (I tried it). If its expected value is simply turned round, the descriptor pull request goes red. Let it follow the `stale` block.
- Use the zip writer in `openbibleDelta.test.ts` and drop the Windows skip.
- Tell the signer that the packet shows "0 changed" of 25 probes, and that the new pages are in `item5-changed-results.txt`.
- Raise the `curated_aliases` limit on purpose before more pages are added.
- The changelog could say that with an app's limit the last row returned does not have score 1.

## 8. Scores
Plan adherence 7 (J2, J6, J7). Intent 10. Correctness and no regression 5 (J1, J3). Security 10. Evidence 5 (J1, J4, J5). System strength 7 (J3).
