# P01 A+ engine implementation plan: review report

2026-12-20

## Where it stands

**Status: PLAN UNVERIFIED, rev 1.** The plan is written and has been through the full critic loop. 14 of 15 items passed their own harsh review. One item (Item 12) and the final whole-plan sweep did not pass, so I am not asking you to approve it as a whole.

The plan is in the repo on branch `claude/project-thread-vfila3`:

- `plans/P01-a-plus-engine/PLAN.md` is the file to open first (about 3,400 lines).
- `plans/P01-a-plus-engine/CRITIC-LEDGER.md` is the record of every review round.
- `plans/P01-a-plus-engine/RESEARCH.md` holds the sources behind every figure.

No product code was changed. Only the `plans/` folder was added.

## What the plan builds

| Step | What ships | Items |
| --- | --- | --- |
| Release A (engine 0.14.1) | Safety and speed fixes, a leaner database, honest labels on sayings that are not Scripture, crisis fixes | 1, 2, 3, 4a |
| Train 1 | First data batch: wrong-Scripture fixes, named passages | 4b |
| Release B (engine 0.15.0) | The care rule (sensitive searches get reviewed passages only), the trust mark (reviewed vs word match), tokenizer fixes, names, frames and entities | 5, 6, 7, 8 |
| Trains 2 and later | Routing what people actually search for, scored against a hidden list | 9 |
| Release C (engine 0.16.0) | Concordance merge by lineage, exact word lookup and reference grammar, quotation recognition | 10, 11, 12 |
| Service | One hosted Scripture service, and each app’s rollout | 13, 14 |
| Offline pack | A reviewed pack for apps that cannot call the engine | 15 |

Your two asks map this way. The concordances already in the repo (Torrey, the Nave’s lineage, OpenBible, Versed’s list, the 66 sweep ledgers) feed Items 9 and 10 as candidates, depth and order. What people search for drives Item 9, which measures every data train on wording its authors never saw.

## Review record, item by item

Scores are intent / code truth / no regression / security / executability / system strength.

| Item | Tier | Rounds | Result | Final scores | Most important catch |
| --- | --- | --- | --- | --- | --- |
| 1 Gates and registers | High | 5 | PASS | 10/10/10/9/10/9 | Thresholds and lint files were not owner-protected, so a gate could be weakened in the PR it guards |
| 2 Bounds and statement limits | High | 3 | PASS | passed round 3 | Limits asserted on a restricted port so Cloudflare’s limits cannot be exceeded |
| 3 Lean schema 10 | High | 7 | PASS | 10/10/10/10/9/10 | “No full scan” had no testable meaning; now defined by the query plan itself |
| 4 Crisis fixes and Train 1 | High | 6 | PASS | 10/9/10/n-a/9/10 | A later data batch could put an unseen verse on a crisis screen; first screens are now pinned and re-checked |
| 5 Care rule | High | 5 | PASS | 9/9/10/10/9/9 | Per-category reviewed set, so no unreviewed passage reaches a crisis answer |
| 6 Trust mark | High | 5 | PASS | 9/10/9/10/9/10 | The notice wording and when a word match may lead |
| 7 Tokenizer and word scope | High | 7 | PASS | 9/10/10/10/9/10 | One-word self-harm term surfaced hostile verses; fixture with seven must-not passages |
| 8 Names, frames, entities | Normal | 3 | PASS | 9/9/9/10/9/9 | A care response never carries name or entity rows |
| 9 Demand trains | High | 7 | PASS | 10/9/10/9/9/9 | The hidden list could leak through CI; scoring is now keyed and needs your approval per run |
| 10 Concordance merge | Normal | 3 | PASS | 9/9/9/10/9/9 | Sources in hand are one lineage, so “agreement” cannot be faked |
| 11 Exact lookup | Normal | 3 | PASS | 9/9/9/10/9/9 | The exact-word splitter conflicts with the one-tokenizer covenant; put to you openly |
| 12 Quotation recognition | Normal | 5 of 5 | **UNVERIFIED** | 7/10/7/9/9/9 | See below |
| 13 Hosted service | High | 4 | PASS | 10/10/10/9/9/9 | A half-imported or altered database could be served; now checked by content digest |
| 14 App rollouts | High | 7 | PASS | 10/9/10/9/9/10 | Maskil would not have received the crisis fixes until Release B |
| 15 Offline pack | Normal | 4 | PASS | 10/9/10/10/9/9 | An offline miss must never read as “safe” |

## What did not pass

### Item 12, quotation recognition and “not in the Bible”

It used all five of its rounds. The critic’s last words: “What I am still not satisfied with is R1: the ‘not in the Bible’ answer does not reach a user in any required consumer surface, and the row is presented as reviewed. Either fix (a) or fix (b) above would satisfy me. It needs only more work, not a decision from Jesse.”

Fix (a) is written into the plan. Every later reviewer said that label fix holds. No item critic has re-read it.

### The final sweep

Two fresh reviewers read the whole plan in each of 8 rounds. The sweep passes only when both pass the same revision, and that never happened.

- The regression and security reviewer passed the last two rounds (9 and 9, minors only).
- The coverage and top-tier reviewer passed rounds 2 to 4, then failed rounds 5 to 8 (last scores: coverage 9, consistency 7, handoff 9, top-tier 7).

Its last words: “Built exactly as written, a common search shape (‘\<topic or felt need> kjv/niv’, with or without ‘bible verses about’) can be answered ‘not found in WEB, KJV, BSB or ASV’, and no committed list or test would see it. It needs only more work, not a decision from Jesse.”

The honest reading: rounds 3, 5, 6 and 8 each found the same kind of fault, a false “not found” answer, arriving by a different wording. All four sit inside Item 12, the one item that never passed. Each was fixed, and the round 8 fix is in the plan, but **no reviewer has read the round 8 fixes**. Everything outside Item 12 held up under the last two rounds of both reviewers.

## What was not verified

- I ran no gauntlet, build or test. The reviewers ran read-only checks on copies of the release database.
- Cloudflare behaviour (limits, prices, token scope, how D1 handles phrase indexes) and GitHub’s new block on one workflow trigger are taken from documentation or marked unverified in the plan.
- Figures marked \[Dec\] come from the December plan and were not re-measured.
- No consumer app was run.

## What I need from you on the open issues

**A. Item 12 and the sweep.** Three options:

1. Allow one more item review of Item 12 and one more sweep round. **Recommended.** It is the cheapest way to remove the doubt.
2. Start building Releases A and B now, which do not depend on Item 12, and hold Release C until option 1 is done. This can be combined with option 1.
3. Drop the “not found in these editions” answer from Item 12 and keep only the labels. This removes the part that kept failing.

**B. Decisions.** Recommendations are in bold. You can reply “all yes” or by number.

1. Accept the three promises as the definition of A+. **Yes.**
2. Ship crisis fixes inside Release A. **Yes.**
3. Sensitive searches return reviewed passages only, with a notice. **Yes.**
4. Engineering rulings default to the plan; theological rulings stay yours. **Yes.**
5. Move the Scripture service into this repo, protected by app keys and rate limits. **Yes.**
6. Was Versed’s 546-passage list compiled by hand or from a topical Bible? (Needs your answer.)
7. Confessional proof texts as a merge source. **Not in this plan.**
8. Re-admit Nave’s as a candidate source for names and depth. **Yes, candidates only.** You would need to supply the text.
9. Upload or approve pinned KJV, BSB and ASV snapshots. **Yes, before Release C.**
10. Versed may call the service when its local match is weak. **Yes, as a later plan in that repo.**
11. Held-out wording is written by a fresh AI session, with you reading 10%. **Yes.**
12. Service version 1 takes app servers only. **Yes.**
13. Apps show none of their own verse rows until the engine has answered. **Yes.**
14. A sensitive search asked as a topic gets reviewed passages only. **Yes.**
15. You accept or change the demand target (90% right first, 97% top three) on Train 2’s sheet. **Yes.**
16. A quotation never leads a sensitive search. **Yes.**
17. Treat OpenBible as part of the Nave’s and Torrey lineage. **Yes.**
18. Maskil’s native apps use the engine’s care matcher for the help card. **Yes.**
19. Add a `despair` care category. **Yes; the entries are yours to rule.**
20. Guard the hidden half of the demand list with your approval per scoring run, plus three repository settings only you can make. **Yes.**
21. Quick exit: one tap clears the search and leaves to a neutral screen. **Yes.**
22. Amend the one-tokenizer covenant with one sentence admitting the exact-word splitter. **Yes.** Items 11 and 12 cannot be built without it.
23. Collect real searches (with consent, never sensitive ones) in Maskil web after Release B. **Yes, as a Maskil plan.**
24. Maskil gets each release’s data when it ships. **Yes.**
25. Two repository settings for Item 1, and a possible paid Cloudflare plan. **Yes.**
26. One more item review of Item 12. **Yes.** (Same as A1.)
27. Deploy the service (a) from your machine only or (b) from GitHub through protected environments in a Cloudflare account of its own. **(a).**
28. A self-hosted database missing a Bible edition still answers but is outside the ordering promise; the hosted service refuses it. **Yes.**

## Assumptions I made

- “Build this implementation plan” accepted decisions 1 to 4 of the direction document.
- “AAA quality” set the overall level to High, so most items got the strictest review tier.
- All critics ran on Opus as the skill requires.

If you want an outside audit of the plan, for example from Codex, I can write a ready-to-paste prompt.
