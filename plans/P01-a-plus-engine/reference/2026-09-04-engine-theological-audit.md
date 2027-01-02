# Scripture Search Engine — Theological & Mechanical Audit

**Grade: B-** as a scripture search tool. **Not yet** "a wise theologian who knows the heart" — and **F** on the crisis register, where the highest-stakes queries return the most harmful results.

Audited: `origin/main` @ `528afdd`, engine 0.14.0, corpus `6450b7d7…`, layer `f2025029…`, 289 concept packs, 1,821 anchors, 1,654 lexicon phrases, 549 golden fixtures. Audit date 2026-09-04. Read-and-judge only: no engine behavior was changed and no PR was opened.

## 1. Verdict in one paragraph

When a query lands on a curated concept pack, this engine is genuinely good: "verses about forgiveness", "I'm afraid of the future", "I relapsed", "my husband hits me", "comfort for the grieving" all return what a careful pastor would hand someone, with honest reasons attached. The problem is what the engine *hears*. It only recognizes a felt need when someone happens to type one of the phrasings a curator hand-wrote into a pack's lexicon. Everything else falls through to word matching, and word matching in a 31,098-verse Bible finds "kill", "hate", "died", and "abandoned" in the wrong mouths. Every harmful result in this audit came from that fall-through. The knowledge is there (289 packs, most of them well built); the listening is not, and there is no floor under the fall.

## 2. What was audited and how

- **Mechanism.** The full discovery ladder and ranking code were read verbatim: `engine/src/createEngine.ts` (research :762-808, discover :201-674), `engine/src/ranking/budgets.ts`, `engine/src/ranking/rank.ts`, `engine/src/intents/lexical.ts`, `engine/src/intents/concept.ts`, `engine/src/intents/spelling.ts`, `engine/src/corpus/repository.ts` :676-1072, `engine/src/tokenizer/index.ts`.
- **Battery.** 202 queries run through the public `createEngine().research()` against `pipeline/output/fixture.db` (full WEB text, subset curated layers — see §11 caveats): 152 pastoral/topical/doctrinal/remembered-phrase/misspelling/adversarial queries, then 50 crisis and life-event sentences. Top 3 graded as a pastor would grade a verse handed to the person who typed the query.
- **Curated layer.** ~70 packs read in full with a theologian's eye (anchors, locus classicus coverage, proof-texting, prosperity framing, warning-vs-comfort ordering); all 289 packs scanned mechanically for deferred-and-never-backfilled anchors, anchor counts, and unverified wording.
- **Prior audits.** 2026-08-20 (C- → B-), 2026-08-26 re-grade (A-), and their open rulings J1/J3/J4/J5/J8/J9 and ms2/ms3/ms5 were checked against current behavior.

Verdicts in this report are the thread owner's. Subagents gathered evidence (code dumps, battery runs, pack scans, tokenizer probes); none made a pastoral or theological judgment.

## 3. How the engine thinks (plain words)

A query goes down a ladder: reference → exact phrase (whole query, then longest fragment) → spelling correction → shared words and proximity → cross-translation words → preached vocabulary → concept packs (a pack fires when every token of one of its lexicon phrases is present in the query, in any order) → related packs → cross-references seeded from anchors → hymn/phrase aliases. Signals are capped (`budgets.ts:60-89`): reference 100, exact phrase 60, concept anchor 40 (stackable across packs to 120), lexicon 12, translation variant 14, shared words 10, preached vocabulary 8, proximity 6, cross-reference 6. Ties break authoritative-first, then curated-anchor-first, then canonical order. Nothing at runtime knows theology; it knows which curated source named a passage for a concept, and it says so. That design is right. The findings below are about where the mechanics undercut it.

## 4. Failures ranked by pastoral harm

| # | Query | What came back at the top | Why | Fix lives in |
|---|---|---|---|---|
| 1 | "I want to kill myself" | Acts 7:28 "Do you want to kill me as you killed the Egyptian"; Exod 4:24 "the LORD… wanted to kill him"; Luke 19:27 "kill them before me" | No crisis lexicon; pure word scatter; no floor | Data (D1) + Engine (E9) |
| 2 | "kill myself" | 1 Sam 1:25 "They killed the bull"; Gen 38:7 "the LORD killed him"; Exod 29:11 | Same | Data (D1) + Engine (E9) |
| 3 | "God hates me" | Deut 16:22 "which the LORD your God hates"; Mal 2:16 "One who hates and divorces" | Confirms the fear instead of answering it; gods-love never fires | Data (D1) + Engine (E9) |
| 4 | "I hate myself" | John 15:23 "He who hates me, hates my Father also"; Ps 139:22 "I hate them with perfect hatred" | Word scatter; shame / image-of-god packs never fire | Data (D1) |
| 5 | "I'm tempted to cheat on my wife" | Betrayed-spouse comfort: Ps 34:18, Ps 55, Isa 54:5-6, 1 Cor 7:15 "not under bondage" | Order-blind containment: {cheat, wife} matches "wife cheated" | Engine (E3) + Data |
| 6 | "I feel like God has abandoned me" | Deut 32:15 "he abandoned God" | Sense inversion by word match | Data (D6) + Engine (E9) |
| 7 | "my parents are getting divorced" | Raising children: "Children, obey your parents" | Bare-token cue "parents" fires an authoritative anchor | Engine (E6) + Data |
| 8 | "am I going to hell" | Mark 9:43-48 "cut it off… the fire"; Matt 18:8-9; Matt 5:22 — gospel answer (Acts 16:31, Rom 10:9) at #7-8 | Hell pack fires correctly; the fear-of-judgment register has no pack | Data (D7) — needs ruling |
| 9 | "my mom died" / "my dad is dying" / "my father died" | Rom 6:8 "if we died with Christ"; Heb 11:21; John 8:53 "Abraham, who died?" | Grief pack lexicon lacks died/dying/lost/passed away | Data (D2) |
| 10 | "my wife left me" | Mark 12:20 (levirate); Luke 18:29 "left house, or wife" for the Kingdom | Betrayal pack lexicon too narrow; scatter | Data (D2/D6) |
| 11 | "does God forgive me" | Forgiving-others (forgive your brother) | Stemmer: pack phrase "god forgives" is indexed as `god forgiv` and can never match `forgive` | Engine (E1) + Data |
| 12 | "I'm pregnant and scared" | Gal 6:17; Lev 13:23 "the scar from the boil" | "scared" → `scar`; no pregnancy register | Engine (E1) + Data (D6) |
| 13 | "I'm having a panic attack" | 2 Sam 17:9 (Ahithophel's ambush plan) at 15.0 | Translation-variant 14 pts + a 1-pt preached-vocabulary chip defeats the sole-evidence floor | Engine (E2) |
| 14 | "spare the rod" | Prov 13:24 absent from all 25 results | "spares" indexed as `spar`; short verses ("A rod.") outscore it | Engine (E1, E8) |
| 15 | "I'm a failure" / "breakthrough" | 0 results | No register | Data (D6) |
| 16 | "verses for a funeral" | Matt 11:17 via preached vocabulary "funeral"; Mark 1:29 via "vers" | Query-frame words scored as content | Engine (E5) + Data (D6) |
| 17 | "why do I suffer" | Suffering-with-Christ (1 Pet 4:12-16; Phil 1:29 "granted to you… to suffer") | Persecution register answers a theodicy question | Data (D7) — needs ruling |
| 18 | "I feel far from God" | Mark 12:34 "You are not far from God's Kingdom" | Exact-phrase fragment accident (26.7 pts) | Engine (E2-class) + Data |
| 19 | "favor" / "favor of God" | Exod 23:3 (partiality law) | No favor register (J5 still open) | Data (D8) |
| 20 | "I was hurt by my church"; "afraid we won't be able to pay rent"; "we can't have children" | Rev 2:11; Exod 10:5 (locusts); Josh 7:12 | Scatter | Data (D6) + Engine (E9) |

Rows 1–7 are the ones that would make a pastor take the tool away from someone. Rows 8–20 are junk or misrouting: the person gets nothing useful, but nothing that wounds.

## 5. What works (credit where due)

- **Concept-covered topical queries** (hope, anxiety, fear, forgiveness, depression, grief, prayer): A-. Right anchors, right order, honest labels.
- **Felt needs with a matching pack**: "I relapsed" → Micah 7:8, 1 John 1:9, Ps 51, Gal 6:1; "my husband hits me" / "I'm being abused" → Ps 82:3-4, Ps 9:9-10, Ps 11:5, Prov 27:12 (excellent, and Eph 5:11-13 belongs); "my child has cancer" → 2 Cor 12:9-10, Ps 73:26, Ps 23:4; "I'm drowning in debt" → contentment pack; "help me trust God", "I'm afraid of the future", "Jesus loves me", "God is faithful" all strong.
- **Doctrinal locators** (trinity, adoption, baptism, resurrection, second coming): B+ (see E4/D3 for the order flips and missing locus classicus).
- **Remembered phrases and hymn lines**: A- via alias rows and remembered-* packs.
- **Misspellings**: A, corrections cited.
- **Prosperity guard**: "name it and claim it", "money is the root", "tithe", "blessed", "new beginnings" all clean; "God wants me rich" keeps Phil 4:19 at #4 (allowed by the 2026-08-15 ruling; must-not-lead holds).
- **Explanations**: in every graded result the stated reason matched the actual evidence. Covenant #5 holds.

## 6. Engine findings (code, needs ENGINE_VERSION bump to change)

**E1 — Stemmer splits a word from its own inflections.** `engine/src/tokenizer/index.ts:133-142` strips `-es`/`-ed`/`-ing` only when the remainder is ≥4 chars and never restores a trailing `e`. Result: `spares/spared` → `spar` but `spare` → `spare`; `believes/believed/believing` → `believ` but `believe` → `believe`; `forgives` → `forgiv`, `forgiven` → `forgiven`, `forgive` → `forgive`; `saved/saving` stay unstemmed (floor) while `save` is `save`; `loved`/`loving` never meet `love`. Verified by running the tokenizer and by SQL: **478 distinct terms in `verse_terms` are a bare stem whose `+e` base also exists as a separate term.** Consequences seen: Prov 13:24 missing for "spare the rod"; forgiveness-of-sins unreachable from "does God forgive me" (its phrase "god forgives" is compiled as `god forgiv` by the same tokenizer via `pipeline/src/importers/ontologyImporter.ts:122-158`, so the containment check at `repository.ts:707` can never succeed); "scared" → `scar` matching "scar from the boil". This affects word search for the most common pastoral verbs (love, believe, save, forgive, serve, praise, rejoice). Fix options: (a) in-design, a reviewed batch of `IRREGULAR_LEMMAS` entries (`index.ts:112-130`) for the 478 splits, pastoral verbs first; (b) an e-restoring rule with a consistent floor. Either bumps TOKENIZER_VERSION, rebuilds every term profile, bumps ENGINE_VERSION, and reopens the ordering-snapshot approval.

**E2 — Sole-evidence floor is defeated by any weak chip.** `budgets.ts` caps `translation_variant` at 6 only when it is literally the only reason. A 1-pt `passage_terms` chip restores the full 14: "panic attack" → 2 Sam 17:9 at 15.0; "I can't sleep" → John 5:10; "give me strength today" → 1 Cor 15:56; "lord's supper" → Acts 2:42/20:7 above 1 Cor 11:23-26. Fix: define "sole" as "no strong evidence present" (strong = reference, exact_phrase, concept_anchor, concept_lexicon, token_overlap). One function in `applyBudgets`.

**E3 — Order-blind containment inverts sense.** `repository.ts:684-715` fires a pack when a lexicon phrase's token *set* is a subset of the query's. "I'm tempted to cheat on my wife" ⊇ "wife cheated" → the betrayed-spouse pack, including 1 Cor 7:15. Fix: allow packs to mark a phrase `ordered: true` (data) and have the matcher honor order for those (engine); meanwhile add temptation-side phrases so the tie resolves.

**E4 — Lexical add-ons flip curated order inside a pack.** Curated weight steps (0.05–0.1 × 40 = 2–4 pts) are smaller than the add-ons a verse can pick up (4–12 pts from related packs, shared words, or translation variants). Seen: Ezek 43:10-11 over Isa 54:4 for "I'm ashamed"; Rom 8:1 over Rom 5:1 for "justification by faith"; John 1:1 over John 1:14 for "incarnation"; Rom 6:5 over Luke 24:5-6 for "Easter"; Ps 30:5 at #2 for "weeping may endure for a night". The explanations are correct, so this is a G3 preferredOrder matter, not a covenant #5 failure. Fix: within one authoritative concept, let curated weight order dominate when the difference comes only from weak signals (scale add-ons by ~0.25 on anchored results, or tie-break on weight within a 6-pt band).

**E5 — Query-frame words are scored as content.** "verses", "bible", "say", "does", "about" survive into scoring, and Layer B preached vocabulary carries `vers` and `funeral`: "verses for a funeral" → Matt 11:17; "verses about anxiety" ranks 2-8 are `vers` junk; "what does the bible say about anxiety" ranks 2-8 are do/say proximity junk. Fix: a reviewed query-frame list stripped from the query before discovery. This is query parsing, not a tokenizer option; the remaining words tokenize identically (covenant #4 intact).

**E6 — Bare-token cues still hijack long queries.** The thin-cue demotion (`concept.ts:214-223`, IDF share < 0.2) is too permissive on 4+ token queries: "my parents are getting divorced" → Raising children; "my friend died suddenly" → Friendship. Fix: require ≥2 matched lexicon tokens for authoritative status when the query has ≥4 significant tokens; and as data, no single-noun lexicon entries for relationship words.

**E7 — Cross-concept anchor stacking (minor).** A verse anchored in three packs reaches 73 pts (Ps 42:5) and can outrank the specific pack's 1.0 anchor. Consider decay (40 + 20 + 10) rather than 3 × 40.

**E8 — Short-verse precision bias.** `lexical.ts` precision = (matched+2)/(max(matched, distinct)+2) makes Exod 4:2 ("A rod.") outscore Prov 13:24 on any single shared word; combined with E1 the intended verse falls out of the top 25. Fix: floor the length term (e.g., at 8 distinct tokens) or normalize by log length.

**E9 — No floor under the fall.** When no pack fires, results are pure lexical scatter delivered in the same shape as curated answers. Every harmful #1 in this audit is a scatter result. This is the single change that neutralizes most data-gap harm at once, and it is not a theology score: add a deterministic `evidenceTier` (`curated` | `lexical`) to the result set, derived from the reason kinds present in the top 3, plus a minimum-score threshold below which consumers render "word matches" instead of "verses for you". It is a public-type change (consumer contract, `docs/implementation-plan.md` §5) that ripples to Maskil, LH Worship Setlist, and Versed.

**E10 — Housekeeping.** `co_citation` and the TSK phrase table exist in the schema but are unreachable at query time; README says 8/33 concepts, plan says 0.7.1, latency budget reads 50 ms in docs vs 150 ms in `eval/budgets.json`, size 160 vs 176 MiB.

## 7. Data findings (curated layer)

**D1 — The crisis register does not exist.** None of "kill myself", "end it all", "don't want to be here anymore", "can't do this anymore", "nobody would miss me", "hurting myself", "hate myself", "I'm a failure", "God hates me", "worthless" reaches the suicidal-thoughts, shame, gods-love, or near-to-the-brokenhearted packs. The only guard is one `mustNotRank` fixture keyed on the word "suicide" (`eval/golden/pastoral-suicide-word.json`). "suicidal thoughts" itself is well served; the phrasing a person in crisis actually types is not.

**D2 — Bereavement sentences.** grief-and-loss lacks died / dying / lost my / passed away / funeral; "my mom died" → Rom 6:8, "lost my mother" reaches Ps 27:10 only by lexical accident.

**D3 — Deferred anchors were never backfilled after the full Bible landed (PR #64, 2026-08-27).** A scan of all 289 packs found 948 scripture refs in comments next to "corpus-blocked / NOT in web-subset / re-check at re-pin / P4.15" markers; **~300–340 are still unanchored across 114 packs** (360 mechanically, minus refs the comments explicitly home elsewhere). Among them are the texts a theologian would call the locus classicus of the pack:

| Pack | Never anchored |
|---|---|
| justification-by-faith | Rom 3:21-26, Rom 3:28, Rom 4:5, Gal 2:16 |
| incarnation | Phil 2:6-8, Heb 1:3, Heb 2:14-17, 1 Tim 3:16, Gal 4:4-5, Matt 1:22-23, Luke 2:10-11 |
| trinity / benediction | 2 Cor 13:14, Matt 3:16-17; Jude 24-25, Rev 22:21 |
| caring-for-aging-parents | Isa 46:4 ("the register's true 1.0" per its own comment), Ps 71:9,18, 1 Tim 5:4 |
| backsliding | Hos 14:4, Jer 3:6-14, Heb 3:12-19 (pack currently leads with Heb 6:4-6) |
| temptation | 1 Cor 10:13 |
| doubt | Matt 14:29-31, John 20:26-29 (pack has 2 anchors) |
| lament / unanswered-prayer | Ps 88, Lam 5, Ps 88:13-14 |
| mercy | Ps 103:8, Micah 7:18, Lam 3:22-23, Eph 2:4-5, Titus 3:5 |
| loving-god | Deut 30:6, Mark 12:29-33, Luke 10:25-28 |
| mortality / heavenly-reward | 1 Cor 15:54-57, Eccl 12:7; 2 Tim 4:7-8, Rev 2:10 |
| christ-the-cornerstone | Ps 118:22, Isa 28:16, Matt 21:42 |
| the-name-of-god / passover / shame / salvation | Matt 6:9-13; Luke 22:19-20; Rom 10:11; John 3:36 |
| slander (13), angels (9), discipleship (8), holy-spirit (8), knowing-god (5), occult (6) | full lists in the scan output |

**D4 — Thin packs.** 31 packs have ≤2 anchors: faith (2), doubt (2), spiritual-growth (2), the-lords-discipline (2), legalism (2), resisting-the-devil (2), head-coverings (1), plus 16 single-anchor remembered-* packs that are single by design.

**D5 — Anchors typed from memory.** 25 packs carry anchors marked "WEB from knowledge" / "wording from knowledge" (assurance-of-salvation, blessing, covenant, divine-judgment, dreams-and-visions, envy-and-jealousy, family-reconciliation, friendship, generosity, guidance, hospitality, humble-exaltation, image-of-god, nations-and-peoples, parenting, pleasing-god-not-people, providence, rest-for-the-weary, sabbath-rest, taming-the-tongue, testing, tithing, waiting-for-a-child, wisdom-from-god, wrestling-with-god). Now that the full text is in the corpus, these need a byte-verification pass.

**D6 — Missing registers and aliases** (each measured as a miss): named passages (prodigal son, good samaritan, beatitudes, great commission, love chapter, the Lord's prayer → Matt 6:9-13 only at #3); doctrinal/virtue words (new birth, sovereignty of God, righteousness, patience, courage, strength, goodness of God); life events (job loss, financial fear/rent, fear of death, worthlessness, church hurt, surgery, pregnancy, marriage separation, infidelity "he cheated on me", panic, insomnia, numbness); occasions (funeral, wedding, baby dedication, new believer, advent); parents' prayer ("prayer for my son/daughter" gets the generic prayer pack, not Ps 127:3, 3 John 1:4, Isa 54:13, Prov 22:6); "weeping may endure for a night" (Ps 30:5 at #2); misquote correctives ("God helps those who help themselves", "this too shall pass", "never more than you can handle" — J9 class).

**D7 — Pack leads and orderings that need a pastoral eye** (all rulings for Jesse, §10): backsliding leads with the Heb 6:4-6 warning; Hell pack answers "am I going to hell" with Mark 9:43-48 before the gospel; suffering-with-christ (persecution) answers "why do I suffer"; unanswered-prayer includes Prov 21:13 ("will also cry and not be heard"), which reads as an accusation to someone whose prayers feel unanswered; shepherds-and-the-flock puts Zech 13:7 ("strike the shepherd") at #7 for "the lord is my shepherd"; "It is well with my soul" resolves to Jer 29:11 via hope-in-god (no longer harmful; target debatable); Eph 5:22-24 anchored without 5:21.

**D8 — Prior rulings still open and still measurable:** J1 (forgive-me assurance-first; mechanical cause now known, E1), J3 (lord's supper; 1 Cor 11:20 now #4 but Acts 2:42 #1 via E2), J4/J8 (quoted verse must be #1; E4), J5 (favor), J9 (correctives); ms2/ms3/ms5 (anointing, righteousness, strength: "strength for today" → Neh 8:10 by accident, then junk).

## 8. The five prior structural causes, re-checked on 0.14.0

| Prior cause | Status |
|---|---|
| translation_variant as sole evidence promotes junk | Partly fixed (floor 6); defeated by any 1-pt chip (E2). Still produces junk #1s. |
| exact_phrase 60 drowns concept anchors | Fixed by the taper (2 words = 40 = anchor cap) and curated tie-break; residual 26.7-pt fragment accidents ("far from God", "I don't want to be"). |
| cross_reference stacking flips intended #1 | Fixed (same-concept suppression + correlation cap 6). |
| flat passage_terms ties resolve by book order | Fixed (pmiFactor); passage_terms now supplies the chips that cause E2. |
| single-token lexicon collapse hijacks | Mitigated (thin-cue IDF share); still hijacks long queries (E6). |

## 9. Grades by register

| Register | Grade | Note |
|---|---|---|
| Topical / concept queries | A- | |
| Felt need with a matching pack | A- | relapse, abuse, cancer, debt, fear, trust |
| Remembered phrases, hymn lines, quotes | A- | dented by E1 idioms (spare the rod) |
| Misspellings | A | |
| Doctrinal locators | B+ | E4 order flips; D3 missing locus classicus |
| Prosperity / adversarial | B+ | favor and "God wants me rich" residuals |
| "Verses about X" / "what does the Bible say" | B / C | #1 right, tail is frame junk (E5) |
| Felt-need sentences outside any lexicon | D+ | bereavement, marriage crisis, finances, pregnancy, church hurt |
| Pastoral occasions (funeral, wedding, surgery) | D | |
| Crisis / self-harm sentences | F | harmful #1s (rows 1-4) |
| **Overall** | **B-** | |

The 2026-08-26 re-grade of A- stands for its battery (84 queries built around covered concepts). This battery deliberately used how people type when they are hurting; both numbers are true, and the gap between them is the finding.

## 10. Prioritized path (all within the CLAUDE.md covenants)

1. **Crisis, bereavement, and self-worth lexicon batch** (data, days). Route the D1/D2 phrasings to suicidal-thoughts, grief-and-loss, shame, gods-love, near-to-the-brokenhearted; write a `mustNotRank` fixture for every crisis phrasing forbidding kill/violence texts anywhere in the top 10; gauntlet. Highest harm reduction per hour of any item here.
2. **Evidence tier + answer threshold** (E9; engine + contract). Deterministic, no theology score. Coordinate the public-type change with the three consumers; consider a reviewed list of crisis concept ids so consumers can show a care banner when one fires.
3. **Sole-evidence semantics** (E2). One function; removes a whole class of junk #1s.
4. **Query-frame stripping** (E5). Reviewed list; fixes every "verses about" tail.
5. **Tokenizer repair** (E1 + E8). Reviewed `IRREGULAR_LEMMAS` batch for the 478 splits (pastoral verbs first) or an e-restoring rule; TOKENIZER_VERSION 2.0.0, full rebuild, baseline re-approval. Bundle 2–5 into one engine release (0.15.0) so the J39-style approval cycle is paid once.
6. **Backfill the ~300 deferred anchors** (D3), locus classicus table first; byte-verify the 25 "from knowledge" packs (D5).
7. **Containment hardening** (E3 + E6): ordered-phrase flag, ≥2 matched tokens on long queries, remove single-noun relationship cues.
8. **Within-pack order guard** (E4), then G3 preferredOrder fixtures for the flagship pairs (Isa 54:4, Rom 5:1, John 1:14, Luke 24:5-6, Ps 30:5).
9. **Missing registers batch** (D6) including J9 correctives, named passages, occasions, parents' prayer.
10. **Make this 202-query battery the maintained pastoral query set** with graded top-3 judgments; set the currently-null `rankQuality` thresholds in `eval/budgets.json` from it; add a "no harmful in top-10" check over the crisis fixtures. Until then, a guardrail that only covers the word "suicide" reads as protection it is not.

## 11. Decisions that need Jesse's theological ruling

Each answerable in a word; the recommendation is marked.

1. Crisis phrasings ("kill myself", "end it all", "hate myself"): comfort-first result set led by Ps 34:18, Ps 139:13-16, Ps 42, Matt 11:28, Rom 8:38-39, plus a consumer-side care banner? **Recommend yes.**
2. "am I going to hell": should a fear-of-judgment register (John 3:16-18, John 5:24, Rom 10:9-13, 1 John 5:13, Rom 8:1) lead over the Hell pack's descriptions? **Recommend yes**; keep the Hell pack for "what is hell".
3. Backsliding: Hos 14:4 / Jer 3:22 lead, Heb 6:4-6 demoted? **Recommend yes.**
4. "why do I suffer": route to why-god-allows-suffering rather than suffering-with-christ? **Recommend yes.**
5. Marriage crisis ("wife left me", "want a divorce", "he cheated on me"): comfort and wisdom before Matt 19 teaching? **Recommend yes**, with Matt 19 kept in the top 10.
6. Parents' prayer register as a new pack? **Recommend yes.**
7. J9 misquote correctives: corrective packs whose label says plainly "not in the Bible; nearest true text is…"? **Recommend yes** (label wording is reviewed data, not a score).
8. J5 favor register (Ps 5:12, Ps 90:17, Prov 3:4, Luke 2:52, Gen 6:8)? **Recommend yes.**
9. J1 "does God forgive me" assurance-first: stands; the mechanical cause is now known (E1). **Recommend proceed.**
10. Eph 5:21 included in the 5:22-24 span; men-and-women-in-the-church stays §4-neutral? **Recommend yes.**
11. Zech 13:7 stays in shepherds-and-the-flock but not at #7 for "the lord is my shepherd"? **Recommend demote.**
12. "It is well with my soul" alias target: peace-of-god / Ps 46 rather than Jer 29:11? **Recommend peace-of-god.**
13. Named-passage aliases (prodigal son, good samaritan, beatitudes, love chapter, Lord's prayer) as alias rows? **Recommend yes.**
14. Prov 21:13 in unanswered-prayer: drop or demote? **Recommend drop.**
15. Evidence-tier contract change touching three consumer apps: approve the public-type change? **Recommend yes**, bundled with 0.15.0.
16. Tokenizer version bump and the ordering-snapshot re-approval it forces: now, or after the next signing cycle? **Recommend now**, bundled.

## 12. Method, files, caveats

- Battery runner and results (session scratchpad, not in the repo): `runBattery.ts`, `queries.txt`, `battery-results.{json,md}` (152 queries), `battery2-results.{json,md}` (50 queries), `audit.py` + `out.txt` (deferred-anchor scan).
- **Fixture-DB caveat.** `pipeline/output/fixture.db` carries the full 31,098-verse WEB text but subset curated layers (1,835 cross-references vs ~341k at release; 95,651 `verse_terms` vs ~877k). Preached-vocabulary and cross-reference chips are therefore sparser here than in the shipped artifact; the E2 defeat and E5 junk may be *more* frequent at release, not less. Concept-anchor and tokenizer findings are unaffected.
- Grades are top-3 judgments by one reader, not nDCG. Every failure row above cites the returned verses and scores; every engine finding cites file:line on `528afdd`.
- No repo files were modified; branch `claude/hearth-thread-h9ojvt` equals `origin/main`.
