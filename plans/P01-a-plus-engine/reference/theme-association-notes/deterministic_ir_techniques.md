# Deterministic, inference-free IR techniques for vocabulary mismatch and thematic ranking (SQLite / Cloudflare D1)

Research date: 2026-12-09. Reading note for the report writer: every bullet under "Cited Findings" was read from the linked page in this session. Anything I know only from prior knowledge and could not open (the shared web-fetch budget ran out part-way through) is in "Gaps", labelled UNVERIFIED, so it is not mistaken for a checked fact. "Inferences" are my reasoning, not sourced claims.

## 1. Lucene/Elasticsearch/Solr practice: synonyms, index-time vs query-time expansion, curated ("pinned") results

### Takeaway
Production engines treat synonyms as a hand-maintained, reviewable rule list applied at query time by default, and treat curated results as an explicit override layer that sits above scoring (Solr calls it "editorial boosting" / "best bets"). Index-time expansion is recognised as faster at query time but it enlarges the index and distorts term statistics.

### Cited Findings
- Elastic's current guidance: "Use search-time synonyms in most use cases for their balance of overall performance and flexibility"; search-time rules can be updated "without reindexing documents". — [Elastic docs: Configure synonyms](https://www.elastic.co/docs/solutions/search/full-text/search-with-synonyms)
- Index-time synonyms "can increase indexing work and storage and affect the term statistics used for relevance scoring"; consider them "only for specific workloads where tests show that their benefits justify these trade-offs". — [Elastic docs: Configure synonyms](https://www.elastic.co/docs/solutions/search/full-text/search-with-synonyms)
- Two rule shapes: "Explicit mappings use `=>` to specify one-way replacements"; "Equivalent mappings use commas to group interchangeable terms". — [Elastic docs: Configure synonyms](https://www.elastic.co/docs/solutions/search/full-text/search-with-synonyms)
- `synonym_graph` "correctly handles multi-word synonyms" and "is designed for search-time use only"; the plain `synonym` filter (the one usable at index time) is "Not recommended if you need to use multi-word synonyms". — [Elastic docs: Configure synonyms](https://www.elastic.co/docs/solutions/search/full-text/search-with-synonyms)
- Index-time downsides stated by Elastic: "The index might get bigger, because all synonyms must be indexed"; "the statistics for less common words become skewed" because synonyms are counted too; "Synonym rules can't be changed for existing documents without reindexing". The only stated advantage is performance (expansion cost paid once). — [Elastic blog: Boosting the power of Elasticsearch with synonyms](https://www.elastic.co/blog/boosting-the-power-of-elasticsearch-with-synonyms)
- The same article warns, about grouping species under a common term, that "synonyms are not always the best choice" (it points to taxonomy handling instead). — [Elastic blog: Boosting the power of Elasticsearch with synonyms](https://www.elastic.co/blog/boosting-the-power-of-elasticsearch-with-synonyms)
- Operational limits of large rule sets: "Large sets of inline rules increase the size of the cluster state and can affect performance"; large synonym sets can trip a memory circuit breaker. — [Elastic docs: Configure synonyms](https://www.elastic.co/docs/solutions/search/full-text/search-with-synonyms)
- Solr Query Elevation Component lets you "configure the top results for a given query regardless of the normal Lucene scoring", also called "sponsored search", "editorial boosting" or "best bets". Rules live in `elevate.xml`: `<query text="...">` lists `<doc id="...">` entries; `exclude="true"` removes a doc for that query. — [Solr Reference Guide: Query Elevation Component](https://solr.apache.org/guide/query-elevation-component.html)
- Solr elevation match modes: default `match="exact"`; `match="subset"` fires when the query contains the listed terms in any order. `forceElevation` keeps elevated docs first even under another sort. The `[elevated]` transformer annotates each returned doc with whether it was elevated. — [Solr Reference Guide: Query Elevation Component](https://solr.apache.org/guide/query-elevation-component.html)
- Elasticsearch query rules (introduced 8.10) give "more control of results for targeted queries based on contextual information you provide"; first rule type was pinned. Criteria types: exact, fuzzy, prefix, suffix, contains, lt, lte, gt, gte, always; all criteria in a rule must match. "Pinned queries can only support up to 100 pinned documents." Pinned docs come first, organic results follow. — [Elastic blog: Introducing query rules in Elasticsearch 8.10](https://www.elastic.co/blog/introducing-query-rules-elasticsearch-8-10)
- Use cases Elastic cites for pinning: a product for a specific term, region-specific results for an ambiguous word ("football" US vs UK), organisational announcements. — [Elastic blog: Introducing query rules in Elasticsearch 8.10](https://www.elastic.co/blog/introducing-query-rules-elasticsearch-8-10)

### Inferences
- A curated topic→passage table is the same pattern as Solr elevation / ES pinned rules, with two differences worth keeping: (a) the industry versions key on the literal query string (exact / subset / contains), which is deterministic and auditable; (b) Solr exposes an `[elevated]` flag per result, i.e. the engine tells the caller that a result is editorial rather than scored. That maps directly onto an "explanation is part of the contract" requirement.
- For a static, versioned artifact the usual argument for query-time synonyms (no reindex on rule change) is weak, because the index is rebuilt per release anyway. The argument that survives is the statistics one: index-time expansion inflates document frequency of the expanded terms and so changes BM25 weights for unrelated queries. Query-time expansion through a term→concept table leaves corpus statistics untouched and keeps the "why" attributable to a named rule.
- One-way (`=>`) rules are the safer default for hyponym→hypernym or modern→archaic vocabulary (query "anxiety" → corpus "careful/anxious/troubled"), because two-way equivalence makes every query for the broad term inherit every narrow term.
- "subset"-style matching (rule fires when the query contains the trigger terms) is the scalable form for curated rules, but it is also where wrong-topic hijack enters: a trigger term inside a longer query with a different intent. Requiring all trigger terms, or the longest matching trigger to win, bounds this.

### Gaps
- I could not open Elastic's "Multi-Token Synonyms and Graph Queries" post (fetch budget exhausted), so the mechanics of multi-word synonym failure are UNVERIFIED here. From prior knowledge: Lucene's index does not store position length, so an index-time multi-word synonym is flattened ("sausagized") and phrase/proximity queries can match token sequences that never occurred; query-time graph expansion avoids it. The post exists at https://www.elastic.co/blog/multitoken-synonyms-and-graph-queries-in-elasticsearch but was not read.
- Not researched to source: BM25F field weighting, phrase/proximity boosts, `minimum_should_match`, Algolia Rules, Doug Turnbull / OpenSource Connections writing on synonym pitfalls. UNVERIFIED background: BM25F combines per-field term frequencies with field weights before saturation rather than summing per-field BM25 scores; `minimum_should_match` requires a fraction of optional clauses to match and is the standard guard against one expanded term carrying a result alone.
- The 8.10 post names only "pinned" rules; whether later versions add an exclude type was not confirmed.

## 2. Query expansion: thesauri, co-occurrence, WordNet, pseudo-relevance feedback, query drift

### Takeaway
The textbook position is that thesaurus-style expansion reliably raises recall and can lower precision, with ambiguity as the main failure; automatically generated synonym sets have been shown to degrade retrieval, while hand-chosen concepts help short, underspecified queries.

### Cited Findings
- Four sources of expansion vocabulary: controlled vocabulary (one canonical term per concept, e.g. library subject headings), manual thesaurus, automatically derived thesaurus (co-occurrence statistics), and query-log mining, which "requires a huge query volume, and is thus particularly appropriate to web search". — [IIR: Query expansion](https://nlp.stanford.edu/IR-book/html/htmledition/query-expansion-1.html)
- "The most common form of query expansion is global analysis, using some form of thesaurus"; "Use of query expansion generally increases recall"; "Use of a controlled vocabulary is quite common for well-resourced domains". — [IIR: Query expansion](https://nlp.stanford.edu/IR-book/html/htmledition/query-expansion-1.html)
- Automatic thesaurus: with a length-normalised term–document matrix A, C = AAᵀ gives term–term similarity. "The quality of the associations is typically a problem." Ambiguity brings in unrelated terms: "Apple computer" may expand to "Apple red fruit computer". Because the associated terms already co-occur with the query terms, expansion "may not retrieve many additional documents". — [IIR: Automatic thesaurus generation](https://nlp.stanford.edu/IR-book/html/htmledition/automatic-thesaurus-generation-1.html)
- "Query expansion is often effective in increasing recall" but may significantly decrease precision, particularly with ambiguous terms (expanding "interest rate" with "fascinate"/"evaluate"). "Overall, query expansion is less successful than relevance feedback", though it may be as good as pseudo relevance feedback, and it has the advantage of being more understandable to the user. — [IIR: Automatic thesaurus generation](https://nlp.stanford.edu/IR-book/html/htmledition/automatic-thesaurus-generation-1.html)
- Voorhees (SIGIR 1994), WordNet synsets on TREC: expansion "makes little difference in retrieval effectiveness if the original queries are relatively complete descriptions", "even when the concepts to be expanded are selected by hand"; "Less well developed queries can be significantly improved by expansion of hand-chosen concepts"; "an automatic procedure that can approximate the set of hand picked synonym sets has yet to be devised"; "expanding by the synonym sets that are automatically generated can degrade retrieval performance". (Abstract only was read.) — [Voorhees 1994, Springer](https://link.springer.com/doi/10.1007/978-1-4471-2099-5_7)
- docTTTTTquery authors' framing of the alternative: document expansion beat a BM25 baseline of MRR@10 0.184 on MS MARCO passage (see section 3); the paper's table does not report BM25+RM3. — [Nogueira & Lin 2019, docTTTTTquery](https://cs.uwaterloo.ca/%7ejimmylin/publications/Nogueira_Lin_2019_docTTTTTquery-v2.pdf)

### Inferences
- The Voorhees result is the closest published analogue to a curated concept layer: expansion pays for short, vague queries (one or two theme words) and only when a human picked the concept. It does not pay when applied blindly to every sense of every word. That argues for a term→concept table where each mapping is reviewed and sense-specific, rather than importing WordNet wholesale.
- The IIR observation that co-occurrence neighbours "may not retrieve many additional documents" matters more for 31k one-sentence documents than for long documents: verse-level co-occurrence is sparse, so a corpus-derived PMI thesaurus will mostly rediscover terms that already appear together. Co-occurrence computed over larger windows (chapter, pericope) or over an external curated layer is the form that can bridge to non-overlapping verses.
- Pseudo-relevance feedback (Rocchio/RM3) is technically deterministic and inference-free (it is arithmetic over the first-pass top-k), but it needs a second retrieval per query and its failure mode is exactly wrong-topic hijack: if the first-pass top-k is off-topic, the expansion terms move the query further off. A precomputed, reviewed expansion table has the same recall benefit without the per-query variance.
- A weight cap on expanded terms (expanded match can never outscore a literal match of the same field) is the standard structural guard against drift; I have no cited number for the right cap.

### Gaps
- No sourced numbers for RM3 or Rocchio gains, or for the share of queries PRF hurts. UNVERIFIED background: RM3 typically adds a few points of MAP on TREC newswire collections on average while hurting a substantial minority of individual queries, and gives little or negative MRR@10 change on MS MARCO passage. Candidate source located, not read: https://arxiv.org/pdf/2305.07477 (Generative and Pseudo-Relevant Feedback for Sparse, Dense and Learned Sparse Retrieval).
- PMI-specific thesaurus construction (vs. the raw AAᵀ form) was not sourced.
- Only the abstract of Voorhees 1994 was read; per-run numbers were not seen.

## 3. Document expansion precomputed offline (doc2query, docTTTTTquery, SPLADE, DeepImpact)

### Takeaway
Appending model-generated queries to documents at index time, then running plain BM25 at query time, is the best-evidenced way to buy vocabulary bridging with zero runtime inference: +50% MRR@10 on MS MARCO passage in-domain, but only about +1.6% average over BM25 on BEIR zero-shot, and a meaningful share of generated queries are hallucinated and hurt unless filtered.

### Cited Findings
- MS MARCO passage MRR@10 (dev / test): BM25 0.184 / 0.186; doc2query 0.218 / 0.215; DeepCT 0.243 / 0.239; docTTTTTquery with 40 sampled queries 0.277 / 0.272; BM25 + BERT-Large reranker 0.375 / 0.368. — [Nogueira & Lin 2019, docTTTTTquery](https://cs.uwaterloo.ca/%7ejimmylin/publications/Nogueira_Lin_2019_docTTTTTquery-v2.pdf)
- Diminishing returns in number of generated queries per passage (dev MRR@10): 5 → 0.259, 10 → 0.265, 20 → 0.272, 40 → 0.277, 80 → 0.278. — [Nogueira & Lin 2019, docTTTTTquery](https://cs.uwaterloo.ca/%7ejimmylin/publications/Nogueira_Lin_2019_docTTTTTquery-v2.pdf)
- Query latency is essentially unchanged by expansion: BM25 55 ms/query; docTTTTTquery 58–66 ms (5–80 samples); BERT reranking 3,500 ms. — [Nogueira & Lin 2019, docTTTTTquery](https://cs.uwaterloo.ca/%7ejimmylin/publications/Nogueira_Lin_2019_docTTTTTquery-v2.pdf)
- Generated text is mostly re-weighting, partly new vocabulary: the models "produce similar proportions of copied (67%) and new words (33%)". — [Nogueira & Lin 2019, docTTTTTquery](https://cs.uwaterloo.ca/%7ejimmylin/publications/Nogueira_Lin_2019_docTTTTTquery-v2.pdf)
- Doc2Query-- (Gospodinov, MacAvaney, Macdonald): Doc2Query "is indeed prone to hallucination, which ultimately harms retrieval effectiveness and inflates the index size". Filtering generated queries with a relevance model and keeping the top 30% (n=80) raised MS MARCO dev RR@10 from 0.279 to 0.323 (+16%), cut index size from 1.41 GB to 0.95 GB (−33%), and cut mean response time from 30 ms to 23 ms. TREC DL'19/'20 differences were not statistically significant. — [Doc2Query--: When Less is More (ar5iv 2301.03266)](https://ar5iv.labs.arxiv.org/html/2301.03266)
- BEIR zero-shot, average change vs BM25: BM25+cross-encoder +11%; ColBERT +2.5%; docT5query +1.6%; TAS-B −2.8%; GenQ −3.6%; ANCE −7.4%; SPARTA −20.3%; DeepCT −27.9%; DPR −47.7%. BEIR calls BM25 a "strong baseline for generalization". — [BEIR, Thakur et al. 2021 (ar5iv 2104.08663)](https://ar5iv.labs.arxiv.org/html/2104.08663)
- BEIR text says docT5query beats BM25 on "11/18 datasets"; counting wins in the paper's Table 2 as rendered gave 12. Minor internal discrepancy in the source as read; treat as "roughly 11–12 of 18". — [BEIR, Thakur et al. 2021 (ar5iv 2104.08663)](https://ar5iv.labs.arxiv.org/html/2104.08663)
- SPRINT (zero-shot neural sparse on BEIR), average nDCG@10: BM25 0.429; BM25+docT5query 0.433; DeepImpact 0.415; uniCOIL without expansion 0.428, with docT5query 0.441; TILDEv2 0.394 → 0.425 with docT5query; BT-SPLADE-L 0.445; SPLADEv2 0.470; DeepCT 0.307; SPARTA 0.340. CAVEAT: the table headers were garbled in the rendering I read and the model-to-number mapping was reconstructed from the running text; verify against the PDF before quoting individual cells. — [SPRINT (ar5iv 2307.10488)](https://ar5iv.labs.arxiv.org/html/2307.10488)
- SPRINT conclusions: "document expansion is crucial for neural sparse retrievers to improve their generalization performance on BEIR"; "without (external) document expansion techniques, only SPLADEv2 and BT-SPLADE-L can significantly outperform the strong BM25 baseline"; SPLADEv2's zero-shot boost "is due to expansion terms outside of the original passage". — [SPRINT (ar5iv 2307.10488)](https://ar5iv.labs.arxiv.org/html/2307.10488)

### Inferences
- The pattern across MS MARCO and BEIR: doc expansion is large in-domain (where the generator was trained on that corpus's queries) and small out-of-domain (+1.6% / +0.004 nDCG@10). Scripture in an older English register is far from MS MARCO web passages, so the realistic prior for off-the-shelf docT5query is the BEIR-sized gain, not the MS MARCO-sized one. A gain worth having would need generation tuned to the domain and a filter step.
- The 67% copied / 33% new split means most of doc2query's effect is term re-weighting; only a third addresses vocabulary mismatch. On one-sentence documents, where re-weighting has little to work with, the new-vocabulary third is the whole value, and it is also where hallucination lives.
- Doc2Query-- is direct evidence that unfiltered generated expansions are "weight without value": removing 70% of them improved effectiveness and shrank the index by a third. This supports an admission gate that measures each expansion's effect and rejects no-effect additions.
- Doc-side expansion is compatible with a no-AI-at-runtime rule (the model runs only at build time; the artifact holds plain terms), and it is deterministic at query time. It is not compatible with a rule that nothing AI-generated ships without human review unless the expansions pass a review/measurement gate, and it weakens explanations: "matched on a generated term" is a much thinner reason than "source X names this passage for concept Y". Expansion terms should be stored in a separate field/table with provenance, never merged into the scripture text field, so the explanation can name the layer.
- Index-size cost at this scale is trivial: 31k verses × 40 generated queries × ~6 tokens ≈ 7.4M postings before deduplication; unique (term, verse) pairs will be far fewer. This is arithmetic, not a measured figure.
- Learned sparse document vectors (SPLADE-doc / DeepImpact style: precomputed term→impact weights per document, query side is just the query's own tokens) fit the same runtime shape: a `(term, doc, integer_impact)` table and a SUM. Integer impacts are how these systems are normally stored, which suits cross-platform determinism.

### Gaps
- No clean published number was read for "SPLADE document-only expansion with plain lexical (unweighted) query terms" averaged on BEIR; SPRINT gives only per-dataset figures for ablations. UNVERIFIED background: the SPLADE v2 paper reports a "SPLADE-doc" variant with no query encoder at about 0.32 MRR@10 on MS MARCO dev, versus about 0.34–0.37 for full SPLADE and 0.18 for BM25.
- DeepImpact's own paper (MS MARCO numbers) was not read. UNVERIFIED background: about 0.326 MRR@10 on MS MARCO dev, using docTTTTTquery expansion plus learned per-term impacts.
- docTTTTTquery paper does not report index size.
- No study was found on document expansion for very short, archaic-register documents such as scripture verses.

## 4. Static embeddings and LSA without runtime inference

### Takeaway
I could not verify numbers for this section: the model2vec page was rate-limited on both attempts and the fetch budget then ran out. Everything specific is in Gaps as unverified; the feasibility analysis below is inference.

### Cited Findings
- The only directly relevant sourced fact: SQLite/D1 has no native vector type or similarity operator in the supported-extension list (FTS5 incl. `fts5vocab`, JSON, math functions are what is listed). — [Cloudflare D1: SQL statements](https://developers.cloudflare.com/d1/sql-api/sql-statements/)
- D1 caps a string/BLOB/row at 2,000,000 bytes and a query at 100 bound parameters, which bounds how vectors could be stored and fetched. — [Cloudflare D1: Limits](https://developers.cloudflare.com/d1/platform/limits/)

### Inferences
- "Static embedding averaged at query time" is a table lookup plus arithmetic, so it satisfies no-inference in the narrow sense, but it has three costs for this use case: (1) ranking 31k verses by cosine needs either all verse vectors in memory (31k × 256 dims × 1 byte int8 ≈ 8 MB; × 4 bytes float32 ≈ 32 MB) or a full table scan per query, which D1 bills as 31k rows read; (2) floating-point dot products are order-sensitive, so bit-identical ordering across platforms requires fixed summation order and preferably integer (int8/int16) vectors with integer dot products and an explicit tie-break; (3) the result carries no human-readable reason, which conflicts with explanation-as-contract.
- The form that fits a SQL-lookup engine is to spend the embedding offline: precompute, per vocabulary term or per concept, the top-k nearest verses (or nearest terms) and ship that as an ordinary integer-weighted table `(term_id, doc_id, weight_q)`. At runtime it is indistinguishable from a synonym or doc-expansion table. Size is k × |vocabulary| rows; e.g. 15k terms × 50 neighbours = 750k rows. This is arithmetic, not a benchmark.
- Precomputed neighbour tables inherit the embedding's errors silently (antonyms and merely co-topical words are near each other in static vector spaces), so they need the same measured-admission gate as generated doc expansions.
- LSA/LSI (truncated SVD of the term–document matrix) is the classical equivalent; folding a query in is a deterministic matrix–vector product, with the same float-determinism and explainability caveats.

### Gaps
- model2vec / potion numbers were NOT read (GitHub rate-limited twice). UNVERIFIED background: model2vec distils a sentence-transformer into a static per-token table by passing the vocabulary through the model once, then PCA and Zipf/SIF weighting; runtime is tokenise + mean of rows; published models are roughly 8–30 MB (potion-base-8M ≈ 30 MB, 256 dims); reported MTEB averages sit around 50 versus about 56 for all-MiniLM-L6-v2 and about 46 for GloVe-300d, with the retrieval sub-score being the weakest category (low 30s nDCG@10 versus low 40s for MiniLM). Check against https://github.com/MinishLab/model2vec before use.
- No source was read on cross-platform floating-point determinism. UNVERIFIED background: IEEE-754 add/multiply/divide/sqrt are exactly specified and reproducible in JavaScript, but `Math.log`, `Math.exp`, `Math.pow` are implementation-approximated and may differ between engines; SQLite computes `bm25()` in C doubles. This is the reason to precompute any log/IDF terms at build time and store them as integers.
- No LSI effectiveness numbers were sourced.

## 5. Learning-to-rank trained offline and shipped as fixed weights

### Takeaway
A linear combination of hand-crafted features, with weights tuned offline by coordinate ascent directly on the target metric, is a published, well-behaved method that has been trained on as few as 50 queries per collection with weights that transferred across collections; I found no sourced guidance for tree models on small label sets.

### Cited Findings
- Metzler & Croft, "Linear feature-based models for information retrieval" (2007): "the model's scoring function is comprised of a linear combination of features"; parameters are set to "directly maximize the evaluation metric under consideration, such as mean average precision". — [Metzler & Croft 2007, Information Retrieval 10](https://link.springer.com/content/pdf/10.1007/s10791-006-9019-z.pdf)
- Coordinate ascent: "It repeatedly cycles through each parameter, holding all other parameters fixed, and optimizes over the free parameter"; with weights constrained to the simplex, the vector is re-projected after each step. Grid search "is feasible only if both d and K are relatively small". — [Metzler & Croft 2007](https://link.springer.com/content/pdf/10.1007/s10791-006-9019-z.pdf)
- Training-set size used: "50 topics (queries) are used for training and 50 for testing" on each of three TREC collections. — [Metzler & Croft 2007](https://link.springer.com/content/pdf/10.1007/s10791-006-9019-z.pdf)
- Generalisation: "the model parameters are very stable across collections and that the model, using these features, does not seem to suffer from overfitting"; parameters "generalize well across collections". — [Metzler & Croft 2007](https://link.springer.com/content/pdf/10.1007/s10791-006-9019-z.pdf)
- Metric divergence: optimising likelihood or classification error instead of the retrieval metric is a mismatch the paper names "metric divergence" and argues against; direct optimisation is "maximizing the correct objective function". — [Metzler & Croft 2007](https://link.springer.com/content/pdf/10.1007/s10791-006-9019-z.pdf)
- On LETOR 3, simply fusing the outputs of the published learned rankers with RRF (MAP 0.6051) beat the best single learned method (ListNet, 0.5846). — [Cormack, Clarke & Büttcher 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)

### Inferences
- With a few hundred judged queries, the supportable model class is a linear scorer with a handful (single digits to low tens) of weights. The Metzler–Croft result is with very few parameters (their bag-of-words models have a small number of smoothing/weight parameters); stability with 50 training queries should not be extrapolated to dozens of features or to tree ensembles.
- A linear scorer with integer weights over integer features is deterministic by construction and each result's score decomposes into named feature contributions, which doubles as the explanation. A gradient-boosted tree ensemble is equally deterministic to evaluate (comparisons and adds) but is not decomposable into a short reason.
- Standard overfitting controls for small label sets, all applicable offline: held-out query split (or cross-validation by query), restrict weights to a coarse grid (which also makes ties and versioning explicit), and require that a weight change improve held-out metric before it ships. Coarse-grid weights also reduce the chance that an immaterial retune changes ordering.

### Gaps
- No source read for LambdaMART data requirements. UNVERIFIED background: public LTR sets used to train LambdaMART have thousands to tens of thousands of queries (MSLR-WEB10K has 10,000 queries, 136 features); practitioner guidance generally treats a few hundred queries as too few for boosted trees without heavy regularisation.
- The Microsoft Research paper on optimising BM25F-style parameters (https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/optimisation_multiple_parameters.pdf) was located but not read.

## 6. Rank and evidence fusion; does agreement among sources predict relevance?

### Takeaway
Reciprocal rank fusion (score = Σ 1/(k + rank), k = 60) is rank-only, needs no score calibration, and in the original study beat Condorcet in 7 of 7 comparisons and the best individual system in most; CombMNZ, which multiplies summed scores by the number of systems that returned the document, was competitive but more variable because it depends on uncalibrated scores.

### Cited Findings
- Formula: RRFscore(d) = Σ_{r∈R} 1/(k + r(d)); k = 60 was fixed after a pilot, found near-optimal but "not critical". The constant limits the influence of a single system's high rank while keeping lower ranks from vanishing as they would under an exponential. — [Cormack, Clarke & Büttcher 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- MAP, RRF / best individual / Condorcet / CombMNZ: TREC Robust .3686 / .3586 / .3652 / .3575; TREC 3 .4350 / .4226 / .4256 / .4381; TREC 5 .3394 / .3165 / .3213 / .3237; TREC 9 .2830 / .3519 (human-in-the-loop run) / .2750 / .2671. — [Cormack, Clarke & Büttcher 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- Significance (sign test over seven comparisons): RRF beat Condorcet every time (p ≈ 0.008) and CombMNZ six of seven (p ≈ 0.04). — [Cormack, Clarke & Büttcher 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- LETOR 3: RRF 0.6051, CombMNZ 0.6107 (difference not significant, p ≈ 0.2), Condorcet 0.5917, best single method 0.5846. — [Cormack, Clarke & Büttcher 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- Authors' explanation: RRF may exploit diversity better, since one or two systems ranking a document highly can lift it; Condorcet lets many weak preferences override few strong ones; CombMNZ depends on uncalibrated scores, which they suggest explains its higher variance. — [Cormack, Clarke & Büttcher 2009](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)

### Inferences
- RRF's property that "one or two systems ranking a document highly can lift it" cuts both ways for a curated index: it rewards a strong single source, whereas a design goal of "agreement among independent curated sources raises confidence" is closer to CombMNZ's multiply-by-number-of-voters term. A hybrid (per-source contribution capped, plus an explicit count-of-independent-sources feature) expresses that intent directly and keeps the count available for the explanation ("named by 3 sources").
- Independence is the hidden assumption. Topical indexes that copy from one another (later topical Bibles derived from earlier ones) are not independent votes; counting them separately overstates agreement. Source lineage needs to be modelled so derived sources collapse to one vote.
- RRF is rank-only, so it is trivially deterministic given deterministic input rankings and an explicit tie-break; 1/(k + rank) can be replaced with a precomputed integer table to avoid float division.

### Gaps
- The "chorus effect" claim (documents retrieved by more systems are more likely relevant; relevant-document overlap among systems exceeds non-relevant overlap) is from Lee, SIGIR 1997, "Analyses of Multiple Evidence Combination". Located at https://ciir-publications.cs.umass.edu/pub/web/getpdf.php?id=63 but NOT read, so no numbers are quoted. A counter-study was also located and not read: "Disproving the Fusion Hypothesis" (https://ir.cs.georgetown.edu/downloads/SAC03.pdf), which reportedly finds that fusion gains depend on systems differing in their relevant-document rankings rather than on overlap as such. The writer should treat "agreement predicts relevance" as supported-but-contested until those are read.
- Fox & Shaw's original CombSUM/CombMNZ paper and Borda-count fusion (Aslam & Montague) were not read.

## 7. Graded and typed relevance in curated indexes (major/minor topic)

### Takeaway
No source was read on this question; the only adjacent sourced point is that controlled vocabularies with one canonical term per concept are the norm in well-resourced domains.

### Cited Findings
- Controlled vocabularies assign a canonical term per concept and are maintained by human editors; IIR cites library subject headings and UMLS, and says such vocabularies are "quite common for well-resourced domains". — [IIR: Query expansion](https://nlp.stanford.edu/IR-book/html/htmledition/query-expansion-1.html)

### Inferences
- A curated topic→passage link can carry a small ordinal grade (e.g. primary / supporting / allusion) and a type (defines, exemplifies, commands, narrates) as integer columns; ranking then orders by grade before lexical score within a concept. This is a schema observation, not a sourced effectiveness claim.

### Gaps
- UNVERIFIED background, not sourced this session: MEDLINE/PubMed indexing marks MeSH headings as major topic (asterisked, searchable with the [majr] tag) versus non-major, and searchers use major-topic restriction to raise precision at the cost of recall; TREC-style graded judgments (0–3) underlie nDCG. No scripture-specific graded topical index was researched.

## 8. SQLite FTS5 and Cloudflare D1 specifics

### Takeaway
D1 supports FTS5 (including `fts5vocab`), JSON and math functions, but FTS5's built-in synonym mechanism requires a custom C tokenizer, which D1's documented extension list does not provide, so synonyms and concept expansion on D1 must be done with ordinary tables or by rewriting the MATCH expression in JavaScript. The binding constraints are 100 bound parameters per query, 100 KB per statement, and rows-scanned billing.

### Cited Findings
- D1 limits (page as retrieved 2026-12-08): database size 10 GB (Workers Paid) / 500 MB (Free); 100 bound parameters per query; SQL statement length 100,000 bytes; string/BLOB/row 2,000,000 bytes; 100 columns per table; queries per Worker invocation 1,000 (Paid) / 50 (Free), with a `db.batch()` call counting as one query; SQL query duration 30 s; 127 arguments per SQL function; LIKE/GLOB pattern 50 bytes; databases per account 10 (Free). — [Cloudflare D1: Limits](https://developers.cloudflare.com/d1/platform/limits/)
- D1 supports "a subset of SQLite extensions": FTS5 "including `fts5vocab`", JSON functions and operators, math functions. PRAGMAs "only apply to the current transaction"; D1 rejects `BEGIN`/`COMMIT` through the binding or REST API. The page does not mention custom tokenizers or loadable extensions. — [Cloudflare D1: SQL statements](https://developers.cloudflare.com/d1/sql-api/sql-statements/)
- D1 pricing (page last updated 2026-10-30): Free 5 million rows read/day, 100,000 rows written/day, 5 GB storage; Paid first 25 billion rows read/month then $0.001 per million, first 50 million rows written/month then $1.00 per million, first 5 GB then $0.75/GB-month. — [Cloudflare D1: Pricing](https://developers.cloudflare.com/d1/platform/pricing/)
- Rows read counts rows scanned, not returned; a full scan of a 5,000-row table counts 5,000; an index on the filtered column means only the matching subset is read. On Free, hitting the daily limit makes queries fail until 00:00 UTC. The page does not say how FTS5 virtual-table reads are counted. — [Cloudflare D1: Pricing](https://developers.cloudflare.com/d1/platform/pricing/)
- FTS5 `bm25()`: "*k1* and *b* are both constants, hard-coded at 1.2 and 0.75 respectively"; per-column weights are optional trailing arguments (default 1.0), e.g. `ORDER BY bm25(email, 10.0, 5.0)`; the result is multiplied by −1 so "better matches are assigned numerically lower scores". — [SQLite FTS5](https://www.sqlite.org/fts5.html)
- FTS5 query syntax: phrases (`"a b"`, `a + b`), prefix (`thr*`), initial-token `^`, `NEAR(a b, N)` with default N = 10, column filters (`col : ...`, `{c1 c2} : ...`, negated `- col : ...`), AND / OR / NOT with implicit AND. — [SQLite FTS5](https://www.sqlite.org/fts5.html)
- Built-in tokenizers: `unicode61` (default; removes diacritics by default), `ascii`, `porter` (a wrapper applying Porter stemming, default wrapping unicode61), `trigram` (substring matching; substrings under 3 characters match nothing). — [SQLite FTS5](https://www.sqlite.org/fts5.html)
- FTS5 synonyms are a custom-tokenizer feature, three methods: (1) map all synonyms to one token at both index and query time (efficient, but breaks prefix queries on the variant form); (2) expand at query time so the query becomes `(first OR 1st) place` (no extra index data, more CPU per MATCH); (3) index every synonym at the same position using `FTS5_TOKEN_COLOCATED` (larger index; prefix queries work). Tokenizer should supply synonyms on documents or queries, "not both". — [SQLite FTS5](https://www.sqlite.org/fts5.html)
- Index-size levers: `detail=full` stores rowid, column and offset; `detail=column` drops phrase and NEAR; `detail=none` also drops column filters. On a 1,636 MiB email corpus the index was 743 MiB (full), 340 MiB (column), 134 MiB (none). External-content (`content=<table>`) and contentless (`content=''`) tables store only the index; `prefix='2 3'` adds prefix indexes. — [SQLite FTS5](https://www.sqlite.org/fts5.html)

### Inferences
- Synonyms on D1 therefore reduce to FTS5 method (2) done in application code: look the query's tokens up in a `term → concept/variant` table, then either build an `OR` group inside the MATCH string or bypass FTS5 and join postings tables directly. Both are deterministic. The MATCH-rewrite route is bounded by the 100 KB statement limit and, if variants are passed as parameters, the 100-parameter limit; passing the whole MATCH expression as one bound string uses a single parameter.
- FTS5's `bm25()` is a poor fit for a bit-identical-ordering contract: k1/b are fixed, the score is a C double, expanded OR-terms are scored with their own IDF (a rare archaic variant can outweigh the user's literal word), and there is no per-term weight. A self-built inverted index avoids all four: `postings(term_id, doc_id, impact_q INTEGER)` with impacts precomputed at build time (BM25 contribution quantised to integers), `WITHOUT ROWID`, primary key `(term_id, doc_id)`. Query cost is then a bounded index range scan per term, and rows-read billing equals the summed posting-list lengths of the query's terms (after expansion), which is easy to budget and to cap.
- Schema pattern for term → concept → document expansion, all integer-keyed and index-covered:
  - `term(term_id, token)` — one tokenizer's vocabulary;
  - `term_concept(term_id, concept_id, strength_q, direction)` — reviewed, one-way by default;
  - `concept_doc(concept_id, doc_id, source_id, grade, type)` — curated links with provenance, primary key `(concept_id, doc_id, source_id)`;
  - `source(source_id, lineage_group)` — so derived sources collapse to one vote;
  - `postings(term_id, doc_id, impact_q)` — lexical layer;
  - optional `doc_expansion(term_id, doc_id, impact_q, origin)` — offline-generated terms kept apart from scripture text so explanations can name the layer.
  Runtime is 2–4 indexed lookups (batched as one `db.batch()`), then integer addition and a total-order sort with `doc_id` as final tie-break in JavaScript.
- The 100-bound-parameter cap means `WHERE term_id IN (?, ?, …)` tops out at 100 ids per statement; expansion fan-out should be capped well below that anyway as a drift control, or ids can be passed as a single JSON string and unpacked with `json_each` (JSON functions are supported on D1), which uses one parameter.
- Size: 31k verses at roughly 25 tokens each is under 1M postings for the lexical layer; with concept links and expansion tables the whole artifact stays in the low tens of MB, far under the 500 MB Free / 10 GB Paid caps. Rows-read per query in the low thousands is negligible against 5M/day Free and 25B/month Paid. These are arithmetic estimates, not measurements.
- `porter` stemming is available on D1 through FTS5 only; if the engine's JavaScript tokenizer is the single source of truth, the FTS5 tokenizer must not be relied on for matching, or the two vocabularies will diverge. Another reason to prefer self-built postings keyed by the engine's own token ids.

### Gaps
- Cloudflare's docs as read do not state how rows read are counted for FTS5 virtual-table queries, nor whether custom tokenizers can ever be registered (I infer not, since D1 exposes no native-extension loading, but the page is silent).
- Known operational caveats around exporting D1 databases that contain virtual tables were not confirmed from the docs this session.
- The limits page was read as a stored copy dated 2026-12-08; the 100-bound-parameter, 100 KB statement and 10 GB figures are as of that date.
