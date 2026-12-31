# B3, critic round 1 (commit b8e1d55; item commit f8aef24; base 86c59fd). Tier Normal

## 1. Verdict: PASS
No blockers, no majors, 4 minors.

## 2. "Done when" and "Critic focus"
All proofs were run by me in /tmp/crit-b3 (Linux container).

| Line | Verdict | Proof |
|---|---|---|
| -1, 2.5, NaN, Infinity and a string each throw, by test | met | `eval/test/whole-search-pages.test.ts`, "refuses a limit...": passes, and fails when I remove the guard or move it after `readMeta()` |
| null, undefined, 0 and 25 behave as stated | met | Tests cover all four on a page, and 0 on a ranked search. Ranked null/undefined/25 have no direct test (B3-C3); my probe confirms them |
| RangeError names the value, before any query | met | Probe with a counting `execute` port: 0 queries for every bad value tried; the control (limit 5) made 1. Exceptions in the wording: B3-C2 |
| The consumer contract says so | met | `docs/implementation-plan.md:353-357` agrees with `createEngine.ts:160-170`, `rank.ts:35-40` and `CHANGELOG.md:62-65` |
| Focus: a bad limit can no longer cut a page's closing row | met for every supported call | One unsupported route remains (B3-C1) |
| Focus: no supported call starts to throw | met | Valid limits 0, -0, 1, 5, 25, 1000, MAX_SAFE_INTEGER and 1e308 are accepted. Every `rankOptions.limit` in this repo is valid. The local Maskil and LH Worship Setlist checkouts pass no `rankOptions` (grep, read only) |

Every way in: the public methods take no per-call limit. `rankOptions.limit` is read at `createEngine.ts:230` (page), `:719/:766` (research, forSong) and `:851` (related). themes() and passage() use no limit. `rank()` itself does not validate, but is exported only from `./internal`.

No existing expected value changed by this item: f8aef24 only adds lines to the test file. The file is new since 86c59fd, and `engine/test` has no diff from 86c59fd. (f1c5682, item B4.4, later extended one expected list because it added two rows to that fixture page.)

## 3. Defects

**B3-C1. Correctness. Minor.** The limit is checked once but read again from the app's own object on each call (`createEngine.ts:163` against `:230`, `:719`, `:851`).
Evidence: created with `{limit: 5}`, then `held.rankOptions.limit = -1`: `grief` returned 229 rows of 230 and `forgiveness` returned 19, with no error.
Consequence: a plain JavaScript app that reuses and edits its options object still loses the closing row silently. Minor because the public type marks the field `readonly` and no consumer found passes it.
Fix: keep the checked value in a constant at creation and use it at all three places, with a test.

**B3-C2. Error handling. Minor.** The message misleads for some non-numbers (`createEngine.ts:167`).
Evidence: `5n`, `[5]` and `new Number(5)` all print "must be a whole number of zero or more, or left out; got 5"; `[]` prints "got " and nothing. `Object.create(null)` throws `TypeError: Cannot convert object to primitive value`, not the promised RangeError.
Consequence: the developer is told 5 is not a whole number. The value is still refused before any query.
Fix: for anything that is not a number or string, name its type (for example "got a bigint"), without `String()` on objects.

**B3-C3. Evidence. Minor.** No test sets null, undefined or 25 on a ranked search; the new test checks them on pages only, and ranked search only for 0. A search of the engine and eval tests found no assertion that an ordinary search returns 25.
Consequence: dropping `?? DEFAULT_LIMIT` at `:719` for null would not be caught by this item's tests. The behaviour is right today: my probe gave 25 rows, identical to the default, for null and undefined, and the ranked code is unchanged by the item.
Fix: add those cases to the ranked half of the test. BigInt could join the bad values.

**B3-C4. Documentation. Minor.** `docs/CONSUMERS.md:154` tells apps to set `rankOptions.limit` but not that a bad value makes `createEngine` throw, that null means the default, or that zero returns nothing.
Consequence: an app passing a computed or string limit learns of the new throw only at run time, unless it reads the changelog.
Fix: one sentence there.

## 4. Final challenge
The strongest remaining shortfall is B3-C1. It needs an app to write to a `readonly` field, so it does not reach major. No blocking shortfall.

## 5. Unverified and open release checks
- Maskil's limit use when it takes 0.15.0 (ADVISORY in the plan). The local checkout passes none; I did not confirm that checkout is current.
- I did not run the 0.14.0 engine beside this one. "Valid inputs unchanged" rests on the diff (the guard does nothing for valid values) and on the probe.
- Windows was not run.

## 6. Suggestions
- The plan names "engine tests" and `engine/test/`; the tests are in `eval/test`, which does run the engine's source. A small guard test in `engine/test` would keep it with the package.
- The contract states the limit inside the bullet about pages; it also governs ranked `research()`, `forSong()` and `related()`.
- `maxPerGroup` is still unchecked (outside this item).

## 7. Scores
Plan adherence 10. Intent fidelity 10. Correctness and no regression 9. Security 10. Evidence 9. System strength 9. Visual n/a.

## Commands and output
- `npm ci`, `npm ci --prefix curation --ignore-scripts`: completed.
- `npm run typecheck` on the fresh copy: exit 2, one error, `ontologyImporter.ts(18,34): TS2307 Cannot find module '@jestek-dev/scripture-engine/internal'`, because `engine/dist` was not built. After `npm run build --workspace engine` (clean): exit 0, no errors. CI builds first too (`gauntlet.yml:77,80`), so this is not a defect.
- `cd engine && npx vitest run`: 10 files, 199 passed.
- `cd eval && npx vitest run test/whole-search-pages.test.ts`: 38 passed.
- Mutations (guard removed; guard moved after `readMeta()`), run with `-t limit`: each 1 failed, 4 passed, 33 skipped; the failure is the "refuses a limit" test. Reverted.
- Probe (temporary test, removed) on the fixture database, bad values: RangeError for -1, 1.5, NaN, Infinity, -Infinity, "5", "", true, false, {}, [5], [], 5n, -1n, 0n, Number(5), a Symbol, a function and -1e-9. TypeError for a null-prototype object. The 0-query count was confirmed on -1, 1.5, NaN, Infinity, "5", true, {} and 5n.
- Probe, defaults: page `grief` 230 rows, ranked `forgiveness` 25, forSong 25, related 10. Identical output for no options, `{}`, limit undefined and limit null.
- Probe, valid limits: 0 and -0 gave 0/0/0/0 without throwing; 5 gave 5/5/5/5; 25 gave 25/25/25/10; 1000 gave 230/49/232/10. Compared over the rows both have, each list was identical to the default.
