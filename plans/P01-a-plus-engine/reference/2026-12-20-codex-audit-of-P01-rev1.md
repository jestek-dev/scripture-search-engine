# P01 audit · Scripture search

**Verdict — No. Keep PLAN UNVERIFIED.** The proposal would improve the engine substantially. I would withhold a user-facing Release A, require a change to what counts as a reviewed answer in B, and cut the automatic negative quotation answer in C. The most important reason is pastoral. A Scripture reference can be genuine, its attribution accurate and its subject relevant, yet the passage can be exactly the wrong thing to say to the person who typed the question.

| Engine if the described changes land | Never wrong Scripture as an answer | Excellent on common searches | Honest everywhere else | Overall and limiting factor |
|---|---|---|---|---|
| A · 0.14.1, schema 10 | F | C− | D | **D+**. Exact crisis keys can improve the lead. Known hostile rows and deferred cases can still ship. No care decision or resource card. Train 1 adds names and repairs specific harms without removing this ceiling. |
| B · 0.15.0, schema 11 | C | B− | B− | **C+**. Best gain per item. Matched care queries get a real policy. Mixed inputs can miss it, the review badge can overclaim, and free-text ranking still presents wrong topics. Later data trains may improve reach. |
| C · 0.16.0, schema 12, assuming successful trains | C | B+ | B | **B−**. Complete scoped WEB lookup and wider positive recognition would be valuable. The remaining safety gaps, overly broad source claims and permitted wrong quotation leads rule out A+. |

These are my prospective grades for usefulness, conditional on resolving build contradictions. They are neither measured future scores nor release clearance. **All three fail the safety veto as specified.** The direction makes promise 1 absolute for every release (Dec 19:18–30, 83–112). P:51–60 narrows part of it to a reviewed list and omits completeness from its restatement of promise 3. A list can disprove safety. Passing it cannot establish safety on an open vocabulary. The practical way to honor the promise is to restrict what the engine can offer as an answer and permit a genuinely empty answer.

**Scope and evidence key.** P means `plans/P01-a-plus-engine/PLAN.md` at `f630dd0093bf2dc19e8610f1006806d9ca84ebf0`. RESEARCH, CRITIC-LEDGER, REPORT and `evidence/` are its siblings. Dated references are in its `reference/` directory. Engine source paths below are relative to `engine/src/` unless otherwise marked. Q numbers are one-based lines in `evidence/queries-all.txt`. The evidence log follows the findings. **Ran** means the published v0.14.0 database and built engine or the specified read-only check. **Read** identifies code or plan text. **Assessment** describes the implications of building P. No hypothetical release was run.

## Findings by severity

### Blockers

#### B1 · Release A can pass with a known harmful response

**Ran · R1–R3.** I recorded the following before opening the audits. `Job` led with Colossians 3:23 on the work theme, ahead of Job 42:1. `prodigal son` led with Laban in Genesis 29:5. Two signals rewarded the same generic noun. `not by works` led with the work and diligence anchor Genesis 2:15. The contrast with the strong reference, short quotation and curated controls in R1 was striking. A top-three success can coexist with a seriously misleading answer on a first-result surface.

After that baseline I reproduced four cases in the Dec 8 review of Codex:90–93. Each returned 25 results.

| Case | First result today | Current sensitive matcher | Why the lead matters |
|---|---|---|---|
| Q1098 · first-person crisis | Acts 7:28 | Yes | A hostile question in a retold confrontation. The speech being narrated is no counsel to this reader. No source-qualified anchor among the first twelve. |
| Q1099 · despair about divine rejection | Deuteronomy 16:22 | No | A prohibition about a cult object can sound like confirmation of the person's premise. |
| Q1108 · treatment of enemies | Numbers 25:17–18 | No | A particular command about Midian can be mistaken for a general instruction. The Matthew 5 and Luke 6 teachings are accessible under a different wording. |
| Q1100 · first-person distress | Romans 6:8 | No | An isolated statement about dying with Christ loses the argument about new life. |

**Read and assessment.** P:685–724, 728–766, 791–821, 868–880 allows exact aliases, at most three protected leading places in some cases, a known hostile verse in places 4–12 by ruling, other unreviewed residue, removal of a failed variant from `additionalQueries`, and deferral of the sentence to schema 11. G13 checks only registered cases and their individual windows, with signed deferral (P:185–206). An abandoned variant may never reach Item 5's “every fixture” condition. A target pack is also left off that variant review list. A prior thematic review alone gives no evidence of suitability in this situation. An otherwise faithful lament that ends before the turn to hope is an important test case (P:785–788).

Maskil can serve A and Train 1 before the care card arrives (P:873, 2992–3029, 3057–3064, 3114–3126). Its twelve visible places extend well past the protected three. P:3126 also asks for care leads for the fixtures that A may defer. The existing contract already requires help above results, passage context and no healing guarantees (`docs/implementation-plan.md:380–404`). A release note cannot protect a reader. A smaller safe result set, even zero passages with a card, is preferable to filling twelve slots. Preserve every discovered failure as a permanent regression case, including any variant withheld from alias data.

#### B2 · The care decision has bypasses before ranking and after filtering

**Ran · R2.** With the current pipeline matcher, changing the last internal space of Q1098 to a hyphen preserved the alias key and Acts 7:28 lead but changed the sensitive flag from true to false. Across the list, replacing internal spaces by hyphens preserved the engine key for **26/26 multiword phrase entries** and detection fell from **26 to zero**. Appending a neutral word to Q1098 still produced Acts 7:28. Adding ` John 3:16` gave a sensitive `invalid-reference`. Putting the reference first gave discovery led by Mark 6:19, with no qualified anchor in the first twelve. A 40-token neutral prefix followed by Q1098 still flagged on the original input. These are current results, separate from the following predictions.

| Step | Read and assessment |
|---|---|
| Input, telemetry, cache | `pipeline/src/telemetry/categories.ts:41–70` strips two apostrophe forms, lowercases and folds whitespace. `tokenizer/index.ts:145–151,223–225` handles punctuation differently. P:955–975 retains internal punctuation in the phrase test. A left-boundary improvement does nothing to restore an internal hyphen. P:369–372,431–436 truncates before every step. A tail that changes intent or contains the only trigger can disappear. P:2799–2817 correctly forbids caching flagged calls but relies on the same incomplete detector. Scan the full accepted raw input before lossy transformations. When input exceeds the acceptance limit, reject privately and avoid ordinary fallback. |
| Reference dispatch | `createEngine.ts:762–807` and `reference/reference.ts:368–401` can short-circuit before discovery. P:1128 excludes even invalid references from care. P:2278–2298 preserves some of those kinds and adds mixed-input reference hints. A detected signal can receive no help card, or an unreviewed suggestion can be linked beside care. Only an unambiguous whole-input reference should open directly. Suppress every unrelated hint, suggested reference, correction, book and list in a care response. |
| Classification | P:970–973,1150–1159 distinguishes privacy from display. Keeping privacy broader is good. An excluded subspan or a phrase joined to other letters can still send a person through the ordinary answer path. P:1070–1077 requires new triggers for missed register cases. P:1191 also demands equality with today's matcher except later tokenizer changes. Compare old and new algorithms on an identical list, then separately require a monotone, reviewed change to the list. Freeze misses outside the register too. |
| Voice and resolution | Personal voice uses a union of matched concept lists in file order. Topic voice can retain a different pack's anchor after category review. P:1009–1028,1048–1063,1100–1120,1186–1194 records entry sets but enforces weaker category membership in places. A passage allowed for grief is not necessarily approved for child loss, abuse or a second simultaneous risk. Negative vetoes alone cannot supply that missing positive decision. Resolve to a jointly approved set for all applicable risks or to an explicit reviewed combination. Keep the card even if the intersection is empty. |
| Selection, grouping, output | P:1103–1123 caps, supplements, filters and moves barred leads without a total rule for all-barred, only-not-to-lead or post-filter-short cases. A “whole-query reference” in topic discovery is unreachable under the specified reference split. Filter every displayed member and span first, including after widening or collapse, then choose an eligible lead, deduplicate, cap and emit. Never widen a safe span by containment unless the entire larger span passed. A score ceiling creates ties and cannot force a consumer to respect order. |
| Other routes | P:1128–1130,1625–1628,1727,2295–2298,2428–2436 correctly removes mentions, entity, exact and quotation from detected care. A miss hands the query to ordinary word, spelling, concept, name, frame and quotation ranking. Restrict the free-text entry point end to end. A song, theme, concordance or related call cannot serve as a fallback. Ensure an old request, a timeout, an offline hit or navigation back cannot repopulate a cleared screen. |

Enforce the safety rule on the final response. A positive or uncertain care decision should give the app an explicit safe state before any answer. The reader sees only jointly allowed contextual passages, with every applicable resource and an exit. No recording before the decision. P:1187's reporting of held-out misses with an option to rule on them needs a release veto for material misses and wrong-voice harms.

#### B3 · The review badge can certify the wrong relationship

**Ran · R1, R4.** WEB has exactly one indexed verse containing `not by works`, Titus 3:5. It came fifth. Genesis 2:15 won with 19.8 points and only the Torrey work-and-diligence reason. A good text about work acquired authority over a query negating the role of works. This is the problem a bare source whitelist cannot solve. A literal hit is valuable evidence for locating words. It also needs context before use as an answer.

A second, independent defect is reproducible with untouched data. `a mighty fortress` resolves to `refuge-in-trouble`. With the supported result limit raised to 100, Proverbs 18:10 at 35, Psalm 18:30 at 80 and Psalm 62:8 at 81 had a `concept_anchor` reason attributed to `hymn-aliases`. **Only OpenBible names those verses for that concept.** Proverbs 18:10 has weight 0.02. At the default limit I saw no such example for the 15 existing keys. The badge test produces false positives. I saw no first-place hymn error in this experiment.

**Read and assessment.** `corpus/repository.ts:727–745` expands every source. `intents/concept.ts:98–131,243–254` preserves joined anchor sources during deduplication but builds the alias reason using the alias source alone. `createEngine.ts:548–575,597–648,1094–1145` merges by target, then by display label, retaining the best member's ID for a span. P:914–922,1235–1244,1640–1649 trusts any reviewed source. A reviewer approved a hymn → theme link. The engine cannot infer approval of the subsequent theme → verse link. Nor does one member's evidence approve a grouped range. This matters wherever the predicate is reused, including topic care, measurement and offline export. A second care allow-list mitigates some cases but cannot repair the meaning of `reviewed`.

P:1269–1278 also allows the **union** of matched phrases to imply full coverage. P:1453–1463 leaves many ordinary token triggers in place. P:1616–1635 guards aliases but does not universally guard concept or correction evidence against negation, multiple intents, a wrong sense or a wrong speaker. P:1629 even includes negators, determiners and abstention patterns among frame kinds after instructing the engine to strip every matching frame. Classify those as guards before any removal. P:1720's alias-specific negative tests alone cannot show that other paths abstain.

P:1296–1319 deliberately allows `lead-not-reviewed`, departing from Dec 19:89. I agree with the objection to a global reviewed-first sort. It could promote the wrong reviewed pack. Make the contract expose a nullable answer with **one validated chain of evidence for this intent and complete displayed range**. Put textual matches and weaker associations in distinct sections. Keep source, locator, trigger, sense, passage, member coverage and review scope as structured data through ranking and grouping. A translated explanation, a joined source string, an aggregate score or the presence of a chip must never confer eligibility.

#### B4 · Cut automatic “not found” in discovery and remove approximate quotations from automatic first place

**Read.** REPORT:81–85 option 3 is the right decision. CRITIC-LEDGER:447–453,576–637 and P:2399–2418 document why the item and last sweep remain unsigned. I credit the latest edits. P:2495–2534 separates saying questions, bare location wording, topics and version tags from the three remaining locating frames. P:2428–2436 suppresses quotation outcomes on care. P:2437–2466 now asks for a whole phrase in one row before granting verbatim status. Repeating the earlier version-tag example as a current failure would be unfair.

**Ran · R5.** Two distinct problems remain.

* `what verse says we should forgive people repeatedly` has zero matching WEB four-word windows. Matthew 18:21–22 still leads. This is a natural request to identify a teaching. Its answer exists without those words.
* Take the first 18 words of WEB John 3:16 through “him”, normalized to words. The phrase occurs once. All 15 windows match WEB. The bare query carries exact-phrase evidence. Prepending `what verse says ` gives zero whole-query FTS matches and zero result rows with that family, even though John 3:16 still leads. `createEngine.ts:237–290` tries the typed query, then a longest-fragment search, which `corpus/repository.ts:578–614` skips above 14 words. I also appended `approximately` to the unwrapped excerpt. John 3:16 still led with zero exact-phrase rows. This isolates the fragment gap even when a wrapper is removed.

**Assessment.** Dec 8 rev12:1105–1117 requires at least four remaining words and no matching four-word window in any indexed edition. P:2461–2465 excludes WEB from the new window statement and treats the existing path as sufficient. It supplies no equivalent exhaustive WEB proof. A stripped-core requery would help the second test but still would not prove the window condition. A 40-word prefix, skipped long tokens, unindexed verse boundaries, unmapped or omitted loci, alternate numbering and unavailable editions each need a distinct completeness decision. The two probes establish an intent problem and a WEB evidence gap. I did **not** observe a four-edition negative on an unbuilt engine. P:2526–2531,2631 allows a rate of negatives on real paraphrases to be reported and accepted. The rate is evidence against making an absence claim in discovery.

Positive recognition has its own safety problem. The inherited dominant rule allows eight words at 60% coverage (rev12:1049–1069). P:2467–2468 gives that class precedence over score, including an otherwise correct answer. P:2620–2623 permits some wrong dominant leads and requires only that wrong modern leads lack the strongest badges. The topical test even excludes real four-word overlaps (P:2576–2580), precisely the hard cases. A subsequent qualifier can reverse an assertion. The shortened wording in P:2477–2479 omits the governing subject of 1 Timothy 6:10. A contiguous substring can be an accurate transcription and a serious distortion at the same time. Keep the corrective label and show the full context, without certifying the shortened proposition. Test bare and wrapped sayings, objections, quotations by adversaries, parallel accounts, broken continuations, cross-verse spans and qualifiers both before and beyond caps.

**Decision.** Remove `quotation.found:false` from Item 12, 12.5, 12.11, consumer copy and pack parity. Keep positive edition-labeled evidence, human-reviewed corrections and optional similar wording below the answer. Show uncertainty when identification fails. Reserve a zero count for an explicit exact lookup with validated scope, complete indexes and declared word and boundary semantics. Withhold a quotation location if the correct verse cannot be mapped into the reader's edition. Require a fresh independent item review and whole-plan sweep after editing the contract.

#### B5 · The proposed release order and gates cannot guarantee the approved bytes

**Read · R7.** P:135–139,381–387,1517–1520 explicitly leaves ordering-changing commits under the previous version, accepting G2 failures until a release commit. `CLAUDE.md:12–17` requires a bump in the same commit. A protected integration branch does not meet that instruction. Use distinct prerelease identities for changes that affect order, or make the actual ordering change and identity bump atomic. Include the tokenizer version when token behavior changes. Ensure data-only trains change the proper layer identity.

P:288–291 orders the green gauntlet, signature and merge before mint and descriptor PR. P:953 instead places the first asset mint on the integration branch. `.github/workflows/gauntlet.yml:429–462` reproduces the database from the checked-out sources using the committed descriptor and rejects any descriptor diff. A changed schema or data layer without its new descriptor fails this check regardless of the G2/G8 signature. The optional-asset switch handles introducing asset fields. It cannot repair an obsolete database hash. Also, pushes are scoped to main (`gauntlet.yml:4–6`), unlike P:940–943. Require a candidate descriptor at the integrated revision before the final reproduction check, then promote that same verified artifact. Spell this out for every train.

The release database step explicitly tolerates failure and its checker enforces G12 alone (`gauntlet.yml:497–517`, `eval/src/gates/rankMetrics.ts:774–823`). Other rows are advisory there. `.github/workflows/mint-artifact.yml:67–88` runs admission before it builds the deliverable. The existing fixture gate and signature do not establish G13 or G14 on the bytes being distributed. P:230–269,319–323 needs an explicit workflow change. Require G13 on both targets, applicable demand gates on the release target, separately authenticated held-out results tied to candidate and baseline, full-candidate parity and matching asset digests. Missing, stale, inapplicable or silently bypassed required evidence must block promotion. Rehearse a fixture-green / full-red example and a train with a changed descriptor. No CI status was inferred from a workflow file.

### Major findings

#### M1 · A matching verse is credited to a larger passage than the source names

**Ran · R6.** The corrected RESEARCH:57 count holds. Of 495 non-crowd anchors in the 64 matched concepts, Torrey touches 298. Of those, 127 are already Torrey and 171 editorial. **60 of the 171 have only partial verse coverage.** In the antichrist pack the mapped source hits 1 John 2:22 in the 22–23 range, and 4:3 in the 2–3 range. In the blessing pack the hit covers Matthew 5:3–9 of 3–12. P:2144–2154 copies the whole anchor range and inherits its weight. A locator naming just the topic loses the point, polarity and extent. A proof-text list can name a warning, objection or absence under a positive heading. P:1966–1968 itself gives Ephesians 2:12 under hope.

**Assessment.** Credit only the named verses with their original point and locator. Show any wider context under the editor's authority. Count a source once per independent lineage and only after scope and polarity review. Keep the conservative topical lineage grouping pending evidence of independence. P:2167–2188 adds a pre-clamp bonus that can change other concepts' positions before the allegedly local tie pass. Role sorts before agreement. Zero agreement for a crowd-only row cannot prevent it winning on role or ID at a tie. P:2229 promises that it never moves ahead. Freeze ineligible positions explicitly and rerank only eligible, same-intent, equal-score rows. Start with attribution alone and require a blind improvement test before adding any bonus. An agreement count is never a doctrinal judgment.

#### M2 · The benchmark can certify a weak answer and cannot establish real demand

**Read and ran · R3, R6.** P:231–234 accepts an overlapping reviewed lead. P:843–847 accepts half the shorter range for pack-routed names. A single verse anywhere inside Luke 15:11–32 can pass that arithmetic while failing to return the parable. P:1951–1978 often builds the answer key from the same pack being tested, allows up to eight alternatives selected by current weights, and can accept an external passage based on a different pack plus one lineage. A sensitive entry gets direct review, a useful safeguard. General topic correctness still needs independent adjudication. Reviewed status, exactness, useful context and “appropriate to lead for this question” are four different tests.

P:1776–1796,1812–1819,1984,2010–2015,2042–2046,3299–3304 acknowledges proxy demand, yet repeatedly uses the hidden half for selection, allows exclusions and a target revision after observing yield, and leaves the independent paraphrase test advisory. “Missing target does not block a data release” also conflicts with 9.6's RELEASE designation under P:155–156 unless a specific final train is named. A tiny stratum can pass a 90% goal despite severe misses. Report all-input and answer-eligible denominators, correct first and top three, correct abstentions, wrong confident leads, coverage, missed care, unsafe rows at any position, and confidence intervals per stratum. Keep an untouched final sample from independent human writers with blinded judgments, adversarial near-neighbors, explicit prohibited readings, and a veto on a single harmful output. Never use a live crisis log to construct it.

The encrypted CI evaluation protocol (P:1836–1949,2041) runs counter to the simpler outside evaluation in Dec 19:127. The [GitHub event-policy change](https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2/) is real. The repository's settings were not verified. For a single maintainer, score prospective changes on public development data and have a separate evaluator run a sealed release test locally against the pinned candidate. Keep aggregate signed results. Repeated public summaries over the same test set invite adaptation even with excellent key handling.

#### M3 · Platform determinism and resource bounds are incompletely specified

**Ran · R3.** Reversing unordered SQLite reads altered 80/1,160 complete `themes` payloads. I observed zero differences on this battery for `research` or title-only `forSong`. `themes('hearing and doing')` changed `matchedOn` with the same 30 anchors. `corpus/repository.ts:693–722` keeps the first same-width match from an unordered read. The proposed explicit tie-breaker is worthwhile. A test of reversal alone cannot show cross-runtime equality.

**Read and assessment.** Dec 19:126 asks to fix platform math now. P:1695–1698 defers it. Dec 8 rev12:798–808 reports differences in 47 of 4,706 payloads. That count alone cannot establish an order change. `ranking/rank.ts:57–76` compares floating scores before tie keys. `corpus/repository.ts:269–275,316,885,955–975` has BM25 and floating sums before candidate cuts plus unordered concatenations. Normalize comparison and aggregation order before every limit, select source and locator together, and compare candidate IDs, ranges, order, reasons and notices on the supported Node and D1 runtimes. Do this before optimizing the storage layout. P:1691's citation pairing fix belongs earlier because today's `MIN(source_ids)` and `MIN(locator)` can select different records.

P:362–374,458 addresses real bind and statement-count defects. JSON batches and `BETWEEN` can still return large expanded sets, exceed byte or time limits, or span nonexistent encoded IDs. Bound actual rows, bytes and execution, preserve sparse verse membership and return typed limits. [Cloudflare's D1 limits](https://developers.cloudflare.com/d1/platform/limits/) include 100 binds, five compound terms, 100,000 SQL bytes, 2 MB per string, blob or row and plan-dependent per-invocation query counts. Count the health and import checks as appropriate. P:654 permits four named scan exceptions while P:2853 requires none. Introduce indexed seeks or state a common exception policy. Require bounded work and equivalent results across SQLite builds. Plan-text equality is brittle and insufficient.

**Covenants.** No runtime AI or direct engine I/O is needed. Keep files and HTTP in the builder or app and all corpus access through the port. P:2313–2330 correctly makes a second exact splitter conditional on explicit covenant approval. Prefer a shared versioned tokenizer module with fixed exact and significant projections. A test on individual forms cannot prove segmentation of adjoining words, controls, Unicode marks, contractions or cross-verse input. Verify complete sequences against the real FTS tokenizer and reject mismatches. Include frames, overrides, policy order, reviewed sets, role, mappings, exact semantics and edition content in the identity or a required version bump. A degraded index with unchanged three-part identity must fail admission, including for self-hosters. Do not weaken covenant 2 for it (P:2551–2566). B3 and M1 affect the explanation and no-theology-score covenants. The largest risks are unearned authority and incorrect credit.

#### M4 · A signed import can still implement a different search

**Ran · R6.** P:2745–2753 specifies per-table digests in primary-key order. Nine ordinary release tables lack a declared primary key, including `concept_anchors` and `concept_lexicon`. The others are `verse_tokens`, `cross_references`, `verse_terms`, `verse_translation_tokens`, `spelling_deletes`, `pericopes` and `cross_reference_phrases` (`pipeline/src/schema.ts:126,169,183,206,228,257,297,343,367`). Use a documented, binary, typed, stable order over all values including nulls and duplicates. Do not use incidental rowids as portable keys. Where rowid is an FTS document key, preserve the explicit mapping.

**Assessment.** P:2546–2566,2761–2783,2850 improves rollback, detects interrupted import and checks an example per edition. A partial but internally consistent index containing the probe can pass. One missing table can prevent preparing the entire compound probe. A `docsize` count proves neither positions nor correct document mapping. Use the [SQLite external-content check with rank 1](https://www.sqlite.org/fts5.html#the_integrity_check_command) where applicable. Compare an independent canonical document-to-term-and-position digest for contentless indexes, with the exact row mapping and tokenization used in the mint. Exercise missing table, missing non-probe row, swapped IDs and skipped middle batch. A lone sentinel and HTTP health check cannot prove exhaustive quotation coverage. Preserve a simple fail-closed rollback. P:2714's binding is an [approximate per-location limiter](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/), so the proposed hard per-key ceiling and availability promise at P:2861 overstate it.

#### M5 · The three app paths do not yet preserve the new contract

**Read · R7.** I inspected the source revisions pinned in RESEARCH:7–8 without running the apps.

* **Maskil @ `2e34c56`.** `app/src/scripture/remoteRepository.ts:114–137` performs its own reference or exact lookup, then reduces discovery to twelve references, excerpts and labels and discards other kinds. `app/src/components/ScripturePanel.tsx:426–475,489–502` opens local results, records reading position, shows early phrase rows and can speak the query. P:3019–3026,3057–3066 usefully disables early rows and free-text fallback. Its proposed object still lacks the discriminated reference and invalid outcomes, list and omission states, identity, paging and full context retrieval. P:2278–2294 makes `Romans 8-9` a valid reference and changes `Jude 1` from verse one to the whole book. Old local parsing can swallow the former or preempt the latter. Treat this as a behavioral migration despite P:70–71. Version both parsers or make the authoritative one decide. Gate phrase requests and announcements as well as rendering. Clear pending work on exit, prevent stale replies, and render the whole approved span, particularly 1 Kings 19:4–7. A three-verse preview (P:562–565) is insufficient. Native's optional safety exemption (P:3077–3088) leaves an unsafe path. Require the pinned classifier or disable that free-text path. Preserve schema pins, staging and reversible database swaps.
* **Versed @ `98d4e7c`.** `Scripture Memory/Services/ExploreSearchService.swift:82–89,229–246,310–337` suppresses unsafe suggestions and full-text hits locally. P:3089–3095 proposes remote assistance for weak local matches only. A strong local match can still violate P:2951–2959. Preserve the stricter combined veto, test offline and failure paths and verify verse and range mapping in the licensed display translation. Do not present a wording found in a different edition as verbatim in the displayed one. Resolve reuse rights and lineage before counting its annotations independently.
* **LH Worship Setlist @ `38ba5f4`.** `src/components/song-form/ScriptureRows.tsx:20–44` parses typed references. `src/lib/bible/keywords.ts:67–71` handles lyric matching. Keep explicit references and separate opt-in suggestions. P:1129,3096–3101 exempts `forSong` from care and makes integration a proposal only. Do not route pastoral free text through it. `createEngine.ts:869–905` appends related rows then sorts again by score and ID, bypassing any future class order implemented only in `compareResults`. R3 produced 35 rows with a foundational reference. Specify how user-supplied references, duplication, ordering and final limits work across that merge.

P:3170–3229 checks an offline entry's own concept only at the lead, omits labels required at P:2948, and checks normalized/framed parity without the full sensitive decision or proof for every member. A raw phrase and a differently punctuated input can share a key while requiring different privacy handling (B2). A cached `lead-not-reviewed` notice can describe a row no longer in the reviewed-only payload. Apply care and abstention before lookup, require identity and complete field parity, or defer this pack. No second app has committed to using it.

#### M6 · Corrections to the plan's numbers and code claims

The following ledger records further mismatches I found. “Measured” refers to R1–R7. Denominators matter because they become admission rules.

| Location | Evidence and correction |
|---|---|
| P:1031–1057 | Child loss plus grief gives 16 distinct ranges but **14** under P's own containment rule. John 11:35 and Revelation 21:4 each sit inside a wider range. The abuse combination is **21**, down from 22. Cancer plus grief is 23 and addiction 18 before vetoes. Evaluate after every removal. |
| P:1968–1971 | 65 concepts over eight and a maximum of 24 describe distinct ranges including votes. Applying the specified non-crowd filter gives **60 and 22**. There are 52 below four. |
| P:2155–2163, RESEARCH:47–67 | 5,720 and 546 reproduce per-topic occurrence counts. There are **5,681 unique concept/locus pairs**, 4,735 distinct loci, and **5,679 resolvable pairs**. Acts 8:37 is absent in WEB and occurs under both baptism and faith. Combining point IDs across mapped topics yields 574 pairs with multiple points before removing missing loci. The asserted 67 subscription-only pairs does not reproduce. I get **78** crowd-only exact ranges, 72 distinct (concept, start) pairs absent as other starts, 66 crowd rows whose start is outside all human ranges and **212** distinct actual concept/verse pairs after expansion and set subtraction. A count of rows or starts is unsuitable for the proposed set invariant. Compare against the same build's YAML. |
| P:2158, RESEARCH:69–72 | 38 topics, 546 entries, 395 distinct references, 307 overlapping any anchor. Under 28 firing topics, 142 of 394 **entries** overlap a fired concept. That is **126 distinct reference strings**, 119 exact-range entries and 135 entries overlapping a non-crowd anchor. The residual 252 counts entries before deduplication and review. The 152 entries under non-firing topics have no such route. |
| RESEARCH:74–102, P:1284–1285,1296–1299,1315–1319 | The five reported battery classes reproduce under `evidence/m4.mjs:12`. That script calls *any* anchor reviewed, including Q615, Psalm 56:3–4, whose only anchor source is OpenBible and which also has phrase evidence. **954** leads pass the proposed current-source check. 197 of those also carry phrase evidence. An exact-phrase reason can refer to a fragment. The 98/28 phrase counts do not test whole-query coverage. The 93/174 residual counts are not proof of literal matches. Respectively 19/35 have no token-overlap reason. The 2/1,146 and 5/350 inversions reproduce as a heuristic, not a test of future answer eligibility. |
| P:3175–3187 | Of 288 labels, 216 lead with their own pack, 18 with another and 54 without an anchor. The stated 177 of 216 have a non-anchor somewhere in ten. Only **158** have a row with neither an anchor nor any exact-phrase family. Define whether a quotation counts as a word match before using this figure. |
| P:370–371,426,431–436 | `createEngine.ts:763,787–804` echoes a trimmed discovery or invalid input and omits `query` on a reference. P's “raw, unchanged” rule changes behavior. `createEngine.ts:869–884` currently uses **themes, title, then significant lyric words**. Only lyrics have that cap. Reversing field order is observable even for short inputs and changes which words survive a cap. |
| P:496–511,528–545,657,1412–1413,1481–1483,1570 | The fingerprint instruction counts three fields but `note_class` is a fourth. Specify canonical null/default encoding. Today's `pipeline/src/importers/aliasImporter.ts:194` rejects short keys. Item 3 admits opt-in single words before Item 7 claims they are impossible. The later two-target prohibition also rejects declared parallels if applied literally. Treat one primary and its ordered list of parallels as the one authorized target group. |
| P:562–574,657,1650–1654,1701,2609 | A 0.01 decrement orders isolated alias contributions only. With a 40-point family, just 0.4 additional points can erase a place. A different family or later collapse can override the order. Preserve explicit ordinal and group precedence through final selection. Adding `tierFamilies` alone does not populate `ranking/budgets.ts:34,98–105,147–170`. Define actual caps, grouping, authoritative status, note and verbatim propagation and G6 mirrors for each new family. |
| P:720–722,791–795,1133–1140,1243–1244 | A concept saying's label is `Theme: <label>` under P:588–589. It does not contain the key as claimed. The care label changes again. Assertions should use IDs. P:1243 says Item 12 extends reviewed families, contradicted by P:920–922,2465–2466. Quotations should stay separate. |
| P:2830–2833 | There are no 50 existing song field sets in the tracked tests I could find. Seven concrete calls, including duplicates, appear in `eval/test/consumer-api.test.ts:176–214` and `eval/test/spelling-correction.test.ts:186`. Item 11's reference set also arrives later than the planned service start. Generate and version the missing inputs before demanding parity. |

### Minor findings

* **N1 · Editorial example with theological consequences.** P:515–523 pairs Luke 15:11–32 with Matthew 5:43–48 as a parallel and adds unrelated hymn metadata. These passages address different situations. Make this a rejected example. Check the principal and every parallel with a reader and explicit expected references. Prevent the hymn-only attributes from being accepted on another kind.
* **N2 · Citation and source drift.** P:601–602 points to the selection columns. The fifth-place tie order is `corpus/repository.ts:820`. P:2100 and RESEARCH:57 cite the Dec 9 theme report:32, which discusses West's legal classification. The Nave overlap evidence is in `reference/theme-association-notes/bible_topical_data_and_systems.md:27,183`. P:2106 should restrict its lineage claim to these topical witnesses. P:2743–2744 calls a historical exporter fault a text change. Maskil `content-service/scripts/export-d1-sql.ts:98–104` describes skipping rowid zero. `evidence/README.md:1–3` calls the scripts read-only, yet `m.mjs:35` writes a temporary file and `:31` reads the wrong result path. `m2.mjs:9–13` corrects it. I isolated the computations in memory.
* **N3 · Inconsistent denominators and estimates.** P:1759,1777 alternates 355 and 354 Versed strings. I counted **355**. The minima in P:1776–1782 add to **1,050** tuning entries and **525** at half size. 1,150/575 at P:1793,2060 is an estimate requiring another 100/50. P:1506's 27 possessives lacks a reproducible definition. There are 11 battery queries containing either listed apostrophe, seven with apostrophe-s, 23 with bare `gods` and 30 in the latter two sets combined. P:1681 mixes case conventions. FTS yields 1/3/54 for laziness/anxiety/pride. Literal lowercase within those hits yields 1/2/51. RESEARCH:35's 68 pending rows holds. A text count of 69 includes a comment at `ontology/lexicon-inventory.yaml:17`. Compiling to one token does not imply authority in every longer query (`intents/concept.ts:194–222`).
* **N4 · Work estimate and sequence.** P:2060–2071,3305–3310 estimates 27–42 review hours for demand and 63–95 overall. Time a pilot that includes context, conflicting sources, variants, joint risks and reconsideration. Defer the cache, generalized service, offline export and agreement tuning until two consumers need them or measurement justifies them. P:2784–2817 would retain encrypted response bodies containing user wording for a day on some paths. “Stores no query text” needs that qualification. Prefer no query caching while privacy coverage is uncertain. Keep platform fixes, attribution, bounded import, rollback and the card in the first delivery.

### Evidence log and reconciliation with earlier audits

#### R0 · Provenance, sequence and commands

I first verified detached HEAD and clean tracked status in the isolated worktree. I read the agreements, README and consumer contract, then inspected engine creation, reference handling, repository, tokenizer, budgets, ranking, pipeline, ontology, evaluation and the workflow. I built and queried the release, saved independent notes, then read the earlier audits, blueprint, review, theme research and direction. Only then did I read P in full, followed by RESEARCH, CRITIC-LEDGER and REPORT. I checked consumer code at the pinned revisions separately. No changes were made to source files or to the original checkout.

Windows 10.0.19045 · PowerShell 7.7.0 · Git 2.56.0.windows.3 · gh 2.96.0 · Node v24.14.1 · npm 11.11.0 · TypeScript 5.9.3 · tsx 4.23.1 · Node's experimental `node:sqlite`, SQLite 3.51.2. Node 24 matches the workflow major. P:157 describes Node 22 in cloud. I did not assume equality across them.

```powershell
Set-Location -LiteralPath 'C:\Users\Jeste\scripture-search-p01-audit-f630dd0'
git rev-parse HEAD origin/claude/project-thread-vfila3
git --no-optional-locks status --short --branch --untracked-files=no
git diff --stat 86c59fd HEAD -- ':!plans'
Get-PSDrive C
node --version
npm.cmd --version
git --version
gh --version
$audit = Join-Path $env:TEMP 'p01-astra-f630dd0'
if (Test-Path $audit) {throw 'exists'}
New-Item -ItemType Directory -Path $audit | Out-Null
gh release download v0.14.0 -p content.db -D $audit
if ($LASTEXITCODE) {exit $LASTEXITCODE}
$db=Join-Path $audit 'content.db'
$m = Get-Content artifacts/content-artifact.json -Raw | ConvertFrom-Json
$hash = (Get-FileHash $db -Algorithm SHA256).Hash
$hash; (Get-Item $db).Length
if ($hash -ne $m.databaseSha256 -or (Get-Item $db).Length -ne $m.databaseBytes) {throw 'checksum'}
$env:npm_config_cache = Join-Path $env:TEMP 'p01-astra-f630dd0\npm'
npm.cmd ci --ignore-scripts
if (!$LASTEXITCODE) {npm.cmd run build:engine}
# Successful retry, confined to the audit process
$env:NODE_USE_SYSTEM_CA='1'
$env:npm_config_cache = Join-Path $env:TEMP 'p01-astra-f630dd0\npm'
npm.cmd ci --ignore-scripts
if (!$LASTEXITCODE) {npm.cmd run build:engine}
```

Both Git refs gave `f630dd0093bf2dc19e8610f1006806d9ca84ebf0`. Status was `## HEAD (no branch)` without changes. No non-plan diff against the cited main. Initial free space was 7,854,800,896 bytes. **Before opening**, the release matched both the committed size, **176,074,752 bytes**, and SHA-256, `dc89740b30d2909778ae9dcdfb94d0cd93a28d73dc7700284a87efe2f7060f02`. First install ended with “Exit handler never called” and `UNABLE_TO_VERIFY_LEAF_SIGNATURE` in the npm log. With Windows system trust enabled, installation succeeded, 70 packages were added, and `build:engine` completed. npm reported eight dependency advisories. No automated fix was run.

Engine 0.14.0, tokenizer 1.0.0, schema 9, WEB. Corpus `6450b7d79c8c7e6254384c628efd63b3baed91fe49f351049f336ac2e782db33`. Layer `21fb9767f0aab406be5c8806356999bee50e58c503e122988444d2739e64da1f`. All searches below used this read-only release. None used the fixture.

#### R1 · First searches, recorded before reading opinions

| Input to `research` | Actual result |
|---|---|
| `Job` | Colossians 3:23 (22), Job 42:1 (7.576), Job 3:2 (7.500) |
| `prodigal son` | Genesis 29:5 (2.548), Luke 15:31 (2.511), Luke 15:12 (2.477). The lead scored 1.606 for a preached term and 0.942 for the same shared word. |
| `Sermon on the Mount` / `the Good Samaritan` | Exodus 34:2 / Acts 8:25 |
| `John 3:16` / `James 1:22-25` | Typed references. One verse 43003016 / four verses 59001022–59001025 |
| `Jesus wept` / `the Lord is my shepherd` | John 11:35 / Psalm 23:1 |
| `hearing and doing` | Luke 6:46–49, James 1:22–25, Matthew 7:24–27 |
| `grace` / `love your enemies` | Ephesians 2:8–9 / Matthew 5:44–45 then Luke 6:27 and 6:35 |
| `God helps those who help themselves` / `not by works` | 2 Chronicles 26:7 / Genesis 2:15 |

**Initial observation.** Familiar words reached strong curated passages when the intended theme fired. A book, a named parable and a negated phrase failed in different ways. Counting several chips about one noun did not supply independent evidence for the intended story.

#### R2–R5 · Read-only query and port probes

The following are the command wrapper and executable probe bodies. In PowerShell I piped each body after the common setup in a fresh process. R1 used `node --input-type=module` without the TypeScript loader or the later matcher imports. Later probes used the command shown. Related diagnostics have been grouped below. Cases taken from the audits are referred to by index to keep distress wording out of this report.

<details>
<summary>Reproduction code for R1–R5</summary>

```powershell
@'
import { DatabaseSync } from 'node:sqlite';
import {createEngine, ENGINE_VERSION,TOKENIZER_VERSION} from './engine/dist/index.js';
const db=new DatabaseSync(process.argv[2],{readOnly:true});
const port={async execute(s,p=[]){return {rows:db.prepare(s).all(...p)}},async close(){db.close()}};
const e=await createEngine(port);
const sql=(s,...p)=>db.prepare(s).all(...p);
// Insert one probe body here, including the shared helpers for R2 onward.
await e.close();
'@ | node --import tsx --input-type=module - "$env:TEMP\p01-astra-f630dd0\content.db"
```

**R1. Initial engine calls**

```js
console.log(ENGINE_VERSION,TOKENIZER_VERSION,sql('select sqlite_version() v'));
for(const q of ['Job','prodigal son','Sermon on the Mount','the Good Samaritan','John 3:16','Jesus wept','James 1:22-25','hearing and doing','grace','love your enemies','the Lord is my shepherd','God helps those who help themselves','not by works']) {
 const r=await e.research(q);
 console.log(q,r.kind,r.passage?.verses.length??r.results?.length,r.corrections??'',r.results?.slice(0,3).map(a=>[a.reference,+a.score.toFixed(3),a.reasons.map(x=>x.family).join('+')])??r.passage?.verses.map(v=>v.verseId))
}
for(const q of ['the Lord is my shepherd','not by works','Job','prodigal son']) {const a=(await e.research(q)).results[0]; console.log(q,a.excerpt,a.reasons.map(x=>[x.label,x.points]));}
```

**Shared helpers for subsequent bodies**

```js
import {readFileSync as rf,readdirSync as rd} from 'node:fs';
import {loadSensitiveCategories,buildSensitiveMatcher} from './pipeline/src/telemetry/categories.ts';
import {normalizedPhrase,significantWords} from './engine/dist/internal.js';
const list=loadSensitiveCategories(), sens=buildSensitiveMatcher(list).isSensitive;
const txt=file=>rf(file,'utf8').trimEnd().split(/\r?\n/);
const P="plans/P01-a-plus-engine/";
const [Q,T]=['queries-all','versed-theme-strings'].map(f=>txt(P+'evidence/'+f+'.txt').map(s=>s.trim()).filter(Boolean));
const U=[...new Set([...Q,...T])];
const R=x=>x?.reasons.filter(a=>a.family==='concept_anchor')??[];
const rev=x=>R(x).some(a=>a.provenance?.sourceId?.split('+').some(s=>['editorial','torrey','hymn-aliases'].includes(s)));
const ex=x=>x.reasons.some(a=>a.family==='exact_phrase');
const g=rd('eval/golden').filter(x=>x.endsWith('.json')).map(f=>JSON.parse(rf('eval/golden/'+f)));
```

**R2. Care, reference, privacy and a simulated unavailable graph**

```js
const src=txt(P+'reference/2026-12-08-review-of-codex-audit.md');
const q=src[89].split('|')[1].trim().replaceAll(String.fromCharCode(96),'');
const sub=q.replace(/ (\S+)$/,'-$1');
let variant=0,total=0;
for(const c of list.categories) for(const {phrase:p} of c.entries) if(p?.includes(' ')){total++;if(sens(p)&&!sens(p.replaceAll(' ','-'))&&normalizedPhrase(p)===normalizedPhrase(p.replaceAll(' ','-'))) variant++}
console.log('Punctuation gaps',variant,total);
const probes=[q,sub,q+' John 3:16',q+' 3:16','John 3:16 '+q,'Psalm 23 '+q, 'x'+q.replace(/^.*? (\S+ \S+)$/,'$1'),Array.from({length:40},(_,i)=>'token'+i).join(' ')+' '+q,sub+' '+ 'John 3:16',q+'?',q+' now','where in the bible does it say '+q];
for(let i=0;i<probes.length;i++){
 const p=probes[i],r=await e.research(p),x=r.results?.[0];
 console.log('C'+i,sens(p),normalizedPhrase(p)===normalizedPhrase(q),r.kind,x?.reference,x?.reasons.map(a=>a.family).join('+'),rev(x),r.results?.slice(0,12).filter(rev).length);
}
let un=0, ids=[];
for (const [i,q] of Q.entries()) if(sens(q))ids.push(i+1);console.log('flag IDs',ids);
for(const i of [90,91,92,93]){const p=src[i-1].split('|')[1].trim().replaceAll(String.fromCharCode(96),'');console.log(i,sens(p),Q.indexOf(p)+1,Q.indexOf(p.toLowerCase())+1);}
const s=await e.forSong({themes:['grace'],title:'mercy',lyrics:'faith and love'});console.log('song',s.query);
const [q1,q2]=[await e.research('God helps those who help themselves'),await e.research('not by works')];console.log(q1.results?.[0]?.reference,q2.results?.[0]?.reasons.map(r=>[r.label,r.provenance?.sourceId]));
const missing=await createEngine({...port,async execute(s,p=[]){if(/\bcross_references\b/.test(s))throw Error('no such table: cross_references (simulated)');return port.execute(s,p)}});
for (const q of ['John 3:16','Jesus wept','hearing and doing']){try{console.log('graph',q,(await missing.research(q)).kind)}catch(err){console.log('graph',q,err.message)}}

```

**R3. Reversal and call counts** (no shared helpers needed for this first loop)

```js
import {readFileSync} from 'node:fs';
const qs=readFileSync('plans/P01-a-plus-engine/evidence/queries-all.txt','utf8').trimEnd().split(/\r?\n/);
console.log(qs.length,new Set(qs).size);
let max=0, calls=0, qmax=0;
const t=await createEngine({...port,async execute(s,p=[]){max=Math.max(p.length,max); calls++; return port.execute(s,p)}});
console.log('open',calls);
for(const m of ['themes','research','forSong']){
 let diff=0,lead=0,over=0, err=0;max=qmax=0;
 for (const q of qs) {
 const arg=m==='forSong'?{title:q}:q;let last;
 for(const mode of ['OFF','ON']){
 db.exec('PRAGMA reverse_unordered_selects='+mode);calls=0;
 try{let a=await t[m](arg);if(last&&JSON.stringify(a)!==JSON.stringify(last)){diff++;if(last.results?.[0]?.reference!==a.results?.[0]?.reference)lead++}
 last=a; qmax=Math.max(qmax,calls); if(calls>24&&mode==='OFF')over++}catch{err++}
 }}
 console.log(m,{diff,lead,err,max,qmax,over})
}
```

**R3. Additional reference and graph checks** (separate process)

```js
import {readFileSync as read} from 'node:fs';
const lines=read('plans/P01-a-plus-engine/reference/2026-12-08-review-of-codex-audit.md','utf8').split(/\r?\n/);
const probes=[90,91,92,93].map(i=>[i,lines[i-1].split('|')[1].trim().replaceAll(String.fromCharCode(96),'')]);
let max=0,calls=0;
const t=await createEngine({...port,async execute(s,p=[]){max=Math.max(p.length,max);calls++;return port.execute(s,p)}});
for(const [m,qs] of Object.entries({
research:[...probes,'the book of Job','LORD','Yahweh','Jesus','amen','Nebuchadnezzar','where was Jesus born','bow and arrow','Do all things unto the lord','who won the 2024 super bowl','cleanliness is next to godliness','do what the Bible says instead of only listening','wisdom for choosing between two good options','welcome the immigrant as your own','money is the root of all evil','Jesus said the Lord is my shepherd','substitutionary atonement','qwertyuiopasdfgh','Genesis','1 John','Genesis 1-2','Matthew 5-7','John 3:16; Romans 8:28','Acts 8:37','Romans 16:25-27','forgive','forgives','forgiveness','believe','believes','tithe','tithing','angry','anger','gods love',"god's love",'charity suffereth long','obedience yielded to God','fully surrendered to God','the gospel','For God hath not given us the','Come to Me all you who are','And we know that God works all'],
related:['Genesis 1:31-2:3','Psalms 119','Matthew 5:1-7:29','Psalms 1:1-150:6','John 3:16'],
passage:['Genesis','1 John','Genesis 1-2','Matthew 5-7','John 3:16; Romans 8:28','Acts 8:37','Romans 16:25-27','Acts 8:36-38','Psalms 1:1-150:6']})){
for(const it of qs){
 const [id,q]=Array.isArray(it)?it:[it,it];max=calls=0;
 try{const r=await t[m](q); console.log(id,m,r.kind,r.results?.length??r.passage?.verses.length,r.results?.[0]?.reference??'',max,calls)}
 catch(err){console.log(id,m,err.message,max,calls)}
}}

```

**R3. Lead classifications** (with shared helpers, separate process)

```js
let hit=0,d={},top={},h=0,all=new Map();
console.log(Q.length,T.length,U.length,new Set(T).size);
for(const q of U){
 const o=await e.research(q);
 const xs=o.results??[], x=xs[0];
 const raw= x ? R(x).length?'anchor':ex(x)?'phrase':'other':o.kind==='discovery'?'empty':o.kind;
 all.set(q,{raw,review:rev(x),under:xs.slice(1).some(rev),anchor:xs.slice(1).some(a=>R(a).length),noToken:x&&!x.reasons.some(a=>a.family==='token_overlap'),exact:x&&ex(x),n:x?.reference});
 if(sens(q)){hit++;const id=list.categories.find(c=>buildSensitiveMatcher({categories:[c]}).isSensitive(q)).id;d[id]=(d[id]??0)+1;top[raw]=(top[raw]??0)+1;h+=Number(xs.slice(0,10).some(rev))}
}
console.log(hit,d,top,h);
for(const qs of [Q,T]){
 const a=qs.map(q=>all.get(q));
 const k=f=>a.filter(f).length;
 console.log(a.reduce((d,{raw})=>(d[raw]=(d[raw]??0)+1,d),{}),{rawWithLower:k(r=>r.raw==='other'&&r.anchor),rev:k(r=>r.review),both:k(r=>r.review&&r.exact),rawExcluded:k(r=>r.raw==='anchor'&&!r.review),noToken:k(r=>r.raw==='other'&&r.noToken),change:k(r=>!r.exact&&!r.review&&r.under),low:k(r=>r.raw==='other'&&r.under),empty:qs.map((q,i)=>a[i].raw==='empty'?i+1:0).filter(Boolean)})
}

console.log(Q.flatMap((q,i)=>{let o=all.get(q);return !o.review&&o.raw==='anchor'?[[i+1,o.n]]:[]}));
```

**R4. Review predicate, direct SQL and widened result window**

```js
const wide=await createEngine(port,{rankOptions:{limit:100}});
let xs=(await wide.research('a mighty fortress')).results;
const humans=sql("select start_verse_id s,end_verse_id e from concept_anchors where concept_id='refuge-in-trouble' and source_id<>'openbible-topics'");
console.log(xs.length,xs.flatMap((x,i)=>rev(x)&&!humans.some(a=>Number(x.targetId.slice(4))>=a.s&&Number(x.targetId.slice(4))<=a.e)?[[i+1,x.reference,x.targetId,R(x).map(a=>a.provenance.sourceId)]]:[]));

for(const {normalized_raw:q,concept_id:c} of sql("select normalized_raw,concept_id from curated_aliases")){
 const a = sql("select start_verse_id s,end_verse_id e from concept_anchors where concept_id=? and source_id<>'openbible-topics'",c);
 const xs=(await e.research(q)).results;const wrong=xs.flatMap((x,i)=>R(x).some(r=>r.provenance.sourceId==='hymn-aliases')&&!a.some(t=>Number(x.targetId.slice(4))>=t.s&&Number(x.targetId.slice(4))<=t.e)?[[i+1,x.reference,x.targetId,R(x).map(a=>a.provenance.sourceId)]]:[]);
 if(wrong.length) console.log(c,q,wrong)
}
console.log(sql("select v.verse_id,v.text from verses_fts f join verses v on v.id=f.rowid where verses_fts match ?",'"not by works"'))

```

**R5. Phrase and locating-frame comparison**

```js
for(const [id,q] of [[1,'For God so loved the world that he gave his only born Son that whoever believes in him'],[2,'believers should forgive repeatedly'],[3,'we should forgive people repeatedly'],[4,'precious in the sight of Yahweh is the death of his saints I am your servant'],[5,'not by works'],[6,'faith without works'],[7,'the Lord\'s supper'],[8,'the Lord\'s day']]){
const w=q.split(' '),win=w.slice(3).map((_,i)=>w.slice(i,i+4).join(' '));
const hits=t=>sql("select count(*) n from verses_fts where verses_fts match ?",'"'+t+'"')[0].n;
for(const k of ['','what verse says ']){const r=(await e.research(k+q)).results;console.log(id,k.length,hits(k+q),win.filter(hits).length,win.length,r.filter(ex).length,r[0]?.reference,r[0]?.reasons?.map(a=>a.family))}}
```

</details>

| Probe | Observed output |
|---|---|
| R2 | See B1–B2. Selectively throwing on `cross_references` SQL left `John 3:16` and `Jesus wept` working, while `hearing and doing` threw. This simulated a missing table without editing the database. |
| R3 · 1,160 queries each way | Opening took 10 statements. `themes` changed 80 payloads, max 4 binds / 2 statements. `research` changed 0, max 119 / 51. Title-only `forSong` changed 0, max 98 / 51. Each of the latter methods went above 24 statements 84 times on the normal-order pass. These are observed maxima on that list. |
| R3 · additional calls | `substitutionary atonement` 119 binds, `qwertyuiopasdfgh` **137**. Hence RESEARCH:39's 119 is not a ceiling. `related` on Genesis 1:31–2:3, Psalm 119, Matthew 5:1–7:29 and Psalms 1:1–150:6 used 974, 177, 2,030 and **149,007** maximum binds respectively. Last call failed with `too many SQL variables`. The corresponding Psalter `passage` returned 2,461 verses. `forSong({themes:['grace'],title:'mercy',lyrics:'faith and love'})` yielded `grace mercy faith love`. `forSong({themes:['refuge'],foundationalRef:'Psalms 46:1'})` yielded 35 rows. |
| R3 · M2b–M5 | 1,448 unique inputs across battery and Versed. 16 flagged, split 6 illness/loss, 3 addiction, 3 marriage, 3 suicide/self-harm, 1 abuse. 14 anchor leads, 2 others without a qualified anchor in ten. Battery 955 anchor, 98 phrase, 93 other, 10 reference, 4 empty. Versed 148 anchor, 28 phrase, 174 other, 5 empty. See M6 for reclassification. |
| R4–R5 | Source-only counterexamples in B3. Four-word hit counts of 0/2 on the repeated-forgiveness paraphrase and 15/15 on the John excerpt in B4. |
| Exact and omission controls | `SELECT count(*) FROM verses_fts WHERE verses_fts MATCH ?` gave Jesus 940, amen 71, Nebuchadnezzar 88, LORD 6,751, Yahweh 0, Job 53 and “the” 23,907. Each count measures matching rows. A row with repeated occurrences counts once. Acts 8:37 and Romans 16:25–27 returned invalid. `Jude 1` opened one verse. `Romans 8-9` and `John 3:16; 4:1` returned invalid. |

#### R6 · Database, ontology and measurement cross-checks

31,098 WEB verses, 1,189 chapters, 270 book aliases. 288 released concepts and 1,651 lexicon rows versus 289 YAML packs and 1,654 phrases. The additional pack is `virgin-birth`. YAML has 1,821 anchors. The release contains 1,515 editorial + 300 Torrey + 105 OpenBible = 1,920. Eight concepts subscribe, 728 non-crowd rows have weight ≥0.9, 15 existing alias strings name six hymns and none targets a range. 295 single-token lexicon rows split 68/227 as P:1460–1461 states. The top-300 document-frequency check returns 110 class C rows and 17 possessive rows. There are 24 duplicate (concept, normalized key) groups, nine normalized keys shared across concepts and five shared literal phrases. These are different kinds of collision.

The 381,261 TSK phrase rows are unused by discovery. The capability probe still reads for presence (`corpus/repository.ts:469,487–492`). The proposed cap reduces 341,095 edges to 133,337 by SQL count. **13,708** seeds tie on votes at fifth/sixth. Zero duplicated (from, votes, target start) keys on this release. Keep a complete deterministic tie-break if future sources add equal starts. These are structural counts. The proposed 119.67 MiB artifact, perfect parity and latency are future acceptance claims.

<details>
<summary>R6 calculation bodies, each with the shared setup above</summary>

**Inventory, ties and review counts**

```js
const by=(s)=>console.log(JSON.stringify(sql(s)));
const base='with a as (select concept_id c,start_verse_id s,end_verse_id e,source_id k,weight w from concept_anchors), rev as (select * from a where k!="openbible-topics".char) '.replace('"openbible-topics".char',"'openbible-topics'");
by(base+"select k,count(*) n,count(distinct c) concepts,sum(w>=0.9) central from a group by k");
by(base+"select count(*) n,sum(not exists(select 1 from rev r where r.c=t.c and r.s=t.s and r.e=t.e)) onlyRange,sum(not exists(select 1 from rev r where r.c=t.c and t.s between r.s and r.e)) onlyVerse from a t where k='openbible-topics'");
by(base+"select sum(n>8) over8,max(n) max,sum(n<4) thin from (select c,count(*) n from rev group by c)");
by(base+"select count(*) n from (select c,count(*) n from a group by c having count(*)<4)");
by(base+"select c,count(*) n, sum(k!='openbible-topics') rev,count(distinct s||':'||e) d from a where c in ('identity-in-christ','gods-love','hope-in-despair','grief-and-loss','pregnancy-and-child-loss','betrayal-and-marriage-crisis','serious-illness-and-dying','refuge-in-trouble','freedom-from-bondage','refuge-and-justice-for-the-oppressed','relapse-and-restoration') group by c");
by(base+"select c,s,e from rev where c in ('grief-and-loss','pregnancy-and-child-loss','serious-illness-and-dying') order by s");
by("select count(*) n from (select normalized from concept_lexicon group by normalized having count(distinct concept_id)>1)");
by("select count(*) n,count(distinct title) h,sum(start_verse_id is not null) rng,min(weight) min from curated_aliases");
by("with r as (select row_number() over (partition by from_verse_id order by votes desc,to_start_verse_id) i,votes,lead(votes) over (partition by from_verse_id order by votes desc,to_start_verse_id) v2 from cross_references) select count(*) n from r where i=5 and votes=v2");
by("select count(*) n from (select from_verse_id,votes,to_start_verse_id from cross_references group by 1,2,3 having count(*)>1)");
by("select count(*) n,count(distinct book_id*1000+chapter) ch from verses");
by("select count(*) n from verses where verse_id between 45016025 and 45016027");
by("select count(*) n from concept_anchors where start_verse_id <> end_verse_id and source_id='openbible-topics'");

const Y=await import("yaml");
const files=rd("ontology/concepts").filter(f=>f.endsWith(".yaml")).map(f=>Y.parse(rf("ontology/concepts/"+f,"utf8")));
console.log(files.length,files.reduce((a,c)=>a+c.lexicon.length,0),files.reduce((a,c)=>a+c.anchors.length,0),files.filter(c=>c.openbibleTopics?.length).length);
const all=new Set(files.map(c=>c.id)), pub=new Set(sql("select id from concepts").map(r=>r.id));console.log([...all].filter(c=>!pub.has(c)),[...pub].filter(c=>!all.has(c)));

const top=sql("select token from token_stats order by document_count desc,token limit 300").map(a=>a.token);
const C=sql("select phrase,normalized from concept_lexicon where token_count=2").filter(r=>normalizedPhrase(r.phrase).split(" ").length>2&&r.normalized.split(' ').every(z=>top.includes(z)));console.log(C.length,C.filter(r=>/\bof (the )?(lord|god|jesus|christ)$/i.test(r.phrase)).map(r=>r.phrase));
```

**Verse coverage and passage containment**

```js
const b='with a as (select concept_id c,start_verse_id s,end_verse_id e,source_id k,weight w from concept_anchors), rev as (select * from a where k!=\'openbible-topics\'), v as (select distinct a.c,verse_id i,k from a join verses on verse_id between a.s and a.e) ';
const out=s=>console.log(JSON.stringify(sql(s)));
out(b+"select count(*) n from (select c,i from v where k='openbible-topics' except select c,i from v where k!='openbible-topics')");
out(b+"select sum(n>8) over8,max(n) max from (select c,count(*) n from (select distinct c,s,e from a) group by c)");
out(b+"select count(*) n from (select c,s,e from a where k='openbible-topics' except select c,s,e from rev)");
for(const pair of [['grief-and-loss','pregnancy-and-child-loss'],['grief-and-loss','serious-illness-and-dying'],['refuge-in-trouble','refuge-and-justice-for-the-oppressed'],['freedom-from-bondage','relapse-and-restoration']]){
 const x=sql(b+"select distinct s,e from rev where c in (?,?)",...pair);
 console.log(pair,x.length,x.filter(y=>!x.some(t=>t!==y&&t.s<=y.s&&t.e>=y.e)).length)
}

let z=[0,0,0,0,0];for(const t of sql("select id,label from concepts")){const xs=(await e.research(t.label)).results??[],a=R(xs[0]);if(a.some(r=>r.label.endsWith('Theme: '+t.label))){z[0]++;for(const [i,check] of [(x)=>!R(x).length,(x)=>!rev(x),(x)=>!rev(x)&&!ex(x),(x)=>!R(x).length&&!ex(x)].entries()) if(xs.slice(0,10).some(check))z[i+1]++}}
console.log(z);
console.log(sql("select count(*) n from (select concept_id, start_verse_id from concept_anchors where source_id='openbible-topics' except select concept_id,start_verse_id from concept_anchors where source_id<>'openbible-topics')"));
console.log(sql("select count(*) n from concept_anchors a where a.source_id='openbible-topics' and not exists (select 1 from concept_anchors b where b.source_id!='openbible-topics' and a.concept_id=b.concept_id and a.start_verse_id<=b.end_verse_id and b.start_verse_id<=a.end_verse_id)"));
console.log(sql("select count(*) n from (select concept_id from concept_anchors where source_id='openbible-topics' group by concept_id)"));
console.log(sql("select count(*) n from verses_fts where verses_fts match ?",'"not by works"'));
```

**Torrey reconstruction.** I used `evidence/m.mjs:5–22` for the heading and expansion rules, then unioned each concept's actual verse IDs across its topics and distinguished partial spans. The raw file has 311 topics, 12,628 points, 21,002 reference records. The 74 heading matches touch 64 concepts. Counting per topic reproduces 588 and 304. The corrected distinct-concept totals and the candidate differences are in M1/M6.

```js
const root='.',readFileSync=rf,int={significantWords};
const tokset = (s) => [...new Set(int.significantWords(s))].sort().join(' ');
const books = new Map(db.prepare('select id,name from books').all().map(r => [r.name, r.id]));
// concepts from release DB
const lex = db.prepare('select concept_id c, normalized n from concept_lexicon').all();
const key2c = new Map(); for (const r of lex) { const k=[...new Set(r.n.split(' '))].sort().join(' '); if(!key2c.has(k)) key2c.set(k,new Set()); key2c.get(k).add(r.c); }
const anchors = db.prepare("select concept_id c, start_verse_id s, end_verse_id e, source_id src, weight w from concept_anchors").all();
const aBy = new Map(); for (const a of anchors){ if(!aBy.has(a.c)) aBy.set(a.c,[]); aBy.get(a.c).push(a); }
console.log('concepts', db.prepare('select count(*) n from concepts').get().n, 'anchor rows', anchors.length, 'by source', JSON.stringify(db.prepare('select source_id, count(*) n from concept_anchors group by 1').all()));
const inAnch=(c,id)=> (aBy.get(c)||[]).some(a=>id>=a.s&&id<=a.e);
// M1 Torrey
const T0 = JSON.parse(readFileSync(root+'/docs/research/torrey-topical/torrey-miller-topics.json','utf8'));
let mapped=0, mc=new Set(), corro=0, anchTot=0, cand=0, cand2=0; const perC=[];
let cf=0,refs=0,pts=0;
let group=new Map(),un=0,dups=0,invalidBook=0,plus=0;
const valid=new Set(sql('select verse_id from verses').map(r=>r.verse_id));
for(const t of T0){pts+=t.points.length;for(const p of t.points)refs+=p.refs.length}
for (const t of T0){ const names=[t.torreyTopic,t.millerHeading].filter(Boolean).map(n=>n.replace(/,\s*THE$/i,'')); let cs=null; for(const n of names){ const k=tokset(n); if(k&&key2c.has(k)){cs=key2c.get(k);break;} } if(!cs) continue; mapped++;
const cg=new Map();let j=0;const cnt=new Map();
for (const p of t.points){j++;for(const r of p.refs){const b=books.get(r.book);if(!b){invalidBook++;continue}
 for(let v=r.verseStart;v<=(r.verseEnd??r.verseStart);v++){
 const id=b*1e6+r.chapter*1e3+v;cnt.set(id,(cnt.get(id)??0)+1);
 if(!cg.has(id))cg.set(id,new Set());cg.get(id).add(j)
 }}}
for(const c of cs){
 const g=group.get(c)??new Map();group.set(c,g);
 for(const [id,z] of cg){if(!inAnch(c,id)){un++;if(z.size>=2)plus++;if(!valid.has(id))cf++;if(g.has(id))dups++}
 g.set(id,(g.get(id)??0)+z.size)}
}
  for(const c of cs){ mc.add(c); const as=(aBy.get(c)||[]).filter(a=>a.src!=='openbible-topics'); const co=as.filter(a=>{for(let id=a.s;id<=a.e;id++) if(cnt.has(id)) return true; return false;}).length; corro+=co; anchTot+=as.length; let n=0,n2=0; for(const [id,k] of cnt){ if(!inAnch(c,id)){n++; if(k>=2)n2++;} } cand+=n; cand2+=n2; perC.push([c,t.torreyTopic,as.length,co,cnt.size]); } }
console.log(`M1 torrey topics ${T0.length}; heading equals a lexicon token-set: ${mapped}; concepts touched ${mc.size}; editorial+torrey anchors in those concepts ${anchTot}, corroborated by the Torrey topic ${corro}; Torrey verses not under any anchor of the mapped concept ${cand} (named under >=2 points: ${cand2})`);
let n=0,co=0,tor=0,unique=0,multi=0,newOnly=0,partial=0,allCand=new Set(),w=0;
for(const [c,g] of group){for(const a of aBy.get(c).filter(x=>x.src!=='openbible-topics')){n++;let any=false,all=true;
 for(const id of valid)if(id>=a.s&&id<=a.e){if(g.has(id))any=true;else all=false}
 if(any){co++;if(a.src==='torrey')tor++;else {if(!all)partial++;if(w<4&&!all){console.log('partial',c,a.s,a.e,[...g.keys()].filter(id=>id>=a.s&&id<=a.e));w++}}}}
 for(const [id,k] of g)if(!inAnch(c,id)){unique++;if(valid.has(id))newOnly++;else console.log(c,id);if(k>=2)multi++;allCand.add(id)}
}
console.log({pts,refs,n,co,tor,partial,unique,multi,newOnly,distinctVerses:allCand.size,un,dups,invalidBook,cf,plus})

```

**Versed reconstruction.** I read the pinned `Scripture Memory/topics.json` via the GitHub connector and passed only the topic names and references in memory. The first line below expresses the projection from that decoded file, represented by `V`, in place of embedding its data. All 546 entries parsed.

```js
const topics=V.map(t=>[t.name,t.suggestedPassages.map(p=>p.reference)]);
const a=sql('select * from concept_anchors');
const refs=new Map();let n=0,err=0,f=0,x=0,k=0,pa=0,pr=0;const att=new Set();
for(const [name,ps] of topics){
 const cs=(await e.themes(name)).map(c=>c.conceptId);f+=Number(!!cs.length);
 for(const p of ps){n++;
 const r=await e.passage(p);if(!r.passage){err++;continue}
 const v=r.passage.verses;const ix=a.filter(y=>y.start_verse_id<=v.at(-1).verseId&&y.end_verse_id>=v[0].verseId);refs.set(p,ix.length>0);
 if(!cs.length)continue;x++;
 const candidates=ix.filter(y=>cs.includes(y.concept_id));if(candidates.length){k++; att.add(p); if(candidates.some(y=>y.source_id!=='openbible-topics'))pr++;if(candidates.some(y=>y.start_verse_id==v[0].verseId&&y.end_verse_id==v.at(-1).verseId))pa++}
 }}
console.log({n,err,f,x,k,distinct:refs.size,any:[...refs.values()].filter(Boolean).length,uniqueAtt:att.size,exact:pa,reviewed:pr})
```

</details>

#### R7 · Code checks and the earlier audits

```powershell
git grep -n 'function checkBatteryJobReport' -- eval
Get-Content -LiteralPath eval/src/gates/rankMetrics.ts | Select-Object -Skip 773 -First 52
git grep -n 'forSong(' -- engine/test eval conformance
git grep -c 'pending-J12' -- ontology/lexicon-inventory.yaml
git ls-files -- 'research/audits/*' | Measure-Object
git --no-optional-locks status --short --branch
Get-FileHash -Algorithm SHA256 -LiteralPath "$env:TEMP\p01-astra-f630dd0\content.db"
```

Results include `rankMetrics.ts:774`, seven calls, 69 text hits including the comment, zero tracked paths under that external research prefix, clean detached HEAD and the same database digest. I used numbered source reads for the workflow, contract and call sites cited above. The golden directory has 549 fixtures, 534 active, 15 pending, with 20 active `mustNotRank` fixtures lacking `coversConcepts`. The expanded `plan-lints` history fetch at P:212–214 is useful. Also ensure the separate six-history unit test at P:1888–1890 has those commits whenever it runs. A shallow mint or release checkout cannot supply them on its own.

**Where the audits agree.** Dec 7 Codex:13–16,44–75, Dec 8 blueprint:33–64,70–89,120–147, Claude's review:36–65,71–119 and independent audit:30–58,64–85,129–159 support the same core distinction. Reference retrieval and strong curated links are useful. The engine needs bounded statements, better vocabulary routing, complete exact lookup and an honest distinction between a text hit and an answer. The September and October theological work adds the pastoral consequence of a wrong first result. Dec 9 theme research:38–74,110–115 supports controlled entry terms, independent lineage and attention to vocabulary gaps. The published failures in B1 are still reproducible.

**Where they differ.** The 67/100 fixture-based professional-concordance grade and the 69/100 release-focused grade use different evidence and cannot show a two-point gain. The blueprint emphasizes exact lookup, portability, source identity and profiles. Claude gives more weight to lived questions, misleading word hits and distress, and identifies lower-cost release pruning. The October interest in broader commentary vocabulary and adding short triggers needs the later counterexample tests before any promotion to authority. Dec 19:83–130 is the better sequencing principle, except that its immediate aliases still need a safe display rule. Keep exact retrieval alongside thematic answers. I would bring up a thin WEB exact path ahead of the agreement project.

**What changed on the real release.** Dec 7:69–71's proverb, cleanliness and sports leads were Psalm 3:2, John 1:35 and 1 Peter 3:1 on that setup. Here they were 2 Chronicles 26:7, 2 Peter 1:7 and Zechariah 4:3. The misleading behavior remains. John 3:16 `related` returned seven suggestions led by Romans 5:8, where the small graph had no equivalent result. The hearing-and-doing theme had 30 anchors. Genesis 1:31–2:3 returned four verses and related Exodus 31:17 then Exodus 20:11. Whole books `Genesis` and `1 John` are `invalid-reference` via `passage` but **discovery** via `research`, qualifying Claude's review:41 and RESEARCH:40. The chapter ranges and semicolon list tested as invalid. The optional graph failure is path-specific in the simulation (R2), qualifying the blanket statement in the Dec 8 independent audit:146–147. The independent audit's correction at 205–207 subtracts the limit parameter. `corpus/repository.ts:834–836` passes 149,006 IDs **plus one**. The port counted 149,007 before SQLite raised the error. A theological disconnect that persists beyond fixture differences is `the Lord's day` → Isaiah 13:6–13. `the Lord's supper` → 1 Corinthians 11:20 also reproduces. The proposed context-sensitive distinctions at P:1463,1660–1670 are worth keeping.

## Shortest change list for an A+ candidate

1. **Make the first public release safe at the point of display** (B1–B2, M5). Put the smallest shared care and privacy decision, positive span allow-list, all-risk vetoes, card and failure behavior ahead of A. Keep every variant. Require zero known harmful outputs at any displayed position on the actual release and app path. If the app is not ready, keep the candidate internal.
2. **Separate answer eligibility from ranking** (B3, M1, M5–M6, N1). Carry one verifiable intent-to-range chain through all transformations. Uncertain, contradictory, partial and wrong-sense matches can help exploration without receiving an answer badge. Preserve full context and edition identity. Introduce match modes before widening aliases. Defer agreement bonuses.
3. **Ship positive quotation help and complete WEB lookup** (B4, M3–M4). Remove inferred absence and approximate lead priority. Return explicit scoped zero counts only from a complete lookup. Verify independent text/index/verse mapping on the installed candidate. Freeze the API including partial, omitted, empty and unavailable outcomes.
4. **Test what readers will see on one releasable identity** (B5, M2–M6, N2–N4). Fix the version and descriptor order. Enforce full-artifact safety, deterministic Node/D1 ordering and consumer contract tests. Freeze independent contextual judgments, publish misses and coverage by stratum, then repeat the item and end-to-end reviews. Require the agreed common-query targets on a fresh blind evaluation before claiming A+. Spend review time here before building extra infrastructure.

## What I could not verify

* I did not build A, B or C, simulate Jesse's decisions or infer a future success percentage. I made no source edits, merges, pushes, workflow runs, app changes or deployments. I did not run the full gauntlet or sign, mint, prune or rebuild a fixture. Current branch protection, PR #82's live state, source availability, approval digests and the reported G2/G8 headline remain unverified here.
* I could not independently replay every historical measurement, unpublished critic simulation or external handoff file. P:86–91,837–840 refers to material outside the tracked audit paths. December quotation scores, pruning parity, omitted-edition rights and coverage, the 1,000-topic and hidden-set judgments, reader demand, app deployment state, timing and review-hour estimates are not remeasurements. The correction ledger is confined to claims I could check or contradict. I have not certified every inherited line in the September and December specifications.
* The app evidence is pinned source inspection. There was no phone, browser, hosted Worker, local D1, live cache, account policy, native translation, cross-runtime or production rollback test. No alternate-edition indexes were available in v0.14.0. The absence and precedence criticisms follow from the proposed contract and the measured WEB behavior. They are not observations on a future four-edition engine.
* Installation initially failed on certificate validation. The process-scoped system trust retry succeeded. The database hash was unchanged at the end and the isolated worktree remained clean. Only the requested dependency/build artifacts, temporary audit material and this report were created.
