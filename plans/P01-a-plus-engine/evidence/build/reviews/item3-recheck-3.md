# Critic recheck, round 3: P01 Item 3 at 32a9fad

## Verdict: PASS

F1 fixed. No blocker, major or minor open. (Jesse's yes is taken from the coordinator's message and the build log; I cannot see the card itself.)

## F1: the test does what the card says, and nothing else is weaker

One test and its title changed; sweep/src/preconditions.ts and the other four tests of the file did not. Tried in my own copy on descriptors I wrote:

| Descriptor | Result |
|---|---|
| as committed (0.14.0, block) | passes |
| minted (0.15.0, no block) | passes |
| block removed early | fails |
| block left after a mint | fails |
| block with blocksRelease false, or without it | fails (both) |
| `stale: null`, old or new engine | fails (both) |
| older engine, no block | fails |
| block, no engineVersion | fails |

The block cannot be a lasting way out: eval/test/release-contract.test.ts still demands a reason, a date and less than 90 days. The J43 half and the exit-2 test are as they were. Sweep: 169 passed.

## Item 3's own files since 8135340

engine/src unchanged. CONSUMERS.md and CHANGELOG.md only add true limits (a near wording gets the ranked list; a cut page's last score is above 1). harm-register.test.ts gains one assertion. The two baselines change only in the layer fingerprint. Nothing reopens the item.

## Lines that were still waiting

- 3.6: met. The sweep half is closed; the standing eval failure is the one main has. I did not rerun the full eval suite or gauntlet; I rely on my earlier runs and the committed evidence.
- 3.9: met, run by me now that the pages exist, on a source build (rows.db, 86b72115...) and on a fixture database I built. 13 golden fixtures have a search that is a page key, 12 active, 1 pending; no finding on any; G3 warns only of pending fixtures; no file in eval/golden changed since 0f4b469. The list equals the one in item5-gates.txt. G13 passes on both: 96 entries, 498 searches.
- All pages again: 498 pages, 4,567 rows, 9,067 verses, 0 faults.

3.7 was answered by Jesse. The rest stand as in earlier rounds.

## Final challenge

None.

## Scores

Plan adherence 10, intent 10, correctness 10, security 10, evidence 10, system strength 10. Visual n/a.
