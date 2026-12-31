# Sweep critic B (REGRESSION and SECURITY), round 1

Build: branch `claude/project-thread-vfila3` at 88ece5acae3f06d7ec2bea4f81e5899f2c51885d, base `main` 86c59fd, weight on 041e4d3..88ece5a.
"Ran" = I ran it in my own clones under /tmp (Node 22.23.5), except where a line says otherwise. "Read" = I read it only.

## Verdict

**Build as a whole: UNVERIFIED**, because B4 is: B4.1 is not built and B4.4(b) awaits the maintainer's yes. No blocker, no major found.

1. **Everything else, as if B4.1 and B4.4(b) were answered: PASS.** One minor (SB-1).
2. **Are those two the only things in the way? Yes, as build items.** Not build items, but still to come before a release: the B7 wording and the outside reread, the filing of the B2.4 reading, the signatures, and the release checks listed below. CI on 88ece5a is also not green-as-expected yet: Windows was still running, and the full-database job stopped at a host error (below).

## Disclosure: I broke one rule of my task

My first command meant to clone to `/tmp/sweep-b`, which already existed. The `cd` failed and `npm ci`, `npm ci --prefix curation --ignore-scripts` and `npm run build:engine` ran **inside the shared checkout `/home/user/scripture-search-engine`** (about 22:47 UTC). Git-ignored folders were rewritten: the `node_modules` folders and `engine/dist`. Tracked tree clean and HEAD 88ece5a (checked again at the end). Its `engine/dist` is byte-identical to a clean build in my clone. The earlier state of those ignored folders cannot be compared. If anyone relied on something hand-placed in them, reinstall. Nothing was written there afterwards.

## Findings

**SB-1. Minor. Security (integrity of the signing record). Existed before this branch.**
- Evidence (ran, fake reviewer, my clone): with a file already at `docs/reviews/<date>-j39-baseline-signing.md`, a valid signing with the same date replaces it without a word. The path holds only the date: `workbench/src/signingOperations.ts:1022`.
- Consequence: a second signing on one day (for example after a late baseline change) destroys the first review record in the working tree. Once committed it survives only in git history, while an earlier approval that named that path now points at other text.
- Closes it: refuse when the file exists, or add a short digest or counter to the name; one test.

No other defect found.

## Task 1. Regression

**Suites (ran, clean clone).** Typecheck rc 0. `npm test`:

| Package | Result |
|---|---|
| engine | 199 passed |
| artifact client | 10 passed |
| conformance | 9 passed |
| pipeline | 557 passed, 4 skipped |
| eval | 961 passed, **1 failed** |
| workbench | 826 passed, 1 skipped |
| sweep | 169 passed |

The one failure is the expected one, `gauntlet-machine-report.test.ts` "generates and verifies a real candidate-target report"; it passes after a fake signing (16/16). Eval is one higher than the stated 960 because of the test added for B2-C9.
Gauntlet: REJECT, only G2 and G8 fail; G13 passes (97 entries, 502 searches, 152 negatives). Tree clean afterwards. `plan-lints` against `origin/main` rc 0. `import-crisis-pages --check` rc 0 (77 pages, 373 searches).

**Existing tests (read, whole diff of tests).** No test file deleted; no skip, only or todo added. 041e4d3..88ece5a changes setups only, no existing expected value: that claim holds. Since `main`, existing expectations moved in three places: guardrail source count 23 to 24, SCHEMA_VERSION 9 to 10, and the mega-sweep terminus test. HANDOFF and the ledger record these as approved; I read that, I cannot confirm it.

**Unregistered searches unchanged (ran).**
- Engine 041e4d3 against HEAD on the same full database (sha256 a5b25245..., the build's file): 2,739 unregistered searches, 0 differences; samples of themes, related and passage calls identical.
- Database before and after amendment B: all 24 tables identical except `curated_aliases`, `meta` and `translations`. I put `translations` down to the build date and did not trace it.
- `changed-results.mjs --expect registered` (0.14.0 against HEAD): rc 0, output byte-identical to the committed file; 514 of 1,747 changed, exactly the registered ones.
- `measure-harm.mjs`: 184 candidates, 97 pages, no stale message. A pipe hid its exit code.
- Changelog figures 3505/2325/1728 and 2844/1833/1311 recomputed from the measurements file: match.

**G13 on the full database (ran).** Passes as built. Fails when an opposite mark is stripped, one page's rows are deleted, one verse's text is changed, or the snapshot file is missing.

**Guards really guard (ran).** Tests fail with each of these switched off: inner-verse check, limit check, signing "shown" check, lint of `stay`, lint comparison with the base snapshot, theme label on a wider follower.

**Non-negotiables.** No I/O, clock, random or locale call in `engine/src` (ran, grep). No AI at runtime and no new tokenizer option seen (read). ENGINE_VERSION may stay 0.15.0: it is unreleased and the layer fingerprint moves (read).

**CI (read through `gh api`).**
- Run 53045244842 (12a3fa0): both systems red only on the expected test and the regeneration step; both byte-for-byte snapshot steps green on Linux and Windows.
- Run 53050554255 (88ece5a): Linux the same expected shape (961 passed, 1 failed; both snapshot steps green); plan-lints green; **Windows still in its unit tests at my last look**. The full-database build failed in "Fetch pinned sources": archive.org answered HTTP 500 for `treasury-of-david-03`. Not a code fault. The agreement job is red only because of it.

## Task 2. Security between the pieces

- **Signing page (ran, own port, fake reviewer).** Listens on 127.0.0.1 only. Refused: cross-origin, null origin, text/plain, foreign Host on write (403); path traversal (404); no `shown`, extra keys, forged packet, prior-blob or ordering digest, wrong confirmation digest, changed form, bad or traversing date, snapshot edited after it was shown, moved `origin/main`. A correct signing writes exactly three files. Afterwards the gauntlet gives ADMIT WITH WARNINGS rc 0, the CI regeneration command rc 0 with a clean tree, and the provenance job's script passes. Packet digests equal the committed dry run.
- **Injection (read).** git is called with argument arrays; page text is set with `textContent`; the freeze script accepts a hex commit only, checks pinned sha256 and never overwrites an approved file.
- **Source fetch (read whole).** Nothing reaches `pipeline/sources` unless its bytes or unpacked content match the manifest. A source recorded as removed is passed over only if the build does not read it. Content-pinned archives are unpacked in a throwaway folder before they are judged; an archive that then fails leaves nothing.
- **Workflows (read).** No secret and no untrusted event text in the changed run lines; the mint judges the exact file before it attests or uploads.
- **Secrets and personal data (ran a pattern scan over added lines).** No key, token or email address in files. One commit carries a personal address as git author (ordinary git metadata). Local home paths, file and line count only: the filed Google audit (38 lines), `evidence/README.md`, `evidence/m*.mjs`, `reference/theme-association-notes/engine_association_baseline.md` (6). No secret in them.

## Task 3. The one-time read (B2 point 4)

sha256 at 88ece5a (ran, `git show 88ece5a:<path> | sha256sum`):

```
b3ed791e4e0c5b8f11892f7931ab05afd8cb3f01507c4f765ed8ea1ce5400024  eval/registers.json
95fcf59091f972f31552326d8f81db16975c156c5d7977cc3ff033483e7c81fa  eval/baselines/pages.snapshot.json
0fbb3225f37685bde0a5da9fa2b7fe3b2b294bfb2a608540e9d3f8a47b3dcd22  docs/rulings/harm-register.yaml
3e42ad142baa17f9f96361a52d2d4910f08630674c3e7d818cbc88cdff071f2e  ontology/aliases/answers.yaml
```

**What I read, exactly. This was not a line-by-line read of all four files:**
- `registers.json`: whole (28 families, 97 entries).
- `harm-register.yaml`: the 20 measured records whole. The 77 approved records not line by line; lint and the import check hold them.
- `pages.snapshot.json`: all 187 distinct label and source pairs read; every row's reference matched by script to the register's passages and followers (0 mismatches). Not every one of the 1,521 rows by eye.
- `answers.yaml`: not line by line; held by lint and by the import check.

If B2.4 needs one person to have read all four files whole, this reading does not meet that: the last three still need it. The words above should be filed as they stand, not shortened to "read whole".

**Could a later change remove a protection with no check turning red, beyond what B2 point 4 admits? I found none.** Changes made in my clone, tested against `main`, against 88ece5a as base, and with the import check:

| Change | vs `main` | vs 88ece5a | import check |
|---|---|---|---|
| Own bar removed (two pages) | silent | red | silent |
| Negative removed, measured page | silent | red | silent |
| Negative removed, `crisis-h` | silent | red | red |
| Conditions of `crisis-h`, `i1`, `j8` loosened | silent | red | red |
| Family bar removed; page loses a family; `stay` added | red | red | red |
| Measured page deleted everywhere | silent | red | silent |
| Snapshot deleted, or a label edited | silent (G13 fails) | red | silent |
| Approved file edited | silent (a pinned-hash test fails) | red | silent |
| Register deleted | red | red | red |

The import check also runs in the eval suite, so approved pages are held better than B2.4 says. What stays silent until this branch is on `main` is what B2.4 admits: own bars, and the 20 measured pages. After the merge all of it is red.

## Task 4. Compared with the ledger, HANDOFF and item reviews (read last)

No contradiction with what I measured. HANDOFF already tells the releaser to re-run on a 5xx. It also states that the page table has 12,288 bytes left of its 1 MiB limit; the next batch of pages will need that decision first.

## Could not verify / open release checks

- Windows on 88ece5a (running). On 12a3fa0 it had the expected shape; the commits between change the lint, its tests, the workflow step and documents.
- The full-database job on 88ece5a: must be run again until archive.org answers. I built no full database myself; I used the build's file.
- The cross-system page comparison: can first run after the signatures.
- `freeze-crisis-pages --source-ref 81a071a --check`: could not run, that commit is not in a fresh clone.
- B4.1 and B4.4(b): the maintainer's.
- That the approvals recorded in the ledger were really given.

## Final challenge

Strongest remaining shortfall: until this branch is on `main`, the own bars and the 20 measured pages rest on a one-time read, and mine covered `registers.json` whole but the other three partly by script. It is admitted in the plan and ends with the merge, so it is not a defect.

## Suggestions (not defects)

1. `.github/workflows/gauntlet.yml:542` and the closing line of `fetchSources.ts` explain "unreachable" and "mismatch" but not HTTP 5xx, which is what happened in run 53050554255; a 5xx is also never asked again. Name it, or retry it.
2. `a-good-husband` is a part (a) harm (1 Peter 3:1-6 stood first) but has no family and no own bar naming that passage. The page is `only`, so G13 allows no other row today; a bar would record why.
3. `gauntlet.yml`: add `permissions: contents: read` (existed before).
4. `mega-sweep.yml:195` puts a dispatch input straight into a run line; pass it by `env` (existed before, maintainers only).
5. The workbench: add `X-Frame-Options`/CSP, and a Host check on reading routes (existed before).
6. `freeze-crisis-pages`: say "fetch that branch first" when the commit is missing.

## Scores

| Lens | Score |
|---|---|
| Regression | 10 |
| Security | 9 (SB-1) |

These cover what is built; B4.1 is not scored.
