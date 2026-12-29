# Critic A, round 4: P01 rev 5 draft d (12e4072)

**Verdict: NOT PASS.** No blockers, one major, six minors. The major is a few lines of data-model text.

**Scores.** Intent/theology 9 · code truth 9 · no regression 10 · executability 7 · system strength 9 · consistency 7 · coverage 9 · handoff 9 · top-tier 9.

## Round 3 defects
| Id | Status | Evidence |
|---|---|---|
| C1 blocker (3A-1) | Closed | On v0.14.0 the passages the two active fixtures need equal a base anchor of the needed theme: Galatians 6:9 = `do-not-lose-heart` (page A2); 1 Kings 19:4-7 and Matthew 11:28-29 = `hope-in-despair` (page A). All ten passages of A and all ten of A2 equal some base anchor. Line 3.9 gates it. How the reason is built is D1. |
| C2 major (3A-2) | Closed | `maintainer` is checked against the frozen page and key; seeded refusal in 2.3; lead passages take `anchor`. |
| C3 major (3A-3) | Closed | Runtime allow-list; G13 fails on any other verse or a correction; both databases read; 5.4b. |
| C4 major (3A-4) | Closed | Item 1 deliverable 6 and the lint. |
| C5 major (3A-5) | Closed; remnants are D3 | 5.4a; `maintainer` warrant for all approved pages, so the subject test no longer refuses I1. |
| C6, C8, C9, C10 minor | Closed | Clause rule 1; Torrey point and discrepancies; `families`; Touches. |
| C7 minor | Wording closed; its implementation is D1 | |

## Done-when table
| Lines | Covered? |
|---|---|
| 1.1-1.6, 2.1-2.9, 3.2-3.8, 4.1-4.3, 5.1, 5.3, 5.5, 6.1-6.5 | Yes |
| 3.1 | No: the label it tests for a widened anchor cannot be built from the stored row (D1) |
| 3.9 | Yes, once D1 says where the theme reason's fields come from |
| 5.2, 5.6 | Yes for the first import; no re-run named after the lead pages land (D4) |
| 5.4, 5.4a | Conflict if a doubt is raised (D3) |
| 5.4b | Yes; no machine check named (D4) |

## Defects

**D1, major (executability, explanations contract).** The reasons promised in Item 3 deliverable 2 cannot be produced from the row Item 2 defines.
- *Widened anchor.* The label is "; includes <anchor range> from the theme: <theme label>". But `credited_concept` is the entry's `theme`, and `theme` is accepted only where the passage EQUALS an anchor (deliverable 3; refusal in deliverable 5; test in 2.3). A widened passage therefore always stores NULL and the engine has no theme to name. The plan's own sample row is this case: Matthew 5:43-48 on the `loving-others` anchor 5:44-45. The concept in the warrant is dropped at import.
- *Theme reason on an approved page.* It must carry "the anchor's own source and locator", but a `maintainer` row stores `standard-curation` and `approved <date>`, and the alias statement joins only the theme's label. The source, locator and weight are nowhere in what the engine is told to read. "Exactly as the theme gives it today" is also not fixed: its points depend on how many typed words matched the theme, and five approved passages equal an anchor held by both a curated and a vote source (Isaiah 41:10, Matthew 5:4, 2 Corinthians 1:3-4, Psalms 46:1-3, Ephesians 2:8-9), where today's chip joins both source names.
- *Cases with no stated label.* An `anchor` warrant that equals its anchor where no theme is named; a `maintainer` passage that a theme does hold but the readers do not name. The text covers only "that no theme holds".
- Consequence: line 3.1 cannot pass as written, or the builder invents what a result says about itself, which is CLAUDE.md non-negotiable 5.
- Closes it: store the warrant's concept and anchor range separately from the displayed `theme` (for example `warrant_kind`, `warrant_concept`, `warrant_start`, `warrant_end`), inside the fingerprint; say that the theme reason is read from `concept_anchors` by concept and exact range, how two sources merge, and what fixed strength it has; give one label for every warrant with and without a named theme (a safe default is "Chosen for this search" with nothing added).

**D2, minor (theology, clause 6.2c rule 3).** The exception "unless a golden fixture already requires that label" is not sound as a rule of the standard. It lets a test file overrule two readers on whether a reason fits, against "when in doubt, leave the connection out", and "already" has no base, so a fixture added in the same PR would qualify. It is also unneeded: the two fixtures concern `hope-in-despair` on page A and `do-not-lose-heart` on page A2, whose subjects plainly fit. Closes it: delete the exception; if readers ever reject a label a fixture requires, the fixture goes to Jesse.

**D3, minor (consistency).** Consequences of the extra read are not carried through.
- 5.4 says all 19 pages are in (class PASS, this session); 5.4a says a page with an open doubt is not imported. Both cannot pass if one doubt is raised. "How this plan meets" also says no rule refuses an approved page.
- An approved page's record names as `readers` "the P02 sessions that wrote and re-read it". The clause needs the second reader to have read the page as it finally stands, which only the 5.4a reader has.
- Closes it: 5.4 counts pages with no open doubt and the rest become RELEASE; `readers` names the writer and the 5.4a reader.

**D4, minor (coverage).** The lead pages arrive after 2.9, 3.9, 5.2 and 5.6 have been proved, and 5.4b's proof is only a delivery and a reply. The mint check would still catch a failure, but late. Closes it: 5.4b also requires those four lines re-run with the lead pages in, before signing.

**D5, minor (honesty to Jesse, question 7).** His words were encouraging passages first, "then scriptures that have words associated with that after, such as the worthless idols". An allow-list of read matches is faithful in kind: his example survives through `follow` and `stay`. It does cut what follows: today `worthless`, `giving up`, `not good enough` and `being hurt` each return 25 results and `hopeless` returns 5. "How this plan meets" says he is "asked to confirm" this tightening, but "What needs Jesse" item 4 asks only about verses that do not print the word. Closes it: put it in item 4 ("only matches two readers have read will follow; all others are left off"), and show him for each word what was left off.

**D6, minor (stale text shown to Jesse).** "What needs Jesse" item 2 asks him to approve "…; passage from the theme: …", which is no longer a label. The current ones are "; includes <range> from the theme: …", "; named in Torrey's topical textbook under: …", and the theme's own reason shown first. Closes it: list the exact current labels, one example per case.

**D7, minor (stale text).** The Must list says a result states "which theme holds it"; now it does so only where a theme is named.

## The four attack points
1. *Clause and labels.* The clause's three warrants are sound, and "chosen for this search" is true for all three. A theme's reason first on a crisis page is consistent with 6.4: 6.4 governs rows added under the standard, and this reason describes an existing anchor trusted under 6.1. It keeps non-negotiable 6, since it names a source and scores nothing. For editorial anchors the chip will read "LH editorial", which is true of the anchor; the separate "Chosen for this search" reason says the choice was not that. It meets non-negotiable 5 once D1 is fixed. The fixture exception is not sound (D2).
2. *Lead pages.* Faithful in kind, honestly stated in one section, missing from the ask list (D5).
3. *Unread content.* On registered `research` pages I found no path: chosen passages are read or approved, following verses are listed and read, and unlisted ones never show. Unlisted wordings, `themes` and `forSong` still return unread matches, and the plan says so.
4. *Consistency.* D3, D6, D7. No leftover `withhold`, `withheld` or `one reason` rule found. The "ten passages no theme holds as that exact passage" re-counted correct (13 uses, 10 distinct).

## Final challenge
The strongest remaining shortfall is exact matching: a person one word away from a listed search still gets today's page, hostile verse included. The plan says so and measures it per entry (Item 5 deliverable 7). It is a disclosed limit, not a defect.

## Not verified
No suite, gauntlet or build was run this round. Figures credited in the plan to critic B's runs were not repeated. The outside state of Torrey and the Actions cache was not re-checked.

## Suggestion (not a gate)
State in `docs/CONSUMERS.md` that on a page result `score` is order only and is not the sum of its reasons' points: a chosen passage may score 3 beside a theme reason worth over 30.
