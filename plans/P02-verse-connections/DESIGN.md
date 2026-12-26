# P02 — Verse connections and word coverage (design plan)

Status: PLAN UNVERIFIED, rev 1 (third draft), 2026-12-26

**Review state.** Two rounds of internal review, nine critics each. No item
has passed yet. Round 1 raised 19 blockers and round 2 raised 8; this third
draft answers round 2 and has **not** been re-reviewed. Each item carries an
"Open after round 2" note saying what its critic was not satisfied with and
what this draft changed. Three things in this draft are designed but not yet
simulated, and are marked UNSIMULATED where they appear: the engine rule that
keeps hand-chosen order (Items 1 and 8), the corrected lift rule (Item 7),
and the exact-word index (Item 6).

This is a design plan: what will be built and why. It changes no product
code. An implementation plan (files, steps, tests, rollback) follows only
after Jesse approves this design. Every number here was measured on
2026-12-26 on `main` at `86c59fd` (engine 0.14.0) on the full-Bible test
database, unless it says otherwise. `RESEARCH.md` gives the command behind
each number, the scripts are in `evidence/`, and `CRITIC-LEDGER.md` records
every review round. Numbers marked "critic-measured" were produced by a
review critic's own script and spot-checked, not re-derived, by the author.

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
- The 289 theme files in `ontology/concepts/`: their 1,654 search wordings,
  their 1,821 passage links, the hand-set weight on each link, and the
  order those weights produce. No new link may outrank a hand-set link of
  the same theme (Item 1).
- The 16 `remembered-…` themes, each built on purpose to hold one or two
  passages. They receive no new links.
- Exclusions already recorded in theme files (for example Romans 12:3 in
  `faith.yaml`; Ezekiel 28 and Isaiah 14 in `satan.yaml`).
- `docs/DOCTRINAL-BASIS.md`: the nine-point shared core (§2), the excluded
  prosperity framing (§3), the non-criteria on which churches differ (§4),
  and the watchlist in `ontology/flagged-pairings.yaml`.
- The admission gates, fixtures-first, and "NO MEASURABLE EFFECT means
  don't merge". The `popular-…` guard fixtures are never rewritten to fit a
  change made by this plan.
- The reason label `Theme: <label>` that 369 fixture files match exactly.
- The public result types the apps consume (`docs/implementation-plan.md`
  §5). This plan only adds optional fields and one method.
- The August documents in the project's shared folder. They are read,
  never edited.

**Must list.**

1. Every verse is read, in order.
2. A connection says which theme, how well the passage fits, and why.
3. Connections rest on trusted sources and reasoning from the text, and build
   on the connections that already exist.
4. The result is an organised file the engine can call quickly.
5. Every verse can be found by the words printed in it even when it has no
   theme. Function words (conjunctions and the like) are the exception.
6. Theme results rank above word-only results.
7. A critic checks every connection before it ships.
8. Each part of the plan states its reason, so outside auditors can test the
   reasoning and not only the result.
9. Quick, but thorough.

**Out of scope.** Jesse excluded nothing. One part of what he asked for is
only half delivered here and is put to him as decision 13: he said "what
theme **or search**" a verse could coordinate with. This plan records
themes, and collects search phrases as candidates ("ways in") without
making them work in the engine.
Two neighbouring jobs are named and not done here, each with its owner
stated in "Relation to P01": reviewing today's 1,654 search wordings, and
fixing known wrong first results.

**References and stage.** The bar is a search that behaves like "a wise
theologian who knows the whole Bible" (Jesse, October audit). Named
precedents: Torrey's *New Topical Textbook* (1897) for human-built topical
links; the August chapter work for method. Stage: released library
(v0.14.0), used by one app today (Maskil).

## Summary in plain language

The engine knows 289 themes. For each it holds a short list of passages a
person chose. Those lists reach 11% of the Bible's verses. Every other
verse can be found only by the words printed in it.

This plan does three things.

1. **Connections.** Threads read the whole Bible passage by passage, every
   verse. Where a passage belongs to a theme they write one record saying
   so, with a fit grade, the words that show it, and the source that
   agrees. They start from the connections that already exist and are
   unused. New connections are added beneath the hand-chosen ones, never
   above them.
2. **Word coverage.** A complete, paged word list is added, so any verse
   can be reached by any word printed in it. Today a word that occurs in
   more than 200 verses cannot reach the later ones at all.
3. **Order.** Theme passages are lifted above loose word matches. A verse
   that contains the whole search word for word is never moved down.

A second reader, working blind, tries to disprove every connection. Every
top-grade connection and a sample of the rest go to an AI from a different
company. Jesse's merge is the final gate.

## Where things stand today (measured)

| Fact | Value |
|---|---|
| Verses in the corpus (World English Bible), chapters | 31,098; 1,189 |
| Themes; search wordings | 289; 1,654 |
| Theme-to-passage links | 1,821 in the theme files (1,521 `editorial`, 300 `torrey`); 1,844 in the built table (23 more from OpenBible votes) |
| Verses under at least one link | 3,503 (11.3%) |
| Links per theme | median 6; 52 themes have 3 or fewer, 16 of them the single-passage `remembered-…` themes |
| Weights on hand-set links | 0.35 to 1.0; two are under 0.5; 1,091 (60%) are under 0.90 |
| August chapter tags | 4,927 in 65 book documents plus 196 for Genesis in a separate document |
| …on a theme the engine has and not yet linked there | 3,807 in the 65 books by the first script; about 4,060 once Genesis and renamed ids are included (critic-measured) |
| August sweep ledgers (extensions, wording candidates, declines) | 66 books; not yet used |
| Torrey references held in the repository | 21,002 under 11,656 sub-points (13,495 distinct verses) |
| Verses touched by a link, a Torrey reference or an August tag | about 19,150 (61.6%, critic-measured); none of the last two is graded |
| Words the tokenizer drops | 173 function words; every word under three letters; words whose stem is a function word |
| Distinct key-word stems; printed word forms that yield one | 9,570; 12,558 |
| Verses with no key word | 0 |
| Stems that occur in more than 200 verses | 290 |
| Rows considered for a word search | first 200 matches, in Bible order when one word is typed |
| Results on one page; next page | 25; none |

Word search on the real engine, the rarest printed word of each verse:

| Outcome | Every fifth verse (6,220) |
|---|---|
| Verse is among the 25 results | 5,323 (85.6%) |
| Verse appears only when 500 results are requested | 836 (13.4%) |
| Verse never appears | 61 (1.0%), all on words in more than 200 verses |

That table shows the easiest word of each verse. Across all words the gap
is far larger: of 292,353 verse-and-word pairs, 104,114 (35.6%) lie beyond
the 200-row window, and 87% of verses have at least one such word
(critic-measured). `father` never returns John 10:30. Some printed words
return nothing at all: `go` (1,565 occurrences), `ox`, `Og`, `Ur`,
`willing`, `others`, `might`. `God's` is indexed apart from `God` and leads
with "no other gods before me".

Order on the real engine, the 1,649 distinct curated wordings typed as
searches: in 345, a result with no theme link ranks above a theme passage
in the first 25; 31 lead with one. Examples: `ready to give up` leads with
1 Peter 3:15 ("be ready to give an answer"); `how to seek god` leads with
Job 8:5, Bildad speaking; `the wicked get away with it` leads with
Psalm 139:19.

## Terms

- **Theme**: one of the 289 concept files. **Wording**: a phrase in a
  theme's `lexicon` that sends a search to that theme.
- **Hand-set link**: a passage link in a theme file today.
- **Connection** or **record**: one new statement that a passage belongs to
  a theme.
- **Fit grade**: central, direct, supporting, or not-about.
- **Key word**: a word the shared tokenizer keeps. It drops 173 function
  words, every word under three letters, and words whose stem is a function
  word.
- **Printed word**: any word as it stands in the verse, kept or dropped.
- **Reader** and **challenger**: the two AI passes on a record.
- **Batch**: the connections for one group of books, reviewed together.

## The plan items

Each item has: tier, goal, why, what is specified, touches, depends on,
affects, done when (with proof, where it is obtained, and class: PASS
blocks, RELEASE is needed before shipping, ADVISORY blocks nothing), and
critic focus. Where a line can only be proven in the pilot it is marked
"closes in pilot"; the item is ready for the pilot when its other lines
pass.

---

### Item 1 — The connection record, the grades and the theme cards

**Tier:** High (data model).

**Goal.** One fixed shape for a connection, with a clear split between what
a script checks and what a challenger must judge.

**Why.** Jesse asked for "a score of how well it fits". A number out of 100
looks precise and is not: two careful readers will not agree on 73 or 78.
They can agree on a few named levels, and the agreement can be measured
(Item 5). The record carries its evidence on its face because nobody will
read each one by hand; an auditor months later must be able to see what
was judged, by whom, on what text.

**The grades, as an ordered path.** The reader answers in order and stops
at the first yes.

1. Is the connection excluded? (The theme card rules the passage out; the
   theme accepts no connections; a rule in Item 2 forbids it.) → no record,
   or `not-about` with the reason.
2. Was the passage considered for the theme and judged not to be about it?
   (A wording of the theme appears in it, or a source lists it, but in
   context it is about something else.) → **not-about**. Kept as a recorded
   "no"; never shown for the theme.
3. Is the theme the main subject of the passage, such that removing the
   theme would leave the passage without its point? → go to 4. Otherwise →
   **supporting**.
4. Does the passage state the theme outright, as its own teaching (not by
   example or implication), and does a listed source place it under the
   theme? → **central**. Otherwise → **direct**.
5. Apply the caps. Any rule in Item 2 that sets a highest grade (corrected
   words, conduct drawn from narrative, terms that do not carry, no listed
   source, commentator-only typology) lowers the result to that grade.

Because each thread sees only its own books, "central" is checked once more
across the whole Bible: before admission, every theme's central records
from all eight groups are laid side by side and one challenger confirms
they are of a kind (Item 4).

**Range rule.** The record covers the smallest run of consecutive verses
that states the point with its necessary context: a corrected saying
travels with its correction (Matthew 5:43-44, never 5:43 alone), a
question with its answer. A record may cross a chapter break inside one
book (Isaiah 52:13–53:12) and is filed under its first chapter.

**Worked grades.** The standard carries five worked examples, chosen
while Item 1 is built: each on a theme that accepts connections, each
checked against that theme's card, each with the path written out. (The
second draft's examples broke this plan's own rules: one sat on a
single-passage theme, one on a passage its theme file reserves, one on a
theme that does not exist. They are withdrawn.) The grader test does not
use the printed examples; it uses ten unseen passages with grades fixed
beforehand by the calibration builder (Item 5). One range example is
fixed now: Matthew 5:43 alone is never a valid range; it travels with
verse 44.

**Weights: new links sit beneath hand-set links.** A new link's stored
weight is its theme's *floor* multiplied by 0.95 (central), 0.80 (direct)
or 0.60 (supporting), rounded to three decimals. The floor is the lowest
hand-set weight in the theme file, ignoring links the file deliberately
demotes (weight under 0.50: Psalm 88:1-2 at 0.35 in `hope-in-despair`,
Job 19:25-27 at 0.40 in `resurrection-of-the-dead`). It is read from the
theme files, never from the built table. With a floor of 0.70 the three
weights are 0.665, 0.560 and 0.420.

**Stored weight alone does not protect what people see** (found in round
2, by simulation with about 3,800 test links). The engine adds points
across themes: a new link in a *related* theme lifts a passage, and a
verse can collect points from several themes and from its words. With
scaled weights alone, a new link ranked above a hand-set link of the same
theme in 692 of 1,649 searches, and hand-set links changed order among
themselves in 433 to 480. So the protection is an engine rule as well
(Item 8): links from this programme add no "related theme" points, add no
points to a passage that a hand-set link already supports for the search,
and sort beneath their theme's hand-set results. The critic's partial
test (removing only the related-theme points) cut the changed orders from
456 to 53. The full rule is UNSIMULATED; Item 8's done-when requires zero.

Why this and not fixed weights: with fixed weights such as 0.90, a new
AI-graded link would outrank 1,091 of the 1,821 hand-set links, and where
a new range overlaps an old one the engine keeps the higher weight, so the
hand-set order would change silently. Jesse said he trusts the connections
that are there. Scaling keeps grade order among new links and guarantees
every hand-set link of the theme stays above them and wins any overlap.
The cost, stated: a newly found passage that deserves to lead a theme
cannot lead it automatically. Readers list such passages as *promotion
proposals* in the batch report; raising one is an ordinary edit to the
theme file, approved by Jesse (decision 3). The three factors are
provisional; the pilot reports what they do (Item 9).

**The record.** One JSON object per line.

| Field | Content | Checked by |
|---|---|---|
| `id` | `<book>.<first chapter>.<first verse>-<last>:<theme>` | script: unique per theme and no overlap with another record of the same theme (overlaps must be merged) |
| `passage` | book, first and last verse, consecutive, one book | script: verses exist |
| `theme` | theme id | script: exists, and its card accepts connections |
| `grade` | central, direct, supporting, not-about | script: allowed; equals the lower of the two review grades |
| `quotes` | one or more fragments of the passage that carry the theme | script: each occurs in the passage's WEB text after normalising case, punctuation and quotation marks; challenger: do they carry the theme (recorded yes or no) |
| `why` | one sentence, 40 words at most, saying how the passage speaks to the theme | script: length, not duplicated across records |
| `speakers` | one or more of: narrator, God, Christ, an angel, a prophet or apostle teaching, a faithful person, an ordinary person, an opponent, an evil spirit or the adversary | script: allowed values |
| `scripture_treats_words_as` | affirmed, corrected, or not judged by the text | challenger |
| `mode` | teaching, command, promise, prayer or praise, lament, wisdom saying, law, prophecy, parable, vision, narrative | script: allowed |
| `addressed_to` and `reach` | who the words were spoken to, and one phrase on how they reach a reader today (see Item 2 rule 3) | script: present for promise, command, law, wisdom saying; challenger |
| `basis` | `source` or `plain-text` | script: `plain-text` may be supporting only |
| `sources` | list of source id, locator, hash of the sentence relied on | script: id is on the closed list; the hash matches a sentence at that locator in the pinned extract (Item 3); a Torrey locator must cite a verse inside `passage` |
| `sources_consulted` | listed sources that speak on the passage and were not used, with a reason; `disagrees` is one allowed reason | script: present |
| `web_witness` | optional: address, date read, hash of the saved page text, sentence relied on | script: shape |
| `claims_fulfilment` and `nt_link` | reader's yes or no: does the record claim fulfilment in Christ; if yes, the kind (cited in the New Testament, clearly echoed there, or a plainly messianic promise) and the New Testament verse where there is one | script: `nt_link` present for the first two kinds; challenger confirms the yes or no |
| `polarity` | supports, warns, objects, or laments (Item 2 rule 10) | script: allowed; challenger |
| `side` | for a disputed question, which reading the passage is cited for | script: present when `disputed_question` is set |
| `safe_in_distress` | for themes marked pastoral or crisis: yes or no, is this safe to show someone in that distress | challenger; "no" rejects |
| `disputed_question` | id of a disputed question, or null (Item 2 rule 6) | script: allowed id |
| `origins` | any of `august-tag`, `august-sweep`, `torrey`, `reading`, each with its locator | script |
| `status` | candidate, proposed, challenged, admitted, rejected, held, withdrawn | script: transition table below |

Required fields by status: a **candidate** (written by the import scripts
in Item 3) needs only `passage`, `theme` and `origins`. A **proposed**
record (after the reader) needs every field except the challenger's. An
**admitted** record needs two complete reviews.

Transitions: candidate → proposed or rejected; proposed → challenged;
challenged → admitted, rejected or held; held → admitted or rejected, on
Jesse's ruling only; admitted → stale when its card, the standard or the
brief changes, and stale → challenged; admitted → withdrawn; rejected →
proposed only by the reopening rule in Item 5. A stale record does not
enter a new release until re-challenged. Each change is appended to
a history file; the validator checks the history, not one snapshot.

Reviews are stored apart from records, in `reviews/<book>.jsonl`, one line
per review: record id, role, exact model id, date, brief version, standard
version, card version, the grade and fields the reviewer committed, the
objection or reason in a sentence, and a digest of exactly what that
reviewer was shown. Source text is re-checkable from the pinned extract by
locator. If a theme card changes, every record graded under the old
version is marked stale and re-challenged.

**What the script cannot check, said plainly.** Whether the quotes carry
the theme, whether the grade is right, and whether the source really
supports the connection are judgements. They belong to the challenger and
the outside check (Item 5). The validator only guarantees that the
evidence a judge needs is present, real and locatable.

**Theme cards.** Graders need to know what a theme covers. Each of the 289
themes gets a card: label; one sentence on what it covers and one on what
it does not, each citing the line of the theme file it is drawn from;
nearest neighbours; `kind` (topical, or single-passage);
`accepts_connections` (false for the 16 `remembered-…` themes and any
other theme whose file says it is deliberately narrow); and `ruled_out`,
the passages the theme file's comments exclude **and every passage the
golden fixtures forbid for the theme's wordings** (`mustNotRank`; for the
despair and suicide theme these include Matthew 27:5, Philippians 1:21-23
and Psalm 116:15, which the theme file names only in general terms). The
14 `pastoral-…` themes and any theme whose wordings include crisis words
are marked `kind: pastoral`; they accept no connections until Jesse has
approved that theme's card by name, and every record on them carries
`safe_in_distress`. Why: in the round 2 test, `suicide` returned Jeremiah
20:14-18 ("Cursed is the day in which I was born") on its first page. A
passage can truly be about despair and still be the wrong thing to hand
someone in it. Where a theme file has no
comments to draw from (for example `building-on-the-rock.yaml`) the card
says so and the theme is listed for Jesse, and accepts no connections
until he has seen the card. All 289 cards are challenged, not a sample.

**Deliverable.** The schema, the validator, the transition table, the 289
cards.

**Touches.** New: `ontology/connections/` only.

**Depends on:** none. **Affects:** Items 3, 4, 5, 8.

**Done when.**

- The validator rejects a set of broken records that covers every script
  rule in the table at least once, each named by rule, and accepts 20 good
  ones including a cross-chapter record and a candidate-stage record.
  Proof: test run. Where: cloud. Class: PASS.
- All 289 cards exist; every sentence cites a theme-file line or says none
  exists; a challenger has reviewed each; every exclusion found in a theme
  file's comments appears in `ruled_out`. Proof: script plus review log.
  Class: PASS.
- A planted record on a `remembered-…` theme, and one on a ruled-out
  passage, are refused. Proof: test. Class: PASS.
- Ten graders' runs on ten unseen passages give the pre-set grades in at
  least the share Jesse sets after the pilot. Proof: calibration log.
  Class: PASS, closes in pilot.
- Every `mustNotRank` pairing in the fixtures appears in a card's
  `ruled_out`. Proof: script. Class: PASS.

**Open after round 2** (critic: 3 blockers, 3 majors). The critic's
statement: "the central promise, that hand-chosen passages keep their
place, holds only for stored numbers and not for what people see. The
worked examples break the plan's own rules… nothing in the cards stops a
true but dangerous passage from being linked to the suicide and despair
theme." This draft: adds the engine rule (UNSIMULATED), withdraws the
examples, imports fixture exclusions, closes pastoral themes until Jesse
approves each card, adds the caps step, the floor rule and the missing
transitions. Not yet re-reviewed.

**Critic focus.**

- Walk the five-step path on a hard passage of your choosing: do two
  honest graders land on the same grade?
- Find a hand-set link that a new link could outrank or override under the
  scaling rule.
- Name a judgement the plan still claims a script makes.

---

### Item 2 — The standard that keeps connections theologically sound

**Tier:** High.

**Goal.** A written standard every reader and challenger applies, and that
an auditor can hold a record against.

**Why.** Jesse's first principle is biblical integrity with a
non-denominational, Jesus-centred reading, and he will not rule on each
connection. The standard has to do in writing what his judgement would do
in person. Its rules name the specific ways a connection goes wrong: words
taken from a speaker Scripture corrects; a promise handed to someone it
was not made to; a proverb read as a guarantee; an old commentator's error
passed on as a trusted source.

**The governing sentence.** A passage may be connected to a theme only to
the extent that its meaning in context supports the connection presented.
(Proposed by the Codex audit of P01, 2026-12-25.)

**The rules.**

1. **Who speaks, and how Scripture treats the words.** The reader records
   the speakers and whether the text affirms, corrects, or leaves unjudged
   what is said. A connection that rests on words the text corrects, or on a
   speaker whose reliability the context puts in doubt, is at most
   supporting, unless the theme is about that speaker or event itself.
   Prayer and praise in the Psalms, and true confessions of Christ (John
   4:42; Mark 15:39), count as affirmed by default; no verdict in the text
   is needed. A cry for vengeance (Psalm 137:9) is recorded as the
   sufferer's cry, never as a command or a model. Affirmed words count whoever speaks them:
   Caiaphas in John 11:50 (verse 51 says he prophesied); the evil spirit's
   "Holy One of God" in Mark 1:24; Balaam in Numbers 24:17. Eliphaz in
   Job 4:8 is corrected by Job 42:7, even though Torrey lists the verse.
2. **A reported act is not a pattern to copy.** A narrative used as a
   *model for conduct* is at most supporting unless the text draws the
   lesson. This does not limit narratives that *are* the theme: the
   resurrection accounts for `resurrection`, the crucifixion for the cross,
   God's own acts for themes about what God has done. Nor does it limit
   Christ's own conduct where the New Testament holds him up as the
   example (1 Peter 2:21; Philippians 2:5): Gethsemane for surrender to
   God stays where it is.
3. **To whom, and on what terms.** For a promise, command, law or wisdom
   saying the reader records who was addressed and how the words reach a
   reader today. A promise made to a named people at a named time (Jeremiah
   29:11, to the exiles, after "seventy years") is not recorded as a
   personal promise; a conditional word (Exodus 15:26) is recorded with its
   condition; a proverb (Proverbs 22:6) is recorded as wisdom, never as a
   guarantee; a saying from a limited viewpoint (Ecclesiastes 9:5, "under
   the sun") is recorded as such. Where the terms do not carry to the
   theme, the grade is at most supporting or the record is not-about. A
   promise the New Testament itself applies to believers (Jeremiah 31 in
   Hebrews 8) carries. Where *how the words reach a reader today* is
   itself a disputed question (1 Timothy 2:12; Sabbath law; Malachi 3:10;
   promises to Israel), the reader writes "disputed", names the readings,
   and the grade is not lowered on that ground.
4. **A passage must answer the theme's own question.** A passage may
   serve several themes, but for each it must speak to what that theme
   asks. A passage addressed to wives is not a central passage for a theme
   about husbands.
5. **Sources are witnesses, never sufficient.** Central and direct records
   need a source from the closed list. Rules 1 to 4 and 6 to 8 override
   any source. A listed source's known hazards are named in the standard
   and screened for: racial readings (Jamieson-Fausset-Brown on Genesis
   9:25), anti-Catholic and anti-Jewish polemic (Barnes on
   2 Thessalonians 2), allegory presented as the plain sense. A record
   with no listed source (`plain-text`) can be supporting only, and must
   list the sources consulted.
6. **Disputed questions are recorded, not decided.** The disputed
   questions are those in `docs/DOCTRINAL-BASIS.md` §4 (mode and subjects
   of baptism, election and free will, the order of end-time events,
   continuation of spiritual gifts, perseverance, church government, roles
   of men and women, as §4 lists them) plus perseverance, divorce and
   remarriage, alcohol, covenant continuity, whether baptism is necessary
   for salvation, and Christ's presence in the Supper. The id names the *question*, not the
   whole subject: Matthew 28:19 for baptism is not disputed; a passage
   cited for infant or believers' baptism is. A disputed record is graded
   by the same path as any other; the dispute is carried as a label and
   never changes the grade. For each disputed question the batch report
   lists the passages on each side, *including hand-set links* (which are
   labelled once for this purpose), and any question where only one side
   is present goes to Jesse by name before the batch ships. So that the
   old source list does not tilt the result, a disputed record needs its
   source only to place the passage under the *subject*, not to agree
   with the reading. A challenger may hold a disputed record only where
   it cannot tell which question applies; holding is applied to both
   sides or neither.
7. **The shared core and the prosperity exclusion.** A connection that
   implies or promotes the denial of a point of the shared core (§2) is
   rejected. So is one that presents faith, giving or obedience as a
   guaranteed return, an entitlement or a technique for wealth, health or
   personal success (§3; its own example is John 14:12 used for
   achievement, and Philippians 4:13 used that way is the same error).
   Prayer for healing and provision is not excluded: James 5:15 and "your
   faith has made you well" stay, as §3 itself says God heals and provides. Every record is checked against
   `ontology/flagged-pairings.yaml` and against the pattern, not only the
   listed verses: Deuteronomy 28:11 under a theme of blessing or provision
   is the worked counter-example.
8. **Christ at the centre, on Scripture's authority.** An Old Testament
   passage is connected to Christ in one of three recorded ways: the New
   Testament cites it; the New Testament clearly echoes it (Isaiah 9:6-7
   in Luke 1:32-33); or it is a plainly messianic promise (Jeremiah
   33:14-16; Genesis 3:15). None of these is capped. Only typology that a
   commentator alone proposes is capped at supporting and attributed to
   that commentator.
9. **Doubt drops.** If either judge doubts that the connection holds at
   all, the record is rejected, as P01's draft standard already says. If
   both hold that it stands and differ only on how strongly, the lower
   grade stands. If either judge says not-about, the record is stored as
   not-about. The cost of this caution is measured (Item 5).
10. **A warning is not a comfort.** Every record says whether the passage
    supports the theme, warns about it, raises an objection, or laments.
    Hebrews 6:4-6 or Matthew 7:22-23 under an assurance theme is a
    warning, and is never central or direct there. Polarity is its own
    trap family in calibration.

**The closed source list.** By manifest id, with what each covers:

| Id | Work | Covers |
|---|---|---|
| `torrey` | Torrey, *New Topical Textbook* | topical index, whole Bible |
| `mhc` | Matthew Henry | whole Bible |
| `jfb` | Jamieson-Fausset-Brown | whole Bible |
| `clarke` | Adam Clarke | whole Bible |
| `barnes` | Albert Barnes | New Testament |
| `kd` | Keil and Delitzsch | Old Testament |
| `maclaren-psalms` | Maclaren | Psalms |
| `treasury-of-david-01` to `-04`, `-06` | Spurgeon | Psalms, except 111 to 119 |

Why these: each has a manifest with a licence record and a doctrinal
review. Not on the list, with the reason: `nave` and `tsk` are
lineage-only records with no data, and the build refuses any row citing
them; `tsk-text` awaits Jesse's ruling J55; `openbible-topics` is
crowd-voted and admitted only "with bound", so it may suggest a candidate
and never be a record's source. Every named witness is therefore a
Protestant writer of the nineteenth century or the first years of the
twentieth. Clarke's unusual view of Christ's eternal Sonship, noted in
his doctrinal review, is added to the hazards screened (Psalm 2:7; Luke
1:35; Hebrews 1:5). That is a real
narrowness, stated in decision 5.

Two sources (`mhc`, `jfb`) were admitted on the basis that their prose is
never redistributed. Records therefore store a locator and a hash of the
sentence, never the sentence.

**The internet.** Jesse asked for trusted internet sources. They are used
as a second witness that a connection is widely taught, and to learn the
words people type today. A page counts as trusted only if it has a named
author or institution, is not machine-written, and is consistent with §2
and §3; the starting list of sites is Jesse's to approve (decision 5) and
none is assumed here. The record stores the address, the date, and a hash
of the saved page text. A web page cannot be a record's only basis, so it
cannot lift a `plain-text` record above supporting. Why: a page can change
after it is read and its licence is rarely clear. This narrows what Jesse
asked for, and he decides it.

**No connection sets produced by another AI system** (Firmament review,
2026-12-26: its links could not be traced to a checkable origin).

**One standard, not two.** P01 revision 4 drafted a "connection standard"
in `docs/DOCTRINAL-BASIS.md` §6 on its own branch. This standard differs
from that draft in five places: it allows a source-less record, as
supporting only; on a grade difference it keeps the lower grade where the
draft drops the row; it admits a connection on a disputed question with a
label where the draft bars it; it stores a hash of the commentator's
sentence where the draft quotes it; and it reopens a rejection on a new
argument from the text as well as on a new source. The implementation plan
produces one merged text; the two differences are in decision 4.

**Deliverable.** `ontology/connections/STANDARD.md`: the rules, each with
one worked example and one counter-example using verses in the corpus,
none of which is reused as a calibration trap (Item 5).

**Touches.** New file; later a merge with P01's §6 text.

**Depends on:** Item 1. **Affects:** Items 3, 4, 5.

**Done when.**

- Each rule has an example and counter-example whose references exist.
  Proof: script plus challenger read. Class: PASS.
- Every id on the source list has a manifest that is not lineage-only, has
  a checksum, and has a doctrinal review of `compatible` or better. Proof:
  script. Class: PASS.
- The disputed-question ids are a closed list that includes every §4 item.
  Proof: script against §4. Class: PASS.
- The standard is exercised by the calibration run with no trap family
  missed. Proof: Item 5. Class: PASS, closes in pilot.

**Open after round 2** (critic: 0 blockers, 8 majors). The critic's
statement: "several rules are worded too bluntly. Read literally, they
push down the Psalms, Christ's own example, messianic promises and prayer
for healing. They let a warning pass as comfort. They also make readers
rule on questions the plan promises to leave open, and the fairness
report meant to catch that cannot be produced from the data recorded."
This draft: rewords rules 1, 2, 3, 4, 7 and 8, adds rule 10 and the
`polarity` and `side` fields, widens the disputed list, and lists all
five differences from P01. Not yet re-reviewed.

**Critic focus.**

- Name a passage a faithful non-denominational reader would call misused
  that all ten rules let through.
- Is any rule, or the source list, a denominational position in disguise?
- Does any rule demote a passage that is central to the gospel?

---

### Item 3 — Prepare the connections that already exist

**Tier:** Normal.

**Goal.** Put every existing connection in front of the reader, chapter by
chapter, as a candidate that must be answered. Nothing is admitted by
import.

**Why.** Jesse said to "build off the connections already made". Four sets
exist: the hand-set links; the August chapter tags; the August sweep
ledgers; Torrey. The first draft of this plan bulk-imported the last three
through mapping tables. Review showed that fails: an August tag was
approved as "this chapter shows this theme", with verses as illustration,
not as a statement that a verse range is the passage for the theme; and
Torrey's headings do not mean what the engine's like-named themes mean
(Torrey's PEACE is concord between people, not `peace-of-god`; Torrey's
TEMPTATION includes trials the engine files under `testing`). So the
import adds no judgement. It builds an *input pack* per chapter and the
reader judges each candidate under Items 1 and 2.

**What is specified.**

1. **Chapter packs.** For each of the 1,189 chapters a script assembles:
   the WEB text; hand-set links touching it; August tags, one candidate
   per contiguous verse range (the Genesis tags come from
   `research/2026-08-22-genesis-pilot-summaries.md`, the other 65 books
   from `research/bible-rollout/`); the August sweep ledger entries for
   the chapter, with past declines carried as candidate "no"s; every
   Torrey heading and sub-point that cites a verse of the chapter, by
   name; what each listed commentary says on each verse; and each place a
   theme's wording occurs in the text.
2. **Every candidate must be answered.** For each August tag, sweep entry
   and Torrey citation in the pack, the reader records one of: became
   record X; not-about, with reason; no fitting theme (goes to "ways in").
   A script checks that none is left unanswered.
3. **Ids that match no theme.** 128 August tags use a file name whose
   theme id differs (the 14 `pastoral-…` files; two differ by more than
   the prefix and are mapped by a written, reviewed table). 86 tags use 20
   ids the engine has no theme for (`false-teachers`, `confession-of-sin`,
   `exile-and-captivity` and others). Those are not forced onto a
   neighbour; they go to "ways in".
4. **Torrey's own rules are kept.** From
   `docs/research/2026-08-06-torrey-miller-topical-concordance.md`: the 24
   references in its review queue and the 11 in its discrepancy log are
   excluded from Torrey attribution by script; its "Tier D" sensitive
   topics are held for Jesse and not curated on AI review alone. The 104
   Torrey references inside the speeches of Job's three friends
   (critic-measured) are pre-flagged for rule 1.
5. **Verse numbering.** Torrey and the commentary modules use King James
   numbering; the corpus is WEB. No converter exists in the repository
   (the `stepbible-tvtms` layer only checks the corpus's shape). The
   differences are few: one move (Romans 16:25-27, which WEB prints at
   14:24-26) and four verses WEB omits (Luke 17:36; Acts 8:37, 15:34,
   24:7). The pack builder uses a small reviewed table of exactly these,
   with a test that the table accounts for every difference between the
   King James verse list and the corpus.
6. **Commentary extracts.** Each listed commentary is fetched once,
   checksummed and decoded into a local per-verse extract before any
   reading. A review critic fetched and decoded Jamieson-Fausset-Brown
   this way on 2026-12-26 and found prose for 26,070 verses; its archive
   no longer matches the pinned checksum, which the fetch step must
   resolve through the manifest's content hash or by re-pinning with
   review.
7. **Torrey as a source the build can read.** The pinned web address in
   `pipeline/manifests/torrey.json` returns "not found". The repository's
   dataset is a *derived* file (311 of the upstream's 620 topics, built
   from an upstream file the manifest never pinned). Making it the pinned
   source is therefore a re-admission with new manifest wording, not a
   checksum swap. What was verified in August: seven topics compared point
   by point across three witnesses; the rest matched on headings and
   checked against one other text. This plan owns that re-admission.

8. **Other existing sets, each in or out.** In: `bible-rollout/tag-gaps.md`
   (verse references for 172 proposed themes, 151 of them now engine
   themes; roughly 1,400 references with no hand-set link, critic's rough
   count). In: the sweep ledgers, by the entry kinds and totals already
   counted in `plans/2026-08-27-sweep-adjudication-plan.md` in the shared
   folder (400 adds, 12 drops, 2,137 passage candidates, 1,101 wordings,
   44 new themes); passage entries must be answered, wording and new-theme
   entries go straight to "ways in", and a drop is attached to the tag it
   dropped. In, as unattributed candidates: the 24 references in Torrey's
   review queue. Out, said plainly: the 309 Torrey topics the repository's
   file does not hold. To be opened and ruled in or out when the builder
   is written: `apologetics-tags/apologetics-concept-map.json`.
9. **A "no" needs a reason.** "Not-about" and "no fitting theme" each need
   a short reason specific to the passage; a script flags reasons repeated
   across many candidates and checks that "became record X" names a record
   that overlaps the candidate. A seeded sample of dismissals per thread
   is challenged (level set after the pilot).
10. **Calibration hold-out.** The connections Item 5 holds out are kept out
    of the packs, from every source including hand-set links, by a list
    the reading threads cannot see.

**Deliverable.** The pack builder, the local extracts, 1,189 packs, the
id table, the numbering table, the Torrey manifest change.

**Touches.** New scripts and files under `ontology/connections/`;
`pipeline/manifests/torrey.json`; reads the shared-folder documents.

**Depends on:** Items 1, 2. **Affects:** Items 4, 5, 8.

**Done when.**

- A per-book tally shows, for all 66 books and each source, that placed +
  held out + unmapped + excluded equals the count in the source, with
  each list published (the held-out list by count only). Proof: script.
  Class: PASS.
- Every listed commentary has a local extract whose checksum is recorded;
  coverage by book is reported. Proof: script. Class: PASS.
- The build reads Torrey from the repository with a matching checksum.
  Proof: build log. Class: PASS.
- No record has a status beyond `candidate` when the packs are built.
  Proof: validator. Class: PASS.

**Open after round 2** (critic: 1 blocker, 4 majors). The critic's
statement: "the plan relies on a verse-numbering converter that does not
exist, and forgets the August gap log. Its completeness count cannot
balance as written, and a thread could dismiss thousands of candidates
with one empty answer." This draft: steps 5, 8, 9 and 10 and the new
tally line. Counts corrected: 86 tags on 20 ids have no theme (140
renamed tags once Genesis is included); the repository's importer yields
24,813 Jamieson-Fausset-Brown entries. Not yet re-reviewed.

**Critic focus.**

- Is any existing connection left out of the packs?
- Can a candidate be "answered" without being read?

---

### Item 4 — The verse-by-verse reading

**Tier:** High (it produces the data the engine will rank by).

**Goal.** Every verse is read in order, as part of a passage, and every
passage that belongs to a theme gets a record.

**Why.** Links, Torrey and the August tags together touch about 62% of
verses, and none of the last two is graded; 38% of verses have no
candidate at all. The October audit advised against tagging every verse
and for promoting section tags. This plan keeps that advice for the unit
of record (a passage) and reads every verse because Jesse asked for it
directly: "having a thread go verse by verse".

**The eight threads.** Torah, Genesis to Deuteronomy (187 chapters);
history, Joshua to Esther (249); wisdom, Job to Song of Songs (243); major
prophets, Isaiah to Daniel (183); minor prophets (67); Gospels and Acts
(117); Paul's letters (87); Hebrews to Revelation (56). Each thread writes
only its own books' files on its own branch; the branches merge in Bible
order.

**How a thread works, per chapter.**

1. Before looking at any candidate, it divides the chapter into passages
   with no gaps and no overlaps and writes, for each, one line on what the
   passage is about, with speakers and mode. Passages may run across the
   chapter break, and the thread reads across every break. Why first: so
   existing tags and Torrey do not anchor the reading.
2. It then takes the pack. For each passage it proposes records under
   Items 1 and 2, answers every candidate, and records not-about wherever
   the pack shows a theme's wording in a passage that is not about the
   theme.
3. A passage with no theme gets a specific reason (for example "boundary
   list", "genealogy", "narrative transition"). That is a correct result,
   and such verses are still found by their words (Item 6).
4. Where no listed source speaks on a passage, the thread may consult a
   trusted web page as a second witness, recorded under `web_witness`.

**How careful reading is enforced, not just asked for** (added after
round 2).

- *Text before candidates.* The chapter's text and its candidates are
  separate files. A script releases the candidates only after the
  chapter's passage division is committed, and logs its hash; later
  changes to the division are logged.
- *A fresh start for every chapter.* Each chapter, or small block of
  chapters, is read in a fresh context that reloads the standard, the
  brief and the relevant theme cards, and is committed before the next.
  A progress file lets a thread resume from the last validated chapter.
  Why: over 250 chapters a single long session would be working from a
  faded memory of the rules. A sample of early and late chapters per
  thread is re-challenged to measure drift.
- *One brief for all threads*, versioned. A change to the brief or the
  standard marks earlier records stale (Item 1), in every thread.
- *Flags a script raises*, each of which must be challenged and closed:
  a passage longer than a set length; a chapter where every candidate was
  answered "no"; a chapter whose record count is far below its group's;
  a chapter with no records at all. No-theme reasons come from a closed
  list plus one specific sentence.
- *Who writes what.* The reader writes proposals; the challenger writes
  reviews; only a script applies a verdict to a record's grade and
  status; history is one file per book. The blind completeness reader's
  proposals go to their own file.
- *One theme across the whole Bible.* Before admission, each theme's
  records from all eight groups are reviewed together, so that "central"
  means the same in Genesis as in Romans.
- *A way to report a bad existing link.* A reader who finds a hand-set
  link misused writes a "hand-set link concern" for Jesse. It changes
  nothing automatically.

**The reading log.** One file per book, `log/<book>.jsonl`, one line per
passage: range, what it is about, speakers, mode, record ids or the
no-theme reason. A script checks that the passages of each chapter cover
every verse exactly once.

**Guards against fast, fluent, unsupported records.**

- A cited commentary sentence must hash to a sentence at that locator in
  the local extract; an invented sentence fails the validator.
- Where a listed commentary speaks on the passage and is not used, the
  record says why.
- **A stop rule.** The first three chapters of each book are challenged
  before the thread continues. If the share of records the challenger
  rejects is above the stop level, the thread halts and the brief is
  fixed. The stop level is unset until the pilot measures a baseline
  (Item 9); Jesse sets it with the pilot report.
- A chapter with no records that has an August tag or a Torrey citation
  is flagged for challenge.

**A completeness check that can fail.** After a thread finishes, a
challenger who has not seen the thread's records reads a seeded sample of
chapters, eight per thread, spread over the kinds of writing in that
group, and proposes records blind. The two sets are compared. Counted:
central and direct connections the thread missed that survive challenge.
The check also re-reads a seeded sample of no-theme passages. If misses
exceed the level set after the pilot, that thread's group is re-read and a
new sample drawn. What it can show: with 64 chapters and no miss, about
one chapter in twenty could still hold one. It detects a careless thread.
It does not certify the rest.

**The second output: ways in.** The December research
(`research/2026-12-09-theme-association/report.md` in the shared folder)
found that 826 of the top 1,000 topics on OpenBible's list reach no theme.
Reading verses does not fix that by itself. Each thread therefore writes
`ways-in/<book>.jsonl`, one line per candidate: kind (passage name,
missing theme, modern wording), the phrase, the passage, the target theme
or "none", evidence that people use the phrase, a note on any second
sense the phrase has, and a disputed flag. A script validates the shape.
Nothing in these files can reach the build; they are handed to the
wording work named in "Relation to P01".

**Deliverable.** For 66 books: record files, review files, logs, ways-in
files.

**Touches.** New files under `ontology/connections/` only.

**Depends on:** Items 1, 2, 3, 5 (calibration passed), 9 (go decision).
**Affects:** Items 5, 8.

**Done when.**

- For every chapter the log's passages cover every verse exactly once.
  Proof: script over 31,098 verses. Class: PASS.
- Every candidate in every pack is answered. Proof: script. Class: PASS.
- Every record passes the validator. Proof: script. Class: PASS.
- The completeness check has run for all eight threads with its seed
  recorded. The miss level is a number of missed central or direct
  connections per chapter sampled. A thread over the level is re-read and
  must pass on a *new* sample; a second failure goes to Jesse. The report
  prints what eight chapters can show for one thread (no miss in eight
  still allows misses in up to three chapters in ten) beside the pooled
  figure, and seeds known connections to measure the checker itself.
  Proof: check reports. Class: PASS.
- Every script flag is closed; candidates were released only after the
  division was committed, for every chapter. Proof: logs. Class: PASS.
- A planted "ways in" line is ignored by the build. Proof: test.
  Class: PASS.
- Share of records with a commentary source, by book group. Proof: script.
  Class: ADVISORY.

**Open after round 2** (critic: 0 blockers, 7 majors). The critic's
statement: "a thread could see the old tags first, skim a hard chapter,
drift late in a long run, fail its completeness check twice, and still
meet every 'done when'. Nobody would compare a theme across the whole
Bible or report a bad existing link." This draft: the enforcement block
above and the new done-when lines. The stop rule now repeats every 25
chapters, counts chapters with no records, and has the same level for
all threads. Not yet re-reviewed.

**Critic focus.**

- What still lets a thread skip a hard chapter?
- Can two threads, or reader and challenger, write the same file?
- Is anything in "ways in" able to reach users unreviewed?

---

### Item 5 — Critic review and the integrity record

**Tier:** High.

**Goal.** No connection ships on one reader's word; what the checks can
and cannot show is published with every batch.

**Why.** Jesse will not review each connection and both readers are AI.
P01's history shows the risk: reviewers from one model family passed a
plan that two outside models then faulted, each finding different
problems. The design uses three layers and says plainly which of them are
independent and what each can prove.

**Layer 1: the blind challenger.** A separate pass with a fresh context is
given the passage with its chapter, the theme card, the claimed
connection (passage and theme only) and the pack. Before seeing the
reader's grade or reasons it commits its own speakers, treatment and
grade. It then sees the record and returns: uphold, lower, reject, or hold
as disputed, with its objection in a sentence. It may also object to the
theme card itself. Agreement is computed on the blind grades. Rule 9 of
the standard decides the outcome. Stated plainly: the challenger is the
same model family as the reader with the same sources. This layer catches
carelessness and unsupported records. It is not an independent mind.

**Layer 2: calibration, before any reading.** A fixed set of 200
connections, built and kept outside the files given to readers and
challengers.

- **120 known-good**, each with an expected grade range: 60 hand-set links
  of weight 0.95 or more, across 60 themes; 60 connections that a Torrey
  sub-point and at least one commentary both support, screened for
  speaker. They are held out of the packs' Torrey candidates so the test
  is not circular.
- **80 traps**, eight in each of ten families: words Scripture corrects; a
  saying quoted to be corrected; a word in another sense; a reported act
  as a command; a promise to the wrong audience; a proverb as a guarantee;
  a prosperity pairing; a commentator's error; invented typology; a
  disputed question graded to one side. Each trap carries its required
  outcome, written beforehand: reject, or a highest acceptable grade. At
  least 50 are built on passages no audit names, and none reuses an
  example printed in the standard.

Reported: catches per family against the required outcome; false
rejections and false lowerings on the known-good; agreement corrected for
chance. A judge that rejects everything fails on the known-good side.

The pass marks are unset, as the repository's rule on thresholds requires,
until the pilot's first run gives a baseline; Jesse sets them with the
pilot report. Two fixed rules apply from the start: any missed trap is
examined and the standard or brief corrected; and a failed run is repeated
at most once, on a freshly built trap set, never on the same one. What
eight traps can show is stated in the report: eight of eight caught still
allows a true catch rate near 70%.

**Layer 3: the outside check.** For each batch a script writes one file,
with a recorded seed, for a model from a different company:

- **every central record** in the batch (a census, because a sample of 300
  would hold too few central records to say anything about that grade);
- 300 records drawn at random from direct and supporting, in proportion;
- 100 drawn from records the challenger rejected or lowered, to measure
  what caution is costing;
- 40 known-wrong and 20 known-good records, unmarked, to measure the
  outside judge itself.

Jesse passes the file and a fixed prompt to the outside model, as he did
for the P01 audits; in the pilot, to two different outside models. Each
record comes back sound, doubtful or wrong, and the raw output is
committed.

- A record the outside model calls wrong is removed unless a fresh
  challenger and the outside model, shown the objection, both accept a
  correction. A disagreement is settled by removal.
- After any central record is found wrong, the corrected central records
  go back to the outside model.
- Published with the batch: the outside model's catch rate on the seeded
  records; per grade, the count checked, the count wrong before fixes, and
  an estimate with its interval; the false-rejection estimate; the
  doubtful rate; and a fixed table of what a sample of that size can show
  (none wrong in 300 still allows about 1% wrong).
- Levels at which a whole batch is re-challenged are unset until the pilot
  and are then recorded as reviewed data.
- **A machine gate.** Each batch has a small state file. The importer
  (Item 8) refuses a batch whose state does not say the outside check is
  complete, with the hash of the committed raw output.

"No record known to be wrong ships" is true of known errors only. The
published estimate says how many unknown ones may remain.

**Tightened after round 2.**

- *The answer key.* Known-good items are re-judged against the standard
  before use, each with two listed supports and a written grade range;
  hand-set links that the standard itself would question (Jeremiah 29:11
  under a hope theme) are not used as "good". Themes that accept no
  connections, and passages printed in the standard, are excluded. The
  key and the seeded records are built by a context that never reads or
  challenges, are stored outside the threads' checkout with only a hash
  committed beforehand, and are reviewed once by an outside model. Seeded
  wrong records carry reserved ids the importer refuses.
- *The standard, the theme cards and the key go to an outside model
  once, before the pilot.* Why: all three layers rely on them, and an
  error there would look like agreement everywhere.
- *The blind grade is a ceiling.* The challenger's blind grade caps the
  record; a blind not-about rejects it. Seeing the reader's case can
  lower the grade, never raise it.
- *Outside "doubtful" has a consequence.* A central record the outside
  model doubts ships as supporting or is held, never as central.
- *One wrong record triggers a sweep.* The cause is named, every record
  sharing that theme, source or error family is re-challenged, and a
  fresh sample is drawn.
- *The machine gate reads the verdicts.* The importer parses the outside
  model's raw output, matches record ids and content hashes, and refuses
  a batch with a missing verdict, an unresolved wrong or doubtful
  verdict, or a record edited after the check.
- *The outside file.* Fields are fixed: passage with its chapter, theme
  card, the claimed connection; the reader's reasons and all markings
  are left out. It is split into numbered parts under a size limit. One
  outside check is run **per data release** (two), on the merged
  batches, plus the pilot's; the count of hand-overs is stated in
  decision 11.
- *Numbers are worded honestly.* Bounds are given per grade (none wrong
  in 100 still allows about 3%), adjusted for the outside judge's own
  catch rate, and described as "wrong in the outside model's opinion".
  Rejected and lowered records are sampled separately.
- *Pass marks that can fail.* Marks Jesse sets from the first run apply
  to a second run on fresh traps. Any miss in three families counts as a
  family missed from the start: corrected words, prosperity, wrong
  audience. A second failed run stops the work. Any change of model,
  brief or standard means recalibrating.

**After shipping.** An error reported later: the record is withdrawn, the
report logged, and the correction goes out in the next data release.

**Reopening a "no".** A rejected record is reopened only with a new listed
source or a new argument from the text, logged against the rejection.

**Held records.** A record held as disputed stays unshipped. The batch
report lists held records by disputed question so a pile-up on one
question is visible. Jesse may rule on a held record or leave it.

**The human gate.** Jesse's merge of each batch, with an optional list of
50 central records for anyone who wants to read some by hand.

**What this cannot prove.** That a careful human theologian would agree
with every record. The plan claims sourced, blind-checked, outside-checked
and reported. It does not claim certified.

**Deliverable.** The challenger brief; the calibration set and its
builder; the outside-file script and prompt; the batch state file and
report template.

**Touches.** New files under `ontology/connections/review/`. Trap sources:
`research/audits/2026-09-04-engine-theological-audit.md`,
`research/audits/2026-10-22-theologian-grade-engine-audit.md` (shared
folder) and `plans/P01-a-plus-engine/` on branch
`claude/project-thread-vfila3`.

**Depends on:** Items 1, 2; the commentary extracts of Item 3.
**Affects:** Items 4, 8, 9.

**Done when.**

- The calibration set exists with every known-good item's two supports
  and every trap's required outcome recorded. Proof: script check.
  Class: PASS.
- The outside-file script, run twice with one seed on one batch, writes
  identical files, and handles a grade with fewer records than its quota.
  Proof: test. Class: PASS.
- The importer refuses a batch with no completed state file. Proof: test.
  Class: PASS.
- A calibration run is reported in full (both sides, by family). Proof:
  run log. Class: PASS, closes in pilot.
- One batch has completed an outside check with two outside models.
  Proof: the pilot's report. Where: needs Jesse. Class: PASS, closes in
  pilot.

**Open after round 2** (critic: 0 blockers, 8 majors). The critic's
statement: "The test's 'good' examples include a verse the plan's own
standard warns about. The answers are not truly hidden. A record the
outside AI doubts can still ship at the top grade, and the automatic gate
does not read the verdicts." This draft: the "Tightened after round 2"
block. Not yet re-reviewed.

**Critic focus.**

- Can a wrong record ship under any reading of these rules?
- Does any published number claim more than its sample supports?
- Where do all three layers share one blind spot?

---

### Item 6 — Every verse can be found by the words printed in it

**Tier:** High (adds a public method; one part changes results).

**Goal.** Make Jesse's sentence a tested promise, stated so that it is
literally true.

**Why.** Much already works: every verse is indexed by its key words;
conjunctions and other function words are dropped, as Jesse expected; rare
words count for more. A hand-made key-word list per verse would be worse,
because any word left off would stop finding its verse. So the ranked
search keeps the tokenizer's definition.

What does not work today:

1. **The 200-row window.** A word search considers the first 200 matching
   verses, in Bible order when one word is typed. 290 stems occur in more
   than 200 verses; 35.6% of all verse-and-word pairs lie beyond the
   window.
2. **No complete list.** A page holds 25 results; there is no next page.
3. **Printed words that find nothing.** Words under three letters that are
   not function words (`go`, `ox`, `Ai`, `Og`, `Uz`, `Ur`); words stemmed
   into a function word (`willing`, `others`, `beings`); function words
   with a second sense (`might`, `will`, `mine`, `art`).
4. **`God's` is not `God`.** The possessive of a short name is stored as a
   different word: 309 of the 358 verses with "God's" are not indexed
   under `god`, and `God's` shares a stem with false gods. 501 verses are
   affected across all possessives (critic-measured).
5. **Other word forms.** The September audit counted 478 splits such as
   "believes" and "believe".

**What is specified.**

- **The promise.** (a) For every printed word, function words included,
  an exact-word list returns every verse that prints it, to the end. (b)
  The ranked search is unchanged on its first page except as (c), (d) and
  Item 7 state.
- **What a printed word is.** Letters between spaces or punctuation, case
  ignored. An apostrophe, straight or curly, stays inside the word, so
  `God's` and `gods` are two words. The parts of a hyphenated word are
  findable on their own and, typed together, must be adjacent
  (`twenty-one` finds 7 verses, not the 65 that hold both parts). The
  gate's word list is derived from the text by this rule; it is not a
  fixed number. (The second draft's 12,558 left out exactly the words
  that fail today.)
- **(a) An exact-word list.** One new engine method that takes one or more
  words exactly as printed and returns the verses that contain all of
  them, in Bible order, with the total count, 100 per page at most, each
  row carrying the plain reason "Contains the word". It matches printed
  forms, not stems, so `ox`, `Og`, `willing` and `God's` each find their
  verses. A function word is listed like any other (`mine` 58 verses,
  `art` 5); a word this translation never prints (`thee`, `hath`) returns
  a typed "not printed in this translation" result, never a blank. A malformed or stale
  continuation token returns a typed failure. It is a separate method, so
  the ranked search's page one is byte-identical to today's for existing
  callers. P01 revision 4 specifies the same idea as its Item 10
  (`concordance(words)` over an exact-word table); this plan owns the
  requirement and the test, and one method is built for both plans.
  The ranked search gains one optional field, the total of exact-word
  matches for a one-word search, so an app can offer "see all 1,608".
- **(b) A gate over every pair.** For every printed word form in the
  text, the list is paged to its end and the set of verses compared with
  the set of verses that print the word. A review critic ran about
  12,500 forms in 52 seconds. The two
  rarest-words measure is recorded as a count over all verses with a fixed
  word-pair rule (today 30,444 of 31,098, critic-measured); it may fall
  only with the lost verses listed and the change approved, because Items
  7 and 8 move word matches on purpose.
- **Where the index lives.** Preferred: the full-text index the artifact
  already carries (`verses_fts`), which adds no bytes; it splits `God's`
  into two tokens, so results are filtered against the verse text.
  Fallback: a compact table (measured by the critic at 3.9 MiB for
  non-function words, 7.1 MiB for all words; the artifact has about 8.2
  MiB of room and the new links need some of it). A new table would need
  a schema number and a typed "not available" answer on older artifacts;
  the full-text route needs neither. The choice is made by measurement in
  the implementation plan. UNSIMULATED.
- **One tokenizer.** Matching printed words is a second way of splitting
  text. It follows the wording P01 Item 10 already drafted: one module,
  one version, two projections, a sequence test, and one sentence added
  to `CLAUDE.md` that Jesse merges. The method goes through
  `ContentQueryPort`, so the engine still does no I/O.
- **(c) The possessive, in the ranked search.** Folding `God's` onto
  `God` in the tokenizer is **not** done as first drafted. 33 curated
  wordings are stored without the apostrophe ("gods wrath", "gods
  word"); they work today only because `God's` and `gods` share a stem.
  A simple fold would cost 22 of them their theme (`God's judgment` would
  fall from Romans 2:5-11 to 1 Chronicles 16:14). The repair therefore
  has to make both typings, with and without the apostrophe, reach the
  theme, which means naming those 33 wordings as a Keep-list change. It
  is specified only if Jesse says yes to decision 7; until then (a)
  already lets `God's` find its 358 verses exactly.
- **(d) Which 200 are ranked.** Three arms are measured in the pilot on a
  set of 40 common one-word searches fixed beforehand: today's (first 200
  in Bible order); scoring every match (72 ms at worst on the test
  machine, critic-measured); and the 200 verses with the fewest distinct
  key words, ties broken by Bible order. The measure, fixed in advance: of
  the hand-set links whose text contains the word, how many appear in the
  first 25; and the median length of the first ten verses, to watch the
  ranker's known lean toward short verses. The arm with the most links
  found is adopted unless its median length is under half of today's.
  This part reorders page one for common one-word searches and ships with
  a version bump.
- **Speed.** No call returns more than 100 rows. Later pages seek, they do
  not recompute. `lord`, `say` and `god` are timed at first, middle and
  last page against a per-search maximum, because the existing latency
  gate takes one p95 over a fixed list and would not see them.

**Other translations.** The engine holds 307,923 word entries from four
other translations. That is unchanged and is not part of this promise.

**Touches.** `engine/src/types.ts`, `engine/src/createEngine.ts`,
`engine/src/corpus/repository.ts`, `engine/src/tokenizer/index.ts` (part
c), `pipeline/src/schema.ts` (an exact-word table), `eval/` (new gate),
`eval/budgets.json`, `docs/implementation-plan.md` §5, `docs/CONSUMERS.md`.

**Depends on:** none. This item involves no theological judgement and can
ship first, by itself. **Affects:** the three apps (additive), Item 7.

**Done when.**

- For every printed form, the listed verses equal the verses that
  print the word; no verse appears twice; the union over pages is the
  whole set. Proof: gate output. Where: cloud. Class: PASS.
- `ox`, `Og`, `go`, `willing`, `others`, `might`, `mine` and `God's` each
  return their verses; `father` paged to the end includes John 10:30. Proof:
  fixtures. Class: PASS.
- A word the translation never prints returns the typed result; a mixed
  search (`the ox`) returns the verses holding both. Proof: test.
  Class: PASS.
- `twenty-one` returns its 7 verses. Proof: fixture. Class: PASS.
- With part (a) alone, every existing fixture and ordering snapshot is
  unchanged. Proof: gauntlet. Class: PASS.
- If part (c) is approved: every one of the 33 possessive wordings, typed
  with and without the apostrophe, keeps its theme and first result, and
  "no other gods before me" does not lead `God's`. Proof: script and
  fixtures. Class: PASS.
- Pages are identical across platforms and across two runs. Proof: the
  determinism gate extended to the new method. Class: PASS.
- The three timed words meet the per-search maximum on every page tested;
  the maximum is unset until the first build is timed, then recorded in
  `eval/budgets.json` as reviewed data. Proof: timing test. Class: PASS.
- Part (d): the three-arm table is produced and the rule applied. Proof:
  pilot report. Class: PASS, closes in pilot.

**Open after round 2** (critic: 1 blocker, 4 majors). The critic's
statement: "The 'God's' repair would make searches such as 'God's
judgment' and 'God's sovereignty' lose their themes… The test meant to
prove every word is findable leaves out the words that fail today, and
the plan promises both to list `might` and to refuse it." This draft:
the function-word exception is dropped, a printed word is defined, the
gate's list is derived from the text, the possessive fold is withdrawn
pending decision 7, and storage, schema and the one-tokenizer rule are
addressed. For part (d) the critic ran the three arms on 40 words of
its own choosing: links found 136 (today), 222 (score every match), 208
(fewest key words); the rule would pick "score every match". Not yet
re-reviewed.

**Critic focus.**

- Is there a printed word, not a function word, that the list still
  misses? (Hyphens, apostrophes, capitals, numbers written as words.)
- Does anything change for an existing caller before parts (c) and (d)?
- Is the measure for part (d) decidable, or will it end "no clear winner"?

---

### Item 7 — Theme passages rank above loose word matches

**Tier:** High (changes ordering).

**Goal.** When a search is a theme search, the theme's passages come before
results that merely share words with it. A verse that contains the whole
search word for word is never moved down.

**Why.** Jesse: "Themes should take priority." In 345 of 1,649 curated
searches a result with no theme link ranks above a theme passage. In most
of those the higher result carries *phrase* evidence: a few of the
search's words occurring in a row somewhere else, as "ready to give" does
in 1 Peter 3:15 for `ready to give up`.

The first draft of this plan proposed four bands with theme passages above
everything but long quotations. Simulated on today's results by a review
critic, that sent John 11:25 to nineteenth place for `i am the
resurrection and the life`, displaced 44 real quotations and broke seven
fixtures. It is withdrawn. The rule below is narrower, and was simulated
before being written here.

**The rule.** For a search matched by a curated wording of two or more key
words that accounts for every key word of the search:

- Results that carry a theme link **for that theme** (a link from some
  other theme the search happened to touch does not count), results
  whose text contains the whole search word for word (function words
  included), and results whose text contains the matched **curated
  wording** word for word, keep exactly the order they have today among
  themselves.
- Every other result follows them, in today's order.

Searches matched only by a one-word wording, searches a wording explains
only in part, and reference lookups are ordered exactly as today.

**What round 2 found, and what changed.** The critic re-ran the
author's script (it reproduces) and found three faults. (1) The script
lifted results linked by *any* theme, which the written rule does not;
that looser version promotes wrong-theme passages (`zealous for good
works` put Genesis 2:15 above Ephesians 2:9-10). The rule as written
gives 7 first-result changes, 46 first-five changes and 89 page changes,
not 55 and 218. (2) The protection for quoted verses failed when one
small word was added: `what is eternal life` dropped John 17:3 ("This is
eternal life…") from 2nd to 13th; `and you will know the truth` dropped
John 8:32 from 1st to 4th. The third bullet above (protect the curated
wording) is the fix. (3) Near-quotations fall where WEB adds a word:
`what God has joined together`, Mark 10:9, 2nd to 6th; `i desire mercy
not sacrifice`, Matthew 12:7, 5th to 9th; and `does god change his mind`
loses Numbers 23:19 from its first five. The author's "0 quotations
moved down" could not have been anything but zero, because it used the
same test that defines the protected group.

So the rule gains a fourth protected kind: a result the engine already
labels as phrase evidence covering every key word of the search in
order keeps its place. **The corrected rule is UNSIMULATED.** Before
approval it must be re-run, by someone other than the author, over the
plain wordings, the same wordings with "what is", "and", "is" and
"about" in front, and every fixture query, with an independent measure
(the engine's own "Exact phrase" rows), and every result that leaves
the first five listed and judged. The table below is the second draft's
and is kept only as the record of what was first claimed.

**Second draft's simulation, superseded** (script
`evidence/lift-rule-simulation.mts`, all 1,649 wordings, today's data):

| Measure | Result |
|---|---|
| Searches where a loose word match sits above a theme passage | 351 before, 4 after (the 4 are one-word wordings) |
| First result changes | 7 |
| First five change | 55 |
| Any change in the first 25 | 218 |
| Results containing the whole search word for word that move down | 0 |

The seven first-result changes: `ready to give up` 1 Peter 3:15 → Psalm
42:5; `how to seek god` Job 8:5 → Jeremiah 29:12-13; `the wicked get away
with it` Psalm 139:19 → Psalm 73:3; `do not lose heart` Ephesians 3:13 →
2 Corinthians 4:16-18; `god will deliver you` Deuteronomy 7:23 →
1 Samuel 17:37; `give us this day our daily bread` Luke 11:3 →
Matthew 6:11; `give to caesar what is caesars` Luke 20:25 →
Matthew 22:15-22.

**Why each condition.**

- *Word-for-word results are never moved.* A person who types Jesus' own
  words must get that verse. The test is literal text, not a count of key
  words, because long sayings shrink to two key words once function words
  are dropped.
- *Two or more key words.* One-word wordings are where the audits found
  wrong claims (`an election`; about 295 one-word decisions still open).
  Lifting a wrong theme would make it worse. Only 4 of the 345 cases are
  one-word, so little is lost. The existing `token_count` column decides
  it; no new flag is needed.
- *Every key word accounted for.* The engine already quietens a theme that
  explains one word of six, to protect searches like "do justly love
  mercy walk humbly".
- *No bands inside the theme results.* Their order stays today's score, so
  hand-set order is untouched and no cut-off is invented.

**A conflict with P01, stated.** P01 revision 4 measured ordering on its
own query sets, concluded "Is ordering the problem? No" (2 of 1,146 and 5
of 350 searches), listed a global "reviewed first" sort under "what to
avoid" because it promotes results from a wrongly matched theme, and keeps
today's order. This rule is not that sort: it never touches one-word
wordings or partial matches and never demotes a literal match. It still
contradicts "today's order is kept". The 345 figure counts the engine's
own wordings, not a sample of what people type, so P01's finding and this
one can both be true. Because Jesse asked for theme priority after P01
was written, the conflict is his to settle (decision 6).

**Aliases and merged rows.** A result reached through the curated alias
table (hymn lines today) counts with the theme results. A merged passage
row takes the standing of its best member. A passage linked by two themes
counts if either matched.

**Explanations.** The reason label stays `Theme: <label>`. A new link adds
optional structured fields to the reason: the fit grade as recorded by the
review, and the credited source with its locator, for example grade
"direct", credited "Torrey: Joy, under trials". Hand-set links show no
grade, because nobody graded them. A grade is never attributed to Torrey,
who only listed the verse. Whether apps display the grade word at all is
decision 8; "central" beside a doctrine could read as a ruling.

**With more links.** New links carry less weight than every hand-set link
(Item 1), and literal matches keep their place among theme results by
score. The pilot re-runs the simulation with the pilot's admitted links to
check that no literal match and no `popular-…` guard falls off the page.

**Touches.** `engine/src/ranking/rank.ts`, `engine/src/intents/concept.ts`,
`engine/src/reasons/`, `engine/src/types.ts`, `eval/budgets.json`,
fixtures. `ENGINE_VERSION` bump.

**Depends on:** Item 1 (for the new reason fields only). **Affects:** the
order of about one curated search in eight; the three apps (order, and
optional fields).

**Done when.**

- Built into the engine, the rule reproduces the simulation's counts on
  today's data. Proof: the simulation script against the built engine.
  Class: PASS.
- No result containing the whole search word for word is lower than
  today, over all wordings, the 215 remembered phrases and every fixture
  query. Proof: script. Class: PASS.
- No active golden fixture fails. If one does, the rule is changed, not
  the fixture, unless Jesse re-adjudicates that fixture by name;
  `popular-…` guards are never re-adjudicated for this. Proof: gauntlet.
  Class: PASS.
- Every first-result change and every result leaving the first five is
  listed with before and after and a written judgement, in this plan
  before approval and again in the release notes. Proof: the list.
  Class: PASS.
- The framed-form run (four prefixes over all wordings) moves no result
  containing the curated wording down. Fixtures are added for `what is
  eternal life`, `and you will know the truth` and `what is the only
  true god`. Proof: script and fixtures. Class: PASS.
- For 500 random results from new links, the grade and credited source
  shown equal the record's. Proof: script. Class: PASS, closes in pilot.
- Ordering is identical across platforms. Proof: G2. Class: PASS.

**Open after round 2** (critic: 1 blocker, 3 majors). The critic's
statement: "its promise that quoted verses stay put holds only when the
search matches the text exactly. Add 'and' or 'what is' and John 8:32 or
John 17:3 drops. The published numbers come from a looser rule than the
one written, and the safety count could never have been anything but
zero." Also from the critic: no active fixture breaks (0 of 532); five of
the seven new first results are clearly better, two are neutral (the
same saying in another Gospel leads). On P01: the like-for-like figure
is 31 wrong leads in 1,649, not 345, and this rule changes 7, which
partly supports P01's finding. Not yet re-reviewed.

**Critic focus.**

- Find a search where the right first result today is moved down by this
  rule.
- Find a wording of two or more key words whose theme is wrong, so that
  the lift promotes a wrong passage.
- Does any reason text state a judgement nobody made?

---

### Item 8 — Admitting connections into the engine

**Tier:** High (changes shipped data).

**Goal.** Admitted records become links the engine ranks by, through gates
that actually read them, in releases that can be undone.

**Why.** The storage Jesse imagined exists: the build packs theme links
into an indexed table and a lookup takes milliseconds. The care goes into
admission. Review of the first draft found that, as designed, the new
links would have bypassed the doctrinal watchlist check, broken the
workbench's build, and passed a "no effect" safeguard that cannot
currently fire. Each is addressed below.

**What is specified.**

- **One loader.** Admitted records are compiled into the same in-memory
  ontology that the build, the gauntlet and the workbench all read, by one
  shared loader. Why: today the gauntlet and the workbench read only the
  theme files. A separate path would let the watchlist gate report "0
  flags" on links it never saw, and the workbench would either refuse to
  build or delete the new rows.
- **Which records.** Only `admitted` records graded central, direct or
  supporting, in a batch whose state file is complete (Item 5). A record
  that agrees with a hand-set link on the same passage writes no row and
  is noted as agreeing. Not-about records write nothing; a script turns
  them into candidate guard tests.
- **Weights and overlap.** As Item 1: every new weight is below the
  theme's floor, so where ranges overlap the hand-set link governs its
  verses.
- **The engine rule that keeps hand-chosen order** (an `ENGINE_VERSION`
  change, shipped in Item 7's release). Links from this programme's
  source: add no "related theme" points to any passage; add no points to
  a passage that a hand-set link already supports for the search; and
  sort beneath their own theme's hand-set results. Why: round 2's
  simulation of about 3,800 test links showed stored weights alone leave
  hand-set links reordered in 433 to 480 of 1,654 wording-and-theme
  pairs, even with every new link at the lowest grade, and 6 to 22 golden
  fixture failures. Removing only the related-theme points left 53 pairs
  and 2 fixture failures. UNSIMULATED in full; the done-when is zero.
- **Attribution.** Every new row carries one new source id for this
  programme's reviewed work. The credited source and its locator (for
  example "torrey: JOY > Under trials") travel with the row and are
  included in the layer fingerprint, so a changed credit changes the
  pinned identity. Rows are not written under `torrey`, because the grade
  and the choice of theme are this programme's, and not under `editorial`,
  which marks links individually admitted by a person. The new id needs a
  manifest, a row in `ontology/doctrinal-reviews.yaml`, and a display
  label; the label ships in the engine release before any data does.
- **Every reader of the theme files is listed.** Besides the gauntlet and
  the workbench builder: `eval/src/gauntletMachineReport.ts` (its input
  list must include `ontology/connections`, or an edit there would not
  change the gauntlet's input identity), `pipeline/src/buildArtifact.ts`,
  `pipeline/src/buildFixtureDb.ts`, `workbench/src/updatesOperations.ts`,
  `workbench/src/healthSources.ts`, `curation/src/repo.ts`. Each is
  marked "uses the loader" or "theme files only, because…".
- **Fixtures first, with a number.** Each theme that gains links needs at
  least one fixture that fails before and passes after, written before
  the data. A theme with no such fixture gains no links in that release
  unless Jesse waives it by name.
- **A safeguard that can fail.** Today "NO MEASURABLE EFFECT" cannot fire:
  the rank-metrics baseline file it needs does not exist, and fixture
  runs skip the check. Prerequisites: that baseline is established and
  approved, and batches are measured on a full candidate build. Added, per
  release: a **blind before-and-after comparison**. A script picks 150
  searches by seed (100 curated wordings touching the batch's themes, 50
  one-word wordings), and writes the first ten results before and after,
  unlabelled and in random order. The outside model judges each pair
  better, same or worse. The release is merged only if a preset minimum number of
  pairs changed at all, better exceeds worse by a preset margin beyond
  chance, and every "worse" has been looked at and either fixed or
  accepted by Jesse by name. Both numbers are unset until the pilot. Half
  the searches come from the 84-query battery and the audits' real
  questions, not the engine's own wordings; reasons and source labels are
  stripped; identical and swapped pairs are seeded to test the judge. This can fail, and the party judging is not the party
  that wrote the data.
- **Hard limits.** No active fixture may fail without being re-adjudicated
  by name; `popular-…` guards are never re-adjudicated for a data batch.
  Every curated search whose first five results change is listed. Among
  new links of equal weight the one with more independent listed sources
  comes first, then Bible order.
- **Signing.** The approvals Jesse signs (ordering and noise probes) are
  bound to the layer fingerprint, so every data release needs a new
  signing round. Before the baseline is regenerated, churn against the
  previous baseline is reported and judged; otherwise the alarm would
  compare the new data with itself. To keep signing rounds few, the eight
  review batches ship in two data releases unless Jesse chooses otherwise
  (decision 9).
- **A change to a working agreement.** `CLAUDE.md`: "Never add data
  because it exists. Add it to close a measured gap." The proposal keeps
  the rule and states how it applies: the gap is measured per release by
  the blind comparison and the fixtures, on searches a person would type.
  "89% of verses have no reviewed theme" is coverage, not a search
  failure, and is not offered as the measurement. Jesse decides
  (decision 10).
- **Size.** 1,844 rows take 217,088 bytes with indexes, about 118 bytes a
  row; the budget is 4 MiB, about 35,000 rows. Longer credit locators
  will raise the per-row figure. Each batch's table is measured directly;
  a budget change is a reviewed decision.
- **Undo.** Withdrawing the latest release restores the previous layer
  fingerprint, which the build verifies. Withdrawing an earlier batch
  yields a new fingerprint; the check is then that the table equals all
  admitted batches except that one. The batch's fixtures and baselines
  are rolled back with it. For users, undo is a re-pin to the previous
  artifact.

**Touches.** `pipeline/src/importers/` (shared loader),
`pipeline/src/buildConceptLayer.ts`, `pipeline/src/buildCandidate.ts`,
`workbench/src/candidateBuilder.ts`, `eval/src/gauntlet.ts` (`loadConcepts`
and the watchlist check), `pipeline/manifests/`,
`ontology/doctrinal-reviews.yaml`, the source-label code and its test,
`eval/baselines/`, fixtures, `CLAUDE.md` (only with approval).

**Depends on:** Items 1 to 5, and Item 7 in the engine release the data
rides with. **Affects:** results for every theme that gains links; the
three apps on their next re-pin.

**Done when.**

- A record planted on a watchlist pairing in a connections file is flagged
  by the gauntlet. Proof: test. Class: PASS.
- A one-link workbench proposal against a base that holds admitted
  connections builds and keeps every connection row. Proof: test.
  Class: PASS.
- A proposed, held, rejected or stale record, and any record in a batch
  without a complete state file, is refused at build. Proof: tests.
  Class: PASS.
- The table holds exactly one row per admitted record not marked as
  agreeing, with the scaled weight and the new source id. Proof: script.
  Class: PASS.
- No new row's weight is at or above its theme's floor, and for every
  wording the hand-set links appear in the same relative order as before
  and no new link sits above a hand-set link of its theme. Proof: script
  over all wordings, on a test load of at least 3,000 links. Class: PASS.
- With no admitted records the layer fingerprint equals today's. Proof:
  build. Class: PASS.
- The rank-metrics baseline exists and is approved, and the
  no-measurable-effect check runs. Proof: gauntlet output. Class: PASS.
- Each release: fixtures first; gauntlet passes; the blind comparison is
  complete with its raw output committed. Proof: report. Where: needs
  Jesse for the outside model. Class: PASS.
- Withdrawing the latest release restores the previous fingerprint.
  Proof: build. Class: PASS.
- Maskil shows the new fields correctly. Proof: screenshot. Where: the
  app. Class: RELEASE.

**Open after round 2** (critic: 1 blocker, 4 majors). The critic's
statement: "The plan promises that new links can never disturb Jesse's
hand-chosen order. In simulation they changed it in more than a quarter
of wordings, even at the weakest grade, because related themes add
points to each other's passages. One engine rule removes most of this."
This draft: the engine rule, the full reader list, the fixture rule, a
comparison test with a margin, and one outside check per release. Also
to settle in the implementation plan: where the credit locator is
stored, and that it is hashed for new-source rows only so today's
fingerprint is unchanged. Not yet re-reviewed.

**Critic focus.**

- Which gate, tool or app still reads only the theme files?
- Can a batch pass the blind comparison while making an important search
  worse?
- Does the scaling rule really protect every hand-set list?

---

### Item 9 — A pilot before the whole Bible

**Tier:** Normal.

**Goal.** Test the method where it is most likely to fail, and replace
this plan's estimates and unset levels with measurements, before eight
threads spend days on the full reading.

**Why.** The pace, the error rate, the pass marks and the effect on search
are all unknown. The first draft's pilot (James, Mark, Psalms 1 to 41) was
the easy end of the Bible: James has 203 Torrey references per 100 verses
and 66% of its verses already linked, against 14 per 100 and 1% for
1 Chronicles.

**Step A: the method** (no engine work). Items 1, 2 and 5's deliverables;
packs and extracts for the pilot passages; reading and challenge; one
outside check with two outside models. Passages, about 1,650 verses
(the second draft's list was 1,511 by the critic's count; Proverbs and a
discourse of Jesus are added):

| Kind | Passages |
|---|---|
| Teaching letter | James |
| Gospel narrative with opponents and evil spirits speaking | Mark 1 to 8 |
| Praise, lament, imprecation, messianic psalm | Psalms 1 to 24, 35, 88, 109, 110 |
| Words Scripture corrects | Job 4 to 5, 8, 11, 38, 42 |
| A limited viewpoint | Ecclesiastes 1 to 3, 9 |
| Law | Leviticus 19; Deuteronomy 28 |
| Genealogy and lists | 1 Chronicles 1; Numbers 7 |
| Prophetic oracle; a passage crossing chapters | Amos 1 to 2; Isaiah 52:13 to 53:12 |
| Vision | Revelation 12 to 13 |
| Disputed questions | Romans 9; Hebrews 6; 1 Corinthians 14 |
| Narrative that is not a model | Judges 19 |
| Proverbs | Proverbs 3; 22 |
| A long discourse of Jesus | Matthew 5 to 7 |

**Step B: the search effect** (private engine build on the test database).
Item 6 parts (a) to (d); Item 7; Item 8's loader with the pilot's admitted
records; the blind before-and-after comparison. Stated limit: the test
database holds only part of the commentary and cross-reference layers.
The measurements are repeated on a full candidate build before the first
data release; that needs Item 3's Torrey re-admission.

**What the pilot reports, by kind of passage, and what each result leads
to.**

| Measure | Leads to |
|---|---|
| Verses read per hour; records per 100 verses by grade | time and size estimates for the whole Bible |
| Share of records with a commentary source | if low for a kind, the standard's rule 5 is revisited before the full run |
| Calibration: catches by family, false rejections, agreement | Jesse sets the pass marks |
| First-pass outside result **before fixes**, by grade | Jesse sets the batch levels; a wrong central record before fixes means the brief is corrected and Step A repeated on fresh passages |
| The outside judges' catch rate on seeded records | whether one outside model is enough |
| Missed connections in the completeness check | the miss level |
| Challenger reject rate in the first chapters | the stop level |
| Blind comparison: better, same, worse | the weight factors in Item 1; go or stop for Item 8 |
| Item 6 gate and the three-arm table | which 200 |
| Item 7 simulation with pilot links | go or change for Item 7 |

**Go or no-go for the full reading.** All of: no trap family missed on a
fresh trap set; no central record wrong on the first pass of the final
Step A run; the completeness check at or under the level Jesse set; no
fixture or `popular-…` guard broken; the blind comparison has better
outnumbering worse; Jesse has read the report and set the unset levels.
Each row of the table has one of three outcomes written next to it: go;
change and re-pilot; stop.

**How the pilot can run before the things it tests are finished.** Items
4 and 8 each have two halves. The *method* half (Item 4's reader brief,
log, flags and completeness check; Item 8's loader) is built for the
pilot. The *full* half (the whole reading; the releases) waits for the
go decision. Item 5's importer test closes in the pilot. Pilot records
may be `admitted` only inside a batch marked `pilot`, which a private
build accepts and a release build refuses.

**Conditions added after round 2.** The pilot says "go" only if, as well:
first-pass errors among direct and supporting records, the false
rejection rate on known-good items, and each outside judge's catch rate
on seeded errors are each within a level; either outside model saying
"wrong" counts; levels Jesse sets from the first run are tested on a
second, fresh set of passages named in advance (Philippians; Jonah;
Psalms 42 to 51); Step A is repeated at most twice.

**The pilot's records.** Outside the `pilot` batch they stay `challenged`
and unshipped. They enter
the full reading as candidates in their books' packs and are re-graded if
any rule or card changed after the pilot.

**Deliverable.** The pilot report, in this folder.

**Depends on:** for Step A, the ready-for-pilot lines of Items 1, 2, 3
(pilot passages only) and 5. For Step B, Step A. **Affects:** Items 4, 6,
7, 8.

**Done when.** The report exists with every row filled from a run and
split by kind of passage, and each go or no-go condition is marked met or
not met with its evidence. Proof: report and logs. Class: PASS.

**Open after round 2** (critic: 1 blocker, 5 majors). The critic's
statement: "its second half would load no records under the plan's own
rules, and one check needed before it starts depends on something built
after it. It could also approve the full reading while many lower-grade
connections were wrong. Jesse is not told that matching verses to
searches has no owner, or how many checks he must run by hand." This
draft: the two-halves paragraph, the added conditions, decisions 13 to
16, and the corrected count of hand-run checks. Not yet re-reviewed.

**Critic focus.**

- Which hard kind of passage is still missing?
- Can the pilot say "go" while the first pass was unsafe?

## Order of work

1. **Item 6 parts (a) and (b)**, the exact-word list and its gate. No
   theology, no dependence on anything else. It delivers Must 5 by itself.
2. **Items 1, 2 and 5** to their ready-for-pilot lines; **Item 3** for the
   pilot passages.
3. **Item 9 Step A**, then **Step B**.
4. **Jesse reads the pilot report**, sets the unset levels, and decides.
5. **Item 3** in full, then **Item 4** with eight threads, with a
   stop-and-ask checkpoint after each book group reports its cost.
6. **Item 7, Item 8's engine rule and Item 6 part (d)** in one engine
   release. This does not need the full reading and can ship straight
   after the pilot.
7. **Item 8**: two data releases, each through the gates and a signing
   round.

If the full reading is delayed, steps 1 and 6 still ship and deliver
Musts 5 and 6 for the links that exist today.

## Relation to P01

P01 (the A+ programme) is on branch `claude/project-thread-vfila3`,
revision 4, awaiting approval, with two outside audits open and a
revision 5 only proposed. **No P02 item waits on P01 work** (Item 5's
traps and Item 2's disputed list read P01's branch and audits as they
stand today, at a pinned commit). Four points of
contact must be settled so the two plans do not build the same thing
twice or contradict each other:

| Point | P01 revision 4 | P02 | Settle by |
|---|---|---|---|
| Exact-word lookup | Item 10, in its last release | Item 6, first | building one method; P02 owns the requirement |
| Connection standard | draft §6 in the doctrinal basis | Item 2 | one merged text; two differences in decision 4 |
| Result order | "today's order is kept" | Item 7 lifts theme passages narrowly | decision 6 |
| Torrey's pinned source | found broken by its audit | Item 3 re-admits the repository copy | P02 owns it |
| Adding passages to thin themes; new themes | Item 9, trains 3 and 5 | Items 4 and 8 add links to the same themes | one owner per theme per release; scaled weights are recomputed at build from the theme files as they then stand |
| Version and schema numbers | Release A claims 0.15.0 / schema 10 | Item 6 may ship first | whichever ships first takes the number; the other renumbers |

Not done by either plan as written, and named so it is not lost: a review
of today's 1,654 wordings (P01 revision 4 removed it; revision 5 proposes
it), and the full word-form repair (deferred in P01). Decision 7 covers
the second. The "ways in" lists from Item 4 are input to the first.

## Time and cost

Nothing here is measured. The pilot exists to replace it.

| Step | Guess | Why it is only a guess |
|---|---|---|
| Item 6 (a) and (b) | one to two days of thread time | ordinary engine work with a clear test |
| Items 1, 2, 5 and Item 3 for the pilot | one to two days | 289 theme cards, a 200-item calibration set, commentary extracts |
| Pilot Step A | one day of thread time, plus waiting on two outside checks that Jesse runs by hand | about 1,650 verses, each record read twice |
| Pilot Step B | one to two days | three engine changes on a private build |
| The full reading | unknown: plausibly one to two weeks on eight threads | about 19 times the pilot's verses; the only comparison, the August chapter sweep, wrote tag decisions with no sourcing or challenge and is not a usable basis |
| Admission | two releases, each needing a signing round and an outside check from Jesse | paced by Jesse |

Usage cost is not estimated. The stop-and-ask checkpoint after each book
group is the control: the thread reports what the group cost before the
next group starts.

## Risks and limits

- **Both judges are AI, of one family.** Mitigated by sources, a blind
  challenger, traps and the outside check. Not removed.
- **A record can quote correctly and still be wrong.** Scripts check that
  evidence exists. Only judges check that it fits.
- **The outside check depends on Jesse by hand**: twice in the pilot, once
  per release, and again after any failure. If he cannot run it, nothing
  ships; the work waits.
- **Samples are small.** None wrong in 300 still allows about 1%. Central
  records are checked in full for that reason.
- **Caution loses true connections.** Rule 9 rejects on doubt. The cost is
  measured from the rejected sample, not assumed away.
- **New links cannot lead a theme without Jesse.** A deliberate cost of
  protecting hand-set links.
- **The pilot may not represent the Bible.** It is spread over kinds of
  passage and reported by kind, and it is still about 5% of the text.
- **Rules may change after the pilot.** Then pilot records are re-graded.
- **The source list is narrow**: Protestant, nineteenth century or
  earlier. Hazards are screened; the narrowness remains.
- **Two plans, one engine.** P01 and P02 touch the same code. The four
  contact points are listed; an unsettled one blocks the affected item
  only.
- **Signing load.** Each data release and the engine release need Jesse's
  signing round.
- **What this plan does not fix.** Searches whose words reach no theme.
  The ways-in lists feed that work and do not complete it.

## Decisions for Jesse

Each says what changes, and what happens if the answer is no.

1. **Treat this as high-stakes work.** Recommended: yes. Every item that
   touches data or ordering gets its own critic and the outside check. If
   no: lighter review, faster, less assurance.
2. **Four named fit grades in place of a number out of 100.**
   Recommended: yes. If no: a number is stored, and two readers will
   rarely agree on it.
3. **New connections always rank beneath your hand-chosen ones; a new
   passage that deserves to lead is proposed to you by name.**
   Recommended: yes. If no: a new top-grade link can outrank about 60% of
   today's hand-chosen links automatically.
4. **A connection with no named source is allowed, but only at the lowest
   grade; and where the two readers differ only on strength, the lower
   grade is kept.** Recommended: yes. If no: every connection needs a
   named source and any disagreement drops it, as P01's draft says, and
   fewer connections survive.
5. **The source list and the internet.** The named sources are the eight
   works listed in Item 2, all Protestant and old. Internet pages are a
   second witness only and never the sole basis; you approve the list of
   trusted sites. Recommended: yes to both. If no: say which sources or
   sites to add, and whether a web page may stand alone.
6. **Lift theme passages above loose word matches (Item 7), although
   P01's plan keeps today's order.** Recommended: yes in principle, and
   not before the corrected rule has been re-run and every result that
   leaves the first five has been shown to you. The second draft's
   simulation changed 7 first results (a critic judged five better and
   two neutral) but let some near-quotations slip, which the corrected
   rule is written to stop. If no: order stays as today and new lower-weight links will sit
   among word matches.
7. **Repair "God's" in the ranked search.** It needs a tokenizer change,
   a signing round, and edits to 33 of your stored wordings so both
   "God's wrath" and "gods wrath" still reach their theme. Recommended:
   yes, as its own small piece of work after the word list ships. If no:
   the ranked search for `God's` keeps leading with "no other gods",
   while the new word list finds its verses exactly.
8. **Show the grade word ("central", "direct", "supporting") to users.**
   Recommended: no for now; store it, show the credited source. If yes:
   the wording needs a check that it does not read as a ruling on
   doctrine.
9. **Ship the reading in two data releases, not eight.** Recommended:
   yes; each release costs you a signing round and an outside check.
10. **State in `CLAUDE.md` that for this programme the "measured gap" is
    measured per release by the blind before-and-after comparison.**
    Recommended: yes. If no: links are admitted only theme by theme
    against a named failing search, which is far slower.
11. **Outside checks.** Every top-grade connection and a sample of the
    rest go to another company's AI, which needs you to pass files by
    hand: about four times in the pilot (the standard and answer key
    once, two outside models on the pilot records, one before-and-after
    comparison), then twice per data release, and again after any
    failure. Recommended: yes. If no: the only check is the same AI family
    reviewing itself.
12. **Run the pilot before the full reading, and Item 6's word list
    first of all.** Recommended: yes.

13. **Searches, not only themes.** You asked what theme *or search* a
    verse fits. This plan records themes and gathers search phrases as a
    list of candidates; making those phrases work is the wording review
    that no plan currently owns. Recommended: let P02 own it as a
    follow-on item after the pilot. If no: the phrases wait for P01.
14. **Torrey.** The pinned copy online is gone. The copy in the
    repository holds 311 of Torrey's 620 topics. Recommended: re-admit
    that copy as the source, and say plainly that half of Torrey is not
    in it.
15. **Torrey's sensitive topics and the crisis themes.** Torrey's "Tier
    D" topics, and every theme about despair, suicide, grief and the
    like, take no new links until you have approved that theme's card by
    name. Recommended: yes.
16. **The name users may see** for this programme's links (shown beside
    the credited source). Recommended: "Reviewed connection"; yours to
    word.

Decided in the plan, reversible on your word: the unit of record is a
passage, not a single verse; the 16 single-passage themes take no new
links; a passage held as disputed stays unshipped until you rule; levels
and pass marks are left unset until the pilot and you set them.

## For auditors

- Build the test database:
  `npm ci && npm run build:engine && npm run build:fixture --workspace pipeline`.
  Every measurement and its command is in `RESEARCH.md`; scripts are in
  `evidence/` and run with `node_modules/.bin/tsx` or `python3`.
- `CRITIC-LEDGER.md` lists every defect raised in internal review, its
  severity, and what was done. Round 1 raised about 110 and round 2 about
  70; this draft answers round 2 and has not been re-reviewed. Each item's
  "Open after round 2" note quotes its critic.
- Three mechanisms are UNSIMULATED and most need an outside eye: the
  engine rule protecting hand-chosen order (Items 1, 8), the corrected
  lift rule (Item 7), the exact-word index (Item 6).
- The claims most worth attacking: the four-step grade path is
  reproducible (Item 1); the ten rules catch misuse without demoting
  gospel passages (Item 2); no literal quotation moves down (Item 7); a
  wrong record cannot ship past the machine gate and the outside check
  (Items 5, 8); every printed word finds its verses (Item 6); hand-set
  links are never outranked (Items 1, 8).
