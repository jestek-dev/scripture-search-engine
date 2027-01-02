# Critic recheck: P01 Item 3 at 625d648 (compared with 850b361)

## Verdict: NOT PASS

One new major (F6: the documents apps are built from give the wrong default) beside F1, which stays with Jesse. Three new minors. The page code itself is correct on the built database.

## Answers to the four questions

1. **Can the unlimited page break a consumer?** Nothing in the repository: artifact-client 10, conformance 9, public surface and types unchanged. For apps, the risk is F6. Limits, measured on the 236-row page and on an ordinary search:

   | limit | page | ordinary |
   |---|---|---|
   | not set | 236 | 25 |
   | null | **0** | 25 |
   | 0 | 0 | 0 |
   | -1 | 235 (drops the last) | drops the last |
   | 2.5 | 2 | 2 |
   | NaN | 0 | 0 |
   | Infinity | 236 | all |

   Only null differs in kind (F8).
2. **Same order on every platform?** Yes. Groups are read one after another and placed by index; inside a group `ORDER BY v.verse_id, t.code` is a total order, because the table allows one row per verse and translation. The ORDER BY is needed: with the rows reversed by hand, 448 of 469 pages change (the merged row takes its targetId from the first verse). It must stay. At most 400 parameters a statement, under SQLite's old limit of 999.
3. **Does any result claim a word its verse does not print?** No. All 469 pages, 4,362 rows, 8,473 verses: 267 "Shared", 591 "Similar" reasons, each form printed by the very verse that claims it, and no "Similar" where the word itself stands. Every named theme holds exactly that range. No row without a reason. Range, text, order and score right on every row.
4. **Can G13 pass a wrong page?** Order: no. Content: in two ways, neither in today's data (F9).

## Defects

**F1, major, open (Jesse's).** sweep/test/megaSweepWorkflow.test.ts:71; sweep 168 passed, 1 failed, nothing else. As in round 2.

**F6, major (plan adherence, documents): the consumer guide still states the old limit, and the changelog leaves the change out.**
- docs/CONSUMERS.md:150-153: a page "can also be longer than the default 25 rows: the first row's `score` is the page's full length, and a higher `rankOptions.limit` shows all of it". An app now gets all rows with no limit set.
- engine/CHANGELOG.md:36-37 says only that a page is cut to `rankOptions.limit`; it does not say the default of 25 does not apply. Lines 44-48 list the reasons and omit `Similar word: ...`. CONSUMERS.md:146-147 and docs/implementation-plan.md:350-352 say only verses that hold the word follow; many rows hold a synonym only.
- Consequence: an app built from the guide expects 25 rows and receives up to 236. These files are Item 3's deliverable 7 and the contract three apps pin to.
- Fix: say in all three that a page returns every row unless the app sets a limit, how long one can be, and that a follower may hold a synonym, labelled "Similar word". Say it at `RankOptions.limit` (engine/src/ranking/rank.ts:35) too.

**F7, minor (performance): reading in groups is about 15 times slower than one statement a passage.** engine/src/corpus/repository.ts:1155-1184.
- Median of 9 on rows.db, machine idle:

  | rows | grouped | one per range | join on a list |
  |---|---|---|---|
  | 236 | 118 ms | 7.9 ms | 0.8 ms |
  | 140 | 72.5 ms | 4.4 ms | 0.5 ms |
  | 10 | 5.4 ms | 0.3 ms | 0.1 ms |

  An ordinary search takes 45 ms here. SQLite's plan for the 200 ORs is `SCAN v`: it reads all 31,098 verses and tests each against every range.
- Consequence: the longest pages take 2.7 times an ordinary search and come near G11's 150 ms; a phone will be slower. Minor because it stays inside the budget here.
- Fix, one round trip and an index search: `WITH r(s, e) AS (VALUES (?,?), ...) SELECT ... FROM r CROSS JOIN verses v ON v.verse_id BETWEEN r.s AND r.e ... ORDER BY v.verse_id, t.code`. Overlapping ranges would repeat a verse, so keep one of each.

**F8, minor (correctness, a step back from 850b361): `limit: null` empties a page.** engine/src/createEngine.ts:218, `rows.slice(0, options.rankOptions?.limit)`. `slice(0, null)` is empty, while an ordinary search reads null as "not set" (`?? DEFAULT_LIMIT`). The types forbid null, but an app in plain JavaScript or with a setting read from JSON can pass it, and a crisis page would come back empty with no error. Fix: `options.rankOptions?.limit ?? undefined`, with a test.

**F9, minor (evidence): two wrong pages that G13 passes.** eval/src/gates/harmRegister.ts:379-391.
- (a) A listed follower that is missing fails only if it is also in `mustFollow`. With `mustFollow` cut to one entry and every follower of the grief page after the 50th deleted, G13 passes. Today `mustFollow` equals `follows` in all 18 entries, but only the import script makes it so, and the header (lines 5-6) promises "every listed verse".
- (b) A result with no reason at all passes. With one follower's words replaced by a word its verse does not hold, the row shows with an empty reasons list and G13 passes. The importer cannot write such a row today.
- Fix: on a lead page require every `follows` range, and fail any result whose `reasons` is empty.
- What it does catch, tried on the built database: two neighbours swapped (`follower-order`), the last follower gone (`missing-follower`).

## Earlier defects

F2, F3, F4: still fixed. F5 (the comment) fixed: it now names G13. S5 has its test.

## "Done when", where the change could move it

3.1, 3.2, 3.4, 3.5 met. 3.3 met: parity on both pairs, 1,182 searches and 300 references, 0 differences in answers or statements, opening 10 and 10. The second pair used rows.db with its page rows removed. 3.8 as amended met: every row, in order, down to 1. 3.6 not met (F1). 3.9 belongs to Item 5.

Run: engine 199, artifact-client 10, conformance 9, five eval files 89, sweep as above, type check exit 0, G13 on rows.db pass. Not run: the full eval suite and gauntlet; the two eval failures are the builder's report. The passages themselves were not judged.

## Final challenge

F6.

## Suggestions

- S6. No unit test has more than 200 ranges: reading only the first 200, or putting the second group in the first one's place, passes all 61 tests. G13 on the built pages catches the first of these (72 findings, `missing-follower`), so it is guarded, but late. One page of 201 rows would do it.
- S7. The opening check looks only for `answer_mode`. A schema-10 file made before `similar_words` existed (/tmp/p01-base/new.db) opens, and then every search throws "no such column". Loud, and no such file was published; checking for the newest column would refuse it at opening.

## Scores

Plan adherence 7, intent 10, correctness 9, security 10, evidence 9, system strength 9. Visual n/a.
