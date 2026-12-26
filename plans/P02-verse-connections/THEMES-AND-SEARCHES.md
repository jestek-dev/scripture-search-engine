# P02 — Themes and searches: what people look for, and what the readers should look for

Status: DRAFT, 2026-12-26. Research note delivered with P02 rev 2. Not yet
through the critic loop or an outside audit. A plain-language copy for Jesse
is at https://claude.ai/artifact/3ihCzSiQhLwAHyvNyXTCw5.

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
3. **Most of that gap is words, not themes.** Of 132 everyday words that fire
   no theme, 81 already have a fitting theme that has not been taught the
   word (author's reading). `repent` fires nothing; `repentance` fires the
   theme.
4. **The verse-by-verse reading fixes depth, not reach.** It adds passages
   under themes. It does not teach the engine everyday words, names of
   passages, or which theme a question belongs to. Those are cheaper, affect
   more searches, and should come first.
5. **Recommendation:** freeze one list before reading, in four parts: themes
   (about 300), questions (17 families), names (an estimated 150 to 200) and
   guards with speakers. Section 6.

## 2. What people search for

| Source | What it lists | Entries |
|---|---|---|
| Bible Gateway 2022 (https://www.biblegateway.com/year-in-review/2022/) | top keyword searches | love, peace, joy, hope, faith, pray, spirit, heart, light, holy spirit, grace, fear, children, truth, worship, god, heaven, forgive, father, salvation, rest, repent, kingdom, sin, trust |
| Bible Gateway 2021 (https://www.biblegateway.com/year-in-review/2021/) | same, plus trending phrases | adds strength, mercy, comfort; "slow to anger, abounding in love", "in my father's house are many rooms", "I can do all things through Christ", "your body is a temple" |
| Bible Study Tools 2024 (https://www.biblestudytools.com/bible-study/topical-studies/the-top-20-most-searched-bible-themestopics-on-bible-study-tools-in-2024.html) | top 20 topics | inspirational, healing, homosexuality, encouraging, God's promises, worry/anxiety, strength, friendship, prayer, God's love, blessings, peace, protection, overcoming grief, marriage, forgiveness, faith, hope, worship, fasting |
| YouVersion 2026 (https://relevantmagazine.com/faith/the-most-searched-thing-in-the-bible-app-this-year-was-psalm-91-anxiety-hope-and-healing-werent-far-behind/) and 2024 (https://www.christianitytoday.com/2024/12/top-bible-verses-anxiety-fear-psalms-philippians/) | most searched in the Bible App | Psalm 91, then anxiety, hope, healing; 2024: prayer, peace |
| OpenBible.info topics (snapshot pinned in `pipeline/manifests/openbible-topics.json`) | 6,712 topics visitors typed | no popularity counts; used for breadth only |
| 2026-10-22 audit battery (`/mnt/project-files/research/audits/2026-10-22-battery/`) | 162 searches written to test the engine | everyday questions, named passages, modern words |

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
| Same, typed "X bible verses" | 21 | 12 | theme points fall to a half or a quarter (`peace` 23, `peace bible verses` 5) |
| Everyday questions | 30 | 18 | several fire the wrong theme (section 5) |
| Crisis searches | 20 | 13 | god hates me, kill myself, i want to kill myself, i hate myself, too far gone for god, nobody would miss me, abortion |
| 10-22 battery, main and follow-up | 162 | 94 | named passages, modern words |
| OpenBible topics | 6,712 | 1,481 (22%) | 769 return nothing |
| Everyday topic words and names (this note) | 251 | 119 | 18 return nothing: homosexuality, alcohol, dating, christmas, easter, racism, drugs, gambling and others |

Where a theme fired on an OpenBible topic, at least one of the first five
results was in OpenBible's own list for that topic in 74% of searches
(average 1.72 of five). Where none fired, 31% (0.55). OpenBible's lists are
visitor votes: this measures relevance, not soundness.

**Unreached OpenBible topics by family** (5,231 unreached; keyword grouping by
regular expression, approximate; 2,606 fit no family):

| Family | Topics | Fire no theme |
|---|---|---|
| God, Jesus, Spirit, salvation, doctrine | 624 | 361 |
| Church life and practice | 430 | 276 |
| Body, appearance, food, health | 369 | 283 |
| Emotions and inner life | 369 | 238 |
| Children, parenting, family | 344 | 244 |
| Relationships with others | 341 | 196 |
| Marriage, dating, singleness, divorce | 281 | 144 |
| Money, work, possessions | 247 | 129 |
| Society, government, justice, war | 206 | 185 |
| Animals, nature, curiosities | 142 | 134 |
| Death, afterlife, heaven, hell | 141 | 99 |
| Life direction, purpose, calling | 114 | 89 |
| Sex and sexuality | 83 | 74 |
| Occult, other religions, world views | 71 | 60 |
| Alcohol, drugs, addiction | 66 | 59 |
| End times and prophecy | 31 | 27 |
| Holidays, days, customs | 28 | 27 |

**The 132 everyday words that fire no theme, sorted** (author's reading on
2026-12-26; `evidence/rev2/results/topic-words-classified.json` names the
candidate theme for each; none is a decision):

| What the miss needs | Words | Examples |
|---|---|---|
| A fitting theme exists; the word is not taught | 81 | alcohol, wine, drunk (`drunkenness`); courage (`courage`); easter (`resurrection`); greed (`covetousness`); giving (`generosity`); demons (`deliverance-from-demons`); immigrants (`sojourners-and-strangers`); thankfulness (`thanksgiving`); assurance (`assurance-of-salvation`); glory (`glory-of-god`) |
| A name of a passage, story or person | 18 | lost sheep, sower, talents, woman at the well, road to emmaus, noahs ark, david and goliath |
| No theme fits; new theme candidate | 16 words, 7 themes | human anger (`slow-to-anger` is about God's patience); patience; purpose and calling; honouring God with the body (tattoos, smoking); family and honouring parents; gentleness; modesty |
| A broad word or an occasion; no theme is right | 9 | women, men, animals, pets, birthday, graduation, new year |
| Needs a ruling from Jesse first | 8 | homosexuality, gay, abortion, gender, end times, tribulation, mark of the beast, free will |

Among the 119 that do fire a theme, several fire a weaker one than exists:
`temptation` fires `remembered-a-way-of-escape`, not `temptation`; `money` and
`debt` fire `contentment`, not `money-and-possessions`; `government` fires
`praying-for-leaders`, not `governing-authorities`; `anxiety` fires only
`remembered-anxious-for-nothing` while `worry` fires `peace-of-god`;
`patience` and `perseverance` fire `remembered-joy-in-trials`.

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

- The only cost that grows with themes is `matchConcepts`, which reads the
  whole `concept_lexicon` table on every search and loops in JavaScript. It
  shows at about twenty times today's size and is fixable in code (index the
  wordings by token) under an `ENGINE_VERSION` bump if ever needed.
- File size binds sooner. The shipped file is 176,074,752 bytes against a
  budget of 184,549,376: 8,474,624 bytes of room.
- Phones were not measured. Some runs overlapped a simulation on another
  core; ratios matter more than absolute values.

The real cost of a theme is review: wordings, passages, a fixture written
first, and a judgement that each passage answers what was typed. CLAUDE.md's
rule already applies: add data only to close a measured gap.

## 5. Six ways a search goes wrong

| Fault | Examples on 0.14.0 | Fix | Where |
|---|---|---|---|
| The word is not taught to an existing theme | `repent`, `divorce`, `wife`, `alcohol`, `courage`, `greed` | wordings, each with a fixture and a sense check | P02 Item 4(c) |
| No theme exists | `anger`, `purpose`, `tattoos` get loose word matches; `dating`, `christmas` return nothing | a few new themes; the reading supplies passages | this note, section 6 |
| The wrong theme answers | `i lost my job` → Colossians 3:23; `i cant forgive myself` → Matthew 18:21-22; `sex before marriage` → Ephesians 5:25; `how should i treat my enemies` → Numbers 25:17-18; `does god hear me` → Matthew 7:24-27 | review the answer per wording; guards | P02 Items 4(d), 5 |
| Extra words weaken or derail it | `peace bible verses` (theme points 23 → 5); `ready to give up` → 1 Peter 3:15 | quotation fix; frame handling | P02 Item 2; P01 |
| Spelling correction rewrites a real word | `unforgiveness` → "forgiveness" (God's forgiveness); `remarriage` → "marriage"; `bullying` → "bull" (Hebrews 10:4); `gods timing` → Exodus 20:3 | teach the word as a wording | P02 Item 4(e) |
| A crisis search reaches nothing reviewed | `god hates me` → Deuteronomy 16:22; `i want to kill myself` → Acts 7:28, Exodus 4:24; `i hate myself` → John 15:23 | first, fixtures-first | P02 Item 4(a) |

Two smaller findings. `gods will` is read as the plural "gods" and leads with
Exodus 20:3. `armor of god` finds Ephesians 6:11 as a quotation and `the
armor of god` does not: `searchLongestFragment` returns the first three-word
run that occurs anywhere ("the armor of", Isaiah 9:5, Romans 13:12,
2 Corinthians 6:7), which is then discarded for holding one key word, and no
other run is tried.

## 6. Recommendation: what the readers look for

Freeze one list before the reading. A reader records, for each passage, which
entries it serves and how well. The August sweep shows why the list must be
fixed first: it produced 85 "new theme" notes that reduced to 44 real
proposals, because the list was open.

**Part 1. Themes (about 300 at the freeze).**
- Keep the 289.
- Teach them everyday words first (the 81 and their like), fixture-first,
  with a sense check per word.
- Record a decision for words with several senses: `heaven`
  (`heavenly-reward`, `new-heaven-and-earth`, `kingdom-of-heaven`), `spirit`,
  `heart`, `children`, `father`, `light`.
- Route `anxiety` as `worry` is routed.
- New theme candidates: human anger; patience; purpose and calling; honouring
  God with the body; family and honouring parents; God the Father. Gentleness
  and modesty fold into existing themes.
- Held for Jesse's ruling: homosexuality and sexual ethics; abortion; gender;
  an end-times theme (already an open roster row); free will.
- Growth rule after the freeze: a theme is added only when a real search
  fails and no existing theme fits.

**Part 2. Questions (17 families).** The families in section 3. For each,
the real questions people type, written before the reading (about 10 to 20
each, taken from the OpenBible topics in that family and the audit
batteries). The reader tags a passage with the questions it answers and the
questions it must not answer. First five families: marriage and divorce; sex;
death and the afterlife; emotions; children and family.

**Part 3. Names (an estimated 150 to 200; unmeasured).** Parables, miracles,
events, people, titles of passages, remembered phrases. A pointer from a name
to a passage. `prodigal son` leads with Genesis 16:15 today, `good samaritan`
with Acts 8:25, `great commission` with Numbers 27:19, `sermon on the mount`
with John 8:1. The engine already has a curated alias table matched on the
whole typed text (search rule 5b); these names are rows for it.

**Part 4. Guards and speakers.** Who is speaking and whether the passage
commends or describes; searches the passage must never answer (for example
Matthew 27:5 for a suicide search, already a golden `mustNotRank`).

**What a reader records per passage:** themes with a grade (central, direct,
supporting, not about); questions answered; names; speaker; must-not-answer.

**Order.**
1. Crisis searches, fixtures first.
2. Head words: every word on the Bible Gateway, Bible Study Tools and
   YouVersion lists fires a reviewed theme or a recorded "none".
3. Everyday wordings for existing themes.
4. New themes and names.
5. Freeze; pilot reading on the fixed hard set (P02 Item 8).
6. The whole Bible.

## 7. Decisions for Jesse

1. The four-part list. Recommended: yes.
2. Words before reading. Recommended: yes.
3. The six new theme candidates. Recommended: yes, each fixture-first.
4. The five held subjects: whether to have themes for them, and whether Jesse
   reads those passages himself before they ship. Recommended: yes to both.
5. Occasions (birthday, graduation, Mother's Day): leave out. Recommended:
   yes.

## 8. Limits

- The public lists come from other sites' visitors. The author knows of no
  record of what people type into Maskil, Setlist or Versed.
- The sorting of the 132 words and the family grouping are the author's
  reading.
- No proposed wording or theme has been added or run through the gauntlet. A
  new wording can change other searches.
- OpenBible agreement measures relevance, not soundness.
- Timings are from one cloud container.
