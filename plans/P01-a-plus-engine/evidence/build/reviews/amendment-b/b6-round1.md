# B6 critic, round 1. Commit b8e1d55 (item commit 5727906), base 86c59fd. Tier High

## 1. Verdict: NOT PASS
No blocker, 2 majors, 5 minors. The straight path for this release works end to end. The page can still sign a packet it never showed, and it silently falls back to case 1, with a false sentence, when it cannot establish what main holds.

## 2. "Done when" and "Critic focus"
| Line | Result | Proof (all run by me) |
|---|---|---|
| Tests for the three cases | met | `npx vitest run test/signingOperations.test.ts`: 17 passed (17). Mutations: record names the last signed file = 1 test fails; unsigned movement dropped = 2 fail; notes check removed = 1 fails |
| Cases 2 and 3: packet digest matches the approval, and priorProvenance is what CI accepts | met | CI's own provenance script, cut from gauntlet.yml, run on what the code wrote in throwaway repositories: exit 0 in case 2 and case 3. Also on a throwaway clone of the real branch: script exit 0, then `npm run gauntlet` exit 0, ADMIT WITH WARNINGS, G2 pass, G8 pass |
| Dry run prints the same digest as an independent run on 86c59fd | met | Both dafb7ad19050007159b3c04b0b336325eb53db505e5fe33d9e5bedff98182dce. JSON identical to the committed evidence. Unsigned packet reproduced independently: 0b41f7533ad6a94fa644af6c68390cb8c9ed698b952471e8d26ce11f2d0099f8 |
| Script deleted, nothing rewritten after signing | met | prior-provenance.mjs absent; remaining mentions are history |
| Focus: no path where the approval names one earlier baseline and the packet another | NOT met | The approval agrees with the digest it quotes in every state tried. It does not always agree with the packet the page showed: B6-C1 |
| Focus: usual train untouched | met | Old (86c59fd) and new code run side by side on the real branch with origin/main = HEAD: packet result and preview files byte-equal. No existing test expectation changed (the only removed line is an import). trainStages.ts does not call the signing code |
| Focus: unsigned movement always shown | NOT met | B6-C2; also B6-C3 |

## 3. Defects

### B6-C1. The page can sign a packet the reviewer was never shown. Major. Correctness, intent
- Where: `preview()` resolves the priors again and nothing compares the result with the packet generated in step 2. sign.html:547 keeps only `packetGenerated = true`; sign.html:610 sends the form without the digest shown. `confirmDigest` covers preview to write only. The comment "The same resolution the packet step showed" is therefore not guaranteed.
- New here: the earlier baseline now depends on `origin/main`, which `git fetch` moves without touching the tree, and the page itself tells the reviewer to fetch.
- Reproduced in Chromium on the real page and a throwaway clone of this branch, with origin/main stale at 1acf565 (what fetching only the work branch leaves):
  1. Step 2 showed case 2, packet 7bc88926..., earlier blob 9f77e571, no unsigned movement.
  2. origin/main moved to 86c59fd, no reload.
  3. Preview refused and printed digest 0b41f753..., for a packet that was never on the page.
  4. With that digest pasted into the notes, "Write these three files" was offered with reviewPacketSha256 dafb7ad1... and earlier blob ca3bee39.
  5. Step 2 still said the approval "will quote" 7bc88926....
- Same result with no refusal at all in throwaway repositories: main holds a newer signed baseline (shown 3829d30f, recorded b1850f73); branch merged between the steps, case 3 becoming case 1 with plain notes (shown b1850f73, recorded 3829d30f); baseline regenerated between the steps (shown b1850f73, recorded d24ca425). CI's script accepted all three.
- Consequence: the reviewer attests to a packet they did not read, and no gate can tell. This is the fault B6 exists to remove, reached another way.
- Fix: the page sends the digests it showed (main packet, plus the unsigned packet and both earlier blobs, so an ordering-only change is caught). preview() and write() refuse with a named error if any differs, and the page asks for step 2 again. Add a test that moves origin/main between reviewPacket() and preview().

### B6-C2. When main's file cannot be established, the code silently takes case 1 and the page says "main already holds this file". Major. Correctness, evidence
- Where: signingOperations.ts:635 (any checkout without a remote named exactly `origin`), :690 (`atBase === null`), and `documentAt`, which turns every git or JSON failure into null. False sentence: sign.html:485.
- Reproduced:
  - Remote named `github` only, main unsigned: case 1/1, no unsigned movement shown, note says "there is no main to have moved". Once origin/main is known, CI's script fails: "priorProvenance.snapshotGitBlobSha1 7749ded9... does not name the actual merge-base blob b18d659f...". The doc promises this fallback only for "a checkout with no remote at all".
  - Merge-base probe blob unreadable (object removed, standing in for a partial clone or damaged store): probes case 1, ordering case 3. The probe record names the last signed file, not main's; the unsigned probe movement is not shown and the notes check is skipped. CI's script passes, because it reads the ordering approval only.
  - Baseline absent at the merge base: case 1, non-null prior. CI's script fails: "Bootstrap snapshot (none at merge-base) must carry priorProvenance null."
- No test covers any of this: changing either branch to a refusal leaves 17 of 17 green.
- Consequence: a wrong record, or a red check after signing, with a false statement on the page. "A gate that cannot run must not report pass" applies.
- Fix: case 1 only when the merge-base file was read and equals the current one, or when `git remote` is empty. Refuse a non-empty remote list without origin/main. Separate "absent at that commit" from "could not be read"; refuse the second, and refuse or handle as bootstrap the first. Give the no-remote state its own sentence. Test each.

### B6-C3. An approval that binds main's digest but the wrong engine identity gives an empty "unsigned movement". Minor. Correctness
- Where: signingOperations.ts:703-712. `signed` is false on the engine mismatch, but the search for the last signed file then uses that same digest and finds main's own file.
- Reproduced: unsigned probe movement d4192024 -> d4192024, so the real movement (from b0f1779c) is not shown, and the reviewer must name an empty packet's digest. Needs a malformed approval on main, which G8 rejects; hence minor.
- Fix: refuse if the last signed file found is the merge-base file.

### B6-C4. The second packet tells the reviewer to bind the wrong values. Minor. Intent
- The unsigned packet is shown whole, including "The approval must bind exactly these values", with main's baselineSha256 965436b9.... The approval binds c7514285.... The page shows both sections and nothing says the second does not apply.
- Fix: one line above the second packet saying its "must bind" section does not apply to this signature. Do not alter the packet text, or its digest stops being reproducible.

### B6-C5. Wrong refusal text in a shallow clone. Minor. System strength
- Depth-1 clone with origin/main present and no common ancestor: "origin/main is not known in this checkout ... Run `git fetch origin main`". It is known, and that command does not deepen the clone.
- Where: one catch covers both `rev-parse` and `merge-base` (message at :649). Fix: separate message naming `git fetch --unshallow`.

### B6-C6. Older descriptions now contradict the new rule. Minor. Correctness
- docs/workbench-baseline-signing.md:22 (prior found by the committed approval's digest) and :46 (priorProvenance "chained automatically from the committed approvals' own bindings"); signingOperations.ts header discipline 4 (:30-33) and the reviewPacket() comment (:774). True for case 1 only.

### B6-C7. Ordering-only unsigned movement is untested, and the doc overstates it. Minor. Evidence
- Probes case 2, ordering case 3: the movement is shown, but preview accepts notes that name nothing. That fits the amendment, which gives only the probe packet a digest. The doc (:91-93) says of case 3 without qualification that the notes must name the digest or the preview is refused. The one mixed test covers probes-only and stops before preview and write.
- Fix: state the exception in the doc; test ordering-only through write.

## 4. Final challenge
Strongest remaining shortfall: B6-C1.

## 5. Unverified and open release checks
- CI's job itself was not run on GitHub; I ran its script text locally.
- Whole workbench and eval suites not run, as instructed.
- Jesse's real signature and the outside reread remain open release steps.

Held up when attacked: dirty tree with uncommitted baselines, detached HEAD, origin/main ahead of the merge base, HEAD equal to origin/main, v1 approval at the merge base, approval missing at the merge base but present in the tree (last signed file still found), last signed file not in history (refused, not dropped). No script error in the browser in cases 2 and 3; I found no null field sign.html would throw on.

## 6. Suggestions (never blocking)
- Show when the baseline at the tip of origin/main differs from the one at the merge base.
- Delete a leftover signing-unsigned-movement-packet.md when the case is no longer 3.

## 7. Scores
Plan adherence 7. Intent 7. Correctness 7. Security 10. Evidence 7. System strength 9. Visual n/a (not judged).

## Commands run
- Worktree /tmp/crit-b6 at b8e1d55: both `npm ci`; the B6 test file (17 passed); `npm run build:engine`; `npm run typecheck` (exit 0). Before the engine was built, typecheck and the dry run failed on a missing engine module: setup order, not a defect.
- signing-dry-run.mts; `npm run review-packet` for 86c59fd -> current and for 9f77e571 -> 86c59fd; sha256sum of all four packets (two matching pairs).
- A scratch test with 16 throwaway-repository states, then five mutations of signingOperations.ts, each restored.
- Throwaway clone /tmp/b6-clone: real write with an obviously fake reviewer, CI's script, full gauntlet, page on port 8811 driven by Chromium (stopped by process id; write button not pressed), old-against-new comparison.
- Worktree and clone removed. No product file changed, nothing committed or pushed.
