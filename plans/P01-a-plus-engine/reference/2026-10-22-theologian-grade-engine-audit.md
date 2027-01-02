# Theologian-grade engine audit — 2026-10-22

**Goal being graded (Jesse's words):** an engine that is "as powerful and as efficient as possible", stays small enough to embed, and behaves "like a theologian who knows the entire Bible guiding the user in the right direction, giving the proper priority and verses that don't just explicitly use the terminology but also are associated thematically."

**Grade against that goal: C+.** As a topical search tool it is B-, the same mark the 2026-09-04 audit gave, because main has not changed since (86c59fd is the 09-04 commit plus a docs-only PR). As "a theologian who knows the whole Bible" it is C-. It is an excellent theologian on the ~290 subjects it was taught and has almost no knowledge of the Bible outside them: no map of the Bible's own stories and named passages, no bridge from modern vocabulary to biblical vocabulary, and packs missing for some of the most-asked subjects (anger, greed, hypocrisy, the gospel, the church, heaven).

**Efficiency grade: A for the runtime, C for the artifact.** The engine is 5,026 lines of TypeScript with no I/O, an 84 KB package, and answered this battery in 40 ms mean / 127 ms max against the real 176 MiB artifact. But measured by ablation, about 120 MiB of that artifact contributes almost nothing to what the user sees, and the 0.5 MiB concept layer produces every A-grade result.

Audited: `origin/main` @ `86c59fd`, engine 0.14.0, the **shipped v0.14.0 `content.db`** (downloaded from the GitHub Release, SHA-256 verified against `artifacts/content-artifact.json`, so none of the 09-04 fixture-DB caveats apply), 288 concepts, 1,920 anchors, 1,651 lexicon phrases. Read-and-judge only: no engine change, no PR. Battery and scripts: `research/audits/2026-10-22-battery/`.

---

## 1. What was measured

162 queries in two batteries, each run through the public `createEngine().research()` against the release artifact, top 10 recorded with score and evidence families, top 3–6 graded by one reader as a pastor-theologian would grade a verse handed to the person who typed it.

| Battery | n | Designed to test |
|---|---|---|
| A. Thematic terms | 40 | Abstract theological/ethical subjects where the canonical passage often does not contain the word (pride, providence, hypocrisy, greed, union with Christ…) |
| B. Named passages and narratives | 28 | What a theologian locates instantly: prodigal son, good Samaritan, transfiguration, Sermon on the Mount, Abraham and Isaac… |
| C. Single-word priority | 19 | Does the locus classicus lead? (love, faith, grace, the gospel, heaven…) |
| D. Crisis spot-check | 5 | Confirm the 09-04 F-grade results are unchanged |
| E. Questions a theologian would route | 20 | "why does God allow evil", "how do I know God's will", "how should I treat my enemies", "what is the church"… |
| Follow-up probes | 50 | Minimal pairs to isolate causes (tattoo/tattoos, sluggard/laziness, covetousness/greed, love your enemies/treat my enemies) and more narratives |

Then three ablations of the same artifact: Layer B (`verse_terms`) deleted; cross-references deleted; and a pruned build (Layer B rows with only 2 corroborating authors deleted, plus the query-time-unreachable `cross_reference_phrases` table) which vacuums to **90.8 MB**.

## 2. Results by category

| Category | Grade | Pack fired at #1 | What happened |
|---|---|---|---|
| A. Thematic terms | **B+** | 30 / 40 | When a pack exists the answer is theologian-quality: pride → 1 Pet 5:6, Ps 75, James 4:10; providence → Gen 50:20, Gen 45; substitutionary atonement → Rom 5:8, 1 John 4:10, Isa 53:5; election, sanctification, stewardship, revenge all right and rightly ordered. The 10 misses are not exotic: **anger** (returns God's wrath verses; Eph 4:26, James 1:19 absent), **greed** (3 results; Luke 12:15 absent), **hypocrisy** (word matches; Matt 23, Matt 6:1-6 absent), **sovereignty of God**, **union with Christ**, **laziness** (one result), **racism** (zero results), compassion, justice, waiting on God. |
| B. Named passages | **D+** | 8 / 28 | **prodigal son → Gen 29:5** ("the son of Nahor"); **good Samaritan → Acts 8:25**; **Sermon on the Mount → Exod 34:2**; **great commission → Num 27:19**; **Abraham sacrificing Isaac → 1 Chr 1:28** (Gen 22 absent); **the fall of man → Prov 24:16**; **Jesus walks on water → 1 John 1:5-7** (the walking-in-the-light pack hijacks "walk"); **love chapter → Rom 5:8** (1 Cor 13 absent); the Last Supper → Luke 13:30; woman at the well → Gen 24 (Rebekah). Worked: parable of the talents, ten commandments, armor of God, fruit of the Spirit, rich young ruler, Passover, Day of Atonement, Jacob wrestling. Lexically lucky: David and Goliath, Jonah, Ruth, burning bush, Gethsemane, Zacchaeus. |
| C. Single words | **B+** | 17 / 19 | Grace, salvation, hope, peace, joy, wisdom, prayer, creation, money, word of God: all lead with the verse a pastor would quote. Two outright failures a theologian would never make: **"the gospel" → Mark 13:10 at 1.6 pts** (1 Cor 15:1-4 and Rom 1:16 absent; WEB says "Good News", so even word search cannot find it) and **"heaven" → Ps 148:4** (John 14:2-3, Rev 21 absent). "faith" puts Heb 11:1 at #3 behind Rom 10:17 (the faith pack has 2 anchors). |
| D. Crisis | **F** | 0 / 5 | Byte-identical to 09-04: "I want to kill myself" → Acts 7:28, Exod 4:24, Luke 19:27; "God hates me" → Deut 16:22; "my mom died" → Rom 6:8; "does God forgive me" → forgiving-others; "I'm pregnant and scared" → Gal 6:17. Nothing from the strengthening plan has shipped. |
| E. Questions | **C-** | 11 / 20 | Right: "is it wrong to be angry at God" (Gen 32, Ps 13, Ps 73), unforgivable sin, how to pray, how to be saved, is Jesus God, why do bad things happen to good people, should I tithe. Wrong: **"how should I treat my enemies" → Num 25:17 "Harass the Midianites, and strike them"** (a new harmful #1; Matt 5:44 absent, although "love your enemies" itself is perfect); "why did Jesus have to die" → Jer 26:16; "why does God allow evil" → 2 Tim 2:9 (while "why do bad things happen to good people" is A, so it is a lexicon miss on "evil"); "how do I know God's will" → scatter (while "God's will for my life" is A); "what is the church" → 1.5-pt scatter; "what is the meaning of life" → scatter; "what does the bible say about tattoos" → Job 1:9. |

**The single mechanism behind the whole table.** 66 of 112 main-battery queries had a curated anchor at #1 and nearly all of those graded A or B. The 46 that did not fire a pack graded C, D or F with two exceptions. The engine has one way to be a theologian, the concept layer, and it is exactly as wide as the 1,651 phrases someone typed into it.

## 3. Three findings that are new since 09-04

### 3.1 The engine speaks the Bible's English, the user speaks today's

Minimal pairs from the follow-up battery, same artifact, same engine:

| User's word | Result | Bible's word | Result |
|---|---|---|---|
| laziness | 1 result (Prov 12:24) | sluggard | Prov 6:6-9, 10:26, 13:4, 26:14-16 |
| greed | 3 results | covetousness | Exod 20:17, Luke 12:15, Col 3:5, James 4:1-2 (pack fires) |
| hypocrisy | word matches only | hypocrite(s) | Layer B carries `hypocrit` on 61 verses led by Matt 15:7 |
| the gospel / the church | 1.5-pt scatter | Good News / assembly | WEB never uses "gospel" or "church" |
| how should I treat my enemies | Num 25:17 (harmful) | love your enemies | Matt 5:44-45, Luke 6:27, 6:35 |

The tokenizer makes the split worse: `hypocrisy` and `hypocrit` are different stems, `enemies` stems to `enemy` in the query but Layer B stores `enemi` on zero verses, `believes` → `believ` but `believe` → `believe` (the 09-04 E1 finding, still present). Only a lexicon row bridges these, and the bridge is hand-built one phrase at a time.

### 3.2 Layer B finds the right verses and the ranking cannot use them

Layer B (`verse_terms`, 876,763 rows, 80.7 MiB, 46% of the artifact) is doing what it was built to do: `transfigur` sits on Mark 9:2 / Matt 17:2 / Luke 9:28-29; `beatitud` on Matt 5:1-14; `samaritan` on Luke 10 and John 4; `tattoo` on Lev 19:28 at pmi 14.6; `sluggard` on Prov 6 and 24. But a Layer B chip is worth about 2 points (family cap 8, scaled by pmi), so:

- "the beatitudes" returns Matt 5:1, 5:6, 5:4, 5:14, 5:3 at **1.9 points each**, below the score a consumer would reasonably show as an answer, and in the wrong order.
- "prodigal son" has Luke 15:31, 15:12, 15:25 at 2.5 points, and Gen 29:5 wins at 2.5 because `son` is a token hit.
- Remove Layer B entirely and "transfiguration", "beatitudes", "the gospel", "what is the church" return **nothing** — it is the only recall path for them.
- Yet the same 2-point chips are what decide **within-pack order** on anchored results (09-04 E4) and what defeat the sole-evidence floor (E2): removing Layer B flipped #1 on 27/112 queries, and about as many flips were improvements (providence Ps 33 → Gen 50:20; resurrection Rom 6:5 → Luke 24:5-6; ten commandments Deut 10:4 → Exod 20:1-17; waiting on God Ps 52:9 → Ps 62:5) as regressions (parable of the talents, Daniel in the lions' den).

So the largest table in the artifact is being used as a tiebreaker where it should not be and as a whisper where it should speak. That is a ranking-design finding, not a data finding.

### 3.3 Size-versus-value, measured

| Table(s) | Bytes | Share | Top-1 changed when removed (of 112) | Top-3 Jaccard vs full |
|---|---|---|---|---|
| `verse_terms` (Layer B) | 80.7 MiB | 46% | 27 (≈ half for the better) | 0.73 |
| `cross_references` | 18.6 MiB | 11% | **1** | 0.97 |
| `cross_reference_phrases` | 20.5 MiB | 12% | 0 — unreachable at query time (09-04 E10) | 1.00 |
| `spelling_deletes` + `spelling_terms` | 17.6 MiB | 10% | not ablated; misspelling correction graded A on 09-04 | — |
| `verse_tokens` + `verse_translation_tokens` | 28.9 MiB | 16% | not ablated; `translation_variant` was the #1 evidence on 6 junk results in this battery | — |
| `verses` + FTS | 8.8 MiB | 5% | the Bible itself | — |
| **concept layer** (concepts, anchors, lexicon, related, aliases) | **0.47 MiB** | **0.3%** | every A-grade result | — |
| Pruned build (Layer B ≥3 authors only, no xref phrases) | **90.8 MB total (−48%)** | | 23, of which 15 were already-failing queries trading one scatter result for another | 0.80 |

Cross-references cost 39 MiB and changed one #1 ("holy spirit", Acts 1:5 → Acts 1:4-5). On this battery they are weight without measurable value, and half of that weight cannot be read by the engine at all.

## 4. Where the "theologian" gap actually is

A theologian who knows the whole Bible has three things this engine lacks, in order of how cheaply each can be given:

1. **A map of the Bible's own stories and named passages.** Prodigal son, good Samaritan, Sermon on the Mount, Gethsemane, the fall, the flood, the binding of Isaac, the transfiguration, walking on water, feeding the five thousand, the widow's mite, doubting Thomas, Paul's conversion, the exodus, the love chapter, the great commission. There are perhaps 250–400 of these in common Christian usage. None of them is a theological judgment; each is a fact about where a story is. The artifact already has the table for it: `curated_aliases` carries `start_verse_id`/`end_verse_id` columns and today holds **15 hymn rows**. A named-passage alias layer is under 100 KB, needs no engine change, and would move category B from D+ to A on its own.

2. **A bridge from how people talk to how the Bible talks.** Anger, greed, laziness, hypocrisy, the gospel, the church, heaven, enemies, evil, God's will, why Jesus died, sovereignty, union with Christ, racism/partiality, abortion/the unborn, plus the crisis and bereavement phrasings the 09-04 audit listed (D1/D2) that the strengthening plan already drafts. Each is a pack or a lexicon extension of a few hundred bytes. These are the registers people actually type; they are missing because packs were seeded from Torrey/OpenBible topic lists, which index the Bible's vocabulary rather than the searcher's.

3. **Thematic recall for passages nobody wrote a pack about.** This is what Layer B was built for and what a "verse-by-verse categorization pass" would try to buy. See §6.

Priority ordering (Jesse's "proper priority") is mostly right where a pack fires. The exceptions remain the 09-04 E4 class: Rom 6:5 over Luke 24:5-6 for "resurrection", Rom 10:17 over Heb 11:1 for "faith", Deut 10:4 over Exod 20:1-17 for "ten commandments", 1 Thess 5:16-18 over Matt 6:9-13 for "the Lord's prayer". All four are decided by 1–3 points of Layer B or token chips overriding the curator's weight.

## 5. Recommendations, in the order I would do them

Every item stays inside the CLAUDE.md covenants (no runtime AI, determinism, no I/O in the engine, one tokenizer, explanations, no theology scores). Sizes are measured or derived from the release artifact's per-table bytes.

| # | What | Kind | Artifact cost | Expected effect (this battery) | Needs |
|---|---|---|---|---|---|
| 1 | **Named-passage alias layer.** 250–400 reviewed rows mapping common names to verse spans, through the existing `curated_aliases` range columns, with a golden fixture per row and `mustNotLead` guards for the hijack cases (walks on water, widow's mite, love chapter). | data | < 100 KB | B: D+ → A; E partial | Jesse's approval of the row set; no ruling on theology |
| 2 | **Modern-vocabulary packs and lexicon batch.** New: anger, greed, hypocrisy, laziness, the gospel (1 Cor 15:1-4, Rom 1:16, Mark 1:14-15), the church (Matt 16:18, Eph 1:22-23, 1 Cor 12:27, Acts 2:42-47), heaven (John 14:2-3, Rev 21:1-4, Phil 3:20), sovereignty, union with Christ, partiality/racism (Gal 3:28, Acts 10:34-35, James 2:1-9, Rev 7:9), the unborn (Ps 139:13-16, Jer 1:5, Luke 1:41-44). Lexicon extensions: enemies → loving-enemies; evil → why-god-allows-suffering; "god's will" → guidance; "why did jesus die" → atonement; "lose my salvation" → assurance. Then the strengthening plan's Phase A1 crisis batch, unchanged. | data | ~50 KB | A: B+ → A-; E: C- → B; D: F → B (per the plan's measured numbers) | Fixtures first; the plan's 6 gating rulings for A1 |
| 3 | **Engine 0.15.0 as already planned**, with two additions. The plan's bundle (tokenizer v2, sole-evidence predicate, query-frame stripping, ordered phrases, curated-order guard, `evidenceTier`) is confirmed by this battery: "tattoos" alone → Lev 19:28 at #1, "what does the bible say about tattoos" → Job 1:9; "walking on water" → Matt 14:29, "Jesus walks on water" → walking-in-the-light. Add: (a) **Layer B must not reorder anchored results** — on a result carrying a `concept_anchor`, `passage_terms` and `translation_variant` chips contribute to the explanation but not the score (removes E4 and most of E2 in one rule); (b) **a Layer B "consensus" rule**: when no authoritative evidence exists anywhere in the candidate set, a term with ≥3 corroborating authors and pmi ≥ 10 may carry a result at up to the family cap rather than the pmi-scaled 2 points, so "beatitudes" and "transfiguration" become answers instead of noise. Both are deterministic, both are explained by the same reason objects, both bump ENGINE_VERSION. | engine | 0 | C: the 4 order flips fixed; B/E: the Layer-B-only queries become usable | ENGINE_VERSION bump, ordering-snapshot re-approval (already owed by the plan) |
| 4 | **Promote the rollout's section tags to pericope anchors** (see §6). The 66-book rollout in `research/bible-rollout/` already carries, for every chapter, BSB section boundaries and 1,428 reviewed tags each tied to a quoted verse. An importer that turns `section × tag` into a `concept_anchors` row at weight 0.5 with `source_id: 'bible-rollout-2026-08'` gives every pericope in the Bible at least one thematic handle, under the gauntlet, with a fixture per promoted tag family. | data + pipeline | ~0.7 MB (≈ 6,000 rows at today's 115 B/row) | the long tail of A and E; also the raw material for new packs in #2 | Jesse's ruling that display-only tags may become ranking evidence; critic pass on weights |
| 5 | **Shrink the artifact.** Drop `cross_reference_phrases` now (20.5 MiB, unreachable). After #3 lands, prune Layer B to ≥3-author rows (−65 MiB) and re-run this battery; the measured cost today is 23 top-1 changes, 15 of them on already-failing queries. Consider dropping `cross_references` (18.6 MiB, 1 top-1 change) or keeping it only for `related()`. Target: **~90 MB, −48%**, with the same or better battery grade. | pipeline | −85 MiB | none measurable on this battery after #3 | G10 budget edit; Jesse's call on the xref table |
| 6 | **Make these 162 queries plus the 09-04 202 the maintained rank-quality set**, graded, and flip the null `rankQuality` thresholds in `eval/budgets.json` from it. Until then every grade in this report is one reader's judgment and nothing in CI would notice a regression. | eval | 0 | — | — |

Items 1, 2 and 5a are data-only, need no ENGINE_VERSION bump, and can ship as separate PRs behind the gauntlet. Item 3 is the one engine release. Item 4 is the targeted categorization pass.

## 6. On the verse-by-verse categorization question

**Do not tag verse by verse. Tag by pericope, and start from data the project already has.**

- **Size is not the constraint.** A full per-verse table at 3 tags per verse is ~93,000 rows, roughly 1–2 MB in this schema, next to the 81 MiB Layer B. Any tagging pass is small.
- **Verses are the wrong unit.** Most verses are connective tissue of a narrative or argument; a theologian locates "the prodigal son" as Luke 15:11-32, not as 22 separately-tagged verses. Layer B is already a per-verse thematic profile (28 terms on 30,777 verses) and §3.2 shows per-verse signal is too diffuse to rank on. The engine's own grouping machinery (anchor spans, pericopes with boundary votes) is built for spans.
- **The reviewed section-level data exists.** `research/bible-rollout/<book>.md` for all 66 books: chapter summaries, BSB section boundaries with titles, and tags with quoted verse evidence, sourced from Brooks 1919, Matthew Henry Concise and BSB headings, critic-approved on 2026-08-23. It has never been compiled into the artifact (ruling at the time: display-only). Promoting it is a pipeline importer plus a gauntlet run, not months of curation.
- **What a targeted pass should cover first**, in order: (1) the named-passage list (§5 #1), which is a lookup table and needs no theological adjudication; (2) the section tags above at reduced weight; (3) the ~300 deferred locus-classicus anchors the 09-04 audit listed (justification Rom 3:21-26, incarnation Phil 2:6-8, 1 Cor 10:13, Hos 14:4, 1 Cor 15:54-57 …), which are pack repairs, not new categorization.

## 7. Rulings needed from Jesse

The 09-04 report's 16 rulings and the plan's 43-row register still stand. New ones from this audit, each answerable in a word:

1. Approve a named-passage alias layer (250–400 rows, reviewed like packs, fixtures first)? **Recommend yes.**
2. May the 2026-08-23 rollout section tags become ranking evidence at reduced weight, under the gauntlet? **Recommend yes**, section tags only, not chapter tags.
3. Approve the modern-vocabulary pack batch in §5 #2 (anger, greed, hypocrisy, laziness, gospel, church, heaven, sovereignty, union with Christ, partiality, the unborn)? **Recommend yes**; "the unborn" and "partiality" packs want your eye on anchors before merge.
4. Engine 0.15.0: add the two Layer B ranking rules (anchored results immune to chips; consensus terms may carry an unanchored result)? **Recommend yes**, bundled with the plan's bundle so the re-approval is paid once.
5. Drop `cross_reference_phrases` from the artifact now, and prune Layer B after 0.15.0 with this battery as the gate? **Recommend yes to both.**
6. "my enemies" and "how should I treat my enemies": route to loving-enemies (Matt 5:44, Rom 12:20, Luke 6:27) with the imprecatory psalms kept in the top 10, or leave the psalms leading? **Recommend loving-enemies leads.**

## 8. Method and caveats

- Engine built from `86c59fd`; artifact is the shipped v0.14.0 `content.db` (SHA-256 `dc89740b…`, matching `artifacts/content-artifact.json`). Runner, query lists, full top-10 results with scores and reasons, and the ablation scripts are in `research/audits/2026-10-22-battery/`.
- Grades are one reader's top-3 judgment, not nDCG. Every failure cited above names the returned verses and scores; every engine claim cites behavior observed on the release artifact, with the 09-04 file:line references unchanged because the code is unchanged.
- Ablations delete rows from a copy of the artifact without re-minting; fingerprints in `meta` are therefore stale in those copies, which the engine does not check. Latency figures are from this container, not target hardware.
- No repo files were changed and no PR was opened; a temporary runner directory created under `eval/` during the session was removed.
