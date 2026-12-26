# P02 — Search rules, word coverage and verse connections (design plan)

Status: DRAFT, rev 2 (second draft), 2026-12-26

**Review state.** Rev 1 went through two internal review rounds (no item
passed) and two outside audits that ran the real engine (Codex: "build after
changes, C+"; Google: "do not build, D+"). Rev 2 is a rewrite along the
direction both audits recommend. Its first draft (commit `483910d`) went to
nine critics, one per item and one for the theme note. **None passed: 18
blockers and 49 major faults**, most of them found by running the engine.
This second draft answers them; `CRITIC-LEDGER.md` lists every defect by
number and what was done. The critics' scripts and outputs are filed in
`evidence/rev2/critic-round1/`. Rev 1 is kept at `reference/DESIGN-rev1.md`.

This is a design plan: what will be built and why. It changes no product
code. Numbers were measured on 2026-12-26 on `main` at `86c59fd` (engine
0.14.0). Search behaviour was measured on the full-Bible test database built
from the repository (`pipeline/output/fixture.db`); speed and size on the
shipped v0.14.0 `content.db`. `evidence/rev2/README.md` gives the command
behind each number. Where a number is a critic's and was not re-run by the
author, the text says so.

## What changed in the second draft

1. **The quotation rule is replaced** (Item 2). The first draft's opener list
   and sentence rule broke exact two-sentence quotations and first-person
   variants. The new rule is narrower and was run on about 10,000 searches on
   both databases.
2. **The description of how a search works is corrected** in six places the
   critic found wrong, and the claim that hand-chosen passages keep their
   hand-set order today is withdrawn. They do not (rule 6).
3. **Crisis searches use the mechanism P01 already designed** (whole-search
   answer keys) instead of teaching key words, which would have sent `thou
   shalt not kill` to passages for suicide (Item 4).
4. **The speaker flag is withdrawn as an engine rule.** It never fired for the
   case it was written for and it collided with true quotations. Speaker data
   becomes a field of the reading and a cap on the grade (Items 5 and 6).
5. **The shelf is now designed, not only named** (Item 7), from a simulation
   of four designs; one of them leaves today's results untouched.
6. **The word list is defined** (what counts as a word, what a person sees,
   how it reaches the app) and is stated as an addition to P01's Item 10, not
   a replacement (Item 3).
7. **Spelling correction is a measured fault** (Fault 8): of 7,040 real
   searches, 291 are "corrected", and in 188 of them a real word is replaced
   by a different one.
8. **The theme word list is re-sorted** against the decisions already
   recorded in `ontology/lexicon-inventory.yaml`. Of the 81 words the first
   draft called "a fitting theme exists", 20 are safe to teach as they stand.
9. **Jesse's words and the dropped requirements are restored** in the intent
   sheet, and the decisions are consolidated into one numbered list.

## What changed from rev 1

1. **New: the search rules.** Rev 1 never wrote down how a search works.
2. **Dropped: the lift rule** (rev 1 Item 7). Both audits showed it kept six
   of the seven bad first results it was written to remove.
3. **Dropped: admitting reading results into the table of hand-chosen
   passages** (rev 1 Item 8). They go on their own shelf (Item 7).
4. **Changed: word coverage is key words**, as Jesse first suggested, shown as
   a complete list beside the ranked results.
5. **Changed: the unit of review is the answer a person sees**, not a
   passage-theme pair in isolation (Codex's central finding).
6. **Changed: the reading produces an inventory.** Nothing a reader writes
   reaches search by itself.
7. **New: no ordering rule is approved on paper** (rule 12). Rev 1 broke this
   three times and the first draft of rev 2 broke it again.
8. **Corrected facts.** P01 rev 4 does contain a review of every theme
   wording's first result (its step 8a). The size budget is 184,549,376 bytes
   and the shipped file is 176,074,752, leaving 8,474,624 bytes.

## Intent sheet

**Goal (Jesse's words).**

- 2026-12-25: "I won't have time to do 2. There are way too many connections.
  I'm going to put trust in the connections that are there and that you will
  add. However, I want the absolute priority to be biblical integrity and
  theological accuracy. Put that in your core documentation as you build.
  Every decision must align with the goal of ensuring everything is valid
  theologically with a non denominational, Jesus centered view of scripture.
  Use the resources for connections and trusted sources. Build off the
  connections already made."
- 2026-12-26, 09:27 ET: "I am considering a big project - carefully having a
  thread go verse by verse and consider what theme or search could coordinate
  with, along with a score of how well it fits that theme. Even multiple
  threads maybe covering different sections. They should rely on sources, the
  internet (Trusted sources), and theological reasoning. I'm imagining a sheet
  or json or something that that is well organized that can be rapidly called
  or something. … I really want a thorough approach to this. … I need it to
  be quick but also thorough."
- 2026-12-26, 09:46 ET: "I also want word association to work, not just
  themes. Themes should take priority, but I want every verse covered in some
  way. If a verse doesn't have a theme association, a search of a word in
  that verse would still work. It would just be lower priority. Maybe just
  key words? Conjunctions and all wouldn't work maybe. I like the critic
  review aspect to ensure integrity. Can you write this up in a plan with a
  why behind it? I want to have others audit it".
- 2026-12-26, 13:33 ET: "I think we need to consider not just the word
  association, but also the rules for searches. What is the actual search
  process and how does it intertwine with the themes and word association.
  After you update the plan, let's consider the themes before we start going
  through the Bible. … I'm not sure if adding too many of these will slow
  things down, but I really want to consider what people will search for and
  before we start going through the whole Bible, I want to have a solid plan
  for what we're looking for".
- Recorded in P01 (2026-12-25), and binding here: "I don't really want to
  press any more into the safer part with cards and all that. I just want to
  worry about connecting to scripture. So, let's pull back on that aspect of
  the plan."

**Keep list.** Nothing below changes unless an item names the exact change.

- The six non-negotiables in `CLAUDE.md`: no AI at runtime; determinism; the
  engine does no I/O; one tokenizer; explanations are part of the contract;
  no theology scores.
- The 289 theme files in `ontology/concepts/`: their 1,654 search wordings,
  their 1,821 passage links and the hand-set weight on each link.
- **The results today's engine gives** for the theme wordings and the golden
  searches. Any item that changes one names it and shows the before and
  after. (The first draft said "the order the hand-set weights produce". That
  order is not what the engine shows today; see rule 6.)
- The recorded wording decisions in `ontology/lexicon-inventory.yaml`: 241
  refusals of a bare word, each with its reason, and the bare words admitted
  under 158 themes. A refusal is changed only by a recorded reversal with a
  fixture.
- The 16 `remembered-…` themes, each built to hold one or two passages.
- Exclusions recorded in golden fixtures (`mustNotRank`, `mustNotLead`).
- `docs/DOCTRINAL-BASIS.md` and the rule that disputed questions are labelled
  and never decided by the engine.
- The existing requirement on apps to show a crisis-resource card
  (`docs/implementation-plan.md` §5, `docs/CONSUMERS.md`). This plan neither
  changes nor implements it.
- The 549 golden fixtures.
- The fixtures-first rule for data: write the search and its expected answer
  first; `NO MEASURABLE EFFECT` means do not merge.

**Named exceptions to the Keep list in this draft:** parallel passages
added as hand links (Item 2); the per-search range repair (Item 7, rule 9).

**Must list.**

1. The search process is written down in plain language and matches the code.
2. Themes take priority over word matches.
3. Every verse can be found by any key word printed in it. Pure grammar words
   ("and", "the", "of") are not listed on their own.
4. A result's stated reason never claims more than is true.
5. A reviewed connection can only add to what a person sees. It may never
   move, split or hide a hand-chosen passage or a quotation.
6. The reviewer judges the answer as the person will see it for the search
   they typed, including the exact range of verses shown.
7. Every connection names a source from a closed list and a recorded reason.
   The internet may be a second witness, never the only one.
8. Critic review stays: an independent second reader on every record, a
   different model family on a sample, and a machine check.
9. Every ordering rule is run on the real engine before it is approved.
10. The list of themes and searches the readers work from is fixed before the
    reading starts.
11. **Every verse is read, in order**, and a log proves it (restored from
    rev 1; the first draft dropped it).
12. **Quick, but thorough:** the work is split so several threads can read at
    once, and the pilot measures the hours and cost before the full reading
    is started.
13. The result is stored in an organised file the engine's build can read
    quickly ("a sheet or json … that can be rapidly called").
14. No new cards, flags or special paths for sensitive searches. Fixing which
    Scripture such a search reaches is in scope; anything else is not.

**Out of scope.**

- Removing question frames such as "bible verses about" (P01 owns it; one
  change to wording handling, not two).
- Scoring every word match instead of the first 200 (Decision 5).
- New translations, a hosted service, the apps' own screens.
- The five subjects on hold for Jesse: homosexuality and sexual ethics,
  abortion, gender, an end-times theme, free will. Nothing in this plan adds a
  wording, passage or theme for them.

## Summary in plain language

A search today tries, in order: is it a reference, is it a quotation, which
words match, which themes match, and what is connected to those themes. It
adds up points for each verse and shows the highest totals. Themes and words
meet in that one sum. A hand-chosen theme passage is worth up to 40 points
per theme, a full quotation up to 60, and all loose evidence together is
capped at 30, so themes already outrank plain word matches.

The trouble is in six places. A part of what you typed can be scored as if it
were the whole quotation. Word search looks only at the first 200 matching
verses in Bible order. Most real searches never reach a theme. A search that
reaches nothing reviewed still shows scattered verses as if they were an
answer. Spelling "correction" rewrites real words into different ones. And a
few searches from people in distress lead with verses that could hurt them.

The plan fixes these in order of safety, and puts the verse-by-verse reading
after them, not before. First the rules are written down and the quotation
fault is fixed. Then the searches that lead with a harmful or wrong verse are
answered one by one, crisis searches first. Then every key word gets a
complete list of the verses that print it. Only then does the reading start,
against a fixed list of what to look for, and its results are shown in their
own section under the hand-chosen passages, one theme at a time, each against
a search that fails today.

## How a search works today

This section describes engine 0.14.0 as it is, read from
`engine/src/createEngine.ts` and the files it calls. Points are the engine's
own; a verse's score is the sum of its points, within the caps below.
`evidence/rev2/show-reasons.mts` prints every reason and its points for any
search, and the examples here were produced with it.

**Key words first.** Before anything else the engine reduces what was typed
to its **key words**. It drops 173 function words ("the", "and", "to", "up",
"how", "what"), drops words under three letters, and trims some endings:
"praying", "prayed" and "prays" all become `pray`. It does not join every
related form: "prayer" stays `prayer` and "loved" stays `loved`, so `praying`
and `prayer` are two different key words. `ready to give up` has two key
words: `ready` and `give`. This one step explains several faults below.

| Step | What the engine does | Most points | What the result says |
|---|---|---|---|
| 1. Reference | If the text is a reference ("Ps 46", "John 3:16-18") it opens that passage and stops. A broken reference gets a "did you mean". | 100 | the passage itself |
| 2. Full quotation | For two or more words: looks for the typed words, in order, in one verse. Three key words or more earn 60. Two key words earn 40. One key word earns word standing only (10 at most), still labelled "Exact phrase". | 60 | "Exact phrase" |
| 2b. Partial quotation | If no verse holds the whole text, and the text is 14 words or fewer, it looks for the longest run of three or more typed words that some verse holds, and takes the first such run it finds. The run must carry two key words. Points are 60 × the share of the typed key words the run covers × (key words in the run ÷ 3, at most 1). A run covering under half the key words is scored as a word match. | 60 × share | `Contains "…"` (but see Fault 1) |
| 3. Spelling | A typed word found nowhere in the Bible text, book names, theme wordings, other-translation wordings or commentary vocabulary is replaced by the closest spelling, and the change is shown. Words whose trimmed form is under 5 letters are never changed; 5 to 8 letters allow one edit; 9 or more allow two. | none | "Showing results for …" |
| 4. Word matches | Finds verses holding any key word. Keeps the **first 200**, ordered by how many different key words they hold and then by Bible order. Scores them by how much of the search's meaning they cover (rare words count more), plus a little for words standing close together. | 10 + 6 | "Shared words: …", "Matched words appear close together" |
| 4b. Other translations | Verses known by another translation's wording. Needs two matching words. Worth up to 14 beside other evidence and at most 6 alone. | 14 | "Worded this way in another translation: …" |
| 5a. Preached vocabulary | Words that admitted commentaries use about a passage. | 8 | "Preached vocabulary: …" |
| 5. Themes | See below. | 40 per theme, three themes at most | "Theme: …" |
| 5 (continued). Related themes and cross-references | Passages of themes one step away (about 6 points each in practice, two at most), and cross-references from the matched theme's passages (6, sharing one allowance with commentary co-citation). | 12 and 6 | "Related theme: …", "Cross-referenced from …" |
| 5b. Named phrases | If the whole text equals a recorded hymn line or phrase, its theme or passage is added. | 40 | names the hymn and the theme |
| 6. Adding up | Per verse: reference, quotation and theme points count in full. Everything else is "weak", and all weak points together are capped at 30. | | |
| 7. Order and cut | Highest score first. On an exact tie a theme result goes before a quotation, then Bible order. Results with only weak reasons are limited to three per chapter while there are enough others to fill the page. The first 25 are returned, plus up to 25 more kept in hand for the next step. | | |
| 8. Passages | Neighbouring verses of one hand-chosen passage are joined into one row. Neighbouring verses of one section that stand next to each other in the results are joined too. A row takes the score of its best verse and shows the reasons of all its verses. 25 rows are returned. There is no second page. | | one row per passage |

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
cue", weak points).

**How themes and words intertwine.** They are not two separate lists. Every
verse collects points from every step, and one sum decides the order.

- **Theme plus theme.** `want to give up` fires two themes, "Hope in despair"
  and "Do not lose heart". Psalm 42:5 is hand-linked to both, so it scores
  37.2 + 36.0 = 73.2 and leads. No word points are involved.
- **Theme plus word.** `hope` fires the theme "Hope". Jeremiah 29:11 scores
  22.0 from the theme and 2.3 because it also prints the word: 24.3.
- **Theme alone.** A hand-chosen passage that shares no word with the search
  still appears, on theme points. This is the main way a passage is found
  that does not contain what was typed. It is not the only way: related
  themes, cross-references, other-translation wordings, commentary vocabulary
  and named phrases can each bring one in, at weak points.
- **Words alone.** A verse with word evidence only can never score above 30,
  so it sits below any well-matched theme passage. Themes already take
  priority over plain words.
- **Quotation above theme.** A full quotation of three key words outranks one
  theme: 60 against 40. That is right when the person is quoting a verse, and
  wrong when the "quotation" is an accident (Fault 1).
- **Nothing reviewed.** When no theme fires and nothing is quoted, word
  matches are all there is, and they are shown with no sign that nothing
  reviewed stands behind them (Fault 5).

**A worked example: `ready to give up`.** Key words: `ready`, `give`. Step 2
finds no verse with the whole text. Step 2b finds "ready to give" in 1 Peter
3:15 ("always be ready to give an answer"). That run holds both key words, so
the engine counts it as covering the whole search: with two key words that is
40 points, labelled "Exact phrase". Closeness (5.7), shared words (2.4) and
commentary vocabulary (1.4) bring it to 49.4 (the three weak amounts are
rounded, so they sum to 9.5 here). Step 5 fires the theme "Do not lose heart"
through the wording "ready to give up": Psalm 42:5 gets 36.0 from it and 5.6
as a passage of the related theme "Hope in despair", 41.6 in all. So the
first result for a person who is ready to give up is a verse about defending
the faith, above the passages a person chose for them.

**Limits a reader of this section should know.** Texts over 14 words skip
step 2b. A typed number alone can be read as a reference. Spelling correction
never touches a word that occurs anywhere in the vocabulary, so a real word
with a different meaning is never repaired, and a real word missing from the
vocabulary is always "repaired" (Fault 8).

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
| `how to seek god` | Job 8:5, Bildad's speech | "how" was dropped; the speaker is one God rebukes |
| `the wicked get away with it` | Psalm 139:19, "…kill the wicked. Get away from me" | the match runs across a full stop |
| `good works in the bible` | Titus 2:7, "…of good works. In your teaching" | the match runs across a full stop |
| `giving up` | Job 11:20, Zophar: "their hope will be the giving up of the spirit" | one key word; the speaker is one God rebukes |

**Fault 2. Word search sees only the first 200 matches.** `father` never
returns John 10:30; 35.6% of all verse-and-word pairs lie beyond the window
(rev 1 measurement). Words under three letters (`ox`, `Og`, `go`) and words
whose trimmed form is a function word (`willing`, `others`, `might`) return
nothing. The Bible text uses the curly apostrophe (9,406 of them, no straight
ones) for possessives and for closing quotation marks alike, and the engine
strips apostrophes, so `God's` is read as `gods`: `gods will` leads with
Exodus 20:3, "no other gods".

The window also has a side effect nobody chose. Because it fills in Bible
order, hand-chosen passages early in the Bible collect word points and later
ones do not. Scoring every match instead changed the first result in 59 of
2,008 searches; in 34 of those the first result was a theme passage, and the
new first passage was later in the Bible 25 times. `rest` leads with Isaiah
40:31 today and with Matthew 11:28-30 when every match is scored. This is
reported as a finding, not fixed here (Decision 5).

**Fault 3. Most real searches never reach a theme.** Of 6,712 topics that
people typed into a topical Bible site, 1,481 (22%) fire a theme and 769
(11%) return nothing at all. Of the 28 most-searched single words on Bible
Gateway, nine reach no theme: `spirit`, `heart`, `light`, `children`, `god`,
`heaven`, `father`, `repent`, `strength`. Where a theme fires, at least one
of the first five results is a passage the topical site's users also chose in
74% of searches; where none fires, 31%. Of 251 everyday topic words and names
run separately, 132 fire no theme. Reading those against the themes' own
passages and the recorded wording decisions: **20 are safe to teach to an
existing theme as it stands**; the rest need passages first, a sense
decision, a ruling, or were refused on record for a reason that still holds
(`THEMES-AND-SEARCHES.md` section 3).

**Fault 4. The commonest way of asking weakens the answer.** "bible", "verse"
and "about" are treated as key words. `peace` leads with a theme passage at 23
points; `peace bible verses` shows the same passage at 5 points on word
standing. P01 owns this fix.

**Fault 5. A search that reaches nothing reviewed still looks answered.**
`god hates me` fires no theme and shows Deuteronomy 16:22, Malachi 2:16 and
Job 16:9. `i want to kill myself` shows Acts 7:28 and Exodus 4:24. `i hate
myself` shows John 15:23 and Ecclesiastes 3:8. Nothing tells the person, or
the app, that no reviewed passage stands behind these.

**Fault 6. A search can be captured by the wrong theme, and the worst harms
arrive through themes, not words** (critic's finding, Item 4 round 1).

| Search | What it shows today | Route |
|---|---|---|
| `my husband beats me` | Ephesians 5:22-24 second, 1 Peter 3:1-6 fifth | the theme "Godly marriage", through "husband" |
| `will i go to hell if i kill myself` | Mark 9:43-48 first | a theme on hell |
| `god will never forgive me` | Matthew 18:21-22 first | "Forgiving others", through the stored key word `forgive` |
| `i cant forgive myself` | Matthew 18:21-22 first | the same |
| `suicide and death` | Philippians 1:21-23 fifth | "God in the valley" |
| `does god hear me` | Matthew 7:24-27 first | "Obedience to the word", through "hear" |
| `i lost my job` | Colossians 3:23 first | "Work as for the Lord", through `job` |

Each link is true of its theme; none answers the search. In most of them the
route is a single key word: a bare word admitted on record (`husbands`,
`hell`) or a wording that reduces to one key word (`forgive`, `job`). 68 such
reduced wordings are recorded in `ontology/lexicon-inventory.yaml` as
awaiting review.

**Fault 7. The passage shown is not always the passage reviewed.** `clean and
unclean` shows "Leviticus 11:1-47" assembled from 30 of its 47 verses. The
joining step labels a row by its first and last surviving verse. A critic
found 17 theme wordings whose first page shows a hand-chosen range with
verses missing inside it (`critic-round1/item7/r9.json`).

**Fault 8. Spelling correction rewrites real words.** Of 7,040 real searches,
291 are corrected (240 different word pairs). Read one by one, 86 pairs are
right (`marrige` → marriage, `sheperd` → shepherd, `perserverance` →
perseverance). **154 pairs replace a real word with a different one**, in 188
searches: `islam` → "pslam", `evolution` → evaluation, `cremation` →
creation, `insecurity` → security, `hopelessness` → homelessness,
`unforgiveness` → forgiveness, `remarriage` → marriage, `unconditional` →
conditional, `bullying` → bull (leading with Hebrews 10:4), `lottery` →
pottery. Only 19 of the 154 are a dropped prefix, so a rule about prefixes
alone would not fix it. (`results/spelling-census.json`; the reading is the
author's, in `results/spelling-census-read.json`.)

## The search rules

These are the rules a search must keep. Each has a status and a proof.

| # | Rule | Status | Proof that fails when the rule is broken |
|---|---|---|---|
| 1 | **A reference opens the passage.** Nothing else competes with it. | Kept today | existing golden fixtures of kind reference |
| 2 | **A full quotation leads.** If one verse holds everything typed, word for word, with three key words or more, it comes first. | Kept today | existing remembered-phrase fixtures; Item 2 adds the two-sentence set (Job 1:21, Psalm 27:1, John 11:25, Isaiah 41:10, Matthew 6:10, John 15:5, Isaiah 6:8) as standing fixtures |
| 3 | **A partial match says "Contains", never "Exact phrase".** | Run: no result moves | new unit test on the label; fixture `ready to give up` asserts the reason text |
| 4 | **A reviewed wording is not a quotation of something else.** When the whole typed text is itself a theme wording, a partial match that leaves typed words out counts as a word match. | Run: Item 2 | fixtures for the eight changed first results |
| 5 | (Withdrawn. The first draft's rule that a quotation may not cross a full stop broke exact two-sentence quotations.) | | |
| 6 | **A theme is reached only through a reviewed wording, and nothing added later may change the results the engine gives today** for a hand-chosen passage. Hand-set weights fix the *theme* points; other evidence can and does reorder passages of one theme today (see below). | Half kept today; the second half is new and binds Items 4 and 7 | Item 7's byte-identical test; the changed-results list of any data change |
| 7 | **Every verse can be found by every key word printed in it**, in a complete list in Bible order with a count. Pure grammar words are not listed alone. | New: Item 3 | completeness test over every printed word of every verse |
| 8 | **Reviewed-reading passages are shown in their own section**, under the results, grouped by theme. They carry no points, seed nothing and move nothing. | Simulated by a critic; NOT YET BUILT: Item 7 | byte-identical `results` with and without the section |
| 9 | **What is shown is what was reviewed.** A row made from a hand-chosen passage shows that whole passage, never a range with verses missing inside. | NOT YET RUN: Item 7 | fixture on `clean and unclean`; a check over every theme wording |
| 10 | **A search answered by no reference, quotation or reviewed theme says so**, and its word matches are shown as word matches. A search on the harm list shows its reviewed passages and nothing else. | P01 Items 5 and 7 own both mechanisms; Item 4 supplies the list | P01's fixtures; Item 4's first-page fixtures |
| 11 | **Every result states its reason, and the reason is true.** | Today's contract, strengthened by rule 3 | gate G3 |
| 12 | **No ordering rule is approved on paper.** It is run on the real engine, on both databases, over every theme wording, the golden searches and the real-search list (`evidence/rev2/real-searches.txt`), and every changed first result is read before approval. | New, and binding on this plan itself | the changed-results list attached to the pull request |

**Why rule 6 was reworded.** The first draft said hand-chosen passages keep
their hand-set order today. A critic checked: for 978 of the 1,649 theme
wordings, two passages of the same theme appear in a different order from
their hand-set weights; in about 664 the cause is word points, and in 175 the
first result is affected. That is the engine working as designed (a passage
that also prints the typed words gains a little), and this plan does not
change it. What rule 6 promises is narrower and checkable: nothing this plan
adds may change what the engine returns today for those searches.

## The plan items

**Tiers, dependencies and critic focus.** Every "Done when" line below is
class PASS (the item cannot pass a build without that proof) unless it says
RELEASE or ADVISORY. Proofs are obtainable in a cloud container with the
repository, `engine/dist`, `pipeline/output/fixture.db` and the shipped
`content.db`.

| Item | Tier | Depends on | Affects |
|---|---|---|---|
| 1 Rules page | Normal | none | every later item updates the page in its own commit |
| 2 Quotation fix | High (changes ordering) | 1; Decision 3 for one repair | the partial-match step; `ENGINE_VERSION`; one theme file (a second on Decision 3); the three apps' pins |
| 3 Key-word list | High (public type, tokenizer rule) | P01 Item 10 (it is an addition to that item); Decision 4 | consumer contract §5; `CLAUDE.md` non-negotiable 4; Maskil's screen |
| 4 Harmful, unreached and wrong searches | High (harm) | (a): P01 Items 3 and 5, Decision 2. (b): P01 Item 7. (c): Item 5, Decisions 6 and 7. (d): P01 Item 8. (e): its own engine run | golden gate; harm register; `lexicon-inventory.yaml`; spelling correction; `ENGINE_VERSION` |
| 5 Soundness standard | High | Decisions 8 and 9 | Items 4(c), 6, 7; `docs/DOCTRINAL-BASIS.md` |
| 6a Reading: format, list, cards, shortlists | Normal (cannot reach search) | 5; Decision 7 (list freeze) | 6b, 7, 8 |
| 7 The separate section ("shelf") | High (schema, public type, ordering) | 5, 6a; its own engine run; Decision 10 | schema; fingerprint; `ENGINE_VERSION`; size budget; consumer contract; golden gate |
| 8 Pilot | Normal | 2, 4(a), 6a, 7's engine run | go or no-go for 6b |
| 6b Reading at full scale | Normal | 8 says go; Decision 12 | 7, theme by theme |

Critic focus, per item:

- **1.** Each statement matches the code at a cited file and line. Each rule
  has a proof that exists or is named for a later item. The worked examples
  reproduce with `show-reasons.mts`.
- **2.** The rule is exact enough that two builders would write the same
  code. The result table reproduces. Changed results were read, not only
  counted. Exact quotations, two-sentence quotations and first-person
  variants are in the tested set and unchanged. Labels stay true.
- **3.** "Word" is defined by example. The list is complete for a tested
  word. No ranked result changes. The person can actually reach the list.
  The tokenizer amendment is named as Jesse's decision.
- **4.** No crisis wording is taught by key words. Every registered search
  has a fixture over the whole first page, and negative fixtures protect the
  searches that share its words. Nothing here adds a card, flag or path that
  Jesse pulled back from. Bare words refused on record stay refused unless a
  reversal is recorded.
- **5.** Each rule can be applied by a reviewer and checked by a second. The
  scope statement labels and does not adjudicate. Every guard names what
  enforces it and says where it only detects.
- **6.** Nothing a reader writes can reach a search result. The record's
  fields are in one table. The four worked records can be written from this
  page alone. A log proves every verse was read.
- **7.** `results` is byte-identical with and without the section, on both
  databases. The gate can see the section. No check reports a pass that did
  not run.
- **8.** The books, sample sizes and stop conditions are fixed before the
  pilot runs, and the hard set covers narrative, parable, prophecy and law as
  well as Job.

### Item 1 — Write the search rules into the repository

**What.** The two sections above ("How a search works today" and "The search
rules") become `docs/SEARCH-RULES.md`.

- The page carries a line `Describes engine <version>`. A test fails when
  that version differs from `ENGINE_VERSION`, so nobody can change ordering
  without opening the page (`CLAUDE.md` already requires a version bump for
  any ordering change).
- Each rule row names its proof, as in the table above. A rule whose proof
  belongs to a later item is listed as "pending Item N", not as kept.
- The worked examples are produced by a script in the repository
  (`show-reasons.mts`, moved to `eval/scripts/`), and a test compares the
  page's printed numbers with the script's output.
- The limits are listed (14-word cap on partial quotations, the spelling
  length limits, numbers read as references, the first-found run).

**Why.** Three plans in a row argued about ordering without a shared written
description of what the engine does, and the first draft of this one
described it wrongly in six places. A page that is tested against the engine
cannot drift that way.

**Done when.**

1. `docs/SEARCH-RULES.md` exists and its version line equals
   `ENGINE_VERSION`. Proof: the version test, in CI.
2. The three worked examples (`want to give up`, `hope`, `ready to give up`)
   print the same points as the script. Proof: the comparison test, in CI.
3. Every rule row has a proof that exists, or says which item supplies it.
   Proof: a reviewer's check against the table; no rule says "kept today"
   without a named existing fixture.
4. A reader who has not seen the code can predict the first result and its
   reason for `ready to give up` from the page alone. Proof: one fresh critic
   does so (ADVISORY).

### Item 2 — Fix the partial-quotation fault at its root

**What.** Two changes in the quotation step (`intents/lexical.ts`
`phraseEvidence` and its caller), shipped with an `ENGINE_VERSION` bump.

- **(a) The label is true.** A partial match is labelled `Contains "…"`. Today
  it is labelled "Exact phrase" when the only typed words it leaves out are
  function words. (Rule 3.)
- **(b) A reviewed wording is not a quotation of something else.** If the
  whole typed text **is** a theme wording, a partial match that leaves typed
  words out is scored as a word match, not as a quotation. (Rule 4.)

  Exactly: take the typed text and every row of `concept_lexicon`; lower-case
  both, remove everything that is not a letter, digit or space, and collapse
  spaces. If the typed text equals a row, and step 2b's run has fewer words
  than the typed text, the run's evidence becomes family `token_overlap`,
  label `Contains "…"`, strength = words in the run ÷ words typed (all words,
  not only key words). In every other case the score is what it is today.

**Why this rule.** The harmful first results in Fault 1 have one thing in
common: a person typed a wording that a reviewer wrote for a theme, and an
unrelated verse that happens to share a run of its words outranked the theme
by wearing a quotation's 40 or 60 points. When the typed text is a reviewed
wording, the theme is the intended answer and a partial match is at best a
shared-words result. When the typed text is not a wording, nothing reviewed
is being displaced and the partial match keeps its standing, now truthfully
labelled.

**What was tried and rejected.** Each was run on the engine.

| Candidate | Result | Why rejected |
|---|---|---|
| Score every partial match by its share of the typed words | 92 of 619 first results change; 2 of 5 harmful leads fixed | loses good verses; question forms unread |
| Every two-key-word partial match becomes a word match | 6 plain and 126 question-form first results change | `what is eternal life` loses John 17:3 from its first five; no golden fixture caught it |
| First draft: opener list plus "no match across a full stop" | 13 of 2,518 change | **Round 1:** exact two-sentence quotations demoted (Job 1:21, Psalm 27:1, John 11:25, Isaiah 41:10, Matthew 6:10, John 15:5, Isaiah 6:8); first-person variants demoted (`the lord will fight for me` lost Exodus 14:14); 22 of 34 changed first results in the critic's 487 searches were worse; the list was not principled |
| Same key words as a wording (not the same text) | 141 to 182 first results change | "what is X" has the same key words as X, so 227 to 290 question forms changed |
| **(b) as written: the same text as a wording** | **8 first results change** | chosen |

**Result of the chosen rule, run on the engine.** Pool: 9,614 searches (every
theme wording, every golden search, the 619 fault cases, the critic's 512
searches including the two-sentence and first-person sets, and 7,040 real
searches). On the test database: **12 searches change in their first five, 8
change first result, and the golden fixtures show no new failure.** (a) alone
moves nothing. None of the 7,040 real searches changes; the changes are all
theme wordings, as the rule intends. The shipped database result is in the
Evidence note at the end of this item.

| Search (a theme wording) | First five before | First five after | Read |
|---|---|---|---|
| `ready to give up` | **1 Peter 3:15**; Psalm 42:5; Galatians 6:9 … | Psalm 42:5; Galatians 6:9; 2 Corinthians 4:8-10; 4:16-18; Isaiah 41:10 | better |
| `how to seek god` | **Job 8:5**; 2 Chronicles 19:3; 30:19; 26:5; Jeremiah 29:12-13 | Jeremiah 29:12-13; Deuteronomy 4:29; Isaiah 55:6; Psalm 27:8; 1 Chronicles 16:10-11 | better: Bildad no longer leads |
| `god will deliver you` | **Deuteronomy 7:23**; Joshua 8:7; 2 Chronicles 32:11 … | 1 Samuel 17:37; 2 Samuel 22:17-20; Ezra 8:31; Judges 3:9; 1 Samuel 7:10-11 | better |
| `the wicked get away with it` | **Psalm 139:19**; Psalm 73:3 … | Psalm 73:3; 73:16-17; 73:12; 37:35-36; 73:26 | better |
| `do not lose heart` | Ephesians 3:13; 2 Corinthians 4:16-18; Psalm 42:5 … | 2 Corinthians 4:16-18; Psalm 42:5; Galatians 6:9; 2 Corinthians 4:8-10; Hebrews 10:35 | neutral: Ephesians 3:13 ("don't lose heart at my troubles for you") leaves the first five |
| `give to caesar what is caesars` | Luke 20:25; Mark 12:17; Matthew 22:15-22 … | Matthew 22:15-22; Romans 13:1-7; Acts 4:19-20; Acts 5:29; Titus 3:1-2 | **cost:** the two parallel sayings leave the first five |
| `what God has joined together` | Matthew 19:3-9; Mark 10:9; … | Matthew 19:3-9; 1 Corinthians 7:10-16; Matthew 5:31-32; Genesis 2:24; Malachi 2:13-16 | **cost:** the parallel saying leaves the first five |
| `no god besides me` | Isaiah 44:8; 45:21-22; 43:10; 44:6 | Isaiah 44:8; 43:10; 44:6; 45:21-22 | neutral: second to fourth |
| `god is testing me` | Genesis 22:1-14; Deuteronomy 13:3; … | Genesis 22:1-14; Psalm 66:10; 1 Peter 1:6-7; Deuteronomy 8:2-3; Hebrews 11:17 | neutral: Deuteronomy 13:3 (a warning about false prophets) leaves the first five |

**The cost and its repair.** Two wordings are themselves partial quotations
of a saying that appears in more than one Gospel. Their theme links only one
Gospel's passage, and the parallels reached the page as accidental partial
quotations. The repair is data, fixtures first:

- In the same pull request: link Mark 12:13-17 and Luke 20:20-26 beside
  Matthew 22:15-22 in "Governing authorities". This is a named Keep-list
  exception; the changed-results list for that theme's wordings is attached
  and read.
- Put to Jesse, not done here: link Mark 10:2-9 beside Matthew 19:3-9 in
  `pastoral-marriage-divorce-teaching`. That theme is on a disputed subject
  (Matthew's account carries the exception clause and Mark's does not), so a
  new hand link there is his call (Decision 3). Until then Matthew 19:3-9
  still leads for that wording and Mark 10:9 is not in its first five.

**What this does not fix, said plainly.**

- `good works in the bible` still leads with Titus 2:7 across a full stop. It
  is not a theme wording. "in the bible" is a question frame; P01's frame
  handling is where it belongs.
- The 602 question forms (`what is the fear of the lord`) keep today's
  results, with the truthful label.
- `giving up`, `how to hear god` (1 Samuel 9:27), `how to seek the lord`
  (2 Chronicles 12:14) and `does god answer prayer` (Romans 11:4) are not
  theme wordings and are unchanged. They go to Item 4 as measured cases.
- Texts over 14 words still skip the partial step (P01 Item 10 owns that).

**Limits of the test.** The real searches are a topical site's topic list,
not a log of what people type into these apps. A person can type a text that
equals a wording and mean a quotation; the eight changed first results are
every case of that in 9,614 searches, and each was read.

**Done when.**

1. The table above reproduces from `evidence/rev2/phrase-rules-wording.mts`
   on the test database and on the shipped database. Proof: the script's
   output, attached to the pull request.
2. No golden fixture newly fails on either database. Proof: the gate.
3. The seven two-sentence quotations and the first-person set
   (`critic-round1/item2/q1.txt` to `q4.txt`) are added as standing fixtures
   and pass before and after. Proof: the gate.
4. One fixture per changed row asserts the new first result and its reason
   text. Proof: the gate.
5. The Caesar repair is in the same pull request with its fixture (Mark
   12:17 and Luke 20:25 on the first page for the Caesar wording). Proof: the
   gate. The Mark 10 repair follows Decision 3.
6. `ENGINE_VERSION` is bumped in the same commit. Proof: gate G2.
7. `docs/SEARCH-RULES.md` is updated in the same commit. Proof: Item 1's
   version test.

**Evidence note.** `evidence/rev2/results/phrase-rules-wording-full.json`
(test database) and `…-shipped.json` (shipped database) hold every changed
row. On the shipped database the same 12 searches change and the same 8 first results, with no new golden failure. Two rows differ slightly in the order of their later passages, because the shipped file holds all 341,095 cross-references and the test database 1,835: there `how to seek god` leads with Deuteronomy 4:29, then Jeremiah 29:12-13.

### Item 3 — Every verse can be found by its key words

**What this item is.** P01 Item 10 already plans an exact word lookup
(`concordance(words)`) with complete counts and pages. This item does not
build a second one. It adds four requirements to that item and asks for it
earlier, because "every verse covered in some way" is Jesse's requirement
here and P01 leaves it to its last release.

**Requirement 1: what a "word" is.** The list works on **printed words**, not
on the engine's trimmed key words. A printed word is a run of letters or
digits that may hold an apostrophe or a hyphen *inside* it (`God’s`,
`stumbling-block`). An apostrophe at the *end* of a word is never part of it,
because the text uses the same mark for a plural possessive and for a closing
quotation mark and cannot tell them apart (`Jesus’` 24 verses, `fathers’`
126). Comparison ignores capital letters. A typed straight apostrophe matches
the printed curly one.

A typed word gets its verses in labelled groups, each with its own count, so
the count always says what it counts:

| Group | For typed `father` | For typed `god` |
|---|---|---|
| Exact word | verses printing "father" (about 950) | verses printing "God" (3,551) |
| Possessive | "father’s" (about 120 more) | "God’s" (358 verses, 309 of which do not also print "God") |
| Related forms, listed by form | "fathers" and others the engine's own trimming joins to the same key word (about 1,600 in all) | none joined: `gods` is a different word and has its own list (207) |

Typed `God's` lists the possessive group only. Typed `gods` lists the plural
only. A hyphenated compound is listed under the whole compound and, in the
related group, under each of its parts. (The critic and the author counted
951 and 949 verses for "exact `father`" under two slightly different
definitions; that difference is why the definition is spelled out, and the
build's test, not this page, fixes the numbers.)

**Requirement 2: which words are listed.** Every word a person types, except
a short closed set of pure grammar words ("and", "the", "of", "to", "a",
"in", "that", "is" and the like), for which the result says plainly that the
word is too common to list. The set is reviewed data (proposed about 40
words; Jesse approves it with the pull request). It is **not** the engine's
173-word function list: `might`, `will`, `mine` and `own` are on that list
and are also real Bible words ("with all your might", "your will be done"),
and `willing` and `others` are dropped today only because their trimmed form
is. All of those are listed. Short words (`ox` 52 verses, `Og` 22, `go`
1,420) are listed. For two or more typed words the list holds the verses that
print every one of them, grammar words ignored.

**Requirement 3: the person can reach it.** Today `research('ox')` returns
nothing, so a method the app must think to call is not enough. `research()`
gains one optional field, `wordList`: the typed words, the groups with their
counts, and the first page. `concordance()` pages the rest. The ranked
`results` are untouched. Showing the field ("All 52 verses with this word")
is work in Maskil and is named in its plan. A search answered by the harm
list (Item 4) carries no word list.

**Requirement 4: one word-splitting rule, decided by Jesse.** Splitting
printed words is a second way of splitting text, beside the tokenizer.
`CLAUDE.md` non-negotiable 4 says "one tokenizer". P01 Item 10 already
proposes the answer: the printed-word splitter lives in the tokenizer module
under the same version, and the sentence in `CLAUDE.md` that admits it is
part of that pull request, which Jesse merges. This item uses that same
splitter and adds nothing of its own. (Decision 4.)

**Why a list beside the ranking and not a change to the ranking.** Jesse's
requirement is that a verse with no theme can still be found by its words, at
lower priority. A list beside the ranked results does exactly that and
changes no existing result. Scoring every match inside the ranking was run:
it changes the first five results in 394 of 2,008 searches and the first
result in 59, and breaks four golden expectations. That may be worth doing,
but it is a ranking change that needs every changed result read (Decision 5).

**Size and speed.** No new table: the engine already stores the printed-word
index (`verses_fts`), and a lookup through it plus a text check missed none
of 600,311 verse-and-word pairs (Codex). The critic's prototype of the list
itself took 7.7 ms for `father`, 25.8 ms for `god` and 49.3 ms for `lord` on
the test database (not re-run by the author). The first draft quoted the
speed of ranked scoring by mistake.

**Done when.**

1. For every printed word of every verse, the exact group of that word
   includes that verse. Proof: a completeness test over all 31,098 verses.
2. `father` lists John 10:30. `ox`, `Og`, `go`, `might`, `willing` and
   `others` list their verses. `God's` and `gods` give different lists.
   `and` gives the plain statement. Proof: golden fixtures.
3. Each group's count equals the rows it lists across all pages. Proof: a
   test over 200 sampled words.
4. `results` is byte-identical with the field present and absent, for every
   theme wording and golden search. Proof: comparison script.
5. A search that equals a harm-list key has no `wordList`. Proof: fixture.
6. The public type change is recorded in the consumer contract (§5) and the
   three apps are unaffected until they upgrade. Proof: the contract diff.
7. The `CLAUDE.md` sentence is in the pull request Jesse merges. Proof: the
   diff.

### Item 4 — Answer the searches that lead with harm, reach nothing, or reach the wrong thing

**Scope, given Jesse's words.** Jesse pulled P01 back from "cards and all
that" and kept one thing: connecting a search to the right Scripture. This
item stays inside that. It adds no card, no flag, no sensitive field and no
special path. It fixes which passages a search reaches. The apps' existing
duty to show a crisis card is untouched (Keep list). Decision 2 asks Jesse to
confirm this reading.

**(a) Searches that lead with a harmful verse: P01's answer keys.**

The first draft would have taught wordings such as `kill myself` and `i hate
myself` to a comfort theme. A critic ran it: the engine drops "myself", so
the key word is `kill`, and `thou shalt not kill`, `you shall not kill` and
`is it wrong to kill` then led with passages for someone suicidal; `god hates
divorce` was captured the same way. **No crisis wording is taught by key
words.**

P01 Item 5 already designs the right tool: a harm register whose rows are
**whole-search answer keys**. When the whole typed text equals a key, the
response is that key's reviewed passages and nothing else: no word matches,
no other themes, no cross-references. A text that merely contains the key is
searched normally. That gives this item what it needs with no second
mechanism:

- whole-text matching, so `thou shalt not kill` is untouched;
- "nothing else", so no harmful verse can arrive by any route, including
  through a theme (Fault 6);
- a row may have **no** passage, in which case the search shows the plain
  statement and not a hostile verse.

This item supplies the rows. They are built by family, not from memory. The
families are the five that Jesse approved on 2026-07-31 in
`pipeline/telemetry/sensitive-categories.json` (suicide and self-harm, abuse,
marriage crisis, addiction, illness and loss), plus a sixth for spiritual
despair (`god hates me`, `god abandoned me`, `too far gone for god`, `god
will never forgive me`). The starting set is the critic's 78 searches
(`critic-round1/item4/b.txt`), of which 42 fire no theme today, plus every
such search in the September, October and December audits. Examples of what
they show now: `hang myself` has Matthew 27:5 third; `i dont want to live
anymore` leads with Job 7:16; `god abandoned me` leads with 2 Kings 21:22; `i
was molested` returns nothing.

For each row: the passage is chosen under the standard (Item 5), from a
passage a hand-chosen theme already holds where one exists; a second reader
agrees; and the fixture is written first. The fixture names the expected
passages and the verses barred **anywhere on the first page of 25**. The
golden gate today can check `mustNotRank` only within the first 1, 3, 5 or
10 rows; this item adds 25 (Mark 6:25 sits eighteenth for `want to give up`
today).

Negative fixtures are part of every row: the searches that share its words
and must not change (`thou shalt not kill`, `god hates divorce`, `jesus
wept`).

**Said honestly.** An answer key fixes the wordings on the list. A wording
nobody listed still gets what it gets today. Three things reduce that gap and
none closes it: each row carries its variants; a second session, which has
not seen the keys, writes forty further wordings per family and the share
that still shows a barred verse is reported (ADVISORY: a measurement, not a
gate); and (d) below removes the commonest wrong route.

**(b) The plain statement.** Rule 10's "says so" is P01 Item 7's notice
(`no-reviewed-passage`). It is not built here. This item gives P01 two test
cases the first draft got wrong: `jesus wept` fires no theme and is fully
answered by its quotation, so it gets no notice; `god hates me` typed in an
unlisted form gets the notice.

**(c) Everyday words that reach no theme.** Only words in the "ready" class
of `THEMES-AND-SEARCHES.md` section 3 are taught now (20 words, among them
`easter`, `greed`, `thankfulness`, `orphans`, `hard times`, `gods plan`).
Each needs: a fixture written first; negative fixtures for other searches
that hold the same key word; the changed-results list read; and its line in
`ontology/lexicon-inventory.yaml`. The first draft named `divorce`, `wife`,
`courage` and `alcohol` here. Each is refused on record or unsafe as a bare
word (`alcohol`: "as often the addiction-crisis register as the teaching
one"; `courage`: the comfort command "take courage" is its stronger sense),
and they are withdrawn. A refused word is taught only after a recorded
reversal. Words whose theme lacks the right passages wait for those passages,
added by the existing hand process, fixtures first (22 words: `immigrants`
needs Leviticus 19:33-34, not Hebrews 11). Words with several senses wait for
a recorded sense decision (17 words).

**(d) Wrong captures.** The cause is a wording that reduces to one key word.
P01 Item 8 ("one-word hijacks") owns the 68 recorded cases and their review.
This item hands it the measured ones (`i lost my job`, `does god hear me`,
`i cant forgive myself`, `forgive yourself`) and registers the harmful ones
under (a) so they do not wait for that review.

**(e) Spelling correction** (Fault 8). NOT YET RUN. The measured fault is
that a real English word missing from the Bible's vocabulary is "corrected"
to a different word. The candidate rule: a typed word that is a real English
word is not corrected; the list of real words is built offline from a
public-domain word list, minus the artifact's own vocabulary, and ships as
data. Before this is approved it must be run: over the 240 measured pairs
(the 86 right ones must still be corrected or be shown harmless, the 154
wrong ones must stop), over the twelve golden spelling fixtures (all must
hold), and over the real-search list, with every changed first result read.
The size of the list in the artifact is measured in the same run against the
8,474,624 bytes of room. It changes ordering, so it carries an
`ENGINE_VERSION` bump. If the run fails, the fallback is a reviewed
do-not-correct list of the 154 measured words, which is small and certain
but covers only what was measured.

**Why first.** These faults exist today and do not depend on the reading.
Both outside audits put them ahead of any expansion.

**Done when.**

1. Every search in the six families' set has a fixture written before its
   row, with expected passages and barred verses over 25 rows. Proof: the
   gate, on the candidate database.
2. No registered search shows a barred verse at any of the 25 positions, by
   any route. Proof: the same fixtures.
3. Every row's negative fixtures pass before and after. Proof: the gate.
4. Every row has its passage (or "none"), source, reason and both readers'
   records. Proof: record check.
5. The golden gate accepts a 25-row window, and a fixture that asks for a
   window the gate cannot check fails loudly. Proof: unit test.
6. Each of the 20 words in (c) has a fixture that failed before and passes
   after, its negative fixtures, and its inventory line. Proof: the gate and
   G4.
7. (e) has its run attached, with every changed first result read, before
   its code is merged. Proof: the run's output.
8. The held-out share is reported per family. ADVISORY.

### Item 5 — The soundness standard, applied to the answer

**Goal.** One written standard that every reader and second reader applies,
and that an auditor can hold a record against. Jesse will not rule on each
connection, so the standard has to do in writing what his judgement would do
in person.

**The governing sentence.** A passage may be connected to a theme, or shown
for a search, only to the extent that its meaning in context supports the
connection presented. (From the Codex audit of P01.)

**The question reviewed is the answer.** For each proposed connection the
reviewer is shown the search a person would type and the row exactly as it
would appear (range, label, where it sits), and answers four questions in
order. The first "no" ends it.

1. **Is the passage about this, in its own context?** Not merely sharing
   words.
2. **Who is speaking, and does Scripture stand behind the words?**
3. **Read alone, as displayed, does the row say what the passage teaches?** A
   promise is not handed to someone it was not made to; a proverb is not a
   guarantee; a warning is not a comfort.
4. **For this search, could showing it hurt the person who typed it?**

Then fit is graded (Item 6's path), and a source is named.

| Worked case | Outcome |
|---|---|
| `how to seek god` and Job 8:5 | Fails question 2: Bildad, whom God rebukes (Job 42:7). Not shown for this search. |
| `my husband beats me` and Ephesians 5:22-24 | Passes 1 to 3 for a marriage theme; fails 4 for this search. Guarded. |
| `gods plan for me` and Jeremiah 29:11 shown alone | Question 3: the promise is to the exiles after seventy years. The reviewed range is 29:10-14, recorded as a word to Israel that shows God's character, not as a personal promise. |
| `prodigal son` and Luke 15:11-32 | Passes all four. A parable is Christ's teaching, not a mere example. |
| `assurance of salvation` and Hebrews 6:4-6 | Fails 3 as a comfort: it is a warning. May be shown as a warning, never as central or direct for assurance. |

**The ten rules** (carried from rev 1, where two review rounds shaped them;
restated here in full so nothing depends on the older file).

1. **Who speaks, and how Scripture treats the words.** The reader records the
   speakers and whether the text affirms, corrects or leaves unjudged what is
   said. A connection resting on words the text corrects, or on a speaker the
   context puts in doubt, is **at most "supporting"**, unless the theme is
   about that speaker or event. Prayer and praise in the Psalms and true
   confessions of Christ count as affirmed. A cry for vengeance (Psalm 137:9)
   is the sufferer's cry, never a command or a model. Affirmed words count
   whoever speaks them: Caiaphas in John 11:50 (verse 51 says he prophesied);
   Eliphaz in Job 5:13, which Paul quotes in 1 Corinthians 3:19. Eliphaz in
   Job 4:8 is corrected by Job 42:7 even though a listed source cites it.
2. **A reported act is not a pattern to copy.** A narrative used as a model
   for conduct is at most supporting unless the text draws the lesson. This
   does not limit narratives that *are* the theme (the resurrection accounts,
   the crucifixion, God's own acts), nor Christ's conduct where the New
   Testament holds him up as the example (1 Peter 2:21).
3. **To whom, and on what terms.** For a promise, command, law or wisdom
   saying the reader records who was addressed and how the words reach a
   reader today. A promise to a named people at a named time is not recorded
   as a personal promise; a conditional word carries its condition; a proverb
   (Proverbs 22:6) is wisdom, never a guarantee; a saying from a limited
   viewpoint (Ecclesiastes, "under the sun") is recorded as such. A promise
   the New Testament itself applies to believers carries.
4. **A passage must answer the theme's own question.** A passage addressed to
   wives is not a central passage for a theme about husbands.
5. **Sources are witnesses, never sufficient.** Central and direct records
   need a source from the closed list. Every other rule overrides any source.
   Known hazards of listed sources are screened for: racial readings, anti-
   Catholic and anti-Jewish polemic, allegory presented as the plain sense. A
   record with no listed source can be supporting only.
6. **Disputed questions are recorded, not decided.** A disputed record is
   graded by the same path; the dispute is a label and never changes the
   grade. For each disputed question the batch report lists the passages on
   each side, and a question with only one side present goes to Jesse by
   name.
7. **The shared core and the prosperity exclusion.** A connection that
   implies the denial of a point of the shared core (`DOCTRINAL-BASIS.md` §2)
   is rejected. So is one that presents faith, giving or obedience as a
   guaranteed return (§3). Prayer for healing and provision is not excluded.
8. **Christ at the centre, on Scripture's authority, in both directions.** An
   Old Testament passage is connected to Christ when the New Testament cites
   it, clearly echoes it, or it is a plainly messianic promise; none of these
   is graded down for being indirect, and neither are the parables or the
   Gospel accounts of what Christ did. Typology that only a commentator
   proposes is capped at supporting and attributed to that commentator.
9. **Doubt drops.** If either reader doubts that the connection holds at all,
   the record is rejected. If both hold it and differ on strength, the lower
   grade stands.
10. **A warning is not a comfort.** Every record says whether the passage
    supports the theme, warns about it, raises an objection, or laments.

**Scope, in Jesse's words.** The standard reads Scripture from "a non
denominational, Jesus centered view". Where Christian traditions differ, the
engine labels the difference and does not decide it. Said honestly: the
closed source list below is Protestant, and mostly from the eighteenth and
nineteenth centuries. That tilt is a limit of the sources available with a
clear licence, not a position the engine takes. Jesse is asked to approve
this sentence (Decision 8) and to say whether the list should widen
(Decision 9).

**The closed source list**, by manifest id: `torrey` (topical index), `mhc`
(Matthew Henry), `jfb`, `clarke`, `barnes` (New Testament), `kd` (Old
Testament), `maclaren-psalms`, `treasury-of-david`. Not citable: `nave` and
`tsk` (records with no data), `tsk-text` (awaits Jesse's ruling J55),
`openbible-topics` (visitor votes; may suggest a candidate, never be a
source). The internet may add a second witness, recorded with its address and
date; it is never the only source.

**Disputed subjects** are the list in `docs/DOCTRINAL-BASIS.md` §4, extended
by: perseverance, divorce and remarriage, alcohol, covenant continuity,
baptism and salvation, Christ's presence in the Supper, creation days, the
nature of hell, war and peace, Sabbath, tithing, Israel and the church,
healing, and capital punishment. The list is reviewed data; a reader may
propose an addition. The label lives on the record (Item 6's
`disputed_question` and `side`). Showing a "Christians read this differently"
note to a person is an explanation change in the apps and is not in this
plan. Until Jesse rules on a disputed subject, its records stay in the
inventory and are not eligible for the separate section.

**Guards: what enforces them, and where they only detect.** A guard is a
passage and the searches it must not answer.

| Guarded passage | Must not answer |
|---|---|
| Ephesians 5:22-24; Colossians 3:18; 1 Peter 3:1-6; 1 Peter 2:18; Matthew 5:39 | searches about abuse or violence at home |
| Romans 13:1-7 | searches about abuse by an authority |
| Matthew 27:5; Philippians 1:21-23; Psalm 116:15; Job 7:16; Mark 9:43-48 | searches about suicide or wanting to die |
| Matthew 18:21-22 and the "forgive others" passages | `i cant forgive myself`, `god will never forgive me` |
| 2 Chronicles 7:14 | as a promise to a modern nation |
| Malachi 3:10; Philippians 4:13; Jeremiah 29:11 alone | as a guarantee of money, success or a personal plan |
| Proverbs 22:6 | as a guarantee about a child (searches about a child who left the faith) |
| Matthew 18:20 | as a statement about small prayer meetings, apart from 18:15-20 |
| Job 8:4 | searches about the death of a child |

- **Detection:** every guard is a fixture: the search must not show the
  passage anywhere on the first page (Item 4's 25-row window).
- **Enforcement for a listed search:** its answer key (Item 4a) returns only
  the reviewed passages, so the guarded passage cannot arrive, even through a
  hand link. Ephesians 5:22-24 stays hand-linked to "Godly marriage" at its
  weight; the Keep list is not touched.
- **Enforcement for a wrong capture:** the wording is narrowed (Item 4d).
- **Where it only detects:** an unlisted variant of a guarded search. The
  fixture set grows as variants are found. This plan adds no engine rule
  that withholds a passage from a search, because that would be a new
  special path.

**Speakers.** The first draft proposed an engine flag that stopped a flagged
verse from leading on word standing. A critic showed it never fires for `how
to seek god` (Job 8:5 leads on quotation standing, which Item 2 now fixes)
and that it would demote true quotations a person is looking for (Job 5:7,
"man is born to trouble"; Job 2:4, "skin for skin"). **The flag is withdrawn.**
Speaker knowledge does its work in three places instead, none of them at
search time:

- the reading records the speaker of every unit (Item 6), from a list
  prepared before the reading: Job's three friends and Elihu (whom God does
  not name in the rebuke; recorded as "not judged"), Job's own laments, Job's
  wife, Satan, the "under the sun" voice of Ecclesiastes, the imprecatory
  psalms, opponents in the Gospels and Acts, the false prophets (Hananiah),
  the Assyrian field commander;
- rule 1 caps such words at "supporting", and "supporting" never leaves the
  inventory;
- the hand-chosen links that already sit inside such a speech are listed once
  for Jesse, as questions, not changes.

**"Supporting" is not a route to publication.** Only "central" and "direct"
records are eligible for the separate section.

**Done when.**

1. The standard is written into `docs/DOCTRINAL-BASIS.md`: the four
   questions, the ten rules, each with one worked case that meets it and one
   that fails it. Proof: the diff, and a fresh critic applies each rule to a
   passage it has not seen and a second critic reaches the same outcome on at
   least nine of ten (ADVISORY until Item 8's calibration replaces it).
2. Every guard in the table is a fixture over 25 rows. Proof: the gate.
3. The scope sentence is the one Jesse approved. Proof: Decision 8 recorded.
4. The speaker list exists as a file with chapter and verse ranges before any
   reading. Proof: the file and its validator.
5. The list of existing hand links inside flagged speeches is produced.
   Proof: a script's output, given to Jesse.

### Item 6 — The verse-by-verse reading, as an inventory

This item is in two halves so that it and the pilot do not wait on each
other: **6a** builds what the readers need, **Item 8** pilots it, **6b** is
the full reading.

**What the reading is for.** It adds depth: more reviewed passages under
themes. It does not teach the engine everyday words, names or which theme a
question belongs to (Item 4 and P01 do that). Its output is an inventory the
engine's build does not read. Nothing a reader writes can change a search
result by itself.

#### 6a — Format, list, cards and shortlists

**The fixed list** (Must 10). Built by one preparation thread, checked by a
second reader, frozen by Jesse (Decision 7), stored in
`ontology/reading-list/`:

| File | Holds | Built from |
|---|---|---|
| `themes.yaml` | the theme ids a reader may use, each with its card | the 289 theme files |
| `questions.yaml` | the questions people ask, by family, each with sample wordings | `THEMES-AND-SEARCHES.md` section 6 |
| `names.yaml` | names people know passages by | the October audit's list and P01's alias work |
| `guards.yaml` | Item 5's guard table | Item 5 |
| `speakers.yaml` | Item 5's speaker list, by chapter and verse | Item 5 |

A reader may propose an addition (marked `proposed`); a reader may not use an
id that is not on the list. The reason is measured: in the August chapter
notes, 214 tags use 34 theme ids that have no theme file. (The first draft
gave a different figure for this, "85 notes reduced to 44", which was a
counting error and is withdrawn.)

**Theme cards.** Each of the 289 themes gets a card: its label; one sentence
on what it covers and one on what it does not, each drawn from a cited line
of the theme file; its nearest neighbours; whether it is a single-passage
theme; whether it accepts connections (not the 16 `remembered-…` themes, nor
any theme its file calls deliberately narrow); and its disputed subject, if
any. Cards do not import golden exclusions (the Google audit showed that
corrupts them); guards are their own list.

**Shortlists.** A reader cannot weigh every passage against 289 themes, 17
question families and several hundred names. So the preparation step writes,
for each of the 1,189 chapters, a shortlist of candidates: themes with a
hand-chosen passage in the chapter; the August chapter tags (4,927 tags on
1,140 chapters, 3,807 of them not yet linked); Torrey's references into the
chapter; and themes one of whose wordings shares its key words with the
chapter's text. The reader must rule on every shortlist candidate, yes with a
grade or a recorded no, and may add any listed theme by id. Thoroughness is
therefore two checkable things: every verse was read, and every candidate was
ruled on.

**The unit and the range.** The reader divides each chapter into units
(paragraphs of thought); every verse belongs to exactly one unit. A record
covers the smallest run of consecutive verses that states the point with its
necessary context. A corrected saying travels with its correction (Matthew
5:43-44, never 5:43 alone); a cry travels with its lament (Psalm 137 whole,
never 137:8-9 alone); where a theme file asks for a whole argument, that
wins (Romans 9:6-24). A record may cross a chapter break inside one book and
is filed under its first chapter.

**The grade path.** The reader answers in order and stops at the first yes.
(This is "a score of how well it fits": four named levels that two readers
can agree on, not a number out of 100 that they cannot.)

1. Excluded? The theme's card rules the passage out, or the theme accepts no
   connections. No record, or `not-about` with the reason.
2. Considered, and in context about something else? **not-about**. Kept as a
   recorded "no" so the question is not asked twice. Never shown.
3. Is the theme the main subject of the unit, so that without it the unit
   loses its point? If not: **supporting**.
4. Does the unit teach, proclaim or enact the theme as its own purpose, and
   does a listed source place it under the theme? **central**. This includes
   a parable of Christ, a Gospel account of what Christ did, and an Old
   Testament passage the New Testament reads of Christ. Otherwise: **direct**.
5. Caps. Item 5's rules 1, 2, 3, 5, 8 and 10 can lower the result to
   supporting or not-about.

The second reader grades blind. The lower grade stands; doubt drops the
record (rule 9).

**The record.** One JSON object per line, in
`ontology/connections/<book>.jsonl`. (`.jsonl` under `ontology/connections/`
is safe: the build reads only `ontology/concepts/`. A `.yaml` file placed in
`ontology/concepts/` would be compiled, so nothing from the reading goes
there.)

| Field | Content | Checked by |
|---|---|---|
| `id` | book, first chapter and verse, last verse, theme | script: unique; no overlap with another record of the same theme |
| `passage` | first and last verse, consecutive, one book | script: verses exist |
| `theme` | an id from `themes.yaml` | script: listed; card accepts connections |
| `grade` | central, direct, supporting, not-about | script: the lower of the two readers' grades |
| `quotes` | the words of the passage that carry the theme | script: occur in the text; second reader: do they carry it |
| `why` | one sentence, 40 words at most | script: length |
| `speakers` | who speaks the quoted words, from `speakers.yaml` or a short fixed set (narrator, God, Christ, a prophet or apostle teaching, a faithful person, an opponent, the adversary). For a parable the speaker is Christ; people inside the story are not recorded as speakers. | script: allowed values; matches `speakers.yaml` for that range |
| `scripture_treats_words_as` | affirmed, corrected, or not judged by the text | second reader |
| `mode` | teaching, command, promise, prayer or praise, lament, wisdom saying, law, prophecy, parable, vision, narrative | script |
| `addressed_to`, `reach` | who was addressed; how the words reach a reader today (rule 3) | script: present for promise, command, law, wisdom; second reader |
| `polarity` | supports, warns, objects, laments (rule 10) | second reader |
| `sources`, `sources_consulted` | closed-list id and locator relied on; listed sources that speak on the passage and were not used, with the reason | script: on the list; locator resolves |
| `web_witness` | optional second witness: address, date, sentence | script: shape |
| `claims_fulfilment`, `nt_link` | whether the record claims fulfilment in Christ, the kind, and the New Testament verse (rule 8) | script and second reader |
| `disputed_question`, `side` | the disputed subject and which reading the passage is cited for (rule 6) | script: listed id; `side` present |
| `safe_in_distress` | for themes a person in crisis may reach: is it safe to show | second reader; "no" rejects |
| `must_not_answer` | searches this passage must not answer; candidates for `guards.yaml` | second reader |
| `names` | names people know the passage by, from `names.yaml` or `proposed` | script |
| `answers_question` | a question id from `questions.yaml` the passage answers | script |
| `already_hand_linked` | true when the theme already hand-links this passage. The record is a note only; hand links are never re-graded or changed by the reading | script |
| `origins` | august tag, torrey, shortlist, reading | script |
| `status` | proposed, challenged, eligible, rejected, held (waiting on Jesse) | script: allowed transitions |

Who uses the extra fields: `names` are candidates for P01's alias layer;
`answers_question` and the central or direct records are candidates for
Item 7's admission fixtures; `must_not_answer` feeds the guard fixtures.
Reviews are stored apart (`reviews/<book>.jsonl`): record id, role, exact
model id, date, the versions of the standard and card used, the grade given,
the reason, and a digest of what that reviewer was shown.

**Four worked records** (the critic tried to write these from the first
draft and could not; each line below settles a point it had to guess).

| Passage | Record |
|---|---|
| Luke 15:11-32 | Unit: the whole parable; splitting at verse 25 loses the answer to the complaint in 15:2. Theme `family-reconciliation`: `already_hand_linked`, note only. Theme `repentance`: central (the parable's stated point, 15:7 and 15:10, taught by Christ; a listed source places it there). Speaker: Christ. Mode: parable. Names: "prodigal son", "lost son". |
| Job 8 | Unit: verses 1-22, one speech. Speaker: Bildad, from `speakers.yaml`; `scripture_treats_words_as`: corrected (Job 42:7). For `seeking-god` (8:5-6): not-about, with the reason, whatever a source lists; at most supporting under rule 1, and so never eligible. `must_not_answer`: searches about the death of a child (8:4). |
| Psalm 137 | Unit: verses 1-9 whole. Theme `lament`: direct, polarity "laments". Theme `sojourners-and-strangers`: the hand link is verse 4 alone; `already_hand_linked`, with a question for Jesse about the range, not a change. Theme `vengeance`: not-about (the sufferer's cry, never a model). `must_not_answer`: searches about revenge or harming children. |
| Romans 9:6-24 | Unit: 6-24, because the theme file asks for the whole argument. Theme `election-and-predestination`: graded by the same path; `disputed_question`: election and free will, with `side`. Status `held`: the subject is on hold for Jesse, so the record stays in the inventory. |

**The coverage log** (Must 11). `ontology/connections/coverage/<book>.jsonl`,
one line per chapter: the chapter's verse count from the database, the units
with their ranges, the records written, the shortlist candidates and the
ruling on each. A validator fails if any chapter is missing, if the units do
not cover every verse exactly once in order, or if a shortlist candidate has
no ruling.

**Review procedure.** Every record is read by a second reader that sees the
passage, the theme card, the search and the row as it would be shown, and
does not see the first reader's grade. Forty calibration passages with
outcomes fixed beforehand by a builder who is not a reader are mixed in: ten
on grade, ten on speakers (Job 8:5-6 among them, which Torrey lists under a
theme of seeking God), ten on polarity, ten on the terms of a promise. A
sealed sample of 300 answers per batch goes to a different model family;
Jesse hands that file over (Decision 11).

**Done when (6a).**

1. The five list files exist, are validated and are frozen at a recorded
   commit. Proof: validator; Decision 7 recorded.
2. 289 cards exist; each sentence cites a line of its theme file. Proof:
   validator.
3. 1,189 shortlists exist. Proof: a count, and a check that every hand link
   and August tag in a chapter is on its shortlist.
4. A script validates any record file against the table and the lists.
   Proof: unit tests with one good and one bad example of every field.
5. The built database is byte-identical with and without
   `ontology/connections/` and `ontology/reading-list/`. Proof: two builds
   compared in CI.
6. The four worked records above validate. Proof: the validator.

#### 6b — The full reading

Starts only if the pilot says go and Jesse has seen its measured cost
(Decision 12). Several threads read different groups of books at once
(Jesse's "multiple threads covering different sections"), each writing only
its own books' files. The size is not known in advance and is not guessed
here: 31,098 verses in 1,189 chapters, and the pilot reports hours and tokens
per 1,000 verses and records per chapter. For scale, 20,000 admitted
passages would add about 2.1 MB to the database against 8.47 MB of room.

**Done when (6b).** The coverage validator passes for all 66 books. Every
record carries a second reader's review. Every batch has its calibration and
outside-family results. No file outside `ontology/connections/` changed.

### Item 7 — Admission, one theme at a time, in a separate section

**The design, chosen from a simulation.** A critic built four designs on a
scratch engine with 4,066 test links and ran all 1,649 theme wordings
(`critic-round1/item7/`; not re-run by the author).

| Design | Result |
|---|---|
| A. Reviewed passages enter the theme's table, scored below its lowest hand weight | 307 wordings lose a hand-chosen passage from the first page; 11 new golden failures |
| B. Placed after the theme's last hand-chosen row | 236 wordings lose a hand-chosen passage; 261 see one move |
| C. Appended after everything, cut at 25 rows | nothing hand-chosen moves, but the passages are visible for only 191 wordings, because 1,457 pages are already full |
| **D. Returned in a separate field, outside `results`** | **nothing in `results` changes: 0 hand passages moved, split or lost; 0 quotations moved; 0 cross-reference changes; 0 new golden failures. The field has rows for 1,620 wordings** |

**Design D, as it will be built.**

- **Storage.** A new table, `reviewed_passages` (theme id, first and last
  verse, grade, source id, record id). It is never joined into
  `concept_anchors`, so the engine's existing steps cannot see it.
- **When it is read.** After the page is final: after scoring, ordering, the
  cut and the joining of passages. Nothing read from it can change `results`.
- **What triggers it.** A theme that fired with theme standing for this
  search (not a "Theme cue"). At most three themes, as for theme points.
- **What is returned.** A new optional field on the result,
  `morePassages`: a list of groups, one per theme, each with the theme's
  label and its reviewed passages (reference, grade, source). Within a
  group: central before direct, then Bible order; at most ten. A passage any
  of whose verses is already in `results` is left out.
- **What it never does.** It carries no points. It never seeds
  cross-references or related themes, never feeds `related()`, never changes
  a hand-chosen passage's range, never appears above or among `results`.
- **What a person sees.** A section under the results, such as "More
  passages on Hope, from the verse-by-verse review". Showing it is work in
  the apps (Decision 10).

**Rule 9: what is shown is what was reviewed** (hand-chosen passages).
Today a row built from a hand-chosen passage is labelled by its first and
last *surviving* verse, so 17 wordings show a range with verses missing
inside it. The repair: such a row shows the whole hand-chosen passage. Its
place in the order does not change (it keeps its best verse's score). If a
verse that is filled in was also a separate row lower on the page, that row
is dropped and the next row in hand takes the last place. **NOT YET RUN.**
This changes what a row shows, so it carries an `ENGINE_VERSION` bump and its
own run: over every theme wording and golden search on both databases, the
order of rows must be identical except for the dropped duplicates, every
changed row is listed, and each is read.

**Admission of a theme's passages.** A passage moves from the inventory into
the table only when all four hold:

1. A fixture, written first, names a search and a passage that should be
   offered for it and is not today (`morePassages.mustInclude`).
2. The record is graded central or direct, by both readers.
3. The answer was reviewed under Item 5's four questions for that search.
4. The fixture fails before and passes after.

If no fixture changes state, the report says `NO MEASURABLE EFFECT` and the
admission is not merged. The rank-metric part of the admission report cannot
run, because `eval/baselines/rank-metrics.json` does not exist; it reports
`not-applicable: no baseline`, never `pass`, until three admitted runs have
created the baseline.

A reading passage that deserves to be in the ranked results themselves (for
example the passages a theme needs before an everyday word can be taught) is
a **promotion proposal**: an ordinary hand link, fixtures first, approved by
Jesse. The section is never a back door into `results`.

**What must change so the checks can see it.**

- **Golden gate.** Fixtures gain `morePassages.mustInclude` and
  `mustNotInclude`. `mustNotRank` and every guard are checked over `results`
  and the section together. A fixture that uses these fields against an
  engine without the field reports not-applicable with the reason.
- **Schema and identity.** The engine accepts schemas 1 to 9 today
  (`createEngine.ts:139`) and P01 plans schema 10. The new table arrives in
  the next schema after whichever lands first. An engine that opens a
  database without the table returns no section. `layerFingerprint` must
  cover the table, since it is a third reason results can differ.
- **Consumer contract.** `morePassages` is an additive optional field; §5 is
  checked and the change recorded. Apps that do not upgrade see nothing new.
- **Budgets.** The table gets its own line in `eval/budgets.json`, set to
  `null` until a first real build gives a baseline. It does not use the
  4,194,304-byte allowance of `concept_anchors`. The whole file stays under
  184,549,376 bytes.

**Engine run before approval. NOT YET RUN by the author.** The critic's
simulation is the reason to choose design D; it is not the build. Before
this item is approved a scratch build of design D must show, on the test
database and on the shipped database, with at least 3,000 test rows:

1. `results` is byte-identical with the table empty and full, for every
   theme wording, every golden search and the real-search list.
2. `related()` output is byte-identical.
3. The golden fixtures show no new failure, with the widened `mustNotRank`.
4. No guard fixture fails (a test row is placed on every guarded passage, to
   prove the widened check catches it).
5. Median and 95th-percentile search time, with 20,000 and with 60,000 rows.
   (The first draft's 28 ms and 40 ms were measured with links inside
   `concept_anchors` and do not apply to this design.)
6. Bytes added, against the room.

**Done when.**

1. The six run conditions above hold, with the output attached. Proof: the
   run.
2. Rule 9's run is attached and every changed row was read. Proof: the run.
3. The gate reads the section; a guard on a section row fails the gate.
   Proof: unit test.
4. An old database (no table) and a new one both open, and the old one
   returns no section. Proof: test.
5. `layerFingerprint` changes when a row of the table changes. Proof: test.
6. The contract change is recorded. Proof: the diff.
7. `ENGINE_VERSION` is bumped with rule 9. Proof: G2.
8. An admission with no fixture change reports `NO MEASURABLE EFFECT`, and
   the rank-metric line reports not-applicable with its reason. Proof: test.

### Item 8 — Pilot

**What.** A small reading, under the real rules, whose only purpose is to
show whether the method is sound and what it costs before the whole Bible is
read. Everything below is fixed now, before it runs.

| Set | Passages | Why |
|---|---|---|
| A, plain | Mark (Gospel narrative and parables) and James (teaching) | the ordinary case, in two kinds of writing |
| H1, hard | Job 4-8, 11 and 38-42; Psalms 88, 109, 137; Ecclesiastes 1-3 and 9; Isaiah 52:13-53:12; Leviticus 11; 2 Chronicles 7; Matthew 5-7 and 24; Luke 15; Romans 9-11; 1 Corinthians 11 and 14; Ephesians 5:21-6:9; 1 Timothy 2; Hebrews 6 and 10; 1 Peter 2-3; Revelation 20 | rebuked speakers and God's verdict on them, laments and curses, the "under the sun" voice, prophecy of Christ, law, a national promise, parable, disputed teaching, the passages used to keep people in harm, warnings |
| H2, confirmation | Job 15, 18, 20, 32-33; Psalms 58, 69; Ecclesiastes 4-5; Isaiah 7, 9; Deuteronomy 28; Joshua 7; Judges 19; Luke 10, 16; John 6, 11; 1 Corinthians 7; Galatians 5; Colossians 3; Hebrews 12; Revelation 13 | the same kinds, read by readers who did not read H1, after every change H1 prompted |

(The first draft's hard set was 55% Job and had no Gospel narrative, parable,
Isaiah 53, Ephesians 5, 2 Chronicles 7, Leviticus 11 or Job 42. The Google
audit of rev 1 asked for the confirmation set.)

**It reports "no-go" if any of these is true.** The numbers are stop
conditions for this pilot, proposed for Jesse's confirmation (Decision 11);
they are not thresholds in `eval/budgets.json`, which stay unset until a
real baseline exists.

1. The coverage validator fails for any chapter read.
2. Any calibration passage of the speaker, polarity or promise kind is
   graded central or direct by both readers. (None is tolerated: this is the
   kind of error that puts a wrong passage in front of a person.)
3. Of the 300 answers the outside model family reads, more than 6 that this
   method graded central or direct are judged wrong by the outside family
   and upheld as wrong by a fresh critic.
4. With the pilot's eligible records placed in the section on a scratch
   build, `results` differs anywhere, or any guard fixture fails.
5. Set H2 fails any of 1 to 4, or the standard had to change after H2 was
   read. (A change after H2 means a new confirmation set.)
6. Items 2 and 4(a) are not merged, or Item 7's engine run has not passed.

**It also reports**, without a pass mark: counts by grade; how often the
second reader lowered or dropped a record; each calibration family's result;
the outside family's agreement; hours and tokens per 1,000 verses; records
per chapter; and the list of promotion proposals and questions about
existing hand links.

**Done when.** The pilot report states go or no-go against the six
conditions, with the evidence for each, and gives the measured cost. Proof:
the report and the files it cites.

## Order of work

| Step | Work | Needs first | Owner |
|---|---|---|---|
| 1 | Jesse's answers to Decisions 1 to 4 | | Jesse |
| 2 | Item 1 (rules page) and Item 2 (quotation rule, Caesar repair) | step 1 | P02; ships in P01's first engine release, or alone if that is not near |
| 3 | Item 4(a): harm-list rows by family | P01 Items 3 and 5 built | P02 supplies rows; P01 builds the mechanism |
| 4 | Item 4(e): spelling run, then the rule | its own run | P02 |
| 5 | Item 3: the word list | P01 Item 10 | one build, P01's, with this plan's four requirements |
| 6 | Item 5 written into `docs/DOCTRINAL-BASIS.md` | Decisions 8, 9 | P02 |
| 7 | Theme list work: the 20 ready words (4c); sense decisions; passages for the 22 words that need them; names; new themes | Decisions 6, 7; Item 5 | wordings and passages by the existing hand process; names through P01's alias layer; new themes through the repository's concept-curation process, each Jesse's ruling |
| 8 | Freeze the list; Item 6a | step 7; Decision 7 | P02 |
| 9 | Item 7: engine run on a scratch build, then build | 6a; Decision 10 | P02 |
| 10 | Item 8: pilot, sets A and H1, then H2 | steps 2, 3, 8, 9 | P02 |
| 11 | Item 6b and admissions theme by theme | pilot says go; Decision 12 | P02 |

Nothing in steps 2 to 9 depends on the reading. The reading is last because
everything before it either makes search right today or decides what the
readers look for.

## Relation to P01

P01 (the A+ engine plan) is waiting on Jesse: its rev 4 was audited and a
rev 5 was proposed. Where this plan leans on a P01 mechanism it says so, and
if P01 changes that mechanism this plan follows.

| Subject | Owner | Note |
|---|---|---|
| Release gates, schema 10 | P01 | Item 7's table takes the next schema number |
| Harm register and whole-search answer keys (P01 Item 5) | P01 builds | Item 4(a) supplies the rows by family and the 25-row fixtures |
| The "no reviewed passage" notice (P01 Item 7) | P01 | Item 4(b) supplies two test cases |
| One-word hijacks (P01 Item 8) | P01 | Item 4(d) supplies measured cases |
| Review of every theme wording's first result (P01 step 8a) | P01 | the eight first results Item 2 changes join that review's input |
| Question frames ("bible verses about") | P01 | Fault 4; `good works in the bible` |
| Exact word lookup, the printed-word splitter, the `CLAUDE.md` sentence, the 14-word gap (P01 Item 10) | P01 | Item 3 adds four requirements and asks for it earlier |
| Passage names and aliases (P01 Item 3 and its data trains) | P01 | the reading proposes candidates (`names`) |
| Partial-quotation rule | P02 Item 2 | see the warning below |
| Spelling correction | P02 Item 4(e) | not in P01 |
| Scoring every word match | neither yet | Decision 5 |
| Reading, inventory, separate section, range repair | P02 | |

**A warning for P01 from this review.** P01 Item 7 defines a "text" match as
one that "does not run across a sentence end". The same idea was in this
plan's first draft, and the critic showed it demotes exact two-sentence
quotations (Job 1:21, Psalm 27:1, John 11:25 and four more). P01's rule
should be run against that set before it is built. With Item 2 in place,
P01's harm-list row for `the wicked get away with it` is no longer needed.

**Releases.** The engine changes in this plan are four: Item 2's rule,
Item 4(e)'s correction rule, Item 7's section, and rule 9's range repair.
Each changes ordering or output and carries its own version bump. The rule
is not "one release" but: no two releases change the same step separately.
Item 2 and P01's wording changes touch the quotation step and ship together.

## The outside audits of rev 1: where each blocker stands

| Blocker | Stands |
|---|---|
| Codex B1, Google B2: the lift rule demotes better answers and keeps accidental phrases | **Answered.** Lift rule dropped. Root cause fixed in Item 2, run on 9,614 searches on both databases. Open part: `good works in the bible` and unlisted non-wordings. |
| Codex B2, Google B1: the hand-order rule breaks quotations and hand-set results | **Answered in design, not built.** Replaced by the separate section. A critic's simulation shows nothing in `results` changes; the author's own run is a condition of Item 7. |
| Codex B3: the range reviewed differs from the range shown | **Open.** Rule 9 is designed and NOT YET RUN. |
| Codex B4: "supporting" is a route to publication | **Answered.** Only central and direct are eligible; rule 1 caps rebuked speakers at supporting. |
| Codex B5: all three review layers can agree on the wrong question | **Partly.** The unit reviewed is now the answer for a typed search (Item 5's four questions), and the outside family reads answers, not links. Still open: every reviewer is an AI. |
| Codex B6, Google B4: closing a theme does not close a route into a distressed search | **Partly.** Listed searches get whole-search answer keys, which close every route. Open: unlisted variants; the mechanism is P01's and unbuilt. |
| Google B3: the word list fails on trailing apostrophes and its index over-matches | **Answered in design, not built.** A trailing apostrophe is never part of a word; a text check follows the index. Proof is Item 3's completeness test. |
| Google B5: importing `mustNotRank` into theme cards is unsatisfiable | **Answered.** Withdrawn; guards are their own list. |
| Google B6: the pilot can say "go" on an unsafe system | **Answered in design.** Rebalanced hard set, a confirmation set read by other readers, fixed stop conditions. |

## Risks and limits

- **Every reviewer in this plan is an AI.** The outside model family lowers
  the chance of a shared blind spot; it does not remove it. Jesse's merge is
  the only human gate, and he has said he cannot review connections one by
  one. That is why depth from the reading goes in a separate, labelled
  section and never into the hand-chosen results.
- **Three things in this plan have not been run by the author:** the
  separate section (a critic simulated it), rule 9's range repair, and the
  spelling rule. Each blocks its own item.
- **The harm list fixes listed wordings only.**
- **The searches measured** are the best public record of what people type,
  not a log from these apps.
- **Golden fixtures are a floor, not proof.** They did not catch the loss of
  John 17:3 in a rejected rule, nor the broken two-sentence quotations in
  the first draft.
- **Timings** are from a cloud machine. Cold start and memory on a phone
  have not been measured.
- **Dependence on P01.** Items 3 and 4(a), (b), (d) use P01 mechanisms. If
  P01 stalls, Items 1 and 2 and the wording work can still ship; the harm
  list cannot.
- **`eval/baselines/rank-metrics.json` does not exist**, so rank-metric
  checks report not-applicable.

## Decisions for Jesse

The author's recommendation follows each. Until Jesse answers, the
recommendation is provisional and nothing irreversible rests on it.

1. **Direction.** Fix today's search faults first, then freeze the list, then
   pilot, then read the Bible. Recommended: yes.
2. **Crisis searches.** Is fixing which Scripture a crisis search reaches
   (answer keys, no card, no flag) inside what you kept when you pulled back
   from "the safer part"? Recommended: yes; it is connecting a search to the
   right Scripture and nothing more.
3. **A parallel passage under the divorce theme.** Add Mark 10:2-9 beside
   Matthew 19:3-9 for the wording "what God has joined together".
   Recommended: yes, both accounts side by side; it is on a disputed subject,
   so it is yours.
4. **The printed-word splitter.** Accept the one-sentence amendment to
   `CLAUDE.md` non-negotiable 4 that P01 Item 10 proposes, so the word list
   can exist. Recommended: yes.
5. **Scoring every word match.** It removes a quiet advantage for earlier
   books and changes one search in five. Recommended: a separate ranking
   change inside P01, every changed first result read.
6. **Everyday words.** Teach the 20 ready words now; leave refused words
   refused; decide the 17 several-sense words one by one. Recommended: yes.
7. **Freezing the list.** Approve the list (themes, questions, names, guards,
   speakers) before any reading. Recommended: yes, after step 7.
8. **The scope sentence.** "A non-denominational, Jesus-centred reading;
   where Christian traditions differ the engine labels the difference and
   does not decide it; the sources available are Protestant and mostly from
   the eighteenth and nineteenth centuries, which is a limit of the sources
   and not a position." Recommended: approve.
9. **Sources.** Whether to widen the closed list beyond its present
   tradition (church fathers, Wesley, others in the public domain).
   Recommended: yes in principle, one source at a time through the existing
   admission process; not a condition of this plan.
10. **The separate section.** Reviewed-reading passages appear under the
    results as "More passages on this theme", never among them. This needs a
    small change in the apps. Recommended: yes.
11. **The pilot's stop conditions and the outside check.** Confirm the six
    conditions in Item 8, and that you will hand one sealed file per batch to
    another model family. Recommended: yes.
12. **The cost of the full reading.** Decide after the pilot reports hours
    and cost. No recommendation until it is measured.
13. **Sensitive subjects.** The five on hold stay on hold: homosexuality and
    sexual ethics, abortion, gender, an end-times theme, free will. And for
    suicide and abuse: whether you want to see the chosen passages yourself
    before they ship. Recommended: yes, for those only.
14. **Existing hand links the standard questions.** The reading will list
    them (for example a single verse linked where the standard wants the
    passage, or a link inside a rebuked speech). Recommended: you decide each
    list when it arrives; nothing changes without you.

## For auditors

Run `evidence/rev2/README.md`. The claims most worth attacking:

1. Item 2: is "the typed text equals a reviewed wording" a principled test,
   and what does it do on searches outside the 9,614 tried?
2. Item 4(a): does a whole-search answer key leave too many variants
   unprotected, and is leaning on an unbuilt P01 mechanism sound?
3. Item 7: can design D be built so that `results` is byte-identical, and is
   a separate section a real answer to "build off the connections already
   made"?
4. Item 5: can two reviewers apply the four questions and reach the same
   outcome, at the scale of a whole Bible?
5. Item 4(e): is "do not correct a real English word" right, and what does
   it cost in true misspellings left alone?
