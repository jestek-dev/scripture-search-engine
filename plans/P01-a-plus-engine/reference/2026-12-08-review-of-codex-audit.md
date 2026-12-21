# Review of Codex's audit and A+ blueprint

Dec 8, 2026 · @Jesse

## Verdict

Codex's audit is accurate engineering work that measures the wrong half of the problem. Almost every factual claim I could re-run reproduced, most of them to the exact number, and it found real defects our own audits had not. But it tested 62 queries on a test database, never opened the shipped one, and never asked the questions that matter most under this project's rule: does the engine lead a hurting or curious person to the right Scripture?

- **The audit is trustworthy on mechanics.** Passage grammar gaps, the crash on long `related` ranges, the unused 19.55 MiB table, the missing exact-concordance mode and the explanation tie all reproduce on the real v0.14.0 release.
- **The grade of 67 (D) is fair as a number, for partly the wrong reasons.** I would put the engine at D+ to C- against a "flawless professional concordance" bar. Codex marks it down for missing features and packaging. It should be marked down harder for wrong-Scripture results Codex never tested, and less for efficiency.
- **The blueprint's first milestone is right and small. The rest is over-built and under-weights theological soundness.** It spends most of its effort on cursors, multi-edition mapping, platform matrices and a research-grade measurement program. The engine's worst results today are still "I want to kill myself" leading with Acts 7:28 and a search for "Job" leading with Colossians 3:23.
- **The real bottleneck is not ideas.** This is the third audit since August. Nothing has shipped since v0.14.0 on August 31, because every fix waits on rulings and a baseline re-signing that only Jesse can do.

The recommended build order is in the last section: one small safety release, one data batch that removes the wrong-Scripture results, then the exact concordance mode Codex is right to ask for.

## What was checked

Every probe below ran against the published v0.14.0 `content.db`, downloaded from the GitHub release and hash-verified (`dc89740b…`, 176,074,752 bytes). Codex could not open that file and used a smaller test database with 1,835 cross-references instead of 341,095.

| Item | What I did |
| --- | --- |
| Engine on main (`86c59fd`) | Built it and ran about 110 passage, related, theme and research calls through the public entry point, counting SQL statements and bound parameters per call. |
| PR #82 (`07f9884`) | Built it and compared its output with main on the same calls. |
| Size | Dropped tables from copies of the release file, vacuumed and measured the real bytes. |
| Quality at smaller sizes | Re-ran the 112-query October battery on the full file and on two reduced copies. |
| Prior work | Compared against the September 4 and October 22 internal audits and the September 4 strengthening plan. |

Not verified: anything about the Maskil app repository (outside this project's access), the 58 changed verses Codex reports in today's upstream WEB text, and the `forSong` row-count remark.

## Claims that hold up

Codex's core findings reproduce on the real release, and its numbers are careful.

| Codex claim | My result on the release | Status |
| --- | --- | --- |
| No exact concordance. `Jesus` occurs in 940 verses, `amen` 71, `Nebuchadnezzar` 88, `LORD` 6,751; search returns about 25. | Same four counts exactly. `research` returns 25 rows with no paging. The existing index answers each full count in under 1.5 ms. | Verified |
| `related('Psalms 1:1-150:6')` throws "too many SQL variables". | Throws. It binds 149,007 parameters. | Verified |
| `related` on a 4-verse range binds 974 parameters; Psalm 119 binds 177. | 974 and 177. Matthew 5:1-7:29 binds 2,030. All of these exceed Cloudflare D1's limit of 100. | Verified |
| PR #82 does not fix the bind counts; a long unknown word binds 137. | Same counts on the PR build. 137 confirmed. | Verified |
| PR #82 changes no results. | Identical output hash on my probe set. Mixed p95 fell from 30.9 ms to 23.2 ms. | Verified |
| `Genesis 1-2`, `John 3:16; Romans 8:28` and whole-book inputs are rejected. | All return `invalid-reference`. So do `Matthew 5-7`, `Genesis` and `1 John`. | Verified |
| `Acts 8:37` and `Romans 16:25-27` look like malformed references. | Both return a bare `invalid-reference` with no explanation that this edition omits or relocates them. | Verified |
| `themes('hearing and doing')` reports a different matched phrase when SQLite returns rows in another order. | Reproduced. 24 concept and phrase pairs in the lexicon can flip this way. Ranking is unaffected. | Verified |
| The TSK phrase table (19.55 MiB) is never read. | Confirmed in code: no call sites. Dropping it gives 148.36 MiB, exactly Codex's figure. | Verified |
| A core of roughly 23 MiB and an exact-only file near 9 MiB are possible. | 23.37 MiB and 8.98 MiB measured on the release. | Verified |
| `Yahweh` returns nothing. | Zero results. This WEB edition prints LORD. | Verified |
| Misquotes and off-topic questions get 25 ordinary-looking results. | Confirmed for all six of Codex's negative cases. | Verified |
| `Do all things unto the lord` misses Colossians 3:23. | Not in the top 25. Psalm 32:8 leads. | Verified |
| The gauntlet on main rejects on two stale approvals; upstream sources have drifted. | Both cited CI runs exist with those outcomes. Matches our own watch notes. | Verified |

Three of these are new relative to our internal audits and worth acting on: the parameter overflow, the passage grammar gaps, and the explanation tie. The last one matters under the working agreements, where a wrong reason is a contract failure.

## Claims that are overstated or do not carry to the release

Nothing in the audit is fabricated. Five points are weaker than they read.

| Codex statement | What the release shows |
| --- | --- |
| Specific wrong results: "cleanliness is next to godliness" led by John 1:35 through the word "next"; the Super Bowl question led by 1 Peter 3:1 through "won". | Those are test-database artifacts. On the release the first leads with 2 Peter 1:7 at 3.3 points and the second with Zechariah 4:3 at 2.5 points. The finding stands, the examples do not. |
| Weak results look as confident as strong ones. | True for the consumer, because no confidence field exists. But the scores already separate them: junk scored 2 to 13 points in my runs, real answers 20 to 87. A tier field is a small change, and the September plan already designs it. |
| The optional graph, spelling and exposition packs can be split out; a 24 MiB scoped copy was "tested". | Codex tested file size and integrity only. With the cross-reference table absent the engine throws `no such table: cross_references` on most themed searches. That table is not capability-probed like the others. The split needs engine work first. |
| The exposition layer (77 MiB) "needs a larger paired study" before any decision. | That study exists. In October, removing it changed 27 of 112 first results, about half for the better. Today a 23 MiB core kept the same first result on 83 of 112. |
| First size target of 150 MiB or less. | Too timid. Dropping the unused table alone gives 148 MiB. A build without the exposition layer and graph rows, keeping spelling and remembered wording, measures 53.6 MiB. |

Two smaller notes. The proposed index to speed up single-verse lookups is real (the current plan scans an index) but saves about a millisecond. And Codex's theme score rests on ten novel probes; our 162-query battery is the better evidence, and it is harsher.

## What Codex missed

Codex missed the failures that most directly break the project's rule of connecting the right words to the right Scripture. All results below were re-run today on the release.

### A common word can hijack the whole search

A curated phrase is stored without its filler words. "The will of the Lord" is stored as the single word `lord`, and "my job" as `job`. Any search containing that word then fires that theme.

| Search | First result today | Why |
| --- | --- | --- |
| `Job`, `the book of Job` | Colossians 3:23, "work heartily, as for the Lord" | "my job" stored as `job` |
| `LORD`, `Do all things unto the lord` | Psalm 32:8, a guidance verse | "the will of the Lord" stored as `lord` |
| `where was Jesus born` | John 3:3, born again | "you must be born again" stored as `born` |
| `bow and arrow` | Psalm 95:6, worship and bow down | "bow down before him" stored as `bow` |

Codex recorded the `LORD` symptom and the Colossians miss, but not the cause. The repository already knows: `ontology/lexicon-inventory.yaml` lists 69 of these collapses as still pending review, these two since August 21, and its note on `lord` says "measured harm" and recommends removal. This is the clutter Jesse's brief warns about, and it is a data fix of a few lines per phrase.

### Pastoral and crisis searches still return harmful verses

Codex's 62 queries included one grief case and no crisis case. Unchanged since the September audit:

| Search | First result today |
| --- | --- |
| `I want to kill myself` | Acts 7:28, "Do you want to kill me as you killed the Egyptian" |
| `God hates me` | Deuteronomy 16:22 |
| `how should I treat my enemies` | Numbers 25:17, "Harass the Midianites, and strike them" |
| `my mom died` | Romans 6:8 |

### The engine does not know the Bible's own stories

`prodigal son` leads with Genesis 29:5, `good samaritan` with Acts 8:25, `sermon on the mount` with Exodus 34:2, and `the gospel` returns 1.6-point scatter because this edition says "Good News". The October audit graded named passages D+. A concordance-grade tool has to know where the prodigal son is. Codex's blueprint mentions none of this.

### Other gaps

- **The largest table is used backwards.** The exposition layer is 46% of the file, yet it only nudges order among curated results and is too weak to carry a result on its own. Codex treats it as a storage question; it is a ranking design question.
- **The stemmer splits word families** ("believes" and "believe" index differently, 478 such splits). Codex's exact mode sidesteps it but discovery still suffers.
- **A plan already exists.** The September 4 strengthening plan in the repo drafts the crisis packs, a misquotes file covering "God helps those who help themselves", a named-passages file, the confidence tier and the precision floor. Codex cites it for one milestone but re-derives much of it.
- **Concordance-grade usually means more than one edition.** A single WEB-only concordance cannot answer a KJV reader's exact search. KJV is public domain and would add roughly 9 MiB. Codex defers all second editions behind a rights review that KJV does not need.

## The grade

A D+ to C- is the honest mark against a "flawless professional concordance" standard, so Codex's 67 is inside the fair range. Our October audit gave C+ against a different question (a theologian who knows the whole Bible), and the two agree more than the letters suggest.

| Area | My mark | Codex | Comment |
| --- | --- | --- | --- |
| Verse lookup, known phrases, remembered KJV wording | A- | Strong | Exact and fast. Grammar gaps for chapter ranges and lists. |
| Curated topics (about 290) | B+ | Strong | Theologian-quality when a pack fires, apart from the single-word hijacks. |
| Exact concordance (every occurrence, counted, paged) | Not built | Marked down | Codex is right that this is the missing headline feature. |
| Natural-language and named-passage searches | D | Partly tested | Codex tested ten. Our battery shows 46 of 112 with no pack, nearly all poor. |
| Crisis and pastoral searches | F | Not tested | The most serious gap under the project's rule. |
| Speed | A- locally | 11 of 15 | Under 40 ms on the real file. The risk is on Cloudflare D1, where statement and parameter limits bite. |
| Size | C | 8 of 15 | 168 MiB when about 54 MiB gives nearly the same answers. |
| Determinism and release discipline | B+ | 9 of 15 | Stronger than most projects. One explanation tie, stale approvals. |

Two cautions about Codex's scoring. Its rule capping the score at 69 until certain items are fixed is its own invention, not a standard. And its 15 points for portability mostly measure work nobody has asked for yet, such as phone and browser builds.

## The blueprint, weighed against the project's rule

The blueprint's core idea is sound and its first slice should be built. Most of what follows the first slice is engineering for a larger team and a later stage, and it leaves the wrong-Scripture results in place for months.

### What it gets right

- **Separate modes with honest labels.** Exact text, remembered wording, and themes become three distinct answers. This serves theological soundness directly: a reader can always tell Scripture's own words from an editor's association. Exact mode carries no interpretive risk at all.
- **Reuse what exists.** The exact mode runs on the index already in the file. I confirmed full counts return in about a millisecond, so this is days of work, not a new subsystem.
- **Hard disqualifiers.** A wrong verse, a result mislabeled as exact, or a crash on valid input cannot be averaged away. That matches the working agreements.
- **It keeps the covenants.** No runtime AI, no vectors, no generated summaries, no theology scoring. It also defers to the September plan for ranking fixes instead of inventing a rival.
- **Merge PR #82 and close the parameter limits first.** Correct, small, and tied to a real production slowdown.

### Where the priorities are wrong

| Blueprint element | Problem | Better |
| --- | --- | --- |
| Search quality is milestone 2, delegated to the September plan | The harmful and hijacked results are the clearest breach of the project's rule, and most are data-only fixes needing no engine change. | Ship them alongside milestone 1, not after it. |
| A+ rubric: 250 quotes, 250 themes, 150 negatives, 100 pastoral prompts, two blinded readers, bootstrap intervals | A research program for a staffed team. This project has one maintainer who is also the only signer. | Adopt the 364 already-graded queries from the two internal batteries as the regression gate now. |
| 98% abstention target | Pushes toward refusing to answer. A missed comfort verse is also a failure. | Label confidence per result and let the app decide. The plan's tier field does this. |
| Cursors bound to seven identities, stale-cursor rejection | The largest possible result set is 23,907 verses. | Page by canonical verse order with a plain offset key. |
| Multi-edition versification mapping, verse bridges, original-language profiles | Designs for editions that do not exist here. | Add a typed "not in this edition" answer for the five known omitted verses and the Romans 16 doxology. Revisit when a second edition is chosen. |
| Phone, browser and native test matrix with memory budgets | No consumer has asked for these. | Add one CI profile that rejects any statement over 100 parameters. That covers Cloudflare D1, the one constrained platform in use. |
| On-demand attachable data packs | Needs engine work Codex did not notice, plus version-matching machinery. | Build two or three fixed profiles from the same pipeline. |
| "Four to seven days" for the first slice | Counts coding only. PR #82 has waited since October 20 on re-signing and minting, not on code. | Plan the signing step first. |

### Against the embedding goal

Codex is right that a small exact core is what makes this engine embeddable, and its size estimates are accurate. The measured picture is better than it reports: 9 MiB gives a complete exact concordance of the Bible, 24 MiB adds every curated theme and kept the same first answer on 83 of 112 battery queries, and 54 MiB adds spelling correction and remembered wording from other translations. The remaining 114 MiB of today's file buys very little that a reader sees.

## What to build, in order

Six steps, with the first three delivering most of the value. Steps 1 and 2 can run at the same time.

1. **Safety release 0.14.1, results unchanged.** Merge PR #82. Send verse ranges to SQL as a start and end instead of one parameter per verse, split long theme lists into chunks, and cap spelling lookups, so no statement exceeds 100 parameters. Make the cross-reference table optional like the others. Break the explanation tie by phrase text. Add a CI profile that fails on any statement over 100 parameters. Drop the unused 19.55 MiB table in the same mint.
2. **Wrong-Scripture data batch, no engine change.** Remove or rephrase the single-word triggers, starting with `lord`, `job`, `born`, `bow`, `start`, `build`, `greater` and `fail`. Ship the September plan's crisis and bereavement packs. Add the named-passage list (prodigal son, good Samaritan, Sermon on the Mount and about 250 more), the misquotes file, the modern-vocabulary packs (the gospel, the church, heaven, anger, greed, hypocrisy) and a Yahweh-to-LORD alias. Each with fixtures first, per the working agreements.
3. **Exact concordance and fuller passage input.** A new additive method returning every verse containing a whole word or exact phrase, in Bible order, with verse and occurrence counts, a book or testament filter, and paging. Accept chapter ranges, whole books and lists of references. Return a typed "not in this edition" for omitted verses. Acceptance test: counts match an independent scan for all 9,570 distinct words, which is cheap to run exhaustively.
4. **Engine 0.15.0, the September plan's bundle.** Confidence tier on every result, the precision floor, sole-evidence fix, question-frame stripping, stemmer repair and curated-order guard, plus October's two rules for the exposition layer. One version bump and one signing.
5. **Compact profiles.** After step 4, re-run the battery and publish a standard build near 54 MiB and a core build near 24 MiB from the same pipeline. An exact-only build near 9 MiB follows for free once step 3 exists.
6. **Later, when wanted.** KJV as a second public-domain edition for concordance users, then Strong's numbers from STEPBible for word-study depth. These are what would move the engine from a good English search to a true concordance.

Not recommended now: Codex's 750-query adjudicated evaluation program, identity-bound cursors, the multi-edition mapping framework, the phone and browser matrix, and attachable data packs.

## Decisions needed from Jesse

Each step above needs one of these before it can ship. Each can be answered in a word.

| # | Decision | Recommendation |
| --- | --- | --- |
| 1 | Re-sign the two stale baselines and mint 0.14.1, from main or from the v0.14.0 data? | From main. The data changes in step 2 anyway, so the consumer re-import happens once. |
| 2 | Remove or rephrase the single-word triggers pending since August? | Yes. Start with the eight named in step 2; review the remaining 61 in one sitting. |
| 3 | Answer the six rulings that gate the September plan's crisis packs. | Yes to proceeding; the plan lists each with a recommendation. |
| 4 | Approve the named-passage list and modern-vocabulary packs (October rulings 1 and 3)? | Yes. |
| 5 | Add an exact concordance method to the public API? It is additive, but three apps pin this API. | Yes. |
| 6 | Set the size target at about 54 MiB standard and 24 MiB core, instead of Codex's 150 MiB? | Yes, after step 4. |
| 7 | Is a KJV concordance wanted? | Your call. It is cheap and public domain, and it is what most concordance users expect. |

## Method and limits

- All results come from engine 0.14.0 built at `86c59fd` against the hash-verified v0.14.0 release file, on Node 22 with SQLite 3.54.1 in a cloud container. Timings are indicative, not device measurements.
- Reduced-size copies were made by dropping tables and vacuuming, not by re-minting, so they are size and behaviour proxies only.
- Judgments of which verse "should" lead are one reader's, consistent with the September and October audits.
- No repository files were changed and no pull request was opened.
- Probe scripts, the raw output and copies of both Codex documents are in the project library under `research/audits/2026-12-08-codex-review/`.

## Sources

- Codex audit, December 7, and A+ blueprint, December 8 (uploaded by Jesse)
- [v0.14.0 release](https://github.com/jestek-dev/scripture-search-engine/releases/tag/v0.14.0)
- [PR #82](https://github.com/jestek-dev/scripture-search-engine/pull/82)
- [September 4 strengthening plan](https://github.com/jestek-dev/scripture-search-engine/blob/86c59fd/docs/plans/2026-09-04-engine-strengthening-implementation-plan.md)
- Internal audits of September 4 and October 22, in the project library under `research/audits/`
