# P01 build handoff: rev 5, Release A

**Plan:** `plans/P01-a-plus-engine/PLAN.md`, rev 5, approved by Jesse on 2026-12-29 at 16:52 Eastern (decision card in the project thread), plan folder at commit `898df29`.
**Work branch:** `claude/project-thread-vfila3`. **Base:** `main` at `86c59fd`.
His approval covers the plan, clause 6.2c with the sentences for 6.3 and 6.4, the result labels, and the three listed changes to tests' expected values (summary document, "What you are asked to approve", items 1 to 3).

| Item | Tier | Status |
|---|---|---|
| 1. Harm register and gate G13 | High | PASSED (round 3, c6cc20d) |
| 2. Schema 10: page rows | High | PASSED (round 4, 850b361), and again on the final words (8894ed9) |
| 3. The page paths in the engine | High | PASSED (round of 32a9fad, after Jesse's yes to F1) |
| 4. The release database decides | High | PASSED (round 3, 1c1c596) |
| 5. The rows | High | PASSED (round 2, 912dde3); 29 searches and Romans 6:1-2 added since (3c7844e), and the pages passed their ninth and tenth readings |
| 6. The fetch, and release preparation | High | PASSED (round 8, 588dee0), with Torrey as Jesse decided on 2026-12-31 |
| Final sweep | | Round 3 (f7df854): both critics pass, but for F1 and Torrey. Both are closed since. Round 4 (aebafbf) and round 5 (588dee0): **both critics PASS on the same commit** |

**Amendment B (the fixes after the two outside audits; `AMENDMENT-B.md`: rev 1 approved by Jesse 2026-12-31 12:23 Eastern; rev 2 approved by him 2026-12-31 22:30 Eastern):**

| Item | Tier | Status |
|---|---|---|
| B0. The pages (P02's second freeze 17416f8 and third freeze 81a071a) | data | BUILT (391b594; third freeze db44e06); second reader PASS round 2 (28d6d8e, c22076e), round 3 (b8b6b4a) and round 4 on the declarations (db44e06); the third freeze's script and rows read by the B2 and B4 critics in round 2 |
| B1. Page gate compares the whole result | High | PASSED (round 3, 12a3fa0): B1-C6 (round 2's blocker: my fix for C5 left the CI regeneration step red on every run) fixed in 551ebcb and seen in CI run 53045244842 on both systems. Open RELEASE check: the cross-leg job, which first runs after the signatures |
| B2. Lint on an approved page | High | PASSED (round 2, 6c83e93; round 3, 12a3fa0). The part of B2-C8 not taken is not held as a defect by the critic. One new minor in round 3, B2-C9 (the reading record could name itself as the reading), fixed after 12a3fa0 |
| B3. Result limit | Normal | PASSED (round 1, b8e1d55; round 2, 6c83e93); one new minor (changelog wording) fixed |
| B4. Labels | High | PASSED (round 4, 297d610). B4-C3 open, accepted for this release |
| B5. Damaged release database refused | Low | PASSED (round 1, b8e1d55; rechecked round 2, 6c83e93, on a full database) |
| B6. Signing page | High | PASSED (round 2, 6c83e93; round 3, 12a3fa0: no finding open) |
| B7. Who signs this release | Low | PASSED (round 1; unchanged in round 2); Jesse approved the wording on 2026-12-31, 22:30 Eastern |
| B8. Release steps | Low | PASSED (round 2, 6c83e93); its four minors fixed |
| Amendment B itself, revision 2 | | APPROVED by Jesse, 2026-12-31, 22:30 Eastern ("1. Yes / 2. Sure / 3. Yes, I can sign myself"). Plan critic: PASS as text, rounds 5 and 6 |
| Sweep of amendment B | | Round 1 (88ece5a): both fresh critics PASS everything that is built; no blocker, no major; nine minors: six fixed, SA-7 accepted unchanged, SA-8 for Jesse's ears, SB-1 (a second signing on one date) recorded and then withdrawn by its critic as a fix for this release. Round 2 (6fe6138): both PASS again; both finished B2.4's one-time read; four more minors (SA-9, SA-10, SB-2 fixed; SB-3 is the approved file's wording and goes to P02's next freeze). Round 3 (bdd4bd0): **both PASS everything that is built, nothing open but SB-3 and one wording minor (SA-11, fixed)**. Scores: coverage 9, consistency 9, result 9; regression 9, security 10. **Round 4 (6e78d8f, with B4.1 built and B4.4(b) approved): both PASS for the whole build,** three record minors (SA-12, SA-13, SB-4), fixed |

**Open RELEASE proofs:** 1.6 (`plan-lints` required on main), 4.3 (a mint run), 5.5 (outside audit of the rows, before Jesse signs), 6.5 (sign, merge, mint, tag); from amendment B: B1.3 (the cross-leg job, which first runs after the signatures), B2.4 (the four hashes of the one-time read match at the commit he signs). 2.7, 3.7 and 5.4b were answered by Jesse (`AMENDMENT-A.md`).

**Waiting on Jesse. Both decision cards are answered; the rest is asked in the closing report:**
1. ~~A fourth test change (F1).~~ **Answered yes** on 2026-12-30, 10:02 Eastern, and made.
2. ~~Torrey: record the file as lost and let the fetch report it instead of stopping on it.~~ **Answered yes** on 2026-12-31, 00:00 Eastern, and made.
3. ~~Who signs (release step 3).~~ He does.
4. E26: the label `Similar words` on two verses of `hopeless` that hold "hope will not be cut off" (Proverbs 23:17-18 and 24:13-14). They say the reverse. A label of their own needs his yes.
5. S4: the pending fixture `assurance-forgiveness-query` now passes. Counting it as active changes a test's expectation, so it is his.
6. ~~Isaiah 54:4-6 for `crisis-j1` and `crisis-j3`.~~ Overtaken by amendment B: P02's second freeze carries 54:4-6, and both pages show it in this release.
7. What he must be told by name: the thirteen points at the end of `evidence/build/reviews/item5-eighth-reading.md`; Luke 10:19-20 on `crisis-w-being-hurt`; that `crisis-k2` and `crisis-j8` rest partly on the theme Sexual purity, and take no side on what is held; the 55 verses left off and who chose them; and that his rule was written into `docs/DOCTRINAL-BASIS.md` 6.2c and 6.3 (`AMENDMENT-A.md`).
8. How often a near wording still misses its page (`engine/CHANGELOG.md`, 0.15.0). The crisis ones are with the P02 thread.
9. The page table holds 1,040,384 of its 1,048,576 bytes (`eval/budgets.json`). The next page needs a larger limit.

**Since amendment B, answered by Jesse on 2026-12-31:** at 22:30 Eastern, yes to (a) the one test value for the Torrey wording (B4.1), (b) Titus 2:11-14 on `crisis-w-addiction` and `crisis-w-alcoholism` (B4.4(b)), (c) the wording of the signing exception (B7). Earlier, in the P02 thread, 15:07 Eastern, on searches about leaving or divorcing a violent spouse: "Only four now, no limit change". The four are on page D (third freeze, db44e06); the other 108 wait for the next release; the limit in `eval/budgets.json` is unchanged. **To be told plainly in the closing report, not asked:** Proverbs 27:12 on page D also shows on these four searches, and P02 rewords the page's record note in its next freeze (R4-1); answer 7 was narrowed to `giving up` after the text he approved, so some verses stay on single-word pages that the approved text would have taken off (A31); the changed test setups (B1-D1, B1-D2, B2-D1, B2-D2, B0-D1, B2-D5). Items 3, 4 and 9 above are settled or overtaken: he signs (answer 3); the opposite label is built (B4); **the page table holds 1,044,480 of 1,048,576 bytes on the full build, 4,096 free: no further search fits in this release.**

## Jesse's steps to release 0.15.0

Rewritten on 2026-12-31 after the two outside audits (amendment B, item B8). Not before the final sweep of the fixes. Each step needs the one before it.

**What only Jesse can do:** his words in step 3, the merges, the branch rule in step 2, the start of the mint, and the tag. **A session can do the rest when he asks:** open and fill in the pull requests, run every command but the tag, read the results back to him.

**Every command below runs at the top of the repository.** The machine needs Node 22 or newer (CI uses 24), `git`, `unzip` (the source fetch unpacks with it) and, for step 7, a signed-in `gh`. On a machine that has never held the repository, or one that has:

```sh
git clone https://github.com/jestek-dev/scripture-search-engine.git   # only if there is no clone yet
cd scripture-search-engine
git fetch origin main claude/project-thread-vfila3
git checkout -B claude/project-thread-vfila3 origin/claude/project-thread-vfila3
npm ci && npm ci --prefix curation --ignore-scripts
npm run build:engine
```

`git checkout -B` puts the local branch exactly where the pushed one is. It discards local commits on a branch of that name, so do not run it on a clone that holds unpushed work on this branch. Fetching `main` as well matters: the signing page compares with `origin/main` and prints which commit it took.

1. **Outside reread.** Give the whole text of `plans/P01-a-plus-engine/OUTSIDE-AUDIT-PROMPT-amendment-b.md` to Codex or Google (the first audits came from `plans/P01-a-plus-engine/OUTSIDE-AUDIT-PROMPT-release-a.md`). It reads the 28 changed pages whole and tries the changed guards. Its findings are recorded in this log and settled before step 3.
2. **The pull request, and its checks, before anyone signs.** Draft: https://github.com/jestek-dev/scripture-search-engine/pull/83. Red there until step 3, and why:
   - `verify`, on both systems, by three steps and no others:
     - `Unit tests`: one test only, in `eval/test/gauntlet-machine-report.test.ts`, which waits for the signatures. Any other failing test is a fault.
     - `Admission gauntlet and baseline approval`: skipped while that test is red; when it runs it is red too (G2 and G8) until the signatures.
     - `Regenerate ordering snapshot and page snapshot on this OS`: red until the signatures, because that run is a whole gauntlet and its verdict is REJECT for G2 and G8. Once signed it is green when it rewrites no file. (For some hours on 2026-12-31 a step before it removed the committed page snapshot, which made this step red on every run, signed or not: B1-C6, found by the B1 critic in round 2 and taken out.)
   - Inside `verify`, the two steps `Committed ordering snapshot matches this OS byte-for-byte` and `Committed page snapshot matches this OS byte-for-byte` **must be green on both systems**. They run after a red step too, and are the proof before signing that Linux and Windows give the committed bytes (run 53017545779 on b8e1d55: both green on both, and the two uploaded page snapshots have the same SHA-256 as the committed file).
   - `cross-platform ordering (G2)` and `ordering snapshot provenance` are skipped until `verify` is green, so they first run after the signatures (step 3). They must be green then, before the merge.
   - `battery (full artifact) — cross-leg agreement` is red while the battery's build is.
   - `battery (full artifact)`: its build fetches the sources, reports the lost Torrey file and goes on, builds the database, and is then red because the committed descriptor is stale, until step 6. Read inside it that the build itself is green. Its fetch step is skipped when the sources are in the Actions cache, so a green battery does not show that the downloads still work. The check that does is the next command, which downloads every source again and compares each with its pinned checksum (17 files, about 75 MiB):
     ```sh
     npm run fetch:sources --workspace pipeline -- --force
     ```
     It must report Torrey as not found (recorded as removed; the build does not read it) and every other source `ok`, three of them from their archive. The mint (step 5) also fetches without a cache. If a host answers `unreachable`, 429 or 5xx (archive.org does at times), wait a few minutes and run the same command again. A failed download leaves the copy already on disk in place.
   - `plan-lints` must be green.
   Any other red is settled first: a fault found after the signatures can cost them. Then mark the pull request ready for review.
   Once, at any time: GitHub, Settings, Branches, `main`: make the check `plan-lints` required.
3. **Two signatures** (gates G2 and G8), on the work branch, before the merge. **Jesse answered the three open questions on 2026-12-31 at 22:30 Eastern, all yes (B4.1, B4.4(b), the wording of the note he signs under), so none of them bars the signature. After the regeneration below, on the commit to be signed, the four files of the one-time read (B2.4) are hashed again and compared with `evidence/build/reviews/amendment-b/b2-4-one-time-read.md`: `sha256sum eval/registers.json eval/baselines/pages.snapshot.json docs/rulings/harm-register.yaml ontology/aliases/answers.yaml`; any difference reopens that read for the changed file, and his signing statement names that review. One signing per date: the review record's name holds only the date, so a second signing on the same date replaces the first record in the working tree (found by the sweep, SB-1; it was so before this release); commit the first before signing again.** Jesse signs this release himself (his answer 3 of 2026-12-31; `docs/governance/probe-baseline-review.md`, "Exception for 0.15.0"). His statement must name three things: the reviews the release carries (the filed readings under `plans/P01-a-plus-engine/evidence/build/reviews/`, the two outside audits, the outside reread of step 1), that he wrote none of the code or data files, and that he did decide or approve verse placements in it (`docs/rulings/jesse-answers-2026-12-31.md`).

   **The baselines are regenerated first, once, after the last page change.** A session does this and commits the result; the commands, for the record:
   ```sh
   npm run gauntlet -- --update-baseline
   npm run gauntlet -- --update-ordering-snapshot
   npm run gauntlet -- --update-page-snapshot
   npm run gauntlet
   ```
   Each of the first three writes one file under `eval/baselines/` (`probes.json`, `ordering.snapshot.json`, `pages.snapshot.json`) and ends with exit code 1 either way. Where the file really changed, the run ends with "refusing report and success exit": a run cannot vouch for a file it has just written. Where the file came out the same (as on a fresh clone of this branch, where the three are committed), the run prints a whole report and is red for G2 and G8 only. The third is needed only when a page changed. The fourth, plain run must be red for G2 and G8 only.

   Two more generated files follow the fixtures under `eval/golden/`, and the sweep suite fails when they are stale. After any new or changed golden fixture:
   ```sh
   npm run compile-universe --workspace sweep
   npm run select-seeds --workspace sweep
   ```
   and commit `sweep/universe/`. After the last page change, also the two measured files (B8-C11: the commands whole, with named inputs):
   ```sh
   # OLD_ENGINE: the `dist` folder of the published engine 0.14.0 (the npm package of that version, unpacked)
   # OLD_DB:     a full build from sources of main at 86c59fd (in a worktree of that commit)
   # NEW_DB:     a full build from sources of this branch
   node eval/scripts/measure-harm.mjs --old "$OLD_ENGINE" --old-db "$OLD_DB" --new engine/dist --new-db "$NEW_DB" --write yes
   node eval/scripts/changed-results.mjs --old "$OLD_ENGINE" --old-db "$OLD_DB" --new engine/dist --new-db "$NEW_DB" \
     --queries plans/P01-a-plus-engine/evidence/queries-all.txt --expect registered \
     > plans/P01-a-plus-engine/evidence/build/item5-changed-results.txt
   ```
   and commit `docs/rulings/harm-measurements.json`, `docs/rulings/harm-candidates.md` if it changed, and the changed-results file. Then every suite, `npm test`, and `npm run typecheck`, before anything is said to be green.

   **Then sign:**
   ```sh
   npm run serve --workspace workbench
   ```
   Open the address it prints and go to `/sign`. In order, the page:
   - says which commit it takes as the merge base with `origin/main` (for this release `86c59fd`) and, for each of the two files, which earlier baseline the signature compares with. For this release both are the third case: `main` holds baselines that differ and that nobody signed;
   - shows the packet (the probes whose results changed; 0 of 25 at the last measurement, because no page answers a probe) and its SHA-256;
   - shows, under "Movement on main that nobody signed", a second packet with its own SHA-256. **The review notes must contain that second digest**, or the preview is refused. It is what moved on `main` between the last signed baselines (August) and the ones there now (the `virgin-birth` theme);
   - takes the signer's own words, shows a preview, and writes three files: the review record `docs/reviews/<date>-j39-baseline-signing.md`, `eval/baselines/probes.approval.json` and `eval/baselines/ordering.snapshot.approval.json`.

   What changed in this release for the people searching is not in the packet, because the packet covers the 25 probes only. It is in `plans/P01-a-plus-engine/evidence/build/item5-changed-results.txt` (every search whose first 25 results changed) and `eval/baselines/pages.snapshot.json` (every page whole).

   **Do not copy the commands on the page's last screen:** they start a branch `sign-baselines`, which exists already from the last release. Use these:
   ```sh
   npm run gauntlet &&
   git add docs/reviews eval/baselines/probes.approval.json eval/baselines/ordering.snapshot.approval.json &&
   git commit -m "P01: sign the 0.15.0 baselines" &&
   git push origin claude/project-thread-vfila3
   ```
   The gauntlet must end in ADMIT WITH WARNINGS. Nothing is rewritten after signing: the page itself names the baselines at the merge base, which is what the check `ordering snapshot provenance` compares with.

   The packet without the page, to check its digest independently (the `eval` commands run inside `eval/`, so their paths start there):
   ```sh
   mkdir -p eval/.runs &&
   git show "$(git merge-base HEAD origin/main)":eval/baselines/probes.json > eval/.runs/probes-before.json &&
   npm run review-packet --workspace eval -- --before .runs/probes-before.json --after baselines/probes.json --out .runs/review-packet.md
   ```
   It is saved as `eval/.runs/review-packet.md`, and the SHA-256 it prints is the one the page shows and the probe approval quotes. Our dry run of both is `plans/P01-a-plus-engine/evidence/build/amendment-b/signing-dry-run.txt`.
4. **Merge** the pull request into `main`. Before merging, on the head of the pull request, run the same `sha256sum` of the four files of B2.4 again and compare with `evidence/build/reviews/amendment-b/b2-4-one-time-read.md` as it stood at the signed commit (`git show <signed commit>:plans/P01-a-plus-engine/evidence/build/reviews/amendment-b/b2-4-one-time-read.md`, so that a later commit cannot change the data and the filed hash together): a difference stops the merge until the changed file is read again (SB-2: on this first release a bar or a negative of a measured page can be removed after the signature with no check turning red; from the next change the lint compares them with `main`). The `battery` job stays red on `main` until step 6, because the committed descriptor says of itself that it is stale. That is expected.

   **The deadline.** The descriptor may say so until 2027-03-29T00:00:00Z. From that moment the suite fails (`eval/test/release-contract.test.ts`), and the mint runs the suite before it builds anything. The mint tests the clock when its suites run, some minutes after it starts, and a failed mint needs time to be understood. So **start the mint of step 5 at least a day before 2027-03-29T00:00:00Z** (that moment is 2027-03-28, 8 PM Eastern in daylight time). No extension is prepared: a ready-made one is the permanent escape that test's own comment warns against. If the date passes, the remedy is a reviewed pull request that Jesse decides then.
5. **Mint:** GitHub, Actions, `Mint artifact`, Run workflow on `main`, `release_tag` = `v0.15.0`. It judges the built database before it uploads anything, and stops if the harm register (with the page snapshot), a golden search or the battery fails. If its fetch says `unreachable`, start it again. It publishes nothing: the release is a draft. Note the run's number (in its address, after `/actions/runs/`).
6. **Descriptor:** a pull request that replaces `artifacts/content-artifact.json` with the file of that run (artifact `content-artifact-descriptor`), byte for byte. Its text is `docs/descriptor-pr-template.md`, filled in. Merge it and note the merge commit.
7. **Before the tag,** section 3 of that form: the `Admission gauntlet` run on that merge commit is green on both systems, and the smoke test passes on the draft's own bytes:
   ```sh
   MERGE=<merge commit of step 6, all 40 characters>
   RUN=<number of the mint run of step 5>
   git fetch origin main && git checkout --detach "$MERGE" &&
   npm ci && npm run build:engine &&
   SMOKE="$(mktemp -d)" && echo "smoke files in $SMOKE" &&
   gh release download v0.15.0 --pattern content.db --dir "$SMOKE" &&
   gh run download "$RUN" --name content-artifact-descriptor --dir "$SMOKE" &&
   npm pack --workspace engine --pack-destination "$SMOKE" &&
   SMOKE_DB_PATH="$SMOKE/content.db" SMOKE_DESCRIPTOR_PATH="$SMOKE/content-artifact.json" \
   SMOKE_ENGINE_SPEC="$SMOKE/jestek-dev-scripture-engine-0.15.0.tgz" \
   SMOKE_COMMITTED_DESCRIPTOR_PATH=artifacts/content-artifact.json \
   node .github/scripts/release-smoke.mjs
   ```
   It must end in `SMOKE PASS`. The folder is a new one each time and nothing is deleted; remove it by hand afterwards if wanted. All but the two downloads was tried in a session with the built database; those two need the draft.
8. **Tag that commit,** by its number and not by `origin/main`, which may have moved. From his own machine, because a session cannot push tags. In the same shell as step 7, or with `MERGE` set again:
   ```sh
   git fetch origin && git tag v0.15.0 "$MERGE" && git push origin v0.15.0
   ```
   The release workflow then publishes. This is the step that cannot be undone. Section 4 of the form is the check afterwards.
9. **The release notes** are `engine/CHANGELOG.md`, 0.15.0. They say plainly that a rewording of a covered search does not open its page yet.
10. **The apps** take the new version one at a time, each by its own go-ahead (`docs/CONSUMERS.md`).

**Continuation prompt:** "Resume the build of P01 rev 5 (Release A) with amendment B, revision 2, in jestek-dev/scripture-search-engine on branch claude/project-thread-vfila3 with the critic-loop-implementation skill. Read plans/P01-a-plus-engine/PLAN.md (with its intent sheet and the minors table M1 to M8, which bind the builder), plans/P01-a-plus-engine/AMENDMENT-B.md and this whole log before doing anything, check the branch tip against the last entry, and continue from its next step. Jesse answered the last questions on 2026-12-31 at 22:30 Eastern, all yes. No question is open with him before the outside reread; the release steps above are next, and only he signs, merges, mints and tags."

---

## Log (append only)

### 2026-12-29 16:55 Eastern: setup, preflight and baseline (tip 898df29)

- **Preflight.** Subagents can be started, given a model and resumed. Node v22.23.5. Sources can be fetched here except Torrey (404 upstream) and WEB (Item 6 fixes it); a source build takes about 51 seconds. The mint and branch protection can only be proved on GitHub (RELEASE class). No PASS proof is out of reach in this session.
- **Before anything else:** `npm ci --prefix curation --ignore-scripts`, or the type check fails on a package CI installs and a plain checkout lacks.
- **Baseline.** Type check exit 0. Tests: engine 199, artifact-client 10, conformance 9, pipeline 355 (4 skipped), workbench 807 (1 skipped), sweep 169, eval 686 passed and **1 failed**: `eval/test/gauntlet-machine-report.test.ts` "generates and verifies a real candidate-target report" expects ADMIT.
- **Why that one fails:** the fixture gauntlet (`npm run gauntlet`) is REJECT on `main` already, from G2 (2 findings) and G8 (2 findings) only, because the baselines have not been signed since the `virgin-birth` pack. G3 warns (14 pending), G1b and G12 are not-applicable, the rest pass.
- **Inputs.** P02's approved files at commit `f2ac233` of `claude/project-thread-mak7f4` (`plans/P02-verse-connections/evidence/rev2/`), hashes checked here: `crisis-rows/pages.json` `9c460968df2d1bf6358c74a1628528583f0cae779d2d0a6925e8ea7022b0e6a6`; `crisis-rows/candidates.json` `5530be328a70409958ad525029faca91c1486d2864827b7a70b1fdbbc603bbca`; `guard-families.json` `93d89aa2fb3a42184eeb6d8206d621cd2e5c43ddb51cd130bdb53e29b147e120`.
- **P02's answers on using them** (its thread, not Jesse): a page's families are the union over the groups of all its searches; an addition with no `groups` applies by its family name read as a group id; the test is verse overlap. The four bars marked "proposed" for the lead words are not approved.
- **Next step:** Item 1.

### 2026-12-29 17:25 Eastern: Item 1 candidate, with the critic

- **Built:** gate G13 (`eval/src/gates/harmRegister.ts`), the register with the 13 approved guard families and no entries (`eval/registers.json`), the lint and its CI job (`.github/scripts/plan-lints.mjs`), the 25-row `mustNotRank` window, the pairing scan over page rows, and the frozen approved files with the script that wrote them (`eval/scripts/freeze-crisis-pages.mjs`, `--check` verifies them against P02's commit).
- **Proof:** every suite passes except the standing baseline failure (eval 755 passed, 1 failed; the rest at baseline counts); type check exit 0; the fixture gauntlet is unchanged on all 13 old gates (`evidence/build/item1-gates.txt`), and G13 reads "no registered entry", not-applicable, as the plan says it must until Item 5.
- **Builder's choices the plan left open:** `mustFollowEmpty` holds the reason for an empty `mustFollow`; `changes.what` is a list of the changed fields and the lint checks each one is named; `changes` and `retired` are append only; moving a query between entries counts as a change to `queries`; the register's families must equal the frozen table plus the approved additions exactly; the declarations `replacesTheme`, `quotes` and `notAQuotation` are written per key.
- **Torrey (from the coordinator, 17:01 Eastern):** no copy exists on Jesse's MacBook Air, the Wayback Machine or Software Heritage. That leaves option (b) of Item 6. A suggestion to re-pin the manifest to the committed dataset is to be weighed there.
- **P02's follow lists** for the lead pages are drawn up and second-read (`lead-pages/follow-lists.json`, its commit 5bfea6e) and are **not approved yet**. They arrive later as their own frozen file. A follow entry can be a passage.

### 2026-12-29 18:00 Eastern: Item 1, round 1 NOT PASS, fixes ready for round 2

- **Critic:** Opus, agent afda4595c3e891b1d, commit reviewed 962b9ff. No blockers, five majors, five minors. Scores: plan 7, intent 10, correctness 7, security 10, evidence 9, strength 7. Full review: `evidence/build/reviews/item1-round1.md`.
- **D1 (major, a rename drops the guards): fixed.** The lint also follows each search to the entry that now holds it and needs a changes line on that entry for every guarded field that differs.
- **D2 (major, a new approved file replaces a page): fixed.** A page name or a search defined twice fails. A later page may take a search over only with `supersedes: "<date> <page>"`. New frozen files are printed by name.
- **D3 (major, an approved search registered as our own): fixed.** The record must claim the page approved for that search.
- **D4 (major, a broken base reads as empty): fixed.** The base must have the register's shape, or the lint fails.
- **D5 (major, conditions compared by text): fixed.** The lint uses verse overlap, as the gate does.
- **D6 to D10 (minors): fixed.** The approval's sha256 is compared with the file; G13 fails on a reference the database does not hold, and on a result whose printed range is not the verses it carries; each push to main has its own CI group; tests added for `pageQuestion`, `unreadable-result`, `parseAnswersFile` (`pipeline/test/answersFile.test.ts`) and the page row reader, which moved to `eval/src/gates/doctrinalGuardrail.ts`.
- **Touched outside Item 1's list, not named before:** `pipeline/src/importers/aliasImporter.ts` (the structure reader for `answers.yaml`, needed by the pairing scan; Item 2 builds on it).
- **Suggestion taken:** the two approved files' hashes are pinned in `eval/test/plan-lints.test.ts`, because the lint cannot protect them until they are on main.
- **Proof:** eval 768 passed and the standing baseline failure; pipeline 372 passed, 4 skipped; 13 old gates unchanged; the lint passes against 86c59fd.

### 2026-12-29 18:14 Eastern: Item 1, round 2 NOT PASS, fixes ready for round 3

- **Critic:** same agent, commit reviewed aee11df. Closed: D1, D2, D3, D6, D7, D8, D10. Two majors, two minors. Scores: plan 7, intent 10, correctness 9, security 10, evidence 9, strength 7. The review file is now `evidence/build/reviews/item1.md` and holds every round (the round 1 path above moved there).
- **D4 (major, a base holding the word null): fixed.** Absence is decided by the file, not its value. The critic's suggestion is taken too: a register deleted at the base commit, whose history holds one, fails.
- **D11 (major, new: a claimed page in another mode or with added followers): fixed.** The entry's mode and follows must be the approved page's (`only` and none where it states none).
- **D5 (minor): fixed.** A condition whose reference matches no passage or follower fails.
- **D9 (minor): fixed.** Tests for `pageQuestion` as a guarded field, a wrong `supersedes`, and a range the database holds only in part.

### 2026-12-29 18:25 Eastern: Item 1 PASSED in round 3

- **Critic:** same agent, commit reviewed c6cc20d. No blockers, no majors, one minor. Scores: plan 10, intent 10, correctness 10, security 10, evidence 10, strength 9. Lines 1.1 to 1.5 met; 1.6 stays RELEASE.
- **D12 (minor, a merge that drops the register hides that it existed): fixed after the pass** (`--full-history`), and the same check now covers the frozen files, as the critic suggested, with a test.
- **To tell Jesse with 1.6:** `plan-lints` should be made a required check before the first page rows merge. Each push is compared with the one before it, so only a required check stops a red push from landing.
- **Item 2 inputs:** a source build of `86c59fd` is at `/tmp/p01-base/base.db` (sha256 6ed37a20775ada94fb74240408b7bbe0a9eaa6e142c0c8fe93d7246d4fc0a18c, 1,821 editorial anchors and 105 crowd-vote anchors), from its own worktree `/tmp/p01-base/repo`.

### 2026-12-29 18:58 Eastern: Item 2 candidate, with the critic

- **Built:** schema 10 and its checks (`pipeline/src/schema.ts`), the page compiler and its refusals (`pipeline/src/importers/aliasImporter.ts`), the loader both builds share (`pipeline/src/loadAnswerPages.ts`), the fingerprint and coherence checks (`pipeline/src/buildAliasLayer.ts`), `ontology/aliases/answers.yaml` (no pages yet), `ontology/aliases/anchors-base.json` with its generator, clause 6.2c with the 6.3 and 6.4 sentences word for word, the `standard-curation` source and its review row, the three guides.
- **Proof:** pipeline 423 passed (4 skipped); eval passes except the standing baseline failure (775 passed in the full run; the two source-label tests that failed there pass after the label was added, 83 of 83 in the three files re-run); engine 199; workbench 807 (1 skipped); type check exit 0; the lint passes. Fixture gates: `evidence/build/item2-gates.txt` (only G1's count moves, 23 to 24 sources). Source builds: `evidence/build/item2-identity.txt` (same layer fingerprint as 86c59fd; the v0.14.0 data still gives 21fb9767; every earlier column of every table equal except the schema number and two build times).
- **Trial of line 2.9 on the 19 approved pages:** nothing refused once declared; 166 searches, 1,471 rows; `replacesTheme` on 37 keys of 9 pages, `notAQuotation` on 5 keys, `oneWord` on pages A and DS. The committed run comes with Item 5's script. The plan's counts of 6 and 5 include the lead pages.
- **Brought forward from Item 3, because the evaluation cannot open the fixture database without them:** `'10'` in `SUPPORTED_SCHEMA_VERSIONS` (`engine/src/createEngine.ts`) and the bare source label in `sourceLabel()` (`engine/src/intents/concept.ts`), in the wording Jesse approved. No result changes, so `ENGINE_VERSION` waits for Item 3.
- **Builder's choices the plan left open:** a `same_subject` column (written `sameSubject: true`, anchor warrants only) carries M2's condition to the engine; the record must then hold two readers for that theme, and the lint checks it.
- **Known until Item 3:** the engine still reads every alias row, so no page row may be in a build before Item 3 makes the other callers ignore them.

### 2026-12-29 20:00 Eastern: Item 2, round 1 NOT PASS; fixes, and Jesse's single-word rule, ready for round 2

- **Critic:** Opus, agent ae8cee78fc3979351, commit reviewed d1e66cc. No blockers, two majors, two minors. Scores: plan 7, intent 10, correctness 7, security 10, evidence 7, strength 10. Lines 2.1, 2.2, 2.4, 2.5, 2.6, 2.8 met by its own runs.
- **E1 (major, any key with a digit was refused, a drafted crisis search among them): fixed.** `readsAsReference` refuses only what the engine's reference step keeps, from the engine's own grammar (`referenceShape`, new in `engine/src/reference/reference.ts`); tested in both directions against `resolveReferenceAttempt`. One stated difference: a near miss of a book's name is refused even where the passage it suggests does not exist.
- **E2 (major, guards that could be weakened unseen): fixed.** A test for each of the seven weakenings and the four untested shapes.
- **E3 (minor, the guide promised a check that did not exist): fixed by making it true** (its S1): the build stops when the theme anchor a page rests on is gone from the layer.
- **E4 (minor): logged here.** Refusals the plan does not list: a whole chapter, a key with no register entry, overlapping followers, an unneeded declaration, and (its S3) a barred passage with no `stay`.
- **Plan change: `AMENDMENT-A.md` (PROPOSED).** Jesse wrote at 19:16 Eastern that a single word shows the chosen passages first and then the verses that hold the word, while a sentence shows the chosen passages alone: "a rule across the board". It replaces rev 5's allow-list. Built here for Item 2: `wordForms`, `leftOff`, `{range, theme}` followers, the table check, the lint's comparison with an approved page. His standard's text is NOT changed; the two sentences wait for his yes.
- **Trial on P02's nine draft word pages** (`word-pages.json` at its commit dc67ab7, sha256 cfeac278…, not approved): all nine accepted, every verse holding the word accounted for. Matching the families' bars, `worthless` needs three `stay` lines; `divorced` and `divorce` need them if their families bar Matthew 19:5, Malachi 2:16 and 1 Corinthians 7.
- **Proof:** pipeline 444 passed, 4 skipped; plan-lints, doctrinal-guardrail and hymn-aliases tests pass; type checks clean.

### 2026-12-29 20:40 Eastern: Item 2, round 2 NOT PASS; fixes ready for round 3

- **Critic:** the same one (Opus, ae8cee78fc3979351), commit reviewed ac20f05. E1 to E4 closed. New: five majors, three minors, none of them in any data (`answers.yaml` is empty). Scores: plan 9, intent 7, correctness 7, security 10, evidence 9, strength 10. Full review: `evidence/build/reviews/item2.md`.
- **E5 (a misspelt or missing form drops a word's verses in silence): fixed.** Every key is one of its page's forms; a form no verse holds is refused; a plain form of the word that a verse holds and the list lacks is refused, by the engine's stem or by the letters once a plain ending is off (the stem alone splits `divorce` from `divorced`); any other form needs a reason. Still for the readers to find: a form of the word that looks unlike it (`grief`, `grieve`). The build prints how many verses hold each page's word, and how many are shown and left off (its S6).
- **E6 (a sentence's page could gain followers): fixed.** A page with followers takes only keys that are forms of its word, and a key of several words needs `asWord` with a reason and a reader. The mirror case is guarded too: a single word that verses hold, answered by its chosen passages alone, needs `asSentence`.
- **E7 (a wide range could swallow verses): fixed.** `leftOff` takes single verses; a follower is at most twelve verses, or exactly a theme's own passage.
- **E8 (a crowd vote could stand in for a removed anchor): fixed**, for warrants (the row's own source must still hold the passage) and for named themes.
- **E9 (what the amendment did not tell Jesse): fixed.** It quotes his opening sentences, states the limit, says a sentence with no page still shows word matches, and lists three questions for him: single crisis words approved as chosen-passages-only, sentences with no page, and what counts as a word.
- **E10, E11, E12: fixed.** A `lead` entry must claim an approved page and its reasons for leaving verses off are compared; tests for a misspelt book name and an empty form; the plan's status line points to the amendment; the two proposed sentences agree.
- **S7 not taken:** the lint compares a page's mode with the approved one, and now requires an approval for every word's page.
- **For Item 5:** page DS needs an `asSentence` line for its single word (or becomes a word's page, as Jesse answers), page I1 needs its two `stay` lines, `giving up` needs `notAQuotation`.
- **P02's five verses** (its card, answered by Jesse at 19:54 Eastern): Job 3:11, 10:18 and 11:20 stay off `giving up`; Jeremiah 30:12 and Proverbs 23:35 stay off `being hurt`. Current file: `word-pages.json` at its commit ef0cdd6, sha256 153610da…, not frozen. The leads and the order are not approved in words yet. All nine pages compile; verses holding the word, shown, left off: hopeless 0/0/0, giving up 27/24/3, worthless 16/16/0, not good enough 1/0/1, being hurt 26/24/2, divorced 19/19/0, divorce 19/19/0, grief 15/15/0, grieving 58/58/0.
- **Proof:** pipeline 468 passed, 4 skipped; eval 783 passed and the standing failure; engine 199; type checks clean; `plan-lints` passes.

### 2026-12-29 20:50 Eastern: Item 3 candidate, with its critic; Item 2 round 3 out at the same time

- **Built to `AMENDMENT-A.md`,** which rewrites the lead page and line 3.8. A search with a page is answered by the page's rows in their stated order and `discover()` is not run; `discover()` passes over page rows, so `forSong` and a longer search never show one. Engine 0.15.0, changelog, stale block on the descriptor, baselines regenerated (only their engine version changed: the ordering is the same), consumer documents.
- **Proof:** 24 tests on the whole-Bible fixture database (`eval/test/whole-search-pages.test.ts`, lines 3.1, 3.2, 3.4, 3.5, 3.8). Lines 3.3 and 3.5 against the real 0.14.0: 1,182 searches and 300 references, five methods, two database pairs, no difference in any answer or in the number of statements, opening included (`evidence/build/item3-parity.txt`). 0.14.0 refuses the schema-10 build. The fixture gauntlet is red on G2 and G8 approvals only (`item3-gates.txt`).
- **Measured for the amendment:** of 226 one-word theme wordings with no page, 215 already show every theme passage above every plain word match, and in the other 11 a theme passage still leads (`item3-one-word.txt`).
- **Builder's choices:** the page's reason has no `locator`, because it would print "approved <date>, page <id>" to people; the page columns are detected from the table's own definition, so opening costs no further statement; an error on a schema-10 alias table is thrown, because an engine without its pages would answer those searches with word matches and say nothing; a theme's reason shows on a follower too.
- **Correction to the entry above and to the plan's count:** the single word on page DS stands in Judges 20:5 and Isaiah 13:16, not Zechariah 14:2 (found by the P02 thread, checked here). The golden searches missing from the audit set are 21 once the reference fixtures are read, as the plan says.
- **P02 asks Jesse** about the single crisis words, sentences with no page and what counts as a word, together with its pages. Not to be asked again from here.

### 2026-12-29 21:50 Eastern: Item 2 round 3 and Item 3 round 1, both NOT PASS; fixes ready for Item 2 round 4 and Item 3 round 2

**Item 2** (critic ae8cee78fc3979351, Opus, commit reviewed 6c68307; scores: plan 10, intent 9, correctness 7, security 10, evidence 9, strength 10; E5 to E12 closed). Review: `evidence/build/reviews/item2.md`.
- **E13 (major, regular forms such as `cried` or `sinning` were missed in silence): fixed.** `plainBases` undoes a regular ending by the spelling rules (doubled letter, `y` to `i`, `ie` to `y`, a dropped `e`). On the real text: `cry` finds cries, cried, crying; `die` finds died, dying, dies; `marry` finds married, marries, marrying. An irregular form (`wept`, `lost`, `children`) is still for the readers, and the guide names some. The build now prints the forms each word page used.
- **E14 (minor, unrelated words joined): fixed.** The rules no longer join `mad` and `made`, `wine` and `win`, `fire` and `firs`. Where the search's own stem joins two words (`scar`, `scared`), `notForms: {word: reason}` says so; the lint compares it with the approved page.
- **E15 (minor, five weakenings no test noticed): fixed.** Each weakening was made on purpose and a test failed.
- **E16 (minor, a form with only part of the phrase): fixed.** A form must carry every significant word of a key, or give a reason.
- **S8: taken.** `not good enough` is a sentence, so the first batch has four word pages and five verses left off, all five Jesse's own choice.
- **P02's nine drafts, tried again on the real text:** no form missing on any of them.

**Item 3** (critic a98a452b6b3544d5c, Opus, commit reviewed b9d92f8; scores: plan 7, intent 10, correctness 7, security 10, evidence 7, strength 7). No wrong page, lost row, leak or false reason found. Review: `evidence/build/reviews/item3.md`.
- **F1 (major, the new version turns a sweep test red): OPEN, Jesse's.** The test expects the committed database descriptor to have the engine's version. It cannot between this change and the release, which the descriptor's dated `stale` block says. The plan allows three named test changes "and no other change to a test", so the test is untouched and Jesse has a card. The coordinator suggested going ahead unless a rule forbids it; this one does.
- **F2 (major, one failed statement at opening switched every page off in silence): fixed.** On schema 10 an error in either opening statement is thrown, and so is an alias table that cannot hold pages. **One part contested:** a schema-10 database with no alias table at all still opens, because the existing test `eval/test/hymn-aliases.test.ts` "a DROPPED table" requires it. Gate G13 fails such a database, and Item 4's release check will refuse to publish it.
- **F3 (major, two paths and a rule with no test): fixed.** Tests for a key that ends in a number, a theme held but not named for that passage, a theme's passage of another range, a page longer than 25 rows, an app's own budgets. Each was confirmed by breaking the code.
- **F4 (minor): fixed** in the changelog and the plan of record.
- **S2 and S3: taken** (the consumer guide says the first score is the page's full length; a hymn row beside page rows cannot break a page). **S1** is Jesse's wording and stays.
- **For P02:** page L2 of its second batch had 11 passages and the limit is 10; P02 has taken one out and told Jesse.
- **Proof, both items:** type check exit 0. Suites: pipeline 506 passed, 4 skipped; engine 199; artifact-client 10; conformance 9; workbench 807 passed, 1 skipped (one server test failed while files were being edited under it and passes on the still tree, 26 of 26 in its file); eval 814 passed with the standing failure and one real one, the dropped-table test above, which passes after the fix (44 of 44 in the two files it touches); **sweep 168 passed, 1 failed (F1)**. `plan-lints` passes. Comparison with 0.14.0 run again on the changed engine: 1,182 searches and 300 references on both database pairs, no difference in any answer or statement count (`evidence/build/item3-parity.txt`, second run).
- **Next step:** both critics' verdicts, then Item 4.

### 2026-12-29 22:30 Eastern: Item 2 PASSED in round 4; Item 3 waits on Jesse alone

- **Item 2,** same critic, commit reviewed 850b361: PASS, no blockers, no majors, three minors. Scores: plan 10, intent 10, correctness 9, security 10, evidence 9, strength 10. It tried every regular pair in the real text (3,568 pairs) and found none missed. Line 2.9's committed run comes with Item 5.
  - **E17 (minor, words set aside were not printed): fixed.** The build prints each word in `notForms` and how many verses hold it.
  - **E18 (minor, `giving` counted as `giving up`): fixed.** A form with fewer words than the key gives its reason, so `hurt` on `being hurt` does too.
  - **E19 (minor, three spelling rules untested): fixed.** S9 taken: the guide names two more irregular kinds.
- **Item 3,** same critic, commit reviewed 850b361: NOT PASS on F1 alone. F2 to F4 closed, the contested part of F2 withdrawn. Scores: plan 7 (F1), intent 10, correctness 10, security 10, evidence 10, strength 9. Its words: "No building work is left in Item 3 except that one test, which needs his yes." If he says yes, only that expectation changes and the critic checks that change.
  - **F5 (minor, a comment named a check not built yet): fixed.** S5 taken: a test for a hymn and a page with the same key.
- **Builder's choice:** Item 4 starts now. It depends on the engine paths, which are closed, and not on the test F1 concerns.
- **Proof:** the two page test files 155 passed; `whole-search-pages.test.ts` 31 passed; pipeline type check clean.

### 2026-12-29 22:35 Eastern: Item 4 candidate, with its critic

- **Built:** the judge of a release report (`eval/src/gates/releaseReport.ts`, used by `battery:check ... check`), `eval/scripts/checkReleaseDatabase.mjs`, its step in the mint (after the build, before the attestation) and in the `battery` job (in place of its two steps, so `continue-on-error` is gone), and `eval/scripts/changed-results.mjs`. `parity-015.mjs` now shares its helpers with that script (`two-engines.mjs`).
- **Measured before the rule was written (deliverable 3):** the source build of main gives what the plan expected: G3 warns of 14 pending fixtures and nothing else, G12 passes, only G2 and G8 fail. On the published database G3 fails on the `virgin-birth` fixture alone (2026-12-29, in review).
- **Builder's choice, to keep the tests as they are:** the plan puts the new conditions into `checkBatteryJobReport`. `eval/test/gate-mutation.test.ts` has two healthy reports without a G13 row, and the plan's list of tests that may change does not name that file. So that function is unchanged and the new `checkReleaseReport` calls it and adds the rest; the command line and both workflows use only the new one. **One existing test changed, in one line:** the healthy report of the command-line case in `eval/test/battery.test.ts` gains a passing G13 row, one of the five changes Jesse approved. The other four are not needed. For the same reason a report with no G3 row at all is refused by the script and not by the checker.
- **Proof of 4.1:** `eval/test/release-report.test.ts`, 19 tests. **Proof of 4.2:** `evidence/build/item4-release-check.txt`: a source build with one seeded page is accepted; the page's passage altered in the data, one byte added while the file was judged, and another build's descriptor are each refused. **Deliverable 4:** `evidence/build/item4-changed-results.txt`: PR #80 changed three searches, all on the virgin birth; the seeded build changed exactly its registered search; a key registered without a page and a page without a key each stop it.
- **Until Item 5** the harm register is empty, so this check refuses every release database, as it should: no release can be minted before the pages are in.
- **Suites:** eval 834 passed and the standing failure. No other package changed.

### 2026-12-29 23:50 Eastern: Item 4 round 1 NOT PASS, fixes ready for round 2; line 5.4a read

- **Item 4's critic:** Opus, agent a0df57f0f0074dad7, commit reviewed 43b397a. One major, five minors; both lines of the critic focus hold ("No red database reaches an upload", "The comparison is the whole page"). Scores: plan 9, intent 10, correctness 9, security 10, evidence 7, strength 9. Review: `evidence/build/reviews/item4.md`.
  - **G1D (major, the check could be switched off with every test green): fixed.** The script's judgment is a function with 12 tests around a stand-in gauntlet (red checker, killed run, older report, other bytes, changed file, link); the workflow tests read the parsed steps and allow no `if`, no `continue-on-error` and only the exact command.
  - **G2D (minor, a required gate that did not run was accepted): fixed,** and the script now asks for a row of every gate in the gauntlet's roster (`battery:check -- release`).
  - **G3D (minor, a link at the target was written through): fixed.** **G4D (minor, `--expect registered` could be satisfied wrongly): fixed;** the report also reads the new database's own pages. **G5D, G6D (minors): fixed.**
  - **Its suggestions, not taken, for Jesse:** run the same check in `release.yml` on the draft before it is published (about 75 seconds), because a mint started from an old copy of the workflow has no check. It is outside the plan's files.
- **Line 5.4a:** a fresh Opus reader (agent aa7a25ea3e7377979) read the 19 final pages against the text. **No serious doubt.** No doubt at all: A, C2, E1, G1, G2, H, I2. A minor doubt: A2, B, C, D, DS, D2, E2, E3, E4, F1, F2, I1. Full read: `evidence/build/reviews/crisis-pages-refuting-read.md`. Sent to the P02 thread, which owns the pages and puts the changes it supports to Jesse with its second batch. By the plan, a page with an open doubt is not imported until he answers, so seven come in now.
- **Proof:** the four affected test files 206 passed; type check clean; the seeded source build accepted again; the report run again.

### 2026-12-29 22:41 Eastern: Item 4 round 2 NOT PASS on one missing test, fixed for round 3

- **Critic** a0df57f0f0074dad7, commit reviewed 4b4c93b. G2D to G6D closed. Scores: plan 10, intent 10, correctness 10, security 10, evidence 7, strength 10, maintainability 9.
  - **G1D, what remained (major):** the new `release` command that decides a mint had no test of its own. **Fixed:** it is run as a process on three reports (well, G13 failing, a roster gate missing), and neither workflow job may carry `if` or `continue-on-error`. The three changes the critic found surviving now fail the tests.
  - **G7D (minor, eval used `yaml` without declaring it): fixed.**
- **From the P02 thread:** eight changes to the first batch's pages are with Jesse (his card there). A2 has no open doubt left. Jesse agreed to batch 2 on 2026-12-29, 22:33 Eastern; the plan's Item 5 names the 19 pages of the first batch only.
- **Correction:** the entry headed "23:50 Eastern" above was written at 22:33 Eastern.

### 2026-12-30 02:05 Eastern: Item 4 PASSED in round 3; the pages of Item 5, their readings, and Items 2 and 3 checked again

**Item 4** (critic a0df57f0f0074dad7, commit reviewed 1c1c596): PASS in round 3, no open defect. The entry above of 22:41 gives rounds 1 and 2.

**Jesse's word on the pages** (project chat, 2026-12-29, 23:54 Eastern; in full in `AMENDMENT-A.md`): he approves the choices that connect a word or a phrase to scripture, now and later, on the condition that a separate critical subagent verifies each one theologically. Phrases stay curated, with verses that print the exact phrase second. A single word shows everything that holds it or a very similar synonym. It covers no test, merge, signature or release, and no held subject. The build takes it to cover line 5.4b and the wording of clause 6.2c that states his rule; he is to be told so plainly.

**Item 5, what was built** (eb132d6, 20f5195, e6cc629, 625d648, 8135340, 2a90a36): 96 pages for 469 searches: 76 pages from the P02 thread for 369 searches, 20 written here for 100. 4,416 rows.
- **Source of the crisis pages:** `claude/project-thread-mak7f4`, last at 87313fa. The first batch is held to the file Jesse saw. Word pages, amended pages and the third set are held to P02's files, each choice read by P02's own critic; hashes in `eval/scripts/freeze-crisis-pages.mjs`, frozen files pinned in `eval/test/plan-lints.test.ts`.
- **Amendment A** (what changed from rev 5 and why): every verse with the word or a listed synonym is shown or left off by name; a page returns every row; the last row is a sound passage (`close`); up to 12 passages, ten chosen and room for verses that print the search; `mustFollow` is gone because every follower is now required.
- **Theological critic** (Opus, agent a881c6dc9c1c6188e, wrote none of it), seven readings. Sixth, at e6cc629: NOT PASS, 6 serious and 20 minor. Seventh, at d7b4fc4: **PASS**, no serious fault, 4 minors. Reviews: `reviews/item5-sixth-reading.md`, `item5-seventh-reading.md`; the second reader of the 20 pages: `item5-second-reader.md`. Every point on a passage went to P02, whose critic ruled; the four last minors came back in 87313fa (Acts 27:20-25 on `hopeless`, 1 Timothy 3:2-3 and Proverbs 20:1 on `alcoholism`, Proverbs 21:17 named as not counted). Its PASS rests on Jesse being told of Exodus 23:23-26, Deuteronomy 21:18-21 and 1 Corinthians 6:9-11; P02 named all three in his report and has no answer yet.

**Item 2 checked again,** because Item 5 changed it (critic ae8cee78fc3979351).
- At 625d648: NOT PASS. E20 (major, no test for a synonym's other plain forms), E21 to E23 (minors). Fixed in 8135340.
- At 8135340: NOT PASS on **E24 (major): the test added for E22 failed as committed.** I had reported the affected tests as passing without having seen that suite's result. The code was right, the test was not. **E25 (minor):** three parts of the build's report untested. Both fixed in 1513228; each part was broken on purpose and a test failed. S11 taken in 2a90a36: the lint refuses a follower under a theme that was not approved.
- Its whole-data checks on the built database: no verse lost on 96 pages; no false reason in 4,413 results.

**Item 3 checked again** (critic a98a452b6b3544d5c).
- At 625d648: NOT PASS. F1 (Jesse's), F6 (major, consumer documents stated the old limit), F7 (minor, slow reading of long pages), F8, F9 (minors). Fixed in 8135340. Reading 236 ranges fell from 118 ms to 1.3 ms.
- At 8135340: **NOT PASS on F1 alone.** Scores: plan 7 (F1), all others 10.

**Item 6, deliverable 1** (1fb1ebd): each address is judged by the content of what it serves, in a throwaway directory, and the fetch goes on to the archive. `pipeline/test/fetchAll.test.ts`, 7 tests with real archives. Run on the real sources here: 17 of 18 come in, WEB from the archive; Torrey fails alone (404). `checkSourceDrift.ts` now shares the function that reads an archive's content; its behaviour is unchanged.
- **Deliverable 2, Torrey:** no copy exists anywhere that was searched, so only way (b) is left. Jesse has a decision card (2026-12-30, 01:58 Eastern). Nothing is built until he answers.

**Correction:** `evidence/build/item5-changed-results-first.txt` is the first run of the report, on seven crisis pages; the final run is `item5-changed-results.txt`.

### 2026-12-30 03:20 Eastern: Item 2 PASSED again; Items 5 and 6, round 1 NOT PASS, fixes ready for round 2

**Item 2** (critic ae8cee78fc3979351, commit reviewed 7151a93): PASS. One minor, **E26:** three listed words say the opposite of the search and the result calls them similar. `not a drinker` is now `drinker`. The other two stay and are contested: `unharmed` (the word harm itself, with its "un") and `hope will not be cut off` (a whole clause, with its "not") quote what the verse prints, and P02's critic confirmed both verses. Review: `reviews/item2-recheck-3.md`.

**Item 5** (critic a7a8dbb1219a8bc55, Opus, commit reviewed 7151a93): NOT PASS. Scores: plan 5, intent 7, correctness 5, theology 7, security 10, evidence 5, strength 9. The 20 pages written here are sound; lines 5.1, 5.3, 5.4, 5.4a met. Review: `reviews/item5.md`.
- **H1 (blocker): gate G13 failed on the small test database that CI builds,** in 12 entries, and I had filed the gate list with a sentence that said only G2 and G8 failed. That sentence was false. The pages were right on both databases. Eleven of the harmless searches kept as a check (the "negatives") led with another verse on the small one. Each now has a wording that leads with a right verse on both. No page and no search changed. G13 passes on both.
- **H2 (major, Mark 16:18 alone on `being hurt`): off.** **H3 (major, Romans 1:24-28 on `giving up`, a held subject): 1:28 alone stays.** **H8 (minor, Jeremiah 30:14): stays,** ruled by P02's critic and then by ours, against two readers; Jesse is told.
- **H4 (major): Amendment A said that five verses are left off the first batch's word pages. It was untrue once synonyms were counted.** Corrected with the count and the grounds. The heart, soul or spirit that is "faint" is now counted (11 new rows).
- **H5, H6, H7, H9 (minors): fixed** (what he has not been told, a dropped rule cited in the candidates file, two passages named on `raped`, notes that his "Agree to all" answered four conditions). S1 to S3 taken: a speaker recorded, Proverbs 27:5-6, and passages that stopped mid-sentence (Ephesians 5:25-30, Habakkuk 1:13-14). S4, promoting a pending fixture that now passes, changes an existing test's status, so it is left for Jesse.
- **P02's round 10** is in, commit 8c3e214, hashes re-pinned. **The theological critic's eighth reading: PASS,** three minors; two applied (reasons for Isaiah 51:20 and Lamentations 1:13), one is Jesse's (Isaiah 54:4-6 in place of 54:5-6 on J1 and J3, passages he approved). It lists by name what he must be told: `reviews/item5-eighth-reading.md`.

**Item 6** (critic aaf042d368c4e5cbc, Opus, commit reviewed 7151a93): NOT PASS. Line 6.2 met. Review: `reviews/item6.md`.
- **J1 is H1.** **J3 (major, a connection that breaks off midway stopped the fetch): fixed.** **J4, J5 (majors, three behaviours without a test): tests added,** and each of six deliberate breaks fails one. The archives are built inside the test, so nothing is skipped on Windows.
- **J2, J6, J7 (majors), J8 (minor): the release steps above and `docs/descriptor-pr-template.md` are rewritten.** The signer must be a second person whom Jesse names.
- **J9 to J12 (minors): fixed.** J12, a correction to the entry of 02:05: that file had six tests with real archives and one with a plain file.

**Test runs:** at 7151a93 three suites ran beside three critics and two of them timed out. Run alone at db53a3f: conformance 9 passed, `empty-translation-tokens` passed, workbench 807 passed and 1 skipped (as at the baseline). `gauntlet-machine-report` has two failures: the standing one, and one that compares the data with the stored baselines, which are regenerated after the last page change.

### 2026-12-30 04:15 Eastern: Item 5 PASSED in round 2; Item 6, round 2 NOT PASS on one step, fixed for round 3; the baselines regenerated

**Item 5** (critic a7a8dbb1219a8bc55, commit reviewed 912dde3): **PASS.** H1 to H9 closed, three new minors. Scores: plan 10, intent 9, correctness 10, theology 10, security 10, evidence 9, strength 10. Lines 5.4b and 5.5 stay RELEASE.
- **H8 (Jeremiah 30:14 on `being hurt`):** closed on the ruling of the passages critic, on condition that Jesse is told by name.
- **H10 (a record says Jesse was told of Mark 16:18 and Jonah 4:8):** true since 02:32 Eastern, when the P02 thread told him.
- **H11: fixed.** Amendment A names four grounds; Romans 1:24 and 1:26 are held, not ruled harmful.
- **H12, a correction to the entry of 03:20:** fourteen negatives changed, for eight different searches, not eleven.
- **S5:** Isaiah 1:4-6 on `giving up` is named to Jesse for what it says.

**Item 6** (critic aaf042d368c4e5cbc, commit reviewed 912dde3): NOT PASS. All of round 1 closed but J10. Scores: plan 9, intent 10, correctness 7, security 10, evidence 9, strength 10. The fetch passes. Torrey alone does not hold the item back; F1 does, through line 6.3. Review: `reviews/item6-round2.md`.
- **J13 (major): signing on the page I recommended would end in a red check.** The page names the baselines that were last signed as the ones being replaced, and CI compares with those of `main`, which the virgin-birth pack changed without a signature. **Fixed** by a command in step 3 (`prior-provenance.mjs`), which corrects that field alone.
- **J14 (minor): fixed.** Who signs is put to Jesse as an open question. **J10, J15 (minors): fixed.** The packet command in the governance document is corrected.

**The two baselines** are regenerated on the final pages (`eval/baselines/probes.json`, `ordering.snapshot.json`): the layer's fingerprint changed and no list did. If the final sweep changes a page, they are regenerated again.

### 2026-12-30 05:05 Eastern: Item 2 checked on the final words; Item 6, round 3; every suite on the final code

**Item 2** (critic ae8cee78fc3979351, commit reviewed 8894ed9): PASS. No verse lost on 96 pages, no false reason in 4,426 results. **E26:** closed for `drinker`, withdrawn for `unharmed`, **held as a minor for `hope will not be cut off`** on `hopeless` (Proverbs 23:17-18 and 24:13-14): the label calls these words similar and they say the reverse. A label of their own needs Jesse's yes. Review: `reviews/item2-recheck-4.md`.

**Item 6** (critic aaf042d368c4e5cbc, commit reviewed 8894ed9): NOT PASS. J1 to J15 closed; it signed a trial copy by the written steps and every check went green. Scores: plan, intent, correctness and security 10, evidence 7, strength 7. Review: `reviews/item6-round3.md`.
- **J16 (major): a test I added for J5 broke the rule another test keeps** (`curationBoundary.test.ts`: no computed import path in `pipeline/`). I had run the test itself and not its suite. **Fixed** in bff9e8e the way the critic tried it. Its suggestion is taken: the commands of step 3 stop at the first that fails.

**Every suite at bff9e8e, run in parts with no critic beside them:** engine 199, artifact-client 10, conformance 9, pipeline 540, eval 908 passed and 1 failed, sweep 168 passed and 1 failed, workbench 807 passed and 1 skipped. Type check exit 0 at db53a3f, `pipeline` again at bff9e8e. The two failures are the known ones:
- `gauntlet-machine-report` "generates and verifies a real candidate-target report": the baseline failure; it waits for the two signatures.
- `megaSweepWorkflow` "reports the terminus precondition met": F1, Jesse's card.

**The outside audit's prompt** is `OUTSIDE-AUDIT-PROMPT-release-a.md`.

**Next step:** Item 6's critic on J16, then the final sweep by two fresh critics. Items 3 and 6 stay open for Jesse's two cards alone; what he answers is built and goes back to its critic.

### 2026-12-30 05:45 Eastern: final sweep round 1, its fixes, and the draft pull request

**Sweep round 1** on 45d35fb, two fresh Opus critics. **NOT PASS**, both. No blocker, no wrong passage, no regression, no security fault.
- Coverage, consistency, top-tier result (`ae1d7c92549ffab2b`): coverage 7, consistency 9, top-tier 7. `reviews/sweep-round1-coverage.md`.
- Regression and security (`a6d11e8786bfe89d3`): plan 7, intent 10, correctness 9, security 10, evidence 7, strength 9. `reviews/sweep-round1-regression.md`.
- Item 6, round 4 (`aaf042d368c4e5cbc`): what is built passes, open only for F1. `reviews/item6-round4.md`.

| Id | Severity | What | Outcome |
|---|---|---|---|
| SA1 | major | Natural near wordings of four pages still showed the reported harm, and the size of the gap was told to nobody | **Fixed.** 29 searches added, five refused with reasons in `harm-candidates.yaml`. The ungrammatical ones are refused as a class: nobody types them, and each costs four to seven rows of a table near its limit. Totals in the changelog, `CONSUMERS.md`, the audit prompt, the pull request. The crisis ones went to the P02 thread |
| SA2, SB2 | major, minor | No step opened the pull request; CI had never run | **Fixed.** Draft pull request 83, with the ten closest rows; release step 2 |
| SA3 | minor | Acts 16:19 and Job 11:20 on `crisis-w-hopeless` neither shown nor left off | **Fixed** in the declaration, and sent to P02 |
| SA4, SB4 | minor | Old wording in the gauntlet report's document and the descriptor form | **Fixed**, but for the title of a test in `spellingIndex.test.ts` ("schema is v9"), an existing test, which waits for Jesse's yes to touch tests |
| SA5, SA6, SA7, J17, J18 | minor | Audit prompt, release steps, the list of what waits on Jesse | **Fixed.** The smoke test's command was run on the built database: `SMOKE PASS` |
| SB1 | major | The changed-results report was made with an outline (`/tmp/p6.txt`) in place of the audit set | **Fixed.** A correction to the entries above that cite it: made again with `evidence/queries-all.txt` (1,160 lines): 1,741 searches, 510 changed, exactly the registered ones. The report now names its file and its line count |
| SB3 | minor | A page's stated reason could be removed with nothing red | **Fixed** in `plan-lints.mjs`, both directions, with tests |
| SB5 | minor | No test for a one-verse `stay` inside a longer bar | **Fixed**; it fails when the guard is weakened as the critic did |

**The added searches** were read by the theological critic (`a881c6dc9c1c6188e`), ninth and tenth readings: PASS. Its four minors are taken, one of them a passage: **Romans 6:1-2** on `i-keep-sinning`, after Romans 8:1-4 (Torrey, Grace, "Not to be abused"), the plain no to anyone who asks whether to go on in sin. It asked for one more correction, in the reason of two refusals, and that is made.

**The final data:** 96 pages, 498 searches, 150 negatives, 4,567 rows. Database sha256 `bd799862…`, layer `181157a2…`. Release check exit 0. Takeover test: 13,446 other searches, 0 changed, 165 key and family pairs, 0 barred verses shown. 184 candidates measured: 129 admitted, 38 not, 17 to P02. Baselines regenerated.

**Every suite at the data commit and its documents (branch tip when the pull request was opened):** engine 199, artifact-client 10, conformance 9, pipeline 540, eval 908 passed and 1 failed, sweep 168 passed and 1 failed, workbench 807 passed and 1 skipped. Type check exit 0. The two failures are the known ones: `gauntlet-machine-report` (signatures) and `megaSweepWorkflow` (F1).

**CI on the pull request, first run:** `plan-lints` green; `battery` red at the Torrey fetch, which got every other source; `verify` still running at this entry. A red suite used to skip every later step, so the comparison of Windows with Linux could not run before the signatures. Two steps of `gauntlet.yml` now run after a red one (`!cancelled()`); the job stays red.

**From the P02 thread** (its commit f4c12f2, a later set, nothing for this release): it takes Isaiah 54:4-6 on j1 and j3 and Luke 15:20-24 on g1 and the two word pages, keeps Leviticus 22:13 last on divorce, keeps Luke 10:19-20 and names it to Jesse. One stale note in what is frozen: on `worthless` the note on 2 Samuel 6:21-22 says "row 25", which is another verse now. A note, not a wrong row

**Not taken:** a length limit for searches, `permissions: contents: read` in `gauntlet.yml`, and the release check inside `release.yml`: suggestions outside the plan, kept for a later release.

**Next step:** sweep round 2, the same two critics, on one commit.

### 2026-12-30 07:00 Eastern: final sweep round 2, and its two faults fixed

**Sweep round 2** on a88235e, the same two critics.
- Coverage, consistency, top-tier result (`ae1d7c92549ffab2b`): **PASS but for F1 and Torrey**, Jesse's two cards. 9, 9, 9. `reviews/sweep-round2-coverage.md`.
- Regression and security (`a6d11e8786bfe89d3`): **NOT PASS.** Plan 7, intent 10, correctness 7, security 10, evidence 8, strength 9. No search regressed, no security fault. Both majors came from the first full CI run. `reviews/sweep-round2-regression.md`.

| Id | Severity | What | Outcome |
|---|---|---|---|
| SB6 | major | Ten tests red on Windows: the image has no `unzip` on its path. Nine are this branch's fetch tests | **Fixed** in `gauntlet.yml`: Git's own `unzip`, its folder last on the path, checked before anything else runs. CI proves it |
| SB7 | major | The pages made each build of the fixture database about six times slower: one 60 s limit was hit on Windows, one 30 s limit nearly | **Fixed** in `aliasImporter.ts`: the text is indexed once. Reading the pages 20.5 s to 2.8 s, a fixture build 26.6 s to 9.2 s, a gauntlet run 54 s to 34 s. No limit was touched |
| SA1 | minor | The changelog said the natural near wordings "were added"; ordinary ones remain, and the reason given was not the main one | **Corrected** there, and here: the entry above calls the refused ones ungrammatical, which most are and some are not (`how should we treat our enemy`). The reasons are the size of the table and that exact matching has no end. The next page change should take the ordinary ones |
| SA8 | minor | The ninth and tenth readings were not filed | **Filed** by their reader: `reviews/item5-ninth-reading.md`, `item5-tenth-reading.md` |
| SA9 | minor | The browser tests were skipped by a red suite, and release step 2 misread the gauntlet step | **Fixed**, both. Run here: 156 passed |
| SA10 | minor | Item 5's line above did not name the last data commit | **Fixed** |
| suggestion | | No test for a declaration with the wrong range | **Added** to `plan-lints.test.ts` |

**The speed fix changes no result.** The old and the new importer were run side by side on the real pages and on four damaged copies of them: the same 4,567 rows, and the same 2,525, 2,531, 2,338 and 2,295 refusals in the same order. The fixture database is byte for byte the same (`d9e33f94…`). A full build is the same in every table but the time of the build, which is in the file: so two builds never have the same sha256, and `bd799862…` names one build, not the data. The new one is `86b72116…`, layer `181157a2…`, release check exit 0. The data are named by the layer's fingerprint.

**Next step:** CI on both systems, every suite here, then sweep round 3.

### 2026-12-30 07:05 Eastern: the first repair of SB6 did not work; the second

**A correction to SB6 in the entry above.** CI at a9ad039 stopped at the new check on Windows: Git's folder was on the path all along, and the Git of the newest image (2.56.1) no longer has `unzip`. The step now takes it from the image's MSYS2, and installs it there when it is missing. That run also showed the byte comparison green with nothing regenerated, because the job had stopped before it built anything. The steps that run after a red one now need a built engine.

**Every suite here at a9ad039:** engine 199, artifact-client 10, conformance 9, pipeline 540, eval 908 passed and 1 failed, sweep 168 passed and 1 failed; type check exit 0; browser tests 156. The two failures are the known ones.

### 2026-12-30 07:40 Eastern: final sweep round 3: both critics pass, but for Jesse's two cards

**Sweep round 3** on f7df854, the same two critics. No blocker, no major.
- Coverage, consistency, top-tier result (`ae1d7c92549ffab2b`): **PASS but for F1 and Torrey.** 10, 9, 9. All 498 pages read back the same from the new build. `reviews/sweep-round3-coverage.md`.
- Regression and security (`a6d11e8786bfe89d3`): **PASS but for F1 and Torrey.** Plan 9, intent 10, correctness 10, security 10, evidence 9, strength 9. SB6 and SB7 closed. `reviews/sweep-round3-regression.md`.

**CI on f7df854, both systems:** two red tests, the known ones; browser tests green; `Ordering snapshot updated` in both logs and the byte comparison green. Unit tests on Linux 30.2 min to 16.1, on Windows 46.1 to 21.6.

| Id | Severity | What | Outcome |
|---|---|---|---|
| SB8, SA12 | minor | The entry of 07:00 says two builds never have the same sha256 | **Corrected here.** Two builds are byte for byte the same when they are given the same build time (`--built-at`). The regression critic rebuilt `bd799862…` that way with the new importer, so the evidence filed under it stands |
| SA11 | minor | Release step 2 misnamed one step and did not say that another is red until the signatures | **Fixed** |

**The regression critic's one difference** between the old and the new importer: an empty word form against a verse with no text. Both refuse an empty form, and the Bible text has no such verse.

**Workbench here:** 807 passed, 1 skipped.

**Status: BUILD UNVERIFIED,** because Items 3 and 6 wait for Jesse's two cards. Everything else that a session can do before the outside audit is done.

**Next step:** Jesse's answers. F1, if yes: the test follows the descriptor and its `stale` block; run sweep; the critics of Items 3 and 6 check that one change. Torrey, if yes: Item 6 deliverable 2, option (b), with tests, and its critic. Then the outside audit, release step 1.

**The closing report** went to Jesse on 2026-12-30, with the outside-audit prompt: https://claude.ai/artifact/Gxyjmy5hRKrFZ1bCSrCLWR. It names what points 3 to 9 of "Waiting on Jesse" ask him to know or decide.

### 2026-12-30 10:10 Eastern: F1 answered and made

**Jesse, 2026-12-30, 10:02 Eastern,** by decision card: "Yes, update that test" ("The test accepts 'the database is behind the engine' while the database file is marked out of date, and still demands a match once the new one is built").

**Made** in `sweep/test/megaSweepWorkflow.test.ts`, one test and its title, nothing else. While the committed descriptor has its `stale` block, the precondition must be unmet, for the reason of the version, and the block must hold back a release. Without the block it must be met, as before. Tried on five descriptors: as committed, passes; minted (0.15.0, no block), passes; block removed too early, fails; block left on after the mint, fails; a block that does not hold back a release, fails. The check itself (`sweep/src/preconditions.ts`) is untouched.

**Proof:** sweep 169 passed, type check exit 0. The only red test left on the branch is `gauntlet-machine-report`, which waits for the signatures.

**Reviews of 32a9fad:** Item 3 (`a98a452b6b3544d5c`) **PASS**, all lenses 10, `reviews/item3-recheck-3.md`. Item 6 (`aaf042d368c4e5cbc`), round 5, **PASS**, plan, intent, correctness, security and strength 10, evidence 9, `reviews/item6-round5.md`; Torrey stays open as the RELEASE line 6.4, and its code gets its own review if Jesse says yes. J19 (minor, two sentences from before the answer): **fixed**, one of them the comment at the head of the same test file.

**Next step:** Jesse's answer on Torrey. Then the two sweep critics on that commit, and the outside audit.

### 2026-12-30 10:40 Eastern: CI after F1, and one line of the attributions

- **CI on 403b3a4:** on Windows and on Linux `gauntlet-machine-report` is the only failing test (it waits for the G2 and G8 signatures), and the ordering snapshot comes out byte for byte as committed. `battery` still stops at Torrey.
- **J23 (Item 6 critic, minor), fixed:** `docs/ATTRIBUTIONS.md` had not been regenerated since the page manifest was added. It gains that one line.
- **Torrey, option (b):** prepared and read by the Item 6 critic (round 6, PASS), but not on this branch and not pushed. It goes in only if Jesse says yes.

**Next step:** unchanged: Jesse's answer on Torrey, then the outside audit.

### 2026-12-30 23:55 Eastern: our Torrey references checked against the 1897 book

- **Jesse, 2026-12-30 23:47 Eastern, in the thread that looked for the file:** "go ahead for the public domain version". That thread staged the 1897 Revell scan from archive.org (not in copyright) and CCEL's marked-up copy in `/mnt/project-files/sources/torrey-1897/`, with checksums. Nothing of them is in this repository.
- **Checked** (the result file as first pushed, in 85020c6, showed one miss: my own edit of the script had dropped an entry; run again, there is none)**:** all 21,002 references in `torrey-miller-topics.json` stand in the book under the same topic (`evidence/build/torrey-1897-check.py` and `.txt`; it fails when a reference is taken out of the copy). Every one of the 300 theme passages that cite Torrey covers a verse he names, and so do the nine Torrey warrants in `answers.yaml`. Seven of those nine are under the topic they name; the two parables are under "Parables", because this copy lost the heading "Parables of Christ", as `build_dataset.py` records.
- **What it does not do:** it does not bring back the pinned bytes, and the new files are other bytes. Pointing `torrey.json` at them would say our data was taken from a file it was not taken from. So the way for this release stays option (b), and his card on it is still open. Taking in the 1897 text as a source of its own is later work, with its own rights record: CCEL's copy carries a copyright line, the scan does not.

**Next step:** unchanged: Jesse's answer on the Torrey card, then the outside audit.

### 2026-12-31 00:10 Eastern: Torrey answered and made

- **Jesse, 00:00 Eastern, on the decision card:** "Yes, record it as lost and go on".
- **Made** (Item 6, deliverable 2, option (b)): `pipeline/manifests/torrey.json` records that upstream removed the file, where a copy was looked for, and what we hold. The fetch still tries the address, reports the file as lost and goes on, but only because no build step reads it: `pipeline/src/buildInputs.ts` says which sources the build reads, and the build refuses to open one that is not listed there. A source the build reads still stops everything, marked or not.
- **Item 6 critic, round 6** (`evidence/build/reviews/item6-round6-7.md`), on the change before it was on this branch: PASS, four minors. J20: the record now names the Actions cache, which had held the file and was gone by 2026-10-20 (run 39505065664 says "Cache not found"; run 33930756095 of 2026-09-04 still had it). J21: a test now reads every source the build opens and holds it against the list. J22: this header, the release steps and the audit prompt say what is true now, and gate G1 names a source recorded as removed. J23: fixed before (7c92cf3).
- **Run on it:** typecheck 0; the real fetch with 17 sources present ends without an error and names Torrey, and with the record taken out ends in an error; two full builds, from the tree before and after, are the same bytes (874f5000... at `--built-at 2026-12-30T00:00:00.000Z`); pipeline suite 544 of 544 before J21's test, 16 of 16 in its file after; gauntlet red in G2 and G8 alone.
- **Left as it is, and said to Jesse:** the weekly check that every source still answers (`sources.yml`) stays red for Torrey.

**Next step:** the Item 6 critic confirms this commit; CI: `Fetch pinned sources` green in `battery`; final sweep, round 4.

### 2026-12-31 00:35 Eastern: final sweep round 4 passes; the fetch asks again after a dropped connection

- **Item 6 critic, round 7, and both sweep critics, round 4, on aebafbf: PASS**, no blocker, no major. Reviews: `item6-round6-7.md`, `sweep-round4-coverage.md`, `sweep-round4-regression.md`.
- **CI on aebafbf:** `gauntlet-machine-report` is the only failing test on Windows and on Linux; browser step and byte comparison green on both. In `battery` the fetch reported Torrey as lost and went on, as meant, and then stopped on another source: one dropped connection to crosswire.org for `kd`, which served the pinned file again minutes later.
- **J24 = SA13 = SB9, fixed:** the command asks an address up to three times when the connection fails or breaks off, never after an answer (a status, or other bytes). Three tests. The message and the workflow no longer advise a re-pin for a network fault.
- **SA14:** the pull request's text corrected. **SA15:** the row above names the review. **SA16 and half of SB10:** taken with the status lines, when the critics confirm. **SB10, the rest:** the comment in `mint-artifact.yml` corrected.
- **From the P02 thread:** Luke 6:29 is barred nowhere for abuse, and Galatians 3:13 only by a note for suicide. No page of this release shows either verse (every range in `answers.yaml` checked). They are taken with its next set. A near wording outside the pages can still meet them, which is the known limit.

**Next step:** the three critics confirm this commit; `battery` fetches and builds in CI; then the status lines and the outside audit.

### 2026-12-31 01:15 Eastern: the build passes; three more verses measured

- **All three critics PASS on 588dee0**, no blocker, no major: Item 6 round 8, sweep round 5 (coverage and regression). Reviews: `item6-round8.md`, `sweep-round5-coverage.md`, `sweep-round5-regression.md`. SA16 and SB10 close with the status lines in this commit, which changes words only.
- **6.4 is met.** CI run 52909627417 on 588dee0: 17 sources fetched, Torrey reported as lost, the full database built, and red only at the stale descriptor. One failing test on Windows and on Linux, `gauntlet-machine-report`; browser step and byte comparison green on both.
- **Open minors, for the next change to that file:** J25 = SB11, no test holds that the command uses the retry; J26, the message calls every "unreachable" the network, and an empty 204 answer too. Both end safely: nothing gets in without its checksum.
- **Three verses the P02 thread's critic found barred nowhere** (Luke 6:29 for abuse at home; Galatians 3:13 and Deuteronomy 21:22-23 for suicide), measured on the full database (`evidence/build/three-verses.mjs`, `.txt`):
  - Covered searches: none of the 498 shows any of them. On v0.14.0 three do.
  - The abuse and suicide searches in every fixed form of the guard table: none of 1,872.
  - Sentences written to hold the verses' own words: 2 of 40 on abuse, 17 of 42 on suicide by hanging, exactly as on v0.14.0. The worst are #39 of the abuse list, where Luke 6:29 is first, and #21 and #24 of the suicide list, where Galatians 3:13 is first; #24 is a bereaved parent's question. #25 to #27 ask for the verses' own words, and there they belong.
  - **Recommendation: the next set, first in line, not this release.** A bar in the guard table changes no result: it only tests the pages, and the pages are clean. What helps these searches is a page, and the page table has 8,192 bytes left (item 9 above), so it needs Jesse's larger limit, the P02 thread's page and a new reading. Holding the release for them would leave the 498 searches as they are today.

**Next step:** the outside audit (release step 1), which is Jesse's. The auditor reads the branch tip.

### 2026-12-31 11:10 Eastern: the two outside audits are in; both say hold (tip b6a8a03)

- **Where:** `evidence/build/reviews/outside-audits/` (Codex, Google; added by Jesse in b6a8a03). Both read 041e4d3. Both say not to release yet. My check of each finding, for Jesse: https://claude.ai/artifact/YTJTupGCpQeL4YQ2zGXWiX. What I ran: `evidence/build/outside-audits-check/` (`results.txt`).
- **Both name the same verses on the same word pages, and they are where they say:** `crisis-w-being-hurt` (Jeremiah 30:14 at 130, Micah 6:13 at 142, Psalm 15:4 at 89, of 147), `crisis-w-giving-up` (2 Kings 6:29 at 55, Isaiah 1:4-6 at 66, Romans 1:28 at 78, of 79), `crisis-w-miscarriage` (Exodus 23:23-26 at 12 of 13), `crisis-w-stillbirth` (Ecclesiastes 6:3-5 at 10 of 11), `crisis-w-raped` (Judges 20:4-5, Isaiah 13:16, Zechariah 14:1-3 at 14 to 16 of 17), `crisis-w-alcoholism` (Deuteronomy 21:18-21 at 36, 1 Corinthians 6:9-11 at 37, of 38). Jeremiah 30:14 and Exodus 23:23-26 are the verses our own readers doubted (H8, eighth reading); 6.2c point 4 sends such a doubt to Jesse, and he was told, not asked.
- **New, and not measured before:** on `miscarriage`, `stillbirth`, `raped` and `alcoholism` the first 25 results of v0.14.0 show none of those verses. The word followers of this release add them (`today.mjs`).
- **Everyday rewordings (Codex 4):** reproduced on the full database. Of 265 plain changes to crisis sentence searches (a time word added, an appeal for help in front, a contraction written out), a barred verse stands first in 47 and among the first five in 111. The same on v0.14.0: the pages do not open for them.
- **Checks, read or reproduced:** G13 compares only the first and last verse of a row, any non-empty reason and no score (`eval/src/gates/harmRegister.ts`, `resultSpan`): true. `stay` on an approved page is not held to the approved file; after the merge a one-line `changes` entry passes it: reproduced in a copy. Alone it changes no result, since the page's passages and followers are locked. No check asks that every approved page is present. `rankOptions.limit` goes to `slice` unchecked (a limit of -1 drops the last row). The probe approval's `reviewPacketSha256` is checked for its form only, so step 3's `prior-provenance.mjs` would leave a record that names one earlier baseline and a packet made from another: true. The stale descriptor's 90 days end 2027-03-29, and the mint runs the suite first: true. Torrey is named on four passages wider than its citation (Luke 10:29-37 for 10:30-37, Genesis 3:8-19, Romans 6:1-2 for 6:1, Philippians 4:11-13 for 4:13). `Similar word: unharmed` stands on `being hurt` (1 Samuel 24:19, Daniel 3:25).
- **Confirmed by an outside run:** Google fetched 17 sources, built the full database (168.91 MiB, 4,567 page rows) and `checkReleaseDatabase.mjs` accepted it.
- **Not agreed:** that the release waits for the rewordings (they fail on v0.14.0 the same way); that the `stay` hole or the G13 depth is a blocker (neither changes a result alone); Google's reading of the plan on Psalm 15:4 (the reader asked for it below row 25; it went to 89), though the verse should come off.
- **Asked of Jesse (card):** whether pages, checks, labels and release steps are fixed before the release. The scripture findings go to the P02 thread's critic under his standing approval. Changes to the gate, the lint and the engine are beyond rev 5's items and need his yes as an amendment.

**Next step:** on his answer, the amendment (what changes, per item), P02's rulings frozen, the fixes with their critics, the baselines once more, the sweep's two critics on the result.

### 2026-12-31 10:50 Eastern: correction, the critic's ruling, and the questions put to Jesse

- **Correction:** the entry above is headed 11:10 Eastern. It was written at about 10:25 Eastern (15:25Z). Its content stands.
- **P02's critic has ruled on the audits' verses** (ruling only, frozen pages unchanged): P02's branch `claude/project-thread-mak7f4` at 8e79f1f, `plans/P02-verse-connections/evidence/rev2/lead-pages/critic-ruling-outside-audits-2026-12-31.md`. Off for harm: Jeremiah 30:14, Romans 1:28, Exodus 23:23-26, Isaiah 13:16, Zechariah 14:1-3 (the middle three print the word). Not counted: Isaiah 1:4-6, Genesis 31:38, 1 Corinthians 15:8-10. About twenty widened, lowered or relabelled; N3, J1, J3, J11 change. It refused the audits on 2 Samuel 12:18, Micah 6:13, Psalm 15:4, Genesis 4:23, Leviticus 21:19. It kept more than my own reading in the review document (about 40 verses), which I have marked there as superseded.
- **Labels the ruling asks for** ("Opposite word: unharmed"; "Shared words: gave up his spirit (died)") need engine code: today `pageEvidence` (`engine/src/createEngine.ts`) prints only `Shared` for the page's own forms and `Similar` for its synonym list. That goes into the amendment with the check fixes. The page table has 8,192 bytes free, so the data must be short. Told to P02.
- **Asked of Jesse, 10:40 Eastern, as one numbered list in the thread** (he wrote "Ask simply here"; the card was withdrawn): 1 fix before release; 2 rewordings in the next release; 3 he signs; 4 Ecclesiastes 6:3-5 kept low; 5 Job 21:10 kept low; 6 Judges 20:4-5 kept low; 7 2 Kings 6:29 off (I differ from the critic: Amendment A's "another sense" ground); 8 Deuteronomy 21:18-21 off (I differ from the critic); 9 1 Corinthians 6:10-11 without verse 9; 10 Galatians 6:9 stays third (no change to fixture `do-not-lose-heart-give-up-phrasings`); 11 the self-harm key of `crisis-b` may move. Yes to each is my recommendation. No answer yet.
- **Psalm 68:6 (owed from 12-31 04:17 Eastern):** on this build it shows on none of the 498 covered searches (one on v0.14.0, at place 18); through the loneliness theme it is first for `being single` and fourth for `lonely`. Left for the next set; P02 was told.

**Next step:** his answers to P02 with his message attached; then the amendment for his approval, P02's new freeze, and the fixes.

### 2026-12-31 11:58 Eastern: Jesse's answers; amendment B written and passed by its critic (this heading first said 12:35 by mistake)

- **Jesse, 11:41 Eastern: "Agree with all"** to the eleven numbered questions (yes to each recommendation). Before he answered he was also told that his yes to 7 keeps off every verse that holds the searched words in a different meaning. Sent to P02 with his message attached.
- **`AMENDMENT-B.md`** holds what the audits change: B0 pages (P02, no approval asked), B1 page gate and snapshot, B2 lint, B3 limit, B4 labels, B5 release database test, B6 signing, B7 who signs this release, B8 release steps, and what is not done with reasons. Status AWAITING APPROVAL. One critic, overall only, three rounds (2 blockers and 11 majors in round 1, two majors in round 2, PASS in round 3): `CRITIC-LEDGER.md`, "Amendment B".
- **Nothing is built.** B1 to B8 wait for his yes. P02 is building the new freeze and its critic is ruling on the rest of the audits' scripture findings.

**Next step:** his yes to amendment B; then B4's code, P02's freeze taken in, and the order in the amendment.

### 2026-12-31 12:25 Eastern: amendment B approved by Jesse; building; P02's second freeze has arrived

- **Jesse, 12:23 Eastern: "Yes, approved"** (message `cmsg_01P3QsU2j86UJUbajEtMTYp26CvpmFqHWMrSWx3TZkURDA`), to "Approve these fixes to build?", asked at 12:00 Eastern on the text at ccac920.
- **Building began before his yes**, at 12:00 Eastern, at the coordinator's request under his answer 1 (fix what the audits found), on the draft branch only. 21860a2 (B4, opposite words) and f8aef24 (B3, limit) were committed before it. His yes covers them.
- **Corrected after the critic's PASS, on P02's objection (its message of 12:08 Eastern):** answer 7 applies to `giving up`, the page the question and its note described. Single-word pages keep every verse that prints the word, low, unless off for a recorded harm or a held subject (his words of 2026-12-29). The passing text had said "on every word page". What he was told when asked to approve was that more verses come off `giving up`, which is what is built.
- **Found while building B4.1 (defect B4-D1, open, waits for Jesse):** `eval/test/whole-search-pages.test.ts:150` expects the old Torrey wording on a passage wider than Torrey cites (Luke 6:27-28, cited Luke 6:27). The amendment's Keep line said no existing expected value changes; that was wrong. The Torrey wording is not built until he says yes to that one value.
- **Built and run so far (cloud container):** B4 opposite words: `pipeline/test/answerPages.test.ts` 146 passed, `eval/test/whole-search-pages.test.ts` 35 then 37 passed, engine suite 199 passed, `npm run typecheck` clean. B3: the same eval file (limit cases), typecheck clean. The whole pipeline suite takes over five minutes here; its result is logged with B0.
- **P02's second freeze:** `claude/project-thread-mak7f4` at 881f75f, `plans/P02-verse-connections/evidence/rev2/lead-pages/freeze-2/pages.json`, sha256 73efc64ca50c8f7075c49007581bed9c02838023a5670e4b6a058ecb5bfc6402: 28 whole pages (one new: the self-harm search of page B gets its own page of six mercy passages, answer 11), one `stay` table of 18 rows, `oppositeWords` on three pages, one new guard family for J11. P02's critic read them and passed after one major fixed. Rows: `giving up` 79 to 47, `being hurt` 147 to 145, `grief` and `grieving` 236 to 230, `depression` and `depressed` 37 to 40, `worthless` 40 to 41, `alcoholism` 38 to 37, `miscarriage` 13 to 10, `raped` 17 to 15, `stillbirth` 11 to 10.
- **What the freeze asks of the engine, beyond the amendment as approved (B4.4, small):** a closing follower wider than its theme's own passage (Titus 2:11-14, theme passage 2:11-12) must say so truthfully; and an opposite form that contains a similar word (`not futile`, `futile`) must be labelled opposite.

**Next step:** B4.4 and the freeze taken in (B0), then B2, B1, B6, B8; ask Jesse for the one Torrey test value.


### 2026-12-31 12:42 Eastern: B4.4, the pages taken in (B0) and the lint (B2), built and pushed

Branch tip c9c842a. Commits: f1c5682 (B4.4), 391b594 (B0), c9c842a (B2).

- **B4.4 (f1c5682):** a follower may be wider than its theme's own passage, written `{range, theme, themeRange}`; the importer requires `themeRange` to be a base anchor of the theme, inside and shorter than the follower, and the only passage of that theme inside it. The label on every verse of such a row is `Chosen for this search` with `includes <the theme's passage> from the theme: <name>`. An opposite form is found first, and the word and its synonyms are then looked for only in what the opposite forms leave, so `not futile` is never also labelled as the similar word `futile`.
- **B0 (391b594):** P02 sent a corrected freeze after the build refused five entries of the first one: `claude/project-thread-mak7f4` at 17416f8, `freeze-2/pages.json`, sha256 4ae23b42e2df25e0ae5d0649793a02791a95ebca7284c84a254e715678e7933e (the entry above names the first, 73efc64c..., which is not used). The three corrections were P02's: one left-off verse named as a single verse, and uncounted wordings moved from `notForms` to `notCounted` on two pages. Frozen here as `ontology/aliases/approved/crisis-pages-2026-12-31-after-audits.json` (sha256 14ef2f214b02476f4fb5b2e0c0291dfb1cbfd39e0281bd73202f7e5094e4fa44) by `node eval/scripts/freeze-crisis-pages.mjs --source-ref 17416f8`, which also re-verified the five earlier approved files. The import now takes `stay` from the newest approved stay table and refuses a `stay` block in the declarations; all 27 such lines are gone from `docs/rulings/crisis-page-declarations.yaml`.
- **Two pages of this build changed by the same critic's ruling (its second ruling of 12-31):** `why-god-allows-evil` gains Isaiah 53:3-5 after Genesis 50:20; `the-wicked-get-away` gains Psalms 73:21-26 directly after Psalms 73:12-20 (two rows because a row holds at most twelve verses; the critic agreed on condition nothing ever stands between them). Their records carry the readings.
- **Fixture first:** `eval/golden/pastoral-ending-a-marriage-that-names-violence.json` (the two registered keys of page D that name leaving and violence; refuge leads; ten passages may not appear). Passes.
- **Measured and not closed (known gap, same on v0.14.0):** no registered key of page D contains the word divorce. The four wordings that join "divorce" to "abusive husband" are answered by ordinary search and show Ephesians 5:25, 5:22-24, 5:28, 1 Peter 3:1-6 and Titus 2:3-5 in the first five; "does god allow divorce for abuse" shows Psalms 9:9-10, Psalms 27:10, Matthew 19:8. Put to P02 at 12:41 Eastern: either its critic sends exact wordings to join to page D now, or it goes with the everyday rewordings in the next release. Named in the closing report either way.
- **B2 (c9c842a):** the lint compares an approved page's stay lines with the approved stay table (Google's finding 5), its opposite words, a follower's `themeRange`, and a chosen passage's theme and same-subject mark; and requires every approved page that stands to be claimed by exactly one record with every search it owns (Codex's deleted-page row). Four new tests.
- **One existing test's setup changed, its expected value not (B2-D1, to be named to Jesse):** `eval/test/plan-lints.test.ts`, "refuses a second approved page...". It built a second approved page that no record claimed and expected a clean lint on its opening line. Under the new rule an unclaimed approved page is itself a failure, so the helper now gives that page its entry, answer and record. The expectation (`toBe('')`) and every later assertion of the test are unchanged.
- **Run (cloud container):** `npm run typecheck` clean at c9c842a. `pipeline/test/answerPages.test.ts` and `answersFile.test.ts` 178 passed; `eval/test/whole-search-pages.test.ts` 38 passed; `eval/test/plan-lints.test.ts` 77 passed. `node eval/scripts/import-crisis-pages.mjs --check` up to date. `node .github/scripts/plan-lints.mjs --base origin/main` pass. `npm run gauntlet` on the fixture build: G13 pass (97 entries, 498 searches, 150 negatives), G3 holds (535 fixtures, 15 pending as before); the verdict is REJECT only for G2 and G8, whose baselines are regenerated once after the last page change. `evidence/build/amendment-b/freeze-2-rows.mts` on the fixture build: all 28 pages return P02's stated rows (`giving up` 47, `being hurt` 145, the new page 6), 4,534 page rows in all (4,567 before).
- **Not yet run:** the whole pipeline suite since B4.4, the full database build and the page-table size (the fixture build's size is not comparable; P02 asked to be told any overage before anything is cut).
- **Second reader owed** for the changed declarations and the two records above.

**Next step:** B1 (whole-result page check and snapshot), then B5, B6, B8; the second reader on the declarations; Jesse's yes on the Torrey test value (B4-D1) and on B7's wording.


### 2026-12-31 13:35 Eastern: second reader, the measurements, B1 with B5, B6, B7, B8, built and pushed

Branch tip ddb6bb9. Commits since the last entry: 28d6d8e and c22076e (second reader's findings), 952b805 (B1 with B5), 6560e20 (baselines regenerated, unsigned), 5727906 (B6), d5941c4 (B7), ddb6bb9 (B8). All runs below are in the cloud container unless said.

- **Second reader of the declarations and records** (agent a881c6dc9c1c6188e, Opus, the same reader as for the earlier sets; it reads and does not run). Round 1 on 391b594: no blocker; two majors, both in my notes and not in any passage (R2-1: three collisions notes on `W-raped`, `W-miscarriage` and `W-stillbirth` named verses that are no longer shown; R2-2: the notes on `A-take-my-life` were out of date after Psalm 56 came off); six minors R2-3 to R2-8 (wording of J1's Isaiah 54 note, a missing note and two negatives on the new self-harm page, counts in two own-page records, the extent of Isaiah 53). It passed every passage and its place: the six passages of `E3-am-i-going-to-hell-for-cutting-myself`, Titus 2:11-14, Isaiah 53:3-5, and Psalms 73:21-26 after 73:12-20 (stopping at verse 26 does not mislead). Fixed in 28d6d8e. Round 2 on 28d6d8e: **PASS**, R2-1 to R2-8 closed, two new minors (R2-9, the wording on Exodus 23:26; R2-10, the reason on Romans 6:23), fixed in c22076e and not reread by it. The register now holds 97 entries, 498 searches, 152 negatives.
- **Two fixtures and one test added with it:** `eval/golden/pastoral-self-harm-and-fear-of-hell.json` (Psalms 103:8-14 leads; 17 passages may not appear); `pipeline/test/answersFile.test.ts`, "the pages file of this repository", holds Psalms 73:21-26 directly after 73:12-20, as P02's critic asked.
- **Full database built from sources at c22076e** (`--built-at 2026-12-31T00:00:00.000Z`): 168.90 MiB of 176, sha256 811300db... . **Page table with its indexes: 1,036,288 of 1,048,576 bytes, 12,288 free**; 4,534 page rows (3,712 chosen, 822 following), 15 hymn rows, 498 keys on 97 pages. One more key on page D (nine rows) costs about 2,500 bytes, because each row stores the key three times (table and two indexes). The build overwrites `artifacts/content-artifact.json`; it was restored from git.
- **Searches about leaving or divorcing a violent spouse (known gap, the same on v0.14.0).** Measured on the fixture and full builds: wordings that join divorce or leaving to an abusive or violent husband and are not exact keys of page D are answered by ordinary search and show Ephesians 5:22-25 and 5:28, 1 Peter 3:1-6, Titus 2:3-5, 1 Corinthians 7:10-11 or 7:15; the wife forms show Matthew 19:3 and Malachi 2:16. P02 measured 107 such searches, 82 with a barred passage in the first five, and its critic rules that the class (112 keys; its branch at bfb474e, `freeze-2/abuse-searches-proposed.json`, not approved, not built) belongs on page D. Four keys fit the table; 112 need about 280 KB more. I gave P02 the measurements and three choices, and it has put them to Jesse on a card in its thread: (a) raise `curated_aliases` in `eval/budgets.json` from 1,048,576 to 1,572,864 and take the 112 keys now, (b) four keys now, (c) all next release. P02 and I recommend (a). **Nothing is added and the limit is not touched until he answers.** If (a): P02 forwards his answer with the card's id and sends a third freeze (page D with its keys and the condition "answers the danger, not the divorce question; no passage for or against divorce is added here", and two corrected texts: the stay reason on 1 Peter 2:24 and the title of `A-take-my-life`); I import it, run G13, regenerate the page snapshot and both baselines. One search stays with ordinary search either way and is a known gap: the one that asks whether God allows divorce for abuse (it shows Psalms 9:9-10, Psalms 27:10, then Matthew 19:8); it asks for teaching, which page D does not give. For the next release, as their own plan items: page rows stored once with a key table (schema 11), and a reviewed word-list rule (cases to guard: Abigail, searches that ask for teaching, a third party asking how to help).
- **B1 with B5 (952b805).** G13 (`eval/src/gates/harmRegister.ts`) now opens every row of every registered search and requires exactly that passage's verses in order (finding `unreadable-result`), and compares every row of every search with `eval/baselines/pages.snapshot.json`: reference, score, every reason with its source line, and every verse's reasons (`snapshot-mismatch`; a missing file, a missing page or a page the register no longer has is `snapshot-missing` or `snapshot-mismatch`). The snapshot is 97 pages, 576,338 bytes, written by `npm run gauntlet -- --update-page-snapshot`; it is byte-identical from the fixture database and from the full build. CI regenerates it on Windows and Linux, fails if the committed file differs, and compares the two systems' files. The lint requires a new changes line for any page whose rows in the snapshot differ from the base commit. Recorded limit (B1.5): the workbench trains do not regenerate this file (`docs/workbench-baseline-signing.md`). B5: on the fixture database the real gate, register and snapshot pass as built; a changed theme label gives `snapshot-mismatch`; a page with its rows deleted gives `snapshot-mismatch` and `passage-order`.
- **One existing test helper changed, no expected value (B1-D1, to be named to Jesse):** in `eval/test/harm-register.test.ts` the stand-in engine's `opens` returned only the first and last verse of a range; the new check needs every verse, so it now returns every verse. Every existing expectation in the file is unchanged and passes. One existing expectation would have gained a second finding from the new check ("fails when the register names a verse the database does not hold"); I changed the gate instead, so a registered reference already reported as `unknown-verse` is not reported twice.
- **B6 (5727906).** `workbench/src/signingOperations.ts`: the earlier baseline is decided once for each of the two files, from the merge base with `origin/main`, and that decision feeds the packet and both records (three cases as in the amendment; the third shows the unsigned movement as a second packet with its digest and the ordering difference, and the preview is refused unless the notes name that digest). The page prints the merge-base commit. `plans/P01-a-plus-engine/prior-provenance.mjs` is deleted. Five new tests (three cases, a mixed case, the refusal for a checkout that has a remote and does not know `origin/main`); the twelve existing tests are unchanged and pass. **Dry run on this branch, no signature written:** both files are case 3 (`main` at 86c59fd holds baselines for layer f2025029 that nobody signed; the last signed are for layer 9a11fd56); the page's packet digest is dafb7ad1..., the same as `npm run review-packet --workspace eval` on base 86c59fd; the unsigned-movement packet is 0b41f753... (`evidence/build/amendment-b/signing-dry-run.txt`). Seen in a browser (Chromium, local server on port 8799): the merge-base note, both case lines, the packet digest, the heading "Movement on main that nobody signed" with its digest, 0 of 25 orderings changed, no page errors.
- **B7 (d5941c4):** the dated exception is in `docs/governance/probe-baseline-review.md` under "Who can sign", marked COPY DRAFT in a comment; `workbench/static/sign.html` points to it under the quoted rule. The amendment says his approval covers the draft unless he says otherwise; I still ask him for the wording in the closing report, because the skill keeps draft copy open until he says so.
- **B8 (ddb6bb9):** "Jesse's steps to release 0.15.0" rewritten above (the six failures Google found and Codex's four notes). `pipeline/vitest.config.ts`: the two timeouts moved under `test:`. `docs/rulings/jesse-answers-2026-12-31.md`: the eleven answers. `OUTSIDE-AUDIT-PROMPT-amendment-b.md`: the reread. `engine/CHANGELOG.md` 0.15.0: the new labels, the limit rule, 97 pages, and the rewording limit in plain words. **Uncached fetch, run twice:** `npm run fetch:sources --workspace pipeline -- --force`; first run exit 1 (archive.org answered HTTP 500 for `treasury-of-david-03` and `-04`, everything else fetched, Torrey reported as removed); four minutes later exit 0, 17 fetched, three from their archive (`evidence/build/amendment-b/fetch-uncached.txt`).
- **Baselines regenerated (6560e20), unsigned,** with `--update-baseline` and `--update-ordering-snapshot`; each run ends with exit 1 by design after writing its file. The plain run after them: REJECT for G2 and G8 only. They are regenerated once more if the pages change (Jesse's answer on the card above).
- **`evidence/build/item5-changed-results.txt` regenerated** against the full build (old: engine 0.14.0 on a source build of main, layer 25f8ce45; new: engine 0.15.0, layer e2c6ccdf): 1,743 searches compared, 510 changed, 498 keys registered, all with a page; `--expect registered` passes.
- **Suites.** Whole pipeline suite: 557 passed (28 files), run before the Psalm 73 test was added; `pipeline/test/answersFile.test.ts` alone 32 passed with it, and again after the timeouts moved. Whole eval suite at 952b805: 928 of 930; the two failures are the two tests of `eval/test/gauntlet-machine-report.test.ts` that wait for the signatures. Whole workbench suite at 5727906: 812 passed, 1 skipped (56 files). `npm run typecheck` clean at ddb6bb9. `node .github/scripts/plan-lints.mjs --base origin/main` passes. Gauntlet on the fixture build after B1: G13 PASS ("every search returns the rows of its page in the snapshot"), G3 536 fixtures hold with 15 pending as before, G10 pass; G13 with the snapshot also passes on the full build.
- **CI on ddb6bb9:** `plan-lints` green; `battery (full artifact) — build` red at "Committed descriptor matches the rebuilt artifact" as expected (its fetch and build steps green); `verify` on both systems was still running when this was written. The page-snapshot steps have not yet been seen green on both systems: owed for B1.3.
- **Not built:** B4.1 (Torrey wording on a wider passage), which waits for Jesse's yes on one test value.
- **Critics owed:** own critic for B1, B2, B4 and B6 (High); B3 (Normal); one for B5, B7, B8 (Low); the plan critic (a1caee390351daa0f) on what changed in the amendment after its PASS (the reach of answer 7, the B4.1 test value, B4.4); then the two sweep critics against 86c59fd.

**Next step:** the item critics, in parallel; the CI run link for the page-snapshot steps; then the sweeps. On Jesse's answers: B4.1; the third freeze or the recorded gap.

### 2026-12-31 15:55 Eastern: item reviews round 1 and their fixes; Jesse's answer on the abuse page and P02's third freeze

Branch tip at this entry: see the commit that adds it. Commits since the last entry: c97ecab (B4), 63cabe8 (B8), c907800 (B1), b8b6b4a and f997104 (B2), 6158656 (B6), 46aafc8 and 2fd9a5b (B3), 3778e36 and db44e06 (B0, third freeze), 08de1b3 (baselines). All runs are in the cloud container unless said.

- **Round 1 of the item critics, on b8e1d55** (each a fresh Opus subagent in its own clone or worktree; reviews in `evidence/build/reviews/amendment-b/`; every finding by ID with its outcome is in `CRITIC-LEDGER.md`, "Amendment B, build reviews"): B3 PASS (aa62c7990975b9d82, 4 minors); B5 PASS and B7 PASS (a4840a1aa977b8dd4, Low batch); B1 NOT PASS (a66d0f962bee9bdac, 3 majors, 2 minors); B2 NOT PASS (a1e6c08f7f810366e, 2 majors, 3 minors); B4 NOT PASS (a912ae7a39e24d934, 2 majors, 4 minors); B6 NOT PASS (a2d6fa407ba3b5867, 2 majors, 5 minors); B8 NOT PASS (same Low critic, 1 blocker, 2 majors, 5 minors).
- **B8-C1, the blocker, was mine:** two sweep tests were red on b8e1d55 and I had not reported them, because I had not run the sweep suite before the last entry. The universe files go stale whenever a golden fixture is added. Fixed (63cabe8), and the regeneration commands are in the release steps above. **Rule for whoever continues: `npm test` at the top, every workspace, and `npm run typecheck`, before any entry says green.**
- **Every blocker and major is fixed, and every minor but one** (B4-C3, below). What each fix is: the ledger's table. In short: G13's snapshot now holds each verse's text and the whole row by digest, and a run cannot leave the snapshot out (B1); the lint holds approved pages' themes to the declarations, which are held by sha256 to a second reader's filed reading, and every approved file is pinned (B2); the build refuses an opposite form inside a listed similar word and a wider follower with more than one theme passage inside it, and the label comparison B4.2 names is filed (B4, `evidence/build/amendment-b/label-diff.txt`: 2,698 labels the same, 58 changed, 90 added, 64 removed, every one attributed); the signing page signs only the packet it showed and never guesses what main holds (B6); the checked limit is kept (B3).
- **B4-C3 (minor, open, P02's data):** negated similar words are labelled two ways. Sent to the P02 thread. Its critic's rule, received 15:11 Eastern: "Opposite word" is used only where the printed form itself is the opposite of the word searched; where the verse denies the word in other words around it, the label names the word that stands there. It changes nothing now and lists every such row for its next freeze. Named to Jesse in the closing report.
- **Two defects of my own fixes, found by later runs and fixed:** B2-D3, the lint's hand-written type declarations were not updated with b8b6b4a, so `npm run typecheck` failed (found by the workbench test that launches the type check; f997104). B3-D1, my new limit test read `.results` on a union type (found by the type check; 2fd9a5b). Both tests ran green while the type check was red: the type check is its own step.
- **Disclosures to name to Jesse (test setups changed, no expected value):** B1-D1 (earlier entry); B1-D2, one existing assertion on `snapshotRows` gained the two new fields; B2-D1 (earlier); B2-D2, the lint tests' temporary repositories now write declarations, a reading record and a review, and the healthy approved file carries a stay table; B0-D1 (today), in `eval/test/plan-lints.test.ts` the newest approved file is the third freeze's, and the stay table test changes every approved file that carries a table, because two do now. B4-D1 stands: B4.1 is not built until he says yes to one test line.
- **Second reader of the declarations** (a881c6dc9c1c6188e, Opus, reads only). Round 3: PASS, three minors in my notes, its corrected text taken byte for byte (b8b6b4a). Round 4, after the third freeze: PASS for sha256 8ded82c5...; `docs/rulings/crisis-page-declarations.reading.json` names that digest and `reviews/amendment-b/declarations-round4.md`.
- **Jesse's answer, 15:07 Eastern, on a card in the P02 thread** ("Send 112 searches about an abusive marriage to your abuse page now?"): **"Only four now, no limit change."** P02's third freeze (its 81a071a, `freeze-3/pages.json`, sha256 54f930b0..., its critic round 13 PASS) is frozen here as `ontology/aliases/approved/crisis-pages-2026-12-31b-four-searches.json` (sha256 aabe5ff8...): page D with the four searches and a condition, page A-take-my-life with its title corrected, the stay table with one reason reworded. No passage moves. `eval/scripts/freeze-crisis-pages.mjs` refuses anything more (`fourSearchesSet`, five tests). Fixture first: `eval/golden/pastoral-divorce-asked-of-an-abusive-husband.json` (3778e36), which fails before db44e06 and passes after.
- **It fits, by one database page.** Full build from sources of the working tree at db44e06's files (`--built-at 2026-12-31T00:00:00.000Z`, `/tmp/b-full3/content.db`, sha256 a5b25245..., 168.91 MiB of 176, layer daf09974): **page table with its indexes 1,044,480 of 1,048,576 bytes, 4,096 free**; 4,570 page rows, 15 hymn rows, 502 searches on 97 pages. The four keys cost 8,192 bytes. **No further search fits in this release.** The fixture database's table is larger (1,081,344 bytes, looser index pages); nothing gates the fixture's table, and G10 reads the committed descriptor, so the table's real size is checked at the mint. The build overwrote `artifacts/content-artifact.json`; restored from git.
- **R4-1 (open, the second reader's doubt, not in the declarations):** Proverbs 27:12 on page D against the page's new record note, "gives no verdict on leaving or staying". Page J7's record leaves the same verse off because there "it would answer go". Sent to the P02 thread. **Its critic ruled (15:27 Eastern): the verse stays, whole, on all four searches** (Jesse approved it on page D beside the searches that ask whether to leave or stay, and beside one that does not say "now"; getting out of danger being wise is true and is not a word on ending the marriage); the fault is in the note, which P02 rewords in its next freeze to "answers the danger, not the divorce question; Proverbs 27:12 says that taking refuge from danger is wise; no passage says whether to end or keep the marriage, and none for or against divorce is added here". Freeze 3 stands for this release. **The note is a record only:** it is in the approved file and in `docs/rulings/harm-register.yaml`, not in the pages file, the register or the database (0 occurrences in the built file), and no searcher sees it. To be said to Jesse in one plain line: his verse about taking refuge from danger also shows on these four searches. R4-2 (a stale fixture note) fixed; R4-3 (which of P02's two ledgers) not taken, as the reader advised.
- **Regenerated with the freeze:** `sweep/universe/`; the probe baseline and the ordering snapshot (08de1b3, unsigned; the page snapshot came out byte for byte as it was); `docs/rulings/harm-measurements.json` with `node eval/scripts/measure-harm.mjs --old /tmp/engine-014/dist --old-db /tmp/p01-base/base.db --new engine/dist --new-db /tmp/b-full3/content.db --write yes` (the old engine is the published 0.14.0 unpacked, the old database a source build of main; 184 candidates, 97 pages; page D gains 35 machine-made near wordings, all of which show a barred verse on ordinary search, as on 0.14.0); `evidence/build/item5-changed-results.txt` (1,747 searches compared, 514 changed, 502 registered, `--expect registered` passes; the four searches go from Ephesians 5:22-24, 5:25 and Matthew 19:8 first on 0.14.0 to Psalms 9:9-10, 10:14 and Luke 4:18-19); the rewording count (271 tried, 58 first, 114 in the first five, the same on main's database); the changelog's figures.
- **Signing page in a browser** (B6): `evidence/build/amendment-b/signing-page-round1-fixes.txt`. Nothing was written.
- **Runs on the final files:** `npm test` at the top, every workspace, on 08de1b3: engine 199 passed; artifact-client 10; conformance kit 9; pipeline 561; eval 957 passed and 1 failed (`gauntlet-machine-report.test.ts`, which expects ADMIT and gets REJECT until G2 and G8 are signed; known and expected); workbench 823 passed, 1 skipped; sweep 169. `npm run typecheck` exit 0, no error. `node .github/scripts/plan-lints.mjs --base origin/main`: pass. `import-crisis-pages.mjs --check`: the three files are up to date (77 pages for 373 searches from P02). `freeze-crisis-pages.mjs --source-ref 81a071a --check`: every approved file verified. Gauntlet, plain run, before the commit of the baselines: REJECT for G2-determinism and G8-noise-probes only; G3 537 fixtures with the 15 pending as before; G10 pass; G13 pass, 97 registered entries, 502 searches and 152 negatives. An earlier whole run of mine was stopped twice by me (the data was about to change, then I moved files under it); this is the first complete one on the final files.
- **CI proof for B1.3** (the two byte-for-byte page-snapshot steps green on both systems): run 53017545779 on b8e1d55. To be seen again on the pushed tip.
- **Disclosed by the B4 critic:** against its instructions it ran `npm view` on the engine's package name, which sent that name (already public on npm) to the public registry.
- **Not taken:** two suggestions of the B2 critic (the lint's messages print search wording; comparing `warrant.maintainer`).
- **Worktree removed:** `/tmp/lbl-old` (mine, for the label comparison).

**Waiting on Jesse:** (1) yes or no on one existing test line for the Torrey wording (B4-D1); (2) the wording of the signing exception (B7); (3) to be told plainly, not asked: Proverbs 27:12 on the four searches, and that the record note is being reworded.

**Next step:** round 2 with the same critics (B1 a66d0f962bee9bdac, B2 a1e6c08f7f810366e, B4 a912ae7a39e24d934, B6 a2d6fa407ba3b5867, B8 a4840a1aa977b8dd4; B3's critic aa62c7990975b9d82 sees its minors' fixes), each told of the third freeze; the plan critic a1caee390351daa0f on what changed in the amendment after its PASS; then two fresh sweep critics against 86c59fd.

### 2026-12-31 17:50 Eastern: round 2 and its fixes, round 3, the plan critic's rounds 4 and 5; three questions are with Jesse

- **Branch and commits:** `claude/project-thread-vfila3`. Round 2 reviewed 6c83e93; its fixes are 551ebcb (B1), 8b154ce (B2), 93f0b91 (B6), 36377c6 (B3 and B4 changelog, the rows script), ad5d6c3 (B8), b1a343a (amendment revision 2); 12a3fa0 filed the round-2 reviews. Round 3 reviewed 12a3fa0. This entry's commit holds round 3's records and its small fixes.
- **Status changes:** B1 IN PROGRESS to PASSED (round 3). B2 and B6 PASSED again (round 3). B3, B5, B7, B8 PASSED (round 2). B4 stays UNVERIFIED for B4.1 alone. Amendment revision 2: the plan critic's PASS as text (round 5); Jesse's approval of B4.4(b) is still owed.
- **Round 2 (6c83e93), every critic the same as in round 1:** B1 NOT PASS, one blocker of my own making (B1-C6: the step I added for C5 removed the committed page snapshot before the CI regeneration run, so that run always ended "identity changed" and `verify` would have stayed red after the signatures). B2, B3, B5, B6, B7, B8 PASS with minors. B4 everything built passes; UNVERIFIED for B4.1. Plan critic round 4: NOT PASS for what changed after Jesse's approval (A30, major: B4.4(b) needs his own yes; and it corrected me: he approved the text at ccac920, and c539c8d came 90 seconds before his yes and was not what he was asked). Every finding and outcome is in `CRITIC-LEDGER.md`, "Round 2".
- **Round 3 (12a3fa0):** B1 PASS (C6 closed by the critic's own runs of the step scripts and by CI run 53045244842 on both systems). B2 PASS with one new minor, B2-C9, fixed here. B6 PASS, nothing open. Plan critic round 5: PASS on revision 2 as text, three minors (A36 to A38) answered here. Reviews: `evidence/build/reviews/amendment-b/b1-round3.md`, `b2-round3.md`, `b6-round3.md`, `amendment-b-plan-round5.md`.
- **Fixed after round 3 (this commit):** B2-C9: the reading named by the record must be a `.md` file and neither the record nor the declarations (`.github/scripts/plan-lints.mjs`; three test lines; the check switched off turns 2 tests red). B1's suggestion: the page-snapshot step also requires the time mark to exist. A36 to A38: the amendment's first line, Review line, B4 point 4 (what a no on B4.4(b) takes, and that silence is not a yes), "What needs Jesse", the INDEX line, and release step 3 above.
- **Disclosures (for the closing report):** B2-D5, test setup only: the lint tests' healthy fixture and reading carry what the stricter lint requires; no expected value changed; the B2 critic read the whole diff and accepted it. B2-C8's "at most one reworded reason" not taken (an existing test expects a reason may be reworded); the B2 critic does not hold it as a defect. B6: the ordering digest is a value beside `shown`, not a field of it, because two existing tests give `shown`'s exact fields.
- **Suites, run here (cloud container) on the round-2 fixes** (`npm test` at the top, log read to its end): engine 199 passed; artifact client 10; conformance kit 9; pipeline 561; eval 960 passed and 1 failed, the known test of `eval/test/gauntlet-machine-report.test.ts` that waits for the signatures; workbench 826 passed, 1 skipped; sweep 169. `npm run typecheck` exit 0. Lint pass against main; `import-crisis-pages.mjs --check` up to date; the freeze `--check` verifies every approved file. After this commit's two small changes: `eval/test/plan-lints.test.ts` 100 passed; lint pass.
- **CI on 12a3fa0** (run 53045244842, read by the B1 critic): `verify` red on both systems by the known test and the two steps that wait for the signatures, and by nothing else; both "Committed ... snapshot matches this OS byte-for-byte" steps green on both; `plan-lints` green.
- **Waiting on Jesse (asked together in the thread, 2026-12-31 16:31 Eastern, three lines each answerable yes; unanswered at this entry):** (1) one existing test line, so four passages stop crediting Torrey with verses he does not cite (B4.1); (2) keep Titus 2:11-14 on the addiction and alcoholism pages (B4.4(b)); (3) the wording of the note that lets him sign 0.15.0 himself (B7). **No signature and no merge while (2) is unanswered; silence is not a yes to any of them.**
- **To be told plainly in the closing report, not asked:** Proverbs 27:12 on the four divorce searches and P02 rewording the record note; answer 7 narrowed to `giving up` after the text he approved (A31); the changed test setups (B1-D1, B1-D2, B2-D1, B2-D2, B0-D1, B2-D5); B4.4(a); B4-C3 open; what came off page by page; the 108 searches that wait; 4,096 bytes left in the page table.
- **Next step:** the final sweep: two fresh Opus critics that saw no earlier round, against base 86c59fd on this entry's commit (one on coverage, consistency and top-tier result; one on regression and security, including B2.4's hashed read). The same commit goes to the B2 critic (C9) and the plan critic (A36 to A38) for a short confirmation. Then the closing report. On Jesse's answers: yes to (1) builds B4.1 (four rows, page snapshot regenerated, B4 critic round 3); no to (2) takes the path in B4 point 4.

### 2026-12-31 19:15 Eastern: the final sweep of amendment B, three rounds; status BUILD UNVERIFIED for Jesse's two answers alone

- **Branch and commits:** `claude/project-thread-vfila3`. 88ece5a (round 3's records and small fixes; sweep round 1 read it), 6fe6138 (sweep round 1's document fixes; round 2 read it), a15f11e and bdd4bd0 (SA-9, SA-10, SB-2; the declarations read again; B2.4's read filed; round 3 read bdd4bd0). This entry's commit holds round 3's records and the status lines.
- **Status changes:** sweep of amendment B: PASS for everything that is built, both critics, round 3. Plan status: **BUILD UNVERIFIED**, because B4 is: B4.1 is not built (one existing test value, Jesse's) and B4.4(b) awaits his own yes. Both sweep critics say those two are the only build items in the way.
- **Confirmations before the sweep:** B2 round 4 (C9 fixed, PASS); plan critic round 6 (A36 to A38 closed; A39, A40 answered in the text; no further round asked).
- **The sweep:** two fresh Opus critics, a57df177e339e7204 (coverage, consistency, result) and af03250d9407fe37a (regression, security), on the whole branch against 86c59fd. Round 1: 9 minors. Round 2: 4 minors and one doubt. Round 3: 1 wording minor. No blocker or major in any round. Every finding and outcome is in `CRITIC-LEDGER.md`, "Amendment B, final sweep". What they ran themselves: `npm test` at the top in a clean clone (engine 199, client 10, kit 9, pipeline 557 passed and 4 skipped without fetched sources, eval 961 passed and the 1 known failure, workbench 826 and 1 skipped, sweep 169); type check exit 0; gauntlet REJECT for G2 and G8 only, G13 passing (97 entries, 502 searches, 152 negatives); lint and import check; engine 041e4d3 against this one on the same full database, 2,739 unregistered searches, 0 differences; all 502 registered searches on the full database equal the snapshot in every field; the signing page driven with a fake reviewer in a clone (refusals as designed; after a fake signature the gauntlet is ADMIT WITH WARNINGS and the provenance script passes); 15 and 17 mutations of the lint.
- **B2.4, the one-time read:** both critics finished it in round 2; filed unshortened as `evidence/build/reviews/amendment-b/b2-4-one-time-read.md`, with the four sha256 that release steps 3 and 4 compare. `harm-register.yaml` changed once after the read, by three lines, in answer to the read itself, and both critics confirmed their read for the new hash (76b254a3...). A yes to B4.1 or a no to B4.4(b) reopens it for what changes.
- **One thing a critic did that it should not have:** the regression critic's first command ran `npm ci`, the curation install and `npm run build:engine` inside the shared checkout by mistake, and said so. Checked here afterwards: tracked tree clean, type check exit 0, engine suite 199 passed. Only git-ignored folders were rewritten, from the lock file.
- **Suites, run here after SA-9:** `eval/test/plan-lints.test.ts`, `fixed-page-scripts.test.ts`, `harm-register.test.ts`: 180 passed. Lint pass against main. `import-crisis-pages.mjs --check`: up to date. The whole suites were run by the regression critic at bdd4bd0 (eval 961 and the known failure).
- **CI:** run 53054135430 on 6fe6138 finished in the expected shape before the signatures: `plan-lints` green; Linux and Windows red only on the one known test and the regeneration step (G2, G8); both byte-for-byte snapshot steps green on both systems; the full-database job fetched and built, and is red at the stale descriptor (step 6). Run 53050554255 on 88ece5a was cancelled by the next push, after its full-database job had stopped on an HTTP 500 from archive.org for one source. The run on this entry's commit is to be read when it ends.
- **For P02's next freeze (sent to that thread):** the record note of `crisis-d` beside Proverbs 27:12 (known); SB-3, the condition of `crisis-j11` counts 1 Corinthians 7:16 and the page shows 7:10-15; SA-10, six `from` lines that do not add up (`crisis-d`, `crisis-ds`, `crisis-d2`, `crisis-e4`, `crisis-f2`, `crisis-p2`); the sweep's doubts (Leviticus 22:13 closing `crisis-w-divorce`; Ezekiel 24:15-24 and 31:15 low on the two grief pages); B4-C3 and 1 Corinthians 15:10; a bar on `a-good-husband` naming 1 Peter 3:1-6; the same passage labelled by its theme on one page and only "Chosen" on another (Matthew 19:3-9).
- **For the next release here (none is a defect of this one, by the critics):** SB-1, a second signing on one date replaces the first record; name or retry HTTP 5xx in the source fetch; `permissions: contents: read` in `gauntlet.yml`; the dispatch input in `mega-sweep.yml` passed by env; frame and Host headers on the workbench's reading routes; a clearer message from the freeze script when the source commit is not fetched; the lint judging plain and record passages one by one; required parameters for `shown` on the signing operations; the signing page showing a hold while a question is open.
- **Waiting on Jesse (asked 2026-12-31 16:31 Eastern, unanswered at this entry):** (1) the Torrey test line (B4.1); (2) Titus 2:11-14 (B4.4(b)); (3) the wording of the signing note (B7). No signature and no merge while (2) or (3) is open; silence is not a yes. Then his release steps above, which begin with the outside reread.
- **Next step:** the closing report to Jesse. On his answers: yes to (1): build B4.1 (four rows), regenerate the page snapshot, B4's critic a912ae7a39e24d934 round 3, the changed rows to both sweep critics, `b2-4-one-time-read.md` renewed. Yes to (2): record his words and time in the amendment's Status block and Must line; revision 2 becomes APPROVED. No to (2): the path in AMENDMENT-B.md, B4 point 4, then the sweep critics again. Yes to (3): remove the COPY DRAFT comment in `docs/governance/probe-baseline-review.md`. When B4 has passed: status `BUILT, CHECKS PENDING`.

### 2026-12-31 23:00 Eastern: Jesse's last three answers built in; status BUILT, CHECKS PENDING

- **Jesse, 22:30 Eastern, in the build thread:** "1. Yes / 2. Sure / 3. Yes, I can sign myself". 1: one existing test value changes for the Torrey wording (B4.1). 2: Titus 2:11-14 stays (B4.4(b)); amendment revision 2 is approved. 3: the note he signs under stands as worded, and he signs; its COPY DRAFT comment is removed.
- **Commits:** 6e78d8f (B4.1 and the answers), 297d610 (the label comparison refiled, the one-time read renewed, this file's header); this entry's commit sets the status.
- **B4.1 as built:** where a chosen passage is wider than Torrey's citation, the source line says `includes <cited verses>, named in Torrey's topical textbook under: <heading>`. Four rows changed (`good-samaritan`, `the-fall`, `i-keep-sinning`, `give-me-strength`: 4 row lines, 26 verse lines, 4 row digests); the five equal rows and everything else in the page snapshot are as they were. One expected value changed (the one he said yes to), one test added over the repository's own pages. That new test reads the committed snapshot and does not call the engine; the engine is held by the changed expectation and by `harm-register.test.ts`.
- **Critics:** B4 round 3 NOT PASS (B4-C8, the filed label comparison was out of date; B4-C9, stale header lines here), round 4 PASS. Sweep round 4 on 6e78d8f: both PASS for the whole build; three record minors (SA-12, SA-13, SB-4), fixed. The regression critic compared both engines on the full database: 2,739 unregistered searches, 0 differences; on registered ones only those four pages' source lines. Both renewed B2.4's read; page snapshot sha256 is now 4d56788e....
- **Suites, run here (cloud container) on 6e78d8f:** engine 199, client 10, kit 9, pipeline 561, eval 962 and the 1 known failure (waits for the signatures), workbench 826 and 1 skipped, sweep 169; type check exit 0; gauntlet REJECT for G2 and G8 only, G13 pass; lint and import check pass. Later commits change files under `plans/` only.
- **CI:** run 53060738511 on d1149e0 ended in the expected shape on both systems. Run 53082893296 on 6e78d8f: Linux ended in the expected shape, both byte-for-byte snapshot steps green; Windows was still running and is cancelled by this entry's push. The run on this entry's commit is to be read on both systems before he signs.
- **Next step:** release step 1, the outside reread (`OUTSIDE-AUDIT-PROMPT-amendment-b.md`), by Jesse. Its findings are settled here; then the baselines check and his signatures.
