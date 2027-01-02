# Item 6, rounds 6 and 7 (deliverable 2, option (b): the lost Torrey file)

## Round 6. Commit d490ccb (local branch torrey-local, not pushed). Verdict: PASS, if the maintainer says yes

No blockers or majors. Four minors. Line 6.4 stays RELEASE.

**Checked**
- A removed build input still stops the fetch. Letting the mark excuse a build input fails one test; letting an unmarked source be excused fails two. The build also stops by itself on any missing file.
- Other readers of manifests: the manifest fingerprint uses ids and checksums only; the attribution text does not change through the new field; the gauntlet completes in a clean copy with only G2 and G8 failing.
- The record: 404 seen again on 2026-12-30 at the pinned address, on `main` and on `HEAD`. The 311 topics do come from that file (`docs/research/2026-08-06-torrey-miller-topical-concordance.md`, `build_dataset.py`).
- The gauntlet that did not finish, and two extra eval failures, came from linked `node_modules` in the /tmp/torrey worktree (EISDIR), not from the change. Clean copy: `fixed-page-scripts` 31 of 31, `gauntlet-machine-report` 15 of 16, the one being the standing failure.

**Defects (all minor)**
- **J20.** The record left out the Actions cache, the first place PLAN.md names (deliverable 2 (a), and what the maintainer is asked, 3). CI logs settle it: run 33930756095 (2026-09-04) skipped its fetch, so a cache existed; run 39505065664 (2026-10-20) says "Cache not found". That run still downloaded Torrey, but its fetch step failed, so it saved nothing.
- **J21.** Nothing tested the guard in `readVerified`: with `tsk-text` off the list, or with the guard removed, 82 of 82 tests in three files still passed. Small harm, since the build stops on a missing file anyway.
- **J22.** Sentences that become untrue with the change: HANDOFF.md header and release steps, the audit prompt, and gate G1's "every checksum names a retrievable file".
- **J23.** Not from this change: `docs/ATTRIBUTIONS.md` had not been regenerated after the page manifest was added.

**Suggestion.** The weekly check in `sources.yml` stays red for Torrey, so the next lost source would not stand out. Tell the maintainer.

**Scores.** Plan 10, intent 10, correctness 10, security 10, evidence 9, system strength 9.

**Not checked.** The full fetch and the two full builds (the builder's results were relied on); the live Actions cache list, which the environment refuses.

---

## Round 7. Commit aebafbf (code 33dd42d, records aebafbf; also 7c92cf3, 85020c6, 75f36b9). Verdict: PASS. Line 6.4 is not shown yet

No blockers or majors. One new minor, J24.

**Round 6 defects**
| ID | State | Checked how |
|---|---|---|
| J20 | Fixed | The record names the cache and the date it was gone; it agrees with the two runs. |
| J21 | Fixed | Both round 6 breaks now fail the new test. So does a new `readVerified` call whose id is a variable. 96 of 96 tests in four files; type check 0 in `pipeline` and `eval`. |
| J22 | Fixed | Header, release steps and audit prompt read. G1 prints "every checksum names a file; recorded as removed upstream, no copy held: torrey". The gauntlet fails only in G2 and G8. |
| J23 | Fixed | The generator run again changes nothing. |

**The claim "all 21,002 references are in the 1897 book": it holds. Nothing is counted as found that is not.**
- The script was run again on copies whose checksums match PROVENANCE.md: 20,881 + 117 + 4, none missing.
- It looks only for the same topic. A stricter check of my own asked for the reference in a line with the same wording, under the same topic, with exact verses: 20,996 of 21,002.
- The other six were read one by one. Obadiah 3 (Proud) is marked up as Obadiah 1:3 in that very line, and the scan prints "Oba. 3". Obadiah 7, Philippians 3:2, 2 Samuel 2:4, 1 Kings 2:11 and Leviticus 22:18 stand in the scan, in the right place.
- Whole-chapter entries in CCEL's copy, which could hide a wrong verse, carried only 1 Kings 2:11, which the scan prints.
- The one-chapter rule searches the whole book, not the topic. Limited to the topic, the counts are the same.
- The 300 theme passages that cite Torrey: each covers a verse in the data. Confirmed.
- One limit to know: CCEL's text is the parent of the lost file (PROVENANCE.md: the same doubled headings), so it is a second copy and not an independent witness. The scan is independent, and only the hand-checked entries were held against it. The manifest's words, "other copies of the 1897 book", are true.

**New defect**
- **J24 (minor). One dropped connection stops the fetch, and CI then gives the wrong advice.** Run 52905483211 on aebafbf: `Fetch pinned sources` failed. Torrey did what it should ("not found (recorded as removed upstream; the build does not read it)"). `kd` failed: `https://www.crosswire.org/.../KD.zip: unreachable (fetch failed)`. The address answered from here minutes later. There is no second try, and the step ends with "sources unfetchable — re-pin required", which is not true of a dropped connection. The mint has the same fetch, so a release can stop on it. It stops safely, and running it again is enough.
  Fix: try an unreachable address a second time after a short wait, or at least say in release steps 2 and 5 that "unreachable" means run the job again. The behaviour is older than this change.

**Done when**
| # | State |
|---|---|
| 6.1, 6.2, 6.3 | Met. |
| 6.4 | The choice is made. "The fetch step is green in CI" is not shown: red in run 52905483211, through `kd`. Run the battery build again. RELEASE. |
| 6.5 | Open, RELEASE. |

**Scores.** Plan 10, intent 10, correctness 10, security 10, evidence 10, system strength 9 (J24).

**Suggestions.** Let `printed()` in the check script look only at the topic's own lines. Say in the script's header that CCEL's text is the parent of the lost file.

**Not checked.** Whole suites; `verify` in run 52905483211, still running; the full builds; the nine Torrey warrants in `answers.yaml` one by one.
