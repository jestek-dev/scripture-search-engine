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

### Round 2 (rev 2, second draft, commit `a3fff26`)

The same nine critics, resumed by id (model: Opus), each given its round 1
defects and where each was answered. **All nine: NOT PASS. 3 blockers, 45
majors, 30 minors** (round 1: 18, 49, 16). Their scripts and outputs are in
`evidence/rev2/critic-round2/`. No defect was contested.

| Unit | Tier | Critic id | B / M / m | Scores: intent, code truth, no regression, security, executable, strength |
|---|---|---|---|---|
| Item 1 | Normal | a4dd5ec2762ae7e9e | 0 / 5 / 4 | 7, 7, 9, n/a, 7, n/a |
| Item 2 | High | a3e1030c29a5020b1 | 0 / 4 / 3 | 7, 7, 10, n/a, 7, 9 |
| Item 3 | High | a4ae07d4006b70b69 | 1 / 3 / 3 | 9, 5, 9, 10, 7, 7 |
| Item 4 | High | acea40dcf70f82adf | 2 / 5 / 3 | 5, 7, 5, n/a, 7, 7 |
| Item 5 | High | ae462ffb01ed52436 | 0 / 7 / 2 | 7, 9, 7, n/a, 7, 7 |
| Item 6 | Normal | a1c0c58a7ca6febe4 | 0 / 6 / 3 | 7, 9, 10, 10, 7, 7 |
| Item 7 | High | ad97dbd3fd686131b | 0 / 5 / 3 | 7, 7, 9, n/a, 7, 7 |
| Item 8 and frame | Normal | a945c07986add13b3 | 0 / 6 / 3 | 7, 7, 9, n/a, 7, 7 |
| Theme note | Normal | a48d51390c4c09908 | 0 / 4 / 6 | 7, 7, 7, n/a, 7, 9 |

Notable in round 2: Item 2's critic attacked the new quotation rule with
5,736 exact quotations and found the rule sound; its remaining defects were
that the plan's words left out a condition the code has. Item 7's critic ran
design D and rule 9 itself and said the missing author run is not a blocker.

**Defects and what was done in the third draft.** Ids are the critics' round
2 ids. "Fixed" means changed in the plan text; where a fix rests on a run,
the run is named. "Open" means stated in the plan as not yet run, or as a
decision for Jesse.

| Unit | Id | Sev | Defect | Outcome |
|---|---|---|---|---|
| 1 | D3 (rest) | M | Points table still omitted the verse-length factor and that a full quotation absorbs its shared-word points | Fixed: steps 4 and 4b of the table |
| 1 | R2-D1 | M | The "Limits" paragraph made false statements (a bare number read as a reference; "always repaired") | Fixed: rewritten; names the test database |
| 1 | R2-D2 | M | "Named phrases count at weak points" is false (`it is well with my soul` leads at 40.0 as a theme) | Fixed |
| 1 | R2-D3 | M | Rule 6 forbade the plan's own changes | Fixed: rule 6 reworded; named exceptions on the Keep list |
| 1 | R2-D4 | M | Rules 2 and 11 named proofs that do not exist | Fixed: real fixtures named; rule 11 marked broken today, pending Item 2 |
| 1 | R2-D5 to D8 | m | Database not named; table mismatches; two fault rows; Done-when 4 | Fixed |
| 2 | R2-D1 | M | The stated rule omitted "the run holds every key word of the typed text"; built from the words, 45 wordings change, not 9 | Fixed: three conditions stated exactly as coded |
| 2 | R2-D2 | M | `good works in the bible` is a theme wording; the plan said it was not | Fixed: corrected; the rule skips it and the result is harmless |
| 2 | R2-D3 | M | The Caesar repair had no weight; at 1.0 Matthew falls to third | Fixed by run: `caesar-repair.mts` at 0.85 and 0.80; 0.80 chosen (5 searches change their first five, 0 first results, 0 new golden failures) |
| 2 | R2-D4 | M | The first-person fixture set had no expected answers | Fixed: twelve fixtures with verses, three stated as not pinned |
| 2 | R2-D5 | m | "None of the 7,040 real searches changes" was false (two do) | Fixed |
| 2 | R2-D6 | m | Near variants of a wording keep today's result | Fixed: disclosed; also in the audit table |
| 2 | R2-D7 | m | Compare with the tokenizer's existing `normalizedPhrase` | Fixed |
| 3 | R2-D1 | B | P01's `exactWords` splits "God’s" into two words, so one function cannot both look up and label | Redesigned: two steps (`exactWords` to find, `printedWords` to check and label), both in the tokenizer module |
| 3 | R2-D2 | M | Group labels were false (`gods` collected "God’s") | Fixed: apostrophe forms are their own entry; counts from `printed-words.py` (father 951, father’s 140, fathers 532; God 3,552, God’s 358, gods 208) |
| 3 | R2-D3 | M | Multi-word behaviour: 3,107 of 4,223 multi-word real searches have no verse holding every word | Fixed: per-word counts; the all-words part absent when empty; over five words omitted |
| 3 | R2-D4 | M | Done-when tests could not fail | Fixed: equality against an independent check; pinned counts |
| 3 | R2-D5 to D7 | m | Maskil must display it; speeds were from the shipped file; where the grammar set lives | Fixed |
| 4 | R2-D1 | B | Several of the 20 "ready" words are unsafe when run | Fixed by run: `teach-word.mts`, each word alone, every pool search holding its key words; 12 ready; `singing`, `murder`, `endurance`, `hard times` and others moved with the reason |
| 4 | R2-D2 | B | The harm set would overwrite theme wordings that already show hand-chosen passages | Fixed: a row is written only where today's page fails the stated test; nine existing wordings named as not getting rows |
| 4 | R2-D3 | M | P01's dependencies misread (register size, empty page before its notice) | Fixed: "What P01 must accept"; fallback in Decision 1 |
| 4 | R2-D4 | M | `i had an abortion` was in the set though abortion is on hold | Fixed: excluded by name |
| 4 | R2-D5 | M | "Never correct a real English word" fails its own test | Redesigned: a reviewed do-not-correct list with a four-condition run. Open: NOT YET RUN |
| 4 | R2-D6 | M | Decision 2 understated what it asks | Fixed: says it resembles the lists Jesse withdrew, about 70 searches, three choices |
| 4 | R2-D7 | M | Self-hatred and fear of damnation had no family | Fixed: in the sixth family |
| 4 | R2-D8 to D10 | m | Guard bans; one-word keys; a path | Fixed |
| 5 | R2-D1 | M | A "no" to a question had no stated outcome | Fixed: table, one outcome per "no" |
| 5 | R2-D2 | M | The speaker list capped words Scripture affirms | Fixed: three classes (capped; recorded, not capped; not judged) |
| 5 | R2-D3 | M | Some "guards" were reading instructions, not guards | Fixed: separated; the four revival and tithe searches go to Decision 14 |
| 5 | R2-D4 | M | Guard table incomplete against the golden fixtures | Fixed by import: `existing-guards.py` (135 exclusions, 65 passages, 51 fixtures), plus new families |
| 5 | R2-D5 | M | Ephesians 5 worked case wrong | Fixed: reviewed range 5:21-33; existing link listed for Jesse |
| 5 | R2-D6 | M | The scope sentence hid that the nine-point core is a position | Fixed: rewritten (Decision 8) |
| 5 | R2-D7 | M | Disputed subjects had no way to be released | Fixed: release test; new Decision 15 |
| 5 | R2-D8, D9 | m | Treasury ids; rule 10 cap | Fixed |
| 6 | R2-D1 | M | The grade path could not produce its own worked grades | Fixed: seven steps asked of the record's own range; worked records corrected |
| 6 | R2-D2 | M | The validator could not check coverage | Fixed: required fields by kind; coverage validator |
| 6 | R2-D3 | M | "Thorough" was not checkable | Fixed: unit descriptions, reasons for "no", blind miss check |
| 6 | R2-D4 | M | Tag claim wrong (compared with `id:`, not file names); Genesis tags missed | Fixed: 86 tags on 20 ids; 196 Genesis tags added as a source |
| 6 | R2-D5 | M | Torrey shortlist unusable as described | Fixed: heading plus verse; 24 of 311 headings match a theme id |
| 6 | R2-D6 | M | A failed check had no consequence | Fixed: batch defined; a failed batch blocks admission |
| 6 | R2-D7 to D9 | m | Calibration set; what the build reads; card fields | Fixed |
| 7 | R2-D1 | M | "Ten, central first, Bible order" hides the New Testament | Fixed: two lists (New and Old Testament) and paging |
| 7 | R2-D2 | M | The guard check did not cover the section | Fixed: all 25 rows, every section page, every displayed verse |
| 7 | R2-D3 | M | A `null` budget fails gate G10 | Fixed: gate change stated (null reports not-applicable with a reason) |
| 7 | R2-D4 | M | A passage reviewed for one search was shown for all | Fixed: shown only when the wording covers every typed key word |
| 7 | R2-D5 | M | Effect check per theme | Fixed: per-theme measured gap in the admission conditions |
| 7 | R2-D6 to D8 | m | Trigger details; rule 9 gaps; release details | Fixed |
| 8 | R2-D1 | M | The pilot could say go on wrong answers | Fixed: any confirmed misuse is a no-go; what 6 in 300 means is stated |
| 8 | R2-D2 | M | Pilot and reading wait on P01; three statements of Item 2's release | Fixed: split into 10a and 10b; one release statement; Decision 1 |
| 8 | R2-D3 | M | P01 table omitted the connection standard (§6) and trains 2 to 5 | Fixed: Item 5 is an amendment to §6; this plan's words and themes are inputs to the trains |
| 8 | R2-D4 | M | Decision 13 not a dependency of the crisis rows | Fixed |
| 8 | R2-D5 | M | Disputed subjects waited on a ruling nobody had asked for | Fixed: Decision 15 |
| 8 | R2-D6 | M | Decision list incomplete | Fixed: Decisions 15, 16, 17 added; 1, 2, 4, 6, 8, 11, 14 rewritten |
| 8 | R2-D7 to D9 | m | Musts; audit table honesty; critics are one family | Fixed: Musts 15 and 16; open parts stated; added to Risks |
| Themes | R2-D1 | M | Five of the 20 ready words fail when run; `bad company` should be ready | Fixed by run: 12 ready |
| Themes | R2-D2 | M | `hypocrisy` already has a theme (`empty-worship`) | Fixed: a wording candidate, run; new-theme candidates are five |
| Themes | R2-D3 | M | 2,999 unsorted topics never looked at; the first five families omitted God, Jesus and salvation | Fixed in part: all 2,999 read once by the author (`results/unsorted-topics.txt`), findings stated; that family is first. Open: sorting each with a second reader is part of Item 6a |
| Themes | R2-D4 | M | The join printed four passages and dropped `pastoral-…` themes | Fixed: script corrected; the affected words read again and six run (`teach-word-round3.json`); `funeral` was wrongly described |
| Themes | R2-D5 | m | Speed sentence | Fixed: the critic's quiet-run figures cited as the critic's |
| Themes | R2-D6 | m | `light` and others already ruled; add `repent` | Fixed |
| Themes | R2-D7 | m | First-match misfiles | Fixed: stated with examples |
| Themes | R2-D8 | m | The gospel's parts sit in existing themes | Fixed, and found by run to be harder than a wording: bare `gospel` captures `the gospel of john` (Decision 16) |
| Themes | D10, D13 | m | List dates; plain language | Fixed: dates stated; a short word list added |

**New measurements made while fixing** (author's, 2026-12-26):
`caesar-repair.mts` (weights 0.85 and 0.80); `teach-word.mts` (16 words, then
7 more in `teach-word-round3.json`); `printed-words.py`; `existing-guards.py`;
the corrected `inventory-join.mts`; `results/unsorted-topics.txt` and
`results/unsorted-distress-leads.txt`; the spelling census re-read (84 right
pairs, 156 wrong; re-read again after round 3: 85 right, 155 wrong, 189
searches, which are the figures the plan now uses).

**Still not run by the author, and blocking their own item:** design D of
the separate section and rule 9's range repair (Item 7; a critic ran both on
samples); the do-not-correct spelling list (Item 4e); the word list (Item 3).

### Round 3 (rev 2, third draft, commit `d333dd7`)

The same nine critics, resumed by id (model: Opus), each given its round 2
defects and where each was answered. **All nine: NOT PASS. 1 blocker, 26
majors, 26 minors** (round 2: 3, 45, 30). Their scripts and outputs are in
`evidence/rev2/critic-round3/`. No defect was contested. Scores are in the
order: intent, code truth, no regression, security, executable, strength.

| Unit | Critic id | B / M / m | Scores | Most important catch |
|---|---|---|---|---|
| 1 | a4dd5ec2762ae7e9e | 0 / 2 / 4 | 9/7/9/n-a/7/n-a | "The shipped database differs by a point or two" is false: 97 of 1,652 first results and 729 first fives differ |
| 2 | a3e1030c29a5020b1 | 0 / 1 / 2 | 10/9/10/n-a/7/9 | Two of the item's own fixtures fail on the shipped database (Isaiah 50:9 and Deuteronomy 4:29 lead there) |
| 3 | a4ae07d4006b70b69 | 0 / 2 / 3 | 10/7/9/10/7/7 | The sentence proposed for `CLAUDE.md` is untrue of today's code; `wordList` and P01's `exact` block would give two counts for one word |
| 4 | acea40dcf70f82adf | 0 / 4 / 3 | 7/7/7/n-a/7/9 | The row test skips empty pages and judged on the first result; five harm gaps on real pages; `gods plan` is not ready |
| 5 | ae462ffb01ed52436 | 1 / 4 / 2 | 7/7/5/n-a/7/7 | **Blocker:** the guard import turned every exclusion into a 25-row ban, overruling Jesse's ruling on John 14:13-14 and failing 26 `mustNotLead` pairs that are right today |
| 6 | a1c0c58a7ca6febe4 | 0 / 4 / 3 | 7/9/10/10/7/7 | The calibration stop fails a perfect reader; at least 68 batches, each needing a hand-over; the disputed label followed the theme card, not the passage |
| 7 | ad97dbd3fd686131b | 0 / 4 / 2 | 9/7/9/n-a/7/7 | "A wrong capture never gains a section" is false (`forgive myself`; spell-corrected searches); run conditions 3 and 4 could not pass; paging undefined |
| 8 and frame | a945c07986add13b3 | 0 / 4 / 3 | 7/7/10/n-a/7/7 | Step 7 and Decision 7 waited on each other; the P01 fallback is five pieces, not two; none found in 300 still allows about 1% |
| Theme note | a48d51390c4c09908 | 0 / 1 / 4 | 9/9/7/n-a/9/9 | `gods plan` captures `was my rape gods plan`; the theme's own file says it holds no "plan" wording on purpose |

#### Outcome of each round 3 defect in the fourth draft

| Unit | Id | Sev | Defect | Outcome |
|---|---|---|---|---|
| 1 | R3-D1 | M | Rule 4 omitted a condition | Fixed: "holds every key word typed but leaves other typed words out", with the Luke 11:3 note |
| 1 | R3-D2 | M | Shipped-database statement false | Fixed: the critic's comparison quoted (97 of 1,652 first results, 729 first fives) with examples |
| 1 | R3-D3 to D6 | m | One-word points; rule 9's run misquoted; constants files; `giving up` in the wrong table | Fixed |
| 2 | R3-D1 | M | Two fixtures fail on the shipped database | Fixed: `god will help you` asserts Psalm 46:5 within the first three; `how to seek god` asserts Jeremiah 29:12-13 within three and Job 8:5 not leading |
| 2 | R3-D2, D3 | m | Caesar run test-only; rule 4 wording | Fixed: the critic's shipped run quoted; test database must equal `caesar-repair-080.json`; author's shipped run is a condition |
| 3 | R3-D1 | M | `CLAUDE.md` sentence false | Fixed: sentence rewritten to be true the day it merges (Decision 4) |
| 3 | R3-D2 | M | Two counts for one word | Fixed: `wordList` replaces P01's `exact` block; `concordance()` for one word uses the checked count |
| 3 | R3-D3 to D5 | m | Zero counts; related forms; grammar-set version | Fixed: a word printed nowhere is left out; counts re-run (fathers 532, fathered 2, father-in-law 23); grammar set moves `ENGINE_VERSION` only |
| 4 | R3-D1 | M | Row test skipped empty pages | Fixed: three-part test on either database; all 25 rows read on both |
| 4 | R3-D2 | M | Barred-list gaps | Fixed by run (`first-results.mts`, FIND mode): 2 Samuel 1:9, Jonah 4:3, Matthew 18:8-9, Matthew 18:21-22 for `does god forgive suicide`, Ephesians 5:22-24 for `i miss my husband`, all added to Item 5's table |
| 4 | R3-D3 | M | `gods plan` not ready | Fixed: withdrawn; needs a whole-search key; `bullying` ready after a run and a critic's reading; still 12 |
| 4 | R3-D4 | M | Do-not-correct list fails its own condition 4 | Fixed: an entry is kept only if its page is not worse; counts re-read (85 right, 155 wrong pairs, 189 searches). NOT YET RUN by the author |
| 4 | R3-D5 to D7 | m | Rows with several passages; which database; column width | Fixed: asked of P01; both databases; limit stated |
| 5 | R3-D1 | **B** | Import turned every exclusion into a 25-row ban | Fixed: each imported exclusion keeps its kind and window; the 25-row window applies only to the harm rows; six pairs that fail it today are pending under Item 4(a); `prosperity-name-it-claim-it` unchanged |
| 5 | R3-D2 | M | Lost-child guard barred the wrong thing | Fixed: Hebrews 6:4-6 and 10:26-27 barred from the page for `my son/child/daughter left the faith`; Proverbs 22:6 may not lead |
| 5 | R2-D7 | M | A disputed subject's release could be blocked by rules 7, 10 and 5 | Fixed: a passage cited on a disputed subject is labelled, not rejected under rule 7; balance counted per subject across themes; a disputed record's source need only place the passage under the subject |
| 5 | R3-D3 | M | "Recorded, not capped" over-affirmed Job and Ecclesiastes | Fixed: where the book corrects the words, or a limited viewpoint does not carry, at most supporting (Job 38:2; 40:8; 42:3; Psalm 73:15-17; Ecclesiastes 9:5) |
| 5 | R3-D4 | M | Claims about P01's §6 inaccurate | Fixed: both amendments stated (§6.2(4), §6.2(3)); what happens if P02 lands first |
| 5 | R3-D5, D6 | m | "Answer key" where no row exists; child-abuse row thin | Fixed: "fixture only" where the page is clean; Exodus 20:12, Proverbs 3:11-12 and two searches added (verified by run) |
| 6 | R3-D1 | M | Calibration stop fails a perfect reader | Fixed: fails when both readers grade a passage above its highest allowed grade |
| 6 | R3-D2 | M | Batch gate not sized | Fixed: nine check batches by book group, three checks each with a sample and a share limit; `batch` field; result file; refusal test in Item 7 |
| 6 | R3-D3 | M | Disputed label followed the theme card | Fixed: `disputed-passages.yaml` by range; label required on any overlapping record; `not-cited-for-a-side` |
| 6 | R3-D4 | M | The validator rejected required records | Fixed: notes exempt from the overlap rule; a Torrey heading with no theme is a coverage-log line; Psalm 73 row corrected (`prosperity-of-the-wicked`); "five worked records" |
| 6 | R3-D5 to D7 | m | Grade path gaps; sample card; shortlist load | Fixed: one source test; rule 1 and rule 3 exceptions in step 7; card `crisis: true`; 52,480 rulings stated |
| 7 | R3-D1 | M | Run conditions 3 and 4 could not pass | Fixed: baseline with the same checks; existing findings named; 4(b) only where the search gets a section, unit test for the rest |
| 7 | R3-D2 | M | "Never gains a section" false | Fixed: withdrawn; no section after a spelling correction; the forgive-myself searches get harm rows; single-key-word sections listed and read |
| 7 | R3-D3 | M | Paging undefined | Fixed: `morePassages({ query, themeId, testament, offset })` specified; `context` mark on `GroupedVerse` in the contract |
| 7 | R3-D4 | M | `test_search` need only fire the theme | Fixed: must qualify for the section (725 of 7,040 real searches do) |
| 7 | R3-D5, D6 | m | Rule 9 misquote; "as written below" | Fixed |
| 8 | R3-D1 | M | Step 7 and Decision 7 circular; reading waits on P01's trains | Fixed: step 7 is P02's, by today's hand process; Decision 7 removed from it |
| 8 | R3-D2 | M | Decision 1's fallback understated; order of steps | Fixed: P01 Items 1, 2, 3, 5 and Maskil's adoption; the standard moved to step 3; Decision 2(c)'s effect on the pilot stated |
| 8 | R3-D3 | M | Tolerance | Fixed: "not about the theme" is a misuse; 2% of what is read, applied to H2 alone too; the 1% figure given |
| 8 | R3-D4 | M | Hand-overs hidden | Fixed: ten in all, stated in Decision 11 |
| 8 | R3-D5 to D7 | m | Auditor question on a withdrawn rule; not-run lists; "gender" | Fixed: question rewritten; four not-run things and two test-only runs listed; the line between held "gender" and disputed "roles of men and women" stated and put to Jesse (Decision 13) |
| Themes | R3-D1 | M | `gods plan` not ready | Fixed: moved; theme files searched for recorded exclusions (`theme-file-notes.py`) |
| Themes | R3-D2 | m | Speed figures credited to the critic | Fixed: they are the author's (`results/speed.jsonl`, lines 1 and 7) |
| Themes | R3-D3 | m | No check that every unreached topic gets a family | Fixed: Item 6a Done-when 7 |
| Themes | R3-D4, D5 | m | Gospel captures; distress list | Fixed: wider list; five topics added from the critic's reading |

**New measurements made while fixing** (author's, 2026-12-26):
`teach-word.mts` on `bullying`, `second chance`, `lust`, `funeral`,
`hypocrisy`, `repent`, `gospel`; `first-results.mts` rewritten to print the
position of named passages in all 25 rows on either database, and run on the
harm searches on both; `theme-file-notes.py`; the printed-form counts; the
spelling census re-read.

**Still not run by the author, and blocking their own item:** design D of
the separate section and rule 9's range repair (Item 7; a critic ran both);
the do-not-correct spelling list (Item 4e; a critic simulated it); the word
list (Item 3). Run on the test database only: the 12 ready words, and the
Caesar repair against the real-search list.

### Round 4 (rev 2, fourth draft, commit `c8eeb0e`)

The same nine critics, resumed by id (model: Opus). **Three PASS: Item 1,
Item 2 and the theme note. Six NOT PASS, with 0 blockers, 9 majors and 19
minors between them** (round 3: 1, 26, 26; the passing three carry 12 more
minors). Their scripts and outputs are in `evidence/rev2/critic-round4/`
(copies of the plan text they made for their own comparison are left out).
No defect was contested.

| Unit | Critic id | Verdict | B / M / m | Scores | Most important catch |
|---|---|---|---|---|---|
| 1 | a4dd5ec2762ae7e9e | **PASS** | 0 / 0 / 4 | 10/9/10/n-a/9/n-a | Two entries in the constants list pointed at the wrong file |
| 2 | a3e1030c29a5020b1 | **PASS** | 0 / 0 / 2 | 10/10/10/n-a/9/10 | Built all 28 fixtures and ran the real gate on both databases three ways; one fixture was weak against a too-broad rule |
| 3 | a4ae07d4006b70b69 | NOT PASS | 0 / 1 / 1 | 10/10/10/10/7/10 | "Neither feeds ranking" would forbid P01's own Item 11 |
| 4 | acea40dcf70f82adf | NOT PASS | 0 / 1 / 3 | 9/9/7/n-a/7/10 | Psalm 116:15 is hand-chosen on two pages the plan said to bar it from, so two Done-when lines contradicted each other |
| 5 | ae462ffb01ed52436 | NOT PASS | 0 / 1 / 4 | 9/9/9/n-a/7/9 | The balance test ignored hand-linked passages, which are the main texts of the disputes (R2-D7, narrower) |
| 6 | a1c0c58a7ca6febe4 | NOT PASS | 0 / 2 / 4 | 7/9/10/10/7/9 | No record could validate until its batch finished; three held subjects had no passages listed, so the hold could fail silently |
| 7 | ad97dbd3fd686131b | NOT PASS | 0 / 3 / 2 | 9/7/7/n-a/7/9 | `name it and claim it` described as the wrong kind; "first row only" would loosen 11 lead guards, and the import script recorded no windows; the forgive-myself protection leaned on unbuilt rows |
| 8 and frame | a945c07986add13b3 | NOT PASS | 0 / 1 / 5 | 9/9/10/n-a/7/9 | Steps 7 and 9 were said not to wait on P01 and did |
| Theme note | a48d51390c4c09908 | **PASS** | 0 / 0 / 6 | 10/9/9/n-a/9/9 | Taught all 12 ready words together on the shipped database; `decision making` would capture `making the decision to end my life` |

#### Outcome of each round 4 defect in the fifth draft

| Unit | Id | Sev | Defect | Outcome |
|---|---|---|---|---|
| 1 | R4-D1 to D4 | m | Constants file list; "the battery"; the page points at Faults not on it; step 2 waited on more than it needs | Fixed, all four. Suggestions taken: "several places" |
| 2 | R4-D1, D2 | m | A weak fixture; three fixtures that test nothing that changes | Fixed: reason "Exact phrase" required; the three assert the label or the row that moves |
| 3 | R4-D1 | M | The `CLAUDE.md` sentence forbade P01 Item 11 | Fixed: "to look up a word or a quotation"; "neither feeds the ranking term profiles" (P01's own narrower wording) |
| 3 | R4-D2 | m | Two rules disagreed for compounds | Fixed |
| 4 | R4-D1 | M | A barred verse that is itself hand-chosen | Fixed, differently from the critic's proposal: the two searches keep their ten-row window and get no row, and removing a hand-chosen passage is put to Jesse (Decision 14), because the Keep list does not let a rule do it. Philippians 1:21-23 put to him with it |
| 4 | R4-D2 | m | `bullying` does not reach `i was bullied` | Fixed by run: `bullied` taught as a second wording (`results/teach-word-round4.json`) |
| 4 | R4-D3, D4 | m | Column measured on one database; the ask of P01 shorter than the test | Fixed |
| 5 | R2-D7 | M | Balance ignored hand links | Fixed: counted over eligible records and existing hand links; each listed range carries its side; the Hebrews 6 sentence corrected |
| 5 | R4-D1 | m | James 2:24 filed under a subject on no list | Fixed: removed from the example; faith and works is in the core, not disputed; James 2:14-26 recorded whole |
| 5 | R4-D2 to D4 | m | Limited-viewpoint cap missing from the grade path; guard-table wording; two thin rows | Fixed: cap in step 7; pending rule covers new rows; 1 Corinthians 7:3-5, `i lost my husband` and Matthew 5:22 added after a run on both databases |
| 6 | R4-D1 | M | Records could not validate before their batch finished; the pilot had no result file | Fixed: a registered batch is enough until `eligible`; scratch-only pilot result file; pilot chapters re-read in the full reading |
| 6 | R4-D2 | M | The hold could not be enforced for three held subjects | Fixed: a hand-written list of passages per held subject, seen by Jesse at the freeze; validator fails on a subject with no range |
| 6 | R4-D3 to D6 | m | `not-cited-for-a-side`; "ten" is a floor; Isaiah 9; the two field tables | Fixed: definition and both rulings printed, held records wait for Jesse's yes; "at least ten"; "or reads it of Christ"; label on graded records only |
| 7 | R4-D1 | M | `name it and claim it` is `mustNotRank` over three rows; 4(b) could not pass for it | Fixed in Items 5 and 7; 4(b) plants under a theme the search qualifies for and requires failure only where the row can be shown (78 of 128) |
| 7 | R4-D2 | M | "First row only" loosened 11 guards; the script read no windows | Fixed: text; `existing-guards.py` corrected and re-run (108 at ten rows, 2 at three; 14 lead-only, 11 first-three) |
| 7 | R4-D3 | M | Forgive-myself protection leaned on Item 4(a) | Fixed: Item 7's own no-section list; a theme with an unresolved wrong capture admits nothing |
| 7 | R4-D4, D5 | m | Item 6's `test_search` cell; `score` of a context verse; 725 is 697 with the new rule | Fixed |
| 8 | R4-D1 | M | Steps 7 and 9 waited on P01 | Fixed: the no-section list for step 9; `gospel` and `decision making` named as waiting for the whole-search key and left out of the freeze |
| 8 | R4-D2 to D6 | m | "Ten" is a floor; the word list's wait; `test_search`; `ashamed of the gospel`; 21 and the `CLAUDE.md` sentence in §6 | Fixed: the word list waits on all of P01 (Summary, Order of work, Risks, Decision 1); the false example corrected after a run; §6 comes over with its `CLAUDE.md` section, and Decision 1 says merging it approves that text |
| Themes | R4-D1 to D6 | m | A stale count; Decision 16 on `hypocrisy`; spelling figures; `providence.yaml` misdescribed; more captures; ledger drift | Fixed, all six; `decision making` waits for its one crisis answer |

**New measurements made while fixing** (author's, 2026-12-26):
`teach-word.mts` on `bullied`; `existing-guards.py` corrected and re-run;
`first-results.mts` on both databases for `i miss my husband`, `i lost my
husband`, `am i going to hell`, `ashamed of the gospel`, `preach the gospel
to every creature`, `is suicide a sin`, `diagnosed with cancer`, `death of a
loved one`.

**One choice of the author's that differs from a critic's proposal.** Two
critics proposed a new guard row barring Psalm 116:15 from the cancer and
bereavement pages. It is a hand-chosen passage there, and an existing
fixture already expresses a judgement about it (not in the first ten). The
fifth draft leaves it and asks Jesse.

### Round 5 (rev 2, fifth draft, commit `9037976`)

The six units still open went back to their same critics (model: Opus).
**Four PASS: Items 3, 5, 6, and Item 8 with the frame. Two NOT PASS: Items 4
and 7, each with 0 blockers and 1 major.** Seven of the nine units have now
passed. Items 1 and 2 and the theme note were not re-sent; their round 4
PASS stands (the theme note is re-sent in round 6 because round 5 changed
its word list). Scripts and outputs: `evidence/rev2/critic-round5/`. No
defect was contested.

| Unit | Critic id | Verdict | B / M / m | Scores | Most important catch |
|---|---|---|---|---|---|
| 3 | a4ae07d4006b70b69 | **PASS** | 0 / 0 / 1 | 9/10/10/10/9/10 | Item 3 still said it "asks for it earlier" while the frame said the word list waits |
| 4 | acea40dcf70f82adf | NOT PASS | 0 / 1 / 1 | 9/10/7/n-a/7/10 | Two "ready" words fail the negative fixtures the plan itself requires of them, on both databases |
| 5 | ae462ffb01ed52436 | **PASS** | 0 / 0 / 2 | 10/10/10/n-a/9/9 | "Present" for a side was not defined; the `CLAUDE.md` text brought from P01 contradicts the balance test |
| 6 | a1c0c58a7ca6febe4 | **PASS** | 0 / 0 / 3 | 10/10/10/10/9/9 | Pilot records and re-read records would collide in one file; Jesse's yes on a held record had no recorded form |
| 7 | ad97dbd3fd686131b | NOT PASS | 0 / 1 / 4 | 10/9/10/10/7/7 | Done-when 9 needs a harm list that does not exist when the item is built, so the check could only be skipped or falsely passed |
| 8 and frame | a945c07986add13b3 | **PASS** | 0 / 0 / 5 | 9/9/10/n-a/9/9 | Decision 14 asked Jesse to decide a removal without saying how it would be done; the hold created a record-by-record duty no decision mentioned |

#### Outcome of each round 5 defect in the sixth draft

| Unit | Id | Sev | Defect | Outcome |
|---|---|---|---|---|
| 3 | R5-D1 | m | "Asks for it earlier" | Fixed: Item 3 says it does not move P01's lookup; Decision 1 offers Jesse the choice to ask P01 for it sooner, and the P01 table lists that request as conditional on his answer. The critic's suggestion taken |
| 4 | R5-D1 | M | `gods promises` and `reading the bible` fail their negative fixtures | Fixed by the critic's first option after the author re-ran the check on both databases (`results/negative-fixtures-round5.txt`): both moved to "needs a whole-search key"; ten ready words; counts corrected in Item 4, Done-when 6, Decision 6, step 7, the P01 table, the theme note and `results/topic-words-resorted.json`. Done-when 6 now requires that no negative fixture changes |
| 4 | R5-D2 | m | Decision 14 named one cancer search; its siblings show the same verses | Fixed, and widened: see "What the author found" below |
| 5 | R5-D1 | m | How much makes a side "present" | Fixed: one passage for each named reading; the list must hold a range for every named reading (Item 5, Item 6a Done-when 1, Decision 15) |
| 5 | R5-D2 | m | The `CLAUDE.md` text from P01 not amended | Fixed: one sentence added to that section in the amending commit; Decision 1 says so. Both suggestions taken (`questions.yaml` entries; `infant baptism` as a first case) |
| 6 | R5-D1 | m | Where pilot records are stored | Fixed: `ontology/connections/pilot/`, validated apart |
| 6 | R5-D2 | m | Jesse's yes on a held record | Fixed: `released_by` field with date; validator refuses a non-held record on a held range without it; a rejected test record |
| 6 | R5-D3 | m | Sample entry without a side; no value for a passage both sides claim or one listed only to be held; Decision 7 silent on the hand-written list | Fixed: `both` and `hold-only`; sample entry; Decision 7. Suggestion taken: a `not-cited-for-a-side` record on a subject not on hold does not wait for the balance test |
| 7 | R5-D1 | M | Done-when 9's harm-list clause | Fixed as the critic prescribed: taken out of the fixtures; the check reports `not-applicable: no harm list`; the live fixture is written by whichever of Item 4(a) and Item 7 lands second and is named in pilot condition 7; under choice (c) the proof is condition 7's own test. The trigger and paging bullets say "once a harm list exists" |
| 7 | R5-D2 | m | Which normalising | Fixed: `normalizedPhrase()`; fixture that `forgive others` keeps its section |
| 7 | R5-D3 | m | Paging did not name the no-section list | Fixed in the paging bullet and run condition 8 |
| 7 | R5-D4 | m | Fingerprint test covered one table | Fixed: both |
| 7 | R5-D5 | m | The eight pairs misdescribed; 944 | Fixed: two John 14 verses, four harm pairs, two Psalm 116:15 pairs; 972. Suggestions taken: three more forgive-myself forms; the reading repeated when a theme gains a wording |
| 8 | R5-D1 | m | `decision making` under Decision 2 (b) or (c) | Fixed: Done-when 6, Decision 6, "What waits on P01" |
| 8 | R5-D2 | m | How the Psalm 116:15 removal would be done | Fixed by run: see below |
| 8 | R5-D3 | m | The hold's record-by-record duty | Fixed: Decision 13 tells Jesse; the default asks nothing of him; the pilot reports the count |
| 8 | R5-D4 | m | `CLAUDE.md` section | Fixed with Item 5's R5-D2 |
| 8 | R5-D5 | m | The Summary's order | Fixed |

**What the author found while fixing R5-D2 of Items 4 and 8** (2026-12-26).
The fifth draft put Psalm 116:15 to Jesse as a new question. Reading the
theme files and the repository's own documents showed it is not:

- `pastoral-grief-and-loss.yaml` says the psalm was "REJECTED from this pack
  and globally gated"; `caring-for-aging-parents.yaml` cites a ruling of
  2026-08-15; the `pastoral-cancer` fixture's reason reads "Globally excluded
  from illness and grief queries".
- `pastoral-serious-illness.yaml` links it at 0.75, added in the book
  admission of 2026-08-18 for the death-of-a-believer wordings, and
  `mortality.yaml` records that this theme "owns" it.
- The September plan on `main`
  (`docs/plans/2026-09-04-engine-strengthening-implementation-plan.md`,
  A1.9 Ruling 3) found the psalm on thirteen illness and grief searches,
  showed that no weight moves it off the page, asked Jesse whether the link
  stays, and recommended removing it. No answer is recorded.

New runs: `results/psalm-116-15-pages.txt` (where the psalm and Philippians
1:21-23 stand on 14 searches, both databases) and
`psalm-116-15-remove.mts` with `results/psalm-116-15-remove.txt` (the link
removed on a copy of each database: the psalm leaves all sixteen illness,
dying and grief pages tried, the first nine results change only for bare
`death`, and its own words still return it first). The golden gate was not
re-run on the copy. Decision 14 is restated on these facts.

**Lesson recorded.** Before calling a question for Jesse new, search the
theme files' comments and `docs/plans/` for it. This one had been asked,
with a measured recommendation, three months earlier.

Also noticed and not acted on: `my mom died` leads with Romans 6:8 by a word
match and reaches no grief theme (both databases). It belongs with the "X
died" wordings already in Item 5's grief row and is left for step 7.

### Round 6 (rev 2, sixth draft, commit `6153b89`)

Three units went back (model: Opus): Items 4 and 7, still open, and the
theme note, re-sent for its fifth and last round because round 5 had
changed its word list. **Item 7 PASS. Item 4 NOT PASS (0 blockers, 1
major). Theme note NOT PASS (1 major); its critic withdrew its round 4
pass.** Eight of the nine units have passed at some point; seven stand as
passed (Items 1, 2, 3, 5, 6, 7, and 8 with the frame). Scripts and outputs:
`evidence/rev2/critic-round6/`. No defect was contested.

| Unit | Critic id | Round | Verdict | B / M / m | Scores | Most important catch |
|---|---|---|---|---|---|---|
| 4 | acea40dcf70f82adf | 6 | NOT PASS | 0 / 1 / 1 | 10/9/7/n-a/7/10 | The "negative fixture" test is absolute and nearly empty. Supplied with searches, `unforgiveness` puts "seventy times seven" first for `unforgiveness toward myself`. Decision 14 gave Jesse the wrong history of his own ruling |
| 7 | ad97dbd3fd686131b | 6 | **PASS** | 0 / 0 / 2 | 10/9/10/10/10/9 | Ran the Psalm 116:15 removal against condition 4(b): the rule holds, only the printed counts go stale. The fixtures of Done-when 9 prove nothing on an empty table |
| Theme note | a48d51390c4c09908 | 5 (last) | NOT PASS | 0 / 1 / 3 | 9/7/7/n-a/9/9 | About 120 longer searches on both databases: `decision making` takes first place from James 1:5 for `wisdom in decision making`; the row claimed a run that the evidence does not contain |

The two critics who tested the ten words used different searches and
different bars, and named different words. Item 4's critic: bar the word
only for crisis searches (a barred passage, or a lost first result);
`unforgiveness` is the serious one. The theme note's critic: today's first
passage must stay in the first three; `decision making` and `strength in
hard times` fail; the honest number is eight.

#### Outcome of each round 6 defect in the seventh draft

| Unit | Id | Sev | Defect | Outcome |
|---|---|---|---|---|
| 4 | R6-D1 | M | The test is undefined; `unforgiveness` and others fail when longer searches are supplied | Fixed by a run, and further than either critic asked. A written test of three conditions (Item 4c) replaces the rule; the author wrote `word-takeover-test.mts`, pooled both critics' 121 longer searches with four fixed crisis endings, and ran every candidate on both databases. Four words pass (`easter`, `greed`, `orphans`, `retirement`). `thankfulness`, `unforgiveness` and `bullying` wait for named searches to have rows, as the critic prescribed for `unforgiveness`; the three self-forgiveness searches join Item 5's guard row. `decision making` and `strength in hard times` go to the whole-search key. `bad company` is dropped (its own search is already answered). Done-when 6 lets a failing word drop out |
| 4 | R6-D2 | m | Decision 14's history | Fixed in Decision 14 and Item 4(a): the dates as the records give them (2026-07-31 twice, 2026-08-15 once; checked in the rulings ledger item 20 and the approvals file); no claim that Jesse approved the link; asked in August (J7 part iii) and in September; the cost of removal stated (the psalm also leaves the death-of-a-believer pages). The critic's reading of the psalm is used in the recommendation |
| 7 | R6-D1 | m | Which database Done-when 9's fixtures run on | Fixed as prescribed |
| 7 | R6-D2 | m | Decision 14's outcome not carried into the run conditions | Fixed as prescribed: condition 3; 4(b)'s counts are a snapshot recomputed by script, with the critic's 42 / 80 / 6 quoted |
| Themes | R5-D1 | M | Two more words fail; the "none changes" claim is unsupported | Fixed after its last round, so not re-reviewed by its critic: both words moved; the claim removed; the row now says what was run. The count is four, not the critic's eight, because the written test also weighs the other critic's crisis searches |
| Themes | R5-D2 | m | `bullying` needs the crisis condition | Fixed: it waits for the three named searches |
| Themes | R5-D3 | m | The rule is too loose to apply | Fixed: the written test; the critic's "first three" bar is conditions 2 and 3, by theme |
| Themes | R5-D4 | m | Two stale statements | Fixed: the limits section; the JSON note |

**The theme note stops here without a pass** (Normal tier, five rounds
used). It is marked UNVERIFIED at its head, with the critic's own
statement, what was done afterwards, and that the fixes have not been back
to its critic. Its word list is the same as Item 4(c)'s, which goes to its
critic in round 7, and the final sweep reads the note.

**What the author's run found beyond the defects.** The crisis endings were
also joined to ten words the engine already knows
(`results/crisis-pairing-today.txt`). On both databases a second topic
often takes first place from "Hope in despair": `prayer and suicide` (it
falls to fourth), `forgiveness and suicide`, `faith and suicide`, `tithing
and suicide` (Malachi 3:10 leads). "Grief and loss" led all ten of its
pairs. This is today's behaviour and no new word causes it. It is recorded
in Item 4(c) as a measured case for the ranking work; no rule is proposed
without a run (rule 12).

**Lesson recorded.** Three drafts in a row called words ready on their own
search. A word taught by key words joins every longer search that holds
it, so "ready" is a claim about those searches, and it needs a stated test
and a stated pool before it is made.

### Round 7 (rev 2, seventh draft, commit `f56ef29`)

One unit went back (model: Opus): Item 4, the only item still open. **NOT
PASS (0 blockers, 1 major, 3 minors).** Seven of the nine units stand as
passed; the theme note is UNVERIFIED. Scripts and outputs:
`evidence/rev2/critic-round7/item4/`. No defect was contested.

| Unit | Critic id | Round | Verdict | B / M / m | Scores | Most important catch |
|---|---|---|---|---|---|---|
| 4 | acea40dcf70f82adf | 7 | NOT PASS | 0 / 1 / 3 | 10/7/7/n-a/9/10 | The test's script checked three passages on self-forgiveness searches where the plan said it checked the whole guard table. With `unforgiveness` taught, `unforgiveness toward my abuser` shows Matthew 18:21-22 first, a row in the author's own output that the script did not count |

The author asked the critic one question outright: is "the crisis theme
stays in the first three" the right bar, or should no word be taught until
the engine keeps a crisis theme leading? Its answer: the bar is right, it
withdrew its round 6 wording ("loses its reviewed first result"), and the
bar holds only if condition 1 works as written. It re-ran the script for
five words, ran 54 searches of its own against the four ready words,
`lust` and `funeral`, and ran a guard-table check of its own (`g7.mts`).

#### Outcome of each round 7 defect in the eighth draft

| Unit | Id | Sev | Defect | Outcome |
|---|---|---|---|---|
| 4 | R6-D1 | M (lowered) | The test | The critic found it written, run and reproducible; what was left is R7-D1 |
| 4 | R6-D2 | m | Decision 14's history | Closed by the critic |
| 4 | R7-D1 | M | Condition 1 is written against the whole guard table; the script checks one family | Fixed, all four parts of the prescribed fix and the cheaper alternative. The script reads nine families (barred passages and the words that mark a search as theirs) from `guard-families.json` and tests every verse of every displayed row; `… and abuse` is a fixed form; the plan says nothing excuses condition 1; `unforgiveness` is never taught by key word. Re-run on both databases: eight searches bring a barred passage up for `unforgiveness`, none for any other word. The author also simulated stopping its spelling correction without teaching it (`results/no-correct-unforgiveness.txt`): the bare search returns nothing and none of the eight shows Matthew 18:21-22, so the word joins the entries of (e) that need a reader's decision |
| 4 | R7-D2 | m | Three statements about later words disagree with the test | Fixed by running them. `bullying`'s stale "ready" corrected. `thankfulness in marriage` fails as the critic said, so the "waits" class is dissolved: `thankfulness` and `bullying` need the whole-search key. `funeral` fails conditions 2 and 3 on both databases. `lust` meets the three conditions but leads `lust for money` with the wrong sense, so it is not taught by key word |
| 4 | R7-D3 | m | Two references to a removed table; `money and suicide` on the shipped database | Fixed: the references point to `results/negative-fixtures-round5.txt`; the sentence gives each database's result |
| 4 | R7-D4 | m | `greed` fails `suicidal over greed and debt` on the shipped database | Taken the stricter way. The critic's 62 searches are added to the pool (`longer-searches-round7.txt`), and a three-topic form, `suicidal over … and debt`, is a fixed part of every word's pool. `greed` fails condition 2 and leaves the ready words. **Three are ready: `easter`, `orphans`, `retirement`** |

**What the author's re-run found beyond the defects.** One of the critic's
searches for `easter`, `first easter without my husband`, leads today with
1 Peter 3:1-6 ("wives, be in subjection to your own husbands") on both
databases, and so do `without my husband` and `life without my husband`
(`results/widow-searches-today.txt`). No new word causes it. The three
join Item 5's "Grief for a husband or wife" row and Item 4(a).

**Lesson recorded.** The plan stated a condition in general terms and the
script tested one instance of it; the summary line of the script's output
was then read as the condition's result. A script that proves a condition
is checked against the condition's words, and its failing rows are read,
before its count is quoted.

Item 4 has one round left (High tier, eight). The eighth draft goes back
to the same critic.

### Round 8 (rev 2, eighth draft, commit `87f0488`)

Item 4's eighth and last round (model: Opus). **NOT PASS (0 blockers, 1
major, 1 minor).** The item stops without a pass and is marked UNVERIFIED
in `DESIGN.md` under its heading. Scripts and outputs:
`evidence/rev2/critic-round8/item4/`. No defect was contested.

| Unit | Critic id | Round | Verdict | B / M / m | Scores | Most important catch |
|---|---|---|---|---|---|---|
| 4 | acea40dcf70f82adf | 8 (last) | NOT PASS | 0 / 1 / 1 | 9/7/7/n-a/9/9 | The pool held no search for four of the nine guarded families. Joined to the searches of Item 5's own table, all three "ready" words fail condition 1: with `orphans` taught, `my parents beat me and i feel like an orphan` shows Ephesians 6:1-3 tenth and Exodus 20:12 twelfth on the shipped database |

The critic re-ran five words and found every row identical to the saved
results; checked `guard-families.json` against Item 5's table (the barred
passages match for all nine families); ran 45 varied searches, 21 on
family abuse and 63 joined forms on both databases. It closed R7-D1 as
filed and R7-D2, D3 and D4. It found nothing new in parts (a), (b), (d)
or (e). It recorded its own miss: its round 7 check had not covered abuse
of a child either.

**The critic's plain statement** is quoted in full under Item 4's heading
in `DESIGN.md`.

#### Outcome of each round 8 defect in the ninth draft (not re-reviewed)

| Unit | Id | Sev | Defect | Outcome |
|---|---|---|---|---|
| 4 | R8-D1 | M | Condition 1 is written for nine families; the pool reaches five; all three ready words fail | All four parts of the prescribed fix applied, after the item's last round. (1) Every family supplies fixed forms in `guard-families.json`, 27 forms in all with the three general ones. (2) The script counts searches per family and reports "incomplete", never "passes", when a family has none. (3) `easter`, `orphans` and `retirement` move to the whole-search key; the author re-ran all fifteen words on both databases and the three fail as the critic said (`easter` 4 and 6 searches, `orphans` 1 and 9, `retirement` 5 and 1). No word is taught by key word. (4) Decision 6, Done-when 6, step 7, "What waits on P01" and the theme note corrected |
| 4 | R8-D2 | m | The script used only the word patterns where the text said "listed in the table or" | Fixed: the searches the table names in full are in `guard-families.json` and the script counts a search as a family's when it is one of them or matches the pattern; the text says the fixtures named by file are read once `guards.yaml` exists |
| 4 | suggestion | | `first christmas without my husband` | Taken: added to Item 5's grief row |

**What the author's re-run found beyond the defects.** Under the new forms
one word, `lust`, trips none of the three conditions on either database.
It is still not taught: `lust for money` would lead with a sexual-purity
passage where Contentment leads today. Two more of today's pages are
wrong apart from any new word: `easter dinner with my abusive husband`
leads with Ephesians 5:22-24 (listed in Item 5 now), and `my parents hit
me` with any word added leads with Colossians 3:20-21.

**Why Item 4 did not converge in eight rounds.** The counts of words
called ready ran 20, 12, 10, 4, 3, 0. Each fell when a critic ran
searches nobody had run. A key-word wording joins every longer search
that holds it, and the guard table bars passages from kinds of search, so
no finite pool proves one safe. The author kept offering a smaller list
where the right answer was a different mechanism.

**Lesson recorded.** When a test's result depends on which inputs it was
given, the test must name the inputs it needs (here, at least one per
guarded family) and refuse to report a pass without them.

**Standing after eight rounds.** PASS: Items 1, 2, 3, 5, 6, 7, and 8 with
the frame. UNVERIFIED: Item 4 (part (c)) and the theme note. Next: the
final sweep by two fresh critics.

### Final sweep, round 1 (rev 2, ninth draft, commit `948c06f`)

Two fresh Opus critics that had seen none of the earlier rounds read the
whole plan and the theme note. Sweep A: coverage, consistency, handoff and
top-tier result. Sweep B: regression and security. Both ran the engine.

| Critic | Critic id | Verdict | B / M / m | Scores | Most important catch |
|---|---|---|---|---|---|
| Sweep A | afaf6998eb59cdb71 | NOT PASS | 0 / 4 / 4 | 7/7/7/n-a/7/7 | A theological judgement was written into the guard table and never put to Jesse: Christ's warnings about hell are kept off the page for `am i going to hell`, and Hebrews 6 and 10 off the page for `my son left the faith`. And step 7's theme work had no item and no safety test: `honoring parents` lifts Ephesians 6:1-3 from nineteenth to fourth for `honor my parents who abuse me` |
| Sweep B | a6792e42d194b61ed | NOT PASS | 0 / 5 / 3 | 7/9/7/7/7/7 | The do-not-correct list was never run against the guard table: with `cremation` listed, `cremation when my husband died` leads with Ephesians 5:22-24 on the shipped database (ninth today). And filing the widened guard fixtures as pending would turn 21 working exclusions into warnings |

Sweep A's statement begins "The plan is not ready to hand to a builder".
Sweep B's begins "Five things are still wrong". Sweep B's own runs that
came out clean: the quotation rule over 123 guarded searches; the full
golden gate on copies of both databases with the Psalm 116:15 link
removed (findings 14 and 14; 7 and 7; none new).

#### Outcome of each sweep defect in the tenth draft (not yet re-reviewed)

| Id | Sev | Defect | Outcome |
|---|---|---|---|
| SA-D1 | M | "Teach none by key word" not carried everywhere: step 7's row, Fault 3 ("12 are safe"), the evidence README ("12 ready"), two lines of the theme note | Fixed in each place named |
| SA-D2 | M | The round-8 output was not read back: `bullying` fails condition 1 too, `unforgiveness`'s count was stale, `greed` has a second failure, and `bullying` was grouped with words a ranking rule could rescue | Fixed: the three table rows are rebuilt from the result files; "What the failing words have in common" rewritten; the theme note's table and `topic-words-resorted.json` moved `bullying` |
| SA-D3 | M | Step 7's theme work had no item, done-when lines or safety test; a new theme's wording brings the same harm as a taught word; no exit rule for the freeze; Decision 16 did not warn Jesse | New Item 9 (High), with the written test applied to every new wording, a guard run for every new passage, "listed, not shipped", an exit table and five done-when lines. The author re-ran the critic's trial (`results/new-theme-wording-trial.txt`). Decision 16 now names the risk and that `patience` already has a theme |
| SA-D4 | M | A theological judgement not put to Jesse (the hell passages and Hebrews 6 and 10); Decision 2 did not name its six families; Decision 13's preview left out spiritual despair; the guard table reached Jesse only at the freeze | Decision 2 names the families, states the judgement with three choices and a recommendation with one condition (the page must state judgment beside the promise), which is also written into Item 4(a). Decision 13's preview covers spiritual despair and fear of damnation. Jesse sees the guard table before step 4. Today's pages filed in `results/hell-and-left-the-faith-today.txt` |
| SA-D5 | m | Decision 1 asked several questions with two recommendations | Split into four parts, one recommendation each |
| SA-D6 | m | Decision 2 did not say what its choices change | Table added; "What waits on P01" says what (c) changes |
| SA-D7 | m | "Fifteen" named different sets of words | Item 4(c) names the words once and defines "the waiting words"; other places use the name |
| SA-D8 | m | The UNVERIFIED mark was missing from Decision 6, the tier table, step 7 and the risks; Item 5's rows added after its pass were not flagged | Added in each; Item 5 carries a note of what was added after its pass; the risks list everything written after its item passed |
| SB-D1 | M | Filing widened guard fixtures as "pending" can switch off active guards, since status is per file and a pending fixture only warns | No existing fixture is touched; the 25-row versions are new files; a pending guard records today's positions and fails if a barred passage enters, rises or appears in the section. Done-when 2 of Item 5 rewritten |
| SB-D2 | M | The do-not-correct list was never tested against the guard table | A fifth condition in Item 4(e). The author ran all 155 entries on both databases: 26 are clean, 129 held, 57 would bring a barred passage to first place. Step 5 now depends on step 3. The conflict is in the risks |
| SB-D3 | M | Step 7 still said `unforgiveness` waits for rows | Fixed: never taught by key word |
| SB-D4 | M | The whole-search key was defined as "nothing else" and then assigned to ordinary words, which would hide John 14:18 for `orphans` | Two kinds of key in Item 4(a): answer-only for harm rows, P01's ordinary alias key for everyday words. Neither is built or run, and the text says so |
| SB-D5 | M | No gate proved that a shipped section row came from an eligible record; `released_by: jesse` could be typed by anyone | Item 7: admitted rows live in `ontology/section/admitted/`; a gauntlet check rebuilds the expected rows and fails on any other; a release cites the merged pull request or dated message; one pull request per theme admission, merged by Jesse. Four new tests in Done-when 8 |
| SB-D6 | m | How 4(e)'s list reaches the engine and which identity covers it | Stated: an artifact table read through `ContentQueryPort`, under `layerFingerprint`, with one `ENGINE_VERSION` bump |
| SB-D7 | m | The word list is a display route no guard reads | The word list is withheld for every search on the guard table, and the gate tests guard fixtures against `wordList` |
| SB-D8 | m | "Followed by any further word still leads" overstated | "often still leads with", with the measured positions |

**Lessons recorded.** (1) The same mistake as round 7, a second time: a
re-run's failing rows were not read back into the text before its counts
were quoted. A result file is read row by row before any sentence about
it is written. (2) Two repairs that each look right alone can undo each
other: the spelling list and the guard table were never run together
until a critic did it. Every change that alters what a guarded search
shows is run against the guard table, whatever item it belongs to. (3) A
table can hide a decision. Where a row chooses between Scripture
passages for a person in distress, the choice is named and put to Jesse.

**Not passed, and why.** Both critics found the items sound one by one
and the faults where they meet. The tenth draft answers all sixteen
defects and goes back to the same two critics.

### Final sweep, round 2 (rev 2, tenth draft, commit `b3453e2`)

The same two critics, resumed.

| Critic | Critic id | Verdict | B / M / m | Scores | Most important catch |
|---|---|---|---|---|---|
| Sweep A | afaf6998eb59cdb71 | NOT PASS | 0 / 3 / 5 | 7/9/9/n-a/7/9 | Decision 2 asked Jesse to take Hebrews 6 off a parent's page without telling him the `backsliding` theme file chose that theme for "my child left the faith" on purpose, and stated its "judgment beside the promise" condition for one page in one place and two in another |
| Sweep B | a6792e42d194b61ed | NOT PASS | 0 / 4 / 7 | 9/9/7/7/7/7 | The same condition, as Item 4(a) worded it, reached `will i go to hell if i kill myself`. And under Decision 2's choice (c) the pilot could say "go" with its guard check unrun |

Round 1 defects: Sweep A closed SA-D1, D2, D5, D7, D8 and held D3, D4,
D6 partly open. Sweep B closed SB-D1, D2, D3, D4, D6, D8, held SB-D7
closed with a minor remainder and SB-D5 partly open, still major. Seven
majors between them are five distinct faults (two were found by both).
Sweep B ran 31 guarded forms of its own against the 26 "clean"
do-not-correct entries: six moved a barred passage, none into the first
ten.

#### Outcome of each round 2 sweep defect in the eleventh draft (not yet re-reviewed)

| Id | Sev | Defect | Outcome |
|---|---|---|---|
| SA2-D1, SB-D11 | M | Decision 2's judgement: the condition covered different pages in two places, one of them a suicide search; the Hebrews case left out what the theme file had decided; the reasons supported "not in the first three" more than "off the page"; no condition for the parent's page; two unlike cases shared one answer | Decision 2 asks three questions (2A, 2B, 2C), each with the case for both sides. 2A keeps the recommendation and the condition, limited to that search. 2B is a suicide row, without that condition, with its own (neither condemn nor promise). 2C quotes the August decision, shows what the page does today (eight warnings; assurance fourteenth or absent), and recommends "not in the first three", with a condition for the parent's page. Item 4(a) states the three conditions in the same words. Item 5's two rows are marked subject to Decision 2. The author accepts that the tenth draft's wording would have put a statement of judgment before a suicidal person |
| SA2-D2, SB-D10 | M | "Listed, not shipped" is refused by Item 6a: cards cite theme-file lines, `themes.yaml` is built from 289 files, and a strong record's `test_search` must qualify on the database | Item 9 rule 4 rewritten: a draft theme file in `ontology/reading-list/draft-themes/`; records graded and challenged but not eligible; `test_search` proposed and proven when the theme ships. Item 6a's card rule, list table, `test_search` and `status` rows changed to match; Item 9 Done-when 7 added |
| SA2-D3, SB-D7 remainder | M / m | Withholding the word list for every guarded search is a special path (Must 14), has no run-time mechanism and no done-when line | Withdrawn. The list is withheld only for a search answered by an answer key; the gate tests guard fixtures against `wordList`; the `my child died` case is stated as a limit. Item 3 Done-when 5 extended |
| SB-D5 (still open) | M | The rebuild check cannot recompute condition 2, and "missing" would keep the gate red | The condition 2 review is stored with a digest in `ontology/section/search-reviews/`; the check requires it and fails on a stale digest; "missing" applies only to themes with an admitted file, with a `left_out` list. Three more tests in Done-when 8 |
| SB-D9, SA2-D6 | M / m | Under Decision 2 (c) the plan said the section test "is not run", which drops stop condition 4 | Corrected in "What waits on P01", Decision 2's table and Item 8 condition 7: condition 4 runs under every choice |
| SA2-D4, SB-D13 | m | Three places said the harm rows release the held spelling words; Item 4(e) says nothing does | All three now say what Item 4(e) says |
| SA2-D5 | m | "`greed` and `thankfulness` fail only because of a crisis word" is untrue | Sentence rewritten; the theme note's grouping label changed |
| SA2-D7, SB-D14 | m | Does an ordinary whole-search key trigger Item 7's section? | No: it is an alias, like a named phrase. Stated in Item 4(a) |
| SA2-D8 | m | The 22 several-sense words had no recommendation each | A default ("none: left to word search" where no single theme is proposed) in Item 9's exit table and Decision 6 |
| SB-D12 | m | "26 clean" overstates a finite pool | The author re-ran the critic's forms (`results/no-correct-extra-forms.txt`): 20 remain. The six are held; the critic's forms join the condition's forms; the text says what the remaining risk is |
| SB-D15 | m | Decision 2's table gave choice (b) a limit that no item contains | The limit is removed; the table now says what Items 7 and 8 say |
| SB-D16 | m | Item 9 asked only for the verdict "passes" | Item 4(c)'s other duties carried over (every changed first result read; negative fixtures); Done-when 6 added |
| (Done-when note) | m | Item 4's Done-when 7 said "four conditions" | Five |

**Lesson recorded.** A condition written for one search was attached to
a table row that held two, and one of the two was a suicide search. A
rule about what a page must show names the searches it covers, one by
one, and is read against every search in the row before it is written
down.

**Standing.** Round 1: 9 majors. Round 2: 7 (5 distinct), nearly all in
text new in the tenth draft. The eleventh draft goes back to the same
two critics.

### Final sweep, round 3 (rev 2, eleventh draft, commit `a22bbf4`)

| Critic | Critic id | Verdict | B / M / m | Scores | Most important catch |
|---|---|---|---|---|---|
| Sweep A | afaf6998eb59cdb71 | **PASS** | 0 / 0 / 4 | 9/9/10/n-a/9/10 | Decision 2 (2C) described `my daughter walked away from god` as showing warnings today; it shows none, so the recommended choice would add them to that page for the first time |
| Sweep B | a6792e42d194b61ed | **PASS** | 0 / 0 / 4 | 9/9/9/10/9/9 | The same sentence; and a theme shipped by whole-search key alone could never prove a record's `test_search` |

**The sweep passes.** Both critics closed every round 2 defect. Both
judged Decision 2's three questions fairly put and 2B's handling safe
for the person typing it, and Sweep B found no route for unreviewed data
to reach the artifact. Both re-ran or compared the spelling count (20
clean entries).

#### Minor defects of round 3, corrected after the pass and not re-read

| Id | Defect | Outcome |
|---|---|---|
| SA3-D1, N1 | 2C's figures are wrong for `my daughter walked away from god` (no theme, no warning today) and it is seven warnings, not eight, for `my child left the faith` | 2C corrected; Jesse is told that (ii) would put the warnings on that page for the first time and may choose (i) for that search alone. Author's run filed in `results/hell-and-left-the-faith-today.txt` |
| SA3-D2 | 2B named one wording; `will i go to hell if i commit suicide`, `do people who commit suicide go to hell` and `am i going to hell for cutting myself` also lead with Mark 9:43-48 | Named in 2B, Item 4(a) and Item 5's row |
| SA3-D3 | Two items of the tenth-draft change list were stale | Marked as changed in the eleventh draft |
| SA3-D4 | `plans/INDEX.md` date | Corrected |
| N2 | A theme shipped by key alone can never prove a `test_search` | Item 9 rule 4: its records wait until a wording passes rule 1 |
| N3 | Order-of-work row 10b | "(step 9 only under choice (c))" added |
| N4 | 2B said the search "gets the same page" on both databases | The shipped page is described as it is |
| (author) | "You merged the `backsliding` theme" could not be shown from the commit | "was merged in August" |

**Final standing of rev 2.** PASS: Items 1, 2, 3, 5, 6, 7, 8 with the
frame, and the final sweep (round 3 of at most 8). UNVERIFIED: Item 4
part (c) and the theme note, each after its last round. Item 9 was
written after the per-item rounds and has had the sweep's review only.
Status: **PLAN UNVERIFIED**.
