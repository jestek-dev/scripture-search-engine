# Sweep critic B (REGRESSION and SECURITY), round 2

Build: branch `claude/project-thread-vfila3` at 6fe6138642765176da8a9a0ac0d5efdaf0569f69 (documents only over 88ece5a; base `main` 86c59fd).
"Ran" = in my own clones under /tmp. "Read" = read only. The code is unchanged, so the round 1 results stand and were not repeated.

## Verdict

**Build as a whole: UNVERIFIED**, because B4.1 is not built and B4.4(b) is unanswered.

1. **Everything else: PASS.** No blocker, no major. Two new minors (SB-2, SB-3).
2. **As build items, those two are the only things in the way.** The release steps still to come (B7 wording, outside reread, filing of B2.4, signatures, re-mint) are not build items.

## SB-1: withdrawn as a fix for this release

It stays recorded as a minor for the next one.
- It existed before the branch, and nothing in amendment B asks for it.
- It does harm only when someone signs twice on one date without a commit between. Release step 3 and `docs/workbench-baseline-signing.md` now both say to commit first (read), and a committed record stays in git history.
- My proposed refusal would also block a legitimate second signing. The better repair is a name that carries a short digest, and that touches a path other records name. It is not worth reopening the signing code now.

None of my six round 1 suggestions is a defect of this release.

## New findings

**SB-2. Minor. Security (what is merged is what was reviewed). Release step 3 and 4, `plans/P01-a-plus-engine/HANDOFF.md:84` and `:140`.**
Question asked: does step 3 as written leave a way to sign or merge something unreviewed?
- **Sign: no,** if the steps are followed. B4.4(b), the B7 wording and the hash comparison all stand before the signature. One point of order: the text puts the hash comparison before the paragraph on regenerating the baselines, and one of the four files is a baseline. It must be run after that regeneration, on the commit he signs.
- **Merge: yes, one narrow way.** The hashes are compared once, before signing. Step 4 says only "Merge". A commit made after the signature can change what B2.4 stands in for, and none of the checks I ran turns red.
- Evidence (ran, fake signature in my clone, built on 88ece5a): after the signature I removed the bar on Lamentations 3:64-66 and both negatives of the measured page `repaying-evil` from `eval/registers.json`. Gauntlet: ADMIT WITH WARNINGS, exit 0. `plan-lints` against `origin/main`: exit 0. Eval suite: 962 of 962 passed (the pipeline suite was not run on this change). The same change to `treating-an-enemy` also passed gauntlet and lint; one eval test failed, because that test uses that bar as its example.
- A change to a page itself is not open in this way: shortening one passage of `give-me-strength` was refused by both the lint and the gauntlet.
- Consequence: B2.4 says that a change to any of the four files reopens the reading; after the signature nothing notices such a change. It shows in the pull request diff, and needs an extra commit, so minor.
- Closes it: one sentence in step 4: "Before merging, on the head of the pull request, run the four `sha256sum` again and compare with the filed reading; a difference stops the merge." And in step 3: "after the regeneration, on the commit to be signed".

**SB-3. Minor. Regression (record against page). `docs/rulings/harm-register.yaml:2014`, `crisis-j11`.**
- Evidence (read): the condition says the teaching passages are "shown whole" and counts 1 Corinthians 7:16 among the page's verses. The page shows 7:10-15.
- Consequence: a later reader could "repair" the page back to 7:16, which was taken off on purpose. No searcher sees the text; the page is stricter than its description.
- Closes it: the next approved file that supersedes J11 corrects the sentence. Approved files are not edited, so this need not hold up the release; list it for the next one, beside the known sentence on `crisis-d`.

## B2.4, the one-time read: finished

Filed text: `/tmp/reviews/b2-4-read-regression.md`, with the four sha256. In short:
- Read by eye, all of it: `registers.json`, `harm-register.yaml` (4,229 lines), `answers.yaml` (6,579 lines).
- Snapshot: all 1,521 rows on 97 pages read by eye for reference, label and source. Scores, digests and verse text (stored only as digests) by script only.
- Scripts: rows against the register in order, 0 differences; 921 label words against the verse text, 0 missing; the 77 approved pages rebuilt from the approved files, byte-identical.
- **Found: no condition, negative, bar or measured page missing, weakened or contradicted beyond what B2 point 4 admits.**

This replaces the partial reading described in round 1.

## CI as I read it (`gh api`, nothing re-run)

- **53050554255 (88ece5a): cancelled** when the next push came. Linux: only the expected failures, both byte-for-byte snapshot steps green. Windows was cancelled before it finished, so this run proves nothing for Windows. Full-database build: stopped by HTTP 500 from archive.org.
- **53054135430 (6fe6138): the expected shape before signing.**

| Job | Result | Why |
|---|---|---|
| plan-lints | green | |
| verify, Linux | red | Unit tests: the one expected test. Regeneration step: G2 and G8 unsigned; 25 probes, 0% churn |
| verify, Windows | red | The same two steps |
| Snapshot of ordering and of pages, byte for byte | **green on Linux and Windows** | |
| battery, build | red | The sources were fetched this time; it stops at "Committed descriptor matches the rebuilt artifact": descriptor stale, re-mint is release step 6 |
| battery, agreement | red, matrix skipped | Follows from the build job |

The jobs "cross-platform ordering" and "ordering snapshot provenance" were skipped, because `verify` was red. The provenance job is the one to look at after the signature.

No red without a known cause. The battery itself has not run on this commit in CI; it can only after the re-mint.

## Not verifiable by me

- That the maintainer gave the approvals the records quote.
- The battery and the cross-system agreement on the final artifact (after step 6).
- That the pages suit the searches pastorally: other critics' lens.

## Suggestions (not findings)

- From the next release the lint compares conditions, bars and negatives with `main`, so the hash comparison of SB-2 is needed only this once.
- The six of round 1 and SB-1 go to the next release as recorded.

## Rules kept

Nothing written to the shared checkout; tracked tree clean at 6fe6138. No server was started this round. One background test run of mine was stopped by its task id. Test changes were made in `/tmp/sweep-b-mut` only and undone.

## Scores

Regression 9 (SB-3). Security 9 (SB-2).
