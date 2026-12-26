# P02 critic ledger

Plan: `DESIGN.md`. Critics are fresh Opus subagents, one per item. This
harness cannot resume a subagent, so each later round uses a new critic
that is given this ledger as the item's history.

Scores are in the order: intent / code truth / no regression / security /
executable / strength. Outcome words: FIXED (plan changed as asked),
REDESIGNED (the part was replaced), PARTLY (stated what remains), OPEN.

## Round 1 — rev 1 first draft, commit `6746f41`, 2026-12-26

Every item: NOT PASS. Totals: 19 blockers, 62 majors, 29 minors.

| Item | Critic id | B / M / m | Scores |
|---|---|---|---|
| 1 | aebc216bfc9bacdc6 | 4 / 7 / 4 | 5/7/5/n-a/5/7 |
| 2 | acb367d35858d9909 | 2 / 7 / 3 | 5/5/7/n-a/7/n-a |
| 3 | aff6a79343f0fd430 | 2 / 5 / 4 | 5/5/7/n-a/5/9 |
| 4 | a2f09cf2aef3acd75 | 0 / 8 / 5 | 7/7/10/9/7/7 |
| 5 | ad1cdc79371290f82 | 1 / 9 / 3 | 7/7/10/n-a/5/7 |
| 6 | a1d578fc3e424cc5a | 1 / 7 / 3 | 5/5/7/10/7/7 |
| 7 | afc4d2a2af8e752bb | 3 / 5 / 2 | 5/5/5/n-a/5/7 |
| 8 | a31f9ae3be7c003a4 | 3 / 7 / 2 | 5/7/5/5/7/5 |
| 9 + order, time, risks, decisions | a023dc46064d883a5 | 3 / 7 / 3 | 5/5/9/n-a/5/5 |

### Item 1

| Id | Sev | Defect | Outcome in second draft |
|---|---|---|---|
| D1 | blocker | Imported records cannot satisfy the schema | FIXED: required fields by status; `candidate` stage |
| D2 | blocker | Capping disputed records at "direct" tilts against one side | FIXED: dispute is a label, never changes grade; both-sides report includes hand-set links (Item 2 rule 6) |
| D3 | blocker | One-speaker rule misgrades Scripture (John 11:50-51, Mark 1:24, Num 24:17, Matt 5:43) | FIXED: several speakers; `scripture_treats_words_as`; more modes; range rule |
| D4 | blocker | 16 single-passage themes would be diluted | FIXED: `accepts_connections` on cards; Keep list |
| D5 | major | Central/direct evidence rule not enforceable | FIXED: locator must cite a verse in the passage; sentence hash; script vs judge split stated |
| D6 | major | Grade tests too loose | FIXED: ordered four-step path, range rule, worked grades |
| D7 | major | Cards sampled, uncited, no exclusions | FIXED: all 289 challenged, line citations, `ruled_out` |
| D8 | major | "Weights done when" was circular | FIXED: factors provisional, measured in pilot (Item 9) |
| D9 | major | "Weights 0.5–1.0" false; new central outranks 60% of hand-set links | REDESIGNED: new weights scaled beneath each theme's lowest hand-set weight |
| D10 | major | August quotes do not match verbatim | FIXED: August tags are candidates only; quotes are written by the reader and normalised |
| D11 | major | No merge, transition, stale or excerpt rules | FIXED: overlap must merge; transition table; history; stale rule; separate review files |
| D12–D15 | minor | nt_link condition; cross-chapter; why length; "mention-only" | FIXED (renamed `not-about`) |

### Item 2

| Id | Sev | Defect | Outcome |
|---|---|---|---|
| D1 | blocker | "Watchlist" is the prosperity list; disputed subjects are §4; no prosperity rule | FIXED: rules 6 and 7 |
| D2 | blocker | `nave`, `tsk` are lineage-only and can never be cited | FIXED: source table by manifest id with coverage |
| D3 | major | OpenBible admitted only "with bound" | FIXED: candidate finder only |
| D4 | major | Contradicts P01 §6.2 silently | FIXED: two differences stated; decision 4 |
| D5 | major | No audience, condition or genre rule | FIXED: rule 3 |
| D6 | major | "Description not instruction" demotes gospel events | FIXED: rule 2 limited to conduct models |
| D7 | major | A named source can certify misuse | FIXED: rule 5, hazards named, rule 8 on typology |
| D8 | major | Plain-text loophole | FIXED: supporting only, sources consulted |
| D9 | major | "Trusted" internet undefined, no record field | FIXED: definition, `web_witness`, trade-off to Jesse |
| D10–D12 | minor | examples, wording | FIXED where cheap |

### Item 3

| Id | Sev | Defect | Outcome |
|---|---|---|---|
| D1 | blocker | Schema impossibility | FIXED (Item 1 D1) |
| D2 | blocker | Genesis missing | FIXED: Genesis document named; per-book tally for 66 books |
| D3 | major | 128 renames vs 88 tags with no theme | FIXED: mapped vs sent to "ways in" |
| D4 | major | August approved chapter presence, not ranges | REDESIGNED: no bulk import; chapter packs of candidates |
| D5 | major | Workload unsized | PARTLY: folded into the reading; sized by the pilot |
| D6 | major | Repo's Torrey rules ignored | FIXED: review queue, discrepancy log, Tier D carried |
| D7 | major | Torrey heading ≠ theme | REDESIGNED: no heading mapping; reader sees Torrey sub-points per verse |
| D8–D11 | minor | derived Torrey file; "three witnesses"; numbering | FIXED |

### Item 4

| Id | Sev | Defect | Outcome |
|---|---|---|---|
| D1 | major | Coverage figure stale | FIXED: 61.6% |
| D2 | major | Nothing stops invented commentary sentences | FIXED: local extracts, sentence hash, stop rule |
| D3 | major | Reading log undefined | FIXED: gap-free partition, no-theme reasons |
| D4 | major | Completeness check weak | FIXED: blind, stratified, counts direct, re-read rule; level unset until pilot |
| D5 | major | Cross-chapter passages | FIXED |
| D6 | major | Groups unnamed; Genesis | FIXED |
| D7 | major | "Ways in" unspecified; sweep ledgers ignored | FIXED |
| D8 | major | Overlap and single writer | FIXED |
| D9–D13 | minor | no prose storage; deps; numbering; internet step; citation | FIXED |

### Item 5

| Id | Sev | Defect | Outcome |
|---|---|---|---|
| D1 | blocker | Circular order | FIXED: ready-for-pilot vs closes-in-pilot; known-good held out of packs |
| D2 | major | Reject-all judge passes | FIXED: 120 known-good, false rejection, chance-corrected agreement |
| D3 | major | "Lower" counted as a catch | FIXED: required outcome per trap, per family |
| D4 | major | Traps leak; 38/40 guessed | FIXED: hidden, fresh, no standard examples; pass marks unset until baseline |
| D5 | major | Sample statistics overstated | FIXED: central census; table of what a sample shows |
| D6 | major | Outside judge uncalibrated | FIXED: seeded records; two outside models in pilot |
| D7 | major | Downward bias unmeasured | FIXED: 100 rejected/lowered sampled; reopening rule |
| D8 | major | Challenger not blind | FIXED: blind commit first; non-independence stated |
| D9 | major | Torrey positives circular | FIXED: two supports, speaker screen |
| D10 | major | No machine gate; disputes; withdrawal | FIXED |
| D11–D13 | minor | paths, doubtful rate, held exit | FIXED |

### Item 6

| Id | Sev | Defect | Outcome |
|---|---|---|---|
| D1 | blocker | Promise false for short words, stem-to-stopword words | REDESIGNED: exact printed-word list |
| D2 | major | `God's` ≠ `God` | FIXED: part (c), decision 7 |
| D3 | major | Gate must test every pair | FIXED: 12,558 forms |
| D4 | major | 98.1% was a sample artefact | FIXED: integer baseline 30,444 |
| D5 | major | Paging can skip rows (collapse) | FIXED: separate uncollapsed method; invariants as PASS |
| D6 | major | Contract undefined; clash with P01 Item 10 | FIXED |
| D7 | major | Latency unprovable | FIXED: page cap, seek, per-search timing |
| D8 | major | Alternative-200 undecidable | FIXED: three arms, fixed measure and rule |
| D9–D11 | minor | — | FIXED where cheap |

### Item 7

| Id | Sev | Defect | Outcome |
|---|---|---|---|
| D1 | blocker | Band rule pushes the quoted verse down (44 cases, 7 fixtures) | REDESIGNED: lift rule; author's simulation shows 0 literal matches demoted, 7 first results change |
| D2 | blocker | Conflicts with P01's finding | FIXED: stated; decision 6 |
| D3 | blocker | "Reviewed wording" flag does not exist | REDESIGNED: uses `token_count` ≥ 2 and full coverage |
| D4 | major | Reason text asserts a grade nobody gave | FIXED: grade only on reviewed links; never attributed to Torrey |
| D5 | major | Weight bands reorder hand-set lists | FIXED: no bands |
| D6 | major | Label change breaks 369 fixtures | FIXED: label kept; optional fields |
| D7 | major | Aliases and merged rows undefined | FIXED |
| D8 | major | Supporting links fill the page | PARTLY: lower weights; pilot re-simulation |
| D9, D10 | minor | wrong arithmetic; "quotation" misnomer | FIXED |

### Item 8

| Id | Sev | Defect | Outcome |
|---|---|---|---|
| D1 | blocker | NO MEASURABLE EFFECT cannot fire | FIXED: baseline prerequisite; blind before/after comparison |
| D2 | blocker | Breaks the workbench build | FIXED: one shared loader |
| D3 | blocker | New links bypass the watchlist gate | FIXED: one shared loader; planted-record test |
| D4 | major | Overlap overrides hand-set weights | FIXED: scaling rule |
| D5 | major | Approvals bound to fingerprint | FIXED: signing per release; churn judged first |
| D6 | major | Volume pushes good passages off the page | PARTLY: lower weights, hard fixture limits, blind comparison; measured in pilot |
| D7 | major | Undo only true for the latest batch | FIXED |
| D8 | major | New source id needs review row and label | FIXED |
| D9 | major | AI grade under Torrey's name; locator unhashed | FIXED |
| D10 | major | Contradiction with Item 7 gating | FIXED: Item 7 no longer gates per wording |
| D11, D12 | minor | size source; meaning of `editorial` | FIXED |

### Item 9 and cross-cutting

| Id | Sev | Defect | Outcome |
|---|---|---|---|
| D1 | blocker | Dependencies "from P01" do not exist in P01 rev 4 | REDESIGNED: P02 needs nothing from P01; contact table |
| D2 | blocker | Circular preconditions | FIXED: order of work; Step A / Step B |
| D3 | blocker | No fallback if P01 stalls | FIXED |
| D4 | major | Go/no-go gameable | FIXED: first-pass, before-fix, fresh traps |
| D5 | major | Pilot was the easy end | FIXED: eleven kinds of passage |
| D6, D7 | major | Time not credible; unsourced claim | FIXED: labelled guesses; checkpoint |
| D8 | major | Pilot database unnamed | FIXED |
| D9 | major | Silent decisions | FIXED: 12 decisions |
| D10 | major | Missing risks | FIXED |
| D11–D13 | minor | plain language; pilot records; ledger missing | FIXED |
