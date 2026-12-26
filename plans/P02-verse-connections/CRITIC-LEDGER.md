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

## Round 2 — rev 1 second draft, commit `a8dd0dc`, 2026-12-26

Every item: NOT PASS. Totals: 8 blockers, 46 majors, 21 minors. All nine
critics were new Opus subagents given round 1 from this ledger. Several
ran the engine on scratch copies of the test database.

| Item | Critic id | B / M / m | Scores | Most important catch |
|---|---|---|---|---|
| 1 | a2a5402c271c3d3b4 | 3 / 3 / 2 | 5/7/5/n-a/5/7 | Scaled weights do not keep hand-set order in results (692 of 1,649 searches); cards miss fixture `mustNotRank` exclusions on the despair theme |
| 2 | a561bbcdf345f9a67 | 0 / 8 / 3 | 7/7/10/n-a/7/7 | Rules demote Psalms, Christ's example, messianic promises, prayer for healing; no polarity rule |
| 3 | af5f8b6f4d2ba2893 | 1 / 4 / 3 | 7/5/10/n-a/7/7 | No KJV→WEB converter exists; `tag-gaps.md` omitted; dismissals need reasons |
| 4 | a1d8c365b6bff42a9 | 0 / 7 / 3 | 7/9/10/n-a/7/7 | Careful reading not enforced; no fresh context per chapter; "or was re-read" passes a failure |
| 5 | a4e45e35d0e9f164d | 0 / 8 / 2 | 7/7/10/n-a/7/7 | Known-good set includes Jer 29:11; key not hidden; gate does not read verdicts |
| 6 | a9b056d0df0a3b615 | 1 / 4 / 1 | 7/9/5/10/7/7 | Possessive fold costs 22 of 33 "gods …" wordings their theme; gate list excluded the failing words |
| 7 | a2d91551a88e367a4 | 1 / 3 / 2 | 5/7/5/10/7/9 | One added function word removes quotation protection (John 17:3 2→13); script looser than the written rule; safety count tautological |
| 8 | aed69c23e447d9de0 | 1 / 4 / 3 | 7/5/5/10/7/7 | Related-theme points reorder hand-set links in 433–480 pairs; six more readers of theme files |
| 9 + cross-cutting | af5cfb9aadb138f56 | 1 / 5 / 4 | 7/9/7/n-a/5/7 | Step B would load no records; pilot can say go while unsafe; "theme or search" half undelivered |

### Outcome of each round 2 blocker and major in the third draft

| Item | Ids | Outcome |
|---|---|---|
| 1 | R2-D1 | Engine rule specified (Items 1, 8); UNSIMULATED. OPEN until simulated to zero |
| 1 | R2-D2 | FIXED: examples withdrawn; chosen at build, checked against cards; unseen passages for the test |
| 1 | R2-D3 | FIXED in design: cards import `mustNotRank`; pastoral themes closed until Jesse approves each card; `safe_in_distress` |
| 1 | R2-D4, D5, D6 | FIXED: caps step; central test no longer depends on theme size; floor ignores demoted links; transitions added |
| 2 | R2-D1 to D8 | FIXED in text: rules 1, 2, 3, 4, 7, 8 reworded; rule 10 polarity; `side`; widened disputed list; five differences from P01 listed |
| 3 | R2-D1 | FIXED: reviewed numbering table (one move, four omissions) with test |
| 3 | R2-D2 to D5 | FIXED: other sets in or out; sweep entry kinds and totals; balance tally; reasons for a "no"; hold-out |
| 4 | R2-D1 to D7 | FIXED in design: enforcement block; new done-when lines |
| 5 | R2-D1 to D8 | FIXED in design: "Tightened after round 2" block |
| 6 | R2-D1 | Possessive fold withdrawn pending decision 7; both-typings requirement stated |
| 6 | R2-D2 to D5 | FIXED in design: printed word defined; no function-word exception; storage and schema options; one-tokenizer wording. Index UNSIMULATED |
| 7 | R2-D1 to D4 | Rule corrected (theme id; curated wording protected; full-coverage phrase rows protected); second-draft table marked superseded. OPEN: corrected rule UNSIMULATED |
| 8 | R2-D1 | As Item 1 R2-D1. OPEN |
| 8 | R2-D2 to D5 | FIXED in design: reader list; comparison margin and sample; one outside check per release; fixture rule |
| 9 | R2-D1 | FIXED in design: method/full halves; `pilot` batch |
| 9 | R2-D2 to D6 | FIXED: added go conditions; decision 13 (searches); P01 contact rows; hand-run check count; decisions 14 to 16 |

Minors: corrected where they were facts (86 tags, 24,813 JFB entries, eight
works, 1,511 verses, Maclaren's date, §4 does not list perseverance);
others listed in the critics' reports and left for the implementation plan
(float rounding is now stated; tie-break mechanism; credit locator column).

### Status after round 2

Review was paused here by the author, not by the stop rule: two rounds
used of eight allowed for High items. The third draft (this commit) has
not been reviewed. Status: PLAN UNVERIFIED. No final sweep has run.

## Outside audits of rev 1 (2026-12-26)

Jesse supplied two outside audits of rev 1 (third draft) at commit `83a720a`.
Both built the database and ran real searches. Copies:
`/mnt/project-files/plans/P02-verse-connections/audits/`.

| Auditor | Verdict | Blockers | Headline |
|---|---|---|---|
| Codex | Build after changes, C+ | 6 | A true link can be a false answer: review the rendered answer. Corrected lift rule still demotes better answers. Range reviewed is not the range displayed. |
| Google | Do not build, D+ | 6 | Hand-order rule fails five ways with 3,886 test links. Lift rule keeps six of seven bad leads. Word list fails on curly apostrophes. Pastoral leaks. |

The author re-ran the main findings on the engine and they hold. All three
mechanisms rev 1 marked UNSIMULATED failed when simulated. Outcome: rev 1 is
not to be built; rewritten as rev 2.

## Rev 2 (2026-12-26)

### Before review

Rev 2's first draft was written after the outside audits and delivered to
Jesse as a draft with `THEMES-AND-SEARCHES.md` (commit `137310f`; tiers,
dependencies, critic focus and missing Done-when lines added in `483910d`).
What the author had run before writing: the first-draft quotation rule on
2,518 searches; three rejected candidates; scoring every word match on 2,008
searches; theme reach on 6,904 real searches; speed on seven database sizes.

### Round 1 (rev 2, first draft, commit `483910d`)

Nine fresh critics (model: Opus; none a fork of the author's session), one
per item and one for the theme note. Each read `critic-brief.md`, the intent
sheet, the item, and ran the engine. **All nine: NOT PASS. 18 blockers, 49
majors, 16 minors.** Their scripts and outputs are in
`evidence/rev2/critic-round1/`. A critic can be resumed by its id.

| Unit | Tier | Critic id | B / M / m | Scores: intent, code truth, no regression, security, executable, strength |
|---|---|---|---|---|
| Item 1 | Normal | a4dd5ec2762ae7e9e | 2 / 3 / 1 | 7, 5, 7, n/a, 7, n/a |
| Item 2 | High | a3e1030c29a5020b1 | 2 / 5 / 2 | 5, 7, 5, n/a, 7, 7 |
| Item 3 | High | a4ae07d4006b70b69 | 2 / 5 / 2 | 5, 5, 7, 10, 7, 7 |
| Item 4 | High | acea40dcf70f82adf | 3 / 6 / 1 | 5, 5, 5, n/a, 5, 7 |
| Item 5 | High | ae462ffb01ed52436 | 2 / 6 / 1 | 5, 5, 5, n/a, 5, 5 |
| Item 6 | Normal | a1c0c58a7ca6febe4 | 1 / 6 / 2 | 7, 9, 9, 9, 5, 7 |
| Item 7 | High | ad97dbd3fd686131b | 2 / 6 / 0 | 5, 7, 5, n/a, 5, 7 |
| Item 8 and frame | Normal | a945c07986add13b3 | 2 / 6 / 2 | 7, 5, 7, n/a, 5, 7 |
| Theme note | Normal | a48d51390c4c09908 | 2 / 6 / 5 | 7, 5, 5, n/a, 7, 7 |

**Defects and what was done in the second draft.** B blocker, M major, m
minor. "Fixed" means changed in the plan text; where a fix rests on a run,
the run is named. "Open" means stated in the plan as not yet run or as a
decision for Jesse. No defect was contested.

| Unit | Id | Sev | Defect | Outcome |
|---|---|---|---|---|
| 1 | D1 | B | The explanation of how themes and words meet was false (Psalm 42:5's 73 is two themes, not theme plus words; "only way" false; `praying` and `prayer` do not meet) | Fixed: rewritten from `show-reasons.mts` output; `hope` is the theme-plus-word example |
| 1 | D2 | B | Rule 6 "hand-set order kept today" is false (978 of 1,649 wordings) | Fixed: rule reworded; Keep list reworded |
| 1 | D3 | M | Points table wrong in eight places | Fixed against `budgets.ts` and `intents/lexical.ts` |
| 1 | D4 | M | "One fixture per rule" impossible | Fixed: per-rule proof table with status |
| 1 | D5 | M | Page goes stale on the next engine change | Fixed: version line and test |
| 1 | D6 | m | Limits undocumented | Fixed: listed |
| 2 | D1 | B | Sentence rule demotes exact two-sentence quotations | Fixed: rule withdrawn; set added as standing fixtures |
| 2 | D2 | B | Opener rule demotes first-person variants (22 of 34 changed leads worse) | Fixed: rule replaced by "typed text equals a reviewed wording"; run on 9,614 searches, both databases: 8 first results change, none of the critic's losses occurs, no golden failure |
| 2 | D3 | M | Plan's words were not the rule simulated | Fixed: rule stated exactly as coded in `phrase-rules-wording.mts` |
| 2 | D4 | M | Evidence script did not parse | Fixed |
| 2 | D5 | M | Caesar diagnosis, `god is testing me`, "19 quotations" wrong or unsupported | Fixed: statements corrected or removed; Caesar repaired by a hand link |
| 2 | D6 | M | Opener list unprinted and unprincipled | Fixed: no list |
| 2 | D7 | M | Tested pool could not reveal D1 or D2 | Fixed: critic's 512 searches and 7,040 real searches added to the pool |
| 2 | D8 | m | "!" exemption fitted to one case | Fixed: no sentence rule |
| 2 | D9 | m | `how to hear god`, `how to seek the lord` still lead badly | Open: not wordings; listed in Item 2 and handed to Item 4 |
| 3 | D1 | B | Caesar "Done when" cannot be met | Fixed: removed |
| 3 | D2 | B | A second word-splitting rule breaks non-negotiable 4 | Open as Decision 4; one rule shared with P01 Item 10 |
| 3 | D3 | M | "Word" undefined | Fixed: defined, with groups and counts |
| 3 | D4 | M | The person may never see the list | Fixed: `wordList` field on `research()`; app work named |
| 3 | D5 | M | Multi-word, crisis and function-word behaviour undefined | Fixed |
| 3 | D6 | M | `might`, `willing`, `others` still unreachable | Fixed: closed grammar-word set, not the 173-word list |
| 3 | D7 | M | "Replaces P01 Item 10" false | Fixed: an addition to it |
| 3 | D8 | m | Speed figures were for the wrong thing | Fixed: critic's prototype figures cited as the critic's |
| 3 | D9 | m | Trailing apostrophe and hyphen edges | Fixed in the definition |
| 4 | D1 | B | Teaching `kill myself` captures `thou shalt not kill` | Fixed: no crisis wording taught by key words; whole-search answer keys |
| 4 | D2 | B | Rule 10 had no mechanism | Fixed: P01 Items 5 and 7 named as owners; marked unbuilt |
| 4 | D3 | B | Worst harms arrive through themes | Fixed: Fault 6 rewritten; criterion is "no barred verse on the first page by any route" |
| 4 | D4 | M | Guards checked over 10 rows at most | Fixed: 25-row window required |
| 4 | D5 | M | Crisis set incomplete (42 of 78 fire no theme) | Fixed: built by family; critic's set is the start; held-out measurement |
| 4 | D6 | M | Ignored the existing crisis-card contract | Fixed: on the Keep list; families reuse its categories |
| 4 | D7 | M | Plain statement wrong for quotations (`jesus wept`) | Fixed: test cases handed to P01 Item 7 |
| 4 | D8 | M | Bare `wife`, `divorce`, `courage`, `alcohol` unsafe | Fixed: withdrawn; only the 20 "ready" words |
| 4 | D9 | M | (d) and (e) treated examples, not causes | Fixed in part: (d) handed to P01 Item 8 with measured cases. (e) measured (188 of 7,040 searches) and a rule proposed; Open: NOT YET RUN |
| 4 | D10 | m | `sex before marriage` depends on a held subject | Fixed: removed |
| 5 | D1 | B | Speaker flag never fires for its own case and collides with true quotations | Fixed: flag withdrawn; speaker data caps the grade |
| 5 | D2 | B | Guards only detect; the Keep list forbids the change they need | Fixed: enforcement named per case; where it only detects is stated |
| 5 | D3 | M | "Kept from rev 1" not recoverable | Fixed: ten rules restated |
| 5 | D4 | M | "Faithful thing to show" not decidable | Fixed: four ordered questions with worked cases |
| 5 | D5 | M | Christ-centred rule one-sided | Fixed: typology cap restored |
| 5 | D6 | M | "Evangelical Protestant" needs Jesse's approval | Open as Decision 8, in his words |
| 5 | D7 | M | Disputed list incomplete; label has no home | Fixed: list extended; label is a record field; display is out of scope |
| 5 | D8 | M | Guard and speaker lists too short | Fixed: extended |
| 5 | D9 | m | `tsk-text` pending J55 | Fixed: stated |
| 6 | D1 | B | Record not recoverable; grade tests conflicted with Item 5 | Fixed: one field table, grade path, range rule, four worked records |
| 6 | D2 | M | Nothing proved every verse was read | Fixed: coverage log and validator; Musts restored |
| 6 | D3 | M | Fixed list had no owner; 620 to 840 entries per passage; cards missing | Fixed: list files and owner; per-chapter shortlists; cards restored |
| 6 | D4 | M | August "85 to 44" misdescribed | Fixed: withdrawn; replaced by the measured 214 tags on 34 missing ids |
| 6 | D5 | M | Review procedure unspecified | Fixed: restated; grade cap for rebuked speakers |
| 6 | D6 | M | Size and cost absent | Open: measured by the pilot; Decision 12 |
| 6 | D7 | M | Items 6 and 8 circular | Fixed: 6a, then 8, then 6b |
| 6 | D8 | m | Inventory path could be compiled by accident | Fixed: path and byte-identical test |
| 6 | D9 | m | Sources understated; tags had no user | Fixed |
| 7 | D1 | B | Shelf unspecified | Fixed: design D written out (critic's simulation: nothing in `results` changes). Open: author's own engine run |
| 7 | D2 | B | Golden gate cannot see a separate field | Fixed: fixture fields and widened `mustNotRank` required |
| 7 | D3 | M | Measured-effect check cannot run | Fixed: fixture-state test; rank metrics report not-applicable |
| 7 | D4 | M | Fault 7 had no owner for hand passages | Fixed: rule 9 designed. Open: NOT YET RUN |
| 7 | D5 | M | Schema, fingerprint and API unstated | Fixed |
| 7 | D6 | M | Run conditions incomplete | Fixed: six conditions, both databases |
| 7 | D7 | M | `concept_anchors` budget | Fixed: own table, own budget line, null until baseline |
| 7 | D8 | M | No Done-when | Fixed |
| 8 | D1 | B | Pilot could say "go" on bad results | Fixed: books named, sample sizes and six stop conditions |
| 8 | D2 | M | Hard set 55% Job, missing six kinds | Fixed: rebalanced; confirmation set added |
| 8 | D3 | B | Caesar repair cannot work | Fixed: removed |
| 8 | D4 | M | Order of work had gaps | Fixed: eleven steps with owners |
| 8 | D5 | M | P01 relation incomplete; "one release" incoherent | Fixed |
| 8 | D6 | M | Jesse's words trimmed; Musts dropped; "pull back" ignored | Fixed: restored; Decision 2 |
| 8 | D7 | M | Partly answered audit blockers not shown as open | Fixed: table with open parts |
| 8 | D8 | M | Decisions not decidable; two lists | Fixed: one list of 14 with recommendations |
| 8 | D9, D10 | m | Minor wording | Fixed where factual |
| Themes | D1 | B | 19 or more of the 81 words were refused on record | Fixed: joined to the inventory (24 of 132 have a refusal); re-sorted |
| Themes | D2 | B | Several "fitting themes" give wrong answers | Fixed: each candidate theme's passages read; 20 ready, 22 passages first, 17 several senses |
| Themes | D3 | M | Missed demand (`gospel`) | Fixed: added; the gospel is the first new-theme candidate |
| Themes | D4 | M | Family grouping by parts of words; no script | Fixed: `family-grouping.py`, whole words |
| Themes | D5 | M | Four-part list not hand-able | Fixed: five files with sample entries and where each goes |
| Themes | D6 | M | Speed claim hid the cost on themed searches | Fixed: limits stated with the critic's figures |
| Themes | D7 | M | "12" should be 15 | Fixed: 15 fire a theme, 12 lead with a theme passage (re-run) |
| Themes | D8 | M | Names estimate conflicts with the October audit | Fixed: 250 to 400 cited; own estimate withdrawn |
| Themes | D9 to D13 | m | Minor facts | Fixed where factual |

**New measurements made while fixing** (author's, 2026-12-26):
`results/phrase-rules-wording-full.json` and `-shipped.json` (the new
quotation rule, 9,614 searches, both databases); `results/spelling-census.json`
(291 of 7,040 real searches corrected; 154 of 240 pairs replace a real word);
`results/inventory-join.json` and `topic-words-resorted.json`;
`results/search-families.json` (whole-word grouping).

**Still not run by the author, and blocking their own item:** design D of the
separate section (Item 7); rule 9's range repair (Item 7); the spelling rule
(Item 4e).
