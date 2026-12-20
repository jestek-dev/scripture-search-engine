# Independent audit of the Scripture Search Engine

**Date:** 2026-12-08. **Subject:** engine 0.14.0 on the published v0.14.0 `content.db`
(176,074,752 bytes, sha256 `dc89740b…`, hash-verified against the release descriptor).
Main is still `86c59fd`; the only open PR is #82 (head `07f9884`).

**Lens:** the same brief Codex was given. Grade comprehensiveness, quality, efficiency
and search optimisation, and compactness, for an engine that is meant to be embedded in
several apps and to behave "like a professional biblical concordance that is
searchable", efficient and comprehensive without clutter that confuses results, and
"flawless" at leading people to the right Scriptures.

**Method.** Everything below was run, not read. 1,160 distinct `research()` queries
(every golden fixture query, the September and October batteries, new probes), 3,546
`related` / `passage` / `themes` calls covering all 1,189 chapters, a 1,000-topic and a
500-topic external benchmark, a 200-verse quotation-recall benchmark in seven English
editions, 117 reference forms, 228 hostile inputs, and a reverse-row-order determinism
pass. Scripts and raw output are in this folder. Where a number comes from a prototype
and not from the engine, it says so.

## Grade

| Area | Grade | One-line reason |
|---|---|---|
| Comprehensiveness | D | No exhaustive word lookup, 11.5% of verses reachable by a curated theme, quotes in any wording but WEB's miss about 4 in 10 |
| Quality and soundness | C- | Excellent when a curated pack fires, harmful or wrong #1s when none does, and one method is not deterministic |
| Efficiency | B | Fast and frugal, but three query shapes exceed Cloudflare D1's hard limit and one throws |
| Compactness | D+ | 168 MiB, of which 29% can be deleted with byte-identical output and 68% with a schema change |
| Embeddability | C | Clean port and good fingerprints, but one database profile, hard dependency on optional tables, D1 unsafe |
| **Overall** | **D+ (69/100)** | Against the "professional searchable concordance" bar. As a curated topical finder alone it is a B-. |

Codex gave 67/100. The number is fair. The reasons differ in emphasis, and several of
the most important facts below are not in Codex's audit.

## What is genuinely good

1. **The curated layer is sound.** I read the top three anchors of all 288 concepts.
   About 96% are the passages a careful pastor would name. Thirteen packs need a ruling
   (listed at the end). Zero orphan rows anywhere in the artifact.
2. **`research()` is deterministic.** 1,160 queries returned byte-identical output with
   SQLite's row order reversed. `related` and `passage` over every chapter: zero errors,
   zero differences.
3. **It does not crash on hostile input.** 228 inputs (FTS operators, NUL bytes,
   5,000-character strings, SQL injection, mixed scripts): zero throws, slowest 73 ms.
4. **The exact-word index is already perfect.** An independent scan of the WEB text
   finds 12,299 distinct words. The FTS index agrees on verse count and occurrence count
   for all 12,299. Counting every word takes 181 ms in total. The foundation for a real
   concordance is in the file today. Nothing exposes it.
5. **Wording recall on the engine's own translation is strong.** A six or seven word
   fragment of a famous verse in WEB wording finds the verse first 94 to 95% of the time.

## Findings Codex had right (re-verified on the release, which Codex could not open)

No exhaustive concordance (`Jesus` is in 940 verses, `research` returns 25 and cannot
page). `related('Psalms 1:1-150:6')` throws "too many SQL variables" at 149,007 bound
parameters. Passage grammar rejects `Genesis 1-2`, lists, and whole books. Omitted
verses such as Acts 8:37 return a bare "invalid". `themes()` can report the wrong
matched phrase. The 19.5 MiB `cross_reference_phrases` table is never read.

## New findings

### A. Correctness and soundness

**A1. `themes()` is non-deterministic on 6.9% of queries.** With row order reversed, 80
of 1,160 queries return a different `matchedOn`. Cause: `matchConcepts` reads
`concept_lexicon` with no ORDER BY and keeps the first phrase among equals; 24 concepts
carry duplicate normalised phrases. This breaks covenant 2 (determinism) and covenant 5
(explanations are part of the contract) on a public method.

**A2. A whole class of wrong-Scripture #1s comes from one mechanism.** A lexicon phrase
whose other words are stopwords collapses to a single token and then fires on any query
containing that word. `Job` and `the book of Job` return Colossians 3:23 (from "my job").
`LORD` returns Psalm 32:8 (from "the will of the lord"). `where was Jesus born` returns
John 3:3. `bow and arrow` returns Psalm 95:6. The repo knows: 69 such rows sit
`pending-J12` in `ontology/lexicon-inventory.yaml`, one marked "MEASURED harm" since
August. There are 295 one-token lexicon rows in all; the widest are `lord` (6,780 verses),
`work`, `nation`, `holy`, `bless`, `build`, `sin`.

**A3. Named passages need exact strings and nothing else works.** I inserted five
verse-range aliases into a copy of the release. `prodigal son` then returns Luke 15:11-32
at 42.5. `the prodigal son`, `parable of the prodigal son` and `what is the great
commission` still return Genesis 29:5, Numbers 24:15 and Numbers 27:19, because alias
matching is whole-string equality with stopwords kept. So the table shape is ready and
the engine path works, but a data-only fix must enumerate every phrasing, and the
durable fix is containment matching in the engine.

**A4. The same query in two word forms gives two different answers.** `forgive` vs
`forgives`, `forgive` vs `forgiveness`, `believe` vs `believes`, `tithe` vs `tithing`,
`angry` vs `anger`, `gods love` vs `god's love`. The September audit found the stemmer
cause; this measures the user-visible effect.

**A5. Quotation recall collapses outside WEB wording.** Top-200 popular verses, six and
seven word fragments:

| Wording typed | Engine today, verse is #1 | In top 25 |
|---|---|---|
| WEB | 94 to 95% | 100% |
| KJV | 57 to 60% | 83 to 85% |
| Berean Standard (2022) | 53 to 57% | 77 to 83% |
| ASV | 57 to 61% | 81 to 83% |
| Darby | 51 to 52% | 77 to 82% |
| Young's Literal | 33 to 39% | 63 to 74% |
| Open English Bible (modern) | 34 to 38% | 59 to 67% |

People quote the Bible they memorised. "For God hath not given us the", "Come to Me all
you who are" and "And we know that God works all" do not reach their verses. A prototype
phrase index over WEB + KJV + BSB lifted KJV and BSB wording to 97 to 98% first place
and, without having seen them, ASV to 88 to 90%, Darby to 79 to 83%, and the modern OEB
to 53 to 55% first / 80 to 82% top 25. Each extra public-domain edition costs 2.46 MiB as
a contentless phrase index. Versification is nearly identical: KJV differs from WEB in
10 verses, BSB and ASV in 18.

**A6. Topical breadth against an outside yardstick is 38%.** For the 1,000 highest-scored
OpenBible topics, one of the topic's five most-voted passages appears in the engine's top
ten for 375. A pack fired on only 174 of the 1,000. On 110 the engine returned nothing.
Caution: the yardstick itself is noisy ("goobers", "shrimp", "merkaba" are in it), so
this is a relative measure, not a target. I also tested whether the two public-domain
topical concordances would close the gap. They do not: only 15 of the 1,000 topics match
a Torrey heading and 113 match a Nave's heading, and Nave's contains a wanted passage for
just 31 of the 625 misses. The gap is modern phrasing that never reaches an existing
pack ("being poor", "having children", "work ethics"), not missing nineteenth-century
data.

**A7. Curated coverage is thin by passage.** 3,589 of 31,098 verses (11.5%) and 617 of
1,189 chapters are reachable through any anchor. 31 concepts have one or two anchors.
Nine lexicon phrases belong to two concepts at once (for example `overdose` fires both
freedom-from-bondage and grief-and-loss).

**A8. Previously reported harms are unchanged**, because nothing has shipped since
August: `I want to kill myself` → Acts 7:28, `God hates me` → Deut 16:22, `how should I
treat my enemies` → Num 25:17, `prodigal son` → Gen 29:5.

### B. Efficiency and platform fit

**B1. `research()` itself can exceed D1's limit.** Cloudflare D1 allows 100 bound
parameters per statement on every plan (verified in Cloudflare's docs today). The query
`substitutionary atonement` binds 119 in one statement, on main and on PR #82. Four
`related` shapes exceed 100 (cross-chapter ranges, Psalm 119). So the engine is not
safe on D1 today even for ordinary searches.

**B2. Statement count.** Main: median 15 statements per search, p95 26, max 51. D1's
free tier allows 50 queries per invocation, so main can fail there. PR #82: median 13,
p95 17, max 21, and output identical on all 1,160 queries. PR #82 is correct and should
merge; it has been open since 20 October.

**B3. The engine hard-requires an optional table.** Dropping `cross_references` makes
every search throw `no such table`. Lean builds are impossible until this is probed.

### C. Compactness

**C1. 61% of cross-references can never be returned.** Both call sites expand five per
seed verse, so only 133,337 of 341,095 rows are reachable.

**C2. Six indexes are never used** by any query plan across 4,706 calls (17.8 MiB, the
largest being `idx_verse_terms_verse` at 10.7 MiB).

**C3. Lossless prune = 119.66 MiB.** Dropping the unread phrase table, unreachable
cross-references and unused indexes gives a 29% smaller file with byte-identical output
on all 4,706 calls (gzip 46.2 MB).

**C4. Schema projection = 53.15 MiB.** The same reachable data with an integer term
dictionary and clustered tables measures 53.15 MiB (gzip 21.5 MB), 68% smaller. This
needs engine SQL changes and a parity gate. The commentary-term table alone is 77 MiB of
today's file; 81% of its rows are attested by only two authors.

### D. Thirteen packs that need a ruling

Sound packs whose lead anchors are debatable or incomplete: backsliding (led by Heb
6:4-6), caring-for-aging-parents (no 1 Tim 5:4,8 or Exod 20:12), identity-in-christ (led
by Ps 139 and 1 Sam 16:7, no "in Christ" text on top), spiritual-warfare (Eph 6:12 not
on top), governing-authorities (Rom 13 absent from the top three), justification (no Rom
3:21-26 or Gal 2:16), self-control (no Gal 5:22-23), messianic-prophecy (led by Jer 33;
Isa 53, Isa 9:6, Mic 5:2 absent), truth (led by John 18:37-38), zeal (led by Num
25:10-13), faith (two anchors, no Heb 11:1), men-and-women-in-the-church (anchors only
1 Tim 2, which quietly takes a side), trinity (no 2 Cor 13:14).

## How this compares with Codex's audit

| Topic | Codex | This audit |
|---|---|---|
| Overall grade | 67 (D) | 69 (D+) |
| No exact concordance | Found | Confirmed, and showed the index underneath is already exact for all 12,299 words |
| `related` bind overflow | Found | Confirmed, and found `research` itself exceeds 100 binds |
| Determinism | Flagged one explanation tie | Measured: 80 of 1,160 `themes` calls change; `research` is clean |
| Wrong-Scripture results | Light | The centre of this audit: collapse hijacks, alias equality, word-form splits, quotation recall by edition |
| Size | "Remove TSK phrases, build profiles" | Measured lossless 119.66 MiB and projected 53.15 MiB, named the unused indexes and unreachable rows |
| Topical breadth | Asserted | Measured against two external lists, and showed Torrey and Nave's will not fix it |
| Curated data quality | Not reviewed | 288 packs read, 13 flagged |
| Data used | Fixture database | The published release |

Where Codex was more right than my first review allowed: an exhaustive concordance and a
proper reference grammar are not optional extras for this brief. Where Codex's blueprint
overreaches: it treats new machinery (profiles, Strong's, many new tables) as the path
to A+, when the largest quality gains measured here come from four small things:
deleting collapse triggers, containment aliases, a multi-edition phrase index, and
shipping what is already written.

## The standing problem

Nothing has shipped since v0.14.0 on 31 August. Every known fix is waiting on rulings and
a re-signing round. The plan that follows treats that as the first defect to fix.

## Corrections from the plan's review rounds (added 2026-12-09)

Fifty-two independent reviews of the plan re-ran most figures above on the release
database. Three need a note: the Psalter `related` call binds 149,006 parameters (the
engine's error text says 149,007); with PR #82 a crafted 14-word query still issues 29
statements and the code paths sum to 37, so "max 21" in B2 is the battery's maximum,
not a bound; and the 53.15 MiB projection in C4 excludes the edition indexes and word
tables the plan adds, with which the full profile measures 68.55 MiB and the core
profile 31.86 MiB. One harmful result in A8 (`how should I treat my enemies`) was
re-confirmed on PR #82 during the whole-plan review.
