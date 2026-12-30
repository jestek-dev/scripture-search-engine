# Critic recheck, round 2: P01 Item 3 at 8135340

## Verdict: NOT PASS, on F1 alone

F1 is now the only thing open. No other blocker, major or minor stands. F1 needs Jesse's answer, not more building.

## Defects

- **F1, major, open (Jesse's).** sweep/test/megaSweepWorkflow.test.ts:71 fails as before (4 of 5 in the file pass). Line 3.6 is a PASS line and stays unmet until he allows the test change, or accepts in words that it stays red until the mint.
- **F6, fixed.** CONSUMERS.md, CHANGELOG.md, implementation-plan.md section 5 and `RankOptions.limit` agree with what the engine does (measured: not set 236, 25 gives 25).
- **F7, fixed.** 236 rows: reading 1.3 ms (was 118), whole search 8.5 ms (was 125). 10 rows: 0.5 to 0.7 ms. At most 600 parameters a statement, under 999.
- **F8, fixed.** null gives 236 rows on the longest page. Undoing it fails a test.
- **F9, fixed.** On the built database: page as built passes; followers after the 50th gone, last follower gone, two swapped, and a row with no reason each fail. Removing `mustFollow` loses no check: every `follows` range is now required.
- S6, S7 taken. Reading only the first 200 ranges, misplacing the second group, and not looking for `similar_words` each fail a test now.
- F2 to F5: still fixed.

## Whole-page check on the new data

rows.db sha256 5deb96bd..., 469 pages, 4,413 rows, 8,622 verses: 0 faults in range, order, text, score or reasons. 267 "Shared" and 646 "Similar" reasons, each printed by the verse that claims it. G13 passes.

As before, the merged row's targetId depends on the statement's ORDER BY, which is a total order (place, verse, translation). Keep it.

## Run

Engine 199; six eval files 163; type check exit 0; six deliberate breakages, all caught. Parity: one quarter of the list on the source-build pair, page rows removed, 0 differences in answers or statements; for the rest I rely on the full run at 625d648, because the change touches only pages and the opening check. Not run: full suites, gauntlet (the builder runs them after this round). The choice of passages was not judged.

## Final challenge

F1. Nothing else.

## Scores

Plan adherence 7 (F1), intent 10, correctness 10, security 10, evidence 10, system strength 10. Visual n/a.
