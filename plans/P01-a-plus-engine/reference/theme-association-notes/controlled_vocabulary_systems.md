# Expert-curated, controlled-vocabulary search systems: how lay wording is mapped to curated concepts and how documents are graded by concept centrality

Research date: 2026-12-09. Every finding below was read this session from the linked page (through a fetch tool that summarises pages, so wording is paraphrase unless in quotation marks). The session's web-fetch budget ran out before several primary texts could be read; those items are listed under **Gaps**, where anything stated from the researcher's background knowledge is labelled *unverified*. Nothing in "Cited Findings" comes from memory.

---

## 1. PubMed / MeSH: Automatic Term Mapping, entry terms, explosion, Major Topic, subheadings, Best Match, Consumer Health Vocabulary, and the 2022-2024 shift to automated indexing

### Takeaway
PubMed is the clearest working precedent for "a curated thesaurus drives search": a typed query is looked up deterministically in translation tables built from MeSH headings and their entry terms, and on a hit the query becomes *heading OR the user's original words* (never heading only). The ranking layer on top is two-stage: a static BM25 pass, then a learned re-ranker over the top 500; and the human indexing that fed the system for decades was fully replaced by automated indexing in 2022 because it could not scale, with humans now curating about one third of records.

### Cited Findings

**Automatic Term Mapping (ATM): mechanism**
- ATM compares untagged query terms against lists of MeSH terms (including UMLS-derived mappings), journal titles, and author names. (NLM Technical Bulletin no. 341, posted 2004-12-10; change implemented 2004-11-22.) — [NLM Technical Bulletin, Nov-Dec 2004](https://www.nlm.nih.gov/pubs/techbull/nd04/nd04_atm.html)
- When a typed term matches a MeSH heading, the term is searched *both* as the heading and as a text word. Example: `hay fever` becomes `"hay fever"[MeSH Terms] OR hay fever[Text Word]`. — [NLM Technical Bulletin, Nov-Dec 2004](https://www.nlm.nih.gov/pubs/techbull/nd04/nd04_atm.html)
- When a typed term matches an *entry term* (a synonym), the query expands three ways: the preferred heading as MeSH, the user's own word as text, and the preferred heading's wording as title/abstract text restricted to records that have not been indexed. Example: `odontalgia` becomes `("toothache"[TIAB] NOT Medline[SB]) OR "toothache"[MeSH Terms] OR odontalgia[Text Word]`. — [NLM Technical Bulletin, Nov-Dec 2004](https://www.nlm.nih.gov/pubs/techbull/nd04/nd04_atm.html)
- Inverted entry terms are searched in natural word order: `viral arthritis` becomes `("infectious arthritis"[TIAB] NOT Medline[SB]) OR "arthritis, infectious"[MeSH Terms] OR viral arthritis[Text Word]`. NLM's stated reason is that the natural-order phrasing is more likely to appear in a citation. — [NLM Technical Bulletin, Nov-Dec 2004](https://www.nlm.nih.gov/pubs/techbull/nd04/nd04_atm.html)
- The stated purpose of the 2004 change was to reach citations that carry no MeSH indexing yet (in-process and OLDMEDLINE records): the curated heading's wording is used as a free-text probe for the un-curated part of the corpus. — [NLM Technical Bulletin, Nov-Dec 2004](https://www.nlm.nih.gov/pubs/techbull/nd04/nd04_atm.html)
- Mapping is one-way: typing "heart attack" searches *heart attack OR myocardial infarction* (the heading), but typing "myocardial infarction" does not add the entry term "heart attack". (Guide updated 2026-10-08.) — [Ohio State University Health Sciences Library PubMed guide](https://hslguides.osu.edu/pubmed/automatic-term-mapping)
- ATM is switched off by the user with any of: double quotes around a phrase, a search field tag, or a wildcard/truncation. PubMed User Guide (last update 2026-09-30): "Search field tags turn off Automatic Term Mapping (ATM)"; "Wildcards turn off Automatic Term Mapping (ATM)". — [PubMed User Guide](https://pubmed.ncbi.nlm.nih.gov/help/)
- PubMed exposes the translation: Search Details in Search History shows the query as typed, the full query that was run, and each individual term translation. (2026-10-08.) — [Ohio State University Health Sciences Library PubMed guide](https://hslguides.osu.edu/pubmed/automatic-term-mapping)
- "Many phrases are recognized by the subject translation table used in PubMed's Automatic Term Mapping (ATM)"; and if a tagged phrase "is not found in the phrase index, the phrase will be broken into separate terms." (2026-09-30.) — [PubMed User Guide](https://pubmed.ncbi.nlm.nih.gov/help/)

**MeSH vocabulary: size, record types, cadence**
- MeSH has 77 topical qualifiers (subheadings), paired with a descriptor to select one aspect of a subject (e.g. `Liver/drug effects`). (Page last reviewed 2026-03-24.) — [NLM, MeSH Record Types](https://www.nlm.nih.gov/mesh/intro_record_types.html)
- Supplementary Concept Records: over 230,000 records carrying over 505,000 terms; they sit outside the tree and link to descriptors through mapping fields. (2026-03-24.) — [NLM, MeSH Record Types](https://www.nlm.nih.gov/mesh/intro_record_types.html)
- Only two check tags remain ("Male", "Female"). (2026-03-24.) — [NLM, MeSH Record Types](https://www.nlm.nih.gov/mesh/intro_record_types.html)
- Release cadence: descriptors and qualifiers are released once a year, typically late November for the following calendar year; supplementary records are updated continually and the XML is refreshed daily Monday-Friday; a "Year End Processing" pass re-syncs existing PubMed citations to the new vocabulary. (Page last modified 2025-07-10.) — [NLM, Introduction to MeSH](https://www.nlm.nih.gov/mesh/introduction.html)
- A concept can be represented three ways in indexing: two descriptors combined (JEJUNAL DISEASES + ENTERITIS for jejunitis), a descriptor plus a subheading (MUSCLES/INJURIES), or a single pre-coordinated descriptor (HEAD INJURIES). (2025-07-10.) — [NLM, Principles of MEDLINE Subject Indexing](https://www.nlm.nih.gov/mesh/intro_indexing.html)
- Specificity: automated indexing "generally provides the most specific MeSH descriptor available", though a broader descriptor may be used if it occurs frequently. (2025-07-10.) — [NLM, Principles of MEDLINE Subject Indexing](https://www.nlm.nih.gov/mesh/intro_indexing.html)

**Best Match ranking: what is static and what is learned**
- Stage 1 is BM25, a classical term-weighting function (not learned). Stage 2 is LambdaMART, a learned re-ranker trained offline, applied to the top 500 stage-1 results. (Fiorini et al., PLoS Biology, August 2018.) — [Fiorini et al. 2018, PMC6112631](https://pmc.ncbi.nlm.nih.gov/articles/PMC6112631)
- Re-ranker features: document features (publication year, publication type, past usage/popularity, document length, language); query-document features (BM25 score, number of query-term matches per field such as title, and 19 text-proximity features); query features (length, special-character count, number of results). Ablation showed publication year, past usage and the BM25 score mattered most. — [Fiorini et al. 2018, PMC6112631](https://pmc.ncbi.nlm.nih.gov/articles/PMC6112631)
- Training labels were user clicks from PubMed search logs ("pseudo-gold standard"), about 46,000 unique queries split 70/30. Offline NDCG: 0.48 for LambdaMART against 0.15 for the previous TF-IDF sort. — [Fiorini et al. 2018, PMC6112631](https://pmc.ncbi.nlm.nih.gov/articles/PMC6112631)
- Online A/B test, 2017-03-01 to 2017-06-08: click-through at 20 was 0.39 for Best Match against 0.32 for date sort; at 3, 0.28 against 0.20. The abstract reports "over 20% increase in user click-through rate". — [Fiorini et al. 2018, PMC6112631](https://pmc.ncbi.nlm.nih.gov/articles/PMC6112631)
- Scale at the time: about 2.5 million users and 3 million searches on an average working day; required throughput about 200 queries/second. — [Fiorini et al. 2018, PMC6112631](https://pmc.ncbi.nlm.nih.gov/articles/PMC6112631)
- The paper says queries are "translated and mapped to fields automatically" before ranking but, in the text read, does not list MeSH-heading match or Major Topic status among the re-ranker's features. — [Fiorini et al. 2018, PMC6112631](https://pmc.ncbi.nlm.nih.gov/articles/PMC6112631)
- Current user documentation (2026-09-30) still describes Best Match as an algorithm that "analyzes each PubMed citation found with your search terms", with top results then "re-ranked for better relevance by a new machine-learning algorithm". — [PubMed User Guide](https://pubmed.ncbi.nlm.nih.gov/help/)

**Consumer Health Vocabulary (lay-to-professional bridge)**
- Zeng & Tse (JAMIA, Jan-Feb 2006) built the pilot from query logs: over 12 million queries submitted to MedlinePlus between October 2002 and September 2003 were mined for common consumer expressions, which were mapped lexically to the UMLS Metathesaurus (2004AA). — [Zeng & Tse 2006, PMC1380193](https://pmc.ncbi.nlm.nih.gov/articles/PMC1380193)
- Editorial process: two reviewers plus a third as tiebreaker judged the expressions matched to each concept and proposed a "consumer-friendly display name"; up to seven reviewers worked over six months. An initial 425 concepts were reviewed; 1,000 concepts had been reviewed by June 2005. — [Zeng & Tse 2006, PMC1380193](https://pmc.ncbi.nlm.nih.gov/articles/PMC1380193)
- Prior studies cited there "consistently found" that 20% to 50% of consumer health expressions were not represented in professional vocabularies. — [Zeng & Tse 2006, PMC1380193](https://pmc.ncbi.nlm.nih.gov/articles/PMC1380193)
- Most unmapped expressions were either variant forms of existing concepts that the algorithms missed (typos, descriptive phrases, part-whole terms) or genuinely missing concepts. — [Zeng & Tse 2006, PMC1380193](https://pmc.ncbi.nlm.nih.gov/articles/PMC1380193)
- Lay usage is heavily concentrated on one form: "kidney stones" made up over 95% of the query expressions mapping to the concept *kidney calculi*. — [Zeng & Tse 2006, PMC1380193](https://pmc.ncbi.nlm.nih.gov/articles/PMC1380193)
- Follow-up (Keselman et al., JAMIA, Jul-Aug 2008): the same ~12 million queries yielded 28,797,199 tokens and 4,928,158 unique n-grams (1-7 tokens); a second set was 23,657 unique words/phrases hand-extracted from consumer bulletin boards (Oct 2003-Nov 2004). After automated mapping, reviewers hand-mapped 753 high-frequency unmapped n-grams and 293 bulletin-board terms. — [Keselman et al. 2008, PMC2442253](https://pmc.ncbi.nlm.nih.gov/articles/PMC2442253)
- Of those 1,046 reviewed terms only 64 (about 6.1%) needed a brand-new concept; 36 of the 64 were narrower than an existing concept and 30 could be built by combining existing terms; 47 of 64 were concepts that could also occur in professional discourse. — [Keselman et al. 2008, PMC2442253](https://pmc.ncbi.nlm.nih.gov/articles/PMC2442253)
- A separate study cited by DeMars & Perruso (Richter & Austin 2012) reported that slightly fewer than half of text words mapped appropriately to MeSH terms. — [DeMars & Perruso 2022, PMC8830400](https://pmc.ncbi.nlm.nih.gov/articles/PMC8830400)

**Shift to automated indexing (curation cost)**
- Timeline (NLM Technical Bulletin posted 2021-12-01): 2002 the Medical Text Indexer (MTI) began suggesting terms to human indexers; 2011 MTI became "first line" indexing with human curation for a set of journals; 2016 pilot of fully automated indexing; 2018 the five-year "MEDLINE 2022" initiative began; by mid-2022 all MEDLINE citations were to be indexed by the automated system (MTIA) with human curation "as indicated". — [NLM Technical Bulletin, Nov-Dec 2021](https://www.nlm.nih.gov/pubs/techbull/nd21/nd21_medline_2022.html)
- Stated reasons: timely access to indexed metadata (goal of indexed citations within 24 hours) and scaling indexing to the volume of published literature. — [NLM Technical Bulletin, Nov-Dec 2021](https://www.nlm.nih.gov/pubs/techbull/nd21/nd21_medline_2022.html)
- Human curation was first a scan of all automatically indexed citations, then narrowed to specific sets (e.g. genes and proteins) "to scale the work". — [NLM Technical Bulletin, Nov-Dec 2021](https://www.nlm.nih.gov/pubs/techbull/nd21/nd21_medline_2022.html)
- MTIA itself was a *curated rules system*: a dictionary of MeSH terms, synonyms and trigger phrases with rules built and refined by people over many years. It was replaced in 2024 (announcement dated 2024-04-29) by MTIX, a neural network trained on MEDLINE citations from 2007-2022 using title, abstract, journal name, publication year and indexing year. — [NLM Technical Bulletin, Mar-Apr 2024](https://www.nlm.nih.gov/pubs/techbull/ma24/ma24_mtix.html)
- Measured quality on about 40,000 citations (2017-2022), F1 for the rules system vs the neural system: overall 58% vs 74%; check tags 62% vs 87%; publication types 67% vs 88%. The neural system applies about 50% more correct terms at similar precision. — [NLM Technical Bulletin, Mar-Apr 2024](https://www.nlm.nih.gov/pubs/techbull/ma24/ma24_mtix.html)
- About one third of automatically indexed articles still receive human curation, focused on high-impact areas (systematic reviews, clinical trials, genes/proteins). — [NLM Technical Bulletin, Mar-Apr 2024](https://www.nlm.nih.gov/pubs/techbull/ma24/ma24_mtix.html)
- Current NLM wording (2025-07-10): indexing "has been automated since 2022"; curators review selected sets and can add or delete descriptors. — [NLM, Principles of MEDLINE Subject Indexing](https://www.nlm.nih.gov/mesh/intro_indexing.html)

### Inferences
- The ATM rewrite rule is the transferable design: on an alias hit, search **(curated concept) OR (the user's literal words)**, plus the preferred label's wording as plain text for documents the curators never tagged. The curated layer adds recall without ever replacing lexical matching, and it stays explainable because the translation is shown to the user.
- The one-way direction (alias to heading, never heading to alias) is a precision control: a lay phrase reaches the concept, but a user who typed the precise term does not get the looser lay wording added.
- For a no-AI-at-runtime engine, the part of PubMed that carries over unchanged is everything before the re-ranker: table lookup, OR-expansion and BM25 are all deterministic. The learned stage relies on click logs and usage popularity that a small deterministic engine does not have, and its top features (recency, popularity) have no analogue in a fixed scripture corpus.
- The Consumer Health Vocabulary numbers suggest where editorial effort pays: lay expressions mostly need **new aliases for existing concepts, not new concepts** (about 94% of hand-reviewed high-frequency unmapped terms attached to an existing concept), and one lay form usually dominates. A query-log-driven alias pass of roughly a thousand reviewed terms was a six-month job for a handful of reviewers.
- NLM's own history is a cost signal: even a national library with decades of investment could not sustain per-document human indexing, and its hand-built rules system scored 58% F1 against its own human gold standard. Per-document human grading is the expensive part; the vocabulary (annual release) is comparatively cheap to maintain.

### Gaps
- **Order of the ATM translation tables was not confirmed.** The User Guide section that states it lies in a part of the page the fetch tool did not return, and the budget ran out before a retry. *Unverified, from background knowledge:* the documented order is Subject (MeSH) table, then Journals, then Author (and Investigator/Collaborator) indexes; the longest phrase is tried first, and on no match the rightmost word is dropped and the lookup repeated; a MeSH match is searched as the heading plus All Fields. Verify at the User Guide appendix "Automatic Term Mapping (ATM)" before relying on it.
- **Contents of the Subject translation table** (entry terms, British/American spellings, singular/plural forms, UMLS-derived synonyms, pharmacologic actions) not confirmed this session beyond "MeSH terms including UMLS mappings".
- **Tree explosion not confirmed from a primary source this session.** *Unverified:* a MeSH search automatically includes all narrower headings beneath the heading in the tree, and `[mh:noexp]` turns this off.
- **Major Topic `[majr]` not confirmed this session.** *Unverified:* indexers mark with an asterisk the headings that are the main point of the article; `[majr]` restricts to those; citations typically carry on the order of 10-15 headings with a few marked major. The 2021 bulletin does confirm the automated indexer was given a refinement for "application of IM designation" (IM = Index Medicus = major). This is the single most relevant precedent for *grading* centrality and should be verified at NLM's `intro_retrieval.html` and the PubMed MeSH tutorial.
- **Counts of MeSH descriptors and entry terms for the 2026 edition** were not found (the pages read give only qualifiers and supplementary-record counts).
- Size of the final Consumer Health Vocabulary as loaded into UMLS, and its current maintenance status, not found. The two papers read describe a pilot and an extension, not the finished vocabulary.
- No cost-per-article or indexer-headcount figure was found for human MEDLINE indexing.

---

## 2. Legal: West Key Number System, headnotes, and citators

### Takeaway
West's system is the closest structural analogue to a topical concordance: attorney-editors write a short statement for each discrete point of law in a case and file each statement under one node of a fixed hierarchy of roughly 100,000 points, so "topic to passage" links are made at the passage level, by humans, in editor-normalised wording.

### Cited Findings
- The Key Number System began with 7 primary categories (persons, property, contracts, torts, crime, remedies, government) and has grown to more than 400 topics and nearly 100,000 distinct legal points (Key Numbers), arranged hierarchically. (Thomson Reuters, published 2025-05-20.) — [Thomson Reuters, "Why you need the West Key Number System"](https://legal.thomsonreuters.com/blog/why-you-need-the-west-key-number-system/)
- The system is reviewed by bar-admitted attorney editors, who draft the headnotes; Thomson Reuters states this lets topics include relevant cases "even when those cases use unusual wording". — [Thomson Reuters, "Why you need the West Key Number System"](https://legal.thomsonreuters.com/blog/why-you-need-the-west-key-number-system/)
- Key Numbers are identical across jurisdictions and products, so a number found on one case retrieves cases on the same point anywhere. — [Thomson Reuters, "Why you need the West Key Number System"](https://legal.thomsonreuters.com/blog/why-you-need-the-west-key-number-system/)
- Search surfaces: one box searches all headnote text; a second searches only the topic/Key Number labels; a user can search within a single Key Number and switch jurisdiction; and plain-language search (WestSearch Plus) returns links to relevant Key Numbers from a query typed in the main box. — [Thomson Reuters, "Why you need the West Key Number System"](https://legal.thomsonreuters.com/blog/why-you-need-the-west-key-number-system/)
- Headnotes "identify discrete legal concepts within a case"; indexing "assigns each headnote from a case to a specific, discrete legal topic". Example path for one headnote of *Roe v. Wade*: Constitutional Law > Constitutional Rights, in General > In General > Strict or Heightened Scrutiny: Compelling Interest (92k1053). (Guide updated 2026-04-13.) — [University of Florida law library guide](https://guides.law.ufl.edu/legalresearch/headnotes)
- West and Lexis differ in the wording of the unit: West editors write the headnote (language "typically tracks the court's opinion"); Lexis editors lift the wording directly from the case and file it in a Topic System the guide calls "not as sophisticated". — [University of Florida law library guide](https://guides.law.ufl.edu/legalresearch/headnotes)
- Headnotes link to the exact place in the opinion where the point is discussed, and to other cases on the same concept. A citator report (KeyCite or Shepard's) can be restricted to a single headnote, so that only later cases citing the case *for that point* are shown. — [University of Florida law library guide](https://guides.law.ufl.edu/legalresearch/headnotes)

### Inferences
- The legal model grades centrality structurally rather than numerically: a case is linked to a heading only through a specific passage that states the point, and one case carries many headnotes. Centrality is therefore "this passage is *about* this point" (a headnote exists) versus mere mention (text match only). This maps directly onto verse-level topical entries.
- Two separate search targets (headnote text vs heading labels) is a design worth noting: the lay query can match the editor's normalised sentence even when it matches neither the heading name nor the source text.
- Citation restricted by headnote is an *association* signal that is still curated-anchored: "other documents that cite this passage for this point". The scripture analogue is cross-reference data filtered by shared topic.

### Gaps
- No figures found for the number of headnotes, the number of attorney-editors, or editorial cost.
- How Westlaw's ranking weights Key Number assignment against text match is not publicly documented in anything read; no source found.
- Whether a headnote/Key Number assignment carries any graded strength (primary vs secondary classification) was not established.

---

## 3. Libraries: LCSH, cross-references, SKOS, FAST, and the vocabulary-problem evidence

### Takeaway
Library practice supplies the data model (one preferred label, any number of alternative and hidden labels, broader/narrower/related links) and the foundational evidence for why it is needed: two people choose the same word for the same thing less than 20% of the time, so a single curated label fails 80-90% of the time and the measured remedy is many aliases per concept.

### Cited Findings

**The vocabulary problem (Furnas, Landauer, Gomez, Dumais; CACM, November 1987)**
- Spontaneous word choice was studied in five application-related domains; in every case the probability that two people favoured the same term was below 0.20, variability the authors call "surprisingly large". — [Furnas et al. 1987, abstract](https://honnef.co/notes/references/furnasvocabularyproblemhumansystem1987)
- Access through one designer's favourite single word "will result in 80-90 percent failure rates in many common situations". — [Furnas et al. 1987, abstract](https://honnef.co/notes/references/furnasvocabularyproblemhumansystem1987)
- The optimal strategy derived is "unlimited aliasing", which the abstract says can give "several-fold improvements". — [Furnas et al. 1987, abstract](https://scrapbox.io/UIPedia/George_Furnas:_The_vocabulary_problem_in_human-system_communication)
- Restated by Deerwester, Dumais, Furnas, Landauer & Harshman (1990): "two people choose the same main key word for a single well-known object less than 20% of the time." — [Deerwester et al. 1990](https://www.stat.cmu.edu/~cshalizi/350/2008/readings/Deerwester-et-al.pdf)
- Same paper on what aliasing costs: small interactive databases showed "monotonic improvements in recall rate without overall loss of precision" as more indexing terms were added, but whether this holds in very large databases "remains to be determined". — [Deerwester et al. 1990](https://www.stat.cmu.edu/~cshalizi/350/2008/readings/Deerwester-et-al.pdf)
- Same paper on the two failure modes: "The prevalence of synonyms tends to decrease the 'recall' performance of retrieval systems"; polysemy is a factor underlying poor precision; with automatic term expansion "some added terms may have different meaning from that intended", leading to "rapid degradation of precision". — [Deerwester et al. 1990](https://www.stat.cmu.edu/~cshalizi/350/2008/readings/Deerwester-et-al.pdf)
- Same paper's dissent on curated vocabularies with human intermediaries: "Not only is this solution extremely expensive, but it is not necessarily effective." — [Deerwester et al. 1990](https://www.stat.cmu.edu/~cshalizi/350/2008/readings/Deerwester-et-al.pdf)

**Library of Congress Subject Headings (LCSH)**
- The 44th edition (2022) contains 382,713 headings; roughly 4,000 are added per year, with the digital version updated daily. — [ISKO Encyclopedia of Knowledge Organization, "LCSH"](https://www.isko.org/cyclo/lcsh)
- Cross-reference structure: USE (see), UF / Used For (non-preferred synonyms), BT, NT, RT. These thesaurus tags were adopted in 1987 and first printed in the 11th edition (1988), replacing the older *see / x / xx / sa* notation, with no one-to-one mapping between old and new. — [ISKO Encyclopedia of Knowledge Organization, "LCSH"](https://www.isko.org/cyclo/lcsh)
- Critics say the relabelling did not make it a true thesaurus (Dykstra 1988: "disguised as a thesaurus"); a 2023 study (Furner & Hjørland) found asymmetric and misplaced relations. — [ISKO Encyclopedia of Knowledge Organization, "LCSH"](https://www.isko.org/cyclo/lcsh)
- User behaviour: Larson (1991) found failed subject searches push users away from the subject index toward title-keyword searching; Gross & Taylor (2005) defended subject headings; Furner & Hjørland (2023) report findings supporting Larson. — [ISKO Encyclopedia of Knowledge Organization, "LCSH"](https://www.isko.org/cyclo/lcsh)
- FAST was derived from LCSH from about 1998 on facet-analytic, post-coordinate principles; it has not replaced LCSH and "appears much less used". — [ISKO Encyclopedia of Knowledge Organization, "LCSH"](https://www.isko.org/cyclo/lcsh)

**SKOS (W3C Recommendation, 18 August 2009)**
- `skos:prefLabel`, `skos:altLabel` and `skos:hiddenLabel` are pairwise disjoint (a string cannot be both preferred and alternative for the same concept), and a concept has at most one preferred label per language. — [W3C SKOS Reference](https://www.w3.org/TR/skos-reference/)
- Hidden labels exist specifically for text search: they let a user reach the concept with strings that are never displayed, e.g. "The user may, for example, enter mis-spelled words." — [W3C SKOS Reference](https://www.w3.org/TR/skos-reference/)
- `skos:broader` / `skos:narrower` assert direct links only and are not transitive; `broaderTransitive` / `narrowerTransitive` are the transitive closures, by convention inferred rather than asserted. `skos:related` is symmetric, not transitive, and disjoint with `broaderTransitive`. — [W3C SKOS Reference](https://www.w3.org/TR/skos-reference/)
- Documentation properties: note, changeNote, definition, editorialNote, example, historyNote, scopeNote. — [W3C SKOS Reference](https://www.w3.org/TR/skos-reference/)

### Inferences
- The Furnas result sets the size of the alias job: if agreement on a single word is under 20%, a concordance heading reached only by its own name will miss the large majority of lay queries. Alias lists, not better heading names, are the measured remedy.
- The three SKOS label tiers map cleanly onto a deterministic engine: *preferred* = the label shown in the explanation; *alternative* = legitimate synonyms that may also be shown; *hidden* = match-only strings (misspellings, modern slang, awkward phrasings) that must never appear in an explanation. Keeping the three disjoint is what keeps explanations honest.
- SKOS's separation of direct `broader` from the transitive closure gives a ready-made way to grade hierarchy expansion: a hit via the concept itself, via a direct child, and via a distant descendant can be scored differently, and `related` can be kept out of automatic expansion entirely.
- The Deerwester caveat is the precision warning: aliasing was shown not to hurt precision only in *small* collections with *manually chosen* aliases. Automatic or bulk expansion is where precision collapsed.

### Gaps
- **Full text of Furnas et al. 1987 could not be fetched** (ACM returned an error). So the per-domain agreement figures, the success rate as a function of number of aliases, and the precision cost of aliasing are not sourced here. *Unverified, from background knowledge:* per-domain agreement ran roughly 7-18%; single best term success about 15-35%; with many aliases per object success rose to roughly 75-85% in the recipes study; and the more aliases, the more often one word pointed at several objects, which the paper proposed handling by returning a ranked choice list rather than a single answer. These numbers need checking against the paper (DOI 10.1145/32206.32212).
- No quantitative study was read on how often library-catalogue queries match LCSH headings verbatim. Classic transaction-log studies exist but none was retrieved.
- FAST size and facet list not confirmed (the OCLC page could not be fetched). *Unverified:* about 1.7-1.9 million headings across 8 facets.
- LCSH rules on parenthetical qualifiers for homographs were not covered by the source read.
- SKOS mapping properties (exactMatch, closeMatch, broadMatch) and the exact definition of scopeNote were in a truncated part of the specification.

---

## 4. E-commerce and site search: curated synonym dictionaries and zero-result mining

### Takeaway
Commercial site search documents the same loop in operational form: watch the queries that return nothing, add synonyms for them by hand, and prefer one-way synonyms and "rank exact above synonym" settings because polysemous and very common words are the documented way a synonym list damages precision.

### Cited Findings
- Algolia defines four synonym types: regular (all terms mutually interchangeable), one-way (the input term finds its synonyms but not the reverse), alternative corrections (a synonym is scored as if it were a one- or two-typo match, so exact matches rank above it), and placeholders. (Doc retrieved 2026-10-29.) — [Algolia, Adding synonyms](https://www.algolia.com/doc/guides/managing-results/optimize-search-results/adding-synonyms.md)
- One-way synonyms are the recommended form when a broader term should find a narrower one but not the reverse. — [Algolia, Adding synonyms](https://www.algolia.com/doc/guides/managing-results/optimize-search-results/adding-synonyms.md)
- Documented cases where synonyms should *not* be used: words with several meanings (example given: `sneakers ⇔ baskets`), very common words (they flood results), and general overuse. Where a synonym is valid only in some categories, the advice is to put a searchable keyword on those records instead of a global synonym. — [Algolia, Adding synonyms](https://www.algolia.com/doc/guides/managing-results/optimize-search-results/adding-synonyms.md)
- Synonyms do not chain (A=B and B=C does not give A=C), multi-word synonyms match only as an exact sequence, and singular/plural forms each need their own entries. — [Algolia, Adding synonyms](https://www.algolia.com/doc/guides/managing-results/optimize-search-results/adding-synonyms.md)
- With alternative corrections, a search for "trousers" ranks records containing "trousers" above records matched via "pants". — [Algolia, Adding synonyms](https://www.algolia.com/doc/guides/managing-results/optimize-search-results/adding-synonyms.md)
- Source of new synonyms: search analytics for queries with few or no results; an automated assist ("AI Synonyms" / dynamic synonym suggestions) proposes pairs by detecting queries that users typed and then edited, and a human accepts each suggestion. — [Algolia, Adding synonyms](https://www.algolia.com/doc/guides/managing-results/optimize-search-results/adding-synonyms.md)
- Algolia's recommended sequence for zero-result queries: review analytics (top queries, and especially searches with no results); fix the data by adding varied phrasings and keywords to records; then add synonyms for industry terms and spelling variants; only then fall back to relaxing the query (`removeWordsIfNoResults`, `optionalWords`); and finally show suggestions on the no-results page. — [Algolia, Empty or insufficient results](https://www.algolia.com/doc/guides/managing-results/optimize-search-results/empty-or-insufficient-results.md)

### Inferences
- "Alternative corrections" is a simple, deterministic precedent for **grading by match path**: an alias hit is treated as inherently weaker evidence than a literal hit, by a fixed penalty rather than by a model.
- The category-scoped keyword advice is the e-commerce form of the thesaurus rule against ambiguous short aliases: when an alias is right only in one context, attach it to the documents (or the concept), not to the global synonym table.
- No transitive chaining is a precision safeguard worth copying: every alias-to-concept edge is individually reviewed, and nothing is reachable by composition.
- The ordering "enrich the records first, add synonyms second, relax the query last" matches the ATM design: curated links first, lexical fallback last.

### Gaps
- Elastic and Amazon practices were not researched this session (budget). No sourced findings on Elasticsearch synonym-graph filters, Amazon query-to-category classification, or "searchandising" rule engines.
- No figures were found for typical zero-result rates, synonym-list sizes, or the effort teams spend maintaining them.
- Query-to-category mapping and merchandising rules are not covered by the two Algolia pages read.

---

## 5. Thesaurus construction standards (ANSI/NISO Z39.19, ISO 25964) and indexing rules

### Takeaway
The governing standard names "translation" of everyday language into the indexing vocabulary as the first purpose of vocabulary control, and prescribes three tools for it: equivalence relationships for synonyms, scope notes, and parenthetical qualifiers for homographs. Only the summary and table of contents of the standard were read; the rule text itself was not.

### Cited Findings
- ANSI/NISO Z39.19-2005 lists five purposes of vocabulary control: (1) **translation**, converting the natural language of authors, indexers and users into a vocabulary usable for indexing and retrieval; (2) consistency; (3) indication of relationships; (4) label and browse; (5) retrieval. — [Z39.19 summary, M. Zeng](https://marciazeng.metadataetc.org/Z3919/1need.htm)
- The two language problems the standard sets out to control: "Two or more words or terms can be used to represent a single concept" (examples: salinity/saltiness; VHF/Very High Frequency) and "Two or more words that have the same spelling can represent different concepts" (example: *Mercury* as planet, metal, automobile, or mythical being). — [Z39.19 summary, M. Zeng](https://marciazeng.metadataetc.org/Z3919/1need.htm)
- The three principal methods of control: defining the scope/meaning of terms; using the equivalence relationship to link synonymous and nearly synonymous terms; and distinguishing among homographs. — [Z39.19 summary, M. Zeng](https://marciazeng.metadataetc.org/Z3919/1need.htm)
- "Parenthetical qualifiers to control ambiguity" (standard section 6.2.1) are listed as a precision device; preferred terms plus equivalence relationships (section 5.3.2) are the synonym control. — [Z39.19 summary, M. Zeng](https://marciazeng.metadataetc.org/Z3919/1need.htm)
- Structure of the standard relevant to an alias layer: section 6.2 scope (6.2.1 Homographs, 6.2.2 Scope Notes, 6.2.3 History Notes); section 8.2 Equivalence Relationships, subdivided into 8.2.1 Synonyms, 8.2.2 Lexical Variants, 8.2.3 Near-Synonyms, 8.2.4 Generic Posting, 8.2.5 Cross-references to Elements of Compound Terms; section 5.3.5 on using warrant to select terms; 11.1.7 Levels of Specificity; 11.2 Testing and Evaluation; 11.3 Maintenance (11.3.1 Updating the Vocabulary, 11.3.2 Vocabulary Updates and Database Records). — [Z39.19 table of contents, M. Zeng](https://marciazeng.metadataetc.org/Z3919/8Z3919toc.htm)
- The standard distinguishes four vocabulary types of increasing structure: list, synonym ring, taxonomy, thesaurus (section 5.4). — [Z39.19 table of contents, M. Zeng](https://marciazeng.metadataetc.org/Z3919/8Z3919toc.htm)

### Inferences
- The standard's subdivision of equivalence (true synonyms, lexical variants, near-synonyms, generic posting) is a ready classification for alias entries, and the classes carry different risk: lexical variants are safe, near-synonyms and generic posting (filing a narrower lay term under a broader heading) are where precision is lost. Recording the class per alias allows different weights per class.
- The homograph rule answers the short-ambiguous-word problem directly: an ambiguous string is never itself a heading; each sense is a separate qualified heading ("Mercury (planet)", "Mercury (metal)"), and the bare string becomes an entry point that offers a choice between senses rather than resolving silently to one.
- A "synonym ring" (no preferred term, all members equal) versus a thesaurus (one preferred term with USE references) is the same distinction as Algolia's regular versus one-way synonyms.

### Gaps
- **The rule text of Z39.19 was not read** (the NISO PDF fetch was refused when the budget ran out). Exact wording on homograph qualifiers, scope notes, near-synonyms, warrant (literary/user/organisational), specificity, and maintenance from search logs is unsourced here. The PDF is at the NISO link in the search results: [NISO Z39.19 PDF](https://groups.niso.org/higherlogic/ws/public/download/6484/Guidelines%20for%20the%20Construction,%20Format,%20and%20Management%20of%20Monolingual%20Controlled%20Vocabularies.pdf).
- **ISO 25964 was not researched.**
- **Back-of-the-book indexing practice was not researched** (double-posting, see/see-also conventions, treatment of personal names such as "Job (person)" vs "job (work)").
- No source read gives a concrete rule that forbids mapping a single short ambiguous word to one heading; the inference above is drawn from the homograph principle, not quoted.

---

## 6. Evidence: controlled vocabulary vs free text vs both

### Takeaway
The one study read in full found the curated-heading search beat the free-text search on both recall (75% vs 54%) and precision (47.7% vs 34.4%), yet each method found hundreds of relevant items the other missed, and the authors recommend combining them. This matches the design of PubMed's own query rewriting.

### Cited Findings
- DeMars & Perruso (Journal of the Medical Library Association, January 2022; topic: psychosocial factors in young people with type 1 diabetes; gold standard of 1,521 relevant articles): MeSH-only strategy recall 75% (1,139/1,521), precision 47.7%; text-word-only strategy recall 54% (822/1,521), precision 34.4%. — [DeMars & Perruso 2022, PMC8830400](https://pmc.ncbi.nlm.nih.gov/articles/PMC8830400)
- Complementarity in the same study: 692 relevant articles were found only by the MeSH strategy, 372 only by the text-word strategy, 450 by both. — [DeMars & Perruso 2022, PMC8830400](https://pmc.ncbi.nlm.nih.gov/articles/PMC8830400)
- Within PubMed alone, MeSH found 81.4% and text words 49.8% of the 1,367 relevant PubMed articles. — [DeMars & Perruso 2022, PMC8830400](https://pmc.ncbi.nlm.nih.gov/articles/PMC8830400)
- 236 relevant articles (15.5%) were unindexed or had no MeSH terms in PubMed, so a heading-only search there could not reach them. — [DeMars & Perruso 2022, PMC8830400](https://pmc.ncbi.nlm.nih.gov/articles/PMC8830400)
- Authors' conclusion: the MeSH strategy gave greater recall and precision but was more complicated to design; "The combination of text-word and MeSH strategies is recommended to achieve the most comprehensive results." — [DeMars & Perruso 2022, PMC8830400](https://pmc.ncbi.nlm.nih.gov/articles/PMC8830400)
- Prior work cited there (no numbers given): Haynes et al. 1994 found combining MeSH and text words improved precision and recall; Jenuwine & Floyd 2004 and Chang et al. 2006 found text-word searching retrieved more but excluded irrelevant articles poorly. — [DeMars & Perruso 2022, PMC8830400](https://pmc.ncbi.nlm.nih.gov/articles/PMC8830400)
- Dissenting view from the IR side (Deerwester et al. 1990): controlled vocabularies with human intermediaries are "extremely expensive" and "not necessarily effective". — [Deerwester et al. 1990](https://www.stat.cmu.edu/~cshalizi/350/2008/readings/Deerwester-et-al.pdf)

### Inferences
- In this study about a quarter of all relevant items (372 of 1,521) were reachable only by free text and nearly half (692) only by headings, so neither layer is redundant. The curated layer is the larger contributor, but dropping lexical matching would have lost a quarter of the answers.
- The 15.5% "not indexed at all" figure is the standing argument for the ATM-style fallback: any curated layer has coverage holes, and the preferred label's wording searched as plain text is what covers them.
- The result is one topic in one domain with a single pair of strategies; it supports "combine both" but should not be quoted as a general effect size.

### Gaps
- **Cranfield, Hersh and Savoy were not researched** (budget). No sourced numbers here for the Cranfield finding on single-term natural-language indexing vs controlled vocabulary, for Hersh's medical IR evaluations, or for Savoy's combined-indexing experiments. *Unverified, from background knowledge:* Cranfield II (Cleverdon, 1960s) found uncontrolled single terms performed as well as or better than controlled vocabulary, and later test-collection work (including Savoy's on bibliographic records) generally found manual and automatic indexing perform comparably alone and best combined.
- Combined-strategy recall and precision were not reported as single figures in DeMars & Perruso.
- No evidence was found on controlled vocabulary vs free text for short, closed, heavily studied corpora (such as scripture) as opposed to large bibliographic databases.
- No test-collection result was found that isolates the effect of *graded* heading assignment (major vs non-major) on ranking quality.
