# Sweep critic B, round 3: f7df854 (REGRESSION and SECURITY; range a88235e..f7df854)

## Verdict: PASS apart from F1 and Torrey
SB6 and SB7 are both closed. I found no blocker, no major and one new minor, SB8, which is one wrong sentence in the log. F1 keeps line 6.3 open, so the build as a whole cannot be called finished until the maintainer answers.

Windows and Linux both finished on f7df854, and I read both logs. You have nothing left to send me.

## Points from round 2

| ID | State | Evidence |
|---|---|---|
| SB6 | **Closed** | On Windows the step installed `unzip-6.0-7` through MSYS2, with its keyring check, and found `C:\msys64\usr\bin\unzip.exe`. That folder is last on the path. The pipeline suite there now gives 536 passed, 4 skipped, 0 failed; at a88235e ten failed. |
| SB7 | **Closed** | See the timings and the sameness checks below. |
| Browser workflow skipped after a red suite | **Closed** | It ran and is green on both systems (1.8 and 1.6 min). |
| No lint test for a wrong range | **Closed** | The mutation that survived in round 2 now fails one test. |
| Red `battery` job missing from the pull request text | **Closed** | It is named there, with the right reasons. |
| SB1 to SB5 | Still closed | The only change that touches any of them is the added lint test. |

**CI on f7df854.** On each system exactly two tests fail, and they are the two that release step 2 names:
- `gauntlet-machine-report` now fails on its verdict (`REJECT`) on Windows too, no longer on a timeout.
- `megaSweepWorkflow` is F1.
- `Ordering snapshot updated` is in both logs, and the byte comparison is green on both.

## SB7: speed

| Measured | a88235e | f7df854 |
|---|---|---|
| Fixture build, here | 26.6 s | 7.7 s |
| `npm run gauntlet`, here | 52–54 s | 29 s |
| Unit tests, Linux CI | 30.2 min | 16.1 min |
| Unit tests, Windows CI | 46.1 min | 21.6 min |
| The Windows test with the 60 s limit | timed out | 43.5 s in all |
| The Windows test with the 30 s limit | 29.3 s | 8.6 s |

No time limit was changed.

## SB7: is the output the same?
I wrote my own comparison, separate from yours, with the old importer beside the new one in my clone. It compares the whole result as text: rows, messages and their order, and page counts.

- **Real pages:** identical, 4,567 rows.
- **By reading:** `formsLike` groups words by the same family names that `sameWord` compares, so the two agree for any word. Verses come back in text order, so messages keep their order.
- **45 damaged copies of pages and text:** identical, with 484,328 refusals of about 510 kinds. The damage covered:
  - straight and curly apostrophes, and accents;
  - forms of several words, and forms no verse holds;
  - repeated words, and doubled forms;
  - keys cut from verse text;
  - switched page modes;
  - verses in shuffled order.
- **One real difference, which cannot matter today.** In a separate run of 41 copies, 6 differed. The five I looked at closely all had an empty word form on the page, and I had also planted verses with no text. The old code matched those two and the new code does not. With no textless verses, as in the 45 copies above, nothing differs. Both versions refuse an empty form anyway, and the corpus has no textless verse.
- **Release database:** rebuilt from sources with the new importer and the same build time, it is byte-identical to `bd799862…`.
- **Fixture database:** `d9e33f94…`, as you state.

## The workflow changes
- **`steps.engine.outcome == 'success'`** closes the false green seen at a9ad039. If the unzip step, an install or the build fails, the outcome is not `success`, and all three later steps are skipped. After a red suite they still run, as CI shows.
- **Security:** the new step uses no secret and no untrusted text, and the job token is read-only. The package comes through MSYS2's own signature check.
- **Other Windows jobs:** neither the `battery` leg nor `mega-sweep.yml` calls `unzip`.

## New defect
**SB8, minor (record).** The HANDOFF entry of 07:00 says "two builds never have the same sha256, and `bd799862…` names one build, not the data".
- **Evidence:** I built the same bytes again from the new code by passing `--built-at 2026-12-30T10:00:31.333Z`. `gauntlet.yml` relies on exactly this ("same sources + same declared build time => identical bytes").
- **Consequence:** a reader would think the release bytes cannot be reproduced, which is the opposite of what the descriptor check proves.
- **Fix:** say "two builds with different build times". You can add that `bd799862…` was reproduced with the new importer, so the evidence filed under it still stands.

## Suggestions (not blocking)
- Release step 2 calls a step `Gauntlet`. Its real name is `Admission gauntlet and baseline approval`.
- `pacman -S` uses the image's own package list. If the mirror drops that version, the step fails loudly and `verify` goes red. A note beside the step would save someone a search.

## Tests I ran
- 119 eval tests and 180 pipeline tests in the affected files: all pass.
- Pipeline type check: clean.
- Fixture gauntlet: only G2 and G8 fail.

## Final challenge
The strongest case against passing is that the importer was rewritten after the pages were approved, so any slip would change what people see. The byte-identical release database answers that for the real data, and the 45 damaged copies answer it for the refusals.

## Scores
Plan 9 (F1 open) · intent 10 · correctness 10 · security 10 · evidence 9 (SB8) · strength 9

## Not checked
- `cross-platform ordering`, `ordering snapshot provenance`, the full `battery` job and a mint. None can run before the maintainer acts.
- Whole suites here; I read them from CI.
- Search parity again, because no engine code changed and the database is byte-identical.
- Whether the passages are right, and the two newly filed readings; those are the other critic's part.

I changed nothing in the main checkout. Logs: `/tmp/sweep-b/logs/w3.log` (Windows) and `/tmp/sweep-b/logs/u3.log` (Linux).
