# Evidence for P02 rev 2

Everything here runs against the real engine build. Nothing changes the
repository: the simulations use scratch copies of `engine/dist`.

Set up once, from the repository root:

    npm ci && npm run build:engine
    # the full-Bible test database used for search behaviour
    #   pipeline/output/fixture.db   (built by the repository's own fixture build)
    # the shipped database used for speed and size
    #   content.db from the v0.14.0 release (176,074,752 bytes)
    python3 plans/P02-verse-connections/evidence/rev2/make-scratch-engines.py engine/dist /tmp/p02-scratch
    export ENGINE_DIST=$PWD/engine/dist/index.js
    export SCRATCH_ENGINE=/tmp/p02-scratch/hooked/index.js
    export ALL_MATCHES_ENGINE=/tmp/p02-scratch/all-matches/index.js
    E=plans/P02-verse-connections/evidence/rev2

| Claim in DESIGN.md | Command | Result file |
|---|---|---|
| Fault 1: 619 of 8,534 searches score a partial match as whole | `tsx $E/phrase-fault-census.mts $PWD pipeline/output/fixture.db out.json` | `results/phrase-fault-census.json` |
| Rejected candidates for Item 2 (broad rules) | `tsx $E/phrase-rules-broad.mts $PWD pipeline/output/fixture.db out.json` | `results/phrase-rules-broad.json` |
| Item 2 as chosen: 13 of 2,518 searches change, no golden failure | `FAULT_JSON=<census output> tsx $E/phrase-rules-chosen.mts $PWD pipeline/output/fixture.db out.json` | `results/phrase-rules-chosen.json` (rule `ZS`) |
| Fault 2 and Item 3: scoring every match changes 394 of 2,008 | `HEAD_JSON=$E/head-searches.json ONEWORD_JSON=$E/one-word-searches.json tsx $E/score-every-match.mts $PWD pipeline/output/fixture.db` | `results/score-every-match.json` |
| Fault 3 and THEMES-AND-SEARCHES: which real searches reach a theme | `tsx $E/theme-reach.mts pipeline/output/fixture.db <topic-scores.txt> $E/head-searches.json <battery lists>` | `results/theme-reach.json` |
| THEMES-AND-SEARCHES: 251 everyday topic words, 119 fire a theme | `ENGINE_DIST=$PWD/engine/dist DB=pipeline/output/fixture.db WORDS=$E/topic-words.json OUT=out.json tsx $E/topic-words.mts` | `results/topic-words.json`; the author's sorting of the 132 misses is `results/topic-words-classified.json` (a reading, not a measurement) |
| Speed and size with more themes and links | `python3 $E/build-larger-databases.py content.db <dir>` then `tsx $E/speed-bench.mts <db> $E/speed-searches.json <label>` | `results/speed.jsonl` |

`topic-scores.txt` is the OpenBible.info topical data (CC BY 4.0), taken from
the snapshot pinned in `pipeline/manifests/openbible-topics.json` (sha256
`fee5234e…`). The battery lists are the 2026-10-22 audit's query files.

The golden fixtures are run through the repository's own gate
(`eval/src/gates/corpusGolden.ts`), with the same two engine instances the
gauntlet uses. On this test database the gate reports 14 findings before any
change, all of them pending fixtures; "no new failure" means that list did
not grow or change.

Known limits: the test database holds 1,835 cross-references where the
shipped one holds 341,095, so search behaviour that depends on
cross-references is under-represented; speed was therefore measured on the
shipped database. The shipped database has 288 themes (it predates the
virgin-birth theme); the test database has 289.
