# P01 critic ledger

Plan revision 1. Architect: Claude Fable 5.2 (session of 2026-12-20). Critics: Claude
Opus 5.5, each a fresh subagent with no view of the writing. This harness cannot resume a
subagent, so each round uses a new critic that is given the item's history from this
ledger (the skill's fallback). Scouts: Claude Sonnet (three mapping runs, facts in
`RESEARCH.md`).

Tiers and round limits: High 8, Normal 5.

Format per round: item, round, critic, commit reviewed, verdict, defects (ID, lens,
severity, outcome), scores.

## Round 1 (commit de62012, plan rev 1 draft a)

All critics Claude Opus 5.5, fresh subagents. Scores are in lens order: intent,
code truth, no regression, security, executability, system strength. Every defect below
was accepted (none contested) and is addressed in draft b; "→" gives the fix.

### Item 1 (Normal) · critic a4b75a0d · NOT PASS · 5/5/5/10/7/5
- D1 blocker: G13 as "union of deny lists over a fixed top 10" fails on main today and overturns two reviewed pairings (Philippians 4:19 for `riches`; John 14:13 below the window). → each fixture is checked against its own deny list and window; proof that G13 is green on main's corpus and the release before merge.
- D2 blocker: a required `not-applicable` gate makes the verdict REJECT, so G14 would block every release until Item 9. → G14 is `optional-advisory` until Item 9 flips it; test.
- D3 major: 1.1's proof is circular with Item 4. → seeded unit fixtures; real pass moves to 4.1; merge target stated.
- D4 major: "verdict unchanged" is trivially true on a rejecting main. → assert the set of rejecting gates.
- D5 major: no protocol exists for demand thresholds. → baseline file, approval bound to the list hash, structural refusals.
- D6 major: plain held-out files can leak into triggers. → lint refusing equal rows; held-out never a PASS proof.
- D7 major: three backfilled fixtures fit no register; `hijack` starts empty. → fourth register; empty register is a finding line.
- D8, D9 minor: field timing; roster location. → fixed.

### Item 2 (High) · critic a7f127b3 · NOT PASS · 7/7/7/10/7/7
- D1 major: G2's determinism run never touches the database; the 1,160 battery is not in `eval/`. → a row-order eval test with a reversing port over a committed list.
- D2 major: input caps and control-character handling change output but have no parity exception. → three exception classes by rule; fuzz mix specified.
- D3 major: which commit is "0.14.1" when Item 3 also changes engine code. → one release commit bumps the version after Items 2 and 3; `'10'` moves to Item 3.
- D4 major: ±10% latency on one run is noise. → interleaved A/B method.
- D5 major: `createEngine` budget of 12 unasserted. → added to 2.2.
- D6 to D8 minor: gitignored proof path; Maskil's cache keys on the meta statement text; PR #82's CI is red. → fixed.

### Item 3 (High) · critic ac382a3a · NOT PASS · 7/9/7/10/7/7
- D1 major: the Cloudflare D1 plan check was dropped while Maskil may pin Release A. → local D1 leg restored here.
- D2 major: the six indexes are unnamed; the plan check is half empty. → plan-identity diff per statement; no-scan rule on every large table; latency line.
- D3 major: parity scope omitted `related`. → same scope as 2.1.
- D4 major: alias YAML format, parallels and verse cap unspecified; weight 0.9 collides with existing data. → schema written out; explicit `parallel` column.
- D5 major: one-word permission contradicted. → `oneWord: true` on every one-word key.
- D6 major: emptying the TSK phrase table silently retires a September feature. → stated as deferred; exact fixture and test changes.
- D7 major: `npm run verify` cannot be green before signing. → named unit test.
- D8, D9 minor. → fixed.

### Item 4 (High) · critic a4bfc0b6 · NOT PASS · 7/7/9/10/7/9
- D1 major: below a small pack's anchors, hostile word-match verses fill the first screen ("…perfect hatred"). → 12 reviewed results per crisis alias or the row waits; sheet prints the top 12.
- D2 major: the "life is meaningless" sentence cannot lead with a care anchor. → named exception.
- D3 major: no mechanism computes the 95%. → report script with scoring rules.
- D4 major: Release A's aliases would be refused when the held rows return. → guard narrowing added to Item 7.
- D5 to D11 minor: scope of 4.2; 28 not 29 sentences; variants as fixtures; no rows in 4a; release-note debts; paths and source id. → fixed.

### Item 5 (High) · critic a30e218e · NOT PASS · 5/10/5/9/7/7
- D1 blocker: triggering care from care-concept matches turns "victory over death" and "godly sorrow" into care responses. → care is triggered by the approved list only.
- D2 blocker: word-boundary matching un-flags inflected crisis wordings ("…relapsed", "…children"), so telemetry would record them. → left boundary only; must-stay-flagged list.
- D3 major: a wrong-pack reviewed row survives in an abuse response (Ephesians 5:25). → personal responses show the category's care concepts only.
- D4 major: several categories, mixed voices unspecified. → rules added.
- D5 major: no abuse or addiction care concept exists. → build fails without one; candidates named for Jesse.
- D6 major: `forSong` and other methods unspecified. → per-method table.
- D7 major: voice per entry mislabels first-person wording. → sets labelled by wording; defaults changed.
- D8 major: silent degrade when care tables are missing. → engine refuses.
- D9, D10 minor. → fixed.

### Item 6 (High) · critic a53b3244 · NOT PASS · 7/10/9/10/7/7
- D1 major: 105 crowd-vote anchors would be marked "reviewed". → `reviewed` needs a reviewed source.
- D2 major: conflicting specs for the care field and the family partition. → Item 5's shape wins; later families extend the rules in their own items.
- D3 major: no proof for the care notice or empty results. → defined and fixtured.
- D4 to D7 minor. → fixed.

### Item 7 (High) · critic aebe6b56 · NOT PASS · 7/9/7/10/7/7
- D1 major: "my job" correctly leads with the work pack; the fixture had no fixed meaning. → table of query, offending row, expected lead; those two move to Item 8.
- D2 major: the two-token "man of sin" hijack was left unruled. → scope widened.
- D3 major: two places record a ruling with nothing tying them. → concept YAML is the authority; G4 fails on mismatch or pending.
- D4 major: held-out as a PASS gate conflicts with Item 1. → report only, with retire-and-replace.
- D5 major: tokenizer v2 merges Release A's contraction aliases into duplicate keys. → recompile step and Done-when line.
- D6 major: dual emission of possessive forms missing. → stated.
- D7, D8 minor. → fixed.

### Item 8 (High) · critic ad06922c · NOT PASS · 7/10/7/7/7/7
- D1 major: 8.1 and 8.4 need rows no item creates. → scoped; the two `yields` rows owned here.
- D2 major: new tables outside the fingerprint. → all hashed; files added.
- D3 major: no kind-to-family mapping. → table; mentions become an outcome field, not rows.
- D4 major: the one-word key rule cannot be checked (no KJV text yet) and allows `ai`, `ur`. → WEB rule plus an explicit reviewed bar list; importer refusals.
- D5 major: unbounded containment scan on a public endpoint. → caps and a timed test.
- D6 major: four deliverables without proof. → lines added.
- D7 minor. → fixed.

### Item 9 (High) · critic a8028aca · NOT PASS · 7/9/9/10/7/n/a
- D1 major: the score is measured on the strings the trains bridge. → tuning and evaluation halves; target on the evaluation half.
- D2 major: OpenBible can corroborate itself. → corroboration needs another lineage.
- D3 major: hard entries can be reclassified. → caps in the lint; class freeze.
- D4 major: target and train count unsupported. → set from the measured baseline on Train 2's sheet.
- D5 major: review marks and hours not honest. → defined and recounted.
- D6 major: no modern-vocabulary list of 100 exists. → who writes it.
- D7 to D10 minor. → fixed.

### Item 10 (High) · critic a6f2829c · NOT PASS · 7/5/5/10/7/7
- D1 blocker: "artifact pairs equal YAML pairs" fails today (67 subscription rows). → allowed set defined.
- D2 major: byte-identical at zero is impossible. → what stays identical is stated.
- D3 major: weights clamp at 1.0, so the boost cannot reorder the classics; no in-concept order exists. → tie-break in `rank.ts` plus a pre-clamp step.
- D4 major: editorial anchors are often Torrey-derived; 130 of the 304 are Torrey attesting itself. → only reviewed external attestations count; figures corrected.
- D5 major: attest weight and carrier. → inherit, never carrier.
- D6 major: G7 cannot fail. → fails on an unmapped cited id.
- D8 major: rollback claim false. → corrected.
- D9 major: the Torrey-Miller file has no manifest. → new manifest.
- D7, D10 minor. → fixed.

### Item 11 (Normal) · critic a9e39065 · NOT PASS · 7/10/7/10/7/7
- D1 major: reference-mapping tables unreviewed. → sheet rows and 11.6.
- D2 major: `research()` changing `kind` hides results in Maskil. → `kind` never changes; additive hints.
- D3 major: no latency bound. → 11.7.
- D4 major: `vocabulary` counts untested. → 11.1 extended.
- D5 major: the `exact` block in a care response. → suppressed.
- D6 to D9 minor. → fixed.

### Item 12 (Normal) · critic a34e59b1 · NOT PASS · 7/9/5/7/5/7
- D1 blocker: the December care override contradicts Item 5's reviewed-only rule. → quotations give nothing in a care response.
- D2 major: a found quotation would carry the "no reviewed passage" notice. → excluded.
- D3 major: misquote pairings unreviewed; note placement undefined. → sheet rows; `Reason.note`.
- D4 major: test sets have no source. → files and generators named.
- D5 major: contentless indexes cannot be rebuilt on D1. → import asset emitted at mint; capability probe.
- D6 major: no budget number. → stated.
- D7 major: operator-shaped input. → quoted windows; hostile test.
- D8, D9 minor. → fixed.

### Item 13 (High) · critic a6392d6f · NOT PASS · 5/9/5/7/7/7
- D1 blocker: Maskil's panel calls seven raw-text routes the service does not have. → Maskil keeps its reader routes and forwards only `research`; service v1 takes server callers only.
- D2 major: preflight would refuse the key header. → no browser callers in v1.
- D3 major: public key abuse. → no publishable keys in v1; edge rate rule; alert; rotation.
- D4 major: no mechanism to refuse writes. → read-only port wrapper.
- D5 major: partial import undetected. → row-count check and startup identity check.
- D6 major: cache key, order and host. → build id in key; auth before cache; custom domain.
- D7 major: limiter untestable locally. → interface with a fake; staging check.
- D8, D9 minor. → fixed.

### Item 14 (High) · critic aa1011a7 · NOT PASS · 7/10/7/7/7/7
- D1 major: Maskil shows its own phrase rows before the engine answers and on failure. → contract MUST and a gate in Maskil.
- D2 major: cut-over shape undefined. → decided.
- D3 major: Maskil CI does not run the content-service tests. → explicit commands.
- D4 major: logging rule lost. → MUST added.
- D5 major: quick-exit and category scope weakened without a ruling. → kept; rulings rows.
- D6 major: "no app code" contradiction. → clarified.
- D7 major: screenshots cannot prove "never". → component tests.
- D8 minor. → fixed.

### Item 15 (Normal) · critic aed12d44 · NOT PASS · 7/7/10/7/7/7
- D1 major: an exact-key reader cannot apply the care list. → care keys only; a miss is never "no help".
- D2 major: 61 keys would return wrong-pack passages as reviewed. → admission rule.
- D3 major: normalisation differs from the engine's. → the engine's exact rule; vectors generated by the engine.
- D4 major: the pack is unattested. → built, attested and verified in the release workflows.
- D5 major: dependencies wrong. → corrected.
- D6, D7 minor. → fixed.
