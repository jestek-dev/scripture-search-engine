# Source fusion and evaluation without click data (for a deterministic, curated passage search engine)

Research date: 9 December 2026.

**Read this first — verification status.** The session's shared web-fetch budget ran out part-way through. Every bullet under "Cited Findings" was read from the linked page in this session unless it is tagged **[located, not read]**, which means the search confirmed that the source exists at that URL but its text was not opened; such bullets state only what the title itself says. Anything I know only from memory and could not open is listed under "Gaps" and labelled "recalled, unverified" — the report writer should treat those as leads to check, not as facts.

Evidence-strength labels used below: **Strong** = replicated experimental result on shared test collections; **Moderate** = single study or narrow data; **Opinion** = argument or practitioner guidance without controlled evidence.

---

## 1. Data fusion: does agreement between independent rankers/indexers predict relevance, and what are the limits?

### Takeaway
Agreement is a real but modest signal: on TREC data, different systems share most of their relevant documents and far fewer of their non-relevant ones, and rewarding multi-source agreement (CombMNZ, RRF) gives small, fairly consistent gains. The gains come from sources that err differently; fusing near-duplicates of one another gives nothing or a small loss, so a count of agreeing sources is only meaningful after derivative sources are collapsed or discounted.

### Cited Findings

**Lee 1997 (SIGIR), "Analyses of Multiple Evidence Combination" — Moderate (six TREC-3 runs, 50 queries)**
- Pairs of TREC-3 runs shared 74.6%–82.5% of their relevant documents (R_overlap 0.7457–0.8253) but only 29.4%–43.6% of their non-relevant ones (N_overlap 0.2936–0.4360). Lee calls this the "unequal overlap property" — [Lee 1997, UMass CIIR copy](https://ciir-publications.cs.umass.edu/pub/web/getpdf.php?id=63)
- CombMNZ (sum of scores multiplied by the number of runs that retrieved the document) "always works slightly better than CombSUM": average precision 0.3430 vs 0.3398 for pairs and 0.3991 vs 0.3972 for six-way fusion. The difference is about 0.5–1% (percentages calculated from the paper's tables, not stated in it) — [Lee 1997](https://ciir-publications.cs.umass.edu/pub/web/getpdf.php?id=63)
- Fusing more runs helped: average CombMNZ precision rose from 0.3430 (2-way) to 0.3991 (6-way), against a single-run average of 0.2884 (about 38% higher, calculated) — [Lee 1997](https://ciir-publications.cs.umass.edu/pub/web/getpdf.php?id=63)
- On Fox & Shaw's earlier data, CombSUM reached 0.3340 against 0.2995 for the best single run (about 11.5% higher, calculated) — [Lee 1997](https://ciir-publications.cs.umass.edu/pub/web/getpdf.php?id=63)
- Scores were slightly better than ranks as fusion input overall, but ranks won in four of six pairs where the runs had very different score distributions — [Lee 1997](https://ciir-publications.cs.umass.edu/pub/web/getpdf.php?id=63)

**Chorus / skimming / dark horse effects — Opinion (hypotheses) plus Moderate (Vogt's TREC-5 analysis)**
- Chorus effect: when several approaches agree an item is relevant, "this tends to be stronger evidence for relevance than a single approach doing so." Skimming effect: approaches that represent documents differently retrieve different relevant items, so taking the top of each helps. Dark horse effect: one approach may be unusually accurate (or inaccurate) for some items on a given query. The textbook attributes all three to Diamond (personal communication) — [Belew, Finding Out About, §7.4.4](https://cseweb.ucsd.edu/~rik/foa/l2h/foa-7-4-4.html)
- Vogt analysed linear combinations for all 61 systems submitted to TREC-5 and concluded that two systems combine best when they share a large overlap of relevant documents and their non-relevant documents are nearly disjoint; linear combination mainly supports the chorus effect — [Belew, Finding Out About, §7.4.4](https://cseweb.ucsd.edu/~rik/foa/l2h/foa-7-4-4.html)
- Chorus and dark horse pull in opposite directions: a pure vote count rewards agreement and suppresses the single source that is uniquely right — [Belew, Finding Out About, §7.4.4](https://cseweb.ucsd.edu/~rik/foa/l2h/foa-7-4-4.html) (the tension is my reading of the three definitions; see Inferences)

**Reciprocal Rank Fusion — Strong within TREC/LETOR, effect size small**
- RRF scores a document as the sum over rankings of 1/(k + rank), with k = 60 fixed in a pilot and not retuned. MAP was nearly flat for k between 10 and 100 — [Cormack, Clarke & Büttcher, SIGIR 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- MAP, RRF vs best individual vs Condorcet vs CombMNZ: Robust 2004 .3686 / .3586 / .3652 / .3575; TREC-3 .4350 / .4226 / .4256 / .4381; TREC-5 .3394 / .3165 / .3213 / .3237; TREC-9 .2830 / .3519 (a human-in-the-loop run; best automatic was .2801) / .2750 / .2671 — [Cormack et al. 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- RRF beat Condorcet in 7 of 7 non-pilot comparisons (p ≈ 0.008) and CombMNZ in 6 of 7 (p ≈ 0.04); average advantage roughly 4–5%. On LETOR 3 RRF scored 0.6051 against CombMNZ 0.6107 (not significant, p ≈ 0.2), so RRF is not uniformly better than CombMNZ — [Cormack et al. 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- "The constant k mitigates the impact of high rankings by outlier systems." The authors conjecture RRF beats Condorcet because a few systems ranking a document highly can lift it, whereas a majority vote lets many weak preferences override strong ones — [Cormack et al. 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)

**Limits: non-independent sources — Moderate**
- Beitzel et al. (SAC 2003) tested Lee's overlap hypothesis and concluded "Lee's assumption does not hold true": gains did not rise with the relevant-minus-non-relevant overlap gap — [Beitzel et al. 2003](https://ir.cs.georgetown.edu/downloads/SAC03.pdf)
- Fusing three ranking strategies inside one system (same index, same parsing) gave no gain and losses of about 0.7% to 9.5% in most years; overlap between those result sets was 59–63% — [Beitzel et al. 2003](https://ir.cs.georgetown.edu/downloads/SAC03.pdf)
- Fusing the best TREC systems (different in every component; overlap about 30–43%) gave gains of about 2.9–12.3% — [Beitzel et al. 2003](https://ir.cs.georgetown.edu/downloads/SAC03.pdf)
- Their stated condition for improvement: "there must be a large percentage of unique relevant documents added to the fused set as highly ranked results"; "fusing result sets with high overlap are far less likely to yield a large improvement" — [Beitzel et al. 2003](https://ir.cs.georgetown.edu/downloads/SAC03.pdf)
- Citation note: Beitzel et al. cite Lee's paper as 1995; the paper titled "Analyses of Multiple Evidence Combination" is SIGIR 1997 — [Beitzel et al. 2003](https://ir.cs.georgetown.edu/downloads/SAC03.pdf); [Lee 1997](https://ciir-publications.cs.umass.edu/pub/web/getpdf.php?id=63)
- **[located, not read]** A database-integration paper addresses exactly the copied-source problem: Dong, Berti-Equille & Srivastava, "Integrating conflicting data: the role of source dependence," VLDB 2009 — [author copy](https://lunadong.com/publication/dependence_vldb.pdf)

### Inferences
- For topic → passage lists, "number of sources naming this passage" is a chorus-effect signal. The literature supports using it, with two cautions: the measured lift is single-digit to low-double-digit percent, not transformative; and it only works when sources make different mistakes.
- Topical concordances are frequently not independent (later reference works draw on earlier ones). The Beitzel result is the closest analogue: same underlying evidence re-ranked gives no fusion gain. The practical consequence is to count independent *lineages*, not titles — e.g. treat a derivative work's agreement with its parent as zero or fractional extra evidence, and only its *additions* as new evidence.
- CombMNZ-style multiplication by source count versus plain sum made about 1% difference in Lee's data. The choice of formula matters much less than which sources are admitted and whether they are independent.
- RRF's design lesson transfers even without ranked inputs: a bounded per-source contribution stops one very long or eccentric source dominating.
- A pure vote count will bury the dark-horse case — a passage named by only one careful source that is exactly on topic. This argues for agreement as a boost, never as a filter, and for recording provenance so the single-source case stays explainable.

### Gaps
- Fox & Shaw 1994 ("Combination of Multiple Searches", TREC-2) was not opened; its results are reported here only as re-analysed by Lee. Vogt & Cottrell 1999 ("Fusion via a linear combination of scores", Information Retrieval 1(3)) was not opened; the Belew textbook cites Vogt's 1998 work and attributes the three effects to Diamond, not to Vogt & Cottrell.
- Dong et al. 2009 was not read. Recalled, unverified: the paper argues that sharing *false* values is much stronger evidence of copying than sharing true ones, and discounts copiers' votes accordingly. For concordances the analogue would be shared idiosyncratic or erroneous references as a copying fingerprint. Needs checking before use.
- No study was found that measures fusion of *human-edited topical lists* specifically; all fusion evidence here is from automatic rankers on news/web test collections. Transfer to curated Bible topic lists is by analogy.
- No published measurement was found of how much the well-known public-domain topical Bibles overlap or derive from one another. This would have to be measured on the project's own data (pairwise Jaccard per topic; shared rare references).

---

## 2. Inter-indexer consistency and crowd agreement as a relevance signal

### Takeaway
Trained human indexers assigning topics to the same item agree far less than intuition suggests — typically somewhere between 10% and 80% depending on the study, with many results in the 25–60% band — and the terms they do agree on tend to be the central ones. That makes multi-source agreement a reasonable proxy for centrality, but also means disagreement is normal and a single-source assignment is not evidence of error.

### Cited Findings

**Leonard 1977 review of 1954–1975 studies — Moderate (many small, heterogeneous studies)**
- Consistency scores recomputed by Hooper across studies ran from about 10% to 80% — [Leonard 1977, Univ. of Illinois Occasional Paper 131](https://www.ideals.illinois.edu/items/4065/bitstreams/14485/data.pdf)
- Individual studies: Rodgers (1961) pairs 0–60%, mean 24%; Lancaster (1968) per-article 12.8–63.7%, mean 34.4%; Bryant, King & Terragno (1963) 66.5% overall; Painter (1963) 40–70% after recalculation; Harris et al. (1966) 12–26% exact match, rising to about 42–48% when hierarchically related terms counted as matches — [Leonard 1977](https://www.ideals.illinois.edu/items/4065/bitstreams/14485/data.pdf)
- Zunde & Dexter (1969): 35% unweighted but 59% when terms were weighted, for one document — i.e. agreement is much higher on the terms that carry more weight — [Leonard 1977](https://www.ideals.illinois.edu/items/4065/bitstreams/14485/data.pdf)
- Controlled vocabulary raises consistency: Korotkin & Oliver (1964) found a descriptor list raised scores from about 36–39% to 53–54%; Tinker (1966) found a "marked increase" with a 100-descriptor list — [Leonard 1977](https://www.ideals.illinois.edu/items/4065/bitstreams/14485/data.pdf)
- Experience helps a little: Jacoby & Slamecka (1962) 16.3% matched terms for experienced indexers vs 12.6% for beginners; Bryant et al. found experience not statistically significant. Longer documents showed lower consistency (Rodgers) — [Leonard 1977](https://www.ideals.illinois.edu/items/4065/bitstreams/14485/data.pdf)
- Link to retrieval: Leonard's own 1975 study found "a definite trend toward a moderate to strong positive association" between consistency and recall, with no clear trend for precision, and cautioned that "considerably more research is needed." St. Laurent's counter-view: "retrieval effectiveness, not consistency, is the most important consideration" — [Leonard 1977](https://www.ideals.illinois.edu/items/4065/bitstreams/14485/data.pdf)

**Funk & Reid 1983, MEDLINE — Moderate to strong (large professional sample)**
- 760 articles from 42 journal issues were each indexed twice by NLM; consistency was computed with Hooper's measure — [Funk & Reid 1983, Bull Med Libr Assoc](https://pmc.ncbi.nlm.nih.gov/articles/PMC227138)
- Checktags were the most consistent category; main headings and subheadings for *central concepts* were more consistent than those for peripheral points; adding a subheading to a main heading lowered consistency — [Funk & Reid 1983](https://pmc.ncbi.nlm.nih.gov/articles/PMC227138)
- Journal priority, language and article length did not affect consistency in this study (contrast Rodgers above) — [Funk & Reid 1983](https://pmc.ncbi.nlm.nih.gov/articles/PMC227138)

**Folksonomy / crowd tagging — Moderate**
- Golder & Huberman found that the relative proportions of tags applied to a given URL become stable over time, and attributed this to imitation of earlier taggers and to shared knowledge — [Golder & Huberman, arXiv cs/0508082](https://arxiv.org/abs/cs/0508082)

**Crowd votes on Bible data**
- **[located, not read]** OpenBible.info publishes a cross-reference dataset with user votes; a third-party visualisation describes it as about 340,000 cross-references — [OpenBible cross-references](https://www.openbible.info/labs/cross-references/); [viz.bible gallery](https://viz.bible/340,000-bible-cross-references-gallery/)

### Inferences
- Agreement tracks centrality: Funk & Reid's central-vs-peripheral result and Zunde & Dexter's weighted-vs-unweighted result point the same way. A passage that several independent editors file under a topic is more likely the topic's core text than one filed by a single editor. This is the best direct support found for using source count as a graded-relevance signal.
- The same evidence caps how much to read into a *missing* vote. If two trained indexers agree on only a third to a half of terms, then most correct topic assignments will be made by only one of two editors. Single-source entries should be ranked lower, not discarded.
- Granularity affects apparent agreement. Harris et al.'s jump from 12–26% to 42–48% when near-matches counted mirrors the verse-vs-pericope problem: two editors citing John 3:16 and John 3:16–18 agree in substance. Agreement should be computed after normalising overlapping ranges, or the source count will be understated.
- Golder & Huberman's "imitation" mechanism is a warning: stable crowd proportions partly reflect people copying what is already shown. Vote totals from an open site carry a rich-get-richer component and are not independent observations.

### Gaps
- Funk & Reid's exact percentages were not in the text retrieved. Recalled, unverified: roughly 61% for central-concept main headings, about 75% for checktags, and about 34% for main-heading/subheading combinations. Check the PMC full text before quoting.
- The commonly quoted threshold that tag proportions stabilise after about 100 bookmarks is recalled, unverified; the abstract confirms stability but not the number.
- OpenBible's topical-Bible voting mechanics (how topics were seeded, vote counts, moderation) could not be read — the site redirected and the fetch budget then ran out. Recalled, unverified: topics were seeded from search queries and each verse carries a helpful/not-helpful vote tally. No independent study of the quality of those votes was found.
- No inter-indexer consistency study specific to Bible topical indexing was found.

---

## 3. Converting curated lists into graded relevance

### Takeaway
I found no study that validates a specific recipe for turning editorial topic lists into graded relevance; the defensible approach is to treat each candidate signal (source count, heading specificity, sub-heading type, list position) as a hypothesis and test it against human-judged queries. The fusion and indexing literature supports source count and centrality; the rest is by analogy.

### Cited Findings
- Agreement count as a multiplier is the CombMNZ idea, and it gave a small consistent gain over plain summation (about 0.5–1%) — [Lee 1997](https://ciir-publications.cs.umass.edu/pub/web/getpdf.php?id=63)
- A bounded, rank-discounted contribution per source (1/(k + rank)) is robust to outlier sources and insensitive to the exact constant — [Cormack et al. 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- Rank-based fusion beats score-based fusion when sources have very different score distributions — relevant when sources differ wildly in list length or ordering convention — [Lee 1997](https://ciir-publications.cs.umass.edu/pub/web/getpdf.php?id=63)
- Indexers agree more on central concepts than on peripheral ones, and more specific heading/subheading combinations are assigned less consistently than bare headings — [Funk & Reid 1983](https://pmc.ncbi.nlm.nih.gov/articles/PMC227138)
- Counting hierarchically related terms as matches roughly doubled measured agreement (12–26% to 42–48%) — [Leonard 1977, reporting Harris et al. 1966](https://www.ideals.illinois.edu/items/4065/bitstreams/14485/data.pdf)
- Practitioner caution on graded scales: graded judgments are more informative than binary but reviewers apply scales inconsistently and small grade changes move metrics more than intended — [Elastic Search Labs, 11 Dec 2025](https://www.elastic.co/search-labs/blog/judgment-lists-search-query-relevance-elasticsearch)
- **[located, not read]** Query-independent evidence can be folded into a ranking function as a separately weighted static feature: Craswell, Robertson, Zaragoza & Taylor, "Relevance weighting for query independent evidence," SIGIR 2005 — [Microsoft Research](https://microsoft.com/en-us/research/?p=148032)

### Inferences
- **Source count:** supported (sections 1–2), after de-duplicating derivative sources and normalising overlapping ranges.
- **Heading specificity (IDF-like):** a passage filed under hundreds of topics is weak evidence for any one of them, by the same logic that makes a common word a weak query term. This is a reasonable design by analogy to IDF and to hub-penalising link analysis; no direct experimental support for topic–passage lists was found. It also interacts with source size: an exhaustive concordance will look "low-IDF" everywhere, so normalise per source before combining.
- **Sub-heading type:** Funk & Reid's finding that subheading combinations are less consistently assigned suggests fine-grained sub-heading labels are noisier than top-level topic membership. Using a "definition/statement" versus "example/instance" distinction as a grade is plausible but untested; it should be a small, measured adjustment.
- **List position:** many reference works order entries canonically (Genesis to Revelation), not by importance. Position is only a relevance signal for sources known to be editorially ranked. Applying a rank discount to a canonically ordered list would inject a systematic Old-Testament-first bias.
- **Range handling:** choose one canonical unit for agreement counting (verse-level membership with range provenance retained is the lossless option), because mixed granularity understates agreement.
- **Graph methods (HITS/PageRank on the topic–passage bipartite graph):** these reward passages attached to many well-connected topics, which is the popularity effect discussed in section 4. They suit a query-independent prior, not a per-topic fit score.

### Gaps
- Kleinberg's HITS, PageRank on bipartite graphs, and TF-IDF over topic assignments were not researched in this session; everything said about them above is inference, not cited finding.
- No source was found that evaluates "definition vs exemplified" sub-headings, list position in concordances, or verse-vs-pericope granularity as relevance signals. These are open empirical questions for the project's own gauntlet.

---

## 4. Popularity priors without click logs

### Takeaway
Public popularity data for Bible verses exists and is heavily concentrated on a few comfort passages, which is exactly the shape that makes a popularity prior dangerous: it would push the same famous verses toward the top of unrelated topics. The web-search literature documents the rich-get-richer effect of popularity ranking; use any such prior as a weak tie-breaker and measure its effect on topical precision.

### Cited Findings

**Risk of popularity ranking — Moderate (observational data plus an analytical model)**
- In two crawls of 154 sites about seven months apart, the top 20% of pages by in-links gained more than 70% of all new links (about 8 million); the bottom 60% gained virtually none — [Cho & Roy, WWW 2004](https://archives.iw3c2.org/www2004/proceedings/docs/1p20.pdf)
- Their model predicts a new page takes about 66 times longer to become popular when users find pages through popularity-ranked search than under random surfing (the introduction says 60 times; section 5 and the conclusions say 66). This is a model output under stated assumptions, not a measurement — [Cho & Roy 2004](https://archives.iw3c2.org/www2004/proceedings/docs/1p20.pdf)
- **[located, not read]** A counter-position exists: Fortunato et al., "The egalitarian effect of search engines" — [arXiv cs/0511005](https://arxiv.org/pdf/cs/0511005)

**Bible verse popularity data (2025) — reported by the publishers, via press**
- YouVersion's most-engaged verse for 2025 was Isaiah 41:10, its fourth time at number one in six years; Jeremiah 29:11 and Romans 12:2 were also near the top — [Religion Unplugged, 9 Dec 2025](https://religionunplugged.com/news/2025/12/9/here-are-the-most-read-bible-verses-of-2025)
- Bible Gateway's 2025 top 100: Psalm 23:4 first, followed by the other verses of Psalm 23; the top 23 places were nearly all from Psalms 23 and 91; Jeremiah 29:11 seventh; John 3:16 down to 24th; Isaiah 41:10 26th; 51 Old Testament and 49 New Testament verses — [Religion Unplugged, 9 Dec 2025](https://religionunplugged.com/news/2025/12/9/here-are-the-most-read-bible-verses-of-2025)
- Scale: YouVersion reports about one billion installs and a single-day record of 19 million app opens in November 2025 — [Religion Unplugged, 9 Dec 2025](https://religionunplugged.com/news/2025/12/9/here-are-the-most-read-bible-verses-of-2025)

**Cross-reference in-degree**
- **[located, not read]** A public cross-reference dataset of about 340,000 links with votes is available as a possible in-degree source — [OpenBible cross-references](https://www.openbible.info/labs/cross-references/); [viz.bible](https://viz.bible/340,000-bible-cross-references-gallery/)

### Inferences
- The two publishers disagree on the top verse (Isaiah 41:10 vs Psalm 23:4) and John 3:16 sits at 24th on one list. "Most popular verse" depends on the platform and the behaviour measured (shares, highlights, page views), so no single list is a neutral prior.
- With 23 of the top 23 places taken by two psalms, a popularity prior is close to a "boost Psalms 23 and 91" rule. On a thematic query that those psalms touch only loosely, the prior would lift them over better-fitting but less famous passages — the burying risk the question asks about. The Cho & Roy result is the general form of this.
- Safer uses: (a) tie-break only among passages already at the same curated-fit grade; (b) cap the prior so it can never cross a grade boundary; (c) report, per release, how many golden queries had a top-k change attributable to the prior.
- Cross-reference in-degree measures how connected a verse is in a 19th-century reference apparatus, which correlates with doctrinal centrality rather than modern reader popularity. It is a different prior from app engagement and may be less skewed toward comfort verses — untested.

### Gaps
- This year's (2026) YouVersion and Bible Gateway year-end lists were not found; the latest verified data is for 2025. YouVersion typically announces in early December, so a 2026 list may exist by now.
- No verified source was obtained for the effect size of static priors in web ranking (Craswell et al. 2005 and the original PageRank paper were not read).
- No study was found measuring whether a popularity prior helps or harms topical Bible search specifically.
- The provenance, licence and exact size of the OpenBible cross-reference data were not confirmed in this session. Recalled, unverified: it derives largely from the Treasury of Scripture Knowledge and is offered under a Creative Commons Attribution licence — check before relying on it.
- No source was found for citation frequency of verses in sermons, commentaries or hymnals.

---

## 5. Evaluation without clicks

### Takeaway
The standard answer is a Cranfield-style test collection: a fixed set of queries, graded human judgments, and rank metrics. The best-evidenced rule of thumb is at least 25 queries and preferably 50 for stable comparisons, with shallow precision-style metrics needing considerably more; Google's own process shows that even a company with click data relies on human raters applying a written scale.

### Cited Findings

**How many queries, which metrics — Strong (TREC re-sampling studies)**
- Buckley & Voorhees (SIGIR 2000): at least 25 queries are needed for a good experiment and 50 is better. Precision at 30 documents has about twice the average error rate of Average Precision. Researchers relying on precision at 10 will need "many more than 50 queries" or must require a very large score difference before concluding two methods differ — [NIST publication page](https://www.nist.gov/publications/evaluating-evaluation-measure-stability)
- **[located, not read]** Voorhees & Buckley, "The effect of topic set size on retrieval experiment error" — [NIST](https://nist.gov/publications/effect-topic-set-size-retrieval-experiment-error)
- **[located, not read]** Voorhees, "Variations in relevance judgments and the measurement of retrieval effectiveness" (SIGIR 1998) — [NIST](https://nist.gov/publications/variations-relevance-judgments-and-measurement-retrieval-effectiveness)
- **[located, not read]** Sanderson, "Test Collection Based Evaluation of Information Retrieval Systems," Foundations and Trends in IR 4(4), 2010 — [now publishers](https://nowpublishers.com/article/Details/INR-009)

**Inter-assessor agreement — Moderate (figures as collected by Thomas et al.)**
- Reported human–human agreement on relevance labels: second assessors on TREC ad hoc κ = 0.52 (Cormack et al. 1998); crowd workers κ 0.24–0.52 and controlled lab workers κ 0.58 (Damessie et al. 2017); other studies 0.41–0.56 — [Thomas et al., arXiv 2309.10621](https://arxiv.org/html/2309.10621v3)

**How Google evaluates without relying on clicks alone — primary source, descriptive**
- Google uses about 16,000 external Search Quality Raters (roughly 7,000 North America, 4,000 EMEA, 4,000 APAC, 1,000 LATAM) — [Google, Search Quality Rater Guidelines: An Overview, Nov 2023](https://services.google.com/fh/files/misc/hsw-sqrg.pdf)
- Ratings do not directly affect ranking; they are aggregated to measure how well the algorithms perform — [Google overview, Nov 2023](https://services.google.com/fh/files/misc/hsw-sqrg.pdf)
- Needs Met scale: Fully Meets (reserved for queries with one specific intended result), Highly Meets, Moderately Meets, Slightly Meets, Fails to Meet (e.g. off-topic) — [Google overview, Nov 2023](https://services.google.com/fh/files/misc/hsw-sqrg.pdf)
- A separate Page Quality scale runs Lowest to Highest; "Lowest" covers untrustworthy, deceptive or harmful pages. YMYL ("Your Money or Your Life") topics — those that could significantly affect health, financial stability, safety or societal well-being — get very high quality standards — [Google overview, Nov 2023](https://services.google.com/fh/files/misc/hsw-sqrg.pdf)
- Side-by-side experiments: raters see two result sets, one with the proposed change and one without, and say which they prefer and why. Google reports more than 4,725 search improvements in 2022 — [Google overview, Nov 2023](https://services.google.com/fh/files/misc/hsw-sqrg.pdf)
- **[located, not read]** The full guidelines were updated in 2025 with AI Overview examples and revised YMYL definitions — [Search Engine Land](https://searchengineland.com/google-updates-search-quality-raters-guidelines-adding-ai-overview-examples-ymyl-definitions-461908); [full guidelines PDF](https://www.google.com/insidesearch/howsearchworks/assets/searchqualityevaluatorguidelines.pdf?hl=de)

**Practitioner "golden query" / judgment-list practice — Opinion**
- A judgment list is a fixed set of queries paired with the documents that should appear; it is run before and after each change (synonym, analyzer, configuration) with several metrics (precision, recall, DCG, MRR), ideally in the development pipeline. The article suggests starting with as few as 5–10 critical queries plus current zero-result queries — [Elastic Search Labs, 11 Dec 2025](https://www.elastic.co/search-labs/blog/judgment-lists-search-query-relevance-elasticsearch)
- Improving one metric (e.g. recall) can hurt another, so several should be tracked — [Elastic Search Labs](https://www.elastic.co/search-labs/blog/judgment-lists-search-query-relevance-elasticsearch)

### Inferences
- The vendor advice (5–10 queries) and the research evidence (25 minimum, 50 better, more for top-of-list metrics) conflict. For a regression *smoke test*, 5–10 is fine; for deciding whether a ranking change is an improvement, the Buckley & Voorhees numbers apply. A search product whose users look at the first handful of results is in the "precision at 10" regime, which is the least stable — so plan for well over 50 judged queries, or demand large differences.
- Two separate query sets serve two separate jobs: a visible golden set that acts as a regression suite, and a held-out set, never inspected while tuning, that estimates true quality. Tuning weights against the only set available will overfit it.
- A human–human κ around 0.5 means the judging itself is noisy. Thresholds in a budget file should not be tighter than the disagreement between two human judges on the same query; measuring that disagreement on a sample is a prerequisite for setting them.
- Google's separation of "does this meet the need" from "is this page trustworthy/harmful" maps onto a two-axis rubric: topical fit of the passage, and a separate safety/appropriateness check for sensitive queries. Fully Meets is reserved for single-answer queries; the analogue is a reference lookup (the user typed a verse reference), not a thematic query.
- For crisis-type queries (self-harm, abuse, acute grief), the YMYL principle is that a wrong or careless top result has a real cost. That justifies a dedicated, human-reviewed fixture set for those queries with stricter acceptance than the general set.

### Gaps
- Whether the full rater guidelines contain a specific worked example for suicide or self-harm queries was not confirmed: the Google overview read here does not mention them, and the full PDF was not opened. Do not state that the guidelines prescribe a particular treatment of such queries without checking the PDF.
- Voorhees 1998 was not opened. Recalled, unverified: assessors' relevant sets overlapped only about 40–50%, yet system rankings under different assessors' judgments correlated at Kendall τ of about 0.94 — i.e. judge disagreement changes absolute scores much more than it changes which system wins.
- Sanderson 2010 and Zobel 1998 (pooling reliability) were not opened; nothing specific is cited from them. Pooling depth and bias from unjudged documents are therefore not covered here.
- The exact error-rate figures and difference thresholds from Buckley & Voorhees 2000 and Voorhees & Buckley 2002 were not retrieved (only the abstract-level claims).
- No source was found on evaluation for a corpus as small and fixed as the Bible (about 31,000 verses), where exhaustive judging per query may be feasible and pooling unnecessary.

---

## 6. Safe expansion and guardrails for curated rules and synonyms

### Takeaway
I found little rigorous published evidence on offline guardrails for curated rules; what exists is practitioner guidance to run a fixed judged query set before and after every change. The stronger evidence comes indirectly from the fusion and evaluation literature: changes should be measured on many queries, and "no change on the golden set" is not the same as "no change".

### Cited Findings
- Recommended practice is to validate every synonym, analyzer or configuration change automatically against a judgment list before deployment, tracking several metrics because gains in one can hide losses in another — [Elastic Search Labs, 11 Dec 2025](https://www.elastic.co/search-labs/blog/judgment-lists-search-query-relevance-elasticsearch)
- Google evaluates proposed changes by side-by-side rater comparison of results with and without the change, and starts live experiments at 0.1% of users or fewer — [Google overview, Nov 2023](https://services.google.com/fh/files/misc/hsw-sqrg.pdf)
- Small query samples cannot support fine distinctions: with shallow metrics, more than 50 queries or very large differences are needed — [Buckley & Voorhees 2000](https://www.nist.gov/publications/evaluating-evaluation-measure-stability)
- **[located, not read]** Google holds patents titled "Synonym identification based on search quality," indicating synonym candidates are accepted or rejected on measured quality impact rather than on linguistic plausibility — [US 8,762,389](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8762389)

### Inferences
- Because the engine is deterministic and the corpus is fixed, a complete "blast radius" diff is cheap: run a large unjudged query set (thousands of queries) through the old and new builds and report the share of queries whose top-k changed, and by how much (e.g. rank-biased overlap). This needs no judgments. Judged golden queries then explain whether the changes are good; the diff tells you where to look. This is an inference from determinism, not a cited practice.
- Classify every changed query as intended (the fixture the addition was written for), collateral-judged (another golden query moved) or collateral-unjudged (moved, no judgment). A rule whose collateral-unjudged footprint is large relative to its intended footprint is the dangerous kind, whatever the golden metrics say.
- Short, ambiguous queries are where a synonym does most damage, because one added sense can replace the whole result list. A precision-first policy follows: one-directional expansions (specific to general, not the reverse), a minimum-evidence threshold before a curated association can outrank a literal match, and an explicit deny list for known bad pairs.
- A check that could not run must not be reported as passing. A blast-radius diff with an empty query set, or a golden metric over zero judged queries, is "not applicable", not "no regressions".

### Gaps
- No peer-reviewed study was found on offline query-impact ("blast radius") analysis for synonym or curated-rule changes; the terms appear in practitioner writing only. The approach above is reasoned, not evidenced.
- The Google synonym patents were not read; the one-line characterisation rests on the title alone.
- Interleaving and A/B literature was deliberately not covered (not available to the project).
- No source was found on ambiguity handling for short queries in scripture or reference search specifically.

---

## 7. LLMs offline for candidate judgments and synthetic queries

### Takeaway
LLM relevance labels can match or exceed crowd-worker agreement with expert labels and are a legitimate way to draft judgments cheaply, but they cannot be the gold standard: agreement collapses exactly where it matters (among the best systems), results swing widely with prompt wording, and any system that uses a similar model is graded generously. Use them to propose, and have humans decide.

### Cited Findings

**For — Thomas, Spielman, Craswell & Mitra (Microsoft), 2023/2024 — Moderate (one model family, one collection, plus production use)**
- On TREC Robust 2004, GPT-4 labels at temperature zero agreed with TREC assessors at Cohen's κ between 0.20 and 0.64 depending on the prompt (one sentence in the paper gives 0.62 as the top value) — [Thomas et al., arXiv 2309.10621v3](https://arxiv.org/html/2309.10621v3)
- Six of 32 prompt variants exceeded the 0.58 achieved by controlled lab workers; only three fell below the crowd-worker floor of 0.24 — [Thomas et al.](https://arxiv.org/html/2309.10621v3)
- Prompt design dominated: asking for separate aspect scores (topicality, trust) raised κ from 0.38 to 0.60; a role statement alone lowered it to 0.32; simulating multiple judges alone lowered it to 0.22 — [Thomas et al.](https://arxiv.org/html/2309.10621v3)
- Authors' cautions: "We need to be accordingly careful interpreting any claim based on a single prompt"; the unpredictability "reinforces the need for high-quality 'gold' labels" — [Thomas et al.](https://arxiv.org/html/2309.10621v3)

**Against — Soboroff (NIST), 2024/2025 — Opinion, by a TREC organiser**
- "No system can outperform the evaluation's answer key": a system better than the judging model retrieves relevant items the model did not mark and is scored as worse — [Soboroff, "Don't Use LLMs to Make Relevance Judgments", arXiv 2409.15133v2](https://arxiv.org/html/2409.15133v2)
- Circularity: "The model used to create relevance judgments is certainly also used as part of the systems being measured" — [Soboroff](https://arxiv.org/html/2409.15133v2)
- Uses he accepts: LLMs inside a human assessment process, as noisy training data, and as quality control that flags likely assessor mistakes — [Soboroff](https://arxiv.org/html/2409.15133v2)

**Against — Clarke & Dietz, Dec 2024 — Moderate (re-analysis of TREC 2024 RAG data)**
- The TREC 2024 RAG track organisers reported Kendall τ = 0.89 between system rankings under automatic (UMBRELA) and manual judgments across 75 runs and concluded automatic judgments "can replace fully manual judgments" — [Clarke & Dietz, arXiv 2412.17156v2](https://arxiv.org/html/2412.17156v2)
- Re-analysis: τ ≈ 0.84–0.85 for the top 60 systems (about 8% of pairs swapped), 0.56 for the top 15 (21% swapped) and 0.51 for the top 20 (24% swapped). Only 27 queries had manual judgments — [Clarke & Dietz](https://arxiv.org/html/2412.17156v2)
- A run deliberately built to please the LLM judge ranked 5th under automatic assessment and 28th under manual — [Clarke & Dietz](https://arxiv.org/html/2412.17156v2)
- When the judging model was also applied as a final re-ranker, twelve systems scored above 0.95 nDCG under the LLM judge but only 0.68–0.72 under human judgments; the authors call this "an invalid circular experimental evaluation" — [Clarke & Dietz](https://arxiv.org/html/2412.17156v2)
- They cite evidence that LLM judges favour LLM-generated text and LLM-based rankers — [Clarke & Dietz](https://arxiv.org/html/2412.17156v2)

### Inferences
- The circularity risk applies directly to an offline-AI-assisted curated index: if a model proposes topic–passage associations and a similar model then judges whether those associations are relevant, the evaluation will approve them. Candidate generation and judging must be separated — different evidence, and a human as final arbiter on anything that gates a merge.
- The runtime being non-AI does not remove the problem; it moves it into the dataset. The judge model's blind spots become the index's blind spots, and no LLM-judged metric will show it.
- A workable division of labour supported by both camps: the LLM drafts labels and flags disagreements with existing human labels; humans label a stratified sample blind; the measured LLM–human κ on that sample is reported alongside every LLM-assisted number; anything used as a hard gate is human-judged.
- Thomas et al.'s prompt sensitivity (κ from 0.20 to 0.64 from wording alone) means a prompt change is a change to the measuring instrument. Prompts used to draft judgments should be versioned and re-validated against the human sample when changed.
- Theological relevance is plausibly harder for a general model than news topicality, and none of the studies above cover it. The human-agreement rate should be measured on this domain rather than assumed from TREC.

### Gaps
- The Bing production-deployment section, cost figures and limitations section of Thomas et al. were beyond the portion of the page retrieved.
- The TREC 2024 RAG track organisers' own paper (Upadhyay et al.) was not read; its claim is reported as quoted by its critics.
- Nothing was retrieved on LLM-generated *synthetic queries* (as opposed to judgments); no evidence either way is offered here.
- No study was found of LLM relevance judging for scripture or other religious text.

---

## 8. Query-demand data without own logs

### Takeaway
I could verify very little here before the fetch budget ran out. What is confirmed: publisher year-end lists give verse-level (not query-level) demand, and Google announced an official Trends API in 2025. Treat external demand data as a way to choose which queries to write fixtures for, not as a ranking input.

### Cited Findings
- Publisher year-end lists reveal which passages readers engage with most (2025: Isaiah 41:10 on YouVersion; Psalm 23 and Psalm 91 dominating Bible Gateway's top 23) but the press coverage read contained no search-term data — [Religion Unplugged, 9 Dec 2025](https://religionunplugged.com/news/2025/12/9/here-are-the-most-read-bible-verses-of-2025)
- **[located, not read]** Google announced an official Google Trends API in alpha in July 2025 — [Google Search Central blog, July 2025](https://developers.google.com/search/blog/2025/07/trends-api)
- **[located, not read]** Google publishes an FAQ on how Trends data is sampled and scaled — [Google Trends Help](https://support.google.com/trends/answer/4365533)
- Practitioner advice for seeding a judgment list without logs: start from the queries most critical to the product and from queries that currently return nothing — [Elastic Search Labs, 11 Dec 2025](https://www.elastic.co/search-labs/blog/judgment-lists-search-query-relevance-elasticsearch)

### Inferences
- Verse-popularity lists indicate *needs* (fear, comfort, guidance, protection) from which topical queries can be written by hand, but they are not queries. Deriving a query set from them is an editorial step that should be reviewed like any other fixture.
- An official Trends API, if generally available, would be the terms-compliant route to relative interest in topic phrases, in preference to harvesting autocomplete or "people also ask" boxes.
- Demand data should decide where to spend judging effort (cover the head, then sample the tail), not how to rank. Feeding it into ranking reintroduces the popularity prior of section 4.

### Gaps
- Not verified: how Trends scales its values, the current status and access terms of the Trends API as of December 2026, and the exact wording of Google's terms on automated querying. Recalled, unverified: Trends values are relative, scaled 0–100 within the chosen time and region rather than absolute volumes; and Google's terms prohibit automated access to its services without permission, which would cover scraping autocomplete. Both need checking against the current documents.
- No source was read on Keyword Planner-style volume data or on third-party keyword tools.
- No public list of the most-searched Bible *topics* (as opposed to verses) was retrieved. Bible Gateway has published keyword-search rankings in past year-end posts (recalled, unverified), and OpenBible's topical index is reportedly seeded from real search queries (recalled, unverified) — both are worth a direct check.
