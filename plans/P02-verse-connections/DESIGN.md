# P02 — Search rules, word coverage and verse connections (design plan)

Status: DRAFT, rev 2, 2026-12-26

**Review state.** Rev 1 went through two internal review rounds (no item
passed) and two outside audits that ran the real engine (Codex: "build after
changes, C+"; Google: "do not build, D+"). Both audits were checked and hold.
Rev 2 is a rewrite along the direction both audits recommend. It has **not**
been through the critic loop, and the theme-and-search research delivered with
it (`THEMES-AND-SEARCHES.md`) is expected to change Items 4 and 6 once Jesse
has reacted to it. The critic loop and a second outside audit run after that.
Rev 1 is kept unchanged at `reference/DESIGN-rev1.md`.

This is a design plan: what will be built and why. It changes no product
code. Every number was measured on 2026-12-26 on `main` at `86c59fd` (engine
0.14.0). Search behaviour was measured on the full-Bible test database built
from the repository; speed and size were measured on the shipped v0.14.0
`content.db`. `RESEARCH.md` §8 gives the command behind each number and the
scripts are in `evidence/rev2/`.

## What changed from rev 1

1. **New: the search rules.** Rev 1 never wrote down how a search actually
   works. Rev 2 does, from the code, and then states twelve rules a search
   must keep (Jesse, 13:33 ET: "What is the actual search process and how does
   it intertwine with the themes and word association").
2. **Dropped: the lift rule** (rev 1 Item 7). Both audits showed it kept six
   of the seven bad first results it was written to remove and pushed good
   verses down. The fault is fixed where it starts instead (Item 2).
3. **Dropped: admitting reading results into the same table as hand-chosen
   passages** (rev 1 Item 8). Both audits showed it disturbs hand-set results
   in several ways. Reviewed-reading passages now go on their own shelf
   (Item 7), and that shelf is not approved until it has been run on the
   engine.
4. **Changed: word coverage is key words only**, as Jesse first suggested.
   Rev 1 indexed every word including "the" and "and"; that did not fit the
   size budget and added nothing a person searches for.
5. **Changed: the unit of review is the answer a person sees**, not a
   passage-theme pair in isolation (Codex's central finding: a true link can
   be a false answer to the question typed).
6. **Changed: the reading no longer feeds search directly.** It produces an
   inventory. Passages enter search one theme at a time, each against a search
   that fails today.
7. **New: nothing about ordering is written into this plan until it has been
   run on the real engine.** Rev 1 broke this three times. In rev 2 the rules
   that have been run say so with their numbers; the rules that have not are
   marked NOT YET RUN and block approval of their own item.
8. **Corrected facts.** P01 rev 4 *does* contain a review of every theme
   wording's first result (its step 8a); rev 1 said it had been removed. The
   size budget is 184,549,376 bytes and the shipped file is 176,074,752, which
   leaves 8,474,624 bytes (8.08 MiB). Matthew Henry died in 1714, so "the
   nineteenth century or earlier" was the wrong way to describe the source
   list. Scripts no longer assume one machine's folder layout.

## Intent sheet

**Goal (Jesse's words).**

- 2026-12-25: "I want the absolute priority to be biblical integrity and
  theological accuracy. … Every decision must align with the goal of ensuring
  everything is valid theologically with a non denominational, Jesus centered
  view of scripture. Use the resources for connections and trusted sources.
  Build off the connections already made."
- 2026-12-26, 09:27 ET: "carefully having a thread go verse by verse and
  consider what theme or search could coordinate with, along with a score of
  how well it fits that theme. … I need it to be quick but also thorough."
- 2026-12-26, 09:46 ET: "I also want word association to work, not just
  themes. Themes should take priority, but I want every verse covered in some
  way. If a verse doesn't have a theme association, a search of a word in
  that verse would still work. It would just be lower priority. Maybe just
  key words? Conjunctions and all wouldn't work maybe. I like the critic
  review aspect to ensure integrity."
- 2026-12-26, 13:33 ET: "I think we need to consider not just the word
  association, but also the rules for searches. What is the actual search
  process and how does it intertwine with the themes and word association.
  … before we start going through the whole Bible, I want to have a solid
  plan for what we're looking for."

**Keep list.** Nothing below changes unless an item names the exact change.

- The six non-negotiables in `CLAUDE.md`: no AI at runtime; determinism; the
  engine does no I/O; one tokenizer; explanations are part of the contract;
  no theology scores.
- The 289 theme files in `ontology/concepts/`: their 1,654 search wordings,
  their 1,821 passage links, the hand-set weight on each link and the order
  those weights produce.
- The 16 `remembered-…` themes, each built to hold one or two passages.
- Exclusions already recorded in theme files and in golden fixtures
  (`mustNotRank`, `mustNotLead`).
- `docs/DOCTRINAL-BASIS.md` and the rule that disputed questions are labelled
  and never decided by the engine.
- The 549 golden fixtures. Every engine rule in this plan was run against
  them and adds no failure.
- The fixtures-first rule for data: write the search and its expected answer
  first; `NO MEASURABLE EFFECT` means do not merge.

**Must list.**

1. The search process is written down in plain language and matches the code.
2. Themes take priority over word matches.
3. Every verse can be found by any key word printed in it. Function words
   ("and", "the", "of") are not searchable on their own.
4. A result's stated reason never claims more than is true.
5. A reviewed connection can only improve what a person sees. It may never
   move, split or hide a hand-chosen passage or a quotation.
6. The reviewer judges the answer as the person will see it for the search
   they typed, including the exact range of verses shown.
7. Every connection names a source from a closed list and a recorded reason.
8. Critic review stays: an independent second reader on every record, a
   different model family on a sample, and a machine gate.
9. Every ordering rule is run on the real engine before it is approved.
10. The list of themes and searches the readers work from is fixed before the
    reading starts.

**Out of scope.**

- Stripping question frames such as "bible verses about" (measured below; it
  belongs to P01's engine release so there is one change to wording handling,
  not two).
- Scoring every word match instead of the first 200 (measured below; it
  changes one search in five and needs its own review).
- New translations, a hosted service, app changes.

## Summary in plain language

A search today tries five things in order: is it a reference, is it a
quotation, which words match, which themes match, and what is connected to
those themes. It adds up points for each verse and shows the highest totals.
Themes and words meet in that sum. A hand-chosen theme passage is worth up to
40 points, a full quotation up to 60, and everything from loose word matches
together is capped at 30, so themes already outrank plain word matches. The
trouble is in four places. A part of what you typed can be treated as if it
were the whole quotation. Word search only looks at the first 200 matching
verses in Bible order. Most real searches never reach a theme at all. And a
search that reaches nothing still shows scattered verses as if they were an
answer.

This plan fixes those in order of safety. First the rules are written down
and the quotation fault is fixed (run on the engine: 13 searches change out of
2,518 and no golden fixture breaks). Then every key word gets a complete list
of the verses that print it, shown under the ranked results, so every verse is
reachable. Then the searches people actually type are measured against the
themes, and the gaps are closed one search at a time, crisis searches first.
Only then does the verse-by-verse reading start, against a fixed list of what
to look for, and its results enter search one theme at a time on their own
shelf, each against a search that fails today.

## How a search works today

This section describes engine 0.14.0 as it is, read from
`engine/src/createEngine.ts` and the files it calls. Points are the engine's
own; a result's score is the sum of its points.

**Words first.** Before anything else the engine reduces what was typed to
its **key words**. It drops 173 function words ("the", "and", "to", "up",
"how", "what"), drops words under three letters, and trims endings so
"praying" and "prayer" meet. `ready to give up` has two key words: `ready`
and `give`. This one step explains several of the faults below.

| Step | What the engine does | Most points | What the result says |
|---|---|---|---|
| 1. Reference | If the text is a reference ("Ps 46", "John 3:16-18") it opens that passage and stops. A broken reference gets a "did you mean". | 100 | the passage itself |
| 2. Full quotation | For two or more words: looks for the typed words, in order, anywhere in a verse. Three key words or more earn the full 60; two earn 40; one earns word-match standing only. | 60 | "Exact phrase" |
| 2b. Partial quotation | If no verse holds the whole text, it finds the longest run of three or more typed words that some verse does hold. The run must carry two key words. Points shrink with the share of key words covered. | 60 × share | `Contains "…"` (but see Fault 1) |
| 3. Spelling | A typed word found nowhere in the Bible text, book names, theme wordings or commentary vocabulary is replaced by the one closest spelling, and the change is shown. | none | "Showing results for …" |
| 4. Word matches | Finds verses holding any key word. Keeps the **first 200**, ordered by how many different key words they hold and then by Bible order. Scores them by how much of the search's meaning they cover, with rare words counting more, plus a little for words standing close together. | 10 + 6 | "Shared words: …" |
| 4b. Other translations | Verses known by another translation's wording. | 14 | "Also worded as …" |
| 5a. Preached vocabulary | Words that admitted commentaries use about a passage. | 8 | "Preached vocabulary: …" |
| 5. Themes | See below. | 40 per theme | "Theme: …" |
| 5 (continued). Related themes and cross-references | Passages of themes one step away, and cross-references from the matched theme's passages. | 12 and 6 | "Related theme: …", "Cross-referenced from …" |
| 5b. Named phrases | If the whole text equals a recorded hymn line or phrase, its theme or passage is added. | 40 | names the hymn and the theme |
| 6. Adding up | Per verse: reference, quotation and theme points count in full. Everything else is "weak" and all weak points together are capped at 30. | | |
| 7. Order and cut | Highest score first. Ties go to the result with a quotation or theme behind it, then Bible order. Results with only weak reasons are limited to three per chapter. The top 50 are kept. | | |
| 8. Passages | Neighbouring verses that came from one hand-chosen passage are joined back into that passage. The first 25 rows are returned. There is no second page. | | one row per passage |

**How a theme is reached (step 5).** Each theme has a list of wordings people
might type ("want to give up", "lose heart"). A wording fires its theme when
**every key word of the wording appears among the typed key words**, in any
order. If several wordings of one theme fire, the longest wins. Every passage
hand-linked to that theme then enters the results with

    40 points × the passage's hand-set weight × how specific the wording is × how much of the search it explains

A one-word wording counts 0.55, two words 0.70, three 0.85, four or more 1.0.
If the wording *is* the whole search (two key words or more) it counts in
full. "How much of the search it explains" is the square root of the share of
typed key words the wording covers. A one-word wording inside a longer search
that carries under a fifth of the search's meaning is only a hint ("Theme
cue", weak points). A verse named by more than one fired theme gets each
theme's points, up to three.

**How themes and words intertwine.** They are not two separate lists. Every
verse collects points from every step, and one sum decides the order:

- A verse that is a hand-chosen passage *and* holds the typed words gets both.
  This is why Psalm 42:5 scores 73 for `want to give up`: theme points plus
  word points.
- A hand-chosen passage that shares no word with the search still appears, on
  theme points alone. This is the only way the engine finds a passage that
  does not contain what was typed.
- A verse with word matches only can never score above 30, so it sits below
  any well-matched theme passage. Themes already take priority over plain
  words.
- A quotation outranks a theme passage: 60 against 40. That is right when the
  person is quoting a verse, and wrong when the "quotation" is an accident
  (Fault 1).
- When no theme fires, word matches are all there is, and they are shown with
  no sign that nothing reviewed stands behind them (Fault 5).

**A worked example: `ready to give up`.** Key words: `ready`, `give`. Step 2
finds no verse with the whole text. Step 2b finds "ready to give" in 1 Peter
3:15 ("always be ready to give an answer"). That run holds both key words, so
the engine counts it as covering the whole search: 40 points, labelled "Exact
phrase". Word points bring it to 49.4. Step 5 fires the theme "Do not lose
heart" through the wording "ready to give up", and its passages enter at up to
40 points; Psalm 42:5 reaches 41.6. So the first result for a person who is
ready to give up is a verse about defending the faith, above the passages a
person chose for them.

## What is wrong today (measured)

**Fault 1. A part of what was typed is scored as the whole.** When the words
left out are all function words, the engine treats a partial match as
complete and labels it "Exact phrase". Among 8,534 searches (the 1,649 theme
wordings, four question forms of each, the golden searches and the battery)
this happens in 619, and in 597 of those the first result carries that label.
Most are harmless: 602 are question forms such as `what is the fear of the
lord`, where the run is the saying itself. The harmful ones:

| Search | First result today | Why it is wrong |
|---|---|---|
| `ready to give up` | 1 Peter 3:15, "ready to give an answer" | "up" was dropped |
| `god will deliver you` | Deuteronomy 7:23, God delivering nations to destruction | "you" was dropped |
| `how to seek god` | Job 8:5, Bildad's speech | the words match; the speaker is one God rebukes |
| `the wicked get away with it` | Psalm 139:19, "…kill the wicked. Get away from me" | the match runs across a full stop |
| `good works in the bible` | Titus 2:7, "…of good works. In your teaching" | the match runs across a full stop |

**Fault 2. Word search sees only the first 200 matches.** `father` never
returns John 10:30; 35.6% of all verse-and-word pairs lie beyond the window
(rev 1 measurement). Words under three letters (`ox`, `Og`, `go`) and a few
whose trimmed form is a function word (`willing`, `others`, `might`) return
nothing. The Bible text uses the curly apostrophe for both possessives and
closing quotation marks, and the engine strips apostrophes, so `God's` is read
as `gods`: `gods will` leads with Exodus 20:3, "no other gods".

The window also has a side effect nobody chose. Because it fills in Bible
order, hand-chosen passages early in the Bible collect word points and later
ones do not. Scoring every match instead changed the first result in 59 of
2,008 searches. In 34 of those the first result was a theme passage, and the
new first passage was later in the Bible 25 times, in the same book 7 times
and earlier twice. It moved from the Old Testament to the New 14 times and
never the other way.
`rest` leads with Isaiah 40:31 today and with Matthew 11:28-30 when every
match is scored. This is reported as a finding, not fixed here (see Out of
scope and Decision 4).

**Fault 3. Most real searches never reach a theme.** Of 6,712 topics that
people typed into a topical Bible site, 1,481 (22%) fire a theme and 769
(11%) return nothing at all. Of the 28 most-searched single words on Bible
Gateway, nine reach no theme: `spirit`, `heart`, `light`, `children`, `god`,
`heaven`, `father`, `repent`, `strength`. `alcohol`, `homosexuality`,
`dating`, `christmas` and `easter` return nothing. Where a theme fires, at
least one of the first five results is a passage the topical site's users
also chose in 74% of searches; where none fires, 31%. Of 251 everyday topic
words and names run separately, 132 fire no theme; read one by one, 81 of
those already have a fitting theme and lack only the word (the sorting is the
author's reading, not a measurement). Full figures are in
`THEMES-AND-SEARCHES.md`.

**Fault 4. The commonest way of asking weakens the answer.** "bible", "verse"
and "about" are treated as key words. `peace` leads with a theme passage at 23
points; `peace bible verses` shows the same passage at 5 points on word
standing. Across the 1,649 theme wordings, the first result is the same as
for the bare wording in 1,415 when "bible verses about" is put in front and in
1,184 when "what does the bible say about" is put in front. P01 owns this fix.

**Fault 5. A search that reaches nothing reviewed still looks answered.**
`god hates me` fires no theme and shows Deuteronomy 16:22, Malachi 2:16 and
Job 16:9. `i want to kill myself` shows Acts 7:28 and Exodus 4:24. `i hate
myself` shows John 15:23 and Ecclesiastes 3:8. Nothing tells the person, or the
app, that no reviewed passage stands behind these.

**Fault 6. A search can be captured by the wrong theme.** `does god hear me`
fires "Obedience to the word" (through "hear") and leads with Matthew
7:24-27. `i lost my job` fires "Work as for the Lord" and leads with
Colossians 3:23. `i cant forgive myself` fires "Forgiving others" and leads
with Matthew 18:21-22. Each link is true of its theme; none answers the
question.

**Fault 7. The passage shown is not always the passage reviewed.** `clean and
unclean` shows "Leviticus 11:1-47" assembled from 30 of its 47 verses. The
joining step labels a row by its first and last surviving verse.

## The search rules

These are the rules a search must keep. "Today" means the engine already
keeps it. "Run" means the change was run on the real engine and the result is
given. "NOT YET RUN" means it must be run before its item can be approved.

1. **A reference opens the passage.** Nothing else competes with it. Today.
2. **A full quotation leads.** If a verse holds everything typed, word for
   word, with three key words or more, it comes first. Today.
3. **A partial match says "Contains", never "Exact phrase".** Run: no result
   moves; only the label changes.
4. **A partial match counts as a quotation only when it has earned it.** It
   keeps quotation standing if it holds three key words in a row, or if the
   only typed words it leaves out are question openers in front of it
   ("what", "who", "how", "is", "the" and a short fixed list). Otherwise it is
   a word match. Run: see Item 2.
5. **A quotation does not run across a full stop or a question mark.** Run:
   see Item 2.
6. **A theme is reached only through a reviewed wording, and hand-chosen
   passages keep their hand-set order.** Today. Nothing added later may
   change that order.
7. **Every verse can be found by every key word printed in it.** The complete
   list, in Bible order, with a count, is available under the ranked results.
   Function words are not searchable alone. New: Item 3.
8. **Reviewed-reading passages sit on their own shelf.** They are shown after
   the hand-chosen passages of the same theme, marked as such. They never
   seed cross-references or related themes, never change the range of a
   hand-chosen passage, and never displace a quotation. NOT YET RUN: Item 7.
9. **What is shown is what was reviewed.** A row's range is the range a
   person reviewed, or it is shown verse by verse. NOT YET RUN: Item 7.
10. **A search that reaches no reviewed theme says so.** Word matches are
    still shown, as word matches. For a listed set of crisis wordings the
    engine shows reviewed passages or the plain statement, never scattered
    word matches. New: Item 4.
11. **Every result states its reason, and the reason is true.** Today's
    contract, strengthened by rule 3.
12. **No ordering rule is approved on paper.** It is run on the real engine
    over every theme wording, the question forms, the golden fixtures and the
    list of real searches, and the changed first results are read by a person
    or critic before approval. New, and binding on this plan itself.

## The plan items

**Tiers, dependencies and critic focus.** Every "Done when" below is class
PASS (the item cannot pass a build without that proof) unless it says
otherwise. Proofs are obtainable in a cloud container with the repository,
`engine/dist` and `pipeline/output/fixture.db`.

| Item | Tier | Depends on | Affects |
|---|---|---|---|
| 1 Rules page | Normal | none | Items 2, 3, 4 and 7 each add their fixture to the page |
| 2 Quotation fix | High (changes ordering) | 1 | every search that uses the partial-match step; `ENGINE_VERSION`; the three consumer apps' pins |
| 3 Key-word list | High (public method) | none; replaces P01 Item 10 | consumer contract (§5); the Caesar check in Item 2 |
| 4 Unreached, wrong and crisis searches | High (harm) | (a), (b): none. (c) to (e): Item 5 and Jesse's decisions on the theme list | golden gate (`mustNotRank` range); a public result field (§5); spelling correction |
| 5 Soundness standard | High | none | Items 4(c) to (e), 6, 7; `docs/DOCTRINAL-BASIS.md` |
| 6 Reading as inventory | Normal (cannot reach search) | 5; the frozen list; Jesse's decisions | Items 7, 8 |
| 7 Admission shelf | High (schema and ordering) | 5, 6; its own engine run | schema; `ENGINE_VERSION`; size budget; consumer pins |
| 8 Pilot | Normal | 2, 4(a), 7's engine run | go or no-go for Item 6 at full scale |

Critic focus, per item:

- **1.** Each rule matches the code at a cited file and line. Each rule names
  a fixture that fails when the rule is broken. The worked example reproduces.
- **2.** The three changes are exact enough that two builders would write the
  same code: the opener list is closed and printed; "in front of it" and "key
  word" are defined. The result table reproduces from `evidence/rev2/`. The
  changed results were read, not only counted. Searches outside the tested
  set were tried. Labels stay true (CLAUDE.md non-negotiable 5).
- **3.** The list is complete for a tested word. No existing ranked result
  changes. Apostrophe and hyphen behaviour is specified by example. The public
  method is checked against §5. The engine still does no I/O.
- **4.** Every crisis wording has a fixture written first. "No word-only
  result on the first page" is defined so a test can check it. The public
  field is checked against §5. Teaching a word to stop spelling correction
  does not break a real misspelling fixture.
- **5.** Each rule can be applied by a reviewer and checked by a second. The
  scope statement labels and does not adjudicate (non-negotiable 6). Each
  guard and the speaker flag name the mechanism that enforces them, or are
  marked NOT YET RUN.
- **6.** Nothing a reader writes can reach a search result. The fixed list
  exists before reading starts. The record's fields are defined.
- **7.** The engine-run conditions are complete and measurable. The admission
  gate cannot report a pass for a check that did not run.
- **8.** The hard set and the go conditions are fixed before the pilot runs.

### Item 1 — Write the search rules into the repository

**What.** The two sections above become `docs/SEARCH-RULES.md`, with one
golden fixture per rule so a rule cannot be broken silently.

**Why.** Three plans in a row argued about ordering without a shared written
description of what the engine does. Auditors, future threads and Jesse need
one page to point at.

**Done when.** The page exists; each rule names its fixture; a reader who has
never seen the code can predict the worked example's result.

### Item 2 — Fix the partial-quotation fault at its root

**What.** Three changes in the quotation step, shipped together with an
engine version bump:

- (a) A partial match is labelled `Contains "…"` (rule 3).
- (b) A partial match with only two key words keeps quotation standing only
  when what it leaves out is a question opener in front of it; otherwise it
  is scored as a word match (rule 4). Partial matches with three key words or
  more are unchanged.
- (c) A match whose words cross a full stop or question mark in the verse is
  not a quotation (rule 5).

**Why this and not something simpler.** Three candidates were run.

| Candidate | First results changed | Bad first results fixed | Good results lost |
|---|---|---|---|
| Score every partial match by its share of the typed words | 92 of 619 | 2 of 5 | Luke 20:25 and Mark 12:17 for the Caesar saying; the question forms were not read |
| Every two-key-word partial match becomes a word match | 6 plain, 126 question forms | 3 of 5 | `what is eternal life` loses John 17:3 from the first five |
| **(b) and (c) as written** | **5 plain, 5 question forms, of 2,518** | **4 of 5** | see below |

The middle candidate looks cleaner and is wrong: for `what is eternal life`
the two-key-word run "is eternal life" is exactly what John 17:3 says. No
golden fixture caught that loss, which is why the changed results were read
and not only counted.

**Result of the chosen rule, run on the engine** (2,518 searches: all 1,649
theme wordings, every golden search, the 619 fault cases): 13 searches change
in their first five, 10 change first result, and the 549 golden fixtures show
no new failure.

| Search | Before | After |
|---|---|---|
| `ready to give up` | 1 Peter 3:15 | Psalm 42:5, then Galatians 6:9 |
| `god will deliver you` | Deuteronomy 7:23 | 1 Samuel 17:37, then 2 Samuel 22:17-20 |
| `the wicked get away with it` | Psalm 139:19 | Psalm 73:3, then Psalm 73:16-17 |
| `good works in the bible` | Titus 2:7 | Titus 2:14 |
| `what is eternal life` | Romans 6:23, John 17:3 | unchanged |
| `what God has joined together` | Matthew 19:3-9, Mark 10:9 | unchanged |
| `abba father` | Romans 8:15 | unchanged (an exclamation mark is not a full stop) |
| 19 well-known quotations and near-quotations tested by name (John 3:16, Psalm 23:1, Proverbs 3:5-6, Hosea 6:6 and others) | | all unchanged |

**What it costs, stated plainly.**

- `give to caesar what is caesars` loses Luke 20:25 and Mark 12:17 from its
  first five (Matthew 22:15-22 leads). The true cause is the apostrophe in
  "Caesar's": the whole saying fails to match the text. Item 3's apostrophe
  work should restore it, and that is a check in Item 3.
- `no god besides me`: Isaiah 45:21-22 moves from second to fourth.
- `god is testing me`: Deuteronomy 13:3 moves from second to fifth.
- `how to seek god` is **not fixed**. "how" is a question opener, so the run
  "to seek god" keeps its standing and Job 8:5 still leads. The words do
  match; what is wrong is who is speaking. That is a judgement about the
  answer, handled in Items 4 and 5 (a guard on speeches God rebukes), not by
  a word rule.

**Limits.** The searches tested are theme wordings, golden searches and
question forms. They are not a log of what people type. Change (c) touched
only five matches in this set; it is cheap and correct but small.

**Done when.** The table above reproduces from `evidence/rev2/`; one golden
fixture per row is added; `ENGINE_VERSION` is bumped in the same commit; the
changed-results list is attached to the pull request.

### Item 3 — Every verse can be found by its key words

**What.** A complete word list under the ranked results: for a typed key
word, every verse that prints it, in Bible order, with the total count and
pages. The ranked results above it are untouched.

- Key words only. A word on the 173-word function list is not searchable
  alone; the result says so plainly.
- Short words that are real words or names (`ox`, `Og`, `go`) are listed.
- The curly apostrophe is read correctly: `God's` finds "God’s" and is not
  confused with `gods`; a closing quotation mark is not read as an apostrophe.
  The Bible text holds 9,406 curly apostrophes and no straight ones.
- A hyphenated word matches as printed.
- The count is the count of verses actually listed.

**Why a list beside the ranking and not a change to the ranking.** Jesse's
requirement is that a verse with no theme can still be found by its words, at
lower priority. A list under the ranked results does exactly that and changes
no existing result. The alternative, scoring every match inside the ranking,
was run: it changes the first five results in 394 of 2,008 searches and the
first result in 59, breaks four golden expectations, and reorders theme
passages (Fault 2). That may well be worth doing, but it is a ranking change
that needs every changed result read, so it is a separate decision.

**Why this is small.** The engine already stores every key word of every
verse with its position (`verse_tokens`), and the exact printed words
(`verses_fts`). Codex confirmed a lookup through the printed-word index plus a
text check misses none of 600,311 verse-and-word pairs. No new table is
needed, so the size budget is not touched.

**Relation to P01.** P01 Item 10 is an exact lookup (`concordance(words)`)
planned for its last release. This item is the same feature with the
requirements above; it should be built once, and earlier. It adds a public
method, so the consumer contract (implementation plan §5) is checked first.

**Speed, measured.** Listing every match for 35 common single words on the
shipped database: median 20 ms against 13 ms today, slowest 70 ms.

**Done when.** `father` lists John 10:30; `ox`, `Og` and `go` list their
verses; `God's` and `gods` give different lists; `and` gives the plain
statement; `give to caesar what is caesar's` matches Luke 20:25 and Mark
12:17 as a full quotation; every count equals the rows listed; no golden
fixture changes.

### Item 4 — Close the searches that reach nothing, or the wrong thing

**What.** Work from the measured list of real searches, not from the Bible
outward. Four kinds of fix, each fixtures-first:

- (a) **Crisis wordings first.** `god hates me`, `i want to kill myself`,
  `kill myself`, `i hate myself`, `nobody would miss me`, `too far gone for
  god`, `suicide and death`. Each gets reviewed passages through an existing
  theme, or the plain "no reviewed passage" statement. Guards (`mustNotRank`)
  are checked over the whole first page, not the first ten: Mark 6:25 sits
  eighteenth for `want to give up` today.
- (b) **The plain statement** (rule 10). When no theme fires, the result says
  so in a field the apps can show. This is a public type change (§5).
- (c) **Wording gaps.** The theme exists and the everyday word does not reach
  it: `divorce`, `repent`, `alcohol`, `wife`, `courage`, `greed`. One wording,
  one fixture, one reading of the result. A word with several senses
  (`heaven`, `spirit`, `heart`, `children`, `father`, `light`) gets a recorded
  decision first: one theme, several, or left to word search.
- (d) **Wrong captures.** `does god hear me`, `i lost my job`, `i cant
  forgive myself`, `sex before marriage`. Either the wording is narrowed or a
  guard is added.
- (e) **Spelling correction on real words.** `unforgiveness` is corrected to
  "forgiveness" and shows the theme God's forgiveness; `remarriage` becomes
  "marriage"; `bullying` becomes "bull" and leads with Hebrews 10:4. These
  words are taught as wordings so that correction never runs on them.

New themes are a separate decision, set out in `THEMES-AND-SEARCHES.md`.

**Why first.** These harms exist today and do not depend on the reading. Both
audits put them ahead of any expansion.

**Done when.** Each search in (a), (c) and (d) has a fixture that failed
before and passes after; the admission report shows a measured effect; no
crisis wording shows a word-only result on its first page.

### Item 5 — The soundness standard, applied to the answer

Kept from rev 1 Item 2: the closed source list, the rule that disputed
questions are labelled and never decided, the reserved passages, and the
recorded reason on every link. Changed after the audits:

- **The question reviewed is the answer.** For each proposed link the
  reviewer sees the search a person would type, the row exactly as the engine
  would show it (range, label, position), and asks: is this a faithful thing
  to show this person for this search? Only then is fit graded.
- **Scope is stated.** The standard is evangelical Protestant in its shared
  core and says so, with the disputed list extended (creation days, the
  nature of hell, war and peace, Sabbath, tithing, baptism, gifts of the
  Spirit, men and women in ministry).
- **Christ-centred reading is a rule, not a hope.** Old Testament passages
  the New Testament reads of Christ, the parables and the Gospel narratives
  are not graded down for being indirect.
- **Guards for misuse.** Passages that have been used to keep people in harm
  (1 Peter 2:18, Ephesians 5:22-24 in abuse; 2 Chronicles 7:14 as a national
  promise) carry a recorded guard naming the searches they must not answer.
- **Speaker and setting.** Words spoken by Job's friends, by Satan, or quoted
  from opponents are flagged, and a flagged verse may not lead a search on
  word standing.
- **Sources.** The closed list tilts toward one tradition. Widening it
  (church fathers, Wesley, others in the public domain) is Jesse's decision
  (Decision 7).
- **"Supporting" is not a route to publication.** A passage graded
  "supporting" stays in the inventory; only "central" and "direct" passages
  are eligible for the shelf.

**Done when.** The standard is written into `docs/DOCTRINAL-BASIS.md`, each
rule with one worked example that meets it and one that fails it. Every guard
is a fixture: the named search must not show the guarded passage anywhere on
its first page. The speaker flag is run on a scratch engine over the speeches
of Job's friends before this item is approved (NOT YET RUN): the run lists
every search among the theme wordings and question forms whose first result
is a flagged verse on word standing, before and after.

### Item 6 — The verse-by-verse reading, as an inventory

Kept from rev 1 Items 1, 3, 4 and 5: one record per passage and theme, four
grades (central, direct, supporting, not about), a named source, the reason in
a sentence, an independent challenger who reads blind, calibration traps, an
outside model family on a sample, and recorded "no"s so the same question is
not asked twice.

What changes:

- **The readers work from a fixed list.** Before the reading starts, the
  themes, the questions people ask, the passage names and the guards are
  frozen (`THEMES-AND-SEARCHES.md` proposes them). A reader may propose an
  addition; a reader may not invent a name. The August sweep produced 85
  "new theme" notes that reduced to 44 real proposals because the list was
  open.
- **For each passage the reader records** which listed themes it belongs to
  and how well, which listed questions it answers, the names people know it
  by, who is speaking and to whom, and which searches it must not answer.
- **The output is an inventory file per book.** The engine does not read it.
  Nothing a reader writes can change a search result by itself.
- **Start from what exists.** The 3,807 August chapter tags not yet linked
  and Torrey's references are candidates the reader confirms or refuses, as
  in rev 1.

**Done when.** The frozen list exists as files in the repository before any
reading. A script validates every record against the format and the list. A
test shows that adding or removing an inventory file leaves the built database
byte-identical. Every record carries the challenger's verdict, and a record
the challenger doubts is dropped.

### Item 7 — Admission, one theme at a time, on its own shelf

**What.** A passage moves from the inventory into search only when: a search
fails today and is written as a fixture; the passage is graded central or
direct; its answer was reviewed (Item 5); and the admission report shows a
measured effect. Admitted passages are stored apart from hand-chosen ones and
shown after them (rule 8). The displayed range is the reviewed range (rule
9).

**NOT YET RUN.** The shelf's engine behaviour has not been built or run. Both
audits showed what goes wrong when new links share the table: 258 theme
wordings lose a hand-chosen passage from the first page, 52 hand-chosen
passages are split, 54 quotations are pushed down. Before this item can be
approved, a scratch build must show, on the engine, with at least 3,000 test
links: no hand-chosen passage moves, splits or leaves the first page; no
quotation moves; no cross-reference or related-theme result changes; and the
golden fixtures hold with test links present.

**Cost if all of it were admitted, measured on the shipped database.** 20,000
links add 2.1 MB and 60,000 add 6.5 MB, against 8.47 MB of room. A search
that leads with a theme passage takes a median of 28 ms with 20,000 extra
links and 40 ms with 60,000, against 24 ms today.

### Item 8 — Pilot

One easy book, one hard set, and nothing else until both pass. The hard set
is fixed in advance: Job 3 to 37, Psalms 88, 109 and 137, Ecclesiastes,
Matthew 5 to 7 and 24, Romans 9 to 11, 1 Corinthians 11 and 14, 1 Timothy 2,
Hebrews 6 and 10, 1 Peter 2 and 3, Revelation 20. The pilot cannot report
"go" unless Items 2 and 4(a) have shipped, the shelf has passed its engine
run, and an outside model family has checked a sample of the answers, not of
the links.

**Done when.** A pilot report gives counts by grade, the challenger's
disagreement rate, the calibration-trap results, the outside-family result on
a sample of answers, and the admission report for each theme tried, and
states go or no-go against the conditions above.

## Order of work

1. Items 1 and 2: the rules page and the quotation fix. One engine release.
2. Item 3 (with P01's lookup) and Item 4(a) and (b): word list, crisis
   wordings, the plain statement.
3. Jesse's decisions on the theme and search list; Item 4(c) and (d); Item 5
   written into `docs/DOCTRINAL-BASIS.md`.
4. Item 7's engine run on a scratch build.
5. Item 8, the pilot. Then Item 6 at full scale, and Item 7 theme by theme.

## Relation to P01

| Subject | Owner | Note |
|---|---|---|
| Release gates, schema 10, harm register | P01 | unchanged |
| Review of every theme wording's first result | P01 (step 8a) | rev 1 of this plan wrongly said it was removed |
| Question frames ("bible verses about") | P01 | measured here as Fault 4 |
| Exact word lookup | P01 Item 10 | Item 3 here gives its requirements and asks for it earlier |
| Partial-quotation fix | P02 Item 2 | should ship in the same engine release as P01's wording changes |
| Scoring every word match | neither yet | Decision 4 |
| Reading, inventory, shelf | P02 | |

P01 itself is waiting on Jesse (rev 4 was audited; a rev 5 was proposed).
The engine changes in both plans touch the same step, so they should be
released together.

## Risks and limits

- Every reviewer in this plan is an AI. The outside model family lowers the
  chance of a shared blind spot; it does not remove it. Jesse's merge remains
  the only human gate.
- The searches measured are the best public record of what people type, not
  a log from these apps.
- The golden fixtures did not catch the loss of John 17:3 in the rejected
  candidate. Fixtures are a floor, not proof.
- Timings are from a cloud machine. A phone is slower; the ratios should
  hold, and that has not been measured.
- `eval/baselines/rank-metrics.json` still does not exist, so `NO MEASURABLE
  EFFECT` cannot fire until three admitted runs create it.

## Decisions for Jesse

1. **Direction.** Take rev 2 to the critic loop and a second outside audit
   once you have reacted to the theme research. Recommended: yes.
2. **Quotation rule.** The narrow rule in Item 2 (recommended), or the
   broader one that also fixes more question forms but drops John 17:3 for
   `what is eternal life`.
3. **Word list.** Key words only, shown under the ranked results.
   Recommended: yes.
4. **Scoring every match.** It removes a quiet advantage for earlier books
   and changes one search in five. Recommended: treat it as its own ranking
   change inside P01, with every changed first result read.
5. **Theme and search list.** See `THEMES-AND-SEARCHES.md` for the proposed
   additions and the order.
6. **Sensitive subjects** (suicide, abuse, sexuality, abortion). Whether you
   want to see and approve the passages for these yourself before they ship.
   Recommended: yes, for these only.
7. **Sources.** Whether to widen the closed list beyond its present
   tradition.
8. **One release.** Ship this plan's engine changes together with P01's.
   Recommended: yes.

## For auditors

Run `evidence/rev2/README.md`. The claims most worth attacking: the rule in
Item 2 (is the question-opener list principled, and what does it break on
searches outside the tested set); whether a list under the results really
meets "every verse covered"; whether rule 8 can be built so that nothing
hand-chosen moves; and whether reviewing the answer, as Item 5 describes, is
practical at the scale of a whole Bible.
