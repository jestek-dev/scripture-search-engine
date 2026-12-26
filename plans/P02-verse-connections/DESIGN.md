# P02 — Verse connections and word coverage (design plan)

Status: DRAFT, rev 1, 2026-12-26

This is a design plan: what will be built and why. It changes no product
code. An implementation plan (files, steps, tests, rollback) follows only
after Jesse approves this design. Every number in this document was measured
on 2026-12-26 on `main` at `86c59fd` (engine 0.14.0) unless it says otherwise;
`RESEARCH.md` gives the command behind each one, and the scripts are in
`evidence/`.

## Intent sheet

**Goal (Jesse's words).**

- 2026-12-25: "I want the absolute priority to be biblical integrity and
  theological accuracy. … Every decision must align with the goal of ensuring
  everything is valid theologically with a non denominational, Jesus centered
  view of scripture. Use the resources for connections and trusted sources.
  Build off the connections already made."
- 2026-12-26, 09:27 ET: "carefully having a thread go verse by verse and
  consider what theme or search could coordinate with, along with a score of
  how well it fits that theme. … They should rely on sources, the internet
  (Trusted sources), and theological reasoning. I'm imagining a sheet or json
  or something that is well organized that can be rapidly called … I need it
  to be quick but also thorough."
- 2026-12-26, 09:46 ET: "I also want word association to work, not just
  themes. Themes should take priority, but I want every verse covered in some
  way. If a verse doesn't have a theme association, a search of a word in
  that verse would still work. It would just be lower priority. Maybe just
  key words? Conjunctions and all wouldn't work maybe. I like the critic
  review aspect to ensure integrity. Can you write this up in a plan with a
  why behind it? I want to have others audit it."

**Keep list.** Nothing below is changed by this plan unless an item names the
exact change.

- The six non-negotiables in `CLAUDE.md`: no AI at runtime; determinism; the
  engine does no I/O; one tokenizer; explanations are part of the contract;
  no theology scores.
- The 289 theme files in `ontology/concepts/`, their 1,654 search wordings,
  their 1,821 passage links, and the hand-set weight on each link.
- The nine-point shared core and the watchlist in `docs/DOCTRINAL-BASIS.md`.
- The admission gates (G1 to G13), fixtures-first, and "NO MEASURABLE EFFECT
  means don't merge".
- The public result types the apps consume (`docs/implementation-plan.md`
  §5). This plan only adds optional fields.
- The August book documents in the project's shared folder
  (`research/bible-rollout/`). They are read, never edited.

**Must list.**

1. Every verse is read, in order.
2. A connection says which theme, how well the passage fits, and why.
3. Connections rest on trusted sources and reasoning from the text, and build
   on the connections that already exist.
4. The result is an organised file the engine can call quickly.
5. Every verse can be found by its own key words even when it has no theme.
   Function words (conjunctions and the like) are not key words.
6. Theme results rank above word-only results.
7. A critic checks every connection before it ships.
8. Each part of the plan states its reason, so outside auditors can test the
   reasoning and not only the result.
9. Quick, but thorough.

**Out of scope.** Jesse excluded nothing. This plan itself leaves three
things to P01 because they already live there, and says so at each point:
the review of today's 1,654 search wordings; the repair of the word stemmer;
the fixes for known wrong first results.

**References and stage.** The bar is a search that behaves like "a wise
theologian who knows the whole Bible" (Jesse, October audit). Named
precedents: Torrey's *New Topical Textbook* (1897) and Nave's for
human-built topical links; the August chapter work in this project for the
method. Stage: released library (v0.14.0) used by one app today (Maskil).

## Summary in plain language

The engine knows 289 themes. For each theme it holds a short list of
passages a person chose. Those lists reach only 11% of the Bible's verses.
Every other verse can be found only by the words printed in it.

This plan does three things.

1. **Connections.** Threads read the whole Bible verse by verse. Where a
   passage belongs to a theme, they write one line saying so, with a fit
   grade, the words of the passage that show it, and the source that agrees.
   They start from two sets of connections that already exist and are unused.
2. **Word coverage.** The plan makes it a tested promise that any verse can
   be found by its own key words. Today that is nearly true and not quite:
   about one verse in a hundred cannot be reached by its most distinctive
   word at all, however far a reader pages.
3. **Order.** Theme passages come before word-only matches. Today a
   word-only match sits above a theme passage in about one in five of the
   engine's own curated searches.

A second reader tries to disprove every connection. A sample of every batch
goes to an AI from a different company. Jesse's merge is the final gate.

## Where things stand today (measured)

| Fact | Value |
|---|---|
| Verses in the corpus (World English Bible) | 31,098 |
| Themes | 289 |
| Search wordings that lead to a theme | 1,654 |
| Theme-to-passage links | 1,821 (1,521 `editorial`, 300 `torrey`) |
| Verses under at least one link | 3,503 (11.3%) |
| Links per theme | median 6; 52 themes have 3 or fewer |
| Weights on today's links | all between 0.5 and 1.0 |
| August chapter tags with a quoted verse range | 4,927 on 1,140 chapters |
| …on a theme the engine has, not yet linked there | 3,807 (about 10,130 verses) |
| Torrey references held in the repository | 21,002 (13,495 distinct verses) |
| Verses under a link or a Torrey reference | 14,583 (46.9%) |
| Function words the tokenizer drops | 173 |
| Distinct key words in the corpus | 9,570 (2,876 occur in one verse only) |
| Verses with no key word at all | 0 |
| Key words that occur in more than 200 verses | 290 |
| Rows the engine considers for a word search | first 200 matches, in Bible order when one word is typed |
| Results on one page | 25, and there is no next page |

Word search on the real engine, every fifth verse (6,220 verses), searching
the verse's rarest word exactly as printed:

| Outcome | Verses | Share |
|---|---|---|
| Verse is among the 25 results | 5,323 | 85.6% |
| Verse appears only when 500 results are requested | 836 | 13.4% |
| Verse never appears, at any size | 61 | 1.0% |
| Searching its two rarest words: verse is among the 25 | 6,104 | 98.1% |

All 61 misses have one cause: the word occurs in more than 200 verses and
the verse sits after the 200th. `father` never returns John 10:30 ("I and
the Father are one"), although the full sentence finds it first.

Order on the real engine, across the engine's own 1,649 distinct curated
wordings typed as searches:

| Outcome | Searches |
|---|---|
| A result with no theme link ranks above a theme passage in the first 25 | 345 (20.9%) |
| The first result has no theme link | 31 |

Example: `ready to give up` leads with 1 Peter 3:15 ("always be ready to
give an answer"), because "ready to give" occurs there word for word.

## Terms

- **Theme**: one of the 289 concept files. **Wording**: a phrase in a
  theme's `lexicon` that sends a search to that theme.
- **Connection**: one record saying a passage belongs to a theme.
- **Fit grade**: central, direct, supporting, or mention-only.
- **Key word**: any word the shared tokenizer keeps, that is, any word not
  among its 173 function words. There is no separate hand-made list.
- **Reader** and **challenger**: the two independent AI passes on a record.
- **Batch**: the connections for one group of books, admitted together.

## The plan items

Each item has: tier, goal, why, deliverable, touches, depends on, affects,
done when (with proof, where the proof is obtained, and class: PASS blocks
the build, RELEASE is needed before shipping, ADVISORY blocks nothing), and
critic focus.

---

### Item 1 — The connection record and the four fit grades

**Tier:** High (data model).

**Goal.** One fixed shape for a connection, strict enough that a machine
can reject a malformed or unsupported one.

**Why.** Jesse asked for "a score of how well it fits". A number out of 100
looks precise and is not: two careful readers will not agree on 73 or 78,
so the number would be noise that changes ranking. They can agree on a few
named levels, and that agreement can be measured (Item 5). The record
carries its evidence on its face because nobody will read each one by hand;
what cannot be checked by a person must be checkable by a script and by an
auditor months later.

**The grades.**

| Grade | Test | Stored weight |
|---|---|---|
| central | The passage is about this theme. A teacher would turn here first. | 0.90 |
| direct | The passage plainly teaches the theme in its context. | 0.70 |
| supporting | The passage illustrates or touches the theme while being about something else. | 0.45 |
| mention-only | A word of the theme appears, but the passage is not about it. | none: never shown for the theme |

The grade states how directly a passage speaks to a theme. It is not a
ruling on doctrine, so non-negotiable 6 holds. Existing links keep their
hand-set weights (0.5 to 1.0). A new central (0.90) therefore sits below an
existing 0.95 or 1.0 keystone and above existing links under 0.90; Item 8
requires every such movement in a curated search's first five results to be
listed for review.

**The record.** One JSON object per line.

| Field | Content | Machine check |
|---|---|---|
| `id` | `<book>.<chapter>.<first>-<last>:<theme>` | unique |
| `passage` | book, chapter, first and last verse; one chapter per record | verses exist in the corpus |
| `theme` | a theme id | exists in `ontology/concepts/` |
| `grade` | one of the four | allowed value |
| `quote` | the words of the passage that carry the theme | occurs verbatim in the passage's WEB text |
| `why` | one sentence, 40 words at most | present |
| `speaker` | narrator, God, Christ, prophet or apostle teaching, a faithful person speaking, an unreliable speaker, an adversary, or quoted in order to be corrected | allowed value |
| `mode` | teaching, command, promise, prayer or praise, wisdom saying, law, prophecy, narrative example, narrative warning | allowed value |
| `basis` | `source` or `plain-text` | see Item 2 |
| `sources` | list of source id, locator, and for a commentary the sentence relied on | id exists in `pipeline/manifests/`; a Torrey locator resolves in the Torrey dataset |
| `nt_link` | the New Testament verse, when an Old Testament passage is connected to Christ | verse exists |
| `disputed` | the disputed-subject id, or null | see Item 2 |
| `origin` | `august-tag`, `torrey`, or `reading` | allowed value |
| `reviews` | reader and challenger: model, date, verdict, grade given | two entries before admission |
| `read_digest` | hash of the passage text, the theme card and the source excerpts actually read | recomputable |
| `status` | proposed, challenged, admitted, rejected, held, withdrawn | allowed transitions only |

Hard rules a script enforces: a record whose `speaker` is unreliable,
adversary or quoted-to-be-corrected can be at most supporting and its
`mode` must be narrative warning; a record with `disputed` set can be at
most direct and is graded on whether the passage is cited on the subject,
never on which reading is right; a central or direct record needs
`basis: source` or a `quote` in which the theme is stated in the passage's
own words.

**Theme cards.** Graders need to know what each theme covers. Before any
grading, each of the 289 themes gets a short card: its label, one sentence
on what it covers, one on what it does not, and its nearest neighbours. The
cards are drawn from each theme file's own comments and wordings and add no
new theology; where a theme's scope is unclear the card says so and the
theme is listed for Jesse.

**Deliverable.** A written schema, a validator script, the theme cards.

**Touches.** New: `ontology/connections/` (schema file, cards). No existing
file.

**Depends on:** none. **Affects:** Items 3, 4, 5, 8.

**Done when.**

- The validator rejects each of 20 deliberately broken sample records and
  accepts 20 good ones. Proof: test run. Where: cloud. Class: PASS.
- All 289 themes have a card, and each card's wording is traceable to the
  theme file. Proof: a script lists themes without a card; a challenger
  reads a random 30. Where: cloud. Class: PASS.
- The weights 0.90, 0.70 and 0.45 are confirmed or replaced by the pilot's
  measurement of result movement (Item 9). Proof: pilot report. Class: PASS.

**Critic focus.**

- Could two graders reading only the table disagree about central versus
  direct on James 1:2-4, Job 1:20-22 and Matthew 5:43? If so the tests are
  too loose.
- Can a record pass the validator while its quote does not carry the theme?
  Name the cheapest way to cheat it.
- Does any field invite a doctrinal verdict?

---

### Item 2 — The rules that keep connections theologically sound

**Tier:** High.

**Goal.** A short written standard every reader and challenger applies, and
that an auditor can hold a record against.

**Why.** Jesse's first principle is biblical integrity with a
non-denominational, Jesus-centred reading, and he will not rule on each
connection. The standard therefore has to do in writing what his judgement
would do in person. The outside audits of P01 showed the specific ways a
connection goes wrong in this engine: a verse taken out of its speaker's
mouth, a corrected saying presented as teaching, a narrow question answered
from a broad theme. The rules name those failures.

**The governing sentence.** A passage may be connected to a theme only to
the extent that its meaning in context supports the connection presented.
(This is the test proposed for P01 revision 5; using the same sentence
keeps one standard across both plans.)

**The rules.**

1. **Context before words.** The reader records who speaks and what kind of
   passage it is before grading. Job's friends, the serpent, Satan quoting
   Psalm 91 in Matthew 4:6, and "hate your enemy" in Matthew 5:43 are not
   teaching on the theme their words name.
2. **Description is not instruction.** A narrative that reports an act is
   supporting at most, unless the text itself draws the lesson.
3. **A named source, or the plain text.** `basis: source` needs a source
   from the closed list below, with a locator. `basis: plain-text` is
   allowed only where the passage states the theme in its own words, and
   the quote must show it.
4. **Christ at the centre, on Scripture's authority.** An Old Testament
   passage is connected to Christ where the New Testament makes that
   connection (the verse goes in `nt_link`) or a listed source names it.
   The reader does not invent typology.
5. **Disputed subjects are recorded, not decided.** On the watchlist in
   `docs/DOCTRINAL-BASIS.md` and the subjects raised in the P01 audits
   (baptism, election, the end times, spiritual gifts, perseverance,
   divorce and remarriage, alcohol, covenant continuity), a record says the
   passage is cited on the subject. Passages cited by more than one side
   are all recorded. No reading is graded above another.
6. **The nine-point shared core is the boundary.** A connection that
   requires denying a point of the shared core is rejected.
7. **Doubt drops.** If the reader or the challenger doubts a record, the
   lower grade stands, or the record is rejected.

**The closed source list.** Exactly the sources that already have a
manifest with a licence record in `pipeline/manifests/`: Torrey, Nave,
Matthew Henry, Barnes, Clarke, Jamieson-Fausset-Brown, Keil and Delitzsch,
Spurgeon's *Treasury of David*, Maclaren on the Psalms, the *Treasury of
Scripture Knowledge*, and OpenBible's topical votes. Why closed: gate G1
already refuses an unattributed link, and every source on the list is
public domain or openly licensed and pinned.

**The internet.** Jesse asked for trusted internet sources. They are used in
two ways: as a second witness that a connection is widely taught, and to
learn the words people type today. The page address is noted in the record's
working notes. A record cannot rest on a web page alone. Why: a page can
change after it was read, its licence is rarely clear, and it cannot be
pinned by checksum, so an auditor could not re-check it. This is a
restriction on what Jesse asked for and is listed as his decision 4.

**No connection sets produced by another AI system.** The 2026-12-26
Firmament review found such links could not be traced to a checkable
origin.

**Deliverable.** `ontology/connections/STANDARD.md`, with one worked example
and one counter-example per rule, taken from results the audits recorded.

**Touches.** New file only. P01 revision 4 put a "connection standard" in
`docs/DOCTRINAL-BASIS.md` §6 on its own branch; the implementation plan
must merge the two texts into one so the project has a single standard.

**Depends on:** none. **Affects:** Items 3, 4, 5.

**Done when.**

- Each rule has an example and a counter-example with verse references that
  exist in the corpus. Proof: script check of references plus challenger
  read. Class: PASS.
- A challenger given 40 trap records (Item 5) and only this standard
  rejects or lowers at least 38. Proof: calibration run. Class: PASS.
- Every source on the closed list resolves to a manifest file. Proof:
  script. Class: PASS.

**Critic focus.**

- Name a passage that a faithful non-denominational reader would call
  misused and that all seven rules would let through.
- Is any rule a denominational position in disguise?
- Is "plain-text" basis a loophole for unsourced judgement?

---

### Item 3 — Bring in the connections that already exist

**Tier:** Normal.

**Goal.** Turn the two unused sets of existing connections into proposed
records, without new authorship, then grade them.

**Why.** Jesse said to "build off the connections already made". The August
work produced 4,927 chapter tags, each with a quoted verse range, reviewed
then and used only for display. Torrey's textbook is a human-made topical
index, public domain, already verified against three witnesses in
`docs/research/2026-08-06-torrey-miller-topical-concordance.md`; the engine
uses 300 of its 21,002 references. Starting here costs hours and gives the
fresh reading something to check itself against.

**What is done.**

1. **August tags.** A script reads the book documents and writes one
   proposed record per tag on a theme the engine has and does not already
   link at that place: 3,807 records. Fourteen theme files are named
   `pastoral-…` while their ids omit the prefix; 214 tags use ids that match
   no file, and the script maps them by a written table that is itself
   reviewed. The tag's own quotation becomes `quote`.
2. **Torrey.** Torrey's 311 headings are not the engine's 289 themes. A
   mapping table (Torrey heading and sub-point to engine theme) is written
   first and challenged like any record, because one wrong row misfiles
   every reference under it. Headings with no fitting theme are not forced;
   they go to the "ways in" list (Item 4) as possible missing themes.
   Mapped references become proposed records with `basis: source`.
3. **Grading.** Imported records arrive with no grade. The reader and the
   challenger grade them under Items 1, 2 and 5 exactly as fresh ones.
   Being old does not make a record admitted.

**A known obstacle.** The build fetches Torrey from a pinned web address
that now returns "not found" (found by the Codex audit of P01, confirmed on
2026-12-25). The verified copy in `docs/research/torrey-topical/` is not
read by the build. The implementation plan must make the repository copy
the pinned source, with its checksum in the manifest. This is also an item
in the proposed P01 revision 5; whichever lands first does it once.

**Deliverable.** Two scripts, the two mapping tables, and proposed record
files.

**Touches.** New files under `ontology/connections/`; reads
`docs/research/torrey-topical/` and the shared-folder book documents.

**Depends on:** Items 1, 2. **Affects:** Items 4, 5, 8.

**Done when.**

- The August import reproduces the count 3,807 (or explains any
  difference) and every record passes the validator. Proof: script output.
  Class: PASS.
- Every Torrey mapping row has been challenged; rejected rows are listed.
  Proof: review entries on the table. Class: PASS.
- No imported record is marked admitted before two reviews. Proof:
  validator rule. Class: PASS.

**Critic focus.**

- Where does a Torrey heading mean something different from the engine
  theme with the same name?
- Does importing a whole-chapter tag as a verse range overstate what the
  August reviewer approved?

---

### Item 4 — The verse-by-verse reading

**Tier:** High (it produces the data the engine will rank by).

**Goal.** Every verse is read in order, and every passage that belongs to a
theme gets a record.

**Why.** After the imports, more than half of all verses still have no
reviewed statement of what they are about (links plus Torrey reach 46.9%
before mapping losses). The October audit advised against tagging every
verse and for promoting section tags. This plan keeps that advice for the
record (a record covers a passage, the smallest range that makes the
point) and changes it for the reading (every verse is read), because the
gap is too large for section tags alone and Jesse has asked for the full
pass.

**How a thread works.** Eight threads take the same eight book groups used
in August. For each chapter a thread has: the WEB text; the August chapter
summary and tags; the Torrey references for those verses; the existing
links; the 289 theme cards; and, where it can be fetched, what the listed
commentaries say on the passage. Verse by verse it asks:

1. What is this passage about, in its context? (speaker, mode)
2. Which themes, if any, does it belong to, and at what grade?
3. What supports that: a listed source, or the passage's own words?
4. Is a theme's wording present here although the passage is not about the
   theme? If so, record a mention-only. Why: a recorded "no" stops later
   threads proposing the same weak link, and can become a guard that keeps
   a word match from leading a search.

A verse with no theme gets no record. That is a correct result, and such a
verse is still found by its words (Item 6).

**The second output: ways in.** The December research found that 826 of the
top 1,000 topics on OpenBible's list reach no theme at all. Reading verses
does not fix that by itself. So each thread also lists, per passage: the
names people use for it ("prodigal son", "armor of God"); themes the engine
has no home for; and modern words for an old idea ("laziness" for the
sluggard). These are candidates only. This plan ships none of them: new
wordings are where past wrong results came from, so they go to P01's
wording work and through its tests.

**Files.** One file per book, `ontology/connections/<NN>-<book>.jsonl`, in
Bible order. Why per book: two threads never write the same file, which
removes the overwriting problem met in August. Threads commit to their own
branch; nothing is written to the shared folder.

**Deliverable.** 66 record files and 66 ways-in files, all `proposed`.

**Touches.** New files only.

**Depends on:** Items 1, 2, 3. **Affects:** Items 5, 8.

**Done when.**

- Every chapter of every book has a reading log entry naming its verses
  read and records written. Proof: a script compares the logs with the
  corpus's 1,189 chapters. Class: PASS.
- Every record passes the validator. Proof: script. Class: PASS.
- For 60 randomly chosen chapters, a challenger reading the chapter fresh
  proposes no central connection the thread missed. Proof: challenger
  reports. Class: PASS.
- Share of records whose sources include a commentary, by book group.
  Proof: script. Class: ADVISORY.

**Critic focus.**

- What stops a thread writing fluent, plausible, unsupported records at
  speed? Point to the check that catches it.
- Is "no theme" being used to skip hard chapters?
- Are the commentaries actually reachable from a thread, or will most
  records fall back to plain-text basis?

---

### Item 5 — Critic review and the integrity record

**Tier:** High.

**Goal.** No connection ships on one reader's word, and the error rate of
what ships is measured and published.

**Why.** Jesse will not review each connection and both readers are AI.
The P01 history shows the risk exactly: reviewers from the same model
family passed a plan that two outside models then faulted, each finding
different problems. So the design uses three layers that fail in different
ways, and states plainly what they cannot prove.

**Layer 1: the challenger.** A separate pass with a fresh context sees the
record, the passage with its surrounding chapter, the theme card and the
sources. It does not see the reader's working. Its instruction is to find
the strongest objection. It returns: uphold, lower the grade, reject, or
hold as disputed. The final grade is the lower of the two. A rejection by
either stands; the record is kept with its reason as a recorded "no".

**Layer 2: calibration before the reading.** A set of 200 connections is
fixed before any thread starts.

- 160 are drawn from human sources: Torrey references the mapping table
  places under a theme, at different depths.
- 40 are traps taken from results the audits documented as wrong, or built
  to the same pattern: an unreliable speaker; a saying quoted to be
  corrected; a word used in another sense; a narrative act read as a
  command; a disputed subject graded toward one side.

Readers and challengers must reject or lower at least 38 of the 40 traps
before the reading starts. Agreement between reader and challenger on the
grade of the other 160 is measured and reported; its pass mark is left
unset until the pilot gives a real baseline, as the repository's rule on
thresholds requires.

**Layer 3: the outside sample.** For each batch, a script draws 300
admitted records at random, with a recorded seed, spread across grades and
origins. Jesse passes the file and a fixed prompt to a model from a
different company, as he did for the P01 audits. Each record comes back as
sound, doubtful, or wrong.

- Every record marked wrong or doubtful is re-challenged and fixed or
  removed, whatever the rate.
- If any central record is marked wrong, every central record in the batch
  is re-challenged before the batch ships.
- If more than 2% of the sample is marked wrong, the whole batch is
  re-challenged and a new sample drawn. The 2% figure is provisional and is
  reviewed against the pilot's result. It is a trigger for more review. It
  is not a tolerated error rate: no record known to be wrong ships.

**The integrity record.** Each record's `reviews` and `read_digest` show
who judged it and exactly what they read. Each batch carries a report:
counts by grade and origin, records rejected and why, challenger
disagreement rate, the sample seed, the outside model and its findings.

**The human gate.** Jesse's merge of each batch. An optional 50-record
spot list is produced with every batch for anyone who wants to read some
by hand.

**What this cannot prove.** That a careful human theologian would agree
with every record. The plan claims sourced, cross-checked, sampled and
reported; it does not claim certified.

**Deliverable.** The challenger brief, the calibration set, the sampling
script, the outside-audit prompt, the batch report template.

**Touches.** New files under `ontology/connections/review/`.

**Depends on:** Items 1, 2. **Affects:** Items 3, 4, 8, 9.

**Done when.**

- The calibration set exists, with the origin of every trap cited. Proof:
  file plus script check of references. Class: PASS.
- A reader and a challenger have run it and met 38 of 40. Proof: run log.
  Class: PASS.
- The sampler, run twice with one seed, gives the same 300. Proof: test.
  Class: PASS.
- One batch has completed an outside sample end to end. Proof: the pilot's
  batch report. Where: needs Jesse to run the outside model. Class: PASS.

**Critic focus.**

- Do reader and challenger share blind spots that the traps do not probe?
- Can a batch ship with a known-wrong record under any reading of the
  rules above?
- Is the outside sample large enough to say anything about the central
  grade specifically?

---

### Item 6 — Every verse can be found by its own key words

**Tier:** High (changes which results are returned).

**Goal.** Make Jesse's sentence a tested promise: a search for a word in a
verse finds that verse, whether or not the verse has a theme.

**Why.** Most of this already works, and the plan should say so. Every
verse is indexed by its words; 173 function words are dropped, which is
the "conjunctions wouldn't work" behaviour Jesse expected; rare words
count for more than common ones automatically. A hand-picked list of key
words per verse would be worse: any word left off the list would stop
finding its verse, and 31,098 lists would need review. So the definition
of a key word stays "any word that is not a function word".

Three things do not work today.

1. **The 200-row window.** For a word search the engine looks at the first
   200 matching verses and no more. When one word is typed those are the
   first 200 in Bible order. A word that occurs in more than 200 verses
   (290 words do) can never return a verse beyond that point. Measured:
   1.0% of verses cannot be reached by their rarest word at any size.
2. **No complete list.** A page holds 25 results and there is no next page,
   so 13.4% of verses are found by their rarest word only if an app asks
   for a much longer list.
3. **Word forms.** A word typed exactly as printed reaches its verse (no
   failure of this kind in 6,220 verses). A different form of the word may
   not: the September audit counted 478 splits such as "believes" and
   "believe". The repair is already specified in P01; this plan depends on
   it and adds a test for it.

**What is specified.**

- **The promise.** For any verse and any key word printed in it, a search
  for that word returns the verse in its complete results. For any verse,
  a search for its two rarest key words returns it on the first page at
  least as often as today (98.1%).
- **A complete, paged list.** A word search reports the total number of
  matching verses and can be continued page by page to the end. The first
  results are ranked as today; after the ranked window the remaining
  matches follow in Bible order, like a concordance. This adds two
  optional fields to the result (`totalMatches`, a continuation token) and
  one optional input. Existing callers see no change. P01 already plans an
  exact word lookup in its last release; the implementation plan must
  build one mechanism for both.
- **Which 200 are ranked.** Today's choice (the first 200 in Bible order)
  means the best-known verses for a common word may never be considered.
  The pilot measures one alternative, choosing the 200 in which the word
  makes up the largest share of the verse, against today's choice on the
  existing fixtures. The better one is adopted; if neither is clearly
  better, today's stays. Why measured and not decided here: the audits
  recorded a bias toward very short verses, and this change could feed it.
- **A new gate.** At build time, every verse must have at least one key
  word (true today). In the test run, every verse is searched by its
  rarest printed word and must appear in the complete list; the two-word
  first-page share must not fall below the recorded baseline. The full run
  over 31,098 verses takes about ten minutes on the test database.

**Other translations.** The engine also holds 307,923 word entries from
four other translations, so a verse can be found by a word another
translation uses. That stays as it is and is not part of this promise,
which is about the words printed in the verse.

**Deliverable (design level).** The promise, the result-shape addition, the
gate definition and its baseline.

**Touches.** `engine/src/corpus/repository.ts` (`searchTokens`,
`MAX_CANDIDATES`), `engine/src/createEngine.ts`, `engine/src/types.ts`,
`eval/` (new gate), `eval/budgets.json`, `docs/implementation-plan.md` §5,
`docs/CONSUMERS.md`. Changes ordering for some searches, so
`ENGINE_VERSION` is bumped in the same commit (non-negotiable 2).

**Depends on:** none for the list and the gate; the P01 stemmer repair for
word forms. **Affects:** Item 7, and the three consuming apps (additive).

**Done when.**

- Full run: 31,098 of 31,098 verses appear in the complete list for their
  rarest printed word. Proof: gate output. Where: cloud, test database.
  Class: PASS.
- `father` continued to the end includes John 10:30; `lord` includes
  Revelation 22:21. Proof: fixture. Class: PASS.
- Two-word first-page share is at or above 98.1% on the same sample.
  Proof: gate output. Class: PASS.
- No existing golden fixture changes its expected result because of the
  paged list alone. Proof: gauntlet run. Class: PASS.
- The same search gives the same pages on every platform. Proof: the
  existing determinism gate (G2) extended to page two. Class: PASS.
- p95 latency of a one-word search stays inside the existing budget.
  Proof: G11. Class: PASS.

**Critic focus.**

- Is there any verse and key word for which the promise still fails?
  (Words under three letters, numbers, names with apostrophes.)
- Does continuing a list ever repeat or skip a verse?
- Does the alternative choice of 200 push short, context-poor verses to
  the top?

---

### Item 7 — Theme passages rank above word matches

**Tier:** High (changes ordering).

**Goal.** When a search is a theme search, the passages chosen for that
theme come first, in grade order, and word-only matches follow.

**Why.** Jesse: "Themes should take priority." Today they often do not:
in 345 of 1,649 curated searches a result with no theme link sits above a
theme passage. The cause is arithmetic in the scoring. A theme passage of
weight 1.0 reached through a one-word wording earns 0.55 × 40 = 22 points.
Word-level evidence can total 30 points, and two matching words in a row
earn 40. So no choice of weights can guarantee the order Jesse asked for;
it has to be a rule about order.

**The rule.** Results are placed in four bands, in this order.

1. **A reference.** "John 3:16" returns John 3:16. Unchanged.
2. **A quotation.** The whole search occurs word for word in the verse and
   contains at least three key words. The person is quoting the verse.
3. **Theme passages**, when a curated wording accounts for every key word
   of the search: central, then direct, then supporting; inside a grade,
   by today's score. Existing links are placed by their weight: 0.85 and
   above with central, 0.60 to 0.84 with direct, below 0.60 with
   supporting.
4. **Everything else**, by today's score. This includes word matches, and
   theme passages reached by a wording that explains only part of the
   search.

**Why the conditions.**

- *Three key words for a quotation.* Two matching words in a row are often
  an accident ("ready to give"). Three or more is the engine's existing
  line for a real quotation.
- *Every key word accounted for.* The engine already mutes a theme that
  explains one word of six, to protect searches like "do justly love
  mercy walk humbly". Band 3 must not undo that.
- *Supporting passages above word matches.* A passage a reviewer tied to
  the theme, even loosely, is a better answer to a theme search than a
  verse that merely shares a word.

**The risk, stated.** This rule makes a wrong wording worse. If a wording
sends a search to the wrong theme, that theme's passages now fill the top
of the page. The audits found such wordings (`an election` leading to
Ephesians 1:4-5; about 295 one-word claims needing a decision on their
sense). Therefore band 3 applies only to wordings that have passed P01's
wording review. Until a wording has passed, searches through it are
ordered as today. This makes Item 7 dependent on P01, on purpose.

**Explanations.** Each theme result's reason must say the theme, the
grade in plain words, and the source, for example: "Theme: Joy in trials.
Central passage. Source: Torrey." Non-negotiable 5 makes a wrong reason a
failure, so the reason text is specified and tested with the order.

**Deliverable (design level).** The band rule, the reason wording, and the
test that defines "theme first".

**Touches.** `engine/src/ranking/rank.ts`, `engine/src/ranking/budgets.ts`,
`engine/src/intents/concept.ts`, `engine/src/reasons/`,
`eval/budgets.json`, golden fixtures. `ENGINE_VERSION` bump.

**Depends on:** Item 1 (grades), P01 wording review. **Affects:** every
curated search's order; the three consuming apps (order only).

**Done when.**

- Over all reviewed wordings, no band-4 result ranks above a band-3
  result. Proof: the priority script in `evidence/`, extended. Class: PASS.
- Every search whose first result changes is listed with old and new
  first results, and each change is accepted or the rule is adjusted.
  Proof: the list, challenged. Class: PASS.
- All existing active golden fixtures pass, or each one that moves is
  re-adjudicated in the batch. Proof: gauntlet. Class: PASS.
- The reason text matches the stored grade and source for 500 random
  results. Proof: script. Class: PASS.

**Critic focus.**

- Find a search where the right first result today is a two-word
  quotation that this rule would push below theme passages.
- Does placing existing links into grade bands by weight reorder any
  hand-set list?
- Does "Central passage" read as a doctrinal verdict to a user?

---

### Item 8 — Admitting connections into the engine

**Tier:** High (changes shipped data).

**Goal.** Admitted records become links the engine ranks by, through the
existing gates, in batches that can each be undone.

**Why.** The storage Jesse imagined already exists. The build packs theme
links into an indexed table (`concept_anchors`), and a lookup takes
milliseconds. So the plan adds a source of rows, and no new backend. The
care goes into admission, because the repository's rule is that data is
added to close a measured gap and never because it exists.

**What is specified.**

- **Build.** An importer reads records with `status: admitted` and grade
  central, direct or supporting, and writes one link each, with the weight
  from Item 1. Mention-only and rejected records write nothing; a separate
  script turns mention-only records into candidate guard tests.
- **Attribution.** A record whose basis is Torrey is written under source
  `torrey`. Every other record is written under one new source id for
  this programme's own reviewed judgement, with the credited source in the
  locator. It is never written as `editorial`, which means Jesse's own
  judgement. The new id needs a manifest so gate G1 passes. P01 revision 4
  named such an id `standard-curation`; the implementation plan uses one
  name for both.
- **The existing theme files are not edited.** Their links and order stay.
  If a record duplicates an existing link, the existing link wins and the
  record is noted as agreeing.
- **Size.** Today 1,844 link rows take about 217 KB with their indexes,
  about 118 bytes a row. The table's budget is 4 MiB, room for about
  35,000 rows. The pilot measures the real rate; if the full programme
  would exceed the budget, the budget change is a reviewed decision and is
  not made silently.
- **Batches.** One batch per book group, eight in all. For each batch,
  golden fixtures are written first: for themes the batch deepens, the
  passages that should now appear and the mention-only verses that must
  not. The gauntlet runs. A batch whose Admission Report says NO
  MEASURABLE EFFECT is not merged.
- **A change to a working agreement.** `CLAUDE.md` says: "Never add data
  because it exists. Add it to close a measured gap." A whole-Bible
  reading presses on that rule. The proposal is to keep the rule and state
  how it applies here: the measured gap is theme depth (52 themes with
  three or fewer passages; 89% of verses with no reviewed theme), measured
  per batch by fixtures written first. This needs Jesse's approval and is
  his decision 3.
- **Identity.** Data batches change the layer fingerprint only. They ride
  with an engine release that contains Item 7, because without the band
  rule the supporting grade (0.45 × 0.55 × 40 ≈ 10 points) would sit among
  word matches.
- **Undo.** Reverting a batch is setting its records to `withdrawn` and
  rebuilding; the layer fingerprint returns to its earlier value, which
  the build verifies.

**Deliverable (design level).** The importer's contract, the attribution
rule, the batch procedure, the proposed `CLAUDE.md` wording.

**Touches.** `pipeline/src/importers/` (new importer),
`pipeline/manifests/` (new manifest; Torrey manifest repointed),
`eval/budgets.json` if the size budget changes, fixtures, `CLAUDE.md`
(only with approval).

**Depends on:** Items 1 to 5 and 7. **Affects:** results for every theme
that gains links; the three apps on their next re-pin.

**Done when.**

- A rebuilt database contains exactly one link per admitted record, with
  the right source id and weight. Proof: script comparing files with the
  table. Class: PASS.
- With no admitted records, the build's layer fingerprint equals today's.
  Proof: build output. Class: PASS.
- Each batch: fixtures written before the data; gauntlet passes; the
  report does not say NO MEASURABLE EFFECT. Proof: Admission Report.
  Class: PASS.
- Each batch lists every curated search whose first five results changed.
  Proof: before-and-after script. Class: PASS.
- Withdrawing a batch restores the previous fingerprint. Proof: build
  output. Class: PASS.
- Maskil shows the new reason text correctly. Proof: screenshot on the
  app. Where: needs the app. Class: RELEASE.

**Critic focus.**

- Can thousands of supporting links make a good theme page worse?
- Is "measured per batch" a real test, or can a batch always show some
  effect?
- Does anything here let an unreviewed record reach the table?

---

### Item 9 — A pilot before the whole Bible

**Tier:** Normal.

**Goal.** Prove the method on three unlike books and replace this plan's
estimates with measurements before eight threads spend days on it.

**Why.** Three numbers in this plan are estimates: the pace, the error
rate, and the effect on search. The pilot costs about half a day and tests
exactly those. It also tests the one practical unknown: whether threads
can actually reach the commentaries.

**Scope.** James (dense teaching), Mark (narrative), Psalms 1 to 41
(poetry): 108 + 678 + 616 = 1,402 verses, 4.5% of the Bible. Items 1, 2
and 5 are done in full first. Items 3 and 4 run on the three books. Item 8
runs on a private build, with nothing merged. Items 6 and 7 are measured
on a private build of the engine.

**What the pilot reports.**

| Measure | Used for |
|---|---|
| Verses read per hour, per thread | the time estimate for the whole Bible |
| Records per 100 verses, by grade | the size estimate |
| Share of records with a commentary source | whether rule 3 is workable |
| Reader and challenger agreement | the unset pass mark in Item 5 |
| Traps caught, of 40 | go or no-go |
| Outside sample: sound, doubtful, wrong | the provisional 2% trigger |
| Searches whose first five results change, and whether for the better | the weights in Item 1, the band rule in Item 7 |
| Word-reach numbers after the paged list | Item 6 |

**Go or no-go.** The full reading starts only if: at least 38 of 40 traps
are caught; the outside sample marks no central record wrong after fixes;
no existing golden fixture is broken without a recorded reason; and Jesse
has read the pilot report.

**Deliverable.** The pilot report, in this folder.

**Depends on:** Items 1, 2, 5. **Affects:** Items 3, 4, 6, 7, 8.

**Done when.** The report exists with every row of the table filled from
a run, and each go or no-go condition is marked met or not met. Proof: the
report and its logs. Class: PASS.

**Critic focus.**

- Are three books enough to expose the hard cases (law, prophecy,
  apocalyptic, the speeches in Job)?
- Could the pilot pass while the method is still unsafe at scale?

## Order of work

1. Items 1, 2 and 5: the record, the standard, the review method.
2. Item 9: the pilot on three books, including private builds for Items 6
   and 7.
3. Jesse reads the pilot report and decides.
4. Item 3 for the whole Bible, then Item 4 with eight threads.
5. Items 6 and 7 are built inside P01's next engine release.
6. Item 8: eight batches, each through the gates.

What must come from P01 first, and why:

| From P01 | Needed by | Why |
|---|---|---|
| Torrey read from a pinned copy that exists | Item 3, Item 8 | the build cannot fetch it today |
| Review of the 1,654 wordings and the one-word decisions | Item 7 | the band rule would amplify a wrong wording |
| Stemmer repair | Item 6 | word forms that differ from the printed form |
| Exact lookup | Item 6 | one mechanism, not two |

Items 1 to 5 and the pilot need nothing from P01 and change nothing the
apps see.

## Time (estimates, to be replaced by the pilot)

| Step | Estimate | Basis |
|---|---|---|
| Items 1, 2, 5 and the pilot | about half a day | three books, three threads |
| Import and grading of existing connections | several hours | scripted import; grading is the cost |
| The full reading and challenge | two to four days on eight threads | the August chapter pass over all 1,189 chapters finished in one evening; this does more per verse |
| Admission | eight reviewed batches | paced by P01's engine release and Jesse's merges |

## Risks and limits

- **Both judges are AI.** Mitigated by sources, the challenger, the traps
  and the outside sample. Not removed.
- **Plausible but unsupported records at scale.** Mitigated by the
  verbatim-quote check, the source locator check and the challenger. A
  record can still be wrong while quoting correctly.
- **Theme scope drift.** Without theme cards graders will disagree about
  what a theme covers. The cards are a prerequisite and are themselves
  reviewed.
- **Too many supporting links.** Could dilute a theme page. Mitigated by
  grade order inside the band and by per-batch fixtures; measured in the
  pilot.
- **The band rule amplifies wrong wordings.** Mitigated by restricting it
  to reviewed wordings.
- **Commentaries may not be reachable.** Several are fetched from
  archive.org, which the project's weekly check has found unreliable. If
  so, most records will rest on Torrey or the plain text, and the pilot
  will show that.
- **Torrey is one voice.** Torrey and Nave share a lineage in this
  repository, so their agreement counts once.
- **What this plan does not fix.** Searches whose words reach no theme.
  The ways-in lists feed that work; they do not complete it.

## Decisions for Jesse

1. Overall level of this work: **High** recommended.
2. Four fit grades in place of a number score: **yes** recommended.
3. State in `CLAUDE.md` that the measured-gap rule is applied per batch for
   this programme: **yes** recommended.
4. Internet sources as a second witness only, never the sole basis of a
   record: **yes** recommended.
5. An outside-model check of 300 records per batch, which needs you to
   pass one file to another company's model each time: **yes** recommended.
6. Run the three-book pilot before the full reading: **yes** recommended.
7. Tie the theme-first rule to P01's wording review, so it switches on
   wording by wording: **yes** recommended.

## For auditors

- Every measurement and its command is in `RESEARCH.md`; the scripts are in
  `evidence/`. Build the test database with
  `npm ci && npm run build:engine && npm run build:fixture --workspace pipeline`.
- The claims most worth attacking: the four grades are reproducible
  (Item 1); the seven rules catch misuse (Item 2); the band rule does not
  bury correct quotations (Item 7); "no known-wrong record ships" holds
  under the sampling rules (Item 5); the word promise has no exceptions
  (Item 6).
- `CRITIC-LEDGER.md` records every internal review round, each defect and
  what was done about it.
