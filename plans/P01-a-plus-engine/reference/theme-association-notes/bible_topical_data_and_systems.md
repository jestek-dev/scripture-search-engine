# Bible-specific topical search systems and open/public-domain topic→passage datasets

Research date: 2026-12-09. Method notes for the report writer:

- "Measured" means I downloaded the file in this session and counted rows myself; the number is not a publisher claim.
- The WebFetch budget ran out mid-task, so several planned sources were never opened. Everything I could not open is listed under Gaps, not asserted.
- GitHub's API and HTML were blocked in this session; GitHub facts come from raw README files or earlier WebFetch reads.

## 1. Datasets: which sources could legally feed a merged, multi-source internal topical concordance?

### Takeaway
The legally clean core is the 19th-century public-domain set (Nave, Torrey, TSK, Easton, Smith, ISBE, Hitchcock) plus the CC BY OpenBible.info topic and cross-reference files, which are the only large sources with graded links. Three modern finds matter: the Berean topical index spreadsheet (about 11,900 main topics and 117,000 topic→verse rows, merging Nave, Torrey, OpenBible and Bible Hub), the UBS semantic-domain dictionaries (the Louw–Nida descendant, now CC BY-SA 4.0), and unfoldingWord translationWords (CC BY-SA 4.0). ShareAlike and unclear-licence items need a separate decision before they enter a shipped artifact.

### Cited Findings

#### 1a. Classic public-domain topical works

**Nave's Topical Bible (Orville J. Nave)**
- Original copyrights are 1896 and 1897; Nave (1841–1917) was a US Army chaplain and the work took fourteen years. — [Wikipedia](https://en.wikipedia.org/wiki/Nave%27s_Topical_Bible)
- The size claim is "over 20,000 topics" with Scripture "quoted over 100,000 times", and one citation may appear under several headings. — [Wikipedia](https://en.wikipedia.org/wiki/Nave%27s_Topical_Bible)
- The 20,000 figure counts topics and subtopics together: CrossWire says "The title page states that this work consists of 20,000+ topics and subtopics, and 100,000 references to the Scriptures." — [CrossWire ModInfo Nave](https://crosswire.org/sword/modules/ModInfo.jsp?modName=Nave)
- BibleGateway repeats the same figures: "over 20,000 topics and subtopics with more than 100,000 associated Scripture references". — [BibleGateway topical info](https://biblegateway.com/topical/info)
- Licence: the CrossWire SWORD module "Nave" (v3.0, 2008-11-29) has Distribution License "Public Domain". — [CrossWire ModInfo Nave](https://crosswire.org/sword/modules/ModInfo.jsp?modName=Nave)
- Machine-readable copy: the CrossWire SWORD module (compressed dictionary format) is the cleanest verified source. — [CrossWire ModInfo Nave](https://crosswire.org/sword/modules/ModInfo.jsp?modName=Nave)
- Structure (from the Berean spreadsheet, which carries Nave/Torrey-style headings): "Topic: sub-heading" then verse lists, ungraded, e.g. "Aaron: Age of, at Death", "Aaron: Character of". — [BSB topical index xlsx](https://bereanbible.com/bsb_topical_index.xlsx)
- Quality problem: OpenBible's author rejected Nave as a seed because "a lot of the 'topics' are obscure, often just names of biblical people", and the English is dated ("how many people search for Bible verses about abstemiousness?"). — [OpenBible technical notes, 2007](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)
- Overlap evidence: only "about 750" of OpenBible's roughly 4,000 query-derived topics also occurred in Nave. — [OpenBible technical notes, 2007](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)

**Torrey's New Topical Textbook (R. A. Torrey)**
- Published Chicago: Revell, c1897; "628 entries and over 20,000 scripture references". — [Wikipedia](https://en.wikipedia.org/wiki/Torrey%27s_Topical_Textbook); [CCEL work info](https://ccel.org/ccel/torrey/ttt.html)
- Conflicting size claim: Bible Hub says Torrey "contains over 20,000 topics and over 50,000 Scripture references". CCEL and Wikipedia agree on 628 entries, so Bible Hub's "20,000 topics" most likely counts sub-points; I did not count it myself. — [Bible Hub topical](https://biblehub.com/topical/); contradicted by [CCEL](https://ccel.org/ccel/torrey/ttt.html)
- Licence: CrossWire module "Torrey" (v1.3, 2001-12-15) is "Public Domain". Its note says the text is from a Sword of the Lord reprint: "No copyright notice appears on the book, and it is a reprint of the original edition which is out of copyright." — [CrossWire ModInfo Torrey](https://crosswire.org/sword/modules/ModInfo.jsp?modName=Torrey)
- Machine-readable copies: CCEL offers ThML (XML), plain UTF-8 text and HTML; CrossWire offers the SWORD module. — [CCEL](https://ccel.org/ccel/torrey/ttt.html); [CrossWire](https://crosswire.org/sword/modules/ModInfo.jsp?modName=Torrey)
- Tradition note: CCEL says it is preferred "particularly ... within the Reformed and Baptist traditions". — [CCEL](https://ccel.org/ccel/torrey/ttt.html)

**Treasury of Scripture Knowledge (TSK)**
- CrossWire description: "five-hundred thousand scripture references and parallel passages by Canne, Browne, Blayney, Scott, and others about 1880"; Distribution License "Public Domain"; module v1.4 (2001-12-15); typed as a Commentary (verse-keyed). — [CrossWire ModInfo TSK](https://crosswire.org/sword/modules/ModInfo.jsp?modName=TSK)
- TSK-Online repeats "over 500,000 Scripture references" and describes them as "a collection of many authors work over many centuries". — [TSK-Online About](https://thetreasuryofscriptureknowledge.com/Home/About)
- The 500,000 figure is a title-page claim. The OpenBible cross-reference file, which draws "primarily" on TSK, holds 344,799 rows (measured). — [OpenBible cross-references](https://www.openbible.info/labs/cross-references/); [data file](https://a.openbible.info/data/cross-references.zip)
- Structure: verse→verse links keyed by a word or phrase of the source verse, ungraded; it is not a topic index.

**Thompson Chain-Reference Bible**
- First edition 1908 (Methodist Book Concern), by Frank Charles Thompson. Later copyright years: 1917, 1929, 1934, 1957, 1964, 1982, 1988, 2022. — [Wikipedia](https://en.wikipedia.org/wiki/Thompson_Chain-Reference_Bible)
- "over 4,000 chain topics"; each topic is numbered, verses carry a margin pointer to the next link, and topics divide into lettered sections and numbered subtopics. — [Wikipedia](https://en.wikipedia.org/wiki/Thompson_Chain-Reference_Bible)
- Rights: HarperCollins Christian Publishing bought the product assets from Kirkbride on 2020-12-03; Zondervan stewards the brand. — [Wikipedia](https://en.wikipedia.org/wiki/Thompson_Chain-Reference_Bible)
- A 1908 scan is on the Internet Archive, tagged "Public Domain" by the uploader, as page images with autonomous Tesseract OCR (script detection partly "Fraktur"). There is no structured data. — [Internet Archive](https://archive.org/details/thompson-chain-reference-bible-1908-original)

**Dictionaries and name lists (topic→article with embedded references)**
- Easton's Bible Dictionary: "M.G. Easton M.A., D.D., Illustrated Bible Dictionary, Third Edition, published by Thomas Nelson, 1897"; "Public Domain -- Copy Freely"; CrossWire module v2.0.1. — [CrossWire ModInfo Easton](https://crosswire.org/sword/modules/ModInfo.jsp?modName=Easton)
- Easton in structured form: Theographic ships 6,519 Easton entries linked to people and places. — [Theographic README](https://github.com/robertrouse/theographic-bible-metadata)
- Smith's Bible Dictionary: "by Dr. William Smith. (1884) Public domain"; CrossWire module v1.3. — [CrossWire ModInfo Smith](https://crosswire.org/sword/modules/ModInfo.jsp?modName=Smith)
- ISBE: James Orr general editor, labelled "1844-1913 ed."; Distribution License "Public Domain"; CrossWire module v2.2 (2009-09-07). — [CrossWire ModInfo ISBE](https://crosswire.org/sword/modules/ModInfo.jsp?modName=ISBE)
- Hitchcock's Bible Names: taken "from 'Hitchcock's New and Complete Analysis of the Holy Bible,' published in the late 1800s"; "well over 2,500 Bible and Bible-related proper names and their meanings"; "Some Hebrew words of uncertain meaning have been left out"; Public Domain. It is a name→meaning list, not name→passage. — [CrossWire ModInfo Hitchcock](https://crosswire.org/sword/modules/ModInfo.jsp?modName=Hitchcock)

#### 1b. Modern open datasets with topic→verse links

**OpenBible.info Topical Bible (Stephen Smith, launched June 2007)**
- Licence: the site footer says "Unless otherwise indicated, all content is licensed under a Creative Commons Attribution License", linking to creativecommons.org/licenses/by/4.0/. The file headers say "CC-BY License: www.openbible.info/topics". — [OpenBible topics](https://www.openbible.info/topics/); [topic-votes.txt](https://a.openbible.info/data/topic-votes.txt)
- Vote counts are downloadable: "The topical data and the raw counts are available for download (updated weekly)." — [OpenBible topics](https://www.openbible.info/topics/)
- Raw votes file (measured, generated 2026-12-07): 470,280 topic→passage rows across 6,751 topics; columns are Topic, Start Verse ID, End Verse ID, Votes; verse IDs are bbcccvvv; median 33 rows per topic. — [topic-votes.txt](https://a.openbible.info/data/topic-votes.txt)
- Scores file (measured, generated 2026-12-07): 71,401 rows across 6,713 topics; columns are Topic, OSIS reference, "Quality Score (based on percentage of votes for the passage)". The lowest score present is 2 (33,520 rows), so it is a filtered subset of the votes file. — [topic-scores.zip](https://a.openbible.info/data/topic-scores.zip)
- Links may be verse ranges (e.g. "10 commandments → Exod.20.1-Exod.20.26"), and overlapping ranges appear as separate rows (Exod 20:1-26, 20:3-17, 20:1-17, 20:1 each have their own votes). — [topic-votes.txt](https://a.openbible.info/data/topic-votes.txt)
- Known problems, in the author's words: it "doesn't work so well for obscure topics or topics about which the Bible doesn't really have anything directly relevant"; "I find some of the verses chosen for topics personally offensive"; "The main danger is in taking verses out of context"; a Logos reviewer said it is really "What people say the Bible says about….". — [OpenBible technical notes](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)
- The author moderates: "I moderate some of the more offensive topics". — [OpenBible topics](https://www.openbible.info/topics/)
- Topic labels are lower-cased free text with near-duplicates ("helping others", "helping those in need", "helping the poor"). — [topic-votes.txt](https://a.openbible.info/data/topic-votes.txt)

**OpenBible.info cross-references**
- "About 340,000 cross references"; "This data draws primarily from public-domain sources, especially the Treasury of Scripture Knowledge, which provides most of the data. It also includes data (to seed the initial votes) from my Topical Bible and Twitter Bible Search." Same CC BY 4.0 footer. — [OpenBible cross-references](https://www.openbible.info/labs/cross-references/)
- Measured (file dated 2026-12-07): 344,799 rows from 29,364 distinct source verses; columns are From Verse, To Verse (may be a range), Votes. Median votes 3, maximum 1,322, minimum −85; 1,172 rows are negative and 2,149 are zero. — [cross-references.zip](https://a.openbible.info/data/cross-references.zip)
- Redistributed inside scrollmapper/bible_databases (code under MIT) as a `cross_references` table with a `votes` column, in SQL, SQLite, CSV, JSON and other formats. — [scrollmapper README](https://raw.githubusercontent.com/scrollmapper/bible_databases/master/README.md)

**Berean Standard Bible topical index and translation tables**
- "The Berean Bible and Majority Bible texts are officially placed into the public domain as of April 30, 2023." — [berean.bible licensing](https://berean.bible/licensing.htm)
- The downloads page offers "Topical Index - xlsx", "BSB Concordance - xlsx" and "BSB Translation Tables - xlsx/tsv". — [berean.bible downloads](https://berean.bible/downloads.htm)
- Topical index (measured): 46,592 heading rows, 117,243 topic→verse rows and 11,866 distinct main topics (text before the colon). Columns are Sort, Source, Topic, Num, Verse, Context (BSB verse text). The file header reads "Topical Index Sources: Torrey's, Nave's, OpenBible.info, BibleHub.com". — [bsb_topical_index.xlsx](https://bereanbible.com/bsb_topical_index.xlsx)
- It mixes classic and modern headings: "Aaron: Age of, at Death" sits beside "10 Commandments", "7 Deadly Sins" and "A Healthy Marriage". — [bsb_topical_index.xlsx](https://bereanbible.com/bsb_topical_index.xlsx)
- Licence is uncertain for the index itself. The file's only rights statement is about the Bible text ("This text of God's Word has been dedicated to the public domain"), while two named sources carry CC BY attribution terms. — [bsb_topical_index.xlsx](https://bereanbible.com/bsb_topical_index.xlsx); [OpenBible topics](https://www.openbible.info/topics/); [Bible Hub topical](https://biblehub.com/topical/)
- The translation tables link English words to Greek and Hebrew at word level and are listed as public domain. — [nida-institute/awesome-biblical-data](https://github.com/nida-institute/awesome-biblical-data)

**Bible Hub "Topical Bible Verses"**
- "The Biblos Team has worked hard to supplement these classic works with over 3600 contemporary topics. This topic list was greatly aided by the excellent list of topics at OpenBible.info. The Biblos topics are labeled as 'Topical Bible Verses' and carry a Creative Commons Attribution License." — [Bible Hub topical](https://biblehub.com/topical/)
- No bulk download was verified on that page; the Berean spreadsheet names BibleHub.com as a source and is the nearest downloadable form. — [bsb_topical_index.xlsx](https://bereanbible.com/bsb_topical_index.xlsx)

**unfoldingWord translationWords (tW)**
- Licence: "This work is made available under the Creative Commons Attribution-ShareAlike 4.0 International License"; the unfoldingWord trademark must be kept intact on unmodified copies. — [en_tw LICENSE](https://git.door43.org/unfoldingWord/en_tw/raw/branch/master/LICENSE.md)
- Structure: three folders — `kt` ("key terms"), `other` (terms needing explanation but less important) and `names` (people and places). — [en_tw README](https://git.door43.org/unfoldingWord/en_tw/raw/branch/master/README.md)
- Size (measured via the Door43 API, master branch): 190 key terms, 408 other, 355 names — 953 articles. — [Door43 en_tw](https://git.door43.org/unfoldingWord/en_tw)
- Selection criteria: terms that are "theologically freighted" (righteousness, forgiveness, sin, grace, love), "unusual or obscure", carrying a different ancient usage, "unique to the Bible", "transliterated", or "ambiguous". Articles are organised "by concept", one per sense. — [en_tw README](https://git.door43.org/unfoldingWord/en_tw/raw/branch/master/README.md)
- Also packaged as JSON and Markdown in 10 languages, CC BY-SA 4.0. — [BibleAquifer/UWTranslationWords](https://github.com/BibleAquifer/UWTranslationWords)

**UBS open-licence resources (semantic domains)**
- Licence: "UNITED BIBLE SOCIETIES RESOURCES PUBLISHED UNDER CC-BY-SA ... licensed under a Creative Commons Attribution-ShareAlike 4.0 International License". — [ubs-open-license README](https://raw.githubusercontent.com/ubsicap/ubs-open-license/main/README.md)
- UBS Dictionary of Biblical Hebrew: extracted from SDBH, "contains the lexical analysis for each available entry, with definitions, glosses, all Scripture references, and lexical semantic domains"; "around 90% of all words found in the Old Testament are included"; XML or JSON; English, French, Spanish, Chinese. — [ubs-open-license README](https://raw.githubusercontent.com/ubsicap/ubs-open-license/main/README.md)
- UBS Dictionary of the Greek New Testament: "a revised and reformatted edition of Johannes Louw's and Eugene Nida's Greek-English Lexicon of the New Testament Based on Semantic Domains (© United Bible Societies, 1988, 1989), amplified with an exhaustive list of Scripture references for each lexical meaning", the reference list supplied by SIL. So an openly licensed Louw–Nida descendant exists. — [ubs-open-license README](https://raw.githubusercontent.com/ubsicap/ubs-open-license/main/README.md)
- The same repository holds flora/fauna/realia lexicons, a parallel-passages file (including OT quotations in the NT) and a MARBLE word-level links index, all listed as CC BY-SA 4.0. — [nida-institute/awesome-biblical-data](https://github.com/nida-institute/awesome-biblical-data)

**Theographic Bible Metadata (Robert Rouse / Viz.Bible)**
- Licence: "This work is free to use and copy under a Creative Commons Attribution-ShareAlike 4.0 International License"; the README adds that original sources should be credited, "several of which have their own licenses". — [Theographic README](https://github.com/robertrouse/theographic-bible-metadata); [viz.bible](https://viz.bible/bible-data/)
- Licence conflict: a third-party index lists Theographic as "CC BY". The repository and viz.bible both say BY-SA, so treat it as BY-SA. — [awesome-biblical-data](https://github.com/nida-institute/awesome-biblical-data); contradicted by [Theographic README](https://github.com/robertrouse/theographic-bible-metadata)
- Contents: 31,102 verses (KJV 1769) linked to people, places and events; 3,067 people; 1,298 places (viz.bible says 1,274); 450 events; 23 people groups; 6,519 Easton entries. Formats are JSON (preferred), CSV, GeoJSON, Neo4j and GraphQL. — [Theographic README](https://github.com/robertrouse/theographic-bible-metadata); [viz.bible](https://viz.bible/bible-data/)
- Sources: coordinates from openbible.info/geo; OT dates from Floyd Nolen Jones, *The Chronology of the Old Testament* (one specific chronology). It contains no topical index. — [viz.bible](https://viz.bible/bible-data/)

**STEPBible / Tyndale House data**
- "available to other projects under CC BY 4.0"; credit "STEP Bible" with a link to www.STEPBible.org; "Any changes made to data should be recorded and made available to subsequent users." — [STEPBible-Data](https://github.com/STEPBible/STEPBible-Data)
- An older fork still shows "CC BY-NC 4.0", so the licence changed at some point; pin the repository version used. — [robertrouse profile](https://github.com/robertrouse)
- Datasets: TIPNR (proper names with all references, family links and place geolocation), TBESH and TBESG (brief lexicons keyed to extended Strong's), TAHOT and TAGNT (tagged Hebrew OT and Greek NT), TVTMS (versification), and TBCWG (concept word groups, in progress). — [STEPBible-Data](https://github.com/STEPBible/STEPBible-Data)
- TIPNR descriptions are AI-generated per the repository page. Under the repository's no-AI-at-runtime rule this is build-time data, but it would still need the gauntlet and human review. — [STEPBible-Data](https://github.com/STEPBible/STEPBible-Data)

**ACAI (BibleAquifer / Mission Mutual)**
- "under a Creative Commons CC-BY-SA 4.0 license"; covers people, places, deities, groups, fauna, flora, realia and keyterms, tied to original-language words; localized into about 18 languages; JSON. Sources include Macula, UBS dictionaries, Paratext key terms, OpenBible geocoding, Theographic and TIPNR. References use the Copenhagen Alliance "ORG" versification and may need conversion. — [BibleAquifer/ACAI](https://github.com/BibleAquifer/ACAI)

**Other open items (from a curated index, not independently verified)**
- Tyndale Open Bible Dictionary and Tyndale Open Study Notes — CC BY-SA 4.0.
- OpenScriptures Strong's dictionary — public domain.
- morphhb (Hebrew Bible with Strong's numbers and morphology) — MIT.
- Macula Hebrew and Macula Greek — CC BY 4.0.
- OpenBible geocoding — CC BY.
- BDB Hebrew lexicon (BibleAquifer) — CC0.
- Source for all six: [nida-institute/awesome-biblical-data](https://github.com/nida-institute/awesome-biblical-data)

#### 1c. Confessions and catechisms (doctrinal topic→passage)

- iandbuchanan/confessions-corpus: eleven documents (ecumenical creeds, Augsburg, Belgic, Heidelberg, Thirty-Nine Articles, Dort, WCF, WLC, WSC, Savoy, 1689 LBC) transcribed from named pre-1931 printings. Texts and data are public domain / CC0 1.0; scripts are MIT. — [confessions-corpus README](https://raw.githubusercontent.com/iandbuchanan/confessions-corpus/main/README.md)
- It includes `topics.json`, "a hand-written map from 40 doctrinal topics ... to the chapters and questions of every document that address them". — [confessions-corpus README](https://raw.githubusercontent.com/iandbuchanan/confessions-corpus/main/README.md)
- It does not contain proof texts: its layout filters "drop running headers, page numbers and the Scripture proofs and notes printed beneath the text". — [confessions-corpus README](https://raw.githubusercontent.com/iandbuchanan/confessions-corpus/main/README.md)
- andrewhwaller/westminster-json: the 1646 WCF as JSON; "The Assembly's proof texts are included via inline citations"; some references were reformatted by the maintainer. No licence is stated in the README. — [westminster-json README](https://raw.githubusercontent.com/andrewhwaller/westminster-json/main/README.md)
- NonlinearFruit/Creeds.json: about 40 Reformed creeds and catechisms as JSON, including WCF, WLC, WSC, Heidelberg, 1689 LBC, Keach's Catechism and Matthew Henry's Scripture Catechism. — [Creeds.json README](https://raw.githubusercontent.com/NonlinearFruit/Creeds.json/master/README.md)
- Creeds.json licence: "This repo as a whole is not licensed for reuse due to the copyright right status of several texts"; apart from eight listed documents (among them the Savoy Declaration and the Chicago Statement), the rest is under the Unlicense. — [Creeds.json README](https://raw.githubusercontent.com/NonlinearFruit/Creeds.json/master/README.md)
- Scans of the Westminster standards "with the scripture proofs at large" (1768 and other printings) are on the Internet Archive. — [Internet Archive](https://archive.org/details/confessionoffait1768chur)

#### 1d. Lectionary

- The Revised Common Lectionary is copyrighted: the site footer reads "©2015 Consultation on Common Texts. All Rights Reserved." — [CCT RCL page](https://www.commontexts.org/rcl/)
- Permission-free reproduction of the citation table is limited to congregations and similar non-commercial groups, "provided that the reproductions are not for sale and are for the groups own worship and educational activities", and to CCT member denominations for for-sale materials. — [CCT permissions](https://www.commontexts.org/permissions/)

### Inferences
- Nave, Torrey, Easton, Smith and Hitchcock predate 1931 by decades, so their original texts are safely US public domain; ISBE (labelled "1844-1913 ed." by CrossWire) is consistent with that, though I did not verify its edition date. The remaining risk is the provenance of a particular digitisation, which the CrossWire "Public Domain" fields cover. The "published before 1931 = PD in 2026" rule comes from the task brief; I did not check a copyright-term reference.
- Thompson's 1908, 1917 and 1929 editions fall on the public-domain side of that rule and 1934 onward does not. In practice only raw page-scan OCR of 1908 exists, so the cost is extraction, not licensing. "Thompson Chain-Reference" is also a live commercial brand; naming it as a source in user-facing explanations is a trademark question I did not research.
- OpenBible is the only large source with graded links, but its votes are noisy as a relevance signal: totals per topic run into the hundreds of thousands ("helping others" 830,232; "power of words" 711,859), and negatives exist. The published quality score, a share of votes, is the author's own normalisation.
- The Berean index already performs the Nave + Torrey + OpenBible + Bible Hub merge. Using it raw would lose per-source provenance unless its Source column distinguishes them; I saw only "Top" as a value and did not enumerate the column. Since the engine must say which source names a passage, ingesting the upstream sources separately fits better.
- ShareAlike sources (tW, UBS, Theographic, ACAI, Tyndale Open) could impose BY-SA on a merged artifact that three apps consume. Keeping them as separately licensed layers, or excluding them, is a legal decision for the user. I did not find an authoritative statement on whether a merged index counts as an adaptation.
- The UBS Greek dictionary supplies the missing open "semantic domain → verses" layer for the NT, and SDBH covers about 90% of OT words. Both key on Greek and Hebrew lexemes, so an English engine would need a Strong's or word-alignment bridge such as the BSB translation tables or STEPBible TAHOT/TAGNT.
- For proof texts, westminster-json is the only verified structured source and it has no stated licence, though the 1646 proof texts themselves are public domain. A clean route is to extract them from a pre-1931 scan, the method confessions-corpus used for body text.

### Gaps
- **MetaV (souliberty/MetaV)**: not verified. The raw README returned 404 on both `master` and `main`, the GitHub HTML was blocked, and one WebFetch of that URL returned content identical to Theographic's README. I could not confirm its licence, tables or whether it holds a Nave-derived topic index.
- **Not researched (fetch budget exhausted); no claims made**: Monser's Topical Index / Cross-Reference Digest, Inglis's Bible Text Cyclopedia (1861), West's Analysis, Cruden's Concordance, Scofield 1917 chain references, Nave's Study Bible, Hitchcock's full 1869 Analysis (beyond the names list), Dake, Hodge and Berkhof proof-text indexes, Spurgeon and Matthew Henry, hymn Scripture indexes, section-heading datasets, unfoldingWord translationNotes and the tW links file.
- **Not confirmed**: whether the tW articles themselves list passages (I verified only folder structure and licence); Strong's-tagged KJV or WEB sources and their licences; the claim that TSK was first published around 1830 by Bagster (CrossWire says only "about 1880").
- **Not counted**: actual topic and reference totals in the CrossWire Nave and Torrey modules; all Nave and Torrey figures are publisher claims. The Berean file bounds the merged total at about 117,000 rows.
- **Not found**: an explicit licence for `bsb_topical_index.xlsx` as a compilation, and a bulk download of Bible Hub's "Topical Bible Verses".
- **Unverified beyond a third-party index**: the Tyndale Open Bible Dictionary licence and size (its site was not fetched).

## 2. Systems: how do leading Bible study tools associate topics with passages and rank them?

### Takeaway
Two documented designs exist, and both rank by counting independent citations. Logos built a controlled vocabulary by merging the headwords of seven Bible dictionaries, then let each article "vote" for the references it cites. OpenBible seeded topics from search-engine suggestions, mined verses from the top 30 web pages per topic (one vote per page), added three votes for Nave agreement, then took user votes. Bible Hub, BibleGateway and Berean republish Nave and Torrey ungraded, with Bible Hub adding 3,600+ modern topics.

### Cited Findings

**Logos: Logos Controlled Vocabulary, Topic Guide and Factbook lineage**
- Primary source: Sean Boisen (Logos), "A Controlled Vocabulary for Biblical Studies", BibleTech 2010, 27 March 2010. — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html); [abstract](https://semanticbible.com/other/talks/2010/BibleTech-LCV/main.html)
- Definition: the LCV is "an organized system for labeling content using words and phrases, to improve search and navigation" that "mitigates problems of ambiguity, homographs, synonyms, variation in spelling" and "organizes content from Bible dictionaries, encyclopedias, and other subject-oriented secondary resources, regardless of how the publisher expressed it". Its stance is "modeling the domain rather than annotating texts". — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- Build method, verbatim: "Initial version developed by merging content from 7 Bible dictionaries: Extract headwords; Align automatically (but conservatively), merging when possible; Review manually. Total initial terms: > 40k. After automatic merging: ~23k. Current inventory: ~11k concepts". — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- The abstract gives "some 11,100 terms" at the Logos 4 launch. — [abstract](https://semanticbible.com/other/talks/2010/BibleTech-LCV/main.html)
- Diminishing returns from further sources (new concepts / headwords): Archaeological Dictionary of the Holy Land 90/547 (16%, "mostly very specific locations"); Nelson's Illustrated Bible Dictionary 200/4,833 (4%); Harper's Bible Dictionary 81/2,962 (3%). — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- Acknowledged holes: "Individuals from church history; More specialized theological concepts". — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- Concept record: an identifier (`%deceit`), type, preferred label ("Deceit"), alternate labels ("Deception", "Deceitful", "Deceive"), name, extra-biblical and compound flags, plus links to dictionary articles (ISBE/DECEIT, NBD/…), Bible Knowledgebase entities, a Logos Topics page and Wikipedia. — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- Disambiguation cases named: "communion" (Lord's supper or fellowship); "bear" (carry, animal, constellation); "Pilate" / "Pontius Pilate" / "Pilate, Pontius". Some concepts stay compound, e.g. `%Simon_Person` covers several people. — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- Concept→passage ranking: "Estimate this by data mining and aggregating counts across all content and concepts: Each article 'votes' on the most likely references for the concept; Each concept 'votes' on the most likely concepts for a reference". Example for Prisca: Acts 18:26 ×10, 2 Tim 4:19 ×7, 1 Cor 16:19 ×4. — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- Stated weaknesses of citation counting: combining counts across overlapping references; references "might count less if an article is longer [or] if the reference occurs later in an article"; "Longer references are often more weakly 'about' a concept, e.g. Is 40-66 for %Isaiah_Person"; "We only know that a reference occurs, not why, or what it means". — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- Noise is visible in the Gabriel example, where Ge 37:15, Dt 34:6 and Ro 14:10 appear in the low-count tail. — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- Editorial overlay: "We also manually provide 'key references' for a small number of concepts". — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- Importance signals considered: breadth (many sources), depth (many words or references), popularity (user activity) and significance. — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- Hierarchy was not in the first version: "Hierarchy to support broadening/narrowing search", definitions and WordNet linkage are listed under Future Directions. — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- topics.logos.com launched August 2009 with 10,779 pages, one per concept. By March 2010 users had added reading lists to 118 pages, created 259 pages and made more than 1,400 other edits. — [slides](https://semanticbible.com/other/talks/2010/BibleTech-LCV/BibleTech-LCV.html)
- Bible Knowledgebase (Boisen, BibleTech 2011): 1,633 events with participants; 955 distinct agents appear as participants ("24% of 4000 total"). A stated use case is to "distinguish participation from mention". — [Boisen 2011 talk](https://semanticbible.com/other/talks/2011/BibleTech/InformationIntegration.html)
- Current product wording: the LCV is "an ever-growing dataset" containing "topics related to the Bible and Christianity" whose content "comes from resources across the Logos library"; Factbook topics can merge the LCV with other datasets such as Biblical People. The dataset is proprietary and sold by Logos. — [Biblia LCV documentation excerpt](https://biblia.com/books/cidbdoclogosvocab/offset/2346); [Logos product page](https://www.logos.com/product/25628/logos-controlled-vocabulary-dataset)

**OpenBible.info Topical Bible (design)**
- Goal: "I wanted the TB to reflect what people really want to know, not what a human editor thinks people want to (or should) know." — [OpenBible technical notes](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)
- Topic seeding: "I combined the Yahoo Related Suggestion API and Firefox's auto-complete feature (completing the phrase 'What does the Bible say about…') to create a list of about 4,000 topics"; a spelling pass found 176 misspelled topics. — [OpenBible technical notes](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)
- Verse mining: top thirty web pages per topic, with references extracted by regex over the ESV abbreviation list; "each page got one vote per unique verse"; "All verses that appeared on two or more webpages made it into the main TB index." — [OpenBible technical notes](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)
- Curated-source boost: "About 750 of the topics occurred in both the new TB and in Nave's; every verse for each topic in Nave's got an extra three votes". — [OpenBible technical notes](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)
- Ongoing: users vote verses up or down and suggest verses; searching an unknown word creates the topic and triggers the same mining. — [OpenBible topics](https://www.openbible.info/topics/); [OpenBible technical notes](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)
- First three weeks: 3,000 verse votes, 200 suggested verses, 500 new topics. Build effort was "about three weekends". — [OpenBible technical notes](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)
- It offers a reverse index (verse → topics, shown as a tag cloud). — [OpenBible technical notes](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)

**Bible Hub**
- The topical section integrates Nave, Torrey and "over 3600 contemporary topics" ("Topical Bible Verses"), and "the concordance, dictionary, and encyclopedia have also been integrated for each topic." The topic list "was greatly aided by the excellent list of topics at OpenBible.info". No ranking method is described. — [Bible Hub topical](https://biblehub.com/topical/)

**BibleGateway**
- Its topical index consists of exactly two resources, Nave's Topical Bible and Torrey's New Topical Textbook; no ranking is described. — [BibleGateway topical info](https://biblegateway.com/topical/info)

**Academic evaluations (cross-referencing, not topic search)**
- Lund et al., "Cross-referencing using Fine-grained Topic Modeling" (NAACL 2019): a topic model with "thousands of highly nuanced and specific topics" proposes candidate verse pairs for human verification, argued to be cost-effective against unaided annotation. — [arXiv 1905.07508](https://arxiv.org/abs/1905.07508)
- "Cross-references On Demand" (NLP4DH 2024): defines a "coverage" metric and compares an Anchor Words topic model, SBERT sentence embeddings and ChatGPT on existing cross-reference datasets in English and German. "While ChatGPT outperforms other models on these datasets, this is likely due to data contamination"; on non-biblical texts "sentence embeddings perform best". — [ACL Anthology 2024.nlp4dh-1.7](https://aclanthology.org/2024.nlp4dh-1.7/)
- "Old Ways for Linking Texts in the Digital Reading Environment: The Case of the Thompson Chain Reference Bible" exists in Digital Humanities Quarterly 6(2); I located it but did not read it. — [DHQ](https://digitalhumanities.org/dhq/vol/6/2/000137/000137.html)

### Inferences
- Logos and OpenBible converge on the same deterministic principle: relevance of a passage to a topic equals the number of independent curated sources citing it under that topic, with a manual key-passage overlay. A merged multi-source concordance can reproduce this with no AI at runtime, and the count explains itself ("named by Nave, Torrey and WLC Q.x").
- Logos's numbers are a planning benchmark for headword merging: seven dictionaries yielded more than 40,000 raw headwords, about 23,000 after conservative automatic alignment and about 11,000 after manual review. Later general dictionaries added only 3–4% new concepts each, so expect steep diminishing returns after the first few sources and budget for manual review.
- Boisen's listed failure modes map directly onto ingestion rules: down-weight long ranges, treat overlapping ranges consistently, and separate "mentions" from "is about". OpenBible's overlapping-range rows show the same problem in the data.
- The alternate-label model (Deceit ← Deception, Deceitful, Deceive) and compound or ambiguous concepts are the minimum schema for a controlled vocabulary. Broader/narrower hierarchy was explicitly deferred by Logos in 2010.
- Contamination matters for any gold set: popular cross-reference and topical data are in LLM training corpora, so an LLM "agreeing" with Nave or TSK is not independent evidence.

### Gaps
- No primary source obtained for how the current Logos Topic Guide, Factbook, Bible Sense Lexicon or Thematic Outlines rank results: the support page was Cloudflare-blocked and the dataset documentation was unavailable without sign-in. Which seven dictionaries seeded the LCV is not named in the slides.
- Not researched (budget): Blue Letter Bible, GotQuestions, Knowing-Jesus topical, YouVersion search, and newer semantic or AI Bible search products and any published evaluations of them.
- I found no academic or practitioner study measuring agreement between topical Bibles (e.g. Nave versus Torrey versus Thompson). The only overlap figures are incidental: about 750 of about 4,000 OpenBible seed topics matched Nave headings, and the Logos new-concept rates above.
- The Daniel Foster (Logos) 2007 review of OpenBible's topical Bible is referenced in a blog comment (blog.logos.com/archives/2007/06/what_people_say.html) but was not fetched.

## 3. What do these systems reveal about what users actually search?

### Takeaway
User topic vocabulary is modern, practical and phrase-shaped ("helping others", "power of words", "god is in control", "the meaning of life"), and it overlaps only weakly with 19th-century headings. Search-derived vocabularies therefore have to be mapped onto curated ones, not replaced by them.

### Cited Findings
- OpenBible seeded from completions of "What does the Bible say about…", and its page title pattern is still "What Does the Bible Say About …?". — [OpenBible technical notes](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/); [OpenBible topics](https://www.openbible.info/topics/)
- Popular topics at launch (June 2007): "marriage, divorce, gambling, dating, Harry Potter. (Try finding Harry Potter in your Nave's Topical Bible.)" — [OpenBible launch post](https://www.openbible.info/blog/2007/06/new-feature-topical-bible/)
- The best user-created topic cited by the author was "Christian Hedonism", a modern coined phrase. — [OpenBible technical notes](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)
- Only about 750 of about 4,000 search-derived topics matched a Nave heading. — [OpenBible technical notes](https://www.openbible.info/blog/2007/07/topical-bible-technical-notes/)
- Topics with the most total votes (measured 2026-12-07): helping others; power of words; lust; earth; life; repentance; omnipotence; pride; slavery; sodomy; eating pork; money; humility; hope; immigration; trespassing; faith healing; man and woman; dreams and visions; babylon; abomination; gossip; speaking the truth in love; church leadership; finances; forgiveness of sins; criticism; holiness; intercession; telling the truth; helping the poor. — [topic-votes.txt](https://a.openbible.info/data/topic-votes.txt)
- Further down the same list are multi-word and contemporary-issue phrases: "god is in control", "signs of the end times", "the meaning of life", "being born again", "baptism and salvation", "homelessness", "spiritual growth", "the red moon". — [topic-votes.txt](https://a.openbible.info/data/topic-votes.txt)
- Google autocomplete overlap for "(Bible / New Testament / Old Testament) verses on…" in 2010: "faith, hope, love, forgiveness, prayer". — [OpenBible Venn diagram post](https://www.openbible.info/blog/2010/10/venn-diagram-of-google-bible-searches/)
- Most-requested cross-reference verses shown as "popular": Jer 29:11, Prov 3:5, Phil 4:13, Rom 8:28, John 3:16, Heb 11:1, 2 Tim 1:7, 1 Pet 5:7, Isa 41:10, Ps 46:10. — [OpenBible cross-references](https://www.openbible.info/labs/cross-references/)
- OpenBible's topic blog category also covers topics for the 2016 US election and how people cited the Bible in the 2015 same-sex-marriage debate, so topical demand follows current events. — [OpenBible topics category](https://www.openbible.info/blog/category/topics/)
- Bible Hub added "over 3600 contemporary topics" to Nave and Torrey, aided by OpenBible's list, which confirms the classic headings were judged insufficient for modern queries. — [Bible Hub topical](https://biblehub.com/topical/)

### Inferences
- Total votes measure voting activity, not query volume, and may reflect campaigning or controversy (slavery, sodomy, eating pork, immigration, homosexuality rank high). Treat them as a noisy demand proxy; OpenBible does not publish query logs in these files.
- A query-facing alias layer matters more than extra topic→verse links. Users type "helping others", "telling the truth" and "god is in control", where Nave and Torrey file under headings like beneficence, truth and providence (my examples of archaic headings, apart from "abstemiousness", which the OpenBible author cites).
- OpenBible's 6,751 topic labels are a ready CC BY list of real user phrasings for golden fixtures. That fits the repository rule to write the fixture first, with the caveat that the labels include moderated and offensive material and near-duplicates.

### Gaps
- No query-frequency data from BibleGateway, YouVersion or Google Trends was obtained, so I have no verified ranking of terms such as "anxiety".
- The "Designing for Agency in Bible Study" (2019) and the 2015–2016 OpenBible posts were listed but not read.
