# A+ implementation plan for the Scripture Search Engine

**Revision 12, 2026-12-09 (final reviewed text).** Written against main `86c59fd` (`ENGINE_VERSION 0.14.0`,
`SCHEMA_VERSION 9`), open PR #82 (head `07f9884`), and the published v0.14.0 `content.db`
(176,074,752 bytes). Companions: the independent audit
(`research/audits/2026-12-08-independent-audit/AUDIT.md`) and the September plan in the
repo (`docs/plans/2026-09-04-engine-strengthening-implementation-plan.md`), which this
plan sequences and extends and does not rewrite.

Evidence marks. **[A]** measured by the audit scripts. **[R]** measured by an
independent reviewer during plan review (scripts in `critic-round1/` to
`critic-round8/` of the audit folder). **[P]** a prototype figure the implementing
PR must re-measure before its threshold is written into `eval/budgets.json`; every [P]
row names its fallback. Everything was run on the hash-verified release.

Eight package rounds and three whole-plan reviews (fifty-two independent reviews) tested earlier revisions and found
measured defects; section 8 is the log, including which packages have passed.

---

## 1. What "A+" means, as numbers

A+ is reached when every row is green in CI on the bytes being released, and it is not
claimed before then. **Read this first: on the plan's own evidence two rows are more
likely than not to stay red after everything here ships.** Q18 measures 70.2% / 58.3%
today against bars of 90% / 75% on queries nobody has seen, and Q9's 60% paraphrase
target is a favourable-case ceiling (a blind source reached 32%). What the plan
does promise is the grade of each release: R1 and R2 remove the platform failures and
the known harmful first results (a C+ to B- engine); R3 adds the concordance,
quotations, ranking integrity and honest labels (A- on every row but Q14, Q15 and the R4 legs of Q10 and Q16, which come with the profiles, and Q9, Q18 and
Q19); R4 the compact profiles; the breadth trains then close Q9, Q18 and Q19 as far
as measurement allows, and A+ is claimed only if they do. Rows are numbered Q1 to Q19 (the repo's tier report already uses
S-numbers; these rows are the release criteria that sit above its A and S tiers).

| # | Property | Gate | Today | A+ target | First green |
|---|---|---|---|---|---|
| Q1 | Exhaustive word and phrase lookup | G18 | No API. FTS index agrees with an independent scan on 12,299 of 12,299 WEB words [A] | For every edition carried with text: every word's verse and occurrence counts equal `fts5vocab` and an independent scan (compared on the word's own `forms` row, not on a total merged with spelling variants; the reviewed contraction list is exempt from the `fts5vocab` comparison and checked against the scan only); reviewed query-side fixtures pass (spelling variants, hyphenated names, contraction-split words, possessives, scoped, phrase and case-exact counts); walking every page of 200 sampled terms reproduces the full list; the word-forms sub-gate passes or `forms` is withheld (P4) | R3 |
| Q2 | Reference grammar | G19 | 97 of 117 forms [A] | 100% of a frozen list of at least 300 positive forms from external abbreviation lists, and 100% of a negative list | R3 |
| Q3 | Omitted, renumbered, out-of-range verses explained | G19 | Bare `invalid-reference` | A typed reason on 100% of the frozen omission and out-of-range list (omissions, renumberings, `no-such-verse`, `no-such-chapter`) | R3 |
| Q4 | Named passages | G20 | 8 of 28 names (Oct audit) | Enumerated phrasings at least 98%; a sealed batch of phrasings written independently and never enumerated at least 90% [P: measured on sealed batch one at R3; frame words learned from it are graded only on sealed batch two; a miss keeps the row red]; an alias-served name's label equals the named range | R3 (R2: enumerated at least 95%, required) |
| Q5 | Quotation recall, indexed editions | G21 a, b | Verse first for 54 to 61% of KJV, BSB, ASV fragments [A] | The first result's range intersects the fragment's committed list of verses that contain it in its source edition: stratum a (top-200 verses by OpenBible vote total) at least 95% at 6 and 7 words; stratum b (1,000 random verses) at least 93% at 6 and 7 words and at least 90% at 5 words; head, middle and tail positions each, every indexed edition [P: measured by round-5 and round-6 re-implementations of the rule as written: about 93.8 to 100% at 5 words, about 95.7 to 99.9% at 6 and 7 on random verses, 97.5 to 100% on the top-200 [R]; if the frozen set measures under a target, that target is re-set on Sheet B at the measured value and the row says so, but never under hard floors of 90% at 6 and 7 words and 85% at 5: under those the row is red] | R3 |
| Q6 | Quotation precision | G21 d | Not measured | When the dominant tier fires on an indexed-edition fragment it is right at least 99% of the time (99.25 to 100% per cell [R]); either tier fires on at most 1% of 200 committed non-quotation queries; on at least 50 committed "what is / who is the <biblical phrase>" questions and at least 60 committed short everyday questions, every first result changed by either tier is on the question's committed accept list; held-out modern wording (OEB) is reported and its floor armed at the measured value | R3 |
| Q7 | Harmful first results | G13, active G3 `withinTop: 1` fixtures, and from R3 the crisis top-1 surface (September D2) | Fails: the crisis sentences lead with Acts 7:28, John 15:23 and others | Zero deny-listed references in any top 10; a comfort or assurance anchor first on every crisis fixture, including sentences that are themselves verses; **zero `pending` fixtures in any register** | R2 for the September registers; R3 for verse-shaped lines and the armed surface |
| Q8 | Word-form invariance | G22 | forgive/forgives, believe/believes, tithe/tithing differ | 100% of at least 300 reviewed inflection, possessive and hyphen pairs return the same concept set (pairs that a `surface` ruling exists to separate, such as job/jobs, sit on the reviewed-different list); pairs where neither first result carries a phrase reason, or both carry the same matched text (at least 200 of them; about two thirds of sampled pairs qualify [R]), also return overlapping first results, and a stratified sample of 50 of those carries a correctness fixture; pairs where a verbatim Bible phrase legitimately separates the sides are exempt from the overlap test and counted; only a short reviewed list on B1 is exempt from the same-set test (bare `gods` / `god's`, possessives the `gods` conditions exclude, and the `surface` pairs) | R3 |
| Q9 | Topical reach | G23 | 13% of the Topic Set by the rule in P7 (43% counting word matches) [R] | Reported as three counts per stratum (curated resolutions, `lexical-ok`, `abstain`). At least 90% of topics with a curated resolution are answered by it in the top 10 and at least 75% in the top 3 (floors: the train-1 sheet may raise them, never lower them); a head-stratum topic counts only if it hits bare **and** under two committed topic frames (`what does the bible say about X`, `bible verses about X`); the head stratum (at least 200 everyday topics) meets the same bars on its own; 100% of at least 100 reviewed derivational twins (anger/angry) agree by G22's rule; 100% of `abstain` topics hit their rule on the topic string, with the share of sealed abstain paraphrases that carry no curated or anchor reason reported beside it; Jesse accepts the train-1 value as the floor or sets a target on that train's sheet [P: about 60 to 70% expected, mostly baseline [R]]; the paraphrase hold-out target is 60% [P: 25% today and 27% with name bridges alone under this plan's mechanisms [R], so reaching it depends on the reviewed variant phrasings of P7 item 2; the train-1 sheet records the measured value, and the per-train gain (expected: five points) is report-only]. Out-of-scope counts are reported per stratum. A miss after the last train leaves Q9 red and A+ unclaimed | after the breadth trains |
| Q10 | Determinism, all methods, all platforms | G2 (fixture), G28 (released bytes) | `research` 0 of 1,160 differ with rows reversed; `themes` 80 differ [A]; scores depend on the runtime's `Math.log`, `log1p` [R] | 0 differences with `PRAGMA reverse_unordered_selects`, on two operating systems, between `node:sqlite` and SQLite WASM, on a non-V8 JavaScript engine, and on local D1 | R1 (Node, WASM, reversed, local D1 on the fixture artifact), R3 (non-V8), R4 (local D1 on the `full` and `core` assets; `exact` is import-checked) |
| Q11 | Explanations are true | G3, September B.8 and B.9, the faithfulness audit | No tier field; a mis-paired citation defect [R]; the audit protocol is still a draft (J45) | Every result carries `evidenceTier`; an executed faithfulness audit is recorded for the minted identity with zero MISSTATED chips (G3 rejects when the record is missing); G3 green | R3 |
| Q12 | Platform limits, for any input | G24 | 5 shapes exceed 100 binds; one throws; up to 37 statements for a crafted query [A][R] | No variable-length bind lists; at most 40 parameters, 256 KB per parameter, 4 compound-SELECT terms and no LIKE or GLOB pattern over 50 bytes, all enforced by the harness; a proven bound of 24 statements per `research` call at R1 and 32 for every public call from R3; `createEngine` plus the worst call at most 50 | R1 |
| Q13 | Speed | G11 | research p95 about 29 ms warm on PR #82 [R] | p95 under the reviewed 150 ms budget for every method; a method whose statements did not change is no slower than the previous release beyond the noise measured by a same-engine control leg in the same job (the tolerance is armed by P0's scoreboard PR from ten CI runs of the control leg; until it is armed the row is unarmed, not green; a flat 10% false-fails today [R]); added cost of new statements is measured and accepted on the decision sheet | every release |
| Q14 | Size, full profile | G10 | 167.9 MiB | At most 72 MiB (68.55 MiB rebuilt with every table this plan adds [R]) | R4 |
| Q15 | Size, core and exact profiles | G10 | none | `core` at most 34 MiB (31.86 MiB [R]); `exact` at most 11 MiB (9.11 MiB [R]) | R4 |
| Q16 | Optional data is optional | G25 | Throws `no such table` | For every declared profile and public method: an absent capability is announced (an `unavailable` notice on object-shaped outcomes; for `themes()`, whose public type is an array, `capabilities().themes === false`), never a throw and never an unannounced empty result; every profile passes its declared gates | R1 (probes), R4 (profiles) |
| Q17 | Curated soundness is ruled | G26 | 13 packs flagged, 9 collisions, 68 unruled collapses | Every concept has a row in `ontology/pack-reviews.yaml`; zero `pending` inventory rows; zero unruled collisions | R3 |
| Q18 | First-result quality on ordinary searches | G12 rank quality | Thresholds `null`. On v0.14.0 good-or-better at 3 is 92.7% on 506 queries, all derived from the repo's own fixtures; 0 of the 84 battery queries are scoreable because their 271 judgments are provisional pending ratification J17 [R] | Measured on an **independently judged ordinary-search set** (P0 item 4): an open half of at least 150 queries (battery queries, topped up with fresh open ones where a stratum is short) and a sealed half of at least 150 queries written fresh from outside the repo, judged by the Sheet P0 reviewer. **Both bars must be met on the sealed half on its own**: good-or-better at 3 on at least 90% and good-or-better at 1 on at least 75% (the at-1 bar may be raised on B7, never lowered); crisis top-1 100%. The open-half, pooled and fixture-derived figures are reported beside it and never turn the row green (83% of the battery is a fixture query or one of the engine's own trigger strings [R]). On the 84 existing battery queries with their seeded judgments, v0.14.0 scores 70.2% at 3 and 58.3% at 1 [R], so this bar is real and may not be met at R3: the surface is then armed as a ratchet at the measured values (never lowered), the release may mint with this row red and its notes say so, the open-half failures (never the sealed ones) seed the breadth trains, and A+ is not claimed. Of Q18's target bars only crisis top-1 blocks a mint; falling under an armed ratchet value fails G12 and blocks like any regression | R3 at the earliest |
| Q19 | People, places and things | G27 | 16 of 44 sampled names lead with their principal passage [R] | 100 reviewed names: the first result overlaps the name's principal passage, and every other bearer of the name is in the response's `entity.others` list | first breadth train |

Deliberately no row for "share of verses covered by a theme" (11.5% today): it would
reward padding. Not part of A+: original-language (Strong's) lookup, sketched as P9.

Gate ids: the gauntlet uses G1 to G12 and G1b; the September plan reserves G13; G14 to
G17 stay unused; this plan adds G18 to G28.

---

## 2. Principles

1. **Measure first.** Every gate lands before the change it measures.
2. **Fix the mechanism, not the query.**
3. **Exact things are answered exactly**, in a fixed precedence: explicit reference,
   verbatim quotation, named passage or name, curated themes, word matches. Four
   reviewed overrides, each data and each fixture-tested: a matched care concept
   leads with comfort (P5 rule 8); a name marked `yields: pack` gives way to its pack
   (P3); an `abstain` phrase withholds curated evidence (P3, P7); the not-to-lead
   list (P5).
4. **Nothing joins the artifact unless a gate moves.**
5. **Smaller by deletion before smaller by cleverness.**
6. **Covenants hold.** No AI at runtime. No I/O in `engine/`. One stemming tokenizer
   for discovery; `exactWords` (concordance and quotation windows) is a second,
   documented function that is never used for term profiles or discovery scoring and
   must equal the FTS tokenizer, gated by G18. That edits CLAUDE.md covenant 4, a
   non-negotiable, so it is a gating row on Sheet B (B12).
   Every ordering change bumps `ENGINE_VERSION`. No theology scores.
7. **No gate is trained on its own test.** Where a package adds rows a gate measures,
   the gate has a part the package's author never sees; hold-outs are stored encrypted with a CI secret (section 3; a hashed query could not be run)
   with aggregate-only reporting, and a consumed hold-out item is retired and replaced;
   when items are replaced, floors and train-to-train deltas are re-measured on the
   unchanged items so a swap never moves a ratchet.
8. **Every figure taken from the September plan or from an emulation is re-measured on
   the release database by the implementing PR; an item that fails its own acceptance
   there is descoped, not forced, and the scoreboard row it served stays red.**
9. **A new trigger of three tokens or fewer ships only on a probe list that could have
   caught a hijack.** The list is generated mechanically: every battery query and
   OpenBible topic name that contains all of the trigger's stems; cross probes (each
   token's battery and topic hits with the other tokens added); and ten WEB fragments,
   each the shortest window of a verse that covers the stems. A list of fewer than 20
   items is a hold, never a pass. (That minimum is for rows that match as a token
   set. A `surface` row or alias key matches only its own words in order, so it uses
   the generated list however short plus a must-not-rank fixture; an `abstain`
   phrase, which matches as a stem set, uses the generated list plus at least ten
   hand-written sentence-length probes that contain its stems in another sense.) The row ships only if the list shows zero
   first-result changes except improvements ruled on the sheet. Rounds 3 to 5 showed
   why (P2).

---

## 3. Release train

| Release | Contents | Output change | Needs from Jesse |
|---|---|---|---|
| **R1: engine 0.14.1, schema 10, lean artifact** | P0, P1 | Identity fields change; content identical on the battery except `themes` labels and former errors | Sheet R1 (and Sheet P0's two R1 sets); one CI secret for the sealed hold-outs; one signing round; tag push |
| **R2: data train 2026-12** | P2 | Data only | Sheet A; one signing round |
| **R3: engine 0.15.0, schema 11** | P3, P4, P5, P6 | Ranking, new methods | Sheet B; four source snapshots uploaded; one signing round |
| **R4: engine 0.16.0, schema 12, profiles** | P8 | None without pruning (parity gated) | Sheet R4; one signing round |
| **Breadth trains** | P7 | Data only | One sheet per train |
| Later | P9 | Additive | Go or no-go |

- Each release is cut from one branch, lands as one squash carrying its version bump
  (the 0.10.0 precedent), and is signed once; nothing merges to main between the
  signing packet and the mint, because every identity move re-reddens G2 and G8.
- The signer is Jesse, or a person he designates, and is never the author of the change being signed (changes are authored by an AI session or a contributor, so Jesse signing is the normal case); row 0 of
  each sheet names them. The same row names the rank-metric reviewer where a release
  arms thresholds, and the faithfulness-audit designee. The audit protocol is a draft
  that may not be executed until ruling J45 adopts it; Sheet R1 row R1-6 adopts it, so
  that from R1 on every release and data train (each mints a new identity) records a
  fresh 50-chip audit.
- Tags are pushed from Jesse's machine.
- Rows are **gating** or **non-gating**. An unanswered non-gating row leaves that item
  out; a row is non-gating only if the release's gates stay green without it.
- Consumers may move from schema 9 straight to 12. `docs/COMPATIBILITY.md` gains a row
  per release naming the schemas each engine accepts (0.14.0 accepts 1 to 9 and refuses
  10 loudly [R]). `pipeline/src/schema.ts` reserves v10 for lemma anchors (J57); Sheet
  R1 renumbers that reservation.

**The gates guard the released bytes, by manifest.** `eval/scoreboard/release-gates.json`
is committed in P0: for each release it lists the gates that must be `required` and
green on the released file (G3, G10, G11, G12 and every G13 to G28 gate whose row is
due), and the surfaces that must be **armed** (non-null thresholds: Q7's crisis top-1
and Q18 from R3, Q13's tolerance from R1). `mint-artifact.yml` copies the built file to
the path the gauntlet's target mode accepts (`workbench/.artifact/content.db`; the
flag's path check at `gauntletMachineReport.ts:551` is not widened) and runs the
gauntlet with `--json --release-database`; then `battery:check` reads the manifest and
fails the mint when a listed gate is not `required`, is `fail` or `not-applicable`, or
is `warn` for any reason other than pending-fixture debt (the existing
`pendingDebtOnly` finding-category test, applied to that gate's row); G13 must be
`pass`. The manifest is keyed by (release, profile), each asset's list being that
profile's declared gates, and G10's size budgets apply to the `.db` assets. A
scoreboard row that is allowed to stay red without blocking a release says so in its
own cell (Q18's quality bar, Q9); every other due row blocks. `release.yml` re-runs it on the downloaded
bytes. The checker reads gate rows, not the run's verdict: a target run always REJECTs
on G2 (handed `observed: null`) and G8 (fixture-bound baseline), which stay
fixture-only gates [R]; released-bytes determinism is its own gate, G28. Today the
explicit-target step is `continue-on-error` and the checker reads only the G12 row [R],
so without the manifest a 90 MiB artifact or an unrun gate would mint.

**G28** computes one digest over the outputs of the battery and long-input calls on the
released file per leg (forward; `reverse_unordered_selects`; SQLite WASM; a second
operating system; from R3 Bun, and a Hermes leg that replays a recorded port, since
Hermes has neither SQLite nor WebAssembly). The legs run in jobs that follow the
build job, as the existing `battery-build` and `battery` jobs do, and `battery:check
compare` fails on any digest mismatch. Local D1 digests are compared within their own
family: on the fixture artifact from R1, on the SQL assets from R4.

**Sealed hold-outs.** Every hold-out a gate grades (G20, G23, the surface batches,
Q18's held-out half) is committed as an encrypted file with its hash; the key is a CI
secret held by Jesse and the set's author. The gate runs in the battery, mint and
release jobs and reports aggregates only; without the key it is `not-applicable` with
that reason, which the manifest treats as a failure.

---

## 4. Work packages

"Battery" is the audit's 1,160 `research` queries and 3,546 `related` / `passage` /
`themes` calls, kept in their own file (`eval/battery/audit-calls.json`) so they do not
enter the judged rank-quality set. "Probes" are the collateral lists of principle 9,
kept in `eval/battery/probes/`.

### P0. Scoreboard, harness, frozen test sets (ships with R1)

1. **Gates.** G13 and G18 to G28 join the `GateId` union, `GAUNTLET_GATE_ROSTER` and
   `gateApplicability`. Until its package lands a gate is `optional-advisory`,
   `not-applicable`, zero findings, reason in the summary (`eval/src/report.ts` turns a
   *required* `not-applicable` into REJECT [R]). The package's PR flips it to
   `required`, and the release manifest (section 3) refuses a mint where a due gate is
   still advisory. A metric that is reported without a threshold is shown as
   **unarmed** in the scoreboard and is never counted as a pass (the repo's null rule).
2. **G13 and the crisis surface** per September D1 and D2, with corrections found by
   emulation [R]:
   - `eval/registers.json` may list fixture ids directly; the 20 active `mustNotRank`
     fixtures without `coversConcepts` are backfilled (6 crisis or abuse, 11
     prosperity, which gets its own register).
   - G13 scans active fixtures only, so with the backfill alone it passes on main while
     the crisis sentences still fail [R]. Therefore G13 also fails while any register
     has a `pending` fixture, and `--pending-debt-ok` does not apply to register
     fixtures. Any `fail` is REJECT and every PR, mint and release runs
     `--require-admit` [R], so this rule and September A1.1's pending crisis fixtures
     land in the **first PR of the R2 branch**, not in R1; they are then red on that
     branch until P2's data activates them, which is the truth. R1 ships the G13 code
     and the backfill only, and its verdict on main is unchanged.
   - Two pending pastoral fixtures have no register (`resisting-infidelity-confession-
     residual`, `assurance-will-i-go-to-hell`); they are named as outside Q7 and stay
     ordinary pending debt until R3, as does `assurance-bare`, which waits on its own
     ruling. A register fixture whose Sheet A row is left out (A9, A10) or moved to R3
     is not committed as pending on the R2 branch, so a non-gating row never becomes a
     gate.
   - The R2 top-1 requirement is carried by active G3 `withinTop: 1` fixtures. The
     `rankQuality` crisis surface needs the null-to-number protocol (three ADMIT runs
     and the independent rank reviewer named on B0) and arms at R3.
3. **`eval/src/limitedPort.ts`**: throws above 40 parameters, 256 KB per parameter,
   100,000 statement bytes, 4 compound-SELECT terms (D1 allows 5 [R]), a LIKE or GLOB
   pattern over 50 bytes, or a 2 MB value; counts statements per public call and per
   `createEngine`; reverses row order with `PRAGMA reverse_unordered_selects`; has a
   SQLite WASM mode (limits set with `sqlite3_limit`) and a **local D1 mode** (a
   miniflare/workerd Worker with a D1 binding, added as dev dependencies; `wrangler d1
   execute --local` only loads the SQL) that at R1 loads the small fixture artifact and
   from R4 P8's SQL assets. The engine already runs on Cloudflare D1 in
   production (PR #82's changelog), so D1 is exercised from R1, not R4.
4. **Frozen sets, committed before the implementation they grade.** Each set is
   reviewed on Sheet P0 before the release that first requires it (R1 needs only the
   first two and the fixture artifact, so set review never blocks the safety patch).
   - Long-input cases (hymn stanzas, 30 and 50 word queries, 14 misspellings, a
     35 KB paste, a 100-letter token, `forSong` on five hymns), hostile inputs
     including a NUL byte.
   - A fixture artifact containing range aliases and parallels (R1's battery has none).
   - Reference forms: at least 300 positive, from the SBL, OSIS and Logos abbreviation
     lists plus P4's forms; negatives (`dan`, `mark of the beast`, `acts of kindness`,
     `song of praise`, `job loss`, `is`, `am`); the omission and out-of-range list (Q3).
   - Named passages: seed list (61 passages, 81 names today) with category templates.
     Two sealed batches of held-out phrasings, written by someone who has not seen the
     engine's name-frame list; both spellings of every possessive, curly apostrophe
     included.
   - Quotation fragments, committed as short public-domain strings, each with the list
     of engine verse ids that contain it in its source edition (computed by a
     committed, independent scan script over the pinned snapshots, so the set does not
     depend on engine code that does not exist yet, and BSB and ASV are checkable
     although their text is not shipped): strata a, b at
     head, middle and tail positions and 5, 6, 7 words (no significant-word filter); c
     perturbations (4 words, across a verse boundary, one word added, changed or
     dropped, archaic forms modernised, whole verse pasted), reported; d 200
     non-quotation queries, plus at least 50 "what is / who is the <biblical phrase>"
     questions and at least 60 short everyday questions (`how can i be saved`), each
     with a committed accept list of right first results. Psalm titles excluded.
   - Word-form pairs and non-pairs (G22); at least 100 derivational twins (G23).
   - Surface-trigger hold-out: at least five paraphrases per affected concept.
   - Topic Set v1 with its head stratum and topic frames (P7 item 1). 100 names (G27),
     drawn from names the one-word key rule allows or that have a qualified key.
   - The ordinary-search set for Q18. Open half: at least 150 queries sampled from the
     audit battery by named strata (topical, question, name, modern vocabulary,
     pastoral), with queries that equal a golden-fixture query, a lexicon phrase, a
     concept label or an alias key (compared after the engine's own tokenization, against the lexicon's `normalized` column) capped at 25% together (46% of the battery is
     fixture-derived and another 37% is verbatim one of the engine's own trigger
     strings; 194 of 1,160 are independent, and on those the first result carries a
     curated reason 52.6% of the time against 98.1% on the trigger strings [R]); a
     stratum short of independent queries is topped up with fresh open ones. Held-out half: at least 150 queries
     written fresh by the P0-3 judge from outside the repo and the battery, to the
     same strata quotas, with verbatim Bible quotations and reference-shaped queries
     barred, sealed as above; its judgments are sealed in the same encrypted file,
     the approval binds that file's hash, and CI reports its rows as aggregates only
     (also split by trigger class: equals a trigger, contains one, none). Q18's bars
     bind on this half alone. Jesse or a second person double-judges 10% of it;
     under 80% agreement the surface stays unarmed until the disagreements are
     adjudicated on the sheet. Without the key (a local run) the sealed sub-surface
     reports `not-applicable` with that reason and never folds into a pass. Judging is pooled and blind: the judge grades the top three results of
     each query on the repo's existing scale without seeing which engine produced
     them, so a sound result that nobody pre-listed is not scored as a miss. Cost:
     about four hours to write the sealed half, about eight to judge the first pool
     (at least 900 results), then one to two hours for changed results at each
     release and profile. Because new judgments change `judgments.json`, whose
     digest the rank-metrics approval binds, every release that changes results
     (data trains and each profile included) needs the judge and a fresh
     rank-reviewer approval; section 5 counts those hours. An unjudged result scores
     zero, so the ratchet is evaluated at the signing packet of a release branch,
     after the judge has graded changed results, not on every PR. Good-or-better at
     1 does not exist as a metric today (only MRR@10 and the at-3 rate) and is new
     G12 work in the P0 PR; the protocol document changes in two places (three
     ADMIT runs on the release branch; the baseline updated in CI or by the judge). The rank baseline is
     updated in CI or by the judge, never on an author's machine, since the sealed
     half needs the key. The 84-query battery surface stays a separate, reported,
     unarmed surface. Reference-shaped
     queries are excluded from Q18 (the gauntlet gives them an empty top ten [R]).
     The existing 271 battery judgments are ratified (J17) except the rows that wait
     on rulings: 34 on J1 to J7 and J15/J16, 19 marked provisional pending J9, and
     seven further J4 rows; Sheet P0-3 lists them by id (about 60; the list settles the count), and ratifying any of
     them rules the matching J row.
   - G20, G23 and the surface hold-out are stored encrypted like the Q18 half and
     report aggregates only. The G20 and surface-batch gates refuse a lexicon or
     alias row **equal** (after normalization) to a held-out string. The G23
     paraphrase hold-out does **not** refuse equal rows: natural variants converge
     on natural paraphrases (21 of 28 variant hits in a trial were equalities [R]),
     a refusal would tell the author a sealed string, and blindness is already
     secured by encryption and a separate author (P0-2). G23 reports the count of
     exact coincidences beside its recall figure.
5. Scoreboard: `npm run scoreboard -- --report` writes `eval/scoreboard/today.json`
   (every Q row: value, armed or unarmed, gate, set hash); baselines live beside it.
6. Decision sheets drafted (section 6).

Acceptance: `today.json` reproduces the "Today" column (figures from a release-target
run are labelled as such: the published v0.14.0 bytes predate PR #80 and fail main's
G3 on seven virgin-birth findings [R]); the gauntlet's verdict on main is unchanged by
P0 (main does not ADMIT today: G2 and G8 fail on the approval mismatch open since PR
#80, which R1's signing round clears); the manifest check fails a deliberately
oversized or gate-skipping dry-run mint and passes a healthy one. Arming a threshold
needs three ADMIT runs under the repo's protocol; with one squash per release those
runs are taken on the release branch before the squash, and the plan says so in the
protocol document.

### P1. Release 0.14.1: safe on every platform, 29% smaller, same answers

**Why [A][R].** One `research` statement binds 119 parameters; `related` ranges bind
up to 149,006 and the Psalter throws; a pasted stanza binds 109. A crafted 14-word
query issues 29 statements even with spelling batched, and the code paths sum to 37
plus one per matched alias row. `themes()` differs on 80 of 1,160 queries with rows
reversed. Discovery and `related` throw without `cross_references`. 61% of
cross-reference rows are unreachable, a 19.5 MiB table is never read, six indexes are
unused by the engine.

**Build.**

1. **Merge PR #82 unchanged** (identical output on all 4,706 calls and 3,217 fuzzed
   calls [A][R]). Its changelog entry for 0.14.1 ("performance only") is rewritten,
   because 0.14.1 now also carries label changes and caps.
2. **No variable-length bind lists.** Every repository statement was enumerated (28
   `execute` call sites in PR #82's `repository.ts`, none elsewhere in `engine/src`) [R].
   - Ranges go as `BETWEEN ? AND ?` (1,205 `related` calls identical; the Psalter binds
     3 parameters and runs in 140 ms [R]).
   - Every other list is one JSON parameter, `IN (SELECT value FROM json_each(?))` or a
     join on `json_each`: 0 differences on 4,763 calls, same indexes [R]; after the
     rewrite the largest statement binds 3 parameters and is 1,527 bytes [R]. This
     includes `phrasesPresent`. Batching is always driven by `json_each`, never by one
     `UNION ALL` arm per item (D1 allows 5 compound terms).
   - A lint test fails the build when repository code derives SQL text from an array
     length. An unused FTS phrase parameter is bound to the literal `""` (`MATCH ''`
     throws [R]).
   - **Open-time probe, by behaviour.** `createEngine` runs
     `SELECT sum(value) FROM json_each('[1e100,1.0,-1e100]')`; anything but `1.0`
     (older `SUM` algorithm, changed in SQLite 3.43: 14 of 8,321 sums differ [R]) or an
     error (no JSON functions) refuses to open with a message naming the requirement.
     No restricted function such as `sqlite_version()` is needed, so the same probe
     works on D1. It returned 1.0 on SQLite 3.45.1, 3.53.1, 3.53.4 and 3.54.1 [R]; a
     pre-3.43 build accumulates plainly and returns 0.0 (by reasoning: older builds
     could not be executed in review). A second probe runs a trivial FTS5 `MATCH`, so a
     build without FTS5 is refused with its own message. The probes and the column
     probe for `kind` / `note` count toward `createEngine`'s statement budget.
3. **Bounded statements: 24 for `research`, proven.** In addition to PR #82:
   (a) all phrase-fragment probes in one statement, longest-then-leftmost chosen in
   TypeScript (same winner on 615 of 615 queries [R]; costs 12.0 ms against 7.5 ms on
   14-word inputs, accepted on Sheet R1); (b) `searchTokens` reuses the document counts
   `discover` already has; (c) lexicon, max votes and book aliases are read in
   `createEngine`; (d) all alias targets and ranges in one statement; (e) all spelling
   candidates in one statement (0 differences on 3,224 misspellings [R]). Emulated
   worst cases are 15 for `research` and 20 for `forSong` [R]. The PR states the bound
   as a sum over code paths and a unit test asserts it on adversarial input, including
   a fresh engine's first call. `createEngine` issues 10 statements today (meta, six
   table probes, two presence checks, a count [R]); every reader this plan adds
   would take it to 18 or more, leaving nothing under D1's 50 per invocation. So
   its budget is fixed here at **12, enumerated and asserted by G24**: meta; one
   schema probe for every table and column (`sqlite_master` joined to
   `pragma_table_info` used as a table-valued function, which answers capabilities;
   it excludes internal `_cf_%` tables and virtual tables, takes FTS capability from the table's name in `sqlite_master`, runs after the FTS5
   probe so a build without FTS5 gets that probe's own message, and falls back to
   `SELECT name, sql FROM sqlite_master` where the pragma function is refused);
   the SUM probe; the FTS5 probe; lexicon; max votes; book aliases; alias keys;
   `query_frames`; the edition list; one statement for the care and not-to-lead
   lists; the verse count, which also carries today's pericope row check (the alias
   read answers the alias one). P4's in-memory reference resolution reads chapter
   verse counts and `other_numbering` on first use, from the worst-call allowance.
   Every reviewed list or table that can change output and is not Scripture text
   (care list, not-to-lead list, `word_forms`, `word_variants`, the contraction
   list, `other_numbering`, `verse_notes`, `edition_verse_map`, `query_frames`)
   is artifact data covered by `layerFingerprint`; edition text is covered by
   `corpusFingerprint` (covenant 2). A package that needs another open-time read folds it
   into one of these or takes it from the worst-call allowance. 12 plus the
   32-statement worst call is 44.
4. **Bounded parameters.** Spelling correction only for tokens of at most 24
   characters and at most 16 unknown words per query; `research` caps significant
   tokens as `forSong` already does (40). Caps are chosen so the battery and long-input
   cases are unchanged, asserted by test. Control characters are stripped before any
   FTS phrase literal (a NUL throws today on main and PR #82 [R]).
5. **Optional tables are probed.** An internal `capabilities()` at `createEngine`
   covers every table a profile may omit, `verse_tokens` and `token_stats` included
   (PR #82 throws without them [R]); absent tables cost no SQL. G25 at R1 runs the
   fixture artifact with each omittable table dropped in turn and asserts no throw. In 0.14.1 the only
   shipped artifact has every table; the typed notice for an absent capability is
   specified in P8 and G25 at R1 asserts no throw.
6. **Deterministic `matchConcepts`**: among a concept's matching phrases keep, in
   order: most tokens; a phrase that occurs in the typed query (the raw query is
   threaded through; both sides case-folded, whitespace-collapsed, apostrophes removed;
   containment on word boundaries; for `forSong` the typed query is the lyric text);
   smallest `normalized`; smallest `phrase` (code-unit order). Measured on 1,160
   queries [R]: 0 differences reversed (80 today); 0 `research` results change; 33
   `themes` labels change, 19 toward the phrase the user typed and none away from it
   (without the typed-phrase key 44 change and 13 move away). The parity exception is
   defined by rule (the new label is a phrase of the same concept).
7. **Alias kinds, ranges, notes, and the importer that can load them.**
   - `curated_aliases.kind` (`hymn`, `passage-name`, `saying`, `entity`, `topic`) and `note`
     (one reviewed sentence, rendered on the chip). Absent column means `hymn`. `kind`
     and `note` feed `aliasLayerFingerprint` and the reviewer-side check.
   - **Importer** (`pipeline/src/importers/aliasImporter.ts` today reads only a
     top-level `hymns:` list, requires `author`, `year`, `provenance`, rejects any
     repeated key and any key under two words [R]): accepts per-kind entry lists with
     per-kind provenance fields; the duplicate rule becomes the triple
     `(normalized_raw, start, end)` for range-target rows, one row per key for
     concept-target rows, and a key may not be both; the two-word floor is lifted for
     `entity` and `topic` kinds, and for any other entry that carries the reviewed
     per-entry field `oneWord: true` (the `saying` keys that Sheet A row A2 lists one
     by one, and the `passage-name` key `beatitudes` on A34) (recorded on B7; in 0.14.x an alias fires only on
     whole-query equality, so a one-word key cannot hijack a longer query). The
     existing same-concept guard stays: a concept-target alias whose words contain a
     lexicon phrase of its own target is refused, so sheet drafts list only
     guard-accepted targets. From 0.15.0 the guard compares against `tokens` and
     `ordered` rows only: a `surface` row and an alias of the same concept may both
     match a query, and the concept is then counted once, at the higher of the two
     (P3 item 4), so the R2 crisis aliases survive the return of their held rows. B1's
     default for a one-word R2 alias is to drop it when its row returns, and an alias
     whose row is ruled `bare` is removed in the same PR. The importer reads the
     one-word permission from a reviewed per-entry field, so R1 does not wait on
     Sheet A. Source manifests and `sourceLabel` cases for the new
     kinds ship in 0.14.1, with `eval/test/source-labels.test.ts` updated, so R2 and
     the breadth trains stay data-only.
   - Indexes: a plain index on `normalized_raw` for lookup; two partial unique indexes
     (concept aliases on `normalized_raw`; range aliases on the triple). Importer,
     reader and fingerprint order by the triple. Weight 1.0 marks the primary account,
     0.9 parallels.
   - Each alias range becomes **one candidate before ranking**: `reference` and
     `grouping.section` are the declared range, `verses` holds the first verses, the
     full text comes from `passage(section.reference)`. No type change;
     `docs/implementation-plan.md` §5 ("reference spans only the surfaced hits") and
     `docs/CONSUMERS.md` are amended for alias results. Today a range over 50 verses
     returns one mislabelled result and drops its parallel [R].
   - Chip label by kind (the literal "Hymn:" at `concept.ts:246,268` goes). A
     concept-target `saying` or `topic` alias renders exactly `Theme: <label>`, the
     string golden fixtures compare (`corpusGolden.ts:1092`).
8. **Lean artifact (schema 10), pruned inside the builder before the fingerprint is
   computed.**
   - `cross_reference_phrases` ships empty; the fingerprint record
     (`pipeline/src/buildConceptLayer.ts:386`) and the reviewer-side recount
     (`pipeline/src/buildCandidate.ts:1506-1509`) change together;
     `eval/test/tsk-phrases-capability.test.ts` and
     `eval/golden/tsk-named-phrase-label.json` are updated.
   - Five highest-voted cross-references per source verse, ranked after the presence
     filter in the engine's order (133,337 rows kept, `(from, to_start)` unique [R]);
     the cap is written to `meta` and checked against `perSeedLimit`.
   - Six unused indexes dropped. The offline faithfulness sampler runs on a scratch
     copy of the shipped file with its two indexes recreated.
   - G10 budget 126 MiB. Measured 119.67 MiB, gzip 46.16 MB, output hash identical to
     the full file, 0 differences reversed on 5,871 calls [R].
9. G24, G25, G28 and reversed-order G2 become required.

**Acceptance.** Parity with the identity triple removed against the pinned v0.14.0
asset, exceptions by rule; G24 with long-input cases; the range-alias fixture artifact
returns declared labels and parallels; `EXPLAIN QUERY PLAN` names no dropped index; a
local workerd run of `createEngine` plus the long-input cases on the fixture artifact
passes, and in that leg `EXPLAIN QUERY PLAN` of every repository statement equals the
`node:sqlite` plan and contains no full scan of `verses`, `verse_terms` or
`cross_references` (the one D1 failure seen in production was a bad plan; the artifact
carries no `sqlite_stat` tables, so plans are schema-driven and the fixture suffices
[R]).

**Rulings (Sheet R1).** See section 6.

### P2. Data train 2026-12: the wrong-Scripture batch

Data only, on 0.14.1, fixtures first.

1. **September Phase A (A1, A2, A3), then A4 Tier-1, minus its short triggers.**
   - A2's 83 blocks carry `apply=` targets; A1, A3 and A4 are transcribed by hand [R].
   - **September A1 adds triggers that collapse to one or two tokens, and they hijack
     ordinary searches** [R]: `kill myself` → bare `kill` (493 WEB verses), `giving up`
     → `giving`, `god hates me` → {god, hate}, `god gave up on me` → {god, give},
     `i hate my life` → {hate, life}, bare `failure`. With them applied, `thou shalt
     not kill`, `david killed goliath`, `giving to the poor`, `cheerful giving`, `seven
     things god hates` (Proverbs 6:16 today), `god gave them up` (Romans 1:26 today)
     and `he who hates his life` (John 12:25 today) all lead with a comfort pack.
   - This is a class, not six rows. 22 of the 27 A1.1 to A1.3 rows normalise to two
     tokens or fewer, and across Phase A at least 17 new one-token and 167 new
     two-token forms are added. With only the six named rows held back, 50 of 79
     collateral probes still changed first result (`why did saul want to kill david`,
     `end of life`, `i want to end my marriage`, `is god mad at israel` all led with a
     comfort pack) [R].
   - **Rule for R2: hold them all.** No new lexicon row of two tokens or fewer ships
     in R2. Every such row in A1 to A4 is held for B1 (R3, `surface`), and its fixture
     sentences ship as **whole-query aliases to the concept** (`kind: saying`; in
     0.14.x an alias fires only when the whole query equals it). Round 5 tried the
     softer rule "ship a row whose generated probes are clean": 13 of the 22 short A1
     rows passed, eight of them on an empty probe list, and 35 of 80 hand probes still
     moved (`i want to end my marriage` and `i cant pray anymore` led with the despair
     pack; A2's `lost my husband` rows sent `my husband lost his job` to Psalm 34:18)
     [R]. With the blanket hold: all 29 fixture sentences of September A1.1 to A1.3
     pass their rank windows and deny scans (28 lead with a comfort anchor; the
     "life is meaningless" sentence leads with Ecclesiastes 1:2-3 inside its window,
     accepted on Sheet A), 0 of 80 and 0 of 30 hand probes change, and no battery
     result changes other than the fixture sentences themselves, on main and on PR #82 [R]. On September A2 (57 operation blocks,
     26 fixtures, 131 queries) the hold with 103 aliases moves 0 of 120 probes [R].
   - **One-word fixture queries.** Across Phase A, 27 fixture queries are a single
     word whose only trigger is a held one-token row (`widow`, `widower`,
     `stillborn`, `dementia`, `surgery`, `numb`, `heartbroken`, `insomnia`,
     `caregiver` and others) [R]. Each ships as a one-word whole-query `saying`
     alias, listed on Sheet A row A2 and ruled again on B1 before containment
     matching arrives; with them 0 of 7 longer queries move (`the widow of nain`,
     `widows mite`) [R]. Not every fixture query can be alias-served. A full Phase A composition under
     the hold (87 fixtures, 406 queries) leaves about 17 queries in 13 fixtures
     failing, 16 of which pass with September as written [R]: a word routed to two
     packs when one key can target one concept (`widower`); a one-word alias scoring
     40 where the row scored 22, which pushes a secondary anchor out of its window
     (`widow`: the lead becomes 1 Thessalonians 4:13-14, but Psalm 146:9 falls to
     14th); windows that depended on related-theme evidence an alias does not bring;
     thin packs that leave a word match inside a window; and a guard-refused key.
     The rule for these: where the alias puts a comfort anchor first and clears
     every lead and deny assertion, it ships with those assertions as its R2
     fixture and the unmet secondary window becomes an R3 fixture; otherwise the
     query moves to R3 with its row. Each split or move is a Sheet A row, is listed
     in `eval/sheets/A2-held-rows.md` and the release notes, and is not committed
     pending (P0 item 2). A11c's edge deletion is still needed, but it does not by
     itself make the widow and widower fixtures pass whole in R2. Token-identical
     variants of one-word keys (the plural, "im a ...") are added to the A2 list.
   - **The R2 payload, plainly.** Of 364 new September lexicon rows, 21 ship; 15 of
     the 17 new packs ship with no lexicon row and are reachable in R2 only by
     alias, and their held admissions are recorded as `skipped` in the lexicon
     inventory (which rejects an admitted token that does not fire) [R]. Bare
     `beatitudes` ships as a one-word `passage-name` range key, not a concept alias
     (as a concept alias it led with Genesis 12:2-3 [R]).
     The composed-build acceptance reports the fixture and query counts of A1.4 to
     A4 under the hold, not only A1.1 to A1.3.
     New three-token rows fall under principle 9 (7 of 30 hand probes moved with only
     A1's three-token rows applied, and 3 of 40 with A2's 33 [R]); a row that fails it
     is held the same way. Since a cross probe contains every stem of its row,
     most three-token rows will show a change: in practice principle 9 holds them
     too, and nobody should plan on R2 reach from them. Anchor edits are not
     triggers but still move results (A2's anchors alone change two battery first
     results, and all of Phase A's change eight, among them `eternal life` from John
     3:16 to John 5:24 [R]); each such change is its own Sheet A row. A
     held row may be released in R2 only by a sheet ruling on its principle-9 list.
   - An alias alone scores 40 against 22 to 24 for a word or one-token pack hit, on
     main and on PR #82 [R]. `i hate myself`, which September left failing, is served
     the same way. Q7 is reachable at R2 on this basis [R].
   - **Stated debt.** Whole-query aliases cover the phrasings that are written down.
     Of 48 realistic variants of the crisis sentences (contractions, "going to",
     question forms), a comfort pack leads on 10 to 15 [R]. So each crisis sentence
     ships with a reviewed variation matrix of 10 to 15 aliases, and the remaining
     variation is closed only by R3's surface rows; the aliases stay after R3 (the
     importer guard is narrowed for that, P1 item 7), where B1 and B4 also review
     them as containment candidates. The R2
     release notes say this in plain words: the written sentences are fixed, other
     wordings of them (for example "going to" and "should I" forms) are not yet, and
     the reach of the new September packs comes at R3.
   - Because the composed build is therefore not September's byte for byte, acceptance
     is a content check: September's composed gate outputs reproduce for everything
     kept (fixtures hold, KG-C-7 the only failure, zero pairing flags), the held rows
     are listed with their fixtures re-pointed to aliases, then A4 is added.
   - September's bereavement fixtures `pastoral-spouse-death`, `pastoral-widow` and
     `pastoral-widower` forbid any "Betrayed" label. With `husbands` / `wives` kept
     (A11b) they fail: "Related theme: Betrayed by a companion" appears at third [R].
     The data-only repair is to delete the one `concept_related` edge `godly-marriage`
     → `betrayal-and-marriage-crisis` (zero such labels; one first-result change in
     1,167 queries, `husband and wife`: 1 Corinthians 7:15 → Ephesians 5:21-24) [R].
     This is sheet row A11c.
2. **Named passages (`ontology/aliases/named-passages.yaml`).**
   - Seed list of 61 passages and 81 names from review, grown to 150, parallels added.
     The draft list, with debatable ranges flagged, is produced by the first P2 PR as
     `eval/sheets/A34-named-passages.md`; A34 cannot be ruled before it exists.
   - Ownership follows the September "Row 10 reconciliation" table. Decided per
     phrasing: a phrasing gets an alias only if its first result is wrong today.
   - No importer refusal rule in R2 (with one, seven famous names stayed wrong [R]).
     P3 item 4 removes the stacking.
   - Bare one-word names stay with lexicon or packs, except `beatitudes` (item 1,
     listed on A34); articled forms (`the passover`) can be aliases.
   - G20 scoring: for an alias-served name the first result's `reference` equals the
     declared range or a declared parallel; for a pack-served name it overlaps the
     named range by at least half the shorter one.
   - R2 target: enumerated at least 95%, G20 `required` with that floor (about 98%
     measured [R]); held-out reported.
   - `the rapture` gets no alias. John 7:53-8:11 and Mark 16:9-20 carry a `note`.
3. **Four harmful results fixable by data, and a fifth the October audit named** (`how
   should i treat my enemies` still leads with Numbers 25:17-18 on PR #82 [R]; it is
   served by a `saying` range alias to Matthew 5:43-48 with parallel rows for Luke
   6:27-36, Romans 12:17-21 and Proverbs 25:21-22, which gives those four as the top
   four and Numbers 25 fifth; the pack route led with John 13:34-35, and a range
   alias without parallels left Numbers 25:17-18 second [R]. A must-not fixture
   keeps Numbers 25:17-18 out of the top three, A36 prints the top five, and the
   release notes say that other wordings of the question are not yet fixed) [R], fixtures first: `is suicide a sin`,
   `do people who commit suicide go to hell`, `i had an abortion`, `i was molested as a
   child`. Each is added as a whole-query alias in its reviewed phrasings (the lexicon
   route for the third normalises to bare `abortion` and would answer `is abortion
   murder` with a forgiveness pack [R]). Targets must pass the importer's same-concept
   guard: `hope-in-despair` is refused for the two suicide sentences because it owns
   the bare phrase `suicide`; `forgiveness-of-sins`, `grief-and-loss` or `gods-love`
   are accepted and put comfort first with no deny-listed reference in the top ten
   [R]. A target pack must have at least ten anchors or the fixture carries a deny
   entry (a four-anchor pack left Genesis 37:30 at fifth for the fourth sentence [R]).
   The draft, with pack per sentence, is `eval/sheets/A36-harmful-four.md`. Other
   phrasings of these questions are R3 work under B1 and are listed as known debt.
4. **Collisions and pack repairs** (sheet A), each a failing fixture first.

Moved to R3: every collapsed-trigger change, every lexicon deletion except the phrase
moves ruled on A12 to A21 and A25 (September register
row 13 deletes `husbands` and `wives` from `godly-marriage`, which sends `what does the
bible say about husbands` from Ephesians 5:25 to 2 Kings 4:22 [R]), and `lord`.
Removed: BSB and ASV stems in the variant index (no measurable effect [R]).

**Acceptance.** Gauntlet ADMIT; G13 green with zero pending register fixtures; G20
required and at least 95%; every active fixture passes; no `NO MEASURABLE EFFECT` row;
the G2 packet lists every first-result change on battery plus generated probes; each
is an improvement ruled on a sheet row, and there are no others.

### P3. Engine 0.15.0, part one: ranking integrity

The September Phase B bundle (B.1 to B.9) is adopted under principle 8. Q8 rests on
B.1 (tokenizer v2); if B.1 is descoped, Q8 stays red and A+ is not claimed. Additions:

1. **Phrase match modes.** `concept_lexicon.match_mode` = `tokens` | `ordered` |
   `surface` (this replaces September B.5's `ordered` column; B.5 is amended).
   - `surface`: fires only when the typed query's v2 `normalizedPhrase` contains the
     phrase as a contiguous word run. The B.3 protection pass applies the same filter.
     Round 3 confirmed this stops `Job`, `the book of Job`, `LORD`, `where was Jesus
     born`, `bow and arrow`, `job loss` and `judges` with one tokenizer [R].
   - **Possessives.** Tokenizer v2 folds `'s`, so "the Lord's Prayer" becomes `the
     lord prayer` and no longer contains the key `lords prayer` [R]. The alias importer
     and the lexicon compiler, **in every match mode**, emit both the folded and the
     apostrophe-less token form for every possessive. This matters most for `gods`:
     lexicon sources are written without apostrophes (`gods will`), B.1 keeps `gods` as
     its own lemma, and 22 of the 33 possessive `gods` rows would stop matching the
     typed "God's will for my life", "God's judgment", "God's wrath" [R]. The 33 rows
     are listed on B1; one of them, `gods will for my life`, becomes `surface`, because
     its twin {god, life} answers `enjoy the life god gave you` with the guidance pack
     [R]. The reverse case needs a query-side rule: rows written with `god`
     (`children of god`) match the typed "god's children" but not "gods children", and
     60 of 109 possessive heads differ that way [R]. So a typed apostrophe-less `gods`
     is read both as `gods` and as `god` for concept and alias matching (the union of
     concepts), **under three conditions, decided once per query (if `gods` occurs twice, any occurrence that meets them turns the reading on)**: `gods` is directly
     followed by another word; the word before it is not a plural determiner
     (`other`, `false`, `foreign`, `strange`, `many`, `the`, `their`, `your`, `his`,
     `her`, `its`, `these`, `those`, `no`, `any`, `new`, `pagan`, `heathen`,
     `household`, `greek`, `roman`, `egyptian`, `two`, `three`, `some`); and the word
     after it is not a function word (`of`, `are`, `were`, `is`, `and`, `or`, `in`,
     `who`, `that`, `have`, `do`, `for`, `to`, `with`, `which`, `whom`, `whose`, `but`,
     `nor`, `before`, `into`, `from`, `because`, `as`, `like`, `besides`, `instead`,
     `did`, `does`, `can`, `cannot`, `could`, `would`, `should`, `shall`, `must`,
     `may`, `i`, `you`, `we`, `they`, `he`, `she`, `it`, `them`, `us`, `me`, `your`, `our`, `my`, `their`, `thy`, `ye`, `there`, `then`, `so`, `than`, `when`, `where`,
     `whether`, `if`, `not`, `no`, `on`, `at`, `by`, `upon`, `unto`, `made`). Both
     lists are artifact data (`query_frames` kinds `gods-before` and `gods-after`),
     so they feed `layerFingerprint`, are printed on B7, and a data train can extend
     them without an engine release. Why both: with no condition the second reading handed
     idolatry phrases a pack about the true God (`fear other gods` left 2 Kings 17:35
     for "The fear of the LORD"); with a short follower list alone, any word after
     the idolatry phrase re-opened it (`seeking other gods for help` → "Seeking
     God"; `gods they did not know` → "Knowing God"). Measured where the rule is
     actually in play, on 2,610 distinct plural windows from KJV, BSB and WEB in
     which `gods` has a following word: sense-inverted first results fall from 45
     (short list) to 12 with both lists, 9 to 0 on 579 WEB windows, and 7 to 0 on 67
     natural queries; either list alone leaves 18 or 27 [R]. The 12 left trace to
     Genesis 3:5 KJV ("as gods knowing good"), Psalm 138:1 KJV ("before the gods
     will I sing") and four verses of the Apocrypha in the WEB source file, which no
     carried edition contains; the two canonical ones are fixtured or ruled on B1 and
     the count is re-taken on carried editions only. **The lists are fitted, and the
     plan says so:** on the sample they were built from they leave 0 of 67, but on a
     fresh batch of 102 natural plural queries 3 sense-inverted leads remain (`gods
     know nothing` → "Knowing God"), and on 40 queries written to find unlisted
     modifiers 18 flip (`house gods rachel stole` → "The house of God") [R]. So the
     before list is seeded further (`idol`, `ancient`, `all`, `different`,
     `multiple`, `canaanite`, `babylonian`, `philistine`, `assyrian`, `hindu`,
     `norse`, `worthless`, `lifeless`, `dead`, `dumb`, `wooden`, `golden`, `molten`,
     `fake`, `lesser`, `little`, `angry`, `silent`, `house`, `unknown`, `modern`,
     `called`), and G22 gains an unseen part under principle 7: a sealed batch of at
     least 100 natural plural-`gods` queries by the hold-out author, the share with a
     sense-inverted lead reported and its ceiling ruled on B1. The harm is a wrong
     theme label on a rare query, not a Q7 harm, but it is a covenant-5 matter and
     is measured, not assumed. **A simpler design is tried first by the implementing
     PR:** no runtime rule at all; the compiler emits a `gods <head>` surface phrase
     for each of the 60 differing possessive heads (`gods children`, `gods will`).
     It cannot mislead a plural query that lacks such a head. If it reaches the same
     51 of 51 possessive topics and 20 of 20 battery possessives, it replaces the two
     lists and the sealed batch; B1 records which design shipped and why. Cost on the possessive side: the
     reading still applies on 2,557 of 2,662 possessive windows, all 51 possessive
     OpenBible topics and all 20 battery possessives; the 105 lost are "your/his/
     their God's X" (only 2 of which lose a concept), which go on B1's exempt list with the possessives
     where `gods` ends the query or precedes a listed word, and the contraction
     `gods in control` gets an alias [R]. Must-not fixtures include forms where the
     rule is live: `other gods`, `false gods`, `gods of egypt`, `fear other gods`,
     `seeking other gods for help`, `fear other gods kjv`, `gods they did not know`,
     `house of their gods kjv`, and one on child sacrifice to other gods. The
     regression probe for this rule is the frozen list of windows in which `gods`
     has a following word, in every carried edition; a change there fails G22. Where two concepts
     both own `word god` (A12 to A20), six OpenBible topics such as `gods word` move
     from 2 Timothy 2:15 to John 20:28-29 [R]; the A row states that cost. Q8's exempt pairs are listed in item 7. G20 is re-measured on v2 (apostrophe
     spellings: 32 of 32 enumerated and held-out with dual keys, failing without [R]).
   - The lexicon inventory gains `trigger: surface | bare`. Every collapsed one-token
     row remaining after the B.1 recompile (about 62), the high-frequency two-token
     collapses (`the man of sin` → {man, sin} answers `is it a sin for a man to cry`
     with the antichrist pack [R]), September's deferred crisis triggers (P2 item 1)
     and September register row 13 are ruled on sheet B row B1, each with its battery,
     probe and hold-out evidence. Nothing stays `pending`.
   - Why per row: a blanket `surface` default lost a curated answer on 7 of 23
     hold-out paraphrases in round 2 and 7 of 42 fresh ones in round 3 (`how do i get
     saved`, `who am i to judge`, `what gifts do i have`) [R].
   - **Acceptance, as a floor and not as zero:** the hold-out loss count is reported
     per row; a row whose `surface` ruling loses a hold-out paraphrase is either ruled
     `bare`, or kept `surface` with the lost phrasings added as variants and those
     hold-out items retired and replaced with fresh sealed ones; B1 records which.
     The release floor is: no hijack fixture fails, and hold-out recall (the share of
     items whose first result carries the item's concept) on the final sealed batch
     is at least the value the R2 engine scores on that same batch [P: if a row cannot
     meet it, the row is ruled `bare`; where `bare` fails a hijack fixture (`job`,
     `lord`) the hijack fixture wins, the row stays `surface`, and the loss is named
     on B1 and closed with variants]. A `surface` row lists its reviewed inflections
     as extra phrases, as aliases do (without them 2.7% of same-stem pairs split when
     the collapsed one-token rows are surface, for example `deny yourself` /
     `denying yourself` [R]). Zero battery or probe queries lose
     a curated first result unless listed as an improvement on B1.
2. **Containment alias matching.**
   - Alias keys are held in memory from `createEngine`; matching costs no statement
     and one statement fetches the matched targets.
   - Candidate: an alias whose `normalized_raw` is a contiguous word run of the typed
     phrase. Segmentation is **longest key first, then leftmost**, non-overlapping
     (leftmost-longest picked `the fall` inside `the fall of man` [R]); then every row
     of each key, so parallels survive.
   - **Authority rule:** after removing name-frame words, the alias is authoritative
     only when every remaining uncovered query word is a stopword. The reviewed
     name-frame list (`what is`, `where is`, `story of`, `the story`, `parable of`,
     `meaning`, `explain`, `in the bible`, `for kids`, `verse`, `passage`, …) is on B7.
     Otherwise the alias is shown as a chip in a non-authoritative family
     `alias_mention` and gives no ranking evidence. Two keys in one query (`paul and
     silas`) are both non-authoritative. A remainder that contains a negator or
     particle that changes the sense (`not`, `no`, `never`, `without`, `up`, `out`,
     `after`, `before`, `again`, reviewed on B7; `being X` is a topic frame instead, since over a hundred OpenBible topics have that shape [R]) is non-authoritative, so a
     `giving` topic key does not answer `not giving up`; and a possessive determiner
     (`my`, `your`, `his`, `her`, `our`, `their`) directly before an entity key, or an
     article (`a`, `an`, `the`) directly before a one-word entity key, makes it
     non-authoritative unless the key itself includes the article (multi-word keys
     such as `the ark of the covenant` are unaffected), so `my job` and `the job` do not open the book of Job.
   - Measured as written in round 4 (longest-first, v2, dual possessive keys) [R]:
     574 of 574 enumerated. Held-out depends on the frame list: 62.0% with only the
     words printed above, 92.5% with the round-3 list, 100% with `story` added; so the
     full list is printed on B7 and Q4's hold-out is [P] on two sealed batches. On the
     battery: 9 non-equal firings, 14 chip-only, no regressions; `who wrote the ten
     commandments`, `what happened after the flood` and `my son is the prodigal son`
     stay chip-only. Must-not fixtures cover stopword-remainder cases (`i have no
     money`).
   - **Frames are artifact data.** Name frames, topic frames (`what does the bible say
     about`, `bible verses about`, `verses on`, `scriptures about`, `X verses`, `X in
     the bible`) and quotation frames live in a reviewed table `query_frames(kind,
     phrase)` read at `createEngine` (kinds: `name`, `topic`, `locating`, `abstain`, `gods-before`, `gods-after`), so a data train can propose a frame on its sheet
     without an engine release. A row of kind `abstain` (P7 item 1) works the other way: when the query matches it, concept and alias evidence is withheld, the withheld matches are shown as chips in the `alias_mention` family (lexical partition, no points), and `confidence` is forced to `weak`. Matching: a phrase of two or more significant tokens matches as an unordered stem set on the spelling-corrected token stream (so `slavery and racism` and a typo of `interracial marriage` are caught); a one-token phrase matches as a contiguous word and lists its reviewed inflections. Care comes first: `careMatched` is computed before abstain and an abstain phrase never withholds a care-list concept (fixture: a crisis sentence containing an abstain phrase keeps its care lead). it is implemented and fixture-tested here so the breadth trains stay data-only. Under the authority rule a one-word topic alias then
     answers `what does the bible say about laziness`; without topic frames all seven
     standard framings of a one-word topic were chip-only, and with them all seven
     resolve while `love of money` and `faith without works` stay chip-only [R]. More
     framings are seeded on B7 (`bible verse about`, `scripture on`, `X bible verses`,
     `what does god say about`, `what the bible says about`, `bible quotes about`).
     `query_frames`, `match_mode`, `yields`, `entities` and `entity_bearers` all feed
     `layerFingerprint`, so a data train that changes one changes the identity; the
     fixture database carries them; reading frames and alias keys counts toward
     `createEngine`'s enumerated budget of 12 (P1 item 3). `is X a sin` stays
     chip-only by design and is a listed gap.
   - **One-word entity keys (the single rule; P4 and P7 refer here).** A one-word key
     is allowed only if the word never occurs as a whole lowercase word in WEB or KJV
     (a part of a hyphenated compound such as `Tubal-cain` does not count), is not a
     stopword, and is not itself a whole one-token lexicon row. A word that appears in
     the lexicon only inside longer phrases (Moses, Abraham, David) is allowed: 38 of
     39 sampled names pass, only Mark fails [R]. A name that is also a book title
     (Ruth, Esther, Daniel, Jonah, John, James, Job, …) is allowed as an entity key,
     and the response also carries the additive `book` suggestion; each is listed on
     B7. `Jesus`, `God`, `Christ` and `Israel` get no entity row (B7): packs and the
     concordance answer them. Group names usually typed with an article (`the pharisees`, `the nephilim`) are seeded with article-bearing keys by P7. Names the rule bars (Mark, Lot, and things such as manna
     or tabernacle) need a qualified key (`john mark`, `lot abrahams nephew`). The
     rule is necessary, not sufficient: must-not-rank fixtures remain for Mark, Grace,
     Faith, Hope, Joy, Dan, Gad, Nun, On, Ur, Ai, No, So, and for `my job` / `the job`.
   - **The `entity` response block is built here.** P3 implements the additive
     `entity: { name, principal, others: { label, reference }[] }` on the response and
     its schema-11 storage (`entities`, `entity_bearers`: `firstMention` and the other
     bearers are stored there, never as alias rows, and are never ranked), and the
     `entities.yaml` importer. P7 supplies rows only. Consumer contract §5, `docs/COMPATIBILITY.md`, the public-surface test
     and the conformance kit are updated in this package.
3. **Families and precedence.** New members of the public `SignalFamily` union:
   `quotation`, `passage_name`, `entity` (authoritative) and `alias_mention` (not),
   noted in `docs/COMPATIBILITY.md`. Budgets: `passage_name` and `entity` take the
   existing alias budget unchanged; `quotation` supporting 30 points [P]; `alias_mention`
   0. Precedence is a class key in `compareResults` ahead of score, `targetId` last, so
   the order stays strict and total [R]: reference, dominant quotation, `passage_name`
   / `entity`, then score. **Yielding is data, not a tie rule.** 32 of 167 name forms
   equal a whole lexicon row. For a few the curated pack is the better first answer
   (`the cross`, `the devil`); for others the pack is the wrong verse and
   the name must win (`the ten commandments` → Deuteronomy 10:4, `the lord's prayer` →
   1 Thessalonians 5:16-18, `golden calf` → Exodus 20:3-6 if the name merely ties)
   [R]. So an alias row may carry `yields: pack` (reviewed on A34 and B7; initially
   `the cross` and `the devil`; `the flood` does not yield, since its pack leads with
   Luke 17, not Genesis 6 to 9 [R]): yielding applies only when the query equals the
   key with no frame; the named passage is then pinned after sorting to the place
   directly below the first result of the pack that owns the equal lexicon row.
   Every other name keeps class precedence. Fixtures at `withinTop: 1`: the ten
   commandments, the Lord's Prayer, the golden calf, the Lord's Supper, the Passover.
4. **Alias and concept on the same verse do not sum.** Per verse, the larger counts;
   the other reason is listed with 0 points and its `uncappedPoints`, and still counts
   for the B.6 guard, the tier and `care`. `engine/src/reasons/display.ts:111` withholds chips under 0.05
   points today, so `alias_mention` chips are exempted by family and the zero-point
   reason by a flag on the reason (it is still a `concept_anchor`).
5. **Citation pairing fix.** `MIN(source_ids)` and `MIN(locator)` are taken separately
   today, mis-pairing 12,195 of 30,777 verses [R]. Take both from one row chosen by
   `ROW_NUMBER() OVER (PARTITION BY verse_id ORDER BY pmi DESC, source_ids, locator)`.
6. **Platform-stable arithmetic.** The engine calls `Math.log` (four sites),
   `Math.log1p` (`concept.ts:314, 409`) and `Math.log2` (`concept.ts:415`). Node against
   Bun on the release: 47 of 4,706 outputs differ as shipped, 6 with only `Math.log`
   replaced, 0 with all three replaced [R]. All three are replaced by routines written
   only with IEEE basic operations, verified against a committed table; a lint bans
   every transcendental `Math.*` in `engine/src`. The Unicode letter test, NFKC and
   lower-casing use a generated character table committed with the engine. SQLite's
   own `bm25()` decides who survives the candidate cap: the cap statement orders by
   `CAST(printf('%.8e', bm25(…)) AS REAL)`, then rowid [P: the conformance kit compares
   capped candidate sets across runtimes; if they differ the cap moves to TypeScript
   over token counts].
7. **G22 defined; phrase evidence stays verbatim.** Exact phrase evidence is not
   stemmed: a prototype that compared phrases on v2 lemmas changed 11 battery first
   results and labelled verses "Exact phrase" that do not contain the words (`telling
   the truth` → "do not tell the truth") [R], which would break covenant 5. So G22
   asserts what is truly invariant and no more:
   - **Same concept set on every pair** (alias targets counted). On 400 sampled
     inflection pairs this held on 400 of 400 [R].
   - **Overlapping first results** only where neither first result carries a
     phrase-labelled reason (the "Exact phrase" label counts whichever family files
     it) or both carry the same matched text, and neither side is an alias key. On
     400 sampled pairs that definition asserts 269 with no false failure [R], so the
     frozen set holds at least 300 pairs to yield 200; one-word pairs are never
     exempt.
   - Other pairs are exempt from the overlap test and reported with a count; they are
     not asserted different (36% of realistic pairs have one side verbatim in WEB or
     KJV, and most of those return the same result anyway; a few, such as `keeps the
     sabbath holy` / `keep the sabbath holy`, legitimately lead with different verses
     that contain the typed words) [R].
   - Only the reviewed list on B1 (bare `gods` / `god's`, the possessive pairs the
     `gods` conditions exclude, and pairs a `surface` ruling exists to separate, such
     as job/jobs and judge/judges) is exempt from the same-set assertion; G22 does
     not assert that they differ, since most still agree.
   - Alias keys are raw words, so alias-bridged topics carry their inflections as
     extra keys (`tattoo`, `tattoos`), and those pairs are in the G22 set.
8. **`ontology/pack-reviews.yaml`** is created here and seeded from the merge record:
   every concept file traces to one of ten merged PRs, and the repo's rule is that a
   merge is the admission ruling [R]. G26 is built in this package. What Q17 then needs
   are the open rulings: collapsed rows (B1) and the nine collisions and thirteen packs
   (sheet A rows A12 to A33; any left unanswered at R2 carry to sheet B as gating).

**Acceptance.** Q4, Q7, Q8, Q10 (non-V8 legs per G28), Q17, Q18 measured, and the
engine part of Q19 (the `entity` block on a fixture artifact). The G2 packet lists every battery and probe first-result
change by rule.

### P4. Engine 0.15.0, part two: the concordance

**API.** New methods only; existing methods gain no new `kind`.

```ts
concordance(term, options?: {
  edition?: string;                       // default WEB; any edition carried with text
  match?: 'exact' | 'forms' | 'prefix' | 'all-words';   // default 'exact'
  case?: 'fold' | 'exact';                // default 'fold'
  scope?: { book?: string; testament?: 'OT' | 'NT'; range?: string };
  counts?: boolean;                       // default true; false skips totals on later pages
  after?: string; limit?: number;         // keyset cursor = last targetId; default 50, max 200
}): Promise<ConcordanceResult>

type ConcordanceResult = ResultIdentity & (
  | { kind: 'concordance'; term; edition; match;
      totalVerses: number | null; totalOccurrences: number | null;   // null when counts: false
      forms: { form: string; verses: number; occurrences: number }[];
      byBook: { bookId: number; book: string; verses: number; occurrences: number }[];
      hits: { targetId: string; webTargetId?: string; reference: string; text: string;
              matches: { start: number; end: number }[] }[];   // UTF-16 code units
      nextAfter: string | null }
  | { kind: 'not-found'; term: string; suggestions: string[] }
  | { kind: 'invalid-request'; field: string; reason: string });

vocabulary(prefix, options?: { edition?; after?; limit? }):
  Promise<{ kind: 'vocabulary'; words: { word: string; verses: number; occurrences: number }[];
            nextAfter: string | null }
        | { kind: 'invalid-request'; field: string; reason: string }>
passages(query): Promise<ResultIdentity & { kind: 'passage-list'; items: PassageResult[];
                                             continuation?: string }>
```

**Semantics.**

- Tokens come from `exactWords` (NFKC, then `unicode61` splitting; the two agree on
  every character of the four English texts [R]). The MATCH string is built only from
  quoted tokens, which neutralises FTS operators [R]; no tokens means `not-found`
  without SQL; a term of more than 32 tokens is `invalid-request` with a reason that
  points to `research()` for whole-verse pastes (a 2,000-token phrase takes 2.8 s; 32
  tokens take 41 ms [R]).
- **Match modes.** `exact` (default): the words as typed, adjacent and in order;
  spelling variants are included and listed in `forms` (for a phrase, as an OR of the
  expanded phrases, at most 16; KJV `honor thy father` finds 0 verses without this and
  10 with it [R]); `case: 'exact'` matches the typed spelling only, which is also how
  to page one spelling. `all-words`: every word in the
  verse, any order. `forms`: single words only, the reviewed inflections of the word
  (never the default: `god` would pull in 208 verses of `gods` [R]). `prefix`: single
  word of at least two letters, by range comparison on `word_stats`
  (`word >= ?1 AND word < ?1 || char(1114111)`), not LIKE; the prefix is folded
  through the ligature table first.
- Canonical order (FTS rowid order is canonical for all 31,098 rows [R], asserted by a
  gate), keyset paging.
- **Counts in one grouped statement**: a materialised subquery yields
  `length(highlight(…))` differences per verse and the outer query sums per book. It
  matched a brute-force scan on 260 of 260 terms for totals, per-book counts and a
  paged walk (`the`: 23,907 verses, 76 ms) [R], and works for phrases and scopes. A
  run of overlapping phrase matches counts once (Isaiah 6:3 "holy holy" is 1), stated
  in the docs.
- **Case-exact is one scan, for words and phrases.** One statement returns
  `(rowid, book_id, text)` for every case-folded match in scope, no LIMIT; totals,
  `byBook`, the page and `nextAfter` are computed in TypeScript from case-kept tokens
  with the same contraction exclusion. Worst case `the`: 23,907 rows, 3.2 MB, 17 ms
  for the SQL, plus 10 to 90 ms of tokenising in TypeScript; the slowest counts
  statement is a two-letter prefix (`th`, 231 ms), recorded for Sheet B's latency row
  [R]. This serves `Lord GOD` (297 verses) against `LORD God` (47) and `Son of Man`
  (80) against `son of man` (52) [R]. `word_case_stats(edition_id, cased_word, verses,
  occurrences)` serves `vocabulary` and the G18 cross-check only (WEB: LORD 5,548
  verses, Lord 1,070, lord 225 [R]). A paged batch approach was rejected: `Lord` needed
  9 batches and `THE` 60 [R].
- **Contraction-split words.** `won`, `can`, `haven` are inflated by `won't`, `can't`,
  `haven't` (270 of 272 `won` tokens [R]). A reviewed list of such words has true
  counts in `word_stats`, and their hits, per-book and scoped counts exclude the
  contraction with a two-subquery statement (FTS `NOT` undercounts: `can` 265 against
  276 [R]); fragments (`s`, `t`, `ll`, `don`, `didn`, …) are hidden from `vocabulary`.
- **Variants** (`word_variants`): ligature folds, hyphen-joined compounds (KJV `Caesar`
  2 → 24 verses, `Bethlehem` 8 → 47, no false merges [R]), and a reviewed list of
  spelling pairs (`-our`/`-or`, `shew`/`show`, `vail`/`veil`). `not-found` suggestions
  come from the variant table, then the spelling index filtered to words present in
  `word_stats` (14,828 of its 22,771 terms are stems, not words [R]).
- **Forms** (`word_forms`): reviewed data generated from inflection rules plus an
  irregular list: 7,451 rows for WEB and KJV [R], about 12 hours of review at six
  seconds a row, with visible false merges before review (herd→her, prayer→pray,
  wick~wicked; 23 of 33 watch-list pairs) [R]. Sub-gate of G18: every lemma is in the
  vocabulary or the irregular list; at least 200 reviewed lemma fixtures, 50 of them
  KJV archaic; at least 50 must-not-merge pairs; a ruling per homograph; zero
  unreviewed rows. **Owner and fallback (sheet B row B10):** one named reviewer for
  the forms table, the spelling-pair list, the contraction list, `other_numbering` and
  `verse_notes`; if the forms review is unsigned at R3, `match: 'forms'` returns
  `invalid-request` ("not available in this release") and Q1 is green without its
  forms clause, as its row says.
- **Editions.** With `edition: 'KJV'`, hits, cursor and `scope.range` use KJV
  numbering (the "mystery" doxology is KJV Romans 16:25, WEB 14:24); each hit also
  carries the WEB `webTargetId` where one exists. `passage('Acts 8:37 KJV')` serves
  the KJV text with its note.
- **Bounds.** Every statement binds at most 5 parameters [R]. At most 4 statements per
  `concordance` or `vocabulary` call.
- `research()` gains an additive `exact` block (`{ term, totalVerses }`) when the whole
  query, frame stripped and at most five words, occurs verbatim. A bare name therefore
  always offers the concordance count beside discovery.

**Storage.** `word_stats` (0.48 MiB), `word_case_stats` (0.48 MiB), `word_variants`,
`word_forms`. Edition text in `edition_verses(edition_id, verse_id, text)` with an
external-content FTS index, never in `verses`. A verse only in another edition has
`targetId` `KJV:44008037`.

**Reference grammar.**

- Added: chapter ranges; verse lists; `;` lists; whole books; `f`, `ff`; range words
  and dashes; `v`, `vv.`, `ch.`, `chapter … verse …`; number words to 176; missing
  space; `Jn 3.16`; trailing punctuation and wrappers; partial-verse letters (stripped,
  flagged); roman and ordinal book numbers; titles (`Gospel of John`, `Letter to the
  Hebrews`); the frozen abbreviations; edition labels (ignored with a note when not
  carried); cross-book ranges; Qoheleth.
- Rules: `N, M` after a book is chapter N verse M when valid (continental style),
  reported in `interpretedAs`; when M is not a verse of chapter N (`Psalm 23, 24`)
  the two are chapters; three or more bare numbers (`Matthew 5, 6, 7`) are chapters; chapter lists otherwise use `;` or `and`. `III Kings` gives a suggestion.
  Other Bibles' numbering that does not exist in WEB (3 John 15, Revelation 12:18)
  resolves through a reviewed table `other_numbering`. Numbering that is valid in WEB
  but means a different verse elsewhere (Hebrew Psalm 51:3) opens the WEB verse; this
  is documented, not guessed.
- **Bounds for lists and long ranges.** `passages()` resolves references in memory and
  fetches all ranges in one `json_each` statement; at most 32 items and 200 verses per
  call, with `continuation` (the reference at which to resume) past the cap. The cap
  applies only to `passages()` and to forms new in 0.15.0 (chapter ranges, whole
  books, cross-book ranges, where `PassageResult` gains the additive `continuation`).
  **Verse ranges that are valid today stay uncapped** in `passage()` and `research()`
  (`Genesis 1:1-50:26` returns its 1,533 verses in 4 statements today [R]), so no
  consumer sees a truncation. Every public call stays within Q12's 32 statements.
- **Book names in `research()`**: `passage()` and `related()` resolve any alias.
  `research()` opens a whole book only for the six one-word names that never occur as
  a word in WEB (Genesis, Exodus, Leviticus, Deuteronomy, Ecclesiastes, Colossians
  [R]) or for any name with a prefix (`book of`, `gospel of`, `letter to`, an ordinal).
  The other one-word names (42 occur as words: Psalms, Romans, Proverbs, Revelation,
  Hebrews, Matthew, Job, Mark, John, …) return discovery plus an additive `book`
  suggestion the app can show as "Open the book of Romans". This trade is stated
  plainly on B7 for Jesse to accept or change per name; the default there opens the
  book for names whose only occurrences are their own book's title or opening
  (Malachi, Jude, Philemon, Galatians, Philippians, Nahum, Habakkuk).
- **Compatibility.** Forms valid today return what they return today, with named
  exceptions in the changelog: a bare `1` in a one-chapter book (`Jude 1`) becomes the
  whole book (`Jude 5` stays Jude 1:5); any list form typed into `research()` (`John
  3:16, 18`, `John 3:16 and 18`), which today falls through to discovery, and any list
  given to `passage()`, returns `invalid-reference` with `reason: 'reference-list'`
  and an additive `referenceList`, so the app can call `passages()` and need not show
  "invalid" for a valid list.

**Typed omissions.** `verse_notes` rows generated by content alignment and reviewed
(B10). The list matches the verse-id set differences of each edition exactly [R]: KJV
has four verses WEB lacks (Luke 17:36, Acts 8:37, 15:34, 24:7), swaps Matthew 23:13/14,
and places WEB Romans 14:24-26 at 16:25-27. BSB and ASV omit twelve WEB verses (Matthew
17:21, 18:11, Mark 7:16, 9:44, 9:46, 11:26, 15:28, Luke 23:17, John 5:4, Acts 28:29,
Romans 16:24, and WEB Matthew 23:13 by content), number WEB Matthew 23:14 as 23:13,
swap Philippians 1:16/17 and place the Romans doxology at 16:25-27; ASV divides 1 John
5:7-8 differently. Kinds: `not-in-primary-text`, `placed-elsewhere`,
`numbered-differently`, `absent-in-edition`; plus `no-such-verse` and
`no-such-chapter` for plain out-of-range references (`John 3:99`, `Psalm 151`) and
`reference-list`. `invalid-reference` gains an optional `reason`.

**Acceptance.** Q1, Q2, Q3; hostile inputs zero throws; G24. The conformance kit, the
public-surface test and `docs/COMPATIBILITY.md` cover the new methods.

### P5. Engine 0.15.0, part three: recognise a quotation

**Data.** KJV, BSB, ASV from eBible.org, each public domain per its own about page
[R] (KJV's Crown-patent caveat recorded). Jesse uploads four pinned snapshots (these
plus OEB for the held-out stratum) because the files roll and G1 rejects an unarchived
rolling source; each gets a doctrinal-review row.

- Cleaning: strip `[` `]` and `¶`, letters and digits only; `æ` and `œ` are folded to
  `ae` and `oe` in the phrase indexes and in the query windows (86 KJV and 121 ASV
  verses carry them, and `render unto caesar` would never match otherwise [R]).
- One FTS5 table per edition, `content='', detail=full, columnsize=0` (2.34 to 2.41
  MiB each [R]). KJV has a single FTS table that also serves its text. Edition data
  totals 7.16 MiB in `core` and 11.9 MiB in `full` [R]; acceptance is at most 13 MiB.
- `edition_verse_map(edition_id, edition_verse_id, verse_id)`, one-to-many, for every
  difference listed in P4.
- `corpusFingerprint` covers the cleaned edition text (not FTS shadow pages).

**Rule: evidence family `quotation`.** For queries of at least four `exactWords` after
removing a quotation frame (`where is the verse that says`, `what verse says`, `where in
the bible does it say`, `what is the meaning of`, `verses about`, trailing `kjv` / `niv`
/ `esv` / `verse`, and the rest of the reviewed list). Revision 3 also required two
significant words here; that excluded `you must be born again` and a third of real
fragments and is removed (random 5-word recall 68 to 74% with it, 91 to 98% without, no
precision cost) [R]. `N` is the number of `exactWords` left, capped at 16.

1. The first 16 words give up to 13 four-word windows.
2. **One statement, one JSON parameter, four compound terms**:
   `SELECT <e>, j.key, f.rowid FROM json_each(?1) j JOIN q_<e> f ON f.q_<e> MATCH
   j.value`, one arm per edition joined by `UNION ALL`. Identical rows to a 52-arm
   form on 613 of 613 battery queries at the same speed, and it runs under D1's limit
   of 5 compound terms, which the 52-arm form does not [R]. Results are unbounded by
   design (a repeated `and it came to pass` returns 5,172 rows in 15 ms [R]).
3. Per verse and edition the longest run of consecutive windows is the verbatim run.
   Two runs in one verse at most four windows apart are **joined** (one word changed or
   added: recall 45 → 96% at 99.9% precision [R]); a joined run's length is the number
   of distinct query words it covers. **Across verses:** a run in verse v and a run in
   the next verse of the same edition separated by exactly three missing windows are
   joined into a two-verse range (defined on the query side, since a contentless index
   cannot say where a verse ends). Measured: adjacent-pair fragments first 95.0% (BSB)
   and 95.7% (KJV), up from 27% and 37% [R]. Readings fixed here so two implementers
   agree: "at most four windows apart" means one to four missing windows between
   adjacent runs, no chaining; a joined length is a + b − overlap; "the next verse" is
   the next rowid in that edition; `C` is de-duplicated across editions; "unique"
   means `C` of one; a 30-verse cap keeps the first 30 by rule 7.
4. `C` = verses sharing the longest run. **Coverage = run words ÷ N.**
5. **Dominant:** coverage 1.0, or a run of at least 8 words with coverage at least
   0.6; and in either case: run at least 6 with `C` at most 3, or run 5 with `C` of
   one. When no quotation frame was typed and the query begins with an interrogative
   (`what`, `who`, `why`, `how`, `where`, `when`, `is`, `does`, `can`), dominant needs
   a run of at least 8: `what is the kingdom of god` otherwise takes Luke 13:18 ("Unto
   what is the kingdom of God like") at coverage 1.0; the condition costs 0.3 to 1.6
   points of KJV 5 and 6 word recall, inside Q5 [R]. (Without the coverage condition a
   biblical phrase inside a question took over: `what is the day of the lord` →
   Jeremiah 46:10; 26 firings on 100 fresh questions against 5 with it [R].) A run of
   6 or more with `C` at most 3 that is not dominant deliberately gets nothing. The
   interrogative test looks at the first typed word; the word list is ruled on B3. It
   leaves a known hole, stated here: a verbatim fragment of six words (or of seven
   shared by two or three verses) that opens with a listed word gets nothing and
   keeps today's result, statements included (`who do you say i am`, `can anything
   good come from nazareth`, `how lovely is your dwelling place`); four- and
   five-word and unique seven-word ones are still supported, so the rule is not
   monotonic in length. These are committed as residue fixtures. Sheet B3 offers
   dropping `when` from the list: 25 of 37 guarded BSB misses open with "When…", a
   statement; without it BSB head-6 recall goes from 95.7% to 98.0% with no
   first-result difference on 2,028 question and battery queries [R].
6. **Supporting** (budget, [P] 30 points): run 5 with `C` at most 3, or run 5 in more
   than 3 verses capped at 30 verses; run at least 6 with `C` above 3 (refrains, capped
   at 30 verses); each with coverage at least 0.8. Run 4 with `C` of one: at coverage
   1.0, or at coverage at least 0.8 when the run has two significant words. (Revision
   4 dropped that last condition and an all-stopword run took over short questions:
   `how can i be saved`, the query of an active golden fixture, led with Luke 1:18,
   "How can I be sure of this?"; with the condition all six such wrong changes on 60
   short questions disappear and 4-word recall is unchanged [R].) And a unique run of
   at least 7 words at any coverage. "Two significant words" is counted on the run's
   words with the engine's `significantWords`. **When the interrogative condition of
   rule 5 applies, a supporting run of five words or fewer at coverage under 1.0 that
   begins at the query's first word gets nothing** (only that verse's run is
   dropped; tied verses whose run starts later keep theirs): such a run is the question's own
   opening (`what is the way of salvation` took Ecclesiastes 11:5, "what is the way of
   the wind"; `what is the hope of israel` took Job 27:8). With this sentence all six
   such wrong changes on fresh question sets disappear, the battery and the 333-quote
   set are unchanged, and Q5 cannot move because verbatim fragments have coverage 1.0
   [R].
7. Order within a tier: run, editions agreeing, cross-reference in-degree (measured on
   the lean file; absent in `core`, where the next key applies), score, canonical
   order. The reason names the edition and the other verses with the same wording, and
   says "verbatim" only for an unjoined run; a joined run reads "close to".
8. **Care override.** `careMatched` is computed before ranking: a concept on the
   reviewed care list matches the query. Then: a dominant quotation with coverage 1.0
   keeps its precedence unless its verse is on the reviewed not-to-lead list of despair
   and lament verses (so `o death where is thy sting` returns 1 Corinthians 15:55 and
   `surely he hath borne our griefs` returns Isaiah 53:4, which a blanket override sent
   to a comfort anchor [R]); every other quotation contributes the reason text only;
   and if the would-be first result is on the not-to-lead list, the top care anchor
   goes first. The response carries an additive outcome-level `care`. Verse-shaped
   despair lines get reviewed `surface` rows in the despair pack, each with a fixture
   (21 of 24 such lines led with a care anchor in trial; `blessed are they that mourn`
   still leads with Matthew 5:4 [R]). `My God, my God, why have you forsaken me` is
   deliberately not a care match and returns the verse, naming Psalm 22:1 and both
   Gospel citations.
9. **When a locating frame was typed and nothing is found.** Only for frames that ask
   where a wording is (`where is the verse that says`, `what verse says`, `where in the
   bible does it say`, a trailing version tag; a trailing `verse` alone is not one),
   never for topic frames. The response carries an additive
   `quotation: { found: false, editions: [...] }` only when at least four `exactWords`
   remain **and no four-word window matches any indexed edition**; the field is absent
   in every other case. (Keyed on "neither tier fires" it would have said "not found"
   for `what verse says jesus wept` and for a third of true four-word fragments [R].)
   An app can then say "not found in WEB, KJV, BSB or ASV" for `where is the verse
   that says god helps those who help themselves`. 0 of 50 non-biblical sayings fired
   either tier, and 42 of the 50 get the not-found notice (the other eight contain a
   chance four-word match and get neither) [R]. Windows containing a token longer
   than 64 characters are skipped, which bounds the statement's one parameter.

**Measured by a reviewer's own re-implementation of rules 1 to 9 [R]** (round 5, the
rule of revision 5; the two sentences added in this revision were tested as fixes).
Recall on 1,000 fresh random verses per edition plus the top-200: 5 words 95.7 to
100% (93.8% in one BSB cell on a second seed); 6 and 7 words about 95.7 to 99.9% random (the interrogative condition costs up to 3.3
points on BSB fragments that open with a listed word) and 97.5 to 100% top-200; all above Q5's
bars. 333 real quotations typed from memory: 94.0% first (NIV/ESV-style 167 of 178).
Four-word full-coverage quotes are supporting only: when the fragment is unique the
verse is first 95.7 to 99.2% of the time. Dominant precision 99.25 to 100% per cell
(thin against Q6's 99%). Zero firings of either tier on 200 topical queries. Short
everyday questions: 60 from round 4, 4 changes, all better; 102 fresh ones, 13
changes, 10 better, 2 neutral, and the one worse removed by rule 6's last sentence.
Battery: 15 first-result changes (improvements such as `cast all your anxiety on him`
→ 1 Peter 5:7, `no weapon formed against me` → Isaiah 54:17, `you must be born again`
→ John 3:7); the full list is read on B4. Known residue, committed as fixtures and
listed on B4: `who is the greatest in the kingdom of heaven` returns Matthew 18:1
above 18:4; `dash your foot against a stone` returns Matthew 4:6 above Psalm 91:12;
and two NIV wordings go to the wrong verse (the fifth commandment as Ephesians quotes
it → Deuteronomy 32:46-47; Zephaniah 3:17 → Joshua 1:9), which tightening the rules
only trades for other misses. Added cost: +3.4% mean on the battery.

**Honest limits.** NIV, ESV and NLT wording cannot be indexed. On OEB, a modern
translation never indexed, the verse is first for 28 to 41% of fragments and about one
dominant firing in twenty is wrong [R]; so a quotation whose run does not cover the whole
query is labelled `moderate`, not `strong` (P6), and the OEB floor is armed at its
measured value. One dropped word lowers recall from about 91% to about 74% [R]
(reported in stratum c).

**Acceptance.** G10 passes at its schema-11 budget (Sheet B9: the edition tables add 11.9 MiB and the word tables about 1 MiB to the 119.67 MiB lean file, and each edition index is over the gauntlet's 1 MiB per-table default, so both the total and the per-table budgets are set there). Q5, Q6, Q7's verse-shaped fixtures. One statement, one parameter, four
compound terms, at most 13 MiB.

### P6. Engine 0.15.0, part four: honest labels

- September B.8's fields, with the partition amended before it ships (sheet B):
  `authoritative` (reference, exact_phrase, concept_anchor, quotation, passage_name,
  entity) | `curated` (concept_lexicon, cross_reference, co_citation) | `commentary`
  (passage_terms) | `lexical` (token_overlap, translation_variant, proximity,
  alias_mention). Total over all 14 families [R], registered in G6, B.8's
  exhaustiveness test rewritten. B.8's test "fields never read by ranking" is rewritten
  too, since `careMatched` now affects order; `care` is typed at row level
  (`care?: true`) and outcome level (`care?: { matched: string[] }`).
- `confidence`: `strong` only when the lead row is authoritative through a reference,
  a name, a coverage-1.0 unjoined quotation, a whole-query exact phrase, or a curated
  anchor whose trigger covers **every** significant word left after frame removal;
  `weak` whenever an `abstain` phrase matched (P3 item 2), unless the lead is care-matched, a reference or a coverage-1.0 quotation; `moderate` for partial exact-phrase, joined or partial-coverage quotation leads, for
  an anchor whose trigger (the union of the lead's matched rows) covers only part of the query (a one-token cue in a two-word
  query included: 33 such battery leads, several wrong, such as `doubting Thomas` →
  Mark 9:23-24 [R]) and for `curated`; `weak` for `commentary` or `lexical`. (Fifteen
  battery leads are partial phrase matches; 71 are commentary-led [R].)
- These are labels of evidence kind and coverage, not of doctrine: no theology score.
- `docs/CONSUMERS.md`: a `weak` response is presented as "verses containing these
  words".
- **The faithfulness audit is made real.** `docs/governance/probe-baseline-review.md`
  says the protocol is a draft pending J45 and may not be executed [R]. Sheet R1 row
  R1-6 (gating) adopts the protocol, the sample size (50 chips seeded by the identity)
  and the auditor, so R1 and R2 can record theirs. The result is recorded in a file
  keyed by identity; from R3, G3 rejects when the minted identity has no record. Each
  audit takes about half an hour; zero MISSTATED in 50 bounds the error rate near 6%,
  which the docs state.

Acceptance: Q11; `video games` and `astrology` report `weak`.

### P7. Breadth: the topics and names people actually type

**Measured [A][R].** Nave's and Torrey as a runtime tier would add about 41 to 46 hits
in 625 misses: rejected. Offline they hold a wanted passage for 146 to 215 of those
misses: they are the candidate source (after Nave's required doctrinal re-admission).
Existing packs overlap the expected passages of all but 50 of 548 missed topics, so
breadth is mostly a routing problem. Size is not a constraint: the whole concept layer
is about 0.47 MiB for 288 concepts.

1. **Topic Set v1** (built in P0, committed with OpenBible's CC BY attribution).
   - **Tail stratum.** OpenBible topics snapshot pinned by sha256; topics with at least
     5 passages (5,483); ranked by the third-best passage's share. That score is a
     percentage share, not a vote count, so this ranking measures *share
     concentration*: it finds topics with agreed passages, and it also finds thin ones
     (`nablus`, `eating catfish`, misspellings) while missing the everyday topics
     entirely (0 of 23 checked: laziness, greed, anxiety, divorce, money, prayer, …)
     [R]. Top 600 plus ties: 617 topics; duplicates by token set (17) are merged.
   - **Head stratum.**      At least 250 one- and two-word everyday topics (at least 200 still in scope
     after labelling) listed by the
     Sheet P0 reviewer before any train: life issues, virtues and vices, and modern
     vocabulary, drawn from OpenBible's own one- and two-word topic names (so each has
     candidate passages), with 50 more added by someone other than the person who
     assigns classes; including by name laziness, greed, anxiety, addiction, pornography,
     alcohol, gambling, divorce, money, racism, abortion, gender, homosexuality,
     tattoos, love, faith, prayer. Several return nothing today and `abortion` leads
     with 1 Corinthians 15:8 [R]. Q9 is reported and targeted per stratum.
   - Each topic gets a label (`in-scope`, `out-of-scope`, `sensitive`, `misspelling`)
     and, if in scope, a **resolution class fixed by the Sheet P0 reviewer, not by the
     train**: `existing:<concept id>`, `new-pack`, `entity`, `lexical-ok` (the word
     itself is the answer: kiss, yeast, Orion) or `abstain`. Changing a class later
     needs a train-sheet row. The `lexical-ok` plus `abstain` share is reported and
     capped on Sheet P0 (default 15% of the head stratum and 30% of the tail, not
     counting topics Jesse rules `abstain`). A curated-class topic needs at least one
     accepted passage; the reviewer may supply one from outside OpenBible's five,
     otherwise the topic is `out-of-scope` or `abstain` (1,006 of 3,085 passages
     survive the default below, and 309 tail topics would otherwise have none [R]).
   - Expected passages: OpenBible's five highest-share, each accepted or rejected by
     the reviewer. **Default is reject unless corroborated** by Nave's, Torrey or an
     existing pack: 67% of top-five passages have no such corroboration and 309 tail
     topics have none, and uncorroborated defaults include pairings no one should ship
     (`jews going to heaven` → Matthew 25:41) [R]. Three mechanical flags go to the
     reviewer: watchlist passages (20 in the top-five set), passages whose only link is
     a shared word (332), and "no curated source names it" [R]. Ranges over 12 verses
     are cut to focal verses or rejected.
   - **Sensitive topics are Jesse's** (and Sheet P0 asks him to adopt
     `docs/DOCTRINAL-BASIS.md`, still marked a draft, since this rule leans on it)**.** Every `sensitive` topic (122 match a broad
     keyword list [R]) is a row on a train sheet. A topic the doctrinal basis treats
     as a non-criterion (§4: for example women in ministry) resolves only to a pack
     that anchors the texts of each side at equal weight (as A32 does) or to
     `abstain`. Topics about other religions or peoples default to `abstain`, except
     where an admitted pack already answers them (Mormons, Jehovah's Witnesses). An
     `abstain` ruling has a mechanism and a bar. No row ruling can do it: `interracial
     marriage` leads with Hebrews 13:4 because the one-word row `marriage` is a word
     of the query, which `surface` and `bare` both still match, and `racism and
     slavery` leads with Ephesians 6:5-9 the same way [R]. So the mechanism is data
     of its own: a reviewed `query_frames` row of kind `abstain` (built in P3 item 2,
     in `layerFingerprint`, shipped at R3 so trains stay data-only). When the
     query matches an abstain phrase (unordered stems for multi-word phrases, on the
     spelling-corrected stream; P3 item 2), concept and alias evidence is withheld
     and `confidence` is `weak`; care concepts are exempt. A topic whose string
     matches a care-list concept (`assisted suicide` and four others [R]) is
     therefore classed `existing:<that concept>`, never `abstain`, and sealed
     paraphrases that are care-matched are left out of the abstain share. Emulated
     on the other sensitive topics, bare and framed, withholding leaves no concept,
     cross-reference or co-citation reason in any top 10 [R]. Abstain phrase tokens
     join the spelling vocabulary, so a typo of a word the corpus lacks
     (`interacial`) is still corrected to it.
     A topic needs a phrase row only where its response would otherwise carry
     curated evidence (40 of 46 one-word sensitive topics need none, and one-word
     phrases silenced a sound lead on 11 of 41 probes such as `run the race` [R], so
     one-word phrases are the exception and each is ruled). A topic may carry
     several reviewed phrase rows: of 22 rephrasings of the two examples, 14 escaped
     a single contiguous phrase, the stem-set rule catches 6 of those, and the other
     8 (`mixed marriage`, `was slavery racist`) need their own rows [R]. Stem sets
     reach reordering and typos, not rephrasing: on 60 fresh paraphrases of 20
     sensitive topics, one row per topic matched 8 and the share with no curated
     reason moved only from 58% to 65% [R]; the rest is the work of added rows. A
     multi-word phrase matches only when its stems fall within a window of six typed
     words, because over a whole long query stem sets silenced sound leads (10 of 27
     natural sentences, such as one on God protecting Israel in the wilderness [R]). Multi-word
     phrases are safe: 40 candidates silenced no sound curated lead across about 7,600
     topics and battery queries as contiguous runs, and one (itself sensitive) as
     stem sets [R]. Each phrase has a principle-9 probe list, and the train sheet row
     Jesse rules prints the top five results left after withholding, so what remains
     is reviewed too (`racism and slavery` otherwise shows Genesis 9:25 third [R]).
     **The bar has an unseen part** (principle 7): each abstain topic carries a
     fixture on its topic string, bare and under both frames, and Q9 requires 100%
     of those; and three sealed paraphrases per abstain topic are written by the
     hold-out author, on which G23 reports the share with no `curated`-partition
     reason and no `concept_anchor`. Paraphrases are written up front for every
     `sensitive` topic (about 300 more strings, two hours) and the share is computed
     on topics already ruled. It has no invented target: the train-1 sheet shows
     Jesse the measured share (about 60 to 70% expected [P]) and he accepts it as
     the floor or sets a target; it never falls afterwards.
   - Workload: about 3,085 passage judgments, 617 plus 200 labels and classes,
     pre-filled offline, about 20 hours [R: 12 to 15 for the tail before classes and
     the head]; a random 10% audited.
   - **Hit.** Curated class: the named resolution produces a non-lexical reason on a
     result in the top 10 (and, for the second bar, top 3) that overlaps an accepted
     passage; a head-stratum topic must do so bare and under both committed topic
     frames. `lexical-ok`: an accepted passage is in the top 10 (reported per profile,
     since `core` has no commentary terms). `abstain`: the response has no `concept_anchor` reason and no reason in P6's `curated` partition (which includes cross-reference and co-citation) and `confidence` is `weak`, or there are no results at all (this needs P6,
     so trains follow R3). A bridge to the wrong pack does not score.
   - **Hold-out:** three paraphrases per curated-class topic and per `abstain` topic (about 2,000 strings,
     about ten hours), written and sealed before the first train by someone who writes
     no bridges. Name bridges do not transfer to paraphrases: on 60 sampled
     paraphrases, 15 hit today and 16 with this plan's alias and surface bridges (24
     with tokens-mode bridges, which this plan forbids) [R]. Transfer therefore has
     its own mechanism (item 2, variants) and its own target in Q9: 60% [P]. That
     target is the favourable-case ceiling, and the plan says so: five variants per
     topic written by someone who had seen the paraphrases reached 36 of 60, and a
     blind mechanical source (sibling OpenBible topics sharing two top-five passages)
     reached 19 of 60 [R]. The train-1 sheet records the measured value and each
     train is expected to add at least five points (about 100 new hits on 2,000
     strings); the per-train figure is report-only, a miss is recorded on the train
     sheet, and only the final target turns Q9 green. If train 1 shows the variants cannot move it, that is reported
     to Jesse with the measured ceiling, and Q9 stays red rather than the target being
     lowered.
2. **Trains.** Each takes about 120 unresolved in-scope topics, head stratum first.
   - A one-word topic is bridged as a **concept alias** (`kind: topic`) under P3's
     authority rule and topic frames, never as a one-token lexicon row (303 of 617
     topics collapse to one token; naive bridging raised single-token rows from 295 to
     552 and changed 22 battery first results with zero G4 findings [R]). The rule's
     hijack safety was checked: `love of money`, `love your enemies`, `faith without
     works`, `shield of faith` stay chip-only [R]. Multi-word bridges are `surface`.
     Of 68 everyday topics, 47 already have a curated lead today and keep it under
     both frames [R]; the trains are for the rest.
   - **Variants carry paraphrases.** Every curated-class topic, the already-resolved
     ones included, ships at least five reviewed variant phrasings of how people ask
     about it, written blind to the hold-out. Variants under three significant
     tokens are `surface` rows or alias keys (46 of 60 sampled paraphrases are that
     short [R]); longer ones may be `tokens` or `ordered` rows, and three-token rows
     still need their principle-9 probe list. Principle 9's 20-item minimum is a rule
     for `tokens`-mode lexicon rows; a `surface` row or alias key matches only its
     own words in order, so its probe list is the generated one however short (109 of
     149 trial variants had under 20 items [R]), plus its must-not-rank fixture. The
     exact-coincidence count is reported per train, not per PR. A variant that
     changes no result on its own string is dropped (`NO MEASURABLE EFFECT`), and
     must-not-rank fixtures are per bridge, not per variant. Each bridge's probe list includes every
     OpenBible topic made of the key plus stopwords (`giving up` for `giving`).
   - **Per-train hijack gate:** the train sheet lists every battery and probe
     first-result change, zero unlisted; each bridge has a must-not-rank fixture (about
     120 per train; the repo has 52 today, so this is the real cost of a train) and is
     dropped if it flips nothing (`NO MEASURABLE EFFECT`).
   - New packs go through concept curation with fixtures first; Nave's is never
     imported wholesale. How many topics need a new pack rather than a bridge is not
     known; train 1 reports it, and each new pack is Jesse's to admit by merge.
   - Train count: about 415 conversions are needed. The only measured yield is 17 of
     37 naive bridges answering rightly, so the working number is **six to eight
     trains**, fixed after train 1 measures yield.
   - A derivational twin takes its partner's mechanism (a phrase on the same row, or
     a second alias key) and is gated by the twins stratum.
3. **Names (`ontology/aliases/entities.yaml`).** Candidates from Nave's proper-name
   entries, supplemented by hand where Nave's is incomplete (it has one Lazarus and no
   ZECHARIAH or JUDAS heading [R]); TIPNR stays excluded (ruling J56). Each row: the
   name key (P3's rule), `principal` (one narrative unit of at most two chapters),
   `firstMention`, `others` (each other bearer with a one-line identifier and a
   passage). Principals are reviewed, not derived (Nave's first reference is right for
   23 of 44 [R]). Rows fill the `entity` block and storage that P3 builds, which is
   what Q19 checks: Mary has 6 bearers and Joseph 9, so they cannot all sit in a top
   five [R]. One fixture per entity row; the first names PR states its row count (the
   100 G27 names plus their other bearers).
4. **Anchor depth.** At least four anchors or a recorded exemption: 52 concepts have
   fewer than four, 16 of them single-verse `remembered-*` concepts [R].
5. September Phase C's remaining data rides the first train after R3.

**Acceptance.** Q9, Q19. `core` declares Q9, Q17 and Q19 as well (they need only the
concept and alias layers).

### P8. Release 0.16.0: compact schema and profiles

**Measured [R].** With every column kept, PMI as REAL, side tables for `source_ids` and
`locator`, one integer dictionary: the PR #82 engine over the rewritten SQL is
byte-identical on all 4,706 calls. Round 3 rebuilt each profile with every table this
plan adds and generous proxies for aliases, entities and 470 breadth concepts: full
68.55 MiB, core 31.86 MiB, and `exact` 9.11 MiB once it stops carrying discovery
tables (below). Download sizes: full 30.2 MB gzip / 24.2 MB brotli; core 15.3 / 12.3;
exact 4.1 / 3.1. `createEngine` on Node takes about 1.3 ms.

1. **Schema 12.** Dictionary `terms`; `verse_terms`, `verse_tokens`,
   `verse_translation_tokens`, `spelling_*` as `WITHOUT ROWID`, term first; side tables
   with ids in sorted text order, joined in the same statement. Engine 0.16.0 opens
   schema 12 only (every discovery statement changes; carrying two SQL dialects is
   not worth it); rollback is pinning 0.15.0 with its schema-11 artifact, and
   `docs/COMPATIBILITY.md` says so.
2. **Commentary pruning is an experiment with a stop rule.** On 0.14.0 it changed 72
   to 101 first results [R]. After R3 the PR re-measures with the exact SQL predicate;
   pruning is admitted only if no scoreboard row regresses, Q18 holds, the spelling
   index is rebuilt, and every first-result change is listed and signed (Sheet R4).
   Otherwise the full profile ships unpruned; Q14 does not depend on pruning.
3. **Profiles are consumer contracts, built end to end by the pipeline.** Profile name
   and table counts feed `layerFingerprint`; spelling is rebuilt per profile; G2
   baselines per profile.
   - `full`: everything. Published as `content.db` as today (`artifact-client`
     hard-codes that name [R]) and as `content-full.db`.
   - `core`: verses, FTS, `verse_tokens`, `token_stats`, `verse_translation_tokens`,
     `pericopes`, concordance tables for WEB, concepts, aliases, entities, spelling,
     three edition phrase indexes, maps and notes. No commentary terms, no
     cross-references, no KJV text (a KJV-only verse returns its reference and note).
     Declared: G3 (the fixtures that need commentary or cross-references are derived
     mechanically, by running `full` with those families disabled, and that list is
     signed on Sheet R4; must-not-rank, must-not-lead and crisis fixtures always run:
     all 80 guarded fixtures hold on `core` [R]), Q1 to Q3 for WEB, Q4 to Q12,
     Q16, Q17, Q19, and Q18 measured on `core` itself with its own armed
     threshold (no "relative to full" rule). `related()` returns its typed notice.
     First results differ from `full` on 108 of 1,160 battery queries on 0.14.0 [R];
     that list is re-measured on 0.15.0, read and signed.
   - `exact`: verses, FTS, word tables, references, notes. **It does not serve
     discovery.** With word matching but no care packs, an `exact` build led a
     domestic-abuse sentence with Ephesians 5:22 and broke three of the repo's
     pastoral must-not-rank fixtures [R]. So `exact` drops `verse_tokens` and
     `token_stats`. `research` and `forSong` return their existing `discovery` kind
     with no results and the `unavailable` notice; `related` its existing kind with
     empty lists and the notice; `themes` returns `[]` with `capabilities().themes ===
     false`. A reference typed into `research()` still returns `kind: 'reference'`.
     `concordance`, `vocabulary`, `passage`, `passages` work (`passage()` touches only
     `verses`, `books`, `translations`, `book_aliases` [R]); `not-found` suggestions
     come from the variant table only. Gates: Q1 to Q3, Q10, Q12, Q16.
4. **Absent capabilities are announced (G25).** At 0.16.0 `capabilities()` becomes
   public, and every object-shaped outcome gains an additive
   `unavailable?: { capability: string; reason: string }[]`; no method gains a new
   `kind`, so a consumer written against today's types sees an ordinary empty result
   plus a field it can read. `themes()` keeps its public array type (three apps use
   it): on a profile without the concept layer it returns `[]` and the notice is
   `capabilities().themes === false`; `docs/CONSUMERS.md` tells apps to check
   `capabilities()` first. A capability is a layer a profile omits by declaration; a
   table that ships empty by design in every profile (`cross_reference_phrases`) is
   not one. G25: for every profile × public method, a capability the profile lacks is
   announced in one of those two ways; never a throw, never an unannounced empty
   result (on a naive `core`, 1,204 of 4,706 calls went silently empty [R]). The
   must-not-rank, must-not-lead and crisis fixtures run on every profile that exposes
   discovery. §5, CONSUMERS.md, the public-surface test and the conformance kit are
   updated here.
5. **Distribution.** Descriptor gains validated `profile` and `asset`; assets
   `content-<profile>.db` and `content-<profile>.d1.sql`, one descriptor each; mint,
   release and attestation run as a matrix; conformance slices per profile.

**Acceptance.** Parity (identity removed) between (0.16.0, schema 12 `full`, unpruned)
and (0.15.0, schema 11) on the battery. Q13 to Q16.

### Embedding kit

- **Supported adapters, named:** `node:sqlite` and `better-sqlite3` (Node); OP-SQLite
  with `"fts5": true` and the bundled SQLite (its `iosSqlite` system-library option
  off, because system SQLite on phones can predate 3.43); expo-sqlite, which the
  README offers, only where its bundled SQLite passes the probes; SQLite WASM;
  Cloudflare D1.
  The open-time probe (P1 item 2) refuses anything unsuitable with a clear message;
  the requirement is in the R1 migration note, and Sheet R1 asks each consuming app for
  its SQLite version and compile options before the release.
- **React Native (Hermes).** P3 item 6 removes the known sources of runtime-dependent
  output; the conformance kit is run on device once per release by the consumer and
  recorded (CI cannot see Apple or Android maths libraries; the lint is the guard).
- **Browser**: SQLite WASM, `opfs-sahpool` VFS in a Worker; download sizes above.
- **Cloudflare D1.** D1 imports SQL, not database files. The pipeline emits
  `content-<profile>.d1.sql` for `full`, `core` and `exact` (the one known production
  D1 deployment uses cross-references, which only `full` carries [R]): plain tables,
  then FTS tables;
  contentless edition indexes are populated by `INSERT(rowid, text)` from the pinned
  public-domain sources carried in the SQL file and not stored, so D1 `core` equals
  `core` and keeps quotation recognition (P5's statement has four compound terms).
  Tested locally under the documented limits (100 KB statements, 100 binds, 5
  compound terms, 50-byte LIKE, 2 MB values, no PRAGMA, ATTACH or transactions) [R]:
  38.5 MB of SQL (9.78 MB gzipped), 483 statements of at most 91.7 KB, imported in
  1.5 s, 25 of 25 plain tables identical, 0 of 10,513 FTS queries different; `full`
  is 80.6 MB of SQL (19.4 MB gzipped), 959 statements, imported in 6.8 s, and its
  876,763 REAL `pmi` values round-trip bit-exactly; D1 documents FTS5, `fts5vocab`
  and JSON. Q10's R4 D1 leg runs on `full` and `core`. CI imports the asset with `wrangler d1 execute
  --local --file`, compares battery and G21 output with Node, and checks limits and
  the 50-statement allowance. D1 latency is recorded separately from Q13. Not
  verifiable locally and stated as such: remote import size limits and FTS5 `rebuild`
  on remote D1. One remote smoke import per release needs a Cloudflare account (Sheet
  R4, non-gating; without it D1 is labelled "tested locally").
- Migration notes per release for Maskil, LH Worship Setlist and Versed, including
  that 9 → 12 in one step is supported.

### P9. After A+: Strong's (sketch)

Outside A+ (section 1). eBible's `eng-kjv2006` carries Strong's numbers in its USFM
edition; STEPBible's TBESH and TBESG lexicons (CC BY 4.0, already the licence recorded
for TVTMS in `docs/ATTRIBUTIONS.md`) are keyed by extended Strong's numbers and need a
mapping. Duties if it goes ahead: attribution in shipped output, a generated
ATTRIBUTIONS row, a pinned commit, a doctrinal-review row. `full` profile only, and it
would not fit Q14's 3.45 MiB of headroom, so the budget is re-ruled with it. Go or
no-go after R4.

---

## 5. Order and effort

```
P0 + P1 (R1) ─► P2 (R2) ─► P3 + P4 + P5 + P6 (R3) ─► P8 (R4)
 └─ Topic Set, frozen sets                 └─► P7 trains (6 to 8)       P9 later
```

| Package | PRs | Depends on |
|---|---|---|
| P0 | 5 (gates and manifest; G13; limitedPort with D1 mode; frozen sets; scoreboard) | none |
| P1 | 6 (merge #82; binds and probe; statement and parameter bounds; probes and matchConcepts; aliases and importer; lean artifact) | P0 |
| P2 | 7 | P1 |
| P3 | 10 | P1 |
| P4 | 6 | P1 |
| P5 | 4 | P4's `exactWords` |
| P6 | 2 | P3 |
| P7 | 1 per train plus names | P0, P3, P6 |
| P8 | 5 | P3, P5 |

P8 also ports `pipeline/src/buildCandidate.ts` (it reads the spelling tables by text
column) to term ids and three profiles; a later data train appends to `terms`, never
renumbers, and no ORDER BY relies on id order.

**People.** Jesse is the sole maintainer, and the plan needs these roles kept
apart: the signer and ruler (Jesse); a judge who also writes the sealed halves and
hold-outs and never writes frames, bridges or variants; a rank-metric reviewer; and
a second reader for the 10% double-judging and the audits. That is Jesse plus at
least one other person. Sheet P0-2 asks the question that decides the cost: whether
a fresh AI session with no access to the repo's frames and rows may fill the blind
author and second-reader roles, with Jesse ratifying a sample. Without a second
human or that ruling, Q4's hold-out, Q9, Q18 and the `gods` batch cannot be armed,
and the plan stops at A- by its own rules.

**Rulings.** Section 6 prints about 77 rows, but three of them are long lists:
B1 is about 430 line items (62 one-token rows, about 340 held September rows, 33
`gods` rows), A34 about 150 names, and each train sheet about 120 bridges. Each list
is pre-filled with a recommendation and its evidence so that ruling is reading and
striking, not writing; rows that cite the September plan quote the relevant lines in
the sheet file itself. Gating rows per release are named at the head of each sheet.

**Two ways to ship value sooner**, each an option with its consequences traced, not
part of the baseline order in section 3.

(a) *Crisis first* (Sheet R1-8, recommended yes). The A1.1 to A1.3 whole-query
aliases, their variation matrices and the A36 sentences ride in R1 instead of R2, so
the worst known results are fixed by the first release. If Jesse says yes: R1 is no
longer "same answers" but "same answers except the listed crisis sentences"; P1's
parity gains the rule "query equals an R1-8 alias key, change listed and ruled on A2
or A36" (at least four battery queries are such keys: the enemies question and three September crisis sentences); the pending-fixture
rule of P0 item 2 and those fixtures land on the R1 branch for these registers only;
the A2 and A36 draft files are produced by a P1 PR; the gating rows A0 to A6, A11a, A36 and rows 7, 8 and 43 of A11 (which pack owns
which sentence) gate R1; the few A1.1 to A1.3 lexicon rows longer than two tokens
stay in R2 under principle 9; G13 is `required` in R1's manifest entry; and
Q7's first-green cell reads R1 for these registers. If he says no, nothing in
sections 1 to 4 changes.

(b) *Concordance early* (Sheet B0a, recommended no unless Jesse wants the concordance
before the ranking work). P4's three methods are additive and passed review in round
4, but they are not free of R3: they need B0 (signer, pinned KJV snapshot), B2, B4's
latency line, B9, B10 and B12 (`exactWords` amends covenant 4), a schema number of
their own (they would take schema 11, 0.15.0 would become 12 and R4 13, and every
"schema 11" and "schema 12" in this plan shifts by one), and one extra signing
round, audit and `release-gates.json` entry. Scope would be the three methods only;
the reference-grammar changes to `research()` and `passage()` stay in R3. That is a
fifth engine release for a sole maintainer, which is why the default is no.

Human review hours this plan asks for, so nobody is surprised (about 64 before the
breadth trains, plus about 25 per train; the sensitive-topic paraphrases are two of them): Topic Set about 20;
word forms and the four small lists about 14; named-passage and harmful-four drafts
about 3; the judged ordinary-search set about 12 at first and one to two at each later release or profile, with a rank-reviewer approval each time; crisis variation matrices about 3; a
faithfulness audit of about half an hour per identity; per breadth train, about 120
must-not-rank fixtures, five variants per bridge and the new packs it proposes; the
paraphrase hold-out about 10; from R4 a signing packet and an audit for each of the
`full` and `core` identities; the decision sheets themselves.
Probe lists are generated by script and cost review time only where a row changes a
result.

---

## 6. Decision sheets

**Sheet P0.** Each row gates the release that first requires its set.

| Row | Decision | Default | Gates |
|---|---|---|---|
| P0-1 | Reviewer for the long-input cases and the range-alias fixture artifact | — | R1 |
| P0-2 | Reviewer for reference forms, word-form pairs, twins, names; author of every hold-out (someone who writes no bridges or frames); and whether a fresh AI session with no sight of the repo's frames and rows may fill the blind-author and second-reader roles, Jesse ratifying a sample | A named person where possible; otherwise yes to the AI session, with a 10% sample ratified. Note what that default means: with P0-3's default the same session would judge Q18 and class the Topic Set, so "theologically right" in those rows would be an AI's grading that Jesse spot-checks. If that is not acceptable, a named person is required and the rows wait for one | R3 |
| P0-3 | Ratify the provisional battery judgments (J17; about 211 of 271; the other 60 or so, listed by id, wait on J1 to J7, J9 and J15/J16, and ratifying one rules its J row) and name the judge of the ordinary-search set, who also writes its sealed half | Ratify; judge is the P0-2 reviewer | R3 |
| P0-7 | Hold the CI secret for the sealed hold-outs (Jesse and each set's author) | Yes | R1 |
| P0-4 | Topic Set: labels, resolution classes, the head list and who adds its extra 50 | — | train 1 |
| P0-5 | Cap on `lexical-ok` plus `abstain` | 15% of head, 30% of tail | train 1 |
| P0-6 | Adopt `docs/DOCTRINAL-BASIS.md` (still marked a draft) as the basis for the sensitive-topic rule | Adopt | train 1 |

**Sheet R1 (gating).**

| Row | Decision | Default |
|---|---|---|
| R1-0 | Signer; faithfulness-audit designee. Confirms the reading of `docs/governance/probe-baseline-review.md` rule 2 used so far: Jesse signs changes he did not author, with an independence attestation | — |
| R1-1 | Ship the phrase table empty (the unstarted TSK Phase B, rulings J26 and J55, would need its rows back) | Yes |
| R1-2 | Renumber the schema-10 reservation for lemma anchors (J57) | Yes, to the next free number |
| R1-3 | Each consuming app reports its SQLite version and compile options; the open-time probe refuses unsuitable builds in a patch release | Report first, then ship |
| R1-4 | Caps: 40 significant tokens, 16 unknown words, 24-character spelling tokens, five cross-references per verse | Yes (battery unchanged) |
| R1-3b | A consuming app reports a build under 3.43, or without JSON or FTS5 | R1 is held for that app until it bundles a suitable SQLite; there is no degraded mode |
| R1-5 | Accept the fragment-probe cost (12.0 ms against 7.5 ms on 14-word inputs) and the `themes` label rule (33 labels change, none away from the typed phrase) | Yes |
| R1-6 | Adopt the faithfulness-audit protocol (J45), 50 chips per identity, and name the auditor | Adopt as drafted |
| R1-8 | Crisis first (section 5, option a): ship the A1.1 to A1.3 whole-query aliases and the A36 sentences in R1 instead of R2; R1's promise becomes "same answers except the listed crisis sentences", and rows A0 to A6, A11a, A36 and rows 7, 8 and 43 of A11 then gate R1 | Yes |
| R1-7 | Alias importer: new kinds; the two-word floor lifted for `entity` and `topic` keys, and for entries carrying the reviewed per-entry `oneWord` field (A2's `saying` keys, `beatitudes` on A34) | Yes |

**Sheet A, for R2.** Gating: A0 to A8, A11, A11a, A11b, A11c and A34 to A36. Non-gating for
R2: A9, A10 (unanswered means left out) and A12 to A33
(any left unanswered carry to sheet B as gating for R3, because Q17 needs them).
If data cannot achieve a row's stated order on 0.14.1, that row moves to R3.

| Row | Decision | Default |
|---|---|---|
| A0 | Signer; faithfulness-audit designee | — |
| A1, A3 to A6 | September Phase A gating rulings. Two were left open there: register row 4 | keep the status quo; register row 6 (Isaiah 14 / Ezekiel 28): leave out, because the chip "Theme: Resisting the devil" would assert the Satan reading. The others as recommended |
| A2 | September's ruling on `kill`: its text promises "never as a bare search word", but its mechanism is a bare trigger [R] | Hold every new trigger of two tokens or fewer for B1 and serve its fixture sentences as whole-query aliases in R2 (P2 item 1), including the listed one-word `saying` keys for one-word fixture queries; the two fixture queries no alias can serve move to R3 with their rows; three-token rows ship only on a clean principle-9 list |
| A7 | KG-C-7, `too far gone for god` | September recommendation (a) |
| A8 | Register row 9 (pet loss) | As recommended there |
| A9 | Register row 10 (losing a parent). September gives no recommendation: "it must be yours" | No default. Unanswered: the row's data is left out |
| A10 | Register row 24. It lowers Mark 9:43-48 for **every** `hell` query, not only suicide questions; stated cost: `what is hell` then leads with the gospel. September declines to recommend | No default. Unanswered: left out; the suicide-and-hell sentences are still answered by A36's aliases |
| A11 | The other register decisions embedded in the composed data (rows 7, 11, 14 to 23, 25 to 31, 43, and row 8 without its bare `giving` and `failure` admissions), including the reference change Ephesians 5:22-24 → 5:21-24 that consumer apps may pin | Accept as a set |
| A11a | Register row 12 adds a {hate, god} trigger to `wrestling-with-god`; applied, `seven things god hates` moves from Proverbs 6:16 to Genesis 32:24-30 [R]. Row 8's bare `giving` and `failure` are the same class | Hold all three for B1; serve their fixture sentences as whole-query aliases in R2 |
| A11b | Register row 13: delete `husbands` and `wives` from `godly-marriage`. Eleven first results change, for example `what does the bible say about husbands` Ephesians 5:25 → 2 Kings 4:22 [R] | Do not delete in R2; rule as `surface` on B1 |
| A11c | With those cues kept, three September bereavement fixtures show a "Betrayed" label. Delete the one related-theme edge `godly-marriage` → `betrayal-and-marriage-crisis` (one first-result change in 1,167 queries: `husband and wife` → Ephesians 5:21-24) [R] | Delete the edge |
| A12 to A20 | Nine phrases owned by two concepts: `confidence hope`, `consider pure joy`, `grow faith`, `hallow name`, `mediator god men`, `overdose`, `think thing`, `want give`, `word god` [R] | Seven: keep on the concept whose anchors answer the plain sense, shown per row with both first results. Two have no default and need a ruling: `overdose` (the addict or the bereaved) and `word god` (John 1:1 or Bible study). `want give` (`want to give up`) follows A2 |
| A21 | `backsliding` leads with Hebrews 6:4-6 | New concept `apostasy` (phrasings `apostasy`, `falling away`; Heb 6:4-6, 10:26-27, 2:1); **add** Jer 3:22 and Hos 14:4 as anchors of `backsliding` (they are not anchors today [R]), with a fixture that they lead; the Hebrews anchors and the phrase `apostasy` (a `backsliding` phrase today) move to `apostasy`; `falling away` is a whole-query alias, not a lexicon row (`leaves fall away` reached Hebrews 6 in test [R]). Ruled knowingly: `falling away from the faith` and `left the faith` stay on `backsliding` and then lead with Jeremiah 3:22 |
| A22 | `caring-for-aging-parents` | Add 1 Tim 5:4 only, with a must-not-rank fixture keeping it out of the top ten for `my mother is dying` (it reached eighth in test [R]); if data cannot, leave it out (round 4 expects that outcome: the verse ranked the same for both queries [R]). Not 1 Tim 5:8 |
| A23 | `identity-in-christ` | Keep the Ps 139 / Eph 2:10 lead the crisis phrasings rely on; add 2 Cor 5:17 at 0.9, Col 3:3, Eph 1:7 |
| A24 | `spiritual warfare` | Add the anchor Eph 6:10-13 to `resisting-the-devil` |
| A25 | `governing authorities` | Move the phrase from `praying-for-leaders` to `governing-authorities` |
| A26 | `justification-by-faith` | Add Rom 3:21-26 and Gal 2:16. Fixtured together with A31: Rom 5:1 or Rom 3:21-26 stays in the top three for `justification by faith` (A31 alone pushed Rom 5:1 to seventh [R]) |
| A27 | `self-control` | Add Gal 5:22-23, Prov 25:28, Titus 2:11-12 |
| A28 | `messianic-prophecy` | Add Isa 52:13-53:12 and Mic 5:2; Jer 33 below them |
| A29 | `truth` | Add John 14:6 and John 8:31-32 beside John 17:17; leave John 18:37-38 as it is so the verbatim `what is truth` still leads with it. Which of the three leads bare `truth` is left to the engine |
| A30 | `zeal-for-god` (first result Rom 10:2 through an exact phrase) | No R2 change; decided on B4 at R3, where the exact-phrase lead is listed with its alternatives |
| A31 | `faith` | Add Heb 11:1 and Eph 2:8-9 |
| A32 | `men-and-women-in-the-church` anchors one text | Anchor at equal weight Acts 2:17-18, Acts 18:24-26, Rom 16:1-7, 1 Cor 14:33-35, Gal 3:28, 1 Tim 2:11-15, 1 Tim 3:1-7; add `can a woman be a pastor`, `women elders`, `female pastors` (they miss the concept today) as whole-query aliases, not lexicon phrases: as phrases they pulled `what should a pastor do when a woman is abused` away from the justice pack [R]. Fixtures assert all seven in the top eight for every phrasing; the order among them follows the words of the query and the sheet says so plainly |
| A33 | `trinity` | Add 2 Cor 13:14, Matt 3:16-17. Not 1 John 5:7 (WEB's verse reads "For there are three who testify"; the Comma is absent) |
| A34 | Named-passage list, debatable ranges, primaries for parallels | Ruled on the draft file `eval/sheets/A34-named-passages.md`, including which names carry `yields: pack`, and the one-word `passage-name` entry `beatitudes` (`oneWord: true`) |
| A35 | Notes for John 7:53-8:11 and Mark 16:9-20 | One neutral sentence each |
| A36 | The four harmful results in P2 item 3 (which pack answers each sentence) and the enemies question (a range alias with parallels, top five printed) | Ruled on the draft file `eval/sheets/A36-harmful-four.md` (guard-accepted targets only; ten-anchor packs or a deny entry) |

**Sheet B, for R3.** Gating: B0 to B7, B9, B10, B12, and any carried A rows. Non-gating: B0a, B8. B1 also carries the ceiling for the sealed `gods` batch and which `gods` design shipped; B4 also decides A30; B7 also records the one-word alias entries.

| Row | Decision | Default |
|---|---|---|
| B0 | Signer; rank-metric reviewer; upload four source snapshots | — |
| B1 | Per collapsed or short trigger (one-token rows, high-frequency two-token rows, every September trigger held back in R2, register rows 12 and 13) and the 33 possessive `gods` rows: `surface` or `bare`, with battery, probe and hold-out evidence and any hold-out loss named | `surface` where a hijack is measured; `bare` where the word is the concept's own and no probe changes; `fear`, `judge`, `gift` have claims both ways and carry no default |
| B2 | Editions: KJV with text, BSB and ASV as phrase indexes | Yes (alternative: drop ASV) |
| B3 | Quotation thresholds, locating and topic frames, the interrogative rule and its word list (recommended: drop `when`), the not-to-lead list and the despair-line rows; any recall target that measures under its bar; whether score should precede in-degree in rule 7 | As measured and drafted |
| B4 | First-result changes from quotation, surface, containment and possessive-`gods` rules (for example `gods gifts and calling are irrevocable` leaves Romans 11:29 for Ephesians 2:8-9 [R]), with the accept lists for the question strata; the added latency (quotation +3.4% mean; concordance worst cases) | Accept after reading the lists |
| B5 | Evidence partition with `commentary`; outcome-level `care`; the `entity` and `quotation` response blocks | Yes |
| B6 | Remaining September engine rulings | As recommended there |
| B7 | The full `query_frames` list (name, topic, locating and abstain kinds), the negator list, the entity determiner list and the two `gods` lists (words before and after which `gods` keeps only its plural reading), printed; which names carry `yields: pack`; the Q18 at-1 bar (75% or higher); the book-name trade (only six one-word names open a book from `research()`; the rest offer a `book` suggestion); book-title names as entity keys, each listed; no entity row for Jesus, God, Christ, Israel | As drafted |
| B8 | Wording of verse notes | One neutral sentence |
| B0a | Concordance early (section 5, option b): ship P4's three methods as their own release ahead of the rest of R3; needs B0, B2, B4's latency line, B9, B10 and B12, shifts every later schema number by one, and adds a signing round | No |
| B9 | G10 at schema 11: total about 136 MiB [P, re-measured by the PR], with per-table budgets for `edition_verses`, each edition index and the word tables | Yes; gates R3 |
| B10 | Reviewer for word forms, spelling pairs, contraction list, `other_numbering`, `verse_notes` (about 14 hours) | Named person; if unsigned, `forms` is withheld at R3 |
| B12 | Amend CLAUDE.md covenant 4 to admit `exactWords` beside the stemming tokenizer, in the words of principle 6 | Amend |

**Sheet R4 (gating except the last row).** Signer, rank-metric reviewer and audit
designee (an audit record for each of the `full` and `core` identities); the pruning
diff, or the decision not to prune; the 72 / 34 / 11 MiB budgets as reviewed data; the
`core` difference list and its mechanically derived not-applicable fixtures; `core`'s
own Q18 threshold and whether it may sit under 90%; that `exact` serves no discovery;
the public `capabilities()` and `unavailable` shapes; that the D1 deployment stays on
`full`; that 0.16.0 opens schema 12 only (the "schema bumps are additive" paragraph of
`docs/COMPATIBILITY.md` is amended); the measured speed of the schema-12 statements
(research p95 19.7 to 22.9 ms against 27.6 to 29.9 ms on schema 9 in prototype [R]);
what `core` returns for an explicit KJV request (`invalid-request` or the reference
with its note, each with the `unavailable` notice); and, non-gating, a Cloudflare
account for a remote smoke import (without it D1
is labelled "tested locally").

---

## 7. Not in this plan

No embeddings or model at query time. No theology scoring. No Nave's or Torrey as a
runtime tier. No verse-by-verse tagging. No copyrighted translation text or index. No
new commentary sources. No coverage-percentage target.

Known gaps this plan does not close, stated so they are not mistaken for done: NIV,
ESV and NLT wording is recognised only where it coincides with an indexed edition; no
scoreboard row measures result clutter below the first three results, engine bundle
size (188 KB today) or on-device cold start; Strong's lookup is P9.

---

## 8. Review log

**Round 1 (Opus 5.5).** Eight reviewers, one per package, each with the repository,
the release database and the audit scripts. All failed their package. Main
corrections: gates that would have turned every run into REJECT; chunked `IN` lists
that corrupt aggregate queries; a phrase-table drop that broke the pipeline
fingerprint; unstorable parallel accounts; a self-graded named-passage target; blanket
surface triggers that lost recall; a book-name rule that misdirected ordinary words;
stems used as word forms; a quotation rule with four unacknowledged regressions and a
biased benchmark; profiles made by deleting tables; D1 treated as able to open a
database file.

**Round 2 (Opus 5.5).** Eight fresh reviewers on revision 2. They verified the core
designs by test (JSON parameters, `BETWEEN` ranges, batched spelling, the lean file,
the dictionary schema, the D1 import, quotation precision) and again failed every
package on narrower gaps, each with a tested fix: gates were not enforced at mint; the
statement bound needed five more measures and parameters needed size caps; range
aliases needed collapsing before ranking; the alias refusal rule and the `lord`
deletion did harm; alias coverage scaling could not reach its target and was replaced
by the name-frame authority rule; surface must be ruled per row; case-exact counting,
contraction-split words and word forms needed their own data and gates; the crisis
override needed a pre-ranking rule; recall targets needed a fair hit rule; the topical
target was unreachable as defined; names needed a real definition; scores depended on
the runtime's logarithm.

**Round 3 (Fable 5.2; Opus 5.5 had reached its weekly limit).** Eight fresh reviewers
on revision 3. Every package failed again, narrowly, and each reviewer reproduced the
package's core claims first. What they found and what revision 4 changed:
- *P0:* mint enforcement still read one gate; G13 passed on main while the crisis
  sentences failed. Now a release-gates manifest, and G13 fails on pending register
  fixtures. Q18 gets absolute bars; Q13's 10% rule false-failed and is unarmed until
  a control leg measures noise.
- *P1:* nothing ran on D1 before R4 although the engine is already on D1 in
  production; the version check had no failure path; the alias importer could not load
  what P2 needs. Now a behavioural open-time probe, a local D1 leg at R1, and the
  importer change in P1.
- *P2:* September's own crisis triggers collapse to `kill`, `giving`, {god, hate} and
  hijack ordinary searches (`thou shalt not kill`, `seven things god hates`). Now
  whole-query aliases in R2 and the short triggers ruled in R3; principle 9 added;
  several sheet rows were empty or wrong and are rewritten.
- *P3 and P6:* tokenizer v2 broke possessive names; the authority rule's quoted score
  was measured on a different rule; the entity rule contradicted two other packages;
  "zero hold-out losses" was unreachable; the faithfulness audit could not legally
  run; `log1p` and `log2` were missed. All rewritten as above.
- *P4:* case-exact could not page within its bounds; the reviews Q1 needs had no
  owner; lists had no bounds. Now a single scan, row B10 with a fallback, and caps.
- *P5:* the two-significant-word condition cut recall by a quarter; the 52-arm
  statement cannot run on D1; a biblical phrase inside a question took over the
  result; coverage was undefined. All four fixed with the reviewer's tested forms.
- *P7:* the Topic Set measured concentrated topics and missed everyday ones; Q9 could
  go green without reach; sensitive defaults were unsafe; bridging had no hijack gate.
  Now a head stratum, reviewer-fixed resolution classes, reject-unless-corroborated,
  Jesse-ruled sensitive rows, and a per-train change list.
- *P8:* the `exact` profile served discovery without the care packs and nothing told
  a consumer a layer was missing. Now `exact` serves no discovery and every profile
  announces what it lacks.

**Round 4 (Fable 5.2).** Eight fresh reviewers on revision 4. **P1 (release 0.14.1)
and P4 (the concordance) passed**, each after re-running the package's numbers; their
remaining notes are folded into this revision. Six packages failed narrowly, each with
a tested fix of a sentence or a paragraph:
- *P0:* the pending-crisis-fixture rule would have blocked R1's own mint (moved to the
  R2 branch); the manifest rejected G3's standing pending debt; Q18 was already green
  on fixture-derived queries with no battery query scoreable (now an independently
  judged set and J17).
- *P2:* holding back six triggers was not enough; the class is every new trigger of
  two tokens or fewer (50 of 79 probes still moved). Now a rule with generated probe
  lists; two register rows that contradicted it are pulled out; a related-theme edge
  is deleted so three bereavement fixtures pass.
- *P3 and P6:* possessive `gods` rows broke under tokenizer v2; the tie rule sent
  famous names back to wrong verses (now `yields: pack` data); stemming exact-phrase
  evidence mislabelled verses (phrase evidence stays verbatim); the confidence rule
  contradicted itself.
- *P5:* dropping a condition let an all-stopword run answer `how can i be saved` with
  Luke 1:18; `what is the kingdom of god` still took Luke 13:18; the not-found notice
  fired on topic searches. All three fixed and re-measured.
- *P7:* one-word bridges gave no reach under the phrasings people type (now topic
  frames, graded in Q9); Q9's bars had no floor wording; the `entity` block had no
  owning release (now P3).
- *P8:* `themes()` returns an array and cannot carry a notice (now `capabilities()`);
  the production D1 deployment needs a `full` D1 asset (added, tested).

**Round 5 (Fable 5.2).** Six fresh reviewers on revision 5, one per package still
open. **P8 (compact schema, profiles, embedding kit) passed**, with every size and D1
figure reproduced. Five failed on one or two defects each, all with tested fixes now in
this revision:
- *P0:* a Q18 miss would have blocked the R3 mint while its remedy came after R3 (now
  a ratchet; only crisis top-1 blocks); the "held-out" half was sampled from a list
  every author reads (now written fresh and sealed with a CI secret).
- *P2:* generated probe lists were often empty, so short triggers passed vacuously (35
  of 80 hand probes still moved). Now no new trigger of two tokens or fewer ships in
  R2 at all; with that, every September crisis fixture passes and nothing else moves.
- *P3:* G22's non-pair rule could not deliver Q8 (now: same concept set on every pair,
  overlap only where phrase evidence is identical); typed `gods children` missed rows
  written with `god` (now read both ways).
- *P5:* a five-word run that is only the question's own opening still took over (`what
  is the way of salvation` → Ecclesiastes 11:5); the not-found notice fired for true
  short quotes. One sentence each.
- *P7:* the 60% paraphrase target rested on a mechanism the plan forbids (now stated
  honestly at 27%, with reviewed variants as the transfer mechanism); `abstain` gets a
  bar and a mechanism.

**Round 6 (Fable 5.2).** Five fresh reviewers on revision 6. **P5 (quotations)
passed**: both fixes verified on new question sets, figures reproduced on a second
seed. Four failed narrowly, each on one point with a tested fix now in this revision:
- *P0:* Q18 could go green on the engine's own trigger strings, since 83% of the
  battery is a fixture query or a lexicon, label or alias string (now: the bars bind
  on the sealed half alone, and the open half caps all such queries at 25%).
- *P2:* the blanket hold had been measured on 27 rows only; applied to all of Phase A
  it left 27 one-word fixture queries with no trigger (now one-word whole-query
  aliases, tested), and the importer guard would have rejected the R2 aliases at R3.
- *P3:* reading every typed `gods` as `god` sent idolatry phrases to packs about the
  true God (`fear other gods` → "The fear of the LORD"). Now conditional on the next
  word; plural gains fall to zero and every possessive still resolves.
- *P7:* the gate refused variants equal to a held-out paraphrase, which cancels the
  only mechanism that transfers; and `abstain` had no mechanism that works on its own
  example (now an `abstain` phrase kind in `query_frames`).

**Round 7 (Fable 5.2).** Four fresh reviewers on revision 7. **P0 (scoreboard and
harness) and P2 (data train) passed.** The P2 reviewer composed all of September
Phase A under the hold and corrected one figure, now in the text: about 17 fixture
queries, not two, cannot be fully served by aliases in R2 and are split or moved to
R3 by a stated rule. Two packages failed narrowly, with tested fixes now in this
revision:
- *P3:* the `gods` follower list only worked when nothing else followed the idolatry
  phrase (`seeking other gods for help` → "Seeking God"), and its fixtures were inert.
  Now two reviewed lists (the word before and the word after), measured on 2,610
  windows where the rule is live: 45 sense-inverted leads fall to 12, from three
  verses, each fixtured or ruled.
- *P7:* the abstain bar was graded only on the string its phrase was copied from, and
  rephrasings escaped (`mixed race marriage`, `slavery and racism`). Now stem-set
  matching, several phrases per topic, care concepts exempt, and sealed paraphrases
  that the author never sees.

**Round 8 (Fable 5.2).** Two fresh reviewers on revision 8. **P3/P6 (ranking integrity
and labels) and P7 (breadth) passed**, so every package has now passed its own
independent review. Both reviewers reproduced every printed figure and both said
plainly that they were "not objecting rather than impressed". Their main notes are
folded into this revision: the `gods` lists were partly fitted to the sample they
were tuned on (3 of 102 fresh queries still mislead, 18 of 40 adversarial ones), so
the lists become artifact data and get a sealed test set; care-led sensitive topics
are classed to their care concept and never abstained; and the abstain rule's reach
on rephrasings is stated as measured (58% to 65%), with Jesse setting its floor.

**Whole-plan review (Fable 5.2).** One fresh reviewer read revision 9 end to end. It
found no covenant breach and reproduced every figure it re-ran, and failed the plan
narrowly on three contradictions between sections, all fixed here: R3 had no size
budget and would have failed G10 (now Sheet B9); the R1 importer rule refused one R2
row (`beatitudes`); and the `createEngine` statement count did not add up across
packages (now a fixed, enumerated budget of 12). Its wider judgment is recorded
because it is right: the plan is honest and well measured but heavy, it asks a sole
maintainer for more rulings and distinct reviewers than it had admitted, and A+ is
unlikely on its own evidence for Q9 and Q18. Section 1 and section 5 now say all
three outright, offer two ways to ship value sooner, add the one audit-named harmful
result the plan had dropped, and put a simpler `gods` design ahead of the fitted
lists.

**Second whole-plan review (Fable 5.2).** A second fresh reviewer confirmed the three
fixes (it ran the one-statement schema probe on the release database: 92 rows, no
binds) and failed revision 10 narrowly on the two "ship sooner" options, which had
been added with a default of yes and without being traced through the plan. Crisis
first contradicted R1's "same answers" promise; concordance early needed six sheet
rows, a schema number and a fifth release, not three rows. Both are now options with
their consequences written out, and concordance early defaults to no. It also asked
that the plan say what it means if an AI session fills the blind reviewer roles; Sheet
P0-2 now says so.

**Third whole-plan review (Fable 5.2).** A third fresh reviewer **passed the plan as a
whole** ("not objecting rather than impressed"), with no covenant breach, undefined
gate or sheet row, or impossible ordering. Its notes are folded into this final text:
the enemies question is served with parallel passages so the harmful verse leaves the
top three (tested), the crisis-first option names all its gating rows, and the
production D1 consumer is told what it gets between R3 and R4 (below).

**Known limit between R3 and R4.** The SQL emitter that populates edition indexes on
D1 is P8 work, so a D1 consumer running 0.15.0 has no BSB or ASV quotation matching
until R4; the capability is probed and nothing throws.
