# P02 — Themes and searches: what people look for, and what the readers should look for

Status: DRAFT (second draft), 2026-12-26. Research note delivered with P02
rev 2. A critic reviewed the first draft (commit `483910d`) and did not pass
it: 2 blockers and 6 major faults. The largest: the first draft said 81
everyday words "already have a fitting theme and lack only the word" without
checking the wording decisions already recorded in
`ontology/lexicon-inventory.yaml` or reading the themes' own passages. This
draft does both, and the number that survives is 20. A plain-language copy for
Jesse is at https://claude.ai/artifact/3ihCzSiQhLwAHyvNyXTCw5.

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
   words" either.** Of 132 everyday words that fire no theme, 20 can be
   taught to an existing theme as it stands. For the rest the honest answer
   is slower: 22 need the theme to gain the right passages first, 17 need a
   decision about which sense is meant, 8 were refused on record for a reason
   that still holds, and the others are names, held subjects or not Bible
   subjects (section 3). One true gap stands out: **there is no theme for the
   gospel itself.** `what is the gospel` leads with Galatians 1:7 at two
   points.
4. **The verse-by-verse reading fixes depth, not reach.** It adds passages
   under themes. It does not teach the engine everyday words, names of
   passages, or which theme a question belongs to. Those are cheaper, affect
   more searches, and should come first.
5. **Recommendation:** freeze one list before reading, in five files: themes
   with cards, questions by family, names, guards and speakers. Section 6.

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
family. The grouping shows where misses cluster; it does not measure demand.)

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

**The 132 everyday words that fire no theme, sorted.** First sorting (author's
reading): 81 "a fitting theme exists", 18 names, 16 words for 7 new-theme
candidates, 9 broad words or occasions, 8 needing a ruling.

**The 81, sorted again against the evidence.** For each word the candidate
theme's own first passages were read, and the word was looked up in
`ontology/lexicon-inventory.yaml`, which records every bare word a past
review admitted or refused, with its reason
(`evidence/rev2/inventory-join.mts`; reading in
`results/topic-words-resorted.json`). 24 of the 132 words have a refusal on
record. The second sorting is still the author's reading; none is a decision.

| What the word needs | Count | Words |
|---|---|---|
| **Ready:** the theme's first passages answer the word, nothing on record refuses it, and it shares no key word with a harmful search | 20 | easter, christmas, crucifixion, murder, greed, thankfulness, unforgiveness, orphans, music, singing, retirement, missions, reading the bible, decision making, hard times, strength in hard times, gods plan, gods promises, waiting on god, endurance |
| **Passages first:** the theme (or a narrower new one) lacks the passages a person would expect | 22 | laziness (no Proverbs 6:6-11), bitterness (no Hebrews 12:15), sleep, racism, homeless, immigrants (the theme holds Hebrews 11:13-16, not Leviticus 19:33-34), stealing, bad company (no 1 Corinthians 15:33), bullying, second chance, wedding (the marriage theme's second passage is Ephesians 5:22-24), teenagers, youth, pastors, elders, deacons (no 1 Timothy 3:8-13), memorizing scripture (no Psalm 119:11), quiet time, gods timing, hearing gods voice, loving your enemies (the theme leads with John 13:34-35), adultery |
| **Several senses:** a recorded sense decision first | 17 | inspiration (encouragement, or the inspiration of Scripture), dating, wine, drinking, enemies, cursing, sickness, heaven, church, courage, trials, justice, poor, prophecy, funeral (the theme is burial narratives, not comfort), drugs, giving (`giving up` has the same key word) |
| **Refused on record, and the reason still holds** | 8 | alcohol ("as often the addiction-crisis register as the teaching one"), drunk, demons, war, swearing, single, glory, assurance |
| **The record says "deferred pending a measured gap":** now measured; candidate, with the record updated | 3 | lust, dying, meditation |
| **Cannot be taught by key words today:** the word that carries the meaning is dropped | 3 | gods will (read as plural "gods"), forgiving yourself (reduces to `forgive`), killing (reduces to `kill`, the same key word as `kill myself`) |
| **On hold for Jesse** | 4 | masturbation, premarital sex, divorce and remarriage, remarriage |
| **Not a subject the Bible names:** word search and the plain statement | 2 | voting, gambling |
| **A name, not a theme** | 2 | pentecost, nativity |

Lessons from the second sorting: a theme id that looks right can hold the
wrong passages (`immigrants` fitted "Sojourners and strangers" by name, and
that theme is about believers as pilgrims); a bare word can capture a search
it should never touch (`giving` and `giving up`, `killing` and `kill
myself`); and a past review often considered the word already.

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
| `gospel`, `the gospel`, `what is the gospel` | Galatians 1:7, on commentary vocabulary, 2 points | no theme for the gospel itself; `no-other-gospel` and `supporting-gospel-workers` exist. The first new-theme candidate. |
| `hypocrisy` | 1 Peter 2:1, word match | October audit; no theme |
| `union with christ` | Colossians 2:10, by another translation's wording | October audit; `abiding-in-christ` is near, not the same |
| `church`, `heaven` | no theme | October audit; both refused as bare words for spanning several themes; they need a sense decision, not a wording |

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
- **Limits of this table.** It reports all searches together. Searches that
  fire a theme do more work: on the critic's run of the same benchmark they
  took a median of 44.6 ms against 27 ms for all searches, and with five
  times the themes 79.3 ms against 49.9 ms. So the cost of more links and
  themes falls on exactly the searches that use them. Phones, cold start (the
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
| The word is not taught to an existing theme | the 20 "ready" words | wordings, each with a fixture, negative fixtures and its inventory line | P02 Item 4(c) |
| The theme lacks the passages | `immigrants`, `deacons`, `laziness` | hand links, fixtures first | existing hand process |
| No theme exists | `gospel`, `hypocrisy`; human anger, purpose | a few new themes, each Jesse's ruling | section 6 |
| The wrong theme answers | `i lost my job` shows Colossians 3:23; `i cant forgive myself` shows Matthew 18:21-22; `does god hear me` shows Matthew 7:24-27 | review the wordings that reduce to one key word | P01 Item 8; P02 Item 4(d) |
| Extra words weaken or derail it | `peace bible verses` (theme points 23 to 5); `ready to give up` shows 1 Peter 3:15 | quotation fix; frame handling | P02 Item 2; P01 |
| Spelling correction rewrites a real word | 188 of 7,040 real searches: `unforgiveness` to forgiveness, `cremation` to creation, `islam` to "pslam", `bullying` to bull | do not correct real words (to be run first) | P02 Item 4(e) |

Two smaller findings. `gods will` is read as the plural "gods" and leads with
Exodus 20:3. `armor of god` finds Ephesians 6:11 as a quotation and `the
armor of god` does not: the engine takes the first three-word run that occurs
anywhere ("the armor of"), which is then discarded for holding one key word,
and no other run is tried.

## 6. Recommendation: what the readers look for

Freeze one list before the reading (P02 Item 6a builds it; Jesse freezes it).
A reader may use only ids on the list, and may propose additions. The reason
is measured: in the August chapter notes, 214 tags use 34 theme ids that have
no theme file. (The first draft cited "85 notes reduced to 44", which was a
counting error.)

The list is five files in `ontology/reading-list/`. A sample entry of each:

```yaml
# themes.yaml  (289 entries, one per theme file, plus its card)
- id: do-not-lose-heart
  label: Do not lose heart
  covers: discouragement and weariness; the keep-going word (Galatians 6:9)
  does_not_cover: the crisis register (that is hope-in-despair)
  neighbours: [hope-in-despair, strength-in-weakness]
  single_passage: false
  accepts_connections: true
  disputed: null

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
```

Where each kind of entry goes afterwards: themes and grades go into the
inventory (P02 Item 6) and, one theme at a time, into the separate section
(Item 7); names are candidates for P01's alias layer; a question a passage
answers is a candidate for an admission fixture; guards become golden
fixtures; speakers cap the grade.

**Part 1. Themes.**
- Keep the 289.
- Teach the 20 ready words, fixtures first.
- Add passages for the 22 words whose theme lacks them, by the existing hand
  process.
- Record a sense decision for the 17 several-sense words and for the head
  words that reach no theme: `heaven`, `spirit`, `heart`, `children`,
  `father`, `light`, `god`, `strength`, `church`.
- New theme candidates, each a ruling for Jesse and each built fixtures
  first: **the gospel**; hypocrisy; human anger; patience; purpose and
  calling; honouring God with the body; family and honouring parents. God the
  Father, gentleness, modesty and union with Christ need a check against
  neighbouring themes first.
- Held for Jesse: homosexuality and sexual ethics; abortion; gender; an
  end-times theme; free will.
- Growth rule after the freeze: a theme is added only when a real search
  fails and no existing theme fits.

**Part 2. Questions.** By family (the 17 in section 3 are a starting map, not
a fixed number). For each family, the real questions people type, written
before the reading from the topical site's list and the audit batteries.
First five families: marriage and divorce; sex; death and the afterlife;
emotions; children and family.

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
3. The 20 ready words; passages for the 22; sense decisions for the 17.
4. New themes and names.
5. Freeze; pilot (P02 Item 8).
6. The whole Bible.

## 7. Decisions for Jesse

These are in the one numbered list in `DESIGN.md` ("Decisions for Jesse"):
Decision 6 (everyday words), 7 (freezing the list) and 13 (the subjects on
hold). Two belong only to this note:

- **New themes.** The seven candidates above, the gospel first. Recommended:
  yes, each fixtures first, each your ruling.
- **Occasions** (birthday, graduation, Mother's Day). Recommended: leave
  them out; a theme for an occasion would be a list of favourites, not a
  subject Scripture addresses.

## 8. Limits

- The public lists come from other sites' visitors. The author knows of no
  record of what people type into Maskil, Setlist or Versed.
- Both sortings of the words, and the family grouping, are the author's
  reading. The second sorting was made against recorded decisions and the
  themes' passages; it has not been checked by a second reader.
- No proposed wording or theme has been added or run through the gauntlet. A
  new wording can change other searches; that is what the negative fixtures
  are for.
- The topical site's agreement figure measures relevance, not soundness.
- Timings are from one cloud container.
