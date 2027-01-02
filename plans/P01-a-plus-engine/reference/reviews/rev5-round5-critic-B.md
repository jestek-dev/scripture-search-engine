# P01 rev 5, Release A only, draft e (81e2d90): critic B, round 5

Lens: regression, security and buildability against the real code. Review only. The main checkout, the release database and the mount were not changed. Draft e changes only `plans/`.

**Verdict: PASS.** No blocker, no major, 4 minors.

## Round 4 defects

| Id | State | Evidence |
|---|---|---|
| B37 theme reason | closed | Warrant stored apart from the theme; anchor read by theme and exact range through `dedupeConceptAnchors`; points defined. What is left is new and smaller: B42. |
| B38 tests | closed | Three files, old and new values, on Jesse's list. |
| B39 shared inputs | lowered, now B43 | Dependency, 2.9 and 5.4 fixed. The mapping's named source is incomplete. |
| B40 result range | closed | First to last verse shown, or the single verse. |
| B41 label list | closed | Matches Item 3, except the word "first" (B42). |

## The questions asked

**Budget step outside `discover()`: yes.** `applyBudgets(evidence, budgets)` in `ranking/budgets.ts` is a pure exported function on one row's evidence. I ran it on the two pieces: both are `concept_anchor`, whose limits are 40 points and three reasons, so both survive and neither is cut. The page's reason gets 40; the theme's gets 40 times the anchor weight (38 at 0.95, 14 at 0.35). Its own summed score is then discarded for the order value.

**Score against the sum of points: no gate requires equality.** I searched the gates, conformance, workbench and sweep. The property gate sums points only on evidence it generates itself. The probes read score and points separately. Merged rows already carry a score that is not the sum of their reasons.

**2.1 still holds.** I built the new table with all its checks and copied the 15 hymn rows in: identical in every old column. The hymn fingerprint record does not read the new columns. The checks accept each warrant kind and refuse a missing warrant, a missing mode, an anchor without its concept, and a `follow` row in `only` mode.

## Open defects

### B42 · minor · consistency
**The reasons will not come out in the order Jesse is told.** His list says the theme's line is shown "first". The budget step sorts strongest first, then by label. "Chosen for this search" at strength 1 is never below the theme's reason, and wins the tie at weight 1. In every case I ran it came first.
- Also, "at its anchor weight for a full match" holds only when `conceptAnchorEvidence` is given two or more matched tokens. With one, strength falls to 0.55 of the weight (22 points, not 40).
- G3 does not care about the order.
- Closes it: say which order ships. Either drop "first", or place the theme's reason first after the budget step. State the token counts passed, or that strength is the anchor's weight. Test both.

### B43 · minor · security
**The page-to-family mapping is taken from a file that lacks four families.** Item 1 deliverable 6 says `candidates.json`. That file predates the four new families; they are linked only by `groups` in `guardAdditions`. From `candidates.json` alone, E2, E3 and E4 get no family, and A2, C, C2, D, DS, E1, G1 and G2 and three lead words miss one or more (`self-hatred` for `worthless`, `not good enough` and `being hurt`). The lint and 5.4 would then freeze and confirm the short list.
- Effect is limited: answer-only pages are exact, and lead pages show only listed matches.
- Closes it: families are `candidates.json`'s `guards` for each search's group, plus every `guardAdditions` family whose `groups` names that group. Test that no page has an empty list.

### B44 · minor · executability
**`warrant_locator` packs two facts into one text.** For Torrey it holds the topic and the point, but the label shows the topic alone. 112 of 311 topic names contain a comma, semicolon or colon, so the engine cannot split them safely, and the plan says it works nothing out. For an anchor it holds source id and locator the same way. Closes it: one column each, or a stated separator the importer refuses inside either part.

### B45 · minor · executability
**Two lines point at the wrong thing.**
- 3.1 says the "budgets-property and explanation gates pass over page results". The property gate only tests evidence it generates, and there is no separate explanation gate. Say instead: a test that every page reason's points are within its family's maximum, and G3 passes.
- Item 3's "Touches" puts `source-labels.test.ts` in `engine/test/` and the new case inside it. The test is in `eval/test/` and needs no edit; the case belongs in `sourceLabel()` in `engine/src/intents/concept.ts`.
- 2.4 still says "without a credit"; the column is now `warrant`.

## Done when
Every PASS line is obtainable in a session like this one, in the stated order, with G13 red until Item 5. 3.1 needs B45's wording. RELEASE lines wait on Jesse or GitHub.

## Strongest remaining shortfall
Unchanged. On an answer-only page G13 proves the page was not altered, not that it is right. Rightness for a person in distress rests on Jesse's approval and on readers of one model family. The outside audit (5.5) is the real check; the release order puts it before signing (step 2 before step 3), but no gate or lint checks that it happened.

## Not verified
- Torrey in the Actions cache.
- Maskil's handling of `score` as order only and of two reasons on one row.
- The workbench suite with G13 in the roster.
- G13, the lint, the importer and the new engine path as they will be written. My round 4 gauntlet runs used my own minimal version, with fixed points; I did not rerun the gauntlets with points from the budget step.
- The theology of the pages.

## Scores
Intent 10 · code truth 9 · no regression 10 · security 9 · executability 9 · system strength 9 · consistency 9 · order 10.
