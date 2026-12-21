# Final A+ direction for the Scripture Search Engine

Dec 19, 2026 · @Jesse

## The short version

The audits agree on what is wrong, and most of the existing A+ plan is worth keeping, but it is ordered for the wrong goal. It delivers a concordance and smaller downloads before it delivers what the project instructions put first: the right Scripture for the words people actually use.

My recommendation is to keep roughly four fifths of the planned work and change four things.

1. **Redefine A+ as trust, not omniscience.** No engine without runtime AI can understand every wording. It can promise never to present wrong Scripture as an answer, to be excellent on what people commonly ask, and to be plainly honest everywhere else.
2. **Reorder the work.** Safety first, then the theme-and-wording work, then the concordance. Size profiles wait until an app needs them.
3. **Add a trust floor inside the engine.** Every result says whether a reviewed source put it there or whether words merely matched, and sensitive searches return reviewed passages only. No current plan has this as a backstop.
4. **Give the apps one delivery path.** Only one of the three apps uses the engine today, and Versed cannot embed it at all. A shared service fixes that and gets corrections to every app the same day.

The largest risk is not technical. Nothing has shipped since v0.14.0 on 31 August, 110 days ago, while five audits and three plans were written. Any direction that does not make shipping lighter will stall the same way.

## What A+ should mean

A+ is three promises, in this order of weight. The current plan defines A+ as nineteen scoreboard rows and says itself that two of them will probably stay red, so A+ as written cannot be claimed. These three can.

| Promise | What it means for the person searching | Where the engine is today |
| --- | --- | --- |
| 1. Never wrong Scripture as an answer | A harmful or off-topic verse is never shown as the answer. Sensitive searches get reviewed passages only. | Fails. “I want to kill myself” leads with Acts 7:28. “Job” leads with Colossians 3:23. “How should I treat my enemies” leads with Numbers 25:17. Crisis searches: 0 of 5 correct. |
| 2. Excellent on what people commonly ask | For common topics, named passages, people and places, and remembered verses, the first result is what a careful pastor would name, with its source shown. | Excellent when a curated theme fires, which is rare. A theme fires on 174 of the 1,000 most-asked topics. Named passages 8 of 28. People and places 16 of 44. Verses quoted in King James wording found first 57 to 60% of the time. |
| 3. Honest everywhere else | Exact word and reference lookups are complete. Anything that is only a word match is labelled as one. When there is nothing reviewed, the engine says so. | No complete word lookup (“Jesus” is in 940 verses, the engine returns 25). No label separates a reviewed answer from a coincidence of words. |

Promise 1 is absolute and blocks every release. Promise 2 grows release by release and is measured on a list of what people actually ask. Promise 3 is what keeps the long tail safe, because the tail will never be fully curated.

This matches the theme research’s conclusion: a hand-built engine can equal the hand-built half of a general search engine, and cannot equal the half that learns from clicks and neural models. It also matches the instinct behind the concordance-merge idea. Every association should trace to a named human source.

## Assessment of each source

All five sources agree on the core diagnosis: the runtime is sound, the curated theme layer (under half a megabyte) produces nearly every good answer, and the failures come when no theme fires and loose word matches are shown as if they were answers. They differ on what to do first.

| Source | What holds up | What I would not carry forward |
| --- | --- | --- |
| Codex audit and blueprint, 67 (D) | Its mechanics reproduce on the real release. It is right that complete word lookup, a proper reference grammar, and an honest “not found” belong in the product. It is right that sayings that are not in the Bible currently get confident-looking results. | It grades against a general Bible platform. Edition and versification frameworks, Strong’s numbers, split download packs and device test matrices are built for consumers that do not exist. It barely weighs wrong-Scripture results. |
| September audit, B- with crisis F | The crisis failures and the word-form splits (forgive and forgives give different answers). Both are still live. | Its 27,000-line plan. It is too large to execute and the December plan already mines it. |
| October audit, C+ | The closest to the stated goal. Named passages D+. People type modern words and the engine knows the Bible’s words (greed fails, covetousness works). The reviewed section tags from the 66-book rollout are an unused asset. | Its rule letting commentary vocabulary carry a result on its own. A reviewed named-passage table covers the same cases with a human in the loop. |
| December audit and [A+ plan](https://claude.ai/artifact/HWnFnNssLybCEZxppiq9qj), 69 (D+) | The best measurements. It found the “Job” class of hijack, the quotation gap by translation, and the platform limits. It is honest that A- is the realistic end. | Its order: topic breadth comes last, after concordance and download profiles. Its weight: 19 scoreboard rows, 11 new gates, four signing rounds, about 77 ruling rows and about 64 review hours before breadth work starts. |
| [Theme-association research](https://claude.ai/artifact/452gdaC59wkDe3NJmCBS3W) | The central finding. About nine in ten misses are topics the engine already has passages for, reached by words it does not recognise. The concordance merge is sound and improves depth and order modestly. | Its closing line that none of this rewrites the plan. If the entrance is the main lever, the plan’s order should change. |

### Three things every document misses

**No backstop for wording nobody listed.** Each plan fixes harmful results by listing phrasings. A crisis sentence that is not on the list still falls through to loose word matches. A confidence label is planned, but it arrives in the third release and nothing obliges an app to act on it.

**The apps are not what the plans assume.** The plans write migration notes for three embedding consumers. One app uses the engine, on the web only. Details are in the next section.

**The process is the main defect.** More than 80 rulings are waiting across six documents. Maskil has hand-patched the unreleased performance fix into its own copy of the engine because the release never came. The December plan was reviewed 52 times, all by the same model that wrote it, and no reviewer was impressed. I am that same model, so treat this document as one more opinion from the same family and not as independent confirmation.

## What the apps do today

One of the three apps uses the engine, and only in its web version. I read the current code of all three repositories for this.

| App | Built with | Uses the engine | What its Scripture search runs on |
| --- | --- | --- | --- |
| Maskil, web | Cloudflare Worker with a D1 database | Yes. Engine 0.14.0, with the unreleased PR 82 fix patched in by hand | The engine’s `research` call, served remotely |
| Maskil, iOS and Android | React Native | No | Its own King James and WEB database: reference lookup and exact phrase only |
| Versed (repository `scripture-reps`) | Native Swift, iOS | No. The engine is TypeScript and cannot be embedded in Swift as it stands | Its own search over 38 hand-built topics and 546 hand-picked passages. Default translation NIV |
| LH Worship Setlist | Next.js on a server | No | Its own bundled WEB text and keyword matcher |

### What follows from this

**Download size is not the pressing problem.** No app embeds the database today. The planned fourth release (three size profiles, a compact schema) serves embedders that do not exist yet. The free part, deleting data the engine never reads (168 MiB to 120 MiB with identical output), is worth doing now. The rest can wait.

**Maskil already runs the engine as a hosted service.** That is the natural shared path. A correction to a wrong result reaches every app the day it is published, with no app-store release. For an engine handing people Scripture, that speed of correction matters more than offline reach.

**Versed is the most direct case of people receiving Scripture, and today it is the safest.** Every passage it shows was picked by hand. Wiring in the engine as it stands would lower Versed’s soundness, because loose word matches would arrive alongside reviewed ones. Versed should only ever receive reviewed results. That requires the trust floor described below.

**Versed’s list is a source in its own right.** Its 546 passages are a hand-built topical list. If it was compiled independently of Torrey and Nave’s, which only Jesse can confirm, it is a separate voice for the merge idea. Either way its topics are ready-made test cases.

**Apps with their own translation need references, not text.** Versed shows NIV and the engine carries WEB. The engine should hand Versed the reference and the reason, and Versed shows its own text. Verse numbering differs between translations in a handful of places and needs a checked mapping.

**The required crisis card is not in Maskil.** The engine’s consumer contract says every app with search must show crisis resources above results for crisis searches. I found no such card in Maskil’s Scripture panel code. The contract currently asks each app to rebuild the detection itself, which is why it gets skipped.

## The direction: six moves in order

Each move is listed with what it buys and where it comes from. Moves 1 to 4 are the path to the three promises. Moves 5 and 6 can run beside them.

### 1. Ship what is stuck, with the safety fixes in it

Release 0.14.1 with PR 82, the platform-limit fixes, the deterministic `themes` fix and the free size cut, and include the crisis sentences in the same release. Follow it within weeks with the wrong-Scripture data batch: the 69 short triggers behind the “Job” class of error, the named passages, the four known harmful results, and the modern-word themes (anger, greed, the gospel, the church, heaven). This is the December plan’s first two releases with its “crisis first” option taken. Maskil then drops its hand patch.

### 2. Build the trust floor into the engine

Every result carries one of two marks: **reviewed** (a named source ties this passage to this theme, or it is an exact reference, exact quotation or named passage) or **word match**. Three rules follow.

- A word match never ranks above a reviewed result.
- A search in a sensitive category returns reviewed care passages only, plus a flag telling the app to show help resources. The reviewed category list already exists in the repository for telemetry.
- When nothing reviewed exists, the response says so plainly.

Each app then chooses. Versed takes reviewed results only. Maskil shows word matches under a plain label. This is the backstop for every wording nobody listed, and it is what makes the next move safe. It pulls the plan’s confidence label forward and gives it teeth.

### 3. Make the entrance safe, then make it wide

This is where most of the measurable gain is, and it is the work the project instructions describe. First the engine changes that stop new wordings from hijacking unrelated searches: strip question frames (“what does the Bible say about”), match an alias inside a longer sentence, tell “my job” from Job, treat forgive and forgives alike, and stop two-point word chips from reordering a curator’s chosen passages. Then widen in batches: many reviewed ways of asking for each theme, drawn from what people really type; 250 to 400 named passages; people and places. AI drafts the candidates offline, a different judge checks them, a person ratifies, and every short trigger is tested against a list built to catch hijacks. The December plan has all of these mechanisms. It schedules the widening last. I would schedule it third.

### 4. Deepen the shelf with the concordance merge

Record every source that names a passage under a theme, and keep each passage once. Four conditions from the research apply.

- Count independent families, not titles. Torrey and Nave’s are one family in the repository today.
- Agreement raises a passage’s order. It never removes a passage only one source names.
- Mark each passage as central or supporting.
- Compare by verse, so John 3:16 and John 3:16-18 count as agreement.

Add voices from outside the nineteenth-century family where rulings allow: Versed’s list, the reviewed section tags from the 66-book rollout at reduced weight, and confessional proof texts. Expect better order within a theme and an honest “named by two sources” line. Do not expect it to fix reach. Bulk-loading the old concordances at runtime was measured and adds almost nothing.

### 5. Answer exact things exactly

A complete word and phrase lookup with counts and paging (the index underneath already agrees with an independent scan on all 12,299 words). A reference grammar that accepts “Genesis 1-2”, lists and whole books, and explains omitted verses. Recognition of verses quoted in King James, Berean and American Standard wording (a prototype lifted first-place recall from about 57% to 97%). A short reviewed list of sayings that are not in the Bible. These are additive and low-risk. They can ship beside move 3 if Maskil wants them sooner. The word lookup needs a ruling, because it adds a second tokenizer and so amends one of the repository’s non-negotiables.

### 6. One delivery path and a contract the apps can keep

Promote Maskil’s Worker into a shared Scripture service for Maskil web, Versed and Setlist, versioned so each app pins what it has tested. Later, offer a small offline pack of the reviewed layer only (themes, wordings, passages, named passages; under 1 MB) for Versed offline and Maskil’s native apps. Tighten the contract: the engine supplies the sensitive-search flag so no app has to rebuild detection; apps show passage context, not bare verses; apps with their own translation receive references. Roll out to Maskil web first, then Versed in reviewed-only mode beside its existing list, then Setlist.

## What to drop, defer or simplify

These cuts are what make the direction shippable by one maintainer.

| Item | Recommendation | Reason |
| --- | --- | --- |
| Compact schema and three download profiles (the plan’s fourth release) | Defer until an app embeds the database | No app embeds it today. Keep only the free 168 to 120 MiB cut. |
| Strong’s numbers, more translations as display text, a versification framework | Defer | Platform features. None moves the three promises. |
| Device and runtime test matrices (Hermes, Bun, SQLite WASM) | Defer with the profiles | Fix the known runtime-dependent maths now. Test the platforms in use: Node and Cloudflare D1. |
| Encrypted sealed test sets held by a CI secret | Replace with one outside person writing a search list once, kept out of the repository | Same protection against grading your own homework, far less machinery. |
| 19 scoreboard rows and 11 new gates | Cut to the handful that guard the three promises | Harmful results, crisis first result, named passages, topic reach, quotation recall, word-form agreement, determinism, platform limits. |
| About 77 ruling rows across five sheets | Split in two | Rulings that change what a reader sees stay with Jesse. Engineering choices take the written recommendation unless he objects. |
| Commentary vocabulary carrying a result on its own | Do not do yet | The named-passage table covers the cases with a person reviewing each row. |
| Bulk import of Torrey or Nave’s at runtime | Do not do | Measured: adds 41 to 46 hits in 625 misses. Use them as curator material. |
| Runtime embeddings, popularity boosts, automatic synonyms | Do not do | No nameable reason per result, and each has measured harm in the research. |
| Further audits | Stop until something ships | Five audits agree. A sixth will say the same. |

## Decisions that need Jesse

Seven decisions set the direction. The first four are enough to start the implementation plan.

| # | Decision | My recommendation |
| --- | --- | --- |
| 1 | Is A+ the three promises (never wrong Scripture as an answer, excellent on what people commonly ask, honest everywhere else)? | Yes. It replaces the 19-row scoreboard as the definition. |
| 2 | Go on the first release, with the crisis fixes in it? | Yes. This is the oldest open harm. |
| 3 | Is the order safety, trust floor, wording and themes, merge, with the concordance beside them and size profiles deferred? | Yes. |
| 4 | Is a shared hosted service the way apps receive the engine? This reverses the July decision of no server component, which Maskil’s Worker has already departed from. | Yes, with a small offline reviewed pack later. |
| 5 | Merge rules: do Torrey and Nave’s count as one family, may agreement raise a passage’s order, is Versed’s list a source, may the rollout’s section tags count at reduced weight? | One family. Yes. Yes if compiled independently. Yes, section tags only. |
| 6 | Who is the second judge? | A person you trust for the crisis set and theology rulings. A fresh AI session, spot-checked by you, for mechanical lists. |
| 7 | May engineering rulings take the written recommendation by default, so only reader-visible rulings wait on you? | Yes. This is the change most likely to get releases moving. |

One question only Jesse can answer: was Versed’s 546-passage list compiled by hand, or drawn from an existing topical Bible?

Once decisions 1 to 4 are settled, the next step is the implementation plan: each move broken into releases, with its tests, its rulings and its app rollout.

## What was checked and what was not

**Read in full:** the Codex audit and blueprint, the December independent audit, the October audit, the theme-association report, and the engine’s consumer contract. **Read in part:** the December A+ plan (definition, principles, release train, ordering, exclusions) and the September audit through its project notes.

**Checked today:** the engine repository’s main branch is still at the September commit `86c59fd`, and PR 82 is still open. I read the current code of Maskil (17 December), Versed (default branch, last commit 26 August) and LH Worship Setlist (10 December) to see how each reaches Scripture search.

**Not re-measured:** every engine figure here comes from the earlier audits, which ran on the hash-verified v0.14.0 release. I ran no new searches. The theme research’s own figures were never re-run on the release database.

**Not checked:** Maskil’s live deployment, any unmerged Versed branches (the repository was pushed to today), and whether a Swift app can run the engine through the system JavaScript runtime as an alternative to the service. The gain figures for moves 3 and 4 are the earlier documents’ projections, not measurements.
