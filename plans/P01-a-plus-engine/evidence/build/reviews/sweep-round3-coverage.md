# Final sweep, round 3, critic A: coverage, consistency, top-tier result

Commit f7df854, range a88235e..f7df854. **Verdict for this part: PASS apart from F1 and Torrey.** No blocker, no major, 2 new minors, both in the wording of `HANDOFF.md`. With F1 open, line 6.3 is still not met, so the build as a whole cannot be called passed yet. The repository is unchanged.

## CI finished while I was reviewing
Run 52746243110 is on f7df854 itself. Both `verify` jobs ended. I read their logs.

| | Linux | Windows |
|---|---|---|
| Failed tests | 2, the known ones | 2, the same ones |
| `gauntlet-machine-report` | fails on its verdict (REJECT) | the same; no time-out any more |
| `megaSweepWorkflow` | fails (F1) | the same |
| Fetch tests | pass | pass; `unzip` comes from `C:\msys64\usr\bin` |
| Browser workflow | ran after the red suite, 156 passed | the same, 156 passed |
| `Ordering snapshot updated` in the log | yes | yes |
| Snapshot matches byte for byte | green | green |

- The proof I listed as unseen in round 2 now exists on this commit: Windows and Linux both regenerate the committed ordering snapshot.
- `plan-lints` is green.
- `battery` stopped at the Torrey download (404), as release step 2 says.

## Earlier findings

| ID | State | How I checked |
|---|---|---|
| SA1 remainder | **Closed** | `engine/CHANGELOG.md` now says that ordinary wordings remain, names one, and gives the real reasons. The wrong statement about the engine is gone. The log corrects its own earlier entry. The totals are unchanged and right. |
| SA2 to SA7 | Closed in round 2 | Nothing in this range undoes them. The pull request's text now also explains the red `battery` job. |
| SA8 | **Closed** | Both readings are filed and end in PASS. They cover the 28 searches, the 29th, Romans 6:1-2, the five refusals and the six `replacesTheme` lines. The tenth openly corrects a mistake in the ninth. |
| SA9 | **Closed** | The browser step runs after a red suite on both systems (above). Step 2 now says that the gauntlet step is skipped. |
| SA10 | **Closed** | Item 5's line names 3c7844e and both readings. |

## The pages, after the faster importer
- Nothing changed in `ontology/`, `eval/registers.json`, `docs/`, the baselines or `engine/src`.
- I ran all 498 searches on the new `rows.db` (sha256 86b72116…): 96 pages, 4,567 rows. The text of every page, with its reasons, is identical to the round 2 build.
- `answers.yaml`, the register and the engine still agree row for row, with 150 negatives.
- I read the importer change. Its new word index groups words by the same rule as the old comparison (`sameWord`), and its verse lookup still checks the whole phrase.
- 180 tests in the two page test files and the fetch test file pass here. `plan-lints` against 86c59fd passes.

## New defects

**SA11. Minor. Release step 2: one red step is not announced, and one is misnamed.**
- **Evidence:** on both systems `Regenerate ordering snapshot on this OS` is shown as failed, because the gauntlet it runs ends in REJECT until the signatures. Step 2 (`HANDOFF.md:40`) asks the reader to find a line in that step's log, but does not say the step is red. It then says "Any other red is settled first". It also calls a step `Gauntlet`; the name on GitHub is `Admission gauntlet and baseline approval`.
- **Consequence:** a maintainer who is not a developer, following the text word by word, stops at a red mark that is expected.
- **Fix:** add "that step is itself red until the signatures; only its log line counts", and use the real step name.

**SA12. Minor. Record: the log says something about database checksums that is not true.**
- **Evidence:** the entry of 07:00 says "two builds never have the same sha256". They do when the build time is given: `pipeline/src/buildArtifact.ts` documents `--built-at` for exactly this, and `gauntlet.yml:504` relies on it. The other critic's round 2 review, filed beside it, reports a byte-identical rebuild (`bd799862…`).
- **Consequence:** two filed records contradict each other, and a reader may conclude that a published database cannot be checked by rebuilding it.
- **Fix:** say "two builds have the same sha256 only when they are given the same build time (`--built-at`)".

Neither needs a new build, new baselines or another reading of the pages.

## Final challenge
The strongest remaining shortfall is the one the maintainer is already told about: a near wording that is not registered can still show the harmful verse. It is stated in numbers in the changelog, the pull request and the audit prompt. It does not meet the definition of a major. Apart from the two cards, I find nothing in my part that should hold the release steps back.

## Suggestions (not blocking)
- One line of the changelog's near-wordings paragraph runs far past the width of the others. Re-wrap it.
- When the page table's limit is next raised, take the ordinary wordings that round 2 listed.

## Scores
Coverage 10, consistency 9, top-tier result 9.

## Not checked
- Whole suites here; I read their CI results.
- The old importer beside the new one. I compared the resulting pages, and took the refusal counts and the table-by-table comparison from the log.
- `cross-platform ordering (G2)` and `ordering snapshot provenance`, which cannot run until `verify` is green.
- Regression and security, which are the other critic's.
- The mint, the tag, npm and the smoke test on the draft's own bytes.
- What the maintainer has in fact been told.
