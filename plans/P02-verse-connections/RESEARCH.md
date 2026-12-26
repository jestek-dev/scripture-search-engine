# P02 research and measurements

All measurements: 2026-12-26, `main` at `86c59fd`, engine 0.14.0, test
database `pipeline/output/fixture.db` built by
`npm ci && npm run build:engine && npm run build:fixture --workspace pipeline`
(31,098 verses, corpus fingerprint `6450b7d7…`, layer fingerprint
`f2025029…`). The test database holds the full World English Bible and the
full theme layer; it holds subsets of the commentary and cross-reference
layers, so results here can differ in detail from the released v0.14.0 file.

## 1. What the engine holds

Script: `evidence/anchor-coverage.py` (reads `ontology/concepts/*.yaml`,
`pipeline/fixtures/web-subset.json`, `docs/research/torrey-topical/`).

- 289 theme files; 1,654 lexicon entries; 1,821 anchors; sources: editorial
  1,521, torrey 300. (The built table has 1,844 rows: 23 more from
  `openbible-topics`.)
- Distinct verses under an anchor: 3,503 of 31,098 (11.3%).
- Anchors per theme: median 6, minimum 1, maximum 22; 52 themes have 3 or
  fewer. Anchor span: median 1 verse, maximum 47.
- Anchor weights: 1.0 ×288, 0.8 ×288, 0.9 ×287, 0.85 ×274, 0.7 ×219,
  0.75 ×191, 0.95 ×153, 0.6 ×54, 0.65 ×51, 0.5 ×5, 0.55 ×3, 0.88 ×2.
- Coverage by book is uneven: Ephesians 74/155, James 71/108, Titus 25/46;
  2 Kings 4/719, 2 Chronicles 7/822, 1 Chronicles 10/942.
- Torrey dataset: 21,002 valid references, 13,495 distinct verses (13,495
  in the corpus after range expansion; 4 fall outside). Anchors ∪ Torrey =
  14,583 verses (46.9%).
- `concept_anchors` on disk: 126,976 bytes table + 53,248 + 36,864 bytes
  indexes for 1,844 rows (about 118 bytes a row). Budget in
  `eval/budgets.json`: 4,194,304 bytes.

## 2. The August chapter tags

Script: `evidence/august-tags-vs-anchors.py` (reads the 66 book documents in
the project's shared folder, `research/bible-rollout/*.md`; these are not in
the repository).

- 4,927 tags on 1,140 chapter tag lines; 302 distinct ids; all but about 17
  carry a verse reference in parentheses.
- 4,713 tags are on an id that has a theme file; 906 of those overlap an
  existing anchor of that theme in that chapter; 3,807 do not. The 3,807
  touch about 10,130 distinct verses.
- 214 tags use 34 ids with no matching file name. Most are the 14
  `pastoral-…` files, whose `id:` omits the prefix.

## 3. Word search

Tokenizer: `engine/src/tokenizer/index.ts`. 173 stopwords; words under three
letters dropped; light suffix stemming with a four-letter floor.

Port check, script `evidence/keyword-window-port.py` (a Python port of the
tokenizer; its vocabulary size, 9,570, equals the built database's
`distinct_token_count`):

- Verses with no key word: 0.
- 9,570 distinct tokens; 2,876 occur in one verse; 1,623 in more than 25;
  290 in more than 200. Most common: lord 6,780; say 6,112; god 3,553.
- Verses outside the first 200 matches (Bible order) for every one of their
  own tokens: 290. Of those, also outside for every pair of their own
  tokens: 6 (Deuteronomy 12:4, Ruth 3:5, Isaiah 8:5, Matthew 16:15,
  John 10:30, Ephesians 4:6).

Cause in code: `engine/src/corpus/repository.ts` `searchTokens` ends
`ORDER BY s.tokenCount DESC, v.verse_id, t.code LIMIT ?` with
`MAX_CANDIDATES = 200`. `DEFAULT_LIMIT = 25` in `engine/src/ranking/rank.ts`.
No offset or cursor exists in `engine/src/types.ts`.

Real engine, script `evidence/word-reach-real-engine.mts` run with step 5
(every fifth verse, 6,220 verses; 114 seconds):

- Rarest token of the verse, typed as its surface form: verse in the first
  25 results for 5,323; only in a 500-result request for 836; in neither
  for 61. All 61 have a token frequency above 200; 0 other failures.
- Two rarest tokens: in the first 25 for 6,104. Three rarest: 5,944.
- Spot checks: `father` → John 10:30 absent at 25 and at 500 (251 results);
  `I and the Father are one` → John 10:30 first; `mercy` → Jude 1:21 at
  position 133 of 244; `lord` → Revelation 22:21 absent.
- An earlier run that typed the stemmed token instead of the surface word
  failed on tokens such as `prais` and `setting`; this is the known stemmer
  behaviour (September audit, E1: 478 vocabulary splits), not a new defect.

## 4. Theme priority

Script: `evidence/theme-priority-real-engine.mts`. Each of the 1,649
distinct lexicon phrases in the built database typed as a search, 25
results.

- Every search returned at least one result with `concept_anchor` evidence.
- First result without `concept_anchor` evidence: 31 searches.
- At least one result without it ranked above one with it: 345 searches
  (1,226 such results). Median theme results in the first 25: 8.
- Lowest score of a theme result seen: 4.5. Highest score of a non-theme
  result seen: 73.
- Examples of non-theme leads: `ready to give up` → 1 Peter 3:15
  (exact_phrase 40); `do not lose heart` → Ephesians 3:13; `take courage` →
  Psalms 27:14; `god will deliver you` → Deuteronomy 7:23; `famine in the
  land` → Ruth 1:1.

Scoring facts behind Item 7 (`engine/src/ranking/budgets.ts`,
`engine/src/intents/concept.ts`, `engine/src/intents/lexical.ts`):
`concept_anchor` 40 points at strength 1; strength = weight × specificity ×
coverage, specificity 0.55 for a one-token wording unless the wording equals
the whole query at two or more tokens; `weakAggregateCap` 30; a verbatim
phrase of two key words earns 40 and of three or more 60.

## 5. What is adopted and what is avoided, with sources

| Idea | Adopt or avoid | Source |
|---|---|---|
| Human topical index as the first witness for a connection | Adopt | Torrey, *New Topical Textbook* (1897); `docs/research/2026-08-06-torrey-miller-topical-concordance.md` |
| Count Torrey and Nave as one lineage | Adopt | `pipeline/manifests/torrey.json` (`derivedFrom`), theme research 2026-12-09 |
| A central/supporting role on each link | Adopt | theme research 2026-12-09, recommendation on merge conditions |
| Passage (pericope) as the unit of record | Adopt | theologian-grade audit 2026-10-22, recommendation 4; Firmament review 2026-12-26 (design precedent only) |
| Importing links made by another AI system | Avoid | Firmament review 2026-12-26: origin record removed, three of six stated gates failed on a sample |
| A governing context test for every connection | Adopt | Codex audit of P01 rev 4, 2026-12-25 |
| Same-family reviewers as the only check | Avoid | P01 rev 4 history: passed by same-family critics, faulted by Codex and Google |
| Records bound to a digest of what was read | Adopt | Codex audit of P01 rev 4, finding M8 |
| A tolerated share of known-wrong results | Avoid | Codex audit of P01 rev 4, finding M7 |
| Per-verse numeric relevance scores | Avoid | this plan, Item 1 reasoning; `CLAUDE.md` non-negotiable 6 |
| Query-side wordings as the larger gap | Adopt as a second output, not shipped here | theme research 2026-12-09 (826 of 1,000 topics reach no theme) |

## 6. Not verified

- Whether a thread can fetch the listed commentaries' text. The manifests
  pin web addresses; the weekly reachability check has reported archive.org
  failures. The pilot measures this.
- The time estimates. The August chapter pass is the only comparison.
- The size estimate beyond the per-row figure above.
- The effect of the band rule and of the new weights on real results. No
  engine code was changed to produce this plan.

## 7. Added after critic round 1 (2026-12-26)

Corrections to the sections above, and figures the second draft relies on.

- **Hand-set weights** are not all 0.5 to 1.0. Lowest: Psalms 88:1-2 at 0.35
  (`hope-in-despair`), Job 19:25-27 at 0.40. 1,091 of 1,821 are below 0.90.
  Command: the YAML loop in section 1 with `weight` collected.
- **Genesis tags** are not in `research/bible-rollout/`. They are in
  `/mnt/project-files/research/2026-08-22-genesis-pilot-summaries.md`:
  50 tag lines, 196 tags. Sections 2's totals cover 65 books.
- **Tags on ids with no theme file match**: 128 use a file name whose theme
  id differs; 88 use an id with no theme at all (author's recount; the
  critic counted 86 on 20 ids with a stricter parser).
- **Lift rule simulation** (`evidence/lift-rule-simulation.mts`, 1,649
  wordings, limit 75, about 4 minutes): 1,355 wordings have two or more key
  words; inversions 351 before, 4 after; first result changes in 7; first
  five in 55; any of first 25 in 218; results containing the whole search
  word for word that move down: 0. The seven are listed in DESIGN Item 7.
  The run's "before" count is 351, not section 4's 345, because it tests
  the first 25 of a 75-row request.
- **Critic-measured, spot-checked not re-derived**: 104,114 of 292,353
  verse-and-word pairs beyond the 200-row window; all 12,558 printed forms
  queried at limit 500 in 52 s; two-rarest-words full run 30,444 of 31,098;
  501 verses affected by possessives, 309 of 358 "God's" verses not under
  `god`; union of links, Torrey and August tags 19,153 verses; 104 Torrey
  references in Job's friends' speeches; first-draft band rule: John 11:25
  to 19th for its own words, 44 literal matches displaced, 7 golden
  fixtures failing; injecting 3,792 August tags at 0.70: 29 golden fixture
  failures, 1,053 of 1,649 searches change their first five;
  `eval/baselines/rank-metrics.json` absent, so NO MEASURABLE EFFECT cannot
  fire; `loadConcepts` in `eval/src/gauntlet.ts` reads only the YAML files;
  JFB module decodes to prose for 26,070 verses.
- **P01 revision 4** (branch `origin/claude/project-thread-vfila3`):
  tokenizer repair deferred to after Release C; per-wording review removed;
  exact lookup is Item 10 in Release C; RESEARCH M5 "Is ordering the
  problem? No".
