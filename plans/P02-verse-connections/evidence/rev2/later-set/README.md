# P02 later set (2026-12-30)

Changes ruled by the theological critic (round 11, `../lead-pages/second-reader-ledger.md`) after the release froze
commit 8c3e214. They are **not** in that release and the frozen files are untouched.

| Claim | Command | Expected |
|---|---|---|
| The frozen word pages are unchanged | `cd ../lead-pages && python3 -I build-word-pages.py <repo> && sha256sum word-pages.json` | `995aea2e...` |
| The later word pages pass | `cd ../lead-pages && python3 -I build-word-pages.py <repo> later && python3 -I check-word-pages.py <repo> ../later-set/word-pages.json` | `Problems: 0` |
| The three sentence-page changes meet no bar | apply `changes.json` to copies of the two `pages-amended.json` files and run `../crisis-rows/check-pages.mts <repo> <db> <folder>` | first batch 1 standing problem (E2), second batch 0 |

`changes.json` holds the sentence-page changes with their notes, what was ruled to stay, a stale note found in the frozen
file, the queued task on near wordings, and what is named to Jesse.
