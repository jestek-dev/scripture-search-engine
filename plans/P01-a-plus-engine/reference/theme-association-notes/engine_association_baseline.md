# Engine association baseline — how scripture-search-engine 0.14.0 links a query to themes and passages, and where the head-room is

Notes for the report writer. Read-only investigation, 2026-12-09. Repo: `/home/user/scripture-search-engine` at `86c59fd` (main; `git log --oneline | head -1`). Paths below are relative to that repo unless absolute.

**Provenance key.** `[code]` = read in source, file:line given. `[measured-src]` = measured today from repo source files by a scratch script in `/home/user/dr/scratch/` (script named). `[descriptor]` = `artifacts/content-artifact.json` (the reviewed v0.14.0 release descriptor). `[A]` = `/mnt/project-files/research/audits/2026-12-08-independent-audit/AUDIT.md` (ran on the real release DB). `[P]` = `/mnt/project-files/plans/2026-12-08-a-plus-implementation-plan.md` (line numbers given; figures marked `[R]` there were re-measured by plan reviewers on the release DB). `[O]` = `/mnt/project-files/research/audits/2026-10-22-theologian-grade-engine-audit.md`. `[S]` = `/mnt/project-files/research/audits/2026-09-04-engine-theological-audit.md`.

**Important limitation.** The real `content.db` (176,074,752 bytes, sha256 `dc89740b…`) is NOT present in this container (`find / -name "content*.db"` → nothing; the prior audit's `/tmp/rel/content.db` is gone) and it cannot be built here without network (`node_modules` absent, sources are fetched by `pipeline/scripts/fetchSources.ts`). So nothing below was re-run against the artifact. Artifact-level counts come from the descriptor and the prior audits; pack-level counts were measured from `ontology/concepts/*.yaml` at main, which is one pack ahead of the release (289 files vs 288 concepts in the release; PR #80 virgin-birth landed after the mint).

---

## 1. Signal families and the scoring pipeline

### 1.1 The ladder (order of evidence gathering)

`engine/src/createEngine.ts`:

1. **Reference short-circuit** — `research()` :762-808. A parsed reference returns the passage and discovery never runs.
2. **Exact phrase** (multi-word queries only) — :242-297. Whole query via FTS (`repository.searchPhrase`, `corpus/repository.ts:258`), else longest verbatim fragment (`searchLongestFragment`, repository.ts:596; fragment needs ≥3 words, query ≤14 words, :578-580).
3. **Spelling correction** — :314-358; only for tokens with corpus df 0 that are in no vocabulary; every substitution is cited on the chip.
4. **Token overlap + proximity** — :359-371 (`searchTokens`, repository.ts:293-345; candidate cap `MAX_CANDIDATES = 200`, repository.ts:26; SQL orders by matched-token count then verse id).
5. **Cross-translation vocabulary** — :377-391 (needs ≥2 query tokens and ≥2 matched stems, `intents/concept.ts:366`).
6. **Layer B "preached vocabulary"** — :394-399 (`searchPassageTerms`, repository.ts:939-986, top 60 verses by summed PMI).
7. **Concept packs** — :404-534: `matchConcepts` → anchors → one-hop related concepts → cross-references seeded from authoritative anchors.
8. **Curated aliases** (hymn lines) — :548-595.
9. `mergeCandidates` → `rank()` with 25 extra candidates of headroom (`COLLAPSE_HEADROOM`, :61) → collapse contiguous anchor/pericope runs into one passage row → cut to 25 (`DEFAULT_LIMIT`, `ranking/rank.ts:46`) → display polish.

### 1.2 Families, caps, where they live

All caps are in `engine/src/ranking/budgets.ts:60-89` and mirrored as reviewed data in `eval/budgets.json` `signalBudgets` (G6 equality check).

| Family | Class | Max points at strength 1.0 | Max reasons per result | Strength formula (file:line) |
|---|---|---|---|---|
| `reference` | authoritative | 100 | 1 | short-circuit, createEngine.ts:768 |
| `exact_phrase` | authoritative | 60 | 1 | coverage × min(1, significantWords/3); <2 significant words is refiled as `token_overlap`; 2 words = 40 pts; fragment covering <50% of the query is refiled as weak (`intents/lexical.ts:64-116`, constant :50) |
| `concept_anchor` | authoritative | 40 | 3 (so cross-pack stacking can reach 120 [S §3]) | anchor weight × specificity × coverage (`intents/concept.ts:23-69`, see 1.3) |
| `concept_lexicon` | weak | 12 | 2 | thin bare-word cue (same formula, concept.ts:175-191) or related-concept hop = anchor weight × 0.5 (concept.ts:287-298) |
| `translation_variant` | weak | 14 (6 when it is the sole evidence, budgets.ts:88) | 1 | IDF-weighted share of query stems (concept.ts:355-387) |
| `token_overlap` | weak | 10 | 1 | IDF coverage × smoothed precision `(matched+2)/(max(matched, distinctTokens)+2)` (lexical.ts:179-223) |
| `passage_terms` (Layer B) | weak | 8 | 2 | `log1p(n)/log1p(6)` × `1/(1+0.25·log2(span))` × `pmiSum/(pmiSum + n·6.0)` (concept.ts:400-446) |
| `proximity` | weak | 6 | 1 | 1 − excess span/20 words (lexical.ts:163, :228-238) |
| `cross_reference` | weak | 6 | 2 | `log1p(votes)/log1p(maxVotes)` (concept.ts:308-326); 5 edges per seed verse (`expandCrossReferences`, repository.ts:808-844) |
| `co_citation` | weak | 5 | 2 | declared, never emitted — no code path produces it [S E10] |

Aggregate rules, applied in fixed order (budgets.ts:126-236): per-family reason cap → per-family point cap → correlation group `[cross_reference, co_citation]` shares the larger member budget (6) → **all weak points together capped at 30** (`weakAggregateCap`, :81; deliberately below exact phrase's 60) → sole-evidence floor.

**There is no popularity prior.** Nothing in `engine/src` reads a verse-level popularity or vote count for ranking. The only vote-derived inputs are (a) OpenBible topic score → anchor weight `min(1, score/100)` for the 8 subscribed topics (`pipeline/src/importers/openbibleImporter.ts:180-183`, `pipeline/src/buildConceptLayer.ts:211-229`) and (b) cross-reference votes. There is also **no BM25 in scoring**: `bm25()` only picks which phrase matches survive the 200-candidate cap (repository.ts:275; lexical.ts:59-63). Lexical relevance is IDF coverage × precision, not BM25.

### 1.3 How a query becomes concepts

- **Tokenizer** (`engine/src/tokenizer/index.ts`): lowercase, strip apostrophes and punctuation (:145-152); drop a ~150-word stoplist that includes question words and KJV pronouns (:17-59; `do/does/did` deliberately kept, :39-48); fold a reviewed table of archaic forms (:72-93) and irregular lemmas (:112-130); light suffix stemmer for `-ing/-ies/-ed/-es/-s` with a 4-character stem floor and no trailing-`e` restoration (:133-142); words under 3 characters dropped (:165). Tokens are deduplicated in first-occurrence order (:175-203). `TOKENIZER_VERSION = '1.0.0'` (`config/engineVersion.ts:66`).
- **Matching rule** (`matchConcepts`, repository.ts:693-724): the whole `concept_lexicon` table is read (no WHERE, no ORDER BY) and a concept fires when **every token of one of its lexicon phrases is in the query's token set** — unordered set containment, not phrase matching and not similarity. Per concept the phrase with the most tokens wins (:716-719).
- **No question-frame stripping.** `grep -rni "bible say|frame" engine/src` finds nothing. Stopwords absorb part of a frame only: `what does the bible say about laziness` tokenizes to `do, bible, say, laziness` (measured with the repo tokenizer, `/home/user/dr/scratch/probe.mjs`), so the frame words dilute coverage and score as content [S E5].
- **Strength of an anchor hit** (concept.ts:23-69): `weight × specificity × coverage`, where specificity = `min(1, 0.55 + 0.15·(matchedTokens−1))`, coverage = `sqrt(matchedTokens / queryTokens)`, and specificity is forced to 1 when the phrase has ≥2 tokens and accounts for every query token ("full-query parity", :63). Worked values for a weight-1.0 anchor (probe.mjs): 1 of 1 tokens → **22.0 pts**; 1 of 2 → 15.6; 1 of 4 → 11.0; 2 of 2 → 40.0; 2 of 4 → 19.8; 3 of 5 → 26.3. So a one-word topic query can never give its best anchor more than 22 of the 40 points.
- **Thin bare-word demotion** (concept.ts:73, :210-223; createEngine.ts:407-457): a one-token phrase inside a multi-token query whose IDF share of the query is under 0.2 is refiled from `concept_anchor` to the weak `concept_lexicon` family ("Theme cue: …"). Cross-references and related concepts are seeded only from authoritative matches (:460-475).
- **Anchor dedupe**: one verse × one concept contributes once; the surviving row's `sourceId` becomes the `+`-joined union of agreeing sources (concept.ts:98-133). Two *different* matched concepts naming the same verse still stack.
- **Aliases** (createEngine.ts:548-595; repository.ts:1026-1050): whole-query **string equality** on `normalizedPhrase` (stopwords kept, no stemming; tokenizer :223-225). Target is a concept XOR a verse range (`pipeline/src/schema.ts:313-327`). Strength = alias weight × anchor weight, filed as `concept_anchor`.
- `themes()` uses the same `matchConcepts` with no ranking (createEngine.ts:810-848).

### 1.4 Tie-break and diversification

`ranking/rank.ts:57-77`: score desc → a result with any authoritative reason first → at an exact tie between two authoritative results, the one carrying `concept_anchor` first → `targetId` ascending. `targetId` is `WEB:` + zero-padded BBCCCVVV (lexical.ts:23-25), so remaining ties fall in canonical Genesis→Revelation order. Non-authoritative results are limited to 3 per chapter (`DEFAULT_MAX_PER_GROUP`, rank.ts:47, :102-123; group = book+chapter, lexical.ts:28-30); deferred results refill if room remains.

### 1.5 How explanations name the source

Every `Reason` carries `family`, `label`, `points`, optional `uncappedPoints`, and `provenance {sourceId, label, locator?, weight?}` (`reasons/types.ts:50-70`). Labels: `Theme: <concept label>` (concept.ts:155), `Theme cue: …` (:182), `Related theme: …` (:290), `Hymn: "<title>" → Theme: …` (:246), `Cross-referenced from <ref>` (:317), `Preached vocabulary: a, b, c` (:435-438), `Shared words: …` (lexical.ts:218-221), `Exact phrase` / `Contains "…"` (lexical.ts:81, :99). Source ids are rendered to prose by `sourceLabel()` (concept.ts:461-527): `editorial` → "LH editorial", `torrey` → "Torrey, New Topical Textbook (public domain)", `openbible-topics` → "OpenBible topical votes (CC BY)", and `nave` already has a label ("Nave's Topical Bible (public domain)", :501-502) although no row cites it. Joined ids render as "A + B" (`joinedSourceLabel`, :449-454). The anchor's `locator` is the curated reference string, e.g. `James 1:22-25`, or `topic: <name>` for OpenBible rows.

---

## 2. Data model of a concept pack

### 2.1 Source form (YAML) and compiled form (SQLite)

Source schema: `ontology/README.md` (Schema section) and `ConceptSource` in `pipeline/src/importers/ontologyImporter.ts:22-33`:

- `id`, `label`
- `lexicon: string[]` — trigger phrases; compiled to `{phrase, normalized (space-joined tokens), token_count}` (importer :122-159). A phrase that is all stopwords is a compile error (:124-130).
- `anchors: [{ref, sources: string[], weight?}]` — `ref` is a single verse, a same- or cross-chapter range, or a whole chapter (regex :66-86). Default weight 1 (:197).
- `openbibleTopics?: string[]` — subscribes the concept to OpenBible topic names; anchors are joined in at build time with vote-derived weights.
- `related?: string[]` — one-hop neighbours.

Compiled tables (`pipeline/src/schema.ts`): `concepts(id, label)` :157; `concept_lexicon(concept_id, phrase, normalized, token_count)` :169-174; `concept_anchors(concept_id, start_verse_id, end_verse_id, source_id, weight REAL, locator)` :183-190; `concept_related` :195-199; `curated_aliases(id, title, normalized_raw UNIQUE, concept_id | start/end_verse_id, source_id, weight, locator)` :313-327.

### 2.2 What an anchor carries — and what it does not

| Property | Present today? | Detail |
|---|---|---|
| Verse range | Yes | `start_verse_id`/`end_verse_id`; contiguous verses of one anchor are collapsed into one passage row at display time |
| Provenance | Yes, one source per row | The importer emits **one row per (entry × source)** (ontologyImporter.ts:190-200) |
| Multiple sources per anchor | Schema and runtime support it; **data does not use it** | `sources: [torrey, editorial]` is legal (importer :161-166) and the runtime merges agreeing rows into one chip with `a+b` provenance (concept.ts:98-133). Measured: **0 of 1,821 anchor entries cite more than one source** (census.mjs). |
| Weight / tier | Yes, a single REAL "prior" | Used directly as strength. Convention: editorial classics 0.9–1.0, Torrey-sourced supporting anchors 0.6–0.8 (`docs/research/2026-08-06-torrey-miller-topical-concordance.md` §4.5) |
| Role (definition vs example vs narrative vs warning) | **No field** | Role lives only in YAML comments |
| "Number of agreeing sources" | **No stored column**; derivable only by counting rows for the same (concept, range) — and agreement is deliberately *not* additive: G7 treats agreement as one fact (concept.ts:78-84) |
| Graded fit / relevance grade separate from editorial confidence | **No** — `weight` conflates "how central" with "how sure" |
| Per-lexicon-row properties (match mode, ordered, surface-only, weight) | **No** — `concept_lexicon` has only phrase/normalized/token_count. `[P]` P3 item 1 (line 610) proposes `match_mode = tokens | ordered | surface` |

For comparison, Layer B already stores a corroboration count: `verse_terms.author_count` (schema.ts:228-241), and cross-references store `votes`.

### 2.3 One representative pack (verbatim structure, comments trimmed) — `ontology/concepts/loneliness.yaml`

```yaml
id: loneliness
label: Loneliness
lexicon:
  - loneliness
  - lonely
  - feeling alone
  - never alone
anchors:
  - ref: Psalms 27:10
    sources: [torrey]      # from Torrey outline AFFLICTION, CONSOLATION UNDER
    weight: 1.0
  - ref: Deuteronomy 31:8
    sources: [editorial]
    weight: 0.9
  - ref: John 14:18
    sources: [torrey]
    weight: 0.85
  - ref: Psalms 68:6
    sources: [editorial]
    weight: 0.8
  - ref: Matthew 28:20
    sources: [editorial]
    weight: 0.75
  - ref: Hebrews 13:5
    sources: [editorial]
    weight: 0.7
related:
  - presence-of-god
  - god-sees-my-suffering
  - god-of-all-comfort
```

The file's header comment notes that "loneliness" and "lonely" are listed separately because the light stemmer does not connect them, and that a second source (a named book) corroborated the editorial anchors "corroboration only" — i.e. agreement was observed during curation and then discarded from the data.

---

## 3. Census

### 3.1 Concept layer, measured from `ontology/concepts/*.yaml` at main

Scripts: `/home/user/dr/scratch/packs2json.py` (YAML→JSON) and `/home/user/dr/scratch/census.mjs` (imports the repo's own tokenizer). Run: `node --experimental-strip-types census.mjs`.

| Measure | Value |
|---|---|
| Concept packs | **289** files (release: 288 `[descriptor]`) |
| Lexicon rows | **1,654** (release: 1,651) |
| …by significant-token count | 1 token: **295**; 2 tokens: **932**; 3+: **427** |
| …by raw word count | 1 word: 227; 2 words: 283; 3+ words: 1,144 |
| One-token rows that are a multi-word phrase collapsed by stopword removal | **68** (e.g. `my job`→job, `the will of the lord`→lord, `you must be born again`→born, `bow down before him`→bow, `what is faith`→faith, `do not be afraid`→afraid) |
| Lexicon rows per concept | min 2, median 5, p90 9, max 20 |
| Distinct normalized trigger keys | 1,620; distinct one-token keys 284 |
| Normalized keys owned by two concepts | **9** (e.g. `overdose`: freedom-from-bondage/grief-and-loss; `word god`: deity-of-christ/studying-the-word) — matches `[A]` A7 |
| Anchor entries (hand-written) | **1,821** (release: 1,815 editorial+torrey rows, plus **105** OpenBible topic rows = 1,920 `[descriptor]`, `[O]`) |
| Anchors per concept | min 1, median 6, mean 6.30, p90 10, max 22 |
| …histogram | 1–2: 31 concepts; 3–4: 46; 5–6: 92; 7–9: 79; 10–14: 37; 15+: 4 |
| Single-verse refs vs ranges | 1,040 vs 781 |
| Anchor entries by source | `editorial` **1,521** (83.5%); `torrey` **300** (16.5%); nothing else |
| Entries citing more than one source | **0** |
| Concepts with ≥1 Torrey anchor | 84; concepts with only editorial anchors and no OpenBible subscription: 204 |
| Concepts subscribed to an OpenBible topic | **8** (faith and works, fear, comfort, grace, the comforter, new creation, obedience, refuge) |
| Weight values | 1.00: 288 entries; 0.95: 153; 0.90: 287; 0.85: 274; 0.80: 288; 0.75: 191; 0.70: 219; 0.65: 51; 0.60: 54; <0.60: 16 |
| `related` edges | 787; median 3 per concept; 15 concepts have none |
| Curated aliases | 15 rows from 6 hymns (`ontology/aliases/hymn-lines.yaml`; `[descriptor]` `curatedAliases: 15`) |
| Golden fixtures | 549 files in `eval/golden/` (534 active, 15 pending); 33 with `mustNotRank`, 18 with `mustNotLead` |

Reach by passage `[A]` A7: **3,589 of 31,098 verses (11.5%)** and 617 of 1,189 chapters are reachable through any anchor. (My source-only count, hand-written anchors only: 3,503 distinct verses — `/home/user/dr/scratch/torrey_overlap.py`.) The whole concept layer is about **0.47 MiB**, 0.3% of the artifact `[O §3.3]`.

### 3.2 Torrey: ingested vs used

- What is in the repo: `docs/research/torrey-topical/torrey-miller-topics.json` — **311 topics, 12,628 outline points, 21,002 validated references** (`stats.json`; my recount agrees). Median 32 points and 54 refs per topic; max 447 refs. This is the 313-heading Miller (1977) selection of Torrey's 1897 work (two headings, TRUST and TRINITY, were excluded as unverifiable). The full work has 620 topics in the pinned JSONL witness vs 628 at CCEL, unreconciled (`pipeline/manifests/torrey.json`).
- **It is curator reference data, not pipeline input**: "Nothing in `pipeline/` reads it" (`docs/research/2026-08-06-torrey-miller-topical-concordance.md` §3). `grep -i torrey pipeline/src` finds only a comment. Torrey reaches the artifact solely through the 300 hand-picked `sources: [torrey]` anchors.
- Use so far `[measured-src]`: **300 anchors in 84 concepts**; roughly **130 of 311** Torrey headings are named in the comments of Torrey-citing packs (heuristic string match, torrey-heads check in this session); the research note itself says "Roughly 240 of the 311 topics remain unconsumed" after the first wave (§5).
- Torrey's 21,002 refs cover **13,499 distinct verses = 43.4% of the Bible**; 5,980 of those verses are cited under two or more Torrey topics. Pack anchors sourced from Torrey cover 427 verses. **11,084 of the 13,499 Torrey-cited verses are not reachable through any pack anchor** (`torrey_overlap.py`).
- Unrecorded agreement: **1,264 of the 1,521 editorial-only anchor entries (83%) contain a verse that Torrey also cites somewhere in its 311 topics** (any topic, so this is an upper bound on same-theme agreement). Today none of that agreement is recorded.

### 3.3 Nave's

Not in the repo as data. `pipeline/manifests/nave.json` is a **lineage-only** manifest: `sha256: ""`, `bytes: 0`, `lineageOnly: true`, rights class `public_domain` ("Public domain by age (Orville J. Nave, Topical Bible, 1897; Nave died 1917). Not directly imported"). It exists so Torrey can declare `derivedFrom: ["nave"]` and share one correlation budget (G7). Its attribution note says that if Nave's is ever imported "this entry must be re-admitted with a pinned artifact and checksum"; `[P]` line 1184 adds "after Nave's required doctrinal re-admission". Candidate machine-readable sources were researched (CrossWire SWORD module listed as Public Domain; a CC BY CSV) in `docs/research/2026-07-29-nave-torrey-topical-sources.md` but none is pinned. The engine already has a display label for `nave` (concept.ts:501). The 2026-12-08 audit parsed the SWORD module offline with `nave.py`/`a10-nave.mjs`; its parsed output is not in this container.

### 3.4 Other layers `[descriptor]` unless noted

| Layer | Rows | Bytes | Runtime use |
|---|---|---|---|
| `cross_references` (OpenBible, CC BY, TSK-derived) | **341,095** | 18.6 MiB | 5 per seed verse → only 133,337 rows reachable `[A C1]`; changed 1 of 112 first results when removed `[O §3.3]` |
| `cross_reference_phrases` (TSK phrase keys) | 381,261 | 20.5 MiB | never read at query time `[A]`, `[O]` |
| `verse_terms` (Layer B) | **876,763** | 80.7 MiB (46% of artifact) | 30,777 of 31,098 verses carry a profile (99.0%, README); admission needs ≥2 independent authors and PMI ≥ 2.0, max 40 terms/verse (`eval/budgets.json` distinctiveness); 81% of rows are attested by exactly two authors `[A C4]`; PMI range 2.02–18.54, mean 6.37 (concept.ts:390-398) |
| `verse_translation_tokens` | 307,923 | 14.1 MiB | `translation_variant` family |
| `pericopes` (OpenBible section boundaries) | 2,325 | 0.13 MiB | display grouping only, zero points |
| Corpus | 31,098 WEB verses, 9,570 distinct tokens | | |

---

## 4. The gap as already measured

### 4.1 Headline numbers (quote exactly)

- **Q9 topical reach** `[P line 46]`: "13% of the Topic Set by the rule in P7 (43% counting word matches)". Paraphrase hold-out: "25% today and 27% with name bridges alone"; target 60%, described as "a favourable-case ceiling (a blind source reached 32%)" `[P lines 25-27, 46]`. Detail `[P 1291-1300]`: on 60 sampled paraphrases, 15 hit today, 16 with alias and surface bridges, 24 with tokens-mode bridges (forbidden for hijack reasons); five variants per topic written by someone who had seen the paraphrases reached 36 of 60; a blind mechanical source reached 19 of 60.
- **Q18 first-result quality** `[P line 55]`: on the 84 battery queries with seeded judgments v0.14.0 scores **70.2% good-or-better at 3 and 58.3% at 1**, against bars of 90% / 75% on a sealed set. The 92.7%-at-3 figure on 506 queries is fixture-derived and "83% of the battery is a fixture query or one of the engine's own trigger strings".
- **OpenBible top-1,000 topics** `[A A6]`: one of the topic's five most-voted passages is in the engine's top ten for **375**; a pack fired on **174**; the engine returned nothing on **110**. "only 15 of the 1,000 topics match a Torrey heading and 113 match a Nave's heading, and Nave's contains a wanted passage for just 31 of the 625 misses."
- Offline value of the old concordances `[P 1182-1186]`: as a runtime tier they "would add about 41 to 46 hits in 625 misses: rejected. Offline they hold a wanted passage for 146 to 215 of those misses". And: "Existing packs overlap the expected passages of all but 50 of 548 missed topics, so breadth is mostly a routing problem."
- **Named passages** `[O §2]`: 8 of 28 names led with a pack (grade D+). Named failures: prodigal son → Gen 29:5; good Samaritan → Acts 8:25; Sermon on the Mount → Exod 34:2; great commission → Num 27:19; Abraham sacrificing Isaac → 1 Chr 1:28; the fall of man → Prov 24:16; Jesus walks on water → 1 John 1:5-7 (a "walk" pack hijack); love chapter → Rom 5:8; the Last Supper → Luke 13:30; woman at the well → Gen 24.
- **People and places** `[P line 56]`: 16 of 44 sampled names lead with their principal passage.
- **Battery split by whether a pack fired** `[O §2]`: 66 of 112 queries had a curated anchor first and "nearly all of those graded A or B"; the 46 without graded C–F with two exceptions.
- **Short-trigger hijack mechanism** `[A A2]`: a lexicon phrase whose other words are stopwords collapses to one token and fires on any query containing it. `Job` and `the book of Job` → Colossians 3:23 (from the phrase `my job`); `LORD` → Psalm 32:8 (from `the will of the lord`); `where was Jesus born` → John 3:3; `bow and arrow` → Psalm 95:6. Reproduced offline today with the repo tokenizer and lexicon (probe.mjs): `Job` → tokens `job` → pack `remembered-work-as-for-the-lord` via `"my job"`; `LORD` → `guidance` via `"the will of the lord"`; `where was Jesus born` → `salvation` via `"you must be born again"`; `bow and arrow` → `worship` via `"bow down before him"`. 295 one-token rows; widest are `lord` (6,780 verses), `work`, `nation`, `holy`, `bless`, `build`, `sin`; 69 rows sit `pending-J12` in `ontology/lexicon-inventory.yaml`.
- **Modern vocabulary vs Bible vocabulary** `[O §3.1]`: laziness → 1 result (Prov 12:24) while sluggard → Prov 6:6-9, 10:26, 13:4, 26:14-16; greed → 3 results while covetousness fires its pack (Exod 20:17, Luke 12:15, Col 3:5); hypocrisy → word matches only; "the gospel"/"the church" → 1.5-point scatter because WEB says "Good News"/"assembly"; `how should I treat my enemies` → Num 25:17 while `love your enemies` → Matt 5:44-45. Confirmed offline (probe.mjs): no pack fires for laziness, lazy, sluggard, greed, anger, angry, hypocrisy, the gospel, heaven, tattoos, racism, prodigal son, good samaritan.
- **Word-form splits** `[A A4]`, `[S E1]`: forgive / forgives / forgiveness give different answers. Offline: `forgive` → forgiving-others; `forgives` (stem `forgiv`) → no pack; `forgiveness` → forgiveness-of-sins. 478 Layer B terms are a bare stem whose `+e` base exists separately `[S E1]`.
- **Crisis queries** `[S §9]`, `[O §2 D]`, `[A A8]`: graded F, 0 of 5 in October, unchanged in December. First-person statements of suicidal intent, of feeling hated by God, or of a parent's death return narrative verses that merely share a verb (a murder accusation in Acts, a law text in Deuteronomy, a doctrinal line in Romans) instead of any comfort passage. Cause: the crisis register has no triggers `[S D1]`, and every harmful first result "is a scatter result" `[S E9]`. A naive fix backfires: adding the short crisis triggers makes unrelated searches (a commandment, a David narrative, giving to the poor) lead with a comfort pack; with six rows held back 50 of 79 collateral probes still changed first result `[P 466-481]`.
- **Layer B finds but cannot rank** `[O §3.2]`: the right verses carry the right terms (`transfigur`, `beatitud`, `tattoo` at PMI 14.6 on Lev 19:28) but a chip is worth about 2 points, so "the beatitudes" returns Matt 5 verses at 1.9 points each and `prodigal son` loses to Gen 29:5 at 2.5. Removing Layer B makes "transfiguration", "beatitudes", "the gospel" return nothing, and flips #1 on 27 of 112 queries, about half for the better.

### 4.2 Classification of failures

| Class | What it means | Evidence with counts |
|---|---|---|
| **A. No association fires (vocabulary / alias / routing gap)** — the dominant class | The query never reaches a pack although suitable anchors usually exist | OpenBible-1000: a pack fired on 174; **826 did not** `[A]`. Re-tabulating the audit's raw rows (`topics-base.json`, script inline in this session): not-fired & hit by word match **265**; not-fired & miss with some result **451**; empty **110**. Of 548 missed topics only 50 have expected passages no existing pack overlaps `[P 1185]` → about 9 in 10 misses are routing, not missing knowledge. Battery: 46 of 112 fired no pack `[O]`. Named passages 20 of 28; names 28 of 44. Paraphrases: 45 of 60 miss `[P]`. Topic strings are short: 383 of the 1,000 are one word and 309 two words (my count), and "303 of 617 topics collapse to one token" `[P 1309]`. |
| **A′. True knowledge gap** (no pack and no anchor) | Needs a new pack or new anchors | 50 of 548 missed topics `[P 1185]`; named-passage and entity layers do not exist at all (15 alias rows, all hymns); October's missing-pack list: anger, greed, hypocrisy, laziness, the gospel, the church, heaven, sovereignty, union with Christ, partiality, the unborn `[O §5]`; 31 packs with ≤2 anchors `[A A7]`, 52 with fewer than four `[P 1341]`; ~300–340 deferred anchors never backfilled `[S D3]`. |
| **B. Association fires but ranks badly (ranking gap)** | Right pack, wrong order or wrong lead | OpenBible-1000: fired & missed top-10 **64 of 174**; fired with a correct first result 66 of 174 (my tabulation of `topics-base.json`). 13 packs with debatable lead anchors `[A D]`. Weak add-ons of 4–12 points override curated weight steps of 2–4 points `[S E4]` (four named order flips in `[O §4]`). Layer B evidence too quiet to carry an unanchored answer `[O §3.2]`. One-word queries cap an anchor at 22 of 40 points (section 1.3). Frame words scored as content `[S E5]`. |
| **C. Wrong association fires (precision gap)** | A pack or lexical accident answers a query it should not | 295 one-token trigger rows, 68 collapsed from multi-word phrases, 69 unruled `[A A2]`; order-blind set containment inverts sense `[S E3]`; bare cues hijack long queries `[S E6]`; 9 phrases owned by two concepts `[A A7]`; `translation_variant` junk leads on 6 battery results `[O §3.3]`. Attempted fixes show how tight the constraint is: naive one-word bridging raised single-token rows from 295 to 552 and changed 22 battery first results with zero G4 findings `[P 1309-1311]`. |
| **D. No floor under a miss** | Scatter is delivered in the same shape as a curated answer | All harmful first results are class-A misses surfacing lexical scatter `[S E9]`; median top score when no pack fires is 5.0 points, p90 12.2, versus 22–40 for a curated lead (my tabulation of `topics-base.json`). |

Reading for the report: head-room is overwhelmingly in **recognition** (getting more phrasings to the right existing pack without creating short-trigger hijacks) and in **named things** (passages, people, places), then in **ranking integrity**, and only a small part in missing nineteenth-century topical data. Coverage by passage is thin too (11.5% of verses), and the plan deliberately refuses to make that a target because "it would reward padding" `[P line 58]`.

---

## 5. Admission process and covenants

### 5.1 The gauntlet (how data gets in)

- **Fixtures first.** `CLAUDE.md` "Adding data"; `.claude/skills/concept-curation/SKILL.md` ("Fixtures before data. Always."). Write `eval/golden/<slug>.json` with `query`, `expectedTop[{reference, requiredReasonFamily}]`, `expectedWithinTop`, `mustNotRank`/`mustNotLead`, status `pending`; if it already passes, stop. G3 rejects a concept with no covering active fixture (`eval/src/gates/corpusGolden.ts:833` `conceptCoverageGate`; `ontology/README.md` rule 4).
- **Gates** (`eval/src/gauntlet.ts`, `eval/src/gates/*`; described in `docs/implementation-plan.md` §4, lines 181-284): G1 provenance (every source id needs a manifest with checksum and licence), G1b reachability, G2 determinism, G3 golden (ordering **and** reason family), G4 collision (`eval/src/gates/collision.ts:52`; thresholds `maxSharedPhraseRatio 0.34`, `maxSharedTokenRatio 0.6`, `minLexiconEntries 2` in `eval/budgets.json`), G5 distinctiveness (`gates/layerB.ts:43`), G6 signal budgets (`gates/budgetsProperty.ts:370`, mirror must equal engine constants), G7 correlation (declared lineage shares a budget), G8 noise probes (`gates/probes.ts:479`; top-10 churn ≤ 0.4, weak-reason share increase ≤ 0.15), G9 saturation, G10 size (176 MiB total; per-table budgets), G11 latency (p95 150 ms), G12 battery/rank quality (thresholds still `null`).
- **Admission Report verdicts** (`eval/src/report.ts:26`, :55-63): `REJECT` > `NO_MEASURABLE_EFFECT` > `ADMIT_WITH_WARNINGS` > `ADMIT`. `NO MEASURABLE EFFECT` "means don't merge" (`CLAUDE.md`; report.ts:12, :85).
- **Hijack checks today**: every one-token collapse must be acknowledged in `ontology/lexicon-inventory.yaml` or G4 fails (`eval/src/gates/collision.ts:167`, :213; `eval/src/gates/lexiconInventory.ts:65`); `mustNotRank` (33 fixtures) and `mustNotLead` (18 fixtures); G8 probes. The plan adds principle 9 `[P lines 92-103]`: a new trigger of three tokens or fewer ships only with a mechanically generated probe list (every battery query and OpenBible topic containing its stems, cross probes, ten WEB fragments), a list under 20 items is a hold, and the row ships only with zero unlisted first-result changes.
- **Gate discipline**: a gate that cannot run reports `not-applicable` with a reason, never `pass`; thresholds are reviewed data in `eval/budgets.json`, `null` until a real baseline exists (`CLAUDE.md`).

### 5.2 Covenants that constrain any design (`CLAUDE.md`)

1. **No AI at runtime**; AI may help build datasets offline but nothing AI-generated reaches the artifact without the gauntlet and a human merge. (Precedent: an AI-authored names dataset, TIPNR, was excluded outright — `docs/ATTRIBUTIONS.md:205`, ruling J56.)
2. **Determinism**: `(engineVersion, corpusFingerprint, layerFingerprint, query)` → identical ordering everywhere; any ordering change bumps `ENGINE_VERSION` in the same commit.
3. **Engine does no I/O**; `ContentQueryPort` is the only seam.
4. **One tokenizer**, shared by pipeline and runtime, no per-caller option.
5. **Explanations are contract**: right rank with the wrong reason is a G3 failure.
6. **No theology scores**: the engine reports that a named source names a passage for a concept; it never adjudicates.

Plus platform facts that bound designs: Cloudflare D1 allows 100 bound parameters per statement and the free tier 50 queries per invocation `[A B1-B2]`; `matchConcepts` already reads the whole lexicon table per query with no ORDER BY, which is the cause of the `themes()` non-determinism on 80 of 1,160 queries `[A A1]`.

---

## 6. The two uploaded files (content treated as data)

Copies analysed in `/home/user/dr/scratch/`; scripts `file1.py`, `file2.py`, `file2b.py`, `file2c.py` (Python run with `-I`).

### 6.1 File 1 — `concordance-1-torrey-ocr.md` (515,263 bytes, 3,492 lines, ~100,300 words)

- **What it is**: an OCR of the abridged Torrey topical textbook, running ACCESS TO GOD → ZEAL, opening with the printed space-saving note about single-verse references. Outline points with abbreviated references ("Ps. 65: 4."). No title page, author, publisher or date survives in the text (zero hits for Torrey, Miller, Topical, Copyright, Preface).
- **Match to the repo's dataset**: **287 of the repo's 311 Miller/Torrey headings occur in the file's text** (93 as clean heading lines); the 24 not found are mostly long headings broken by OCR. Printed page numbers run to about 243. This is consistent with the 313-topic Miller reissue that `docs/research/2026-08-06-torrey-miller-topical-concordance.md` §1 already verified as a verbatim subset of Torrey.
- **Quality**: 451 heading-marked lines, of which 255 are three-letter running heads or page numbers. About **13,100 references parse cleanly** against 21,002 validated references in the repo's dataset, so roughly 4 in 10 references are OCR-damaged (e.g. "Eph. Rie te eplt. 32°12."), and two-column text is interleaved or duplicated in places.
- **Bottom line**: it contains no association data the repo does not already hold in clean, validated form (`torrey-miller-topics.json`). Its value is confirmation of which edition the user owns; it should not be parsed as a source.

### 6.2 File 2 — `concordance-2-kjv-words-and-names-source-unknown.md` (620,819 bytes, 17,590 lines, ~115,900 words)

- **Structure**: a single A–Z alphabet mixing two entry kinds, preceded by two book-abbreviation tables (modern short forms: `1Kgs`, `1Thes`, `Phlm`, `Ps,Pss`). Printed page numbers run to about 346.
  1. **Keyword-in-context entries.** Headword in capitals with inflection suffixes in brackets (`ABIDE [ING, TH]`, `ENEMY [IES]`), then lines of `Book ch:v` + a KJV excerpt in which the headword is abbreviated to its initial (`a`, `a'd`, `e'th`; phrase headwords as `s-a-w`). Excerpts carry **editorial bracketed clarifiers** naming the referent (`[God's]`, `[Jesus']`, `[Paul]`) — about 2,530 of them.
  2. **People and place entries.** `NAME (one-line description). key references.` Some add `Altname: ref` tags for alternate spellings, numbered senses for several bearers of one name, and `X. See Y.` stubs.
- **Counts** (regex-based; OCR noise makes them approximate):
  - Context lines: about **7,500** reference-plus-excerpt lines (7,243 distinct) over **4,776 distinct verses**. Lines formatted as list items starting with a reference number 5,092, which is probably the basis of the "~4,960" estimate; the remainder are run-on lines inside paragraphs. Top books: Psalms 1,012, Matthew 604, Luke 477, John 383.
  - Headwords: roughly **820 distinct** (about 115 multi-word phrases such as KINGDOM OF GOD, DAY OF THE LORD, LOVE ONE ANOTHER, SIGNS AND WONDERS, BEAR FALSE WITNESS); about 9 context lines per headword. So this is a *select* concordance (the WEB text alone has 12,299 distinct words `[A]`).
  - People/place entries: about **646 single-bearer described entries + 51 numbered multi-bearer entries ≈ 700**, plus **152 "See" stubs** pointing at 123 distinct main entries. Rough split by description keywords: about 234 places, 412 people/other. Description length median 12 words.
  - **Alternate spellings**: 119 of 646 described entries (18%) carry at least one inline `Altname: ref` tag (162 tags in all), and 123 main entries are the target of a See stub. The two sets overlap heavily, so about **120–150 entries (roughly 20%) have at least one alternate spelling or name** (Abram/Abraham, Silvanus/Silas, Zorobabel/Zerubbabel, Sion/Zion).
  - **Key passages**: 631 of 646 described entries (98%) list at least one reference; median 3 references per entry, maximum 48.
- **Clues to the source book**: none internal — no title line, preface, publisher, ISBN or year anywhere in the text (searched for Concordance, Copyright, King James, KJV, Preface, Introduction, publisher names, four-digit years: zero hits; the 451 "©" characters are OCR renderings of the bullet that separates books within an entry). Indirect evidence points to a **modern compact KJV concordance**, not a nineteenth-century one: modern SBL-style abbreviations, present-day descriptive prose ("a water reservoir supplied through King Hezekiah's underground tunnel"), bracketed referent glosses, and names merged into the word list. Publisher and date remain **unknown**; the style makes a still-in-copyright work likely, so the descriptions and the editorial selection should be treated as **unlicensed until the book is identified**. The KJV excerpts and the bare facts (which name is an alternate spelling of which; which chapter a person appears in) are not themselves protectable in the same way, but that is a rights question for the user, not something this analysis settles.
- **Relevance to the engine**: the repo has no entity layer. Of 638 distinct described names in the file, only 32 appear inside any lexicon phrase and 6 are a whole lexicon phrase (probe.mjs), which fits the measured "16 of 44 names lead with their principal passage" `[P Q19]`. The file's shape (name → one-line identifier → principal references → alternate spellings → other bearers) is almost exactly the row shape the plan specifies for `ontology/aliases/entities.yaml` (`principal`, `firstMention`, `others`; `[P 1332-1340]`), and the plan currently names Nave's proper-name entries as the candidate source with gaps (one Lazarus, no ZECHARIAH or JUDAS heading). The keyword-in-context half adds nothing the engine's exact FTS index does not already have for WEB, except as a hand-selected list of ~820 "words people look up" and ~115 stock KJV phrases.

---

## 7. Head-room summary (facts a report can build on)

1. The engine has exactly one high-authority route from a theme to a passage it does not share words with: lexicon phrase → concept → anchor. It is 0.47 MiB of a 168 MiB artifact and produces essentially every A-grade result `[O]`.
2. That route is narrow at the entrance (1,654 trigger phrases, unordered token-set containment, no frames, no derivational folding, 295 one-token triggers of which 68 are accidental) and shallow at the exit (median 6 anchors per concept; 11.5% of verses).
3. Agreement between sources is supported by the schema and runtime but unused: 0 multi-source anchors, although 83% of editorial anchors touch a verse Torrey also cites, and Torrey's 21,002 refs (43% of verses) sit in the repo outside the pipeline. There is no stored grade for "how well this verse fits this theme" other than one editorial weight, and no role field.
4. Weak evidence exists in bulk but is quiet by construction: Layer B (876,763 rows, corroboration count stored) contributes at most 8 points and typically about 2; cross-references (341,095 rows) at most 6 and only from anchors; all weak evidence together at most 30. There is no popularity prior of any kind.
5. Measured demand-side gap: 13% curated topical reach, 25% paraphrase reach, 58.3% first-result quality on unseen ordinary searches, 8 of 28 named passages, 16 of 44 names, 174 of 1,000 OpenBible topics firing a pack. About nine in ten missed topics already have a suitable pack; the miss is recognition.
6. The binding constraint on widening recognition is precision: every measured attempt to add short triggers moved unrelated first results. Any new association mechanism has to arrive with its own hijack probe list and must-not fixtures, stay deterministic, name its source on the chip, and earn a non-`NO MEASURABLE EFFECT` verdict.
7. Old topical concordances are confirmed as offline candidate sources, not runtime tiers: Torrey headings match 15 and Nave's 113 of the top 1,000 modern topics, but offline they hold a wanted passage for 146–215 of 625 misses.
