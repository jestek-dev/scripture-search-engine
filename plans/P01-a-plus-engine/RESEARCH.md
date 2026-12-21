# P01 research: what exists, what was measured, what to adopt

Sources are marked: **[C]** read in the code at main `86c59fd`; **[M]** measured for this
plan on 2026-12-20 on the published v0.14.0 `content.db` (sha256 `dc89740b…`, verified
against `artifacts/content-artifact.json`) with the scripts in `evidence/`; **[Dec]**
measured by the 2026-12-08 audit and plan (copies in `reference/`), not re-measured here;
**[App]** read in the consumer repos on 2026-12-19/20 (Maskil `2e34c56`, Versed
`scripture-reps` `98d4e7c`, LH Worship Setlist `38ba5f4`).

## 1. The current system

| Fact | Source |
|---|---|
| Engine `0.14.0`, tokenizer `1.0.0`, artifact schema `9`. Main has not moved since 2026-09-04. PR #82 (performance only, head `07f9884`, 4 files) is open since 2026-10-20. | [C] `engine/src/config/engineVersion.ts:57,66`; `pipeline/src/schema.ts:43` |
| Public methods: `research`, `themes`, `passage`, `related`, `forSong`. `research` returns `reference`, `invalid-reference` or `discovery`. | [C] `engine/src/createEngine.ts`, `engine/src/types.ts` |
| Evidence families. "Authoritative": `reference`, `exact_phrase`, `concept_anchor`. Weak: `concept_lexicon`, `token_overlap`, `translation_variant`, `proximity`, `passage_terms`, `cross_reference`, `co_citation`. Point caps 100 / 60 / 40 and a weak aggregate cap of 30. | [C] `engine/src/reasons/types.ts`, `engine/src/ranking/budgets.ts` |
| A concept fires when every token of one of its lexicon phrases is in the query's token set (unordered containment, all rows loaded, no `ORDER BY`). | [C] `engine/src/corpus/repository.ts:693-725` |
| An alias fires only when the whole normalized query equals its key. | [C] `repository.ts:1026-1050`; `createEngine.ts` step 5b |
| Several sources naming one verse for one concept are already merged into one contribution whose chip names every source (`dedupeConceptAnchors`). There is no agreement boost and no role. | [C] `engine/src/intents/concept.ts:75-130` |
| Reviewed layer in the release: 288 concepts; 1,920 anchor rows (1,515 `editorial`, 300 `torrey`, 105 `openbible-topics`); 1,654 lexicon phrases in the 289 pack files; 15 alias phrases (6 hymns). | [M] `evidence/m.mjs`; [C] `ontology/` |
| `concept_anchors` holds one row per (entry, source), with `source_id`, `weight`, `locator`; no role column, no key. `curated_aliases` has a unique `normalized_raw` and a concept-or-range check. | [C] `pipeline/src/schema.ts:183-190, 313-327` |
| The alias importer reads only hymn entries, refuses a key under two words and refuses a duplicate key. | [C] `pipeline/src/importers/aliasImporter.ts:71, 194, 233` |
| The sensitive-search list (5 categories, 55 entries, approved by Jesse 2026-07-31) lives in `pipeline/telemetry/sensitive-categories.json`. Its matcher is in `pipeline/src/telemetry/categories.ts:50-61`. The engine cannot see it. | [C] |
| The consumer contract already requires a crisis-resource card, passage context and no "healing guarantee" copy. | [C] `docs/implementation-plan.md:380-405`, `docs/CONSUMERS.md:159` |
| Torrey's topical data (311 topics, 12,628 points, 21,002 valid references) is in `docs/research/torrey-topical/torrey-miller-topics.json` and no pipeline code reads it. The 300 `torrey` anchors were entered by hand. `pipeline/manifests/torrey.json` declares `derivedFrom: ["nave"]`; `nave.json` is `lineageOnly`. | [C] |
| OpenBible topic votes reach the artifact only for the 8 packs that subscribe (`openbibleTopics:`). | [C] `ontology/concepts/*.yaml`, `pipeline/src/buildConceptLayer.ts:219-226` |
| Gates G1 to G12; thresholds in `eval/budgets.json`; all rank-quality thresholds are null. 549 golden fixtures (534 active, 15 pending). | [C] `eval/src/gates/types.ts:10-24`, `eval/golden/` |
| Any change to engine version, corpus or layer makes G2 and G8 reject until Jesse signs new approvals (workbench `/sign`). Minting is a manual workflow; publishing needs a `v*` tag, which only Jesse can push. | [C] `eval/src/gates/orderingSnapshot.ts`, `probes.ts`, `.github/workflows/mint-artifact.yml`, `release.yml`; project memory `ccr-env-cannot-push-tags-2026-08-31` |

## 2. What is wrong today

| Finding | Source |
|---|---|
| Harmful first results: a first-person suicide sentence leads with Acts 7:28; "God hates me" with Deuteronomy 16:22; "how should I treat my enemies" with Numbers 25:17; `Job` with Colossians 3:23; "prodigal son" with Genesis 29:5. Crisis register 0 of 5. | [Dec] audit A1, B1; October audit |
| 68 lexicon rows collapse to one token and fire on any query with that word. All 68 are `reviewedBy: pending-J12` since 2026-08-21. | [C] `ontology/lexicon-inventory.yaml` |
| Named passages 8 of 28; people and places 16 of 44. | [Dec] |
| A pack fires on 174 of the top 1,000 OpenBible topics; about 9 in 10 misses are routing (a pack with the right passage exists but nothing leads the query to it). | [Dec] audit, theme report |
| `themes()` output depends on row order for 80 of 1,160 queries. | [Dec] |
| One `research` statement binds up to 119 parameters (Cloudflare D1 allows 100); `related('Psalms 1:1-150:6')` throws; the engine throws when `cross_references` is absent. | [Dec] |
| Quotation recall: WEB wording 94 to 95%, KJV wording 57 to 60%. No exact word lookup or counts. Reference lists, chapter ranges and whole books are rejected. | [Dec] |
| 48 MiB of the 168 MiB artifact changes no result (lossless prune to 119.67 MiB). | [Dec] |

## 3. Measured for this plan [M]

Scripts and inputs are in `evidence/`.

**M1. Torrey against the packs.** Of Torrey's 311 topics, 74 have a heading whose token
set equals a lexicon phrase of an existing concept; they touch 64 concepts. Those
concepts hold 588 editorial or Torrey anchors, and the matching Torrey topic names a
verse of 304 of them (52%). The same topics name 5,720 verses that no anchor of the
mapped concept covers; 546 of those verses are named under two or more of the topic's
points. So the in-repo concordance can (a) attest about half of the anchors in 64
concepts today without adding a verse, and (b) supply a reviewable candidate pool for
depth. It cannot be imported wholesale: 5,720 unreviewed verses against 588 reviewed
anchors would swamp the packs.

*Correction after critic round 2:* `evidence/m.mjs` sums per topic, and 8 concepts are reached by two or three topics, so the figures above double-count. Counted once per concept: 495 anchors, 298 named by Torrey, 127 of them Torrey's own, 171 editorial. Item 10 uses these. OpenBible is also partly derived from Nave's (its technical notes; `reference/2026-12-09-theme-association-report.md:32`), so every external source in the repo is one lineage today.

*Correction after critic round 1 (superseded by the figures above):* of the 304 anchors, 130 are Torrey's own anchors
(source `torrey`), so Torrey naming them is not a second witness; 174 are editorial
anchors that would gain one external attestation. Editorial anchors are not an
independent lineage either: the curation policy had the curator choose with Torrey open
(`docs/research/2026-08-06-torrey-miller-topical-concordance.md:89-100`). Item 10 counts
only external lineages. Of the 105 `openbible-topics` anchor rows in the release, 78
are named by OpenBible alone and 67 (concept, verse) pairs exist only through the eight
pack subscriptions, not in pack YAML (critic-measured on the release; Item 6 and Item 10
rely on these and re-measure them in their build tests).

**M2a. Versed's list against the packs.** Versed ships 38 topics and 546 suggested
passages (395 distinct references). 307 of the 395 overlap some existing anchor. 28 of
the 38 topic names fire a concept; of the 394 passages under those 28, 142 overlap an
anchor of the concept that fired.

**M2b. How people word things (Versed's `themes` strings).** Versed's passages carry 355
distinct short phrasings ("afraid of the future", "god still loves me"). Typed into the
engine: 148 lead with a reviewed anchor, 28 with an exact phrase, **174 with a word match
only**, and 5 return nothing (`downcast`, `numb`, `emotionally numb`, `depleted`,
`overthinking`). Word-match examples: "i'm scared about the future" → Proverbs 23:18;
"god works for good" → Ephesians 2:10. This list was written independently of the engine's trigger strings, and half of it
misses the reviewed layer. *Correction after critic round 1:* the strings are produced
for the app by `scripts/generate-explore-topics.py` in the Versed repo and are app
glosses, probably AI-assisted; they are not user search logs. No query log exists for
any app. Item 9 labels its demand list as a stand-in for real demand for that reason.

**M3. Sensitive list coverage** (`evidence/m4.mjs`). Of the 1,448 distinct queries in
the battery plus the Versed strings, the approved list flags 16 (illness or loss 6,
addiction 3, marriage crisis 3, suicide or self-harm 3, abuse 1). Fourteen lead with a
reviewed anchor. Two lead with a word match and have no reviewed result in the top ten:
the first-person suicide sentence (Acts 7:28) and a divorce question (Mark 10:2). The
test sets hold few sensitive queries, so Item 5 writes its own.

**M4. Lead class on the audit battery** (`evidence/m4.mjs`; 1,160 distinct queries, 83%
of which are the engine's own fixture or trigger strings [Dec]): reviewed 955, exact
phrase 98, word match 93, reference 10, empty 4.

**M5. Is ordering the problem? No.** A word-match result leads while a reviewed result
sits lower on only 2 of 1,146 battery responses and 5 of 350 Versed-string responses,
and in three of those seven the reviewed result is itself the wrong pack ("god works for
good": the reviewed result is Genesis 2:15, from a pack about work). **Decision taken
from this:** the trust mark is a label plus a hard rule for sensitive searches. It is not
a global "reviewed first" sort, which would fix almost nothing and promote wrong-pack
results. The gap is at the entrance (routing), which is where Items 8 to 10 spend the
effort.

## 4. What to adopt, and from where

| Adopt | From | Used in |
|---|---|---|
| Whole-query aliases for crisis sentences now; no new short lexicon trigger until phrase match modes exist. Measured: with the short triggers applied, "thou shalt not kill", "cheerful giving" and "seven things God hates" lead with a comfort pack; with whole-query aliases 0 of 80 and 0 of 30 collateral probes move. | [Dec] plan P2 item 1 | Item 4 |
| Bind-safe statements (`BETWEEN`, one JSON parameter through `json_each`), open-time capability probes, deterministic `matchConcepts`, input caps, lean artifact. | [Dec] plan P1 items 1 to 8 (each measured, most by a critic's re-run) | Items 2, 3 |
| Phrase match modes (`tokens`, `ordered`, `surface`) with a per-row ruling, because a blanket rule lost a curated answer on 7 of 23 and 7 of 42 paraphrases. | [Dec] plan P3 item 1; September plan B.1, B.5 (`docs/plans/2026-09-04-…:20471, 23074`) | Item 7 |
| Containment alias matching, longest key first, with an authority rule and frames as artifact data. | [Dec] plan P3 item 2; September B.3 (`:22428`) | Item 8 |
| Alias and concept on one verse do not sum; class precedence for names. | [Dec] plan P3 items 3, 4 | Item 8 |
| Controlled-vocabulary practice (MeSH, Library of Congress): preferred term plus entry terms; a human-assigned "major topic" flag. That is our alias table and a central / supporting role. | theme report §3, notes `controlled_vocabulary_systems.md` | Items 9, 10 |
| Source fusion rule from retrieval practice: sources that copy each other count once; agreement raises rank and never removes a result. | theme report §4, notes `source_fusion_and_evaluation.md` | Item 10 |
| Search-engine practice that transfers without AI: synonym and entity tables, query-frame stripping, hand-pinned answers for known queries, honest "no good result" pages. What does not transfer: learned ranking, click feedback, open-vocabulary matching. | theme report §2, notes `google_bing_query_understanding.md` | Items 6, 8, 9 |
| Exact concordance, reference grammar and quotation rules as specified and measured. | [Dec] plan P4, P5 | Items 11, 12 |
| Cloudflare Worker over D1 as the shared host; it already serves Maskil's web app in production. | [App] `Maskil/content-service` | Item 13 |
| Public API hardening basics: authentication of callers, rate limiting, input bounds, no secrets in clients, least privilege on the database binding. | OWASP API Security Top 10 (2023): API2 broken authentication, API4 unrestricted resource consumption, API8 security misconfiguration; Cloudflare Workers rate-limiting and D1 documentation (to be re-read at build time, since platform limits change) | Item 13 |

## 5. What to avoid

- **A runtime tier fed straight from Nave's or Torrey.** It would add about 41 to 46 hits
  on 625 misses [Dec] while putting unreviewed pairings in front of people.
- **Bridging one-word topics as one-token lexicon rows.** It changed 22 battery first
  results with no gate noticing [Dec]. One-word topics are bridged as aliases under the
  authority rule.
- **A global "reviewed first" sort** (M5 above).
- **A second tokenizer in an app.** The offline pack (Item 15) is exact-key lookup only.
- **Guessing thresholds.** New measures start reported and unarmed, then ratchet from
  three ADMIT runs (repo rule).
- **The December plan's full gate programme** (19 scoreboard rows, 12 new gates, sealed
  encrypted hold-outs). It is sound but it is why nothing has shipped: every row needs a
  ruling and a role nobody fills. This plan keeps two new gates and plain held-out files. (One exception added after critic round 2: the demand list's evaluation half is kept encrypted, with a key only Jesse and CI hold, because it carries the promise-2 target. It is one file with one key, not a sealed-role programme.)

## 6. Consumer facts [App]

- **Maskil web** calls `POST /v1/scripture/research` on the Worker `maskil-content-api`
  (`content-service/src/index.ts:344-347`), which builds an engine per request over D1 and
  returns the engine's result unchanged. No authentication and no rate limiting; CORS
  allow-list of three origins; `cache-control: no-store`. It pins engine 0.14.0 with PR
  #82 applied by patch. The app keeps reference, excerpt and reason labels and drops
  score and identity (`app/src/scripture/remoteRepository.ts:129-137`). No crisis card,
  no weak-result wording, no OpenBible attribution. Maskil's native apps do not search by
  theme.
- **Versed** is native Swift with its own local search over `topics.json`, an in-memory
  full-text fallback, and its own crisis classifier
  (`ExploreSearchService.swift:229-240, 333-337`). Default translation NIV. It does not
  use the engine. Its repository rules require Jesse's go-ahead before any code change.
- **LH Worship Setlist** is Next.js on Vercel with its own bundled WEB text and keyword
  matcher. No free-text Scripture search. Its content-security policy would need the
  service host, or the call made server-side.
- None of the three embeds the engine, so the December plan's "embedding kit" has no
  user. A hosted service does.

## 7. Not verified

- No [Dec] figure was re-measured for this plan. The audit scripts are in project files
  (`research/audits/2026-12-08-independent-audit/`).
- PR #82's "identical output" claim was verified in December, not again.
- Cloudflare limits and pricing were not re-read today.
- Whether Versed's 546 passages were compiled by hand or from a topical Bible is unknown
  (it decides whether the list counts as its own lineage in Item 10).
- No consumer app was run.

## GitHub platform facts behind Item 9's keyed scoring (read 2026-12-20)

- `pull_request_target` is blocked by default in public repositories from 2026-12-02 unless an Actions event policy allows it; a policy can target single workflow files. https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2 (read by the architect, stored copy of 2026-11-30).
- For `pull_request_target`, the workflow file, default checkout and environment branch-policy check use the default branch. https://github.blog/changelog/2025-11-07-actions-pull_request_target-and-environment-branch-protections-changes/ (cited by two critics; not re-read by the architect).
- Checkout refuses fork pull-request heads under `pull_request_target` by default. https://github.blog/changelog/2026-06-18-safer-pull_request_target-defaults-for-github-actions-checkout (cited by a critic; not re-read by the architect).
These are proved by Item 9's rehearsals (9.3b), not assumed.

## Rev 2 checks (2026-12-20 and 21): Codex's audit of rev 1, re-run

Codex audited rev 1 at commit f630dd0 (`reference/2026-12-20-codex-audit-of-P01-rev1.md`).
Its main probes were re-run here on the published v0.14.0 `content.db` with the built
engine, by read-only scripts (not committed). All reproduce unless noted.

- `research('not by works')`: first is Genesis 2:15, score 19.8, one reason
  (`concept_anchor`, "Theme: Work and diligence", source `torrey`). Titus 3:5 is fifth,
  score 10. WEB has exactly one verse containing the phrase (Titus 3:5).
- `research('a mighty fortress')` at limit 100: Proverbs 18:10 (place 35), Psalm 18:30
  (80) and Psalm 62:8 (81) carry a `concept_anchor` reason with
  `provenance.sourceId = hymn-aliases`. In `concept_anchors`, `refuge-in-trouble` names
  those verses only through `openbible-topics` (weights 0.02, 0.04, 0.04).
  `aliasConceptEvidence` (`engine/src/intents/concept.ts:98-131`) builds the provenance
  from the alias row alone.
- Sensitive matcher (`pipeline/src/telemetry/categories.ts:41-70`): the list has 26
  multi-word phrase entries (55 entries in 5 categories). Spaced: 26 flagged. Internal
  spaces replaced by hyphens: 0 flagged. `significantWords` gives identical tokens for
  both forms in 26 of 26.
- Nine ordinary release tables have no primary key: `concept_anchors`,
  `concept_lexicon`, `cross_reference_phrases`, `cross_references`, `pericopes`,
  `spelling_deletes`, `verse_terms`, `verse_tokens`, `verse_translation_tokens`.
- First 18 words of John 3:16 (WEB): alone, John 3:16 leads with an `exact_phrase`
  reason (60 points); after "what verse says", John 3:16 still leads but no row has
  exact-phrase evidence. `searchLongestFragment` returns null above 14 words
  (`engine/src/corpus/repository.ts:580-602`).
- `passage('Genesis')` is `invalid-reference`; `research('Genesis')` is a discovery led
  by 1 Chronicles 1:51.
- `research` echoes the trimmed query on discovery and invalid-reference and no `query`
  on a reference; `forSong` builds themes, then title, then lyric words, with only
  lyrics capped (40 tokens).

Figures recounted:

| Figure | Rev 1 said | Recount | Right |
|---|---|---|---|
| Distinct Versed theme strings | 355 | 355 (the file has no final newline, so `wc -l` says 354) | rev 1 |
| `pending-J12` rows | 68 | 68 rows, 69 text hits with a comment | rev 1 |
| Golden fixtures | not stated | 549 files: 534 active, 15 pending | Codex |
| `forSong` fixture field sets | "the 50 existing" | none; seven concrete calls in two test files | Codex |
| Concepts with over eight anchors; maximum | 65; 24 | 60; 22 once vote-only anchors are excluded (52 concepts under four either way) | Codex |
| Child loss plus grief | 16 | 16 distinct ranges, 14 under the containment rule | Codex |
| Battery leads with a concept anchor | 955 "reviewed" | 955 have an anchor reason; 954 include a source other than OpenBible; 941 include editorial or Torrey | both: the script's predicate was too loose |

Not re-run: Codex's reversal test (80 of 1,160 `themes` payloads change), its Torrey
partial-coverage count (60 of 171), and its app source readings. Rev 2 cites those as
Codex's.
