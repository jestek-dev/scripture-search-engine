# How Google and Bing associate query words with concepts and documents that do not share those words

Research date: 2026-12-09. Every finding carries the date of the source or event.

**Classification key used in the Inferences sections** (the classification is my inference, not a statement by any source):

- **(a) NEURAL** — needs a neural model running at query time.
- **(b) BEHAVIOUR** — needs massive user behaviour data (query logs, clicks, sessions).
- **(c) TABLE** — a precomputed table or lookup; reproducible deterministically in a small static index, provided the table contents can be obtained from a non-behavioural source (curation, the corpus itself, public data).

Many mechanisms are mixed. The commonest mix is "(b) to build, (c) to serve": the artifact is a plain table at query time, but only behaviour data at web scale can fill it.

**Research limitation.** The shared web-fetch budget ran out before the last batch of pages could be read. Six topics are therefore unverified and listed under Gaps rather than Cited Findings, with the candidate URL: Hummingbird, the Google "Crosswikis" alias dictionary, Broder's intent taxonomy, doc2query, the September 2025 remedies decision, and Bing's MEB model. Nothing in Cited Findings rests on memory alone.

---

## 1. Google's synonym system: how synonyms are mined and applied

### Takeaway
Google's public account (January 2010) is that synonyms are learned automatically, are context-dependent, and touch about 70% of searches. Its patents describe mining them from document co-occurrence statistics, title and anchor-text correlations, and query-session substitutions. The serving artifact is a table of context-conditioned substitutions; the mining depends on web-scale text and query logs.

### Cited Findings
- 2010-01-19: Matt Cutts, quoting the official Google blog post by search-quality engineer Steve Baker ("Helping computers understand language", January 2010), reports that "synonyms affect 70 percent of user searches" across "the more than 100 languages Google supports". Cutts adds his own caveat: "of course, it could be a subtle change". — [Matt Cutts blog](https://www.mattcutts.com/blog/google-synonyms/)
- 2010-01: Baker's measured error rate: "For every 50 queries where synonyms significantly improved the search results, we had only one truly bad synonym." — [Matt Cutts blog](https://www.mattcutts.com/blog/google-synonyms/)
- 2010-01: Synonyms are context-dependent. In [dura ace track bb axle njs] "bb" probably means bottom bracket; in [software update on bb color id] it probably means BlackBerry. "Pictures"/"picture" are usually equivalent, but "the query [arm reduction] is very different than [arms reduction]". — [Matt Cutts blog](https://www.mattcutts.com/blog/google-synonyms/)
- 2010-01: Google said "we don't typically fix bad synonyms by hand" and instead looks for "general improvements to our algorithms" (as quoted by a reader comment on the Cutts post, citing the Google post). — [Matt Cutts blog](https://www.mattcutts.com/blog/google-synonyms/)
- Patent US 7,890,521 "Document-based synonym generation" (inventors Oleksandr Grushetskyy and Steven D. Baker; assignee Google; filed 2008-02-07, granted 2011-02-15) "automatically generates synonyms for words from documents" and "determines whether pairs of words are synonyms based on the determined co-occurrence frequencies and the determined closeness scores". — [Bill Slawski, SEO by the Sea archive, 2011-02-16](https://deepakness.github.io/seo-by-the-sea-archive/archive/posts/more-ways-a-search-engine-might-identify-synonyms-to-expand-queries-with/)
- Same patent, as summarised by Slawski (2011-02-16): the heuristic is that "synonyms rarely occur in the same sentence or phrase", so "words that are near, and appear within the same documents frequently, but not too close might be synonyms". Further evidence is whether searchers "sometimes replace one of the words with another during the same query session" (e.g. "car"/"auto"), plus correlations between words in page content and words in titles or anchor text pointing to the page. — [SEO by the Sea archive](https://deepakness.github.io/seo-by-the-sea-archive/archive/posts/more-ways-a-search-engine-might-identify-synonyms-to-expand-queries-with/)
- Patent US 7,636,714 "Determining query term synonyms within query context" (Google) is described by Slawski as identifying synonyms from query logs by comparing the queries searchers used. The page does not explain the method in detail. — [SEO by the Sea archive](https://deepakness.github.io/seo-by-the-sea-archive/archive/posts/more-ways-a-search-engine-might-identify-synonyms-to-expand-queries-with/)
- Textbook framing (Manning, Raghavan, Schütze, online edition 2009): "In most collections, the same concept may be referred to using different words" (synonymy), which hurts recall. Global remedies listed are "Query expansion/reformulation with a thesaurus or WordNet", "Query expansion via automatic thesaurus generation", and "Techniques like spelling correction". Local remedies are relevance feedback, pseudo (blind) relevance feedback, and indirect relevance feedback. — [Introduction to Information Retrieval, ch. 9](https://nlp.stanford.edu/IR-book/html/htmledition/relevance-feedback-and-query-expansion-1.html)

### Inferences
- **Synonym serving = (c) TABLE.** At query time a synonym system is a lookup from (term, context) to substitute terms with a confidence. A small static index can reproduce this.
- **Synonym mining from query sessions = (b) BEHAVIOUR.** Session substitution evidence needs query logs and cannot be reproduced without users.
- **Synonym mining from document co-occurrence and closeness = (c) TABLE**, built offline from the corpus. This part of the 7,890,521 method needs only text. On a single small corpus the statistics will be far sparser than on the web, so expect noisier output that needs human review.
- The "one bad in fifty" figure is the honest benchmark to borrow: Google measured the synonym error rate and treated the system as net-positive but fallible. A curated layer should likewise be measured by fixtures, not assumed correct.
- Context dependence is the hard part. A flat synonym list (bb = BlackBerry) is wrong roughly as often as it is right; Google's version conditions on the other query words. A static engine can approximate this with phrase-level entries (multi-word keys) instead of single-word synonyms.
- A thesaurus or WordNet-style expansion (IIR "global method") is the textbook non-behavioural equivalent and is fully deterministic.

### Gaps
- I could not fetch the original Google blog post, only Matt Cutts's contemporaneous quotation of it. The "GM" example and any statement on bolding synonyms in snippets are unverified.
- Co-click mining (two queries are similar if users click the same documents) is widely described in the IR literature, but I fetched no primary source for Google using it for synonyms specifically.
- No source gives the size of Google's synonym tables or how context is represented internally.

---

## 2. The neural systems: RankBrain (2015), neural matching (2018), BERT (2019), passage ranking (2020), MUM (2021), and Hummingbird (2013)

### Takeaway
Google's own description and sworn testimony agree that the neural systems sit on top of a traditional retrieval and scoring stack, mostly re-ranking a small candidate set, and are trained on click and query data, then fine-tuned on human rater labels. They are both (a) and (b), and are the part a static engine cannot borrow.

### Cited Findings
- 2022-02-03: Pandu Nayak (Google Fellow and VP, Search) wrote that RankBrain, launched in 2015, was "the first deep learning system deployed in Search" and helps understand how "words relate to concepts". — [Google blog, "How AI powers great search results"](https://blog.google/products/search/how-ai-powers-great-search-results/)
- 2022-02-03: Neural matching (2018) helps understand "fuzzier representations of concepts in queries and pages, and match them to one another", and is a "critical part of how we retrieve relevant documents". — [Google blog](https://blog.google/products/search/how-ai-powers-great-search-results/)
- 2022-02-03: BERT (2019) is used in both ranking and retrieval and "plays a critical role in almost every English query". — [Google blog](https://blog.google/products/search/how-ai-powers-great-search-results/)
- 2022-02-03: "MUM is not currently used to help rank"; it is applied to "very specialized applications" such as COVID-19 vaccine information searches. — [Google blog](https://blog.google/products/search/how-ai-powers-great-search-results/)
- 2022-02-03: "Search runs on hundreds of algorithms and machine learning models"; legacy algorithms are not discarded, and systems trigger "at different times and in distinct combinations". — [Google blog](https://blog.google/products/search/how-ai-powers-great-search-results/)
- 2020-10-15: Prabhakar Raghavan announced passage-level ranking: "This technology will improve 7 percent of search queries across all languages". He also said "BERT is now used in almost every query in English", and that neural nets would be used to identify subtopics around a broad interest. — [Google blog, "How AI is powering a more helpful Google"](https://blog.google/products/search/search-on/)
- October 2023 trial testimony (Nayak), as reported by Search Engine Land: Google "started using deep learning in 2015". RankBrain adjusts the scores of only the top 20 or 30 documents because it is costly. DeepRank is BERT used for ranking, trained on user data, fine-tuned on IS (rater) data, and partly a "black box". RankEmbed BERT is trained on document, click and query data and finds documents beyond traditional retrieval. MUM is too large and slow to run on every query, so smaller models are trained with it. — [Search Engine Land](https://searchengineland.com/how-google-search-ranking-works-pandu-nayak-435395)
- October 2023 (Nayak): handing ranking entirely to deep learning is "risky for Google — or for anyone else" and would make the system "very hard to control". — [Search Engine Land](https://searchengineland.com/how-google-search-ranking-works-pandu-nayak-435395)
- Remedies-phase exhibits (surfaced May 2025), as reported by Search Engine Land: RankEmbed is a "dual encoder model" embedding queries and documents in a shared space; retrieval and ranking use a "dot product" or "distance measure in the embedding space". It is "extremely fast", strong on common queries and weaker on infrequent or long-tail queries. The article says it was trained on one month of search data. — [Search Engine Land](https://searchengineland.com/google-abc-ranking-signals-455360)

### Inferences
- **RankBrain, DeepRank/BERT, MUM = (a) NEURAL + (b) BEHAVIOUR.** Query-time inference, trained on clicks. Not borrowable.
- **Neural matching / RankEmbed = (a) + (b), with a (c)-shaped half.** A dual encoder precomputes document vectors offline (a table), but the query must still be encoded by a neural model at query time, and training used click and query logs. Not borrowable under a no-AI-at-runtime rule.
- **Passage ranking, the idea = (c).** Scoring and returning a passage rather than a whole document is an indexing-unit decision. Google's implementation is neural, but the concept (index at passage granularity) is free. A Bible engine indexing verses or pericopes already has this structurally.
- The architecture lesson is borrowable even though the models are not: a traditional lexical and table-driven stack produces candidates and a base score; expensive understanding is applied only to the top few dozen. Google itself judged a fully learned ranker too hard to control.
- RankEmbed being weaker on long-tail queries is a documented limit of the learned-from-clicks approach: it generalises from what users have already done.

### Gaps
- **Hummingbird (2013) is unverified.** I could not fetch a source. From memory, to be checked before use: announced 26 September 2013 as a rewrite of the core engine, emphasising conversational queries and the meaning of the whole query over individual words, reported to affect about 90% of searches. Candidate source: [Search Engine Land Hummingbird FAQ](https://searchengineland.com/google-hummingbird-algorithm-update-172816). Google published little technical detail, so classification is uncertain.
- MUM's launch year is not stated in the fetched page ("In May"); other coverage places it in May 2021, unverified here.
- The SEL article's "one month of search data" for RankEmbed training conflicts with a "70 days of search logs" figure I recall from other coverage of the same exhibits. I could not check the exhibit, so treat the duration as uncertain.
- None of these sources describes what the models have learned about any specific domain such as religious queries.

---

## 3. Knowledge Graph and entity linking ("things, not strings")

### Takeaway
The Knowledge Graph launched in 2012 as a largely curated and imported store of entities and facts, seeded from Freebase, Wikipedia and the CIA World Factbook, then tuned by what people search for. Its storage is a static lookup, the most directly reproducible of Google's "concept" layers, but mapping an ambiguous query string to the right entity at web scale leans on behaviour data.

### Cited Findings
- 2012-05-16: Amit Singhal (SVP Engineering) introduced the Knowledge Graph with more than 500 million objects and more than 3.5 billion facts and relationships. — [Google blog, "Introducing the Knowledge Graph: things, not strings"](https://blog.google/products/search/introducing-knowledge-graph-things-not/)
- 2012-05-16: Sources named are Freebase, Wikipedia and the CIA World Factbook; the graph is "not just rooted in" those public sources. — [Google blog](https://blog.google/products/search/introducing-knowledge-graph-things-not/)
- 2012-05-16: Disambiguation example: "Taj Mahal" the monument versus the musician. — [Google blog](https://blog.google/products/search/introducing-knowledge-graph-things-not/)
- 2012-05-16: The graph is "tuned based on what people search for, and what we find out on the web". — [Google blog](https://blog.google/products/search/introducing-knowledge-graph-things-not/)
- May 2024 leak: the Content Warehouse documentation includes entity-related attributes, e.g. `isAuthor`, "True if the entity is the author of the document"; a Realtime Boost slide lists "Entities, Salient Terms, NGrams..." among signals. — [iPullRank, 2024-05-27](https://ipullrank.com/?p=17588)

### Inferences
- **Knowledge Graph storage (entities, aliases, typed relations) = (c) TABLE.** It was seeded from curated public datasets. For a closed domain like the Bible (people, places, books, named concepts), a curated entity table with aliases is small and tractable.
- **Entity disambiguation in open web queries = (b), often with (a).** "Tuned based on what people search for" indicates that which sense dominates is learned from behaviour. In a closed corpus the ambiguity is far smaller and can be resolved by curated priority or by presenting both senses.
- **Entity salience per document = (c) at serve time** (a stored score per document-entity pair). How Google computes it is not disclosed in what I read; a human-assigned or corpus-statistical salience is the static analogue.
- "Things, not strings" translates directly to a concept-ID layer: queries resolve to concept IDs via an alias table, and passages are indexed under concept IDs as well as words.

### Gaps
- **Google's alias dictionary ("Crosswikis") is unverified.** A Google Research post, [From Words to Concepts and Back](https://research.google/blog/from-words-to-concepts-and-back-dictionaries-for-linking-text-entities-and-ideas/) (May 2012, Spitkovsky and Norvig, from memory), released a dictionary mapping free-form strings to Wikipedia concepts with counts, built from anchor text of links pointing to Wikipedia. I recall roughly 175 million strings and 7.5 million concepts but could not fetch the page. If confirmed, it is the clearest primary evidence that entity alias tables are (c) artifacts mined from anchor text.
- No primary source read describes Google's production query-to-entity linker.
- Current Knowledge Graph size is not covered; the 2012 figures are launch numbers.

---

## 4. Query rewriting, spelling, stemming, proximity, segmentation, intent classification, question-form queries

### Takeaway
Classical query processing (stemming, spelling dictionaries, phrase and proximity scoring, thesaurus expansion) is textbook, deterministic, table-driven IR. Google's modern spelling and intent handling use neural models and logs, but the function they perform is reproducible in a closed domain with small tables.

### Cited Findings
- 2020-10-15: Raghavan: "one in 10 queries every day are misspelled". A new spelling algorithm "uses a deep neural net to significantly improve our ability to decipher misspellings", runs "all in under 3 milliseconds", and "this single change makes a greater improvement to spelling than all of our improvements over the last five years". — [Google blog](https://blog.google/products/search/search-on/)
- 1998: Brin and Page on proximity: "if two query words occur close together in a document, then the document is weighted much more heavily". The original index stored "word position and font information". — [Brin & Page, "The Anatomy of a Large-Scale Hypertextual Web Search Engine"](https://www.cs.princeton.edu/courses/archive/fall02/cs597A/papers/brin98what.pdf)
- IIR (2009 online edition) classes thesaurus/WordNet expansion, automatic thesaurus generation and spelling correction as "global" methods that reformulate the query independently of its results. — [IIR ch. 9](https://nlp.stanford.edu/IR-book/html/htmledition/relevance-feedback-and-query-expansion-1.html)
- October 2023 (Nayak): retrieval walks the inverted index "postings list" and intersects the lists for the query's words, yielding "tens of thousands" of documents; signals cut that to "several hundred" before machine learning is applied. — [Search Engine Land](https://searchengineland.com/how-google-search-ranking-works-pandu-nayak-435395)
- May 2024 leak: `titlematchScore` is "a signal that tells how well titles are matching user queries"; `avgTermWeight` tracks average weighted font size of document terms. — [iPullRank, 2024-05-27](https://ipullrank.com/?p=17588)

### Inferences
- **Stemming/lemmatisation = (c).** Rule-based or dictionary-based; must be identical at index and query time.
- **Spelling correction = (c) in a closed vocabulary.** Google's current speller is (a)+(b), but a Bible engine has a small, known vocabulary (proper names, theological terms). Edit-distance candidates against the index vocabulary plus a curated misspelling table is deterministic.
- **Phrase and proximity scoring = (c).** Positional index plus a fixed scoring rule; Google has done this since 1998.
- **Field weighting (title vs body vs emphasised text) = (c).** The leak shows title match and term emphasis as stored features. Analogue: pericope headings, topical headings, verse text as separate weighted fields.
- **Query segmentation = (c) with a phrase dictionary** (longest-match against known multi-word concepts such as "fruit of the spirit"). Web-scale segmentation uses logs (b); a closed domain can use a curated phrase list.
- **Intent classification = (c) for coarse classes.** A Bible engine can classify by pattern: reference lookup (navigational: "John 3:16"), exact-phrase quotation, topical query. Web-scale intent classification is (b).
- **Question-form queries ("what does the bible say about X") = (c) with templates.** Deterministic frame stripping (a list of carrier phrases) reduces it to topic X, then the concept layer takes over. Google handles these with BERT-class models (a); I found no primary source on Google's handling of this particular pattern.
- **Pseudo-relevance feedback = (c) in principle** (deterministic given the corpus) but adds latency and explanation difficulty.

### Gaps
- **Broder's intent taxonomy is unverified.** Andrei Broder, "A taxonomy of web search", SIGIR Forum 36(2), 2002, defines navigational, informational and transactional queries. I could not fetch it, so its percentage estimates are omitted. Candidate: [paper PDF](https://cse.hkust.edu.hk/zsearch/qualify/DistributedSearch/ATaxonomyOfWebSearch.pdf).
- No primary Google source was found on query segmentation or on question-form query handling specifically.
- The parameter count of the 2020 spelling model (a "680 million" figure circulates) is not in the Google post I read.

---

## 5. What the US v. Google trial and the 2024 Content Warehouse leak revealed

### Takeaway
Sworn testimony and DOJ exhibits show Google's base relevance score ("topicality", T*) is a hand-crafted combination of three inputs: Anchors, Body, Clicks. Navboost, the click component, is described by a former Google engineer as "just a big table". The core that associates queries with documents is therefore largely engineered tables and functions, but one of the three tables is filled by about 13 months of user clicks.

### Cited Findings
- Exhibit PXR0356, "February 18, 2025 Call with Google Engineer HJ Kim" (remedies phase, Case 1:20-cv-03010-APM; redacted public version): "Anchors (A) - a source page pointing to a target page (links)."; "Body (B) - terms in the document"; "Clicks (C) - historically, how long a user stayed at a particular linked page before bouncing back to the SERP." — [DOJ exhibit](https://www.justice.gov/atr/media/1398871/dl)
- Same exhibit: "ABC signals are the key components of topicality (or a base score)" and "T* (Topicality) effectively combines (at least) these three signals in a relatively hand-crafted way." — [DOJ exhibit](https://www.justice.gov/atr/media/1398871/dl)
- Same exhibit: "The reason why the vast majority of signals are hand-crafted is that if anything breaks Google knows what to fix." Google "wants their signals to be fully transparent". "For the majority of signals, Google takes the relevant data … and then performs a regression." — [DOJ exhibit](https://www.justice.gov/atr/media/1398871/dl)
- Same exhibit: the non-hand-crafted exceptions are "RankBrain and DeepRank (which are LLM-based)"; DeepRank "is an LLM system that uses BERT, transformers", and Google "tries to take LLM-based signals and decompose them into components to make them more transparent". — [DOJ exhibit](https://www.justice.gov/atr/media/1398871/dl)
- Same exhibit: "Q* (page quality (i.e., the notion of trustworthiness)) is incredibly important"; "Q is largely static and largely related to the site rather than the query." — [DOJ exhibit](https://www.justice.gov/atr/media/1398871/dl)
- 2025-05-13 reporting of the same exhibits: the fuller sentence reads "Almost every signal, aside from RankBrain and DeepRank (which are LLM-based) are hand-crafted"; engineers look at the data, pick a sigmoid or similar function and set thresholds. Eric Lehman (former Google Distinguished Engineer): "Navboost is not a machine-learning system. It's just a big table." An internal debugger showed, for each of 10 results, "corresponding score for each top-level signal" and a total "Final IR" score. — [Search Engine Roundtable](https://www.seroundtable.com/google-navboost-not-machine-learning-39400.html)
- 2025-05 reporting: for most signals regression uses webpage content, user clicks and human-rater labels. — [Search Engine Land](https://searchengineland.com/google-abc-ranking-signals-455360)
- October 2023 (Nayak): Navboost is "one of the important signals", trained on click data, memorises the past 13 months of clicks (18 months before 2017), dates to at least 2005, and is sliced by locale and device. It cannot help rank documents that have no clicks. — [Search Engine Land](https://searchengineland.com/how-google-search-ranking-works-pandu-nayak-435395)
- October 2023 (Nayak): "Glue is just another name for Navboost that includes all of the other features on the page"; it aggregates clicks, hovers, scrolls and swipes. — [Search Engine Land](https://searchengineland.com/how-google-search-ranking-works-pandu-nayak-435395)
- October 2023 (Nayak): "maybe over a hundred signals"; the document itself is "perhaps the most important"; key signals named include topicality, page quality, reliability, localisation and Navboost. The index was "maybe" about 400 billion documents in 2020. — [Search Engine Land](https://searchengineland.com/how-google-search-ranking-works-pandu-nayak-435395)
- October 2023: the IS score from about 16,000 human raters is Google's primary top-level quality metric. — [Search Engine Land](https://searchengineland.com/how-google-search-ranking-works-pandu-nayak-435395)
- 2023 trial exhibit (not Nayak testimony): Unified Click Prediction slides cite "~100,000,000,000 clicks" and treat clicks as a proxy for intent. — [Search Engine Land](https://searchengineland.com/how-google-search-ranking-works-pandu-nayak-435395)
- 2024-05-27: Mike King's analysis of the leaked Content Warehouse API docs (pushed 2024-03-27, removed 2024-05-07 per his reading of commit history): 2,596 modules, 14,014 attributes. Click attributes include `goodClicks`, `badClicks`, `lastLongestClicks` and "unsquashed" variants; "Squashing is a function that prevents one large signal from dominating the others." Navboost is named 84 times. — [iPullRank](https://ipullrank.com/?p=17588)
- 2024-05-27 (leak): "Twiddlers" are re-ranking functions that run after the primary scorer (Ascorer, within Mustang) and can adjust scores or enforce category constraints. Functions with a "Boost" suffix (NavBoost, QualityBoost, RealTimeBoost) are presumed by King to use this framework. — [iPullRank](https://ipullrank.com/?p=17588)
- 2024-05-27 (leak): `siteFocusScore` is a "Number denoting how much a site is focused on one topic"; `siteRadius` is "The measure of how far page_embeddings deviate from the site_embedding". — [iPullRank](https://ipullrank.com/?p=17588)
- 2024-05-27 (leak caveat): "We do not know how features are weighted in the various downstream scoring functions." It is unclear which features are in use; some are marked deprecated; King had documentation only, no source code. — [iPullRank](https://ipullrank.com/?p=17588)

### Inferences
- **Topicality T* as an architecture = (c).** A base score that is a hand-set function (sigmoids, thresholds) over a few named, inspectable inputs is precisely what a deterministic engine can copy. Google's stated reason, debuggability, matches an "explanations are part of the contract" requirement.
- **A (Anchors) = (c) to serve, built from the web's link graph.** Needs other people's descriptions; see section 6.
- **B (Body) = (c).** Standard lexical scoring. Fully reproducible.
- **C (Clicks) / Navboost / Glue = (b) to build, (c) to serve.** It is "a big table" keyed by query and document. The table is trivially reproducible; the contents are not, without users at scale. A new or small engine has no equivalent, and Nayak's "no clicks, no help" remark shows even Google's table is blind to unseen documents.
- **Q* = (c).** Largely static, site-level, query-independent. Analogue: a static per-source or per-passage prior, though a Bible engine should be careful that any such prior is not a covert theology score.
- **Twiddlers = (c).** Post-scoring deterministic re-ranking rules, e.g. diversity constraints. Reproducible as fixed tie-break and diversity rules.
- **Per-signal score debugger = (c).** Showing each top-level signal's contribution per result is a design pattern to copy for explanations.
- The headline for the report: by Google's own engineers' account in 2025, the system that decides "is this document about this query" is mostly hand-engineered and transparent, with neural models as exceptions on top. What Google has that others lack is less the algorithm than the data in column C.
- Human rater labels are used to fit signals by regression. The small-scale analogue is a golden fixture set used to tune fixed weights offline.

### Gaps
- **The September 2025 remedies decision is unverified.** I could not fetch a source on what Judge Mehta ordered regarding sharing of index and user-interaction data, or the opinion's findings on Glue, RankEmbed and scale. Candidate: [Tech Policy Press analysis](https://techpolicy.press/without-a-payment-ban-what-can-we-expect-from-the-us-v-google-data-sharing-remedies).
- The relative weights of A, B and C inside T* are not public.
- Reporting says a popularity signal uses Chrome data; the exhibit passage is partly garbled or redacted, and Google spokespeople have previously denied using Chrome data in organic ranking (noted by iPullRank). Treat as contested.
- The "Clicks" definition (dwell before returning to the results page) conflicts with past public Google denials of using such signals, as Search Engine Roundtable notes. The exhibit says "historically", so current use is uncertain.
- The leak has no weights and no proof of which attributes are live.
- The SEL trial article does not state the year of Nayak's testimony; other exhibits it cites are from 2023.

---

## 6. Anchor text as "other people's descriptions of a document" (document expansion)

### Takeaway
Since 1998 Google has indexed a page under the words other people use when linking to it, because those words are often better descriptions than the page's own text. This is the single most transferable idea: it is a precomputed document-side table, and a topical concordance or cross-reference index is the same kind of object for a Bible passage.

### Cited Findings
- 1998: Brin and Page: "anchors are often better descriptions of Web pages than the pages themselves", and "anchors allow a search engine to return a Web page even without crawling it". — [Brin & Page 1998](https://www.cs.princeton.edu/courses/archive/fall02/cs597A/papers/brin98what.pdf)
- IIR (2009): "there is often a gap between the terms in a web page, and how web users would describe that web page." Example: IBM's home page did not contain the word "computer", yet links to it did. — [IIR, "Anchor text and the web graph"](https://nlp.stanford.edu/IR-book/html/htmledition/anchor-text-and-the-web-graph-1.html)
- IIR (2009): "the anchor text terms can be included as terms under which to index the target web page", and "anchor text terms are generally weighted based on frequency, with a penalty for terms that occur very often". — [IIR](https://nlp.stanford.edu/IR-book/html/htmledition/anchor-text-and-the-web-graph-1.html)
- IIR (2009): "The window of text surrounding anchor text (sometimes referred to as extended anchor text) is often usable". — [IIR](https://nlp.stanford.edu/IR-book/html/htmledition/anchor-text-and-the-web-graph-1.html)
- IIR (2009): nickname effect: "Searching for big blue on most web search engines returns the home page of the IBM corporation". Abuse: orchestrated anchor text "may be a form of spamming" and "has been exploited in orchestrated campaigns against specific sites". — [IIR](https://nlp.stanford.edu/IR-book/html/htmledition/anchor-text-and-the-web-graph-1.html)
- February 2025 (HJ Kim): Anchors remain one of the three components of topicality. — [DOJ exhibit PXR0356](https://www.justice.gov/atr/media/1398871/dl)
- May 2024 leak: anchors carry quality metadata. `sourceType` reflects the linking page's quality tier ("a lower source_type value indicates a more important anchor"); anchor tiers are high/medium/low; `droppedLocalAnchorCount` suggests some same-site anchors are discarded; spam detectors flag anchor-phrase spikes; an "Anchor Mismatch" demotion applies when the anchor does not match the target. — [iPullRank, 2024-05-27](https://ipullrank.com/?p=17588)
- Google's synonym patent also uses correlations between page words and words in titles or anchor text pointing to the page as synonym evidence. — [SEO by the Sea archive, 2011-02-16](https://deepakness.github.io/seo-by-the-sea-archive/archive/posts/more-ways-a-search-engine-might-identify-synonyms-to-expand-queries-with/)

### Inferences
- **Anchor-text indexing = (c) TABLE.** It is document expansion done at index time: a table of (target document, describing term, weight, source). No neural model and no click data. It is how "big blue" finds IBM with zero word overlap, the canonical no-shared-words association.
- **Direct analogy.** A topical concordance entry "Anxiety → Philippians 4:6-7" is a human-authored anchor: an outside description pointing at a passage. Indexing the passage under "anxiety", with the source recorded, is anchor-text indexing. So are commentary headings, cross-reference labels, lectionary themes, hymn scripture indexes and sermon titles citing a passage.
- **Borrowable refinements, all (c):**
  - Weight by the number of independent sources naming the passage for the term, with a penalty for terms that attach to very many passages (the IIR frequency-with-penalty rule, an IDF over anchors).
  - Tier sources by quality (the leak's `sourceType`).
  - Discount self-referential or duplicated sources (the leak's dropped local anchors), e.g. concordances that copy one another should not count as independent votes.
  - Check anchor/target mismatch as a sanity gate.
  - Use extended anchor text (surrounding sentence of a citation) as weaker evidence.
- **The limit:** Google's anchors come from millions of independent authors, giving coverage of colloquial and novel phrasings. A curated set of concordances has dozens of sources with older, more formal vocabulary, so modern phrasings ("burnout", "imposter syndrome") will be missing unless a synonym layer bridges them to concordance headings.
- Anchor provenance is naturally explainable ("named for this topic by source X"), which fits reporting which source names a passage without adjudicating.
- Anchor evidence can be gamed or biased on the web; the curated equivalent is editorial or denominational bias in a source, which argues for always showing the source.

### Gaps
- **doc2query is unverified.** Nogueira et al., "Document Expansion by Query Prediction" (2019), is the modern learned form of document expansion: a model predicts queries offline, they are appended to the document, and query-time cost stays that of plain lexical retrieval. I could not fetch the abstract. Candidate: [arXiv 1904.08375](https://arxiv.org/abs/1904.08375). If confirmed, it is the academic precedent for "AI offline, lookup at runtime".
- The current weight of anchors relative to body and clicks is not public.

---

## 7. Bing equivalents

### Takeaway
Bing's public account matches Google's shape: engineered lexical features originally, then vectors learned from query logs and click behaviour, then deep models on every query. Documentation is thinner and there is no Bing equivalent of the trial disclosures.

### Cited Findings
- 2018-05-01: Bing "trained a GloVe model over Bing's query logs and generated 300-dimensional vector" word representations; "Words like lobster, meat, crab, steak are all clustered together." — [Bing blog, "Towards More Intelligent Search: Deep Learning for Query Semantics"](https://blogs.bing.com/search-quality-insights/2018-05/Towards-More-Intelligent-Search-Deep-Learning-for-Query-Semantics)
- 2018-05-01: "We represent queries as vectors and can now search for nearest neighbor queries based on the original query." Example: "how to stop animals from destroying my garden" is near "how can I stop cats fouling in my garden". — [Bing blog](https://blogs.bing.com/search-quality-insights/2018-05/Towards-More-Intelligent-Search-Deep-Learning-for-Query-Semantics)
- 2018-05-01: The semantic understanding is "inferred from end user clicks on webpages for a search query". — [Bing blog](https://blogs.bing.com/search-quality-insights/2018-05/Towards-More-Intelligent-Search-Deep-Learning-for-Query-Semantics)
- 2018-05-01: Query and page vectors "are then fed into a deep model known as convolutional neural network (CNN)"; a deep ranking model "runs on 100% of our queries" with "a runtime performance of a few milliseconds". Earlier ranking used engineered features such as keyword matches between the query and the page's title, URL and body. — [Bing blog](https://blogs.bing.com/search-quality-insights/2018-05/Towards-More-Intelligent-Search-Deep-Learning-for-Query-Semantics)

### Inferences
- **Bing query-vector nearest-neighbour = (a) + (b)** as deployed.
- **Word vectors used as a static related-terms table = (c) to serve.** GloVe vectors are precomputed; a nearest-neighbour list per vocabulary word can be materialised offline as a plain table and reviewed by a human. Bing trained on query logs (b), but GloVe can equally be trained on a text corpus. This would be an offline AI-assisted dataset that must pass human review, and the resulting associations are "related", not "synonymous" (lobster/steak), so they are risky as automatic expansions.
- Both engines independently name clicks as the source of semantic knowledge, which supports the conclusion that behaviour data, not algorithms, is the moat.

### Gaps
- **Bing's MEB model is unverified.** A Microsoft Research post, [Make Every feature Binary](https://www.microsoft.com/en-us/research/blog/make-every-feature-binary-a-135b-parameter-sparse-neural-network-for-massively-improved-search-relevance/), appeared in search results (title: a 135B-parameter sparse neural network) but I could not read it. From memory, it is trained on Bing click data and learns term-to-term associations beyond synonyms.
- No primary source was found on Bing's speller, query alteration, entity graph (Satori) or anchor-text use.

---

## 8. Honest limits: what a static curated index can and cannot borrow

### Takeaway
A static index can borrow the architecture and every table-shaped mechanism: lexical scoring, proximity, fields, synonym tables, entity/alias tables, anchor-style document expansion, static priors, deterministic re-rankers, per-signal explanations. It cannot borrow anything whose content comes from live user behaviour or query-time inference, which is where Google's handling of novel, colloquial and long-tail phrasings comes from.

### Cited Findings
- Navboost "cannot help rank documents that have no clicks" (Nayak, October 2023); it memorises 13 months of clicks. — [Search Engine Land](https://searchengineland.com/how-google-search-ranking-works-pandu-nayak-435395)
- Navboost "is not a machine-learning system. It's just a big table." (Eric Lehman, reported 2025-05-13). — [Search Engine Roundtable](https://www.seroundtable.com/google-navboost-not-machine-learning-39400.html)
- The deep models are trained on click and query data, then fine-tuned on rater data; RankBrain "cannot be trained only on human rater data" (Nayak, October 2023, as reported). — [Search Engine Land](https://searchengineland.com/how-google-search-ranking-works-pandu-nayak-435395)
- Google keeps most signals hand-crafted so that "if anything breaks Google knows what to fix" (HJ Kim, 2025-02-18). — [DOJ exhibit PXR0356](https://www.justice.gov/atr/media/1398871/dl)
- Google considers a fully deep-learned ranker "risky" and "very hard to control" (Nayak, October 2023). — [Search Engine Land](https://searchengineland.com/how-google-search-ranking-works-pandu-nayak-435395)
- Google's automatic synonyms had about one truly bad synonym per 50 significantly improved queries (January 2010). — [Matt Cutts blog](https://www.mattcutts.com/blog/google-synonyms/)
- RankEmbed is weaker on infrequent or long-tail queries (remedies exhibits, reported 2025). — [Search Engine Land](https://searchengineland.com/google-abc-ranking-signals-455360)

### Inferences

Summary classification (my inference from the findings above):

| Mechanism | Class | Borrowable by a static no-AI engine? |
|---|---|---|
| Inverted index, postings intersection, body-term scoring (B) | c | Yes |
| Phrase/proximity, field weighting, title match | c | Yes |
| Stemming/lemmatisation | c | Yes |
| Synonym table, serving | c | Yes |
| Synonym mining from corpus co-occurrence | c (offline) | Yes, with human review; sparse on a small corpus |
| Synonym mining from query sessions/logs | b | No |
| Context-dependent synonyms | c to serve, b to mine | Partly, via curated multi-word entries |
| Spelling: edit distance + vocabulary | c | Yes |
| Spelling: Google's 2020 neural speller | a + b | No |
| Knowledge Graph store, alias table | c | Yes, well suited to a closed domain |
| Entity disambiguation at web scale | b (+a) | Not needed at the same difficulty; curate |
| Anchor text / document expansion (A) | c | Yes; concordances are the analogue |
| Navboost / Glue click tables (C) | b to build, c to serve | No, no behaviour data. Golden fixtures are the nearest and much weaker substitute |
| Static quality prior (Q*) | c | Mechanically yes; conceptually risky for scripture |
| Hand-crafted topicality combiner (T*) | c | Yes; the core pattern to copy |
| Twiddlers (deterministic re-rank rules) | c | Yes |
| Per-signal score debugger | c | Yes; maps to explanations |
| RankBrain, DeepRank/BERT, MUM | a + b | No |
| Neural matching / RankEmbed dual encoder | a + b (doc side precomputed) | No, query encoding is neural |
| Passage-level indexing (concept) | c | Yes; inherent in verse/pericope units |
| Bing query vectors / deep ranker | a + b | No |
| Offline word-vector neighbour lists as a reviewed table | c to serve | Possible as an offline dataset aid only |

What cannot be replicated, stated plainly:

1. **Open-vocabulary generalisation.** Neural matching associates phrasings nobody wrote down. A static index only associates what is in its tables; an unseen modern paraphrase with no synonym entry and no shared stem returns nothing useful. The honest behaviour is to say so rather than guess.
2. **Self-correction from use.** Navboost learns which result satisfied users for a query. A static index has no feedback loop; errors persist until a human edits a table. A fixture-driven admission process substitutes editorial effort for traffic, at orders of magnitude less coverage.
3. **Popularity and intent priors.** Knowing which sense of an ambiguous query most people mean comes from logs. A static engine must use a curated default or show both.
4. **Compositional meaning.** BERT-class models read "can you get medicine for someone pharmacy" and understand "for someone". A static engine handling "verses about forgiving someone who isn't sorry" matches concepts (forgiveness, repentance) but not the relation between them, unless that composite is itself a curated concept.
5. **Freshness of language.** Google's tables refresh continuously from behaviour; a static artifact's vocabulary is frozen at build time.

What a small closed-domain engine has that Google lacks: a bounded corpus (about 31,000 verses) and a bounded concept space where exhaustive human curation is feasible, centuries of human-authored "anchor text" (concordances, topical Bibles, cross-reference systems, lectionaries), and no adversarial spam. The A and B columns of Google's ABC can be done well; C cannot be done at all.

Honest positioning: such an engine borrows the pre-2015 Google architecture (lexical core + synonym tables + entity lookup + anchor-style expansion + hand-set combiner + deterministic re-rank) and deliberately omits the click-trained and neural layers. Describing it as "Google-grade understanding" would be inaccurate; "the table-driven half of how Google associates words with concepts, with every association attributable to a named source" is accurate.

### Gaps
- No quantitative public source isolates how much of Google's result quality comes from each layer (lexical vs anchors vs clicks vs neural); the exhibits are qualitative or redacted.
- I found no published evaluation of table-driven concept search against neural search on Bible or other scripture queries; the limits above are reasoned from the mechanisms, not measured.
- The effect of AI Overviews / generative answers (2023 onward) on how Google handles "what does the Bible say about X" queries was out of reach within the fetch budget.
