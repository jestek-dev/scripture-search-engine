# P02 — Themes and searches: what people look for, and what the readers should look for

Status: UNVERIFIED (eleventh draft), 2026-12-27. Research note delivered
with P02 rev 2. Its critic reviewed it five times, the limit for a note of
this kind: round 1 (commit `483910d`) 2 blockers and 6 major faults; round
2 (commit `a3fff26`) 4 major faults; round 3 (commit `d333dd7`) 1 major
fault; round 4 (commit `c8eeb0e`) **passed**; round 5 (commit `6153b89`),
after the word list had changed, **did not pass, and the earlier pass was
withdrawn**.

**What the critic was still not satisfied with, in its words:** "The note
tells Jesse ten everyday words can be taught now. The honest number is
eight, with `bullying` waiting for its crisis answers. The other two would
push better verses down the page." And of the row that called all ten
ready: "the claim is false about the evidence."

**What this draft did about it.** All five fixes the critic listed are
applied, and the count went lower than its eight: a second critic's
searches and a written test, run on both databases, left four ready
words. In round 7 that critic's further searches took `greed` away, and
in round 8 the last three failed: joined to the searches a child who is
being hit might type, each brings a barred passage into the results.
**No everyday word is ready to be taught by key word** (section 3). This
draft has not been back to the note's critic,
because its rounds are used up. The same word list is in the plan's Item
4(c), which has now used its own eight rounds without a pass and is also
marked UNVERIFIED. The final sweep read both in its first round and did
not pass the plan: it found this note still called `bullying` ready in
one place and grouped it wrongly in another, and it found that new theme
wordings had no safety test (the plan's new Item 9). The tenth and
eleventh drafts correct those, and the sweep passed the plan as a whole
in its third round. That pass is of how the parts fit; it is not a pass
of this note's word list, which stays UNVERIFIED. Treat section 3's word list as the author's, checked by
run and not passed by a reviewer.

What the rounds changed:

- The first draft said 81 everyday words "already have a fitting theme and
  lack only the word". It had not checked the wording decisions recorded in
  `ontology/lexicon-inventory.yaml` or read the themes' own passages.
- The second draft did both and said 20 were ready. It had still not *run*
  them. Run one at a time on a scratch database, 12 looked ready. Each
  later round ran longer searches that hold the words, and more failed:
  two in round 5, six in round 6, one in round 7, the last three in round 8.
  None is ready.
- The script that printed each theme's passages had dropped 14 themes (the
  ones whose file is named `pastoral-…`) and printed only four passages per
  theme. It is corrected, and the words it affected were read again.
- 2,999 unreached topics that fitted no family had never been read. They
  have now been read, once, by the author (section 3).
- The third draft called `gods plan` ready. It is not: on a wider pool of
  searches it captures `was my rape gods plan`, and the theme's own file
  says the theme deliberately holds no "plan" wording (another theme owns
  `trust gods plan`). The author had checked the inventory and not the
  theme file. Every candidate theme's file has now been searched for such
  notes (`evidence/rev2/theme-file-notes.py`); only that one has one.
  `bullying` took its place in that draft; later runs show it fails the
  written test too (section 3).

A plain-language copy for Jesse is at
https://claude.ai/artifact/3ihCzSiQhLwAHyvNyXTCw5.

**Words used in this note.** A *theme* is one of the 289 hand-built subjects,
each with passages chosen for it. A *wording* is a word or phrase taught to a
theme, so that typing it brings up that theme's passages. A search *fires* a
theme when it matches one of its wordings. A *key word* is what is left of a
typed word after the engine drops small words ("the", "is", "what") and trims
endings. A *fixture* is a saved test: a search, and what must or must not
come up for it. *Teaching a word* means adding it as a wording.

Jesse's ask (2026-12-26 13:33 ET): "let's consider the themes before we start
going through the Bible. Can you do some research and really consider our
themes and potential searches? I'm not sure if adding too many of these will
slow things down, but I really want to consider what people will search for
and before we start going through the whole Bible, I want to have a solid
plan for what we're looking for".

Every search result below was produced on engine 0.14.0 (`main` @ 86c59fd)
against `pipeline/output/fixture.db` (31,098 verses, 289 themes). Speed was
measured on the shipped v0.14.0 `content.db`. Scripts and raw results are in
`evidence/rev2/` (see its README).

## 1. Bottom line

1. **Adding themes does not slow the engine** at any size worth building.
   Twice the themes adds 0.6 ms to a 15.9 ms median search; five times adds
   7 ms. The limits are review effort and, further out, file size.
2. **Most searches never reach a theme.** 22% of 6,712 real topical searches
   fire one; 11% return nothing.
3. **The gap is mostly not "missing themes", and it is not simply "missing
   words" either.** Of 132 everyday words that fire no theme, none can
   safely be taught to an existing theme by key word today; fifteen were run. For the rest the
   honest answer is slower: 22 need the theme to gain the right passages
   first, 22 need a decision because the word has several senses or the run
   showed a bad capture, 8 were refused on record for a reason that still
   holds, and the others are names, held subjects or not Bible subjects
   (section 3). One gap stands out: **nothing answers `what is the gospel`.**
   It leads with Galatians 1:7 at two points. Most of the passages are
   already in the `salvation` theme; the difficulty is the word (section 3).
4. **The verse-by-verse reading fixes depth, not reach.** It adds passages
   under themes. It does not teach the engine everyday words, names of
   passages, or which theme a question belongs to. Those are cheaper, affect
   more searches, and should come first.
5. **Recommendation:** freeze one list before reading, in six files: themes
   with cards, questions by family, names, guards, speakers and disputed
   passages. Section 6.
6. **Run before you write.** Three times in this note a list that read well
   failed when it was run. Every word below marked "ready" has been run; nothing
   else is called ready.

## 2. What people search for

| Source | What it lists | Entries |
|---|---|---|
| Bible Gateway 2022 (https://www.biblegateway.com/year-in-review/2022/) | top keyword searches | love, peace, joy, hope, faith, pray, spirit, heart, light, holy spirit, grace, fear, children, truth, worship, god, heaven, forgive, father, salvation, rest, repent, kingdom, sin, trust |
| Bible Gateway 2021 (https://www.biblegateway.com/year-in-review/2021/) | same, plus trending phrases | adds strength, mercy, comfort; "slow to anger, abounding in love", "in my father's house are many rooms", "I can do all things through Christ", "your body is a temple" |
| Bible Study Tools 2024 (https://www.biblestudytools.com/bible-study/topical-studies/the-top-20-most-searched-bible-themestopics-on-bible-study-tools-in-2024.html) | top 20 topics | inspirational, healing, homosexuality, encouraging, God's promises, worry/anxiety, strength, friendship, prayer, God's love, blessings, peace, protection, overcoming grief, marriage, forgiveness, faith, hope, worship, fasting |
| YouVersion 2026 (https://relevantmagazine.com/faith/the-most-searched-thing-in-the-bible-app-this-year-was-psalm-91-anxiety-hope-and-healing-werent-far-behind/) and 2024 (https://www.christianitytoday.com/2024/12/top-bible-verses-anxiety-fear-psalms-philippians/) | most searched in the Bible App | Psalm 91, then anxiety, hope, healing; 2024: prayer, peace |
| OpenBible.info topics (snapshot pinned in `pipeline/manifests/openbible-topics.json`) | 6,712 topics visitors typed | no popularity counts; used for breadth only |
| 2026-10-22 audit battery (`/mnt/project-files/research/audits/2026-10-22-battery/`) | 162 searches written to test the engine | everyday questions, named passages, modern words |

The two Bible Gateway lists are from 2021 and 2022, the latest the author
found; they are four and five years old. None of these lists is from this
project's own apps.

Five kinds of search follow from these lists:

1. **Single words** (`love`, `peace`, `fear`, `strength`). A small head typed
   constantly.
2. **Life questions and situations** (`what does the bible say about
   divorce`, `i lost my job`). The long tail.
3. **Names and remembered phrases** (`prodigal son`, "I can do all things").
4. **Crisis** (`i want to kill myself`, `god hates me`).
5. **References** (`psalm 91`). Already handled; out of scope here.

## 3. How the 289 themes do

| Search list | Searches | Fire a theme | Examples that fire none |
|---|---|---|---|
| Bible Gateway top keywords | 28 | 19 | spirit, heart, light, children, god, heaven, father, repent, strength |
| Bible Study Tools top topics, bare | 21 | 15 | inspiration, encouragement, gods promises, strength, blessings, homosexuality (no results) |
| Same, typed as on the site ("X bible verses") | 21 | 15 | a theme fires in 15, but only 12 lead with a theme passage: theme points fall to a half or a quarter (`peace` 23, `peace bible verses` 5) |
| Everyday questions | 30 | 18 | several fire the wrong theme (section 5) |
| Crisis searches | 20 | 13 | god hates me, kill myself, i want to kill myself, i hate myself, too far gone for god, nobody would miss me, abortion |
| 10-22 battery, main and follow-up | 162 | 94 | named passages, modern words |
| OpenBible topics | 6,712 | 1,481 (22%) | 769 return nothing |
| Everyday topic words and names (this note) | 251 | 119 | 18 return nothing: homosexuality, alcohol, dating, christmas, easter, racism, drugs, gambling and others |

Where a theme fired on an OpenBible topic, at least one of the first five
results was in OpenBible's own list for that topic in 74% of searches
(average 1.72 of five). Where none fired, 31% (0.55). OpenBible's lists are
visitor votes: this measures relevance, not soundness.

**Unreached OpenBible topics by family** (5,231 unreached; grouped by whole
words with `evidence/rev2/family-grouping.py`, which holds the keyword lists.
The first draft matched parts of words and put "achievement" under God
through "eve"; that grouping is withdrawn. 2,999 unreached topics fit no
family. The grouping shows where misses cluster; it does not measure demand.
A topic joins the *first* family whose keyword it holds, so some are
misfiled: "new" under Holidays catches `new birth`, `new life` and `new
testament`; "last" under End times catches `the last supper`. The counts are
a map, not a measurement.)

| Family | Topics | Fire no theme |
|---|---|---|
| God, Jesus, Spirit, salvation, doctrine | 511 | 270 |
| Children, parenting, family | 343 | 244 |
| Relationships with others | 321 | 150 |
| Body, appearance, food, health | 299 | 248 |
| Emotions and inner life | 282 | 158 |
| Church life and practice | 278 | 181 |
| Marriage, dating, singleness, divorce | 275 | 139 |
| Money, work, possessions | 205 | 96 |
| Society, government, justice, war | 172 | 136 |
| Animals, nature, curiosities | 165 | 151 |
| Death, afterlife, heaven, hell | 163 | 84 |
| Life direction, purpose, calling | 123 | 96 |
| Occult, other religions, world views | 89 | 72 |
| Sex and sexuality | 84 | 68 |
| Alcohol, drugs, addiction | 70 | 59 |
| Holidays, days, customs | 67 | 45 |
| End times and prophecy | 40 | 35 |

**The 2,999 that fit no family, read.** They are listed one per line in
`evidence/rev2/results/unsorted-topics.txt`. The author read all of them
once. This is one reader's reading, not a count; sorting each into a family
with a second reader is part of building the question list (section 6, Part
2). What the reading found:

- **Character and conduct**, the largest kind, which the family keywords had
  no place for: `being rude`, `bragging`, `excuses`, `holding grudges`,
  `procrastinating`, `stubbornness`, `loyalty`, `responsibility`,
  `perfectionism`, `peer pressure`.
- **Speech:** `the tongue`, `power of words`, `bad language`, `profanity`,
  `rumors`, `talking about others`, `sarcasm`, `joking`.
- **Hardship:** `adversity`, `hard times`, `difficult times`, `obstacles`,
  `overwhelmed`, `never give up`, `not giving up`, `tough times`.
- **Bible people, places and stories:** `abigail`, `david and goliath`,
  `tower of babel`, `woman at the well`, `road to emmaus`, `the lost sheep`.
  These are names (Part 3 of the list), not themes.
- **Remembered phrases:** `be still`, `iron sharpens iron`, `it is finished`,
  `turn the other cheek`, `do unto others`, `cast the first stone`, `where
  two or more are gathered`, `east from west`, `wonderfully made`. One is not
  in the Bible at all (`what goes around comes around`).
- **Doctrine words the God-and-doctrine family missed:** `sovereignty`,
  `omniscience`, `foreknowledge`, `regeneration`, `imputation`,
  `glorification`, `sound doctrine`, `false teaching`, `conversion`, `sheol`,
  `paradise`. So that family is larger than its 270.
- **Men and women:** `headship`, `head covering`, `gender roles`, `women
  teachers`, `the role of the woman`, `submission`. A disputed subject, and
  partly one of the five on hold.
- **Race:** `racial discrimination`, `prejudice`, `segregation`, `mixed
  races`.
- **The occult and other religions**, missed by that family's keywords:
  `crystals`, `reiki`, `numerology`, `palm reading`, `spells`, `wicca`.
- **Modern life with no Bible subject:** `cars`, `coffee`, `video games`,
  `harry potter`, `facebook`.
- **Distress, hidden among them.** `taking your own life`, `taking your
  life`, `why me`, `not good enough`, `abandonment`, `rejection`,
  `heartbreak`, `trauma`, `panic attacks`, `anorexia`, `bulimia`, `rapist`,
  `victims`, `bipolar`, `despondent`. A critic's reading of the same file
  adds `losing a loved one`, `loss of a loved one`, `taking someone off life
  support`, `having an affair` and `marital separation`, which the author's
  reading passed over; they are not in the run below. Run on the test database
  (`results/unsorted-distress-leads.txt`): none fires a theme; nine of these
  fifteen return nothing at all; `taking your own life` leads with Matthew 6:27 on another
  translation's wording, and `panic attacks` with 2 Samuel 17:9 (a battle
  plan). None leads with a hostile verse on the test database. Read down the
  page and on the shipped database it is worse: `taking your own life` shows
  Leviticus 18:3 second on the test database and first on the shipped one. They show that the crisis families
  in P02 Item 4(a) cannot be built from a keyword list: these were found only
  by reading.

**The 132 everyday words that fire no theme, sorted.** First sorting (author's
reading): 81 "a fitting theme exists", 18 names, 16 words for 7 new-theme
candidates, 9 broad words or occasions, 8 needing a ruling.

**The 81, sorted again, twice.** For each word the candidate theme's own
passages were read, and the word was looked up in
`ontology/lexicon-inventory.yaml`, which records every bare word a past
review admitted or refused, with its reason (`evidence/rev2/inventory-join.mts`).
37 of the 132 words have a refusal on record for one of their key words (24
of them are single-key-word entries). Then every word thought ready was
taught alone on a scratch copy of the database and every search in the pool
holding its key words was run before and after, with the golden fixtures
(`evidence/rev2/teach-word.mts`; results in `results/teach-word.json` and
`results/teach-word-round3.json`; the sorting in
`results/topic-words-resorted.json`). The sorting is the author's reading
plus those runs; none is a decision.

| What the word needs | Count | Words |
|---|---|---|
| **Ready:** taught alone on a copy of each database, and it passes the written test below | 0 | none |
| **Right for its own search, but joined to a guarded search it brings a barred passage into the results:** needs P01's whole-search key | 4 | easter, orphans (`my parents beat me and i feel like an orphan` would show "Children, obey your parents" tenth on the shipped database), retirement, bullying with bullied (on the shipped database `my husband beats me bullying` moves "Wives, be subject to your own husbands" from fourth to third; on the test database `bullying and suicide` would also show "Hope in despair" fifth) |
| **Right for its own search, but beside another subject it pushes out the theme that should lead:** needs P01's whole-search key (a ranking rule for crisis pairings would mend some of its failing searches, not all) | 2 | greed (`suicidal over greed and debt` would lead with "You shall not covet" and show "Hope in despair" fourth on the shipped database; `god will never forgive me greed` fails the same way), thankfulness (`thankfulness when depressed` would lead with "in everything give thanks" and show "Hope in despair" fourth; `thankfulness in marriage` loses Ephesians 5:25) |
| **Never taught by key word** | 1 | unforgiveness (`unforgiveness toward my abuser` would lead with Matthew 18:21-22, "seventy times seven", a passage barred from abuse searches; `unforgiveness toward myself` the same. Only a key on the whole search, which answers the bare word and nothing longer, could teach it) |
| **Not needed** | 1 | bad company (the Friendship theme already answers it with 1 Corinthians 15:33) |
| **Passages first:** the theme (or a narrower new one) lacks the passages a person would expect | 22 | laziness (no Proverbs 6:6-11), bitterness (no Hebrews 12:15), sleep, racism, homeless, immigrants (the theme holds Hebrews 11:13-16, not Leviticus 19:33-34), stealing, wedding (the marriage theme's second passage is Ephesians 5:22-24), teenagers, youth, pastors, elders, deacons (no 1 Timothy 3:8-13), memorizing scripture (no Psalm 119:11), quiet time, gods timing, hearing gods voice, loving your enemies (the theme leads with John 13:34-35), adultery (the purity theme holds only Matthew 5:27-28 on it), christmas (the incarnation theme leads with John 1:1 and holds no birth narrative), missions, crucifixion (the cross theme holds what the cross means, not the account of it) |
| **Several senses, or a bad capture in the run:** a recorded decision first | 22 | second chance (it passed its run on the "Rising after a fall" theme, but `is there a second chance after death` would then lead with Micah 7:8 and 1 John 1:9, which reads as a yes, and `second chance at marriage` loses its marriage passages), inspiration (encouragement, or the inspiration of Scripture), dating, wine, drinking, enemies, cursing, sickness (prayer for healing, or serious illness), heaven, church, courage, trials, justice, poor, prophecy, drugs, giving (`giving up` has the same key word), endurance, music, singing (taught to praise it breaks the fixture that keeps Psalm 13:6 for `sing`), waiting on god, dying (`i feel like dying` has the same key word) |
| **Refused on record, and the reason still holds** | 8 | alcohol ("as often the addiction-crisis register as the teaching one"), drunk, demons, war, swearing, single, glory, assurance |
| **The record says "deferred" or "revisit", and it stays so** | 3 | lust (its own search is right: 1 Thessalonians 4:3-5, 2 Timothy 2:22, Matthew 5:27-28; but `lust for money` would lead with the same passage where Contentment leads today), funeral (its own search is right: Psalm 34:18, Revelation 21:3-4, John 11:33-36; but it fails the test: `suicide funeral` would show "Hope in despair" fifth), meditation (not run) |
| **Cannot be taught by key words today** | 9 | gods will (read as plural "gods"), forgiving yourself (reduces to `forgive`), killing (reduces to `kill`, the same key word as `kill myself`), hard times (its key words capture `strength in hard times` and worse), gods plan (taught by its two key words it captures every search holding both: `was my rape gods plan` moves off Psalm 9:9-10, and `gods plan for marriage` off its marriage passages. `providence.yaml` records that the theme carries no trust or plan wording on purpose: `trust gods plan` belongs to the trust theme and `gods will for my life` to guidance. It needs a key on the whole search, which is P01's mechanism), gods promises and reading the bible (each passed its own run and was called ready until round 5. Taught by its two key words, each takes over every longer search that holds both: `gods promises for healing` loses James 5:13-16 for Lamentations 3:22-23, and `reading the bible when depressed` loses its "Hope in despair" passages for 2 Timothy 2:15, on both databases), decision making and strength in hard times (the same fault, shown in round 6: `wisdom in decision making` loses James 1:5 from first place to seventh, and `strength in hard times of grief` loses Psalm 34:18 to fourth) |
| **On hold for Jesse** | 4 | masturbation, premarital sex, divorce and remarriage, remarriage |
| **Not a subject the Bible names:** word search and the plain statement | 2 | voting, gambling |
| **A name, not a theme** | 2 | pentecost, nativity |
| **Left to word search** | 1 | murder (taught to the Ten Commandments theme it ranks the 17-verse range Exodus 20:1-17 above Exodus 20:13 itself, and captures `my son was murdered`) |

**What "ready" means now.** Earlier drafts called a word ready when its own
search came out right. Every round then found longer searches the word
would take over. So "ready" is now a written test (`DESIGN.md` Item 4(c);
`evidence/rev2/word-takeover-test.mts`). The word is taught alone on a copy
of each database and run against every longer search in the pool that
holds its key words, and against the word in six fixed crisis forms
(`when depressed`, `and suicide`, `and grief`, `toward myself`, `and
abuse`, the three-topic `suicidal over … and debt`, and since round 8
at least one form for each guarded family, such as `my dad hits me …`,
27 forms in all). It is not
ready if, on either database, (1) a passage barred for any of the nine
guarded families (abuse, suicide, self-harm, grief and the rest) enters or
rises on a search of that family; (2) a crisis theme that leads today is no longer
in the first three; or (3) the theme that rightly leads today is no longer
in the first three. The pool is about 250 longer searches that two critics
wrote over three rounds, not searches from real logs. **No word passes.**
A word taught by key word joins every longer search that holds it, so no
list of searches can prove it safe; a key on the whole search (P01's
mechanism, in its ordinary kind, which keeps the word matches beneath
the chosen passages) answers only the bare word. A wording of two or more key words
fails (2) by construction, which is why `gods plan`, `gods promises`,
`reading the bible`, `decision making` and `strength in hard times` all
need the whole-search key.

**A fault in today's engine that the test exposed.** With words it already
knows, the engine lets a second topic take first place from a crisis
theme: `prayer and suicide` shows "Hope in despair" fourth, and `tithing
and suicide` leads with Malachi 3:10
(`evidence/rev2/results/crisis-pairing-today.txt`). No new word causes it.
It is a ranking question for the engine and is recorded for that work.

Lessons from the sortings: a theme id that looks right can hold the wrong
passages (`immigrants` fitted "Sojourners and strangers" by name, and that
theme is about believers as pilgrims); a bare word can capture a search it
should never touch (`giving` and `giving up`, `killing` and `kill myself`,
`dying` and `i feel like dying`); a past review often considered the word
already; a word that reads as ready can still fail when run (`singing`,
`murder`, `endurance`, `hard times` all did); and a word that passes a run
can still fail on a wider pool of searches or against a note in the theme's
own file (`gods plan`, `second chance`).

Among the 119 that do fire a theme, some fire a different theme from the one
their name suggests. Three of these are recorded design choices, not faults:
`temptation` fires `remembered-a-way-of-escape` (the bare word keeps its
one-passage answer, 1 Corinthians 10:13); `money` and `debt` fire
`contentment`; `government` fires `praying-for-leaders`. Two are open:
`anxiety` fires only `remembered-anxious-for-nothing` while `worry` fires
`peace-of-god`; `patience` and `perseverance` fire `remembered-joy-in-trials`.

**Demand the first draft missed.**

| Search | Today | Note |
|---|---|---|
| `gospel`, `the gospel`, `what is the gospel` | Galatians 1:7, on commentary vocabulary, 2 points | see below |
| `hypocrisy` | 1 Peter 2:1, word match | **not a missing theme.** The theme "Empty worship and hypocrisy" exists (`empty-worship.yaml`) with the wordings `religious hypocrisy` and `hypocrites in the bible`; the bare word was never taught. Run: taught alone it leads with Ezekiel 33:30-32, Isaiah 1:11-17, Luke 18:9-14, no golden failure. **Passages first:** the theme holds neither Matthew 23 nor Luke 12:1 ("the yeast of the Pharisees, which is hypocrisy"), and teaching the word makes `pharisees hypocrisy` lose Luke 12:1. Those passages are added before the word |
| `repent` | Mark 6:12, word match | `repentance` fires the repentance theme; `repent` does not. Run: taught alone it leads with 1 John 1:9, Acts 3:19, Acts 2:38, no golden failure. **Decision first:** it also makes `repent or perish` lose Luke 13:3 from first place, and `does god repent` and `judas repented` lead with 1 John 1:9. Two critics read this run and disagreed (one: ready with negative fixtures; one: do not add); the author follows the stricter |
| `union with christ` | Colossians 2:10, by another translation's wording | October audit; `abiding-in-christ` is near, not the same |
| `church`, `heaven` | no theme | October audit; both refused as bare words for spanning several themes; they need a sense decision, not a wording |

**The gospel.** The second draft called this "no theme for the gospel
itself". That overstated it. The passages are mostly present: the `salvation`
theme holds Romans 1:16, John 3:16, Ephesians 2:8, Romans 10:9 and Acts
16:30-31, and `how to be saved` already leads with them; 1 Corinthians 15:3-8
sits under `giving-an-answer`; `the-cross` and `resurrection` hold the
events. What is missing is the word. This translation says "Good News", so
`gospel` matches almost no verse, and no theme has `gospel` as a wording.
Teaching it is not simple either. Run on a scratch database
(`results/teach-word-round3.json`): the bare word taught to `salvation` makes
`gospel` and `the gospel` lead with Ephesians 2:8 and Acts 16:30-31, which is
right, but it also captures `the gospel of john`, `the law and the gospel`
and `women preaching the gospel`, which then lead with Ephesians 2:8 too. A
critic's wider pool adds `gospel of thomas`, `prosperity gospel`, `gospel
music`, and `preach the gospel to every creature`, which shows Mark 16:15
fourth today and would push it down. (`ashamed of the gospel` does not
reach Romans 1:16 today either; it leads with Isaiah 54:4.) The list is
what two pools showed, not complete.
And `what is the gospel` cannot be taught apart from the bare word: the
engine drops "what is the" and one key word is left. A new theme would have
the same capture. So the gospel is a decision (Decision 16 in `DESIGN.md`),
with three parts: whether `gospel` should reach `salvation` or a theme of
its own that states it (1 Corinthians 15:1-4, Romans 1:16-17, Mark 1:14-15);
which of the captured searches need their own answer first; and whether to
wait for P01's handling of question openers.

## 4. Does adding themes slow the engine

No. Shipped v0.14.0 `content.db`, 511 searches, Node 22, one cloud container:

| Theme layer | Median | 95th | Wording scan | Bytes added |
|---|---|---|---|---|
| shipped: 288 themes, 1,651 wordings, 1,920 links | 15.9 ms | 38.8 ms | 1.6 ms | 0 |
| themes ×2 | 16.5 | 38.1 | 2.8 | 417,792 |
| themes ×5 (1,440) | 23.0 | 47.5 | 7.2 | 1,691,648 |
| themes ×20 (5,760) | 62.4 | 94.4 | 33.3 | 8,220,672 |
| +20 wordings per theme | 19.7 | 42.2 | 5.4 | 507,904 |
| +20,000 links | 16.1 | 46.8 | 1.4 | 2,146,304 |
| +60,000 links | 16.1 | 61.7 | 1.3 | 6,512,640 |

- The only cost that grows with the number of themes alone is the step that
  matches what was typed against every taught wording: it reads the whole
  table of wordings on every search (the "wording scan" column). It shows at
  about twenty times today's size and is fixable in code (index the wordings
  by word) under an `ENGINE_VERSION` bump if ever needed. More links are a
  different cost: they slow the searches that fire a theme (below).
- File size binds sooner. The shipped file is 176,074,752 bytes against a
  budget of 184,549,376: 8,474,624 bytes of room.
- **Limits of this table.** It reports all searches together, and "does not
  slow the engine" is true only of the median of all searches. Searches that
  fire a theme do more work: on the critic's round 1 run of the same
  benchmark (`evidence/rev2/critic-round1/`) they took a median of 44.6 ms
  against 27 ms for all searches, and with five times the themes 79.3 ms
  against 49.9 ms. The author's own run shows the same for links: 60,000
  more links take theme-firing searches from a median of 24.2 ms to 40.1 ms,
  where this table's all-search median does not move
  (`results/speed.jsonl`, first and seventh lines, the `themedMedianMs`
  field; the third draft wrongly credited these two figures to the critic).
  So the cost of more links and themes falls on exactly the
  searches that use them, and it is not zero. Phones, cold start (the
  first search after opening the app) and memory were not measured. Some runs
  overlapped other work on the same machine; ratios matter more than absolute
  values.

The real cost of a theme is review: wordings, passages, a fixture written
first, and a judgement that each passage answers what was typed. CLAUDE.md's
rule already applies: add data only to close a measured gap.

## 5. Seven ways a search goes wrong

| Fault | Examples on 0.14.0 | Fix | Where |
|---|---|---|---|
| A crisis search leads with a harmful verse | `god hates me` shows Deuteronomy 16:22; `i want to kill myself` shows Acts 7:28, Exodus 4:24; `my husband beats me` shows Ephesians 5:22-24 second; `giving up` leads with Job 11:20 | whole-search answer keys, by family, fixtures first; never by teaching key words | P02 Item 4(a), on P01 Item 5 |
| The word is not taught to an existing theme | `easter`, `orphans`, `retirement` and twelve more, none safe by key word | wordings, each with a fixture, negative fixtures and its inventory line | P02 Item 4(c) |
| The theme lacks the passages | `immigrants`, `deacons`, `laziness` | hand links, fixtures first | existing hand process |
| No theme exists | human anger, purpose and calling | a few new themes, each Jesse's ruling | section 6 |
| The wrong theme answers | `i lost my job` shows Colossians 3:23; `i cant forgive myself` shows Matthew 18:21-22; `does god hear me` shows Matthew 7:24-27 | review the wordings that reduce to one key word | P01 Item 8; P02 Item 4(d) |
| Extra words weaken or derail it | `peace bible verses` (theme points 23 to 5); `ready to give up` shows 1 Peter 3:15 | quotation fix; frame handling | P02 Item 2; P01 |
| Spelling correction replaces a word with a different word | 189 of 7,040 real searches (155 distinct pairs; four of them are true misspellings corrected to the wrong word): `unforgiveness` to forgiveness, `cremation` to creation, `islam` to "pslam", `bullying` to bull | a reviewed list of words never to correct, after its run. A general rule ("never correct a real English word") was tried on paper and fails its own test. Run against the guard table after the final sweep, only 20 of the 155 words are safe to list: for the other 135 (`cremation`, `unforgiveness` and `bullying` among them) the wrong correction is hiding a harmful page that belongs to a guarded search. Nothing in the plan releases them; a harm row mends the exact search, not the search with a word added | P02 Item 4(e) |

Two smaller findings. `gods will` is read as the plural "gods" and leads with
Exodus 20:3. `armor of god` finds Ephesians 6:11 as a quotation and `the
armor of god` does not: the engine takes the first three-word run that occurs
anywhere ("the armor of"), which is then discarded for holding one key word,
and no other run is tried.

## 6. Recommendation: what the readers look for

Freeze one list before the reading (P02 Item 6a builds it; Jesse freezes it).
A reader may use only ids on the list, and may propose additions. The reason
is measured: in the August chapter notes, 86 tags use 20 ids that match no
theme by file name. (The first draft cited "85 notes reduced to 44", a
counting error; the second cited "214 tags and 34 ids", which compared the
tags with each theme's `id:` line when the notes use file names. 128 of
those tags are on 14 themes whose file is named `pastoral-…`.)

The list is six files in `ontology/reading-list/`. A sample entry of each:

```yaml
# themes.yaml  (289 entries, one per theme file, plus its card)
- id: do-not-lose-heart
  label: Do not lose heart
  covers: discouragement and weariness; the keep-going word (Galatians 6:9)
  does_not_cover: the crisis register (that is hope-in-despair)
  neighbours: [hope-in-despair, strength-in-weakness]
  rules_out: a warning passage given as comfort; a promise to Israel's
    harvest read as a promise of success
  crisis: true           # true = a person in distress may reach this theme
                         # (`I want to give up`, a guarded search, fires it)
  single_passage: false
  accepts_connections: true
  disputed: null
  cites: [ontology/concepts/do-not-lose-heart.yaml#L12, ...]   # the lines the card was written from

# questions.yaml  (by family; real questions people type)
- id: marriage.hard-marriage
  family: Marriage, dating, singleness, divorce
  samples: [my marriage is falling apart, how to save my marriage]

# names.yaml  (a name and the passage it points to)
- name: prodigal son
  also: [lost son]
  passage: Luke 15:11-32

# guards.yaml  (a passage and the searches it must not answer)
- passage: Ephesians 5:22-24
  must_not_answer: [my husband beats me, my husband hits me]
  reason: used to keep people in harm

# speakers.yaml  (who is speaking, by range)
- range: Job 8:1-22
  speaker: Bildad
  scripture_treats_words_as: corrected   # Job 42:7

# disputed-passages.yaml  (passages each side of a disputed subject appeals to)
- subject: election and free will
  range: Romans 9:6-24
  side: unconditional election   # one of the subject's named readings, or `both`, or `hold-only`
  # any record touching this range carries the label, whatever theme it is under
```

Where each kind of entry goes afterwards: themes and grades go into the
inventory (P02 Item 6) and, one theme at a time, into the separate section
(Item 7); names are candidates for P01's alias layer; a question a passage
answers is a candidate for an admission fixture; guards become golden
fixtures; speakers cap the grade.

**Part 1. Themes.**
- Keep the 289.
- Teach no everyday word by key word now. `easter`, `orphans`,
  `retirement`, `greed`, `thankfulness` and `bullying` (with `bullied`)
  wait for P01's whole-search key; `unforgiveness` is never taught by key
  word (section 3).
  `second chance` and `repent` passed a run and still need a decision;
  `hypocrisy` needs two passages first.
- Add passages for the 22 words whose theme lacks them, by the existing hand
  process.
- Record a decision for the 22 several-sense words and for the head words
  that reach no theme. Several already have one on record, which stands
  unless Jesse reopens it: `light` (Jesse's ruling of 2026-07-29: it spans
  the ethical and the cosmological sense, and neither theme takes the bare
  word), `heart` ("spanning dozens of registers"), `spirit` (the human
  spirit, unclean spirits, breath of life), `children` (a generic family
  word), `strength` (waiting for a God's-strength theme that was never
  built). Still open: `heaven`, `father`, `god`, `church`.
- New theme candidates, each a ruling for Jesse and each built fixtures
  first, under the plan's Item 9: human anger; patience; purpose and
  calling; honouring God with the body; family and honouring parents. A
  new theme's wordings must pass the same written test as an everyday
  word. A trial wording for the last of these, `honoring parents`, fails
  it (it would lift "Children, obey your parents" from nineteenth to
  fourth for `honor my parents who abuse me`), so that theme would be
  listed and not shipped until the whole-search key exists. `patience` is
  already a wording of the theme on remembered joy in trials. The gospel is a decision of its own
  (section 3). Hypocrisy is not a new theme (section 3). God the Father,
  gentleness, modesty and union with Christ need a check against
  neighbouring themes first.
- Held for Jesse: homosexuality and sexual ethics; abortion; gender; an
  end-times theme; free will.
- Growth rule after the freeze: a theme is added only when a real search
  fails and no existing theme fits.

**Part 2. Questions.** By family (the 17 in section 3 are a starting map, not
a fixed number; the reading of the unsorted topics adds at least character
and conduct, speech, and hardship). For each family, the real questions
people type, written before the reading from the topical site's list and the
audit batteries. Building it includes reading every one of the 5,231
unreached topics and giving it a family or "none", by one reader and a
second; the author's single reading in section 3 is the start of that, not
the whole of it.

Order of families: **God, Jesus, the Spirit, salvation and doctrine first.**
It is the largest family that reaches no theme (270 topics, more with the
doctrine words found in the unsorted list), and it is the centre of what the
engine is for. The second draft listed five other families first and left it
out; that was a mistake of emphasis, not a measurement. Then: emotions and
hardship; marriage and divorce; children and family; death and the
afterlife; character, conduct and speech. Sex and sexuality waits on the
subjects on hold.

**Part 3. Names.** Parables, miracles, events, people, titles of passages.
The October audit estimated 250 to 400 rows; the first draft's "150 to 200"
was unmeasured and is withdrawn. The count is whatever the list holds when it
is built. `prodigal son` leads with Genesis 16:15 today, `good samaritan`
with Acts 8:25, `great commission` with Numbers 27:19, `sermon on the mount`
with John 8:1. P01 owns the alias layer these become rows of.

**Part 4. Guards and speakers.** P02 Item 5 holds the starting tables.

**Order.**
1. Crisis searches, by family, fixtures first.
2. Head words: every word on the Bible Gateway, Bible Study Tools and
   YouVersion lists fires a reviewed theme or has a recorded "none".
3. Passages for the 22; decisions for the other 22. (No everyday word by
   key word; they follow P01's whole-search key.)
4. New themes and names.
5. Freeze; pilot (P02 Item 8).
6. The whole Bible.

## 7. Decisions for Jesse

All are in the one numbered list in `DESIGN.md` ("Decisions for Jesse"):
Decision 6 (everyday words), 7 (freezing the list), 13 (the subjects on
hold), 16 (new themes, and the gospel) and 17 (occasions).

## 8. Limits

- The public lists come from other sites' visitors. The author knows of no
  record of what people type into Maskil, Setlist or Versed.
- The sortings of the words, the family grouping and the reading of the
  2,999 unsorted topics are the author's. The critic re-ran the ready words
  and disagreed with five of the second draft's twenty and one of the third
  draft's twelve, another critic with two of the fifth draft's twelve, and
  two critics with six of the sixth draft's ten; this draft follows the
  runs.
- No proposed wording or theme has been added to the repository. Each
  candidate word was run alone on a scratch copy of both databases against
  the written test, and none is ready. The longer searches in that test were written by two
  critics, not taken from real logs; a capture outside them would not
  show. Words taught together can interact; a critic taught the earlier
  twelve together on the shipped database in round 4, and that is repeated
  when words are added.
- The scratch run reads the pool of 9,019 searches (every theme wording,
  every golden search, 7,040 real topical searches). A capture outside that
  pool would not show.
- The topical site's agreement figure measures relevance, not soundness.
- Timings are from one cloud container.
