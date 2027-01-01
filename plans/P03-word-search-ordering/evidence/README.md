# How these were produced

Every `.mts` here was run from a scratch directory `measure/` at the repository
root (`npx tsx measure/<script>.mts`), against the full-Bible fixture build
`pipeline/output/fixture.db` (`npm run build:fixture`). Their imports are
written relative to that location; copy one back to `measure/` to re-run it.

| File | What it is |
|---|---|
| `wordlist.json` | the 207 words surveyed: the battery's active single-word queries, Jesse's word-page words, and a stratified sample of corpus stems |
| `words.mts` | captured the 0.15.0 top-five for each word → `before-0.15.0-single-words.json` |
| `compare.mts` | re-ran the same words on 0.16.0 and diffed → `after-0.16.0-single-words.json` |
| `headline.mts` | printed the top rows with their reasons → `headline-after.txt` |
| `speed.mts` | latency over the battery, the 207 words and the six commonest words → `speed.txt` |

`before-0.15.0-single-words.json` was captured on Release A's tip `c80c053`
before any change in this branch.
