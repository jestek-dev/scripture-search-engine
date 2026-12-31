# B3, critic round 2 (commit 6c83e93; fixes 46aafc8 and 2fd9a5b; round 1 was b8e1d55). Tier Normal

## 1. Verdict: PASS
No blockers, no majors. All four round 1 minors and B3-D1 are fixed. One new minor, in the changelog's wording.

## 2. "Done when" and "Critic focus"
All met, re-run by me at 6c83e93: bad values throw a RangeError; null, undefined, 0 and 25 behave as stated, now on ranked searches too; the contract says so. The closing-row focus line now also holds for an options object edited after creation. No supported call starts to throw.

## 3. Defects
| ID | Status | Evidence |
|---|---|---|
| B3-C1 | fixed | `askedLimit` is used on the page, ranked and related paths. Putting the live read back at each one in turn makes the new test fail each time (page: 29 rows, not 5; ranked: 17, not 5; related: 0, not 4) |
| B3-C2 | fixed | `describeLimit` names the kind of value; tests cover 5n, [5], [], Number(5), a null-prototype object, true and a function, each a RangeError |
| B3-C3 | fixed | New ranked test for left out, undefined, null and 25. It fails when I make null mean zero |
| B3-C4 | fixed | `docs/CONSUMERS.md:156-159` agrees with the code |
| B3-D1 (builder's) | fixed | `npm run typecheck` exits 0; the test now also requires that related() returns rows |

**B3-C5 (new). Documentation. Minor.** `engine/CHANGELOG.md:67` says "The limit is read once, when the engine is created: an app that writes to its options object afterwards changes nothing." The second half is true of the limit only.
- Evidence: writing `maxPerGroup: 1`, or a lower `cross_reference` budget, to the same object after creation changed the results in my probe. `createEngine.ts` still spreads `options.rankOptions` on each call.
- Consequence: a developer may take it that the whole options object is fixed at creation, when two of its three fields are not.
- Fix: "an app that writes a new limit to its options object afterwards changes nothing".

## 4. Final challenge
None that blocks.

## 5. ENGINE_VERSION
No second bump is needed. I ran the b8e1d55 engine and this one on the same fixture database: 330 outcomes compared, 0 different, byte for byte. That is 22 calls (10 research searches, related() and passage() on 5 references, forSong(), themes()) under 15 option sets (none, empty, limits undefined, null, 0, 1, 2, 7, 25, 26, 200 and 1e308, and maxPerGroup with and without a limit). The diff agrees: for any value the check accepts, the same number reaches the same places.

## 6. Unverified and open release checks
Maskil's limit use when it takes 0.15.0 (ADVISORY). Windows not run. I reviewed only the B3 parts of b8e1d55..6c83e93; the third freeze, the lint, gate and signing changes belong to other critics.

## 7. Suggestions
None new.

## 8. Scores
Plan adherence 10. Intent fidelity 10. Correctness and no regression 10. Security 10. Evidence 10. System strength 10. Documentation 9 (B3-C5). Visual n/a.

## Commands
- `npm ci` (root and curation) exit 0; `npm run build:engine` clean; `npm run typecheck` exit 0, no errors.
- `cd engine && npx vitest run`: 199 passed. `cd eval && npx vitest run test/whole-search-pages.test.ts`: 40 passed.
- Four mutations with `-t limit`, each reverted: page, ranked and related live reads gave 1 failed each; null as zero gave 2 failed.
- Two temporary probes in one test file (removed): the comparison with b8e1d55, and writes to the options after creation.
