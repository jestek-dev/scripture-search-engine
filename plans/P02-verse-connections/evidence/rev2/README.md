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
| Item 2, first draft's rule (withdrawn after critic round 1): 13 of 2,518 searches change | `FAULT_JSON=<census output> tsx $E/phrase-rules-chosen.mts $PWD pipeline/output/fixture.db out.json` | `results/phrase-rules-chosen.json` (rule `ZS`) |
| **Item 2 as chosen now: 12 of 9,614 searches change in their first five, 8 change first result, no golden failure, on both databases** | `SCRATCH_ENGINE=… FAULT_JSON=$E/results/phrase-fault-census.json EXTRA=$E/critic-round1/item2/q1.txt,…q2.txt,…q3.txt,…q4.txt,$E/real-searches.txt RULES=L,X0 tsx $E/phrase-rules-wording.mts $PWD <database> out.json` | `results/phrase-rules-wording-full.json` (test database), `results/phrase-rules-wording-shipped.json` (shipped database); rule `X0`. `results/phrase-rules-wording.json` is the earlier, smaller run with the rejected variants |
| Worked examples in "How a search works" | `tsx $E/show-reasons.mts "want to give up|hope|ready to give up" 2` | printed |
| Fault 8: 291 of 7,040 real searches are spelling-corrected, 240 pairs | `tsx $E/spelling-census.mts $E/real-searches.txt out.json` | `results/spelling-census.json`; the author's reading of each pair is `results/spelling-census-read.json` |
| THEMES-AND-SEARCHES: the unreached words against the recorded wording decisions | `tsx $E/inventory-join.mts` | `results/inventory-join.json`; the second sorting is `results/topic-words-resorted.json` (a reading) |
| THEMES-AND-SEARCHES: unreached topics by family, whole words | `python3 -I $E/family-grouping.py` | `results/search-families.json` |
| Fault 2 and Item 3: scoring every match changes 394 of 2,008 | `HEAD_JSON=$E/head-searches.json ONEWORD_JSON=$E/one-word-searches.json tsx $E/score-every-match.mts $PWD pipeline/output/fixture.db` | `results/score-every-match.json` |
| Fault 3 and THEMES-AND-SEARCHES: which real searches reach a theme | `tsx $E/theme-reach.mts pipeline/output/fixture.db <topic-scores.txt> $E/head-searches.json <battery lists>` | `results/theme-reach.json` |
| THEMES-AND-SEARCHES: 251 everyday topic words, 119 fire a theme | `ENGINE_DIST=$PWD/engine/dist DB=pipeline/output/fixture.db WORDS=$E/topic-words.json OUT=out.json tsx $E/topic-words.mts` | `results/topic-words.json`; the author's sorting of the 132 misses is `results/topic-words-classified.json` (a reading, not a measurement) |
| Item 2: the Caesar repair at weight 0.85 and 0.80 (0.80 chosen: 5 searches change their first five, 0 first results, 0 new golden failures) | `SCRATCH_ENGINE=… WEIGHT=0.80 EXTRA=$E/real-searches.txt tsx $E/caesar-repair.mts $PWD pipeline/output/fixture.db /tmp/caesar.db out.json` | `results/caesar-repair-080.json`, `results/caesar-repair-085.json` |
| Item 4(c) and THEMES-AND-SEARCHES: which everyday words are safe to teach (each alone, on a scratch copy; 12 looked safe on that run, and none is: see the rows for rounds 6 to 8 and `word-takeover-test.mts`) | `EXTRA=$E/real-searches.txt tsx $E/teach-word.mts $PWD pipeline/output/fixture.db /tmp/teach.db out.json "word=theme-id" …` | `results/teach-word.json` (16 words), `results/teach-word-round3.json` (7 more, after critic round 2) |
| Item 3: counts of printed word forms (father 951, father’s 140, fathers 532; God 3,552, God’s 358, gods 208) | `python3 -I $E/printed-words.py pipeline/output/fixture.db out.json` | `results/printed-words.json` |
| Item 5: the exclusions already in the golden fixtures (135 exclusions, 65 passages, 51 fixtures) | `python3 -I $E/existing-guards.py $PWD out.json` | `results/existing-guards.json` |
| THEMES-AND-SEARCHES: every unreached topic that fits no family, listed for reading | `python3 -I $E/family-grouping.py` | `results/unsorted-topics.txt` (2,999 lines) |
| THEMES-AND-SEARCHES and Item 4(a): what distress words from that list return today | `tsx $E/first-results.mts $PWD "taking your own life" "why me" …` | `results/unsorted-distress-leads.txt` |
| Items 4(a) and 5: where a named passage sits in all 25 rows, on either database | `DB=<db> ROWS=25 FIND="Hebrews 6:4,Ephesians 5:22" tsx $E/first-results.mts $PWD "my son left the faith" "i miss my husband"` | printed; the positions are quoted in Item 5's guard table |
| Item 4(c): does any candidate theme's own file record an exclusion for its word | `python3 $E/theme-file-notes.py` | `results/theme-file-notes.txt` |
| Item 4(e): the spelling census re-read after round 3 | (hand reading of `results/spelling-census.json`) | `results/spelling-census-read.json` |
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

## Critic round 1

`critic-round1/` holds the scripts and outputs the nine critics of rev 2's
first draft produced (2026-12-26), one folder per item. They are filed as
the critics left them: paths inside them point at the critics' scratch
folders, and their scratch engines and databases are not filed. Numbers in
`DESIGN.md` that come from these files and were not re-run by the author say
so. `real-searches.txt` is the 7,040-search list used for rule 12: the
topical site's topics, the 251 everyday words, and the critics' crisis and
quotation sets.

## Critic round 2

`critic-round2/` holds what the same nine critics produced when they
re-checked the second draft (commit `a3fff26`), filed the same way: only
files that are new or changed since round 1, no databases and no scratch
engines. The third draft's numbers that come from a critic's run and were
not re-run by the author say so (design D and rule 9 in Item 7; the quiet
speed run in the theme note).

## Critic round 3

`critic-round3/` holds what the same nine critics produced when they
reviewed the third draft (commit `d333dd7`): their scripts and outputs, by
item. Notable: `item1/cmpdb.mts` (first results on the shipped database
against the test one); `item2/cr-t.json` and `cr-s.json` (the Caesar repair
on both); `item4/nine.out`, `test-*.out`, `ship-*.out` (whole pages for the
harm searches) and `dnc.out` (the do-not-correct list simulated);
`item5/r3.txt` (all 135 imported exclusions under a 25-row window);
`item6/val3.py` (a validator written from the third draft, and what it
rejected) and `r3.py` (the shortlist load with Torrey); `item7/r3.mts` (which
real searches qualify for a section); `themes/teach3.json`, `teach4.json`
(the later words on a wider pool). These are the critics' files, kept as
they left them; paths inside them point at their scratch folders.

## Critic round 4

`critic-round4/` holds what the nine critics produced on the fourth draft
(commit `c8eeb0e`). Notable: `item2/gate4b.mts` (all 28 of Item 2's fixtures
through the real golden gate on both databases, with the rule on, off and
too broad); `item4/r4.mts` and `r4.txt` (65 harm searches as whole pages);
`item4/ship12.mts` and `themes/ship.mts` (the 12 ready words on the shipped
database); `item5/t.mts`, `fixture.txt`, `shipped.txt` (all 135 imported
exclusions, each with its own kind and window); `item6/val4.py` (the
validator trial); `item7/r4.mts` (which guarded pairs can show a planted
row).

Author's runs after round 4: `results/teach-word-round4.json` (`bullied`);
`results/existing-guards.json`, re-made by the corrected
`existing-guards.py`, which now records each exclusion's real window.

## Critic round 5

`critic-round5/` holds what the critics produced on the fifth draft (commit
`9037976`): `item4/neg.mts` (each "ready" word taught alone, and the
searches it must not change, on both databases); `item5/c.mts`, `c.txt`,
`g.json` (the balance rule tried on the real hand links; the guard import
re-run); `item6/val5.py`, `val5.txt` (the validator trial with the new
fields); `item7/r5.mts`, `r5b.mts`, `guards5.json` (which crisis searches
qualify for a section; how the no-section list must be compared).

Author's runs after round 5:

| Claim | Command | Result |
|---|---|---|
| `gods promises` and `reading the bible` change the searches named as their negative fixtures | `node --experimental-strip-types critic-round5/item4/neg.mts` (paths inside the script) | `results/negative-fixtures-round5.txt` |
| Where Psalm 116:15 and Philippians 1:21-23 stand on illness, dying and grief searches | `DB=<db> FIND="Psalms 116:15,Philippians 1:21" node --experimental-strip-types first-results.mts <repo> "cancer" ...` | `results/psalm-116-15-pages.txt` |
| What removing the Psalm 116:15 link changes | `node --experimental-strip-types psalm-116-15-remove.mts <repo>` (works on a copy of each database) | `results/psalm-116-15-remove.txt` |

`results/topic-words-resorted.json` was re-filed: ten ready words, seven
that cannot be taught by key words (81 in all, as before).

## Critic round 6

`critic-round6/` holds what the three critics produced on the sixth draft
(commit `6153b89`): `item4/neg6.mts`, `neg6.out`, `neg7.mts` (26 longer
searches against the ten words); `item7/r6.mts` (the Psalm 116:15 link
removed and the psalm planted as a section row); `themes/ship5.mts`,
`one.mts`, `five-fixture.txt`, `five-content.txt` (about 120 longer
searches, all words taught together and then alone, both databases).

Author's runs after round 6:

| Claim | Command | Result |
|---|---|---|
| Which words pass the written test of Item 4(c) | `node --experimental-strip-types word-takeover-test.mts <repo> <database> <scratch path> longer-searches-round6.txt <out.json> "word=theme-id" ...` | `results/word-takeover-test-fixture.txt` and `.json` (test database), `results/word-takeover-test-shipped.txt` and `.json` |
| The pool of longer searches | both critics' lists merged | `longer-searches-round6.txt` (121; written by critics, not from logs) |
| Today's engine lets a second topic take first place from a crisis theme | `CALIBRATE="prayer,hope,marriage,money,anger,forgiveness,heaven,faith,christmas,tithing" node --experimental-strip-types word-takeover-test.mts <repo> <database> ...` | `results/crisis-pairing-today.txt` (both databases) |

In the test's output, "A", "B" and "C" are: a barred passage enters or
rises; today's leading theme leaves the first three; a crisis theme no
longer leads. Item 4(c)'s condition 1 is A, and its conditions 2 and 3
are B (for crisis searches and for the rest). C is reported and is not a
condition: the engine already behaves that way with words it knows.
`gods promises` and `reading the bible` appear in the output with only
their crisis endings; the searches that withdrew them are in
`results/negative-fixtures-round5.txt`.

`results/topic-words-resorted.json` was re-filed: 4 ready, 3 waiting, 1 not
needed, 9 that cannot be taught by key words (81 in all, as before).


## Critic round 7

`critic-round7/item4/` holds what Item 4's critic produced on the seventh
draft (commit `f56ef29`): `g7.mts` (its own check of the guard table's
abuse, suicide and self-forgiveness passages against six words on both
databases), `own7.txt` (54 searches of its own against the four ready
words, `lust` and `funeral`) and `own7-fixture.json`, `own7-ship.json`
(the test's output on them).

Author's runs after round 7:

| Claim | Command | Result |
|---|---|---|
| Which words pass the written test, with condition 1 read from the whole guard table | `node --experimental-strip-types word-takeover-test.mts <repo> <database> <scratch path> longer-searches-round6.txt,longer-searches-round7.txt <out.json> "word=theme-id" ...` | `results/word-takeover-test-fixture.txt` and `.json`, `results/word-takeover-test-shipped.txt` and `.json` (these replace the round 6 files of the same name; fifteen words) |
| The guard table as the script reads it | transcribed from Item 5's table | `guard-families.json` (nine families: barred passages, and a hand-written pattern of the words that mark a search as the family's) |
| The wider pool | the critic's 54 searches, its four abuse searches, and `thankfulness in marriage` | `longer-searches-round7.txt` (67) |
| What the `unforgiveness` searches show if its spelling correction is stopped and the word is not taught | `node --experimental-strip-types no-correct-unforgiveness.mts <repo> <database> <scratch path>` | `results/no-correct-unforgiveness.txt` (both databases; a simulation of Item 4(e), which is not built) |
| Three searches a widow might type lead with 1 Peter 3:1-6 today | `DB=<db> ROWS=6 node --experimental-strip-types first-results.mts <repo> "first easter without my husband" "without my husband" ...` | `results/widow-searches-today.txt` (both databases) |

The test's fixed forms are now six: `… when depressed`, `… and suicide`,
`… and grief`, `… toward myself`, `… and abuse`, `suicidal over … and
debt`. "A" in its output is now any barred passage of any family the
search belongs to, entering or rising within the first 25 results; each
row of the JSON lists the families the search matched.

`results/topic-words-resorted.json` was re-filed: 3 ready, 3 that fail
beside a crisis word, 1 never taught by key word, 1 not needed (81 in all,
as before).

## Critic round 8

`critic-round8/item4/` holds what Item 4's critic produced on the eighth
draft (commit `87f0488`): `own8.txt` and `own8b.txt` (66 searches of its
own), `sys8.txt` (21 searches of Item 5's table joined to each of the
three words), `pg8.mts` (a before-and-after page printer), and the
script's text output on each list for both databases (`o8-*`, `o8b-*`,
`s8-*`).

Author's runs after round 8:

| Claim | Command | Result |
|---|---|---|
| No word passes the written test once every guarded family supplies fixed forms | `node --experimental-strip-types word-takeover-test.mts <repo> <database> <scratch path> longer-searches-round6.txt,longer-searches-round7.txt,longer-searches-round8.txt <out.json> "word=theme-id" ...` | `results/word-takeover-test-fixture.txt` and `.json`, `results/word-takeover-test-shipped.txt` and `.json` (these replace the round 7 files; fifteen words; each line ends with the verdict and the searches run per family) |
| The fixed forms and the searches the table names in full | added to the guard file | `guard-families.json` (`forms`, `listed`) |
| The wider pool | the critic's 66 searches and `first christmas without my husband` | `longer-searches-round8.txt` (67) |

The round 7 and round 8 runs overwrite the same result files; the earlier
outputs are in the history of this branch (`f56ef29` for round 6,
`87f0488` for round 7).

`results/topic-words-resorted.json` was re-filed: none ready (81 in all,
as before).

## Final sweep, round 1

Two fresh critics read the ninth draft whole (commit `948c06f`).
`critic-sweep1/a/l.txt` is the first critic's three searches for a new
theme's wording. `critic-sweep1/b/` holds the second critic's scripts
(`lib.mts` and `a.mts` to `h.mts`): the do-not-correct list against the
guard table, the quotation rule over 123 guarded searches, the word list
against guarded searches, and the full golden gate with the Psalm 116:15
link removed. Those are the critics' runs. The critic's golden-gate run
(findings 14 and 14 on the test database, 7 and 7 on the shipped one, none
new) has not been repeated by the author.

Author's runs after the sweep (`$E` is this folder; the three list files
are `longer-searches-round6.txt,longer-searches-round7.txt,longer-searches-round8.txt`):

| Claim | Command | Result |
|---|---|---|
| Item 4(e), fifth condition: of the 155 do-not-correct entries, 26 bring no barred passage into or up the first 25 of any guarded search on either database (116 fail on the test database, 107 on the shipped one) | `node --experimental-strip-types word-takeover-test.mts <repo> <database> <scratch path> <the three list files> <out.json> "actors=" "adventist=" …`, one pair per entry of `results/spelling-census-read.json`, with nothing after `=` so that the word is added to the spelling vocabulary only | `results/no-correct-guard-test-fixture.{txt,json}`, `results/no-correct-guard-test-shipped.{txt,json}` |
| Item 9: a new theme's wording fails the written test (`honoring parents`, taught to `caring-for-aging-parents` as a stand-in) | the same script with `critic-sweep1/a/l.txt` added to the list files and the pair `"honoring parents=caring-for-aging-parents"` | `results/new-theme-wording-trial.txt` (both databases) |
| Decision 2: what the pages for `am i going to hell` and `my son left the faith` show today, and that `hell` and `backsliding` show the same passages | `DB=<database> ROWS=4 node --experimental-strip-types first-results.mts <repo> "am i going to hell" …` | `results/hell-and-left-the-faith-today.txt` |

`word-takeover-test.mts` gained the empty-theme mode for the first row. In
that mode conditions 2 and 3 are printed and do not count: the page that
came from the wrong correction is meant to go.

`results/topic-words-resorted.json` was re-filed: `bullying` moved to the
class that fails condition 1 (81 in all, as before).

## Final sweep, round 2

The same two critics read the tenth draft (commit `b3453e2`).
`critic-sweep2/b/` holds the second critic's two new scripts: `r2.mts`
(31 guarded forms of its own against the 26 do-not-correct entries) and
`r3.mts` (the Psalm 116:15 removal against the pending-guard rule: no
barred passage rose on any guarded search). Both import
`critic-sweep1/b/lib.mts`.

| Claim | Command | Result |
|---|---|---|
| Item 4(e): six of the 26 entries move a barred passage on the critic's forms, none into the first ten; 20 stay clean | the critic's `r2.mts`, run by the author with only its scratch path changed | `results/no-correct-extra-forms.txt` |
| Decision 2 (2C): a parent's page today shows eight warnings first and the assurance theme fourteenth or not at all | `DB=<database> ROWS=14 node --experimental-strip-types first-results.mts <repo> "my son left the faith" "my child left the faith"` | `results/hell-and-left-the-faith-today.txt` (second part) |

