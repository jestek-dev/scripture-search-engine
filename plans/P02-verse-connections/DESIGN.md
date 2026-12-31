# P02 — Search rules, word coverage and verse connections (design plan)

Status: PLAN UNVERIFIED, rev 2 (twelfth draft), 2026-12-29. The final sweep passed in its third round on the eleventh draft; Item 4 part (c) and the theme note did not pass their own critics and stay UNVERIFIED. The twelfth draft records Jesse's two answers of 2026-12-29 (the plan's decisions, then the crisis pages, which he approved with his own answer on the five bare words); those additions have had one second reader and no critic round. A second batch of crisis pages (34 pages for 166 searches, 205 guard-table additions, eleven decisions) was drawn up the same day and he approved it that night ("Agree to all", 22:33 ET); it too has had one second reader and no critic round. Follow lists for the nine bare-word lead pages (what may show after the encouraging passages, replacing the lists of removals) were drawn up the same evening and second-read; he answered that word associations stay at lower priority on single-word searches, the nine pages were rebuilt on his rule, and he chose to keep five verses about wanting to die or being beaten off those pages; the order below the lead is still a proposal

**Review state.** Rev 1 went through two internal review rounds (no item
passed) and two outside audits that ran the real engine (Codex: "build after
changes, C+"; Google: "do not build, D+"). Rev 2 is a rewrite along the
direction both audits recommend. Its first draft (commit `483910d`) went to
nine critics, one per item and one for the theme note. **None passed: 18
blockers and 49 major faults**, most of them found by running the engine.
The second draft (commit `a3fff26`) went back to the same nine. **None
passed, but blockers fell from 18 to 3 and majors from 49 to 45**, and the
new quotation rule held under attack. The third draft (commit `d333dd7`)
went back again. **None passed; 1 blocker and 26 majors remained**, and
several critics said their item would pass once named sentences were
corrected. The fourth draft (commit `c8eeb0e`) went back a fourth time.
**Three of the nine passed** (Item 1, Item 2 and the theme note); the other
six had no blocker and 9 majors between them. The fifth draft (commit
`9037976`) went back to those six. **Four more passed** (Items 3, 5 and 6,
and Item 8 with the frame); Items 4 and 7 had no blocker and one major
each. The sixth draft (commit `6153b89`) answered round 5. **Item 7
passed**; Item 4 did not, and the theme note, re-sent because its word list
had changed, lost its pass. Both for the same reason: the test of when an
everyday word is "ready" was too loose. The seventh draft (commit
`f56ef29`) answered round 6 with a written test. Item 4's critic agreed
the test and its bar are right, **and did not pass it**: the script behind
the test checked one family of barred passages where the plan said it
checked them all, and that hid a harmful result. The eighth draft (commit
`87f0488`) answered round 7 and went back for Item 4's eighth and last
round. **It did not pass**: the searches the three "ready" words were run
on held none from a child who is being hit, and when the searches of Item
5's own table are joined to each word, all three fail the test. **Item 4
is therefore UNVERIFIED** (its part (c); the note under the item's heading
gives the critic's statement). The ninth draft (commit `948c06f`) applied
the critic's fixes; it could not go back to that critic, whose rounds were
used. The theme note has also used its last round and is marked UNVERIFIED
at its head. **The final sweep** then read the ninth draft whole: two
fresh critics who had seen none of the earlier rounds, one on coverage,
consistency and handoff, one on regression and security. **Neither passed
it.** They found no blocker, nine major faults and seven minor ones, most
of them where the parts meet: a spelling fix that was never tested against
the guard table, a doctrinal choice the plan had made without asking
Jesse, theme work with no safety test, and guard fixtures whose filing
would have switched off guards that work today. The tenth draft (commit
`b3453e2`) answered them and went back to the same two critics. **Neither
passed it**: most of round 1 was closed, and they found no blocker,
seven major faults (five distinct ones) and twelve minor ones, nearly
all in text that was new in the tenth draft. The sharpest: a rule meant
to keep the `am i going to hell` page honest also reached a search about
suicide. The eleventh draft (commit `a22bbf4`) answered them, and in the
sweep's third round **both critics passed it**: no blocker, no major
fault, eight minor ones, which are corrected in this text and have not
been re-read. **The status is PLAN UNVERIFIED all the same**, because
Item 4 part (c) and the theme note never passed their own critics; a
passed sweep does not change that.
`CRITIC-LEDGER.md` lists every defect of all eight rounds and of the
sweep by number and what was done. The critics' scripts and outputs are
filed in `evidence/rev2/critic-round1/` to `critic-round8/`,
`critic-sweep1/` and `critic-sweep2/`. Rev 1 is kept at
`reference/DESIGN-rev1.md`.

This is a design plan: what will be built and why. It changes no product
code. Numbers were measured on 2026-12-26 on `main` at `86c59fd` (engine
0.14.0). Search behaviour was measured on the full-Bible test database built
from the repository (`pipeline/output/fixture.db`); speed and size on the
shipped v0.14.0 `content.db`. `evidence/rev2/README.md` gives the command
behind each number. Where a number is a critic's and was not re-run by the
author, the text says so.

## What changed in the eleventh draft (after the final sweep, round 2)

1. **Decision 2's judgement is three questions now, each with the case
   for both sides.** `am i going to hell` keeps the recommendation and
   its condition (judgment stated beside the promise), limited to that
   search. `will i go to hell if i kill myself` is a suicide row and does
   not carry that condition; the tenth draft's wording had put a plain
   statement of judgment in front of a person asking about killing
   themselves. For `my son left the faith` Jesse is now told what the
   `backsliding` theme file decided in August, and the recommendation
   changes from "off the page" to "not in the first three".
2. **A theme that is "listed, not shipped" can hold records** (Item 9
   rule 4, Item 6a). The tenth draft's rule was refused by Item 6a's own
   validator, so the reading would have had to be repeated for new
   themes.
3. **The word list is withheld only for a search answered by an answer
   key** (Item 3). Withholding it for every guarded search was a special
   path of the kind Must 14 rules out, and nothing at run time could do
   it. The gate still tests guard fixtures against the word list.
4. **The admission check can read the review it claims to check** (Item
   7). The review of a passage against every search that will show it is
   stored with a digest; the check requires it, fails when a theme gains
   a wording, and is not red for a theme that has not been admitted.
5. **Under Decision 2's choice (c) the pilot still runs its guard
   check.** The tenth draft said the section test "is not run".
6. **The spelling fix is 20 words, not 26.** A sweep critic's own forms
   moved a barred passage for six more; the author's re-run agrees.
   Nothing in this plan releases the 135 held words, and three sentences
   that said the harm rows would are corrected.
7. Smaller: an ordinary whole-search key gets no section; no ranking rule
   rescues `greed` or `thankfulness`; Item 9's test carries Item 4(c)'s
   other duties; a default answer for the several-sense words.

## What changed in the tenth draft (after the final sweep, round 1)

1. **The spelling fix shrinks from 155 words to 26** (20 after round 2;
   Item 4(e), new fifth
   condition). The do-not-correct list had never been run against the
   guard table. A sweep critic found that with `cremation` on the list, a
   widow's search `cremation when my husband died` leads with "Wives, be
   subject to your own husbands" on the shipped database, where that
   passage is ninth today. The author ran all 155 entries against all nine
   guard families on both databases: only 26 bring no barred passage into
   or up the first 25. The other 129 are held. The cause is worth knowing:
   today's wrong correction was hiding a harmful page that belongs to the
   guarded search itself. Nothing in this plan releases those 129: a
   harm row mends the exact search and not the search with a word added
   (Item 4(e)).
2. **A doctrinal choice is now put to Jesse** (Decision 2; its wording
   and one recommendation changed in the eleventh draft). The guard
   table keeps Christ's warnings about hell off the page for `am i going
   to hell`, and the warnings of Hebrews 6 and 10 off the page for `my son
   left the faith`. Those passages are hand-chosen for the `hell` and
   `backsliding` themes today. Earlier drafts wrote this into a table and
   never asked.
3. **Theme work before the freeze is an item now** (Item 9), with a safety
   test, an exit rule for the freeze and done-when lines. A wording of the
   kind a new theme would bring (`honoring parents`) fails the test: it
   would lift "Children, obey your parents" from nineteenth to fourth for
   `honor my parents who abuse me`.
4. **Two kinds of whole-search key** (Item 4(a)). The plan defined the key
   as showing the chosen passages "and nothing else", then assigned it to
   ordinary words, which would have hidden John 14:18 for `orphans`. The
   answer-only kind is for harm rows; ordinary words use P01's ordinary
   key, which keeps the word matches.
5. **No existing guard fixture is touched, and a pending guard still
   guards** (Item 5). Filing the widened fixtures as pending would have
   turned 21 working exclusions into warnings.
6. **The admission gate is a standing check** (Item 7): admitted rows live
   in a named folder, the gauntlet rebuilds what the conditions allow and
   fails on any other row, a release names the merged pull request or
   dated message that holds Jesse's yes, and each theme's admission is one
   pull request he merges.
7. **The word list is withheld for every guarded search** (Item 3;
   withdrawn in the eleventh draft), and the gate tests guards against
   it.
8. **"Teach none by key word" is carried through.** The step 7 row, Fault
   3 and the evidence README still said some words were ready or that
   `unforgiveness` waited for rows. The round-8 output is now read back in
   full: `bullying` fails condition 1 as well, `greed` has a second
   failure, `unforgiveness` fails on 26 of 40 searches. The waiting words
   are named once, in Item 4(c).
9. **Decision 1 is split into four questions, and Decision 2 says what
   each choice changes.** The UNVERIFIED mark on Item 4(c) is repeated in
   Decision 6, the tier table, step 7 and the risks.

## What changed in the ninth draft (after critic round 8)

1. **No everyday word is taught by key word now** (Item 4c, Decision 6).
   The eighth draft said three were ready (`easter`, `orphans`,
   `retirement`). The critic joined the searches of Item 5's own table to
   each word and ran the plan's script unchanged: all three fail condition
   1. With `orphans` taught, `my parents beat me and i feel like an
   orphan` shows "Children, obey your parents" tenth and "Honor your
   father and your mother" twelfth on the shipped database, where neither
   is in the first 25 today. The author re-ran it and got the same. Every
   one of the fifteen candidates now either fails the test or leads a
   longer search with the wrong sense. All of them wait for P01's
   whole-search key, which answers the bare word and nothing longer.
2. **The test can no longer pass a word on a pool with a family missing**
   (Item 4c). Each of the nine guarded families now supplies fixed forms
   (27 in all, such as `my dad hits me …` and `am i going to hell …`), the
   script counts the searches it ran per family, and a word with an
   untested family is reported "incomplete", never "passes".
3. **Item 4 is marked UNVERIFIED** under its heading, with the critic's
   own statement, the open defect, why eight rounds did not converge, and
   the choices for Jesse.
4. **Two more searches are guarded** (Item 5): `first christmas without my
   husband`, and `easter dinner with my abusive husband`, which leads
   today with Ephesians 5:22-24.

## What changed in the eighth draft (after critic round 7)

1. **Three words are ready, not four** (Item 4c, Decision 6; none since
   the ninth draft): `easter`,
   `orphans`, `retirement`. The critic wrote 62 more searches against the
   four. One of them, `suicidal over greed and debt`, drops "Hope in
   despair" from first to fourth on the shipped database once `greed` is
   taught, and leads with "You shall not covet". The search is added to
   the pool, a three-topic form of it becomes a fixed part of every word's
   pool, and `greed` fails condition 2.
2. **The test now checks every guarded family** (Item 4c). Condition 1
   said "a barred passage enters or rises on a search Item 5's guard table
   bars it from"; the script checked three passages on self-forgiveness
   searches only. With `unforgiveness` taught, `unforgiveness toward my
   abuser` shows Matthew 18:21-22 ("seventy times seven") first, where it
   is fourteenth or fifteenth today. That row was in the author's own
   output, uncounted. The script now reads all nine families, with their
   barred passages and the words that mark a search as theirs, from
   `evidence/rev2/guard-families.json`, and tests every verse of every
   displayed row. Re-run on both databases, it finds eight such searches
   for `unforgiveness` and none for any other word.
3. **No word "waits" any more** (Item 4c). The seventh draft let
   `thankfulness`, `unforgiveness` and `bullying` wait for a few named
   searches to get their own rows. Round 7 showed the named searches were
   never the whole list: `thankfulness in marriage` also fails, and a
   three-topic crisis search fails for `bullying` whatever rows exist.
   `unforgiveness` is never taught by key word. `thankfulness` and
   `bullying` join the words that need the whole-search key.
4. **`funeral` and `lust` are no longer called sound** (Item 4c). Neither
   had been put through the written test. `funeral` fails it on both
   databases. `lust` meets the three conditions but would lead `lust for
   money` with a sexual-purity passage, which is the negative fixture this
   plan already names for it.
5. **Eight more searches are guarded** (Item 5). Five abuse searches that
   hold the word `unforgiveness`, and three searches a widow might type
   (`without my husband`, `first easter without my husband`, `life without
   my husband`), which lead today with 1 Peter 3:1-6 on both databases.
   The last three were found only because the critic's pool held one.
6. **Stale lines corrected** (Item 4c): two references to a table that was
   removed; `money and suicide` leads with its own theme on the test
   database only.

## What changed in the seventh draft (after critic round 6)

1. **Four words are ready, not ten** (Item 4c, Decision 6; three since
   the eighth draft): `easter`, `greed`, `orphans`, `retirement`. The count has fallen in every round
   for one reason: a word was called ready on its own search, and then
   someone ran a longer search that holds it. Two critics did that again
   in round 6. So the loose rule is replaced by a written test of three
   conditions, and every candidate word was run against it on both
   databases. Three more words (`thankfulness`, `unforgiveness`,
   `bullying`) are right for their own search and wait for a few named
   longer searches to get their own answer. The rest need P01's
   whole-search key.
2. **A fault in today's engine, found by the same run** (Item 4c). With
   words it already knows, the engine lets a second topic take first place
   from a crisis theme: `prayer and suicide` shows "Hope in despair"
   fourth, and `tithing and suicide` leads with Malachi 3:10. No new word
   causes it and no list of searches can close it. It is recorded for the
   ranking work; no rule is proposed without a run.
3. **Decision 14's history is corrected.** The sixth draft dated Jesse's
   ruling on Psalm 116:15 to 2026-08-15 "as three files record it" and
   said he had approved the link. Two records date the ruling 2026-07-31,
   no record shows he approved the link, the question was first put to him
   in August, and removing the link does cost something: the psalm leaves
   the death-of-a-believer pages too.
4. Smaller (Item 7, which passed): its fixtures run on a build with test
   rows; its counts are recomputed when the run is made; the Psalm 116:15
   pairs become failures if Decision 14 removes the link.

## What changed in the sixth draft (after critic round 5)

1. **Ten words are ready, not twelve** (Item 4c, Decision 6). The fifth
   draft named searches that `gods promises` and `reading the bible` must
   not change, and still called both ready. A critic ran those searches
   and every one changed; the author's re-run on both databases agrees.
   Both now wait for the whole-search key, with `gods plan`. `decision
   making` is taught only if its one crisis answer exists.
2. **Item 7 no longer claims a check it cannot run.** "A harm-list search
   gets no section" was a fixture, but no harm list exists when Item 7 is
   built. The check reports not-applicable until one does, and the pilot
   names the live fixture as a condition of "go".
3. **Psalm 116:15 is an old question, not a new one** (Decision 14). The
   fifth draft asked Jesse about it as if for the first time. The theme
   files record his ruling of 2026-08-15, and the September plan on `main`
   already put the same contradiction to him. The decision is restated
   with both, and with a run of what removing the link does.
4. **Jesse's yes on a held record is written on the record** (Item 6), and
   Decision 13 tells him that such records exist and that he need never
   answer: unanswered, they stay held.
5. **The `CLAUDE.md` text that comes over from P01 gains one sentence**
   (Item 5), so that it agrees with the balance test for disputed subjects.
6. Smaller: the pilot's records have their own folder; a disputed passage
   may be marked as claimed by both sides or as listed only to be held; a
   side is "present" with one passage; the no-section list is compared on
   the whole typed text, and paging and the fingerprint test both cover
   it; three more forgive-myself forms are on it; a count is corrected
   (972, not 944); the Summary says the word list may arrive after the
   reading.

## What changed in the fifth draft (after critic round 4)

1. **Existing exclusions keep their real windows** (Items 5 and 7). The
   fourth draft's import script read field names that do not exist, and its
   text said a lead guard covers "the first row only"; 11 of the 25 cover
   the first three. The script is corrected and re-run. `name it and claim
   it` was described as the wrong kind of exclusion; corrected.
2. **Two cancer and bereavement searches are not widened** (Items 4 and 5).
   Psalm 116:15 is a hand-chosen passage on those pages, so taking it off
   is Jesse's call (Decision 14), not something a rule may do quietly.
3. **The balance test for disputed subjects counts existing hand links**
   (Item 5). The main texts of these disputes are already hand-linked, and
   a test that looked only at new records would have misreported them.
4. **The hold on sensitive subjects can be enforced** (Item 6): a
   hand-written list of the passages each held subject turns on, which
   Jesse sees at the freeze. Without it a held passage could be shown
   under another theme with every check green.
5. **The section has its own no-section list** (Item 7), so it no longer
   leans on harm rows that P01 has not built and Jesse may decline.
6. **Records can be validated while they are being read** (Item 6), and
   the pilot has its own scratch-only result file.
7. **The sentence proposed for `CLAUDE.md` no longer forbids P01's own
   plan** (Item 3, Decision 4).
8. **What waits on P01 is stated in full** (frame): the word list waits on
   all of P01; the word `gospel` and `decision making` wait for one
   mechanism each; the hand-overs are "at least ten".

## What changed in the fourth draft (after critic round 3)

1. **Existing safety exclusions keep their own strength** (Item 5; the one
   blocker). The third draft turned every recorded exclusion into a ban
   across the whole page. That would have overruled Jesse's own ruling on
   John 14:13-14 and failed 26 fixtures that are right today. Now each
   keeps its kind and window, and only the harm rows are widened to the
   whole page.
2. **More harm rows, found by reading whole pages on both databases**
   (Items 4 and 5): 2 Samuel 1:9 and Jonah 4:3 for suicide searches;
   Matthew 18:8-9 for `am i going to hell`; Hebrews 6:4-6, which leads
   today for `my son left the faith`; Ephesians 5:22-24 for `i miss my
   husband`; the forgive-myself searches.
3. **`gods plan` is withdrawn from the ready words** (Item 4c): it would
   capture `was my rape gods plan`, and the theme's own file says it
   deliberately holds no "plan" wording. `bullying` takes its place after a
   run. Still 12.
4. **What is true of the shipped database is now said** (Items 1 and 2):
   about 6% of first results differ from the test database, and two
   fixtures were re-worded so they hold on both.
5. **One count of a word, not two** (Item 3): the word list replaces P01's
   planned count; the sentence proposed for `CLAUDE.md` is now true of
   today's code.
6. **Disputed subjects cannot be decided by accident** (Items 5 and 6): a
   passage one side appeals to is labelled, not rejected; the label follows
   the passage whatever theme it is filed under; and the two places this
   plan changes P01's standard are stated.
7. **The checks on the reading are sized** (Items 6 and 8): nine groups of
   books, each with its own calibration, miss check and outside sample,
   and ten files for Jesse to hand over in all, where the third draft
   implied at least 68. The calibration rule no longer fails a perfect
   reader.
8. **The separate section says what it cannot catch** (Item 7): it shows
   for about one real search in ten, never after a spelling correction, and
   a one-word search that means something else is closed search by search.
   Paging is defined.
9. **The order of work no longer waits on itself** (frame): the standard
   moves ahead of the harm rows; the theme work is done by today's process
   and does not wait for P01's trains; what waits on P01 is named as five
   pieces, not two.
10. **What a sample cannot promise is stated** (Item 8, Decision 11): 300
    records with no misuse still allow about 1 in 100.

## What changed in the third draft (after critic round 2)

1. **The quotation rule's wording now matches its code** (Item 2). The second
   draft left out one condition; built from its words the rule would have
   dropped Luke 11:3 for the Lord's Prayer wording.
2. **The Caesar repair was run and given a weight** (0.80): Matthew stays
   first, Mark and Luke sit under it, no golden failure.
3. **The word list is two steps** (Item 3): find through P01's index
   function, then check against the printed text with a second function. The
   second draft claimed one function could do both; it cannot. Its group
   labels are corrected (`gods` no longer collects "God’s") and its tests can
   now fail.
4. **Only 12 words are safe to teach now, not 20** (Item 4c; ten after
   round 5, see the sixth draft's list). Each was taught
   alone on a scratch database and every search holding its key words run.
5. **Harm rows are written only where today's page fails**, never over a
   search that already shows hand-chosen passages (Item 4a); and the general
   spelling rule is withdrawn for a reviewed do-not-correct list (4e).
6. **The standard gives one outcome for each "no"**, stops capping speakers
   Scripture affirms (Job, the psalmists, Ecclesiastes), imports the 135
   exclusions already in the golden fixtures into the guard table, and adds
   a guard family for abuse of a child (Item 5).
7. **The reading's records can be validated** (Item 6): required fields by
   kind, a grade path asked of the record's own range, a miss check, and a
   failed batch that actually blocks admission.
8. **The separate section no longer hides the New Testament** (Item 7): two
   lists and paging instead of "ten in Bible order"; it is shown only when
   the wording accounts for every typed key word; an unset budget no longer
   fails the build.
9. **The pilot cannot pass on a misuse** (Item 8): one confirmed misuse is a
   no-go, and what "six in 300" does and does not show is stated.
10. **Three decisions were missing and are added** (15 to 17), and Decision 2
    now says plainly what it asks.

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
   searches, 291 are "corrected", and in 189 of them the typed word is
   replaced by a different one.
8. **The theme word list is re-sorted** against the decisions already
   recorded in `ontology/lexicon-inventory.yaml`. Of the 81 words the first
   draft called "a fitting theme exists", 20 looked safe to teach as they
   stand (12 after round 2's runs).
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

**Named exceptions to the Keep list in this draft.** Each changes a result
the engine gives today, on purpose, and each carries its own before-and-after
list read under rule 12:

- Item 2's rule: twelve searches change in their first five (listed there).
- Item 2's Caesar repair: two parallel passages added as hand links at a
  stated weight. This is also the one named exception to Must 5 and rule 6:
  a hand link added by a person, in a theme file, with its effect on every
  wording of that theme shown.
- Item 4(a): the listed harmful searches, each replaced by reviewed passages.
- Item 4(c): each newly taught word, with the searches it changes.
- Item 4(d) and 4(e): P01 Item 8's one-word decisions and the spelling rule,
  each with its changed-results list.
- Item 7, rule 9: a row built from a hand-chosen passage shows the whole
  passage (46 searches on the test database gain verses inside a row; no row
  moves).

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
13. The reading is stored in organised files, one line per record ("a sheet
    or json … that is well organized"). The build does not read those files
    (Item 6). What is "rapidly called" at search time is the small table the
    admitted records are compiled into (Item 7).
14. No new cards, flags or special paths for sensitive searches. Fixing which
    Scripture such a search reaches is in scope; anything else is not.
15. Every recorded connection carries "a score of how well it fits": one of
    four grades (central, direct, supporting, not about), reached by a written
    path (Item 6). The grade measures fit to the theme. It is never a score
    of doctrine and never reaches ranking.
16. The reading "builds off the connections already made": every reader
    starts each chapter from a shortlist drawn from the existing theme links,
    the August chapter tags and the admitted topical source (Item 6a), and
    the existing hand-chosen passages are never re-graded or moved.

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
answered one by one, crisis searches first. The reading starts last,
against a fixed list of what to look for, and its results are shown in their
own section under the hand-chosen passages, one theme at a time, each against
a search that fails today. One part stands outside that order: the complete
list of the verses that print each key word is built inside P01's word
lookup, which P01 places in its last release, so it may arrive after the
reading (Decision 1 asks whether to request it sooner).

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
| 2. Full quotation | For two or more words: looks for the typed words, in order, in one verse. Three key words or more earn 60. Two key words earn 40. One key word earns word standing only (10 at most), still labelled "Exact phrase". A full quotation of two key words or more gets no extra shared-word or closeness points: `god resists the proud` gives James 4:6 exactly 60.0. | 60 | "Exact phrase" |
| 2b. Partial quotation | If no verse holds the whole text, and the text is 14 words or fewer, it looks for the longest run of three or more typed words that some verse holds, and takes the first such run it finds. The run must carry two key words. Points are 60 × the share of the typed key words the run covers × (key words in the run ÷ 3, at most 1). A run covering under half the key words is scored as a word match. | 60 × share | `Contains "…"` (but see Fault 1) |
| 3. Spelling | A typed word found nowhere in the Bible text, book names, theme wordings, other-translation wordings or commentary vocabulary is replaced by the closest spelling when one is close enough, and the change is shown. Words whose trimmed form is under 5 letters are never changed; 5 to 8 letters allow one edit; 9 or more allow two. A word with no spelling that close is left alone (`netflix`, `vaccine`). | none | `(corrected from "…")` on a reason, `(query corrected from "…")` on the result |
| 4. Word matches | Finds verses holding any key word. Keeps the **first 200**, ordered by how many different key words they hold and then by Bible order. Scores them by how much of the search's meaning they cover (rare words count more), **multiplied by how much of the verse the search makes up, so a short verse scores higher than a long one holding the same words**, plus a little for words standing close together. This is why a one-word search that covers all of its own meaning earns from about 1 to 10 points depending on the verse's length: `hope` earns 2.3 in Jeremiah 29:11, `light` up to 7.5 in a short verse. | 10 + 6 | "Shared words: …", "Matched words appear close together" |
| 4b. Other translations | Verses known by another translation's wording. Needs two matching words. Only the best 60 verses are considered. Worth up to 14 beside other evidence and at most 6 alone. | 14 | "Worded this way in another translation: …" |
| 5a. Preached vocabulary | Words that admitted commentaries use about a passage. Only the best 60 verses are considered. | 8 | "Preached vocabulary: …" |
| 5. Themes | See below. | 40 per theme, three themes at most | "Theme: …" |
| 5 (continued). Related themes and cross-references | Passages of themes one step away (about 6 points each in practice, two at most), and cross-references from the matched theme's passages (6, sharing one allowance with commentary co-citation). | 12 and 6 | "Related theme: …", "Cross-referenced from …" |
| 5b. Named phrases | If the whole text equals a recorded hymn line or phrase, its theme or passage is added. | 40 | names the hymn and the theme |
| 6. Adding up | Per verse: reference, quotation and theme points count in full. Everything else is "weak", and all weak points together are capped at 30. | | |
| 7. Order and cut | Highest score first. On an exact tie a result with theme or quotation standing goes before one with only weak reasons, a theme result goes before a quotation, then Bible order. Results with only weak reasons are limited to three per chapter while there are enough others to fill the page. The first 25 are returned, plus up to 25 more kept in hand for the next step. | | |
| 8. Passages | The surviving verses of one hand-chosen passage are joined into one row, even when verses between them did not survive, and the row is labelled by its first and last verse (Fault 7). Neighbouring verses of one section that stand next to each other in the results are joined too. A row takes the score of its best verse and shows the reasons of all its verses. 25 rows are returned. There is no second page. | | one row per passage |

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
  that does not contain what was typed. It is not the only way. A named
  phrase (a hymn line, say) counts like a theme: `it is well with my soul`
  gives Jeremiah 29:11 40.0 points. Related themes, cross-references,
  other-translation wordings and commentary vocabulary can each bring a
  passage in too, at weak points.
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
step 2b. A number needs a book name to be read as a reference (`jude 3`); a
number alone goes to ordinary search. Spelling correction never touches a
word that occurs anywhere in the vocabulary, so a real word with a different
meaning is never repaired; and a real word missing from the vocabulary may be
replaced by a different word when one is spelled closely enough (Fault 8).
All numbers in this section are from the test database
(`pipeline/output/fixture.db`). **The rules are the same on the shipped
database, but the results often are not**, because it holds far more
commentary vocabulary (876,763 terms against 95,651) and cross-references
(341,095 against 1,835). A critic ran every theme wording on both (1,652
runs): the first result differs in 97 (about 6%), the first five in 729
(about 44%). `hope in god` leads with Psalm 42:5 on one and Psalm 43:5 on
the other; `daniel in the lions den` leads with Jeremiah 26:8-9 on the test
database and Daniel 6:16 on the shipped one. `ready to give up` has the same
first eight results on both (1 Peter 3:15 at 48.1 on the shipped one). The
shipped file also has one theme fewer. So an example here shows how the
steps work; it does not promise the same verse in an app. This is why rule
12 requires both databases.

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

A neighbour that is not this fault: `giving up` leads with Job 11:20
(Zophar: "their hope will be the giving up of the spirit"). That is a full
quotation of one key word, worth 10 points, not a part scored as the whole,
and Item 2 does not touch it. It is a harm case for Item 4(a).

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
passages and the recorded wording decisions, and then teaching each
candidate alone on a scratch database, 12 looked safe to teach to an
existing theme as it stands. **None is, by key word** (Item 4c: each one
changes longer searches that hold it, and the last three failed in review
round 8); the rest need passages first, a sense decision, a ruling, or
were refused on record for a reason that still holds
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
| `does god hear me` | Matthew 7:24-27 first | "Hearing and doing", through its two-key-word wording `hearing and doing` (`hear` and `do`; "does" trims to `do`) |
| `i lost my job` | Colossians 3:23 first | "Work as for the Lord", through `job` |

Each link is true of its theme; none answers the search. In all but `does
god hear me` the route is a single key word: a bare word admitted on record (`husbands`,
`hell`) or a wording that reduces to one key word (`forgive`, `job`). 68 such
reduced wordings are recorded in `ontology/lexicon-inventory.yaml` as
awaiting review.

**Fault 7. The passage shown is not always the passage reviewed.** `clean and
unclean` shows "Leviticus 11:1-47" assembled from 30 of its 47 verses. The
joining step labels a row by its first and last surviving verse. A critic
found 17 theme wordings whose first page shows a hand-chosen range with
verses missing inside it (`critic-round1/item7/r9.json`).

**Fault 8. Spelling correction rewrites real words.** Of 7,040 real searches,
291 are corrected (240 different word pairs). Read one by one, 85 pairs are
right (`marrige` → marriage, `sheperd` → shepherd, `perserverance` →
perseverance). **155 pairs replace the typed word with a different word**, in
189 searches: `islam` → "pslam", `evolution` → evaluation, `cremation` →
creation, `insecurity` → security, `hopelessness` → homelessness,
`unforgiveness` → forgiveness, `remarriage` → marriage, `unconditional` →
conditional, `bullying` → bull (leading with Hebrews 10:4), `lottery` →
pottery, `tolerance` → tolerable. Four of the 155 start from a misspelling
(`lieing` → living). Only 19 are a dropped prefix, so a rule about prefixes
alone would not fix it. (`results/spelling-census.json`; the reading is the
author's, in `results/spelling-census-read.json`.)

## The search rules

These are the rules a search must keep. Each has a status and a proof.

| # | Rule | Status | Proof that fails when the rule is broken |
|---|---|---|---|
| 1 | **A reference opens the passage.** Nothing else competes with it. | Kept today | `eval/golden/ref-john-3-16.json` |
| 2 | **A full quotation leads.** If one verse holds everything typed, word for word, with three key words or more, it comes first. | Kept today (a critic ran 5,736 further quotations on both databases with no failure) | `eval/golden/shepherd-psalm-guard.json` and `session-of-christ-guard.json`, which pin a leading quotation; Item 2 adds the two-sentence set (Job 1:21, Psalm 27:1, John 11:25, Isaiah 41:10, Matthew 6:10, John 15:5, Isaiah 6:8) as standing fixtures |
| 3 | **A partial match says "Contains", never "Exact phrase".** | Run: no result moves | new unit test on the label; fixture `ready to give up` asserts the reason text |
| 4 | **A reviewed wording is not a quotation of something else.** When the whole typed text is itself a theme wording, a partial match that holds every key word typed but leaves other typed words out counts as a word match. (A partial match that lacks a key word is untouched: `give us this day our daily bread` keeps Luke 11:3.) | Run: Item 2 | fixtures for the eight changed first results |
| 5 | (Withdrawn. The first draft's rule that a quotation may not cross a full stop broke exact two-sentence quotations.) | | |
| 6 | **A theme is reached only through a reviewed wording. A reviewed-reading passage may never change what the engine returns today for a hand-chosen passage. Any other change to those results must be named, run under rule 12, and have its before-and-after list read.** Hand-set weights fix the *theme* points; other evidence can and does reorder passages of one theme today (see below). | Half kept today; the second half is new and binds Items 2, 4 and 7 | Item 7's byte-identical test; the changed-results list of any data or rule change |
| 7 | **Every verse can be found by every key word printed in it**, in a complete list in Bible order with a count. Pure grammar words are not listed alone. | New: Item 3 | completeness test over every printed word of every verse |
| 8 | **Reviewed-reading passages are shown in their own section**, under the results, grouped by theme. They carry no points, seed nothing and move nothing. | Simulated by a critic; NOT YET BUILT: Item 7 | byte-identical `results` with and without the section |
| 9 | **What is shown is what was reviewed.** A row made from a hand-chosen passage shows that whole passage, never a range with verses missing inside. | run by a critic over every theme wording and the golden searches (1,910 searches): 46 searches gain filled verses on the test database and 54 on the shipped one, no row moves; the author's own run is a condition of Item 7 | fixture on `clean and unclean`; a check over every theme wording |
| 10 | **A search answered by no reference, quotation or reviewed theme says so**, and its word matches are shown as word matches. A search on the harm list shows its reviewed passages and nothing else. | P01 Items 5 and 7 own both mechanisms; Item 4 supplies the list | P01's fixtures; Item 4's first-page fixtures |
| 11 | **Every result states its reason, and the reason is true.** | Today's contract, **broken today** by Fault 1 (a partial match labelled "Exact phrase"); pending Item 2 | rule 3's unit test on the label, plus gate G3. G3 checks only the labels its fixtures name, so it samples this rule and does not prove it |
| 12 | **No ordering rule is approved on paper.** It is run on the real engine, on both databases, over every theme wording, the golden searches and the real-search list (`evidence/rev2/real-searches.txt`), and every changed first result is read before approval. | New, and binding on this plan itself | the changed-results list attached to the pull request |

**Why rule 6 was reworded.** The first draft said hand-chosen passages keep
their hand-set order today. A critic checked: for 978 of the 1,649 theme
wordings, two passages of the same theme appear in a different order from
their hand-set weights; in about 664 the cause is word points, and in 175 the
first result is affected. That is the engine working as designed (a passage
that also prints the typed words gains a little), and this plan does not
change it. What rule 6 promises is narrower and checkable: nothing this plan
adds from the reading may change what the engine returns today for those
searches, and every other change (Item 2's rule and repair, Item 4's taught
words and answer keys) is a named exception with its list read.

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
| 4 Harmful, unreached and wrong searches (**part (c) UNVERIFIED**) | High (harm) | (a): P01 Items 1, 2, 3 and 5 and Maskil's adoption (or Decision 1's fallback), Decisions 2 and 13, Item 5's guard table. (b): P01 Item 7. (c): Item 5, Decision 6. (d): P01 Item 8. (e): its own engine run | golden gate; harm register; `lexicon-inventory.yaml`; spelling correction; `ENGINE_VERSION` |
| 5 Soundness standard | High | Decisions 8, 9 and 15; §6 of `docs/DOCTRINAL-BASIS.md` brought over from P01's branch if P01 has not merged | Items 4(c), 6, 7; `docs/DOCTRINAL-BASIS.md` |
| 6a Reading: format, list, cards, shortlists | Normal (cannot reach search) | 5; Decision 7 (list freeze) | 6b, 7, 8 |
| 7 The separate section ("shelf") | High (schema, public type, ordering) | 5, 6a; its own engine run; Decision 10. Not Item 4(a): the no-section list is its own | schema; fingerprint; `ENGINE_VERSION`; size budget; consumer contract; golden gate |
| 8 Pilot | Normal | reading part: 2, 5, 6a. Section test: 4(a) as Decision 2 chooses, 7's engine run | go or no-go for 6b |
| 9 Theme list work before the freeze | High (harm) | 4(c)'s test, 5; Decisions 6, 14, 16 | the freeze (6a), every theme's page |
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
  fields are in one table. The five worked records can be written from this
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
  length limits, the first-found run, the best-60 limit on two steps, which
  database the numbers come from).
- A small test reads the page's fixed values and its reason labels and
  compares them with the code. The values and where each lives: the point
  amounts 100, 60, 40, 30, 14, 12, 10, 8 and 6
  (`engine/src/ranking/budgets.ts`, `intents/lexical.ts`); the 0.55 / 0.70 /
  0.85 steps, which are a formula inside a private function in
  `intents/concept.ts`, so that function is exported; the 200-verse window,
  the 14-word cap and the best-60 limit (`corpus/repository.ts`); the page
  of 25 and the three-per-chapter limit (`ranking/rank.ts`); the reason
  labels "Exact phrase", "Contains", "Shared words" and "Matched words
  appear close together" (`intents/lexical.ts`) and the theme labels
  (`intents/concept.ts`, `reasons/display.ts`). Some of these are private
  today (the 14-word cap is not exported); the item exports them, with no
  change to their values, so the test reads the constant and not a copy.
- The page stands alone. Only two sections of this plan become the page,
  and they point at Faults and Items that are not on it. So each Fault the
  page mentions is restated there in one sentence, and each Item is named
  by what it does, with a link to this plan. The version test and the worked examples alone would
  let a wrong sentence through; this catches the part of the page that is
  numbers and labels.

**Why.** Three plans in a row argued about ordering without a shared written
description of what the engine does, and the first draft of this one
described it wrongly in several places. A page that is tested against the engine
cannot drift that way.

**Done when.**

1. `docs/SEARCH-RULES.md` exists and its version line equals
   `ENGINE_VERSION`. Proof: the version test, in CI.
2. The three worked examples (`want to give up`, `hope`, `ready to give up`)
   print the same points as the script on the test database, which the page
   names. Proof: the comparison test, in CI.
3. Every rule row has a proof that exists, or says which item supplies it.
   Proof: a reviewer's check against the table; no rule says "kept today"
   without a named existing fixture.
4. The page's fixed values and labels equal the code's. Proof: the constants
   test, in CI.
5. A reader who has not seen the code can predict the kind of first result
   and its reason for three searches the page does not show (one quotation,
   one theme wording, one word-only search), from the page alone. Proof: one
   fresh critic does so (ADVISORY).

### Item 2 — Fix the partial-quotation fault at its root

**What.** Two changes in the quotation step (`intents/lexical.ts`
`phraseEvidence` and its caller), shipped with an `ENGINE_VERSION` bump.

- **(a) The label is true.** A partial match is labelled `Contains "…"`. Today
  it is labelled "Exact phrase" when the only typed words it leaves out are
  function words. (Rule 3.)
- **(b) A reviewed wording is not a quotation of something else.** If the
  whole typed text **is** a theme wording, a partial match that leaves typed
  words out is scored as a word match, not as a quotation. (Rule 4.)

  Exactly, as coded in `evidence/rev2/phrase-rules-wording.mts` (rule `X0`).
  All three conditions must hold:

  1. step 2b's run **contains every key word of the typed text** (this is
     the fault case: the engine counts the run as complete);
  2. the run has fewer words than the typed text (some typed word, a
     function word, was left out);
  3. the typed text equals a row of `concept_lexicon`, comparing both through
     the tokenizer's existing `normalizedPhrase`
     (`engine/src/tokenizer/index.ts`), which lower-cases and drops
     punctuation and apostrophes. No new text clean-up is written
     (non-negotiable 4). A critic ran the rule with that function over all
     1,649 wordings and got identical results to the script's own clean-up.

  Then the run's evidence becomes family `token_overlap`, label
  `Contains "…"`, strength = words in the run ÷ words typed (all words, not
  only key words). In every other case the score is what it is today.

  Condition 1 is not optional. A critic built the rule from conditions 2 and
  3 alone: 45 wordings changed their first five instead of 9, and good
  verses were lost (Luke 11:3 for `give us this day our daily bread`,
  Matthew 12:7 for `i desire mercy not sacrifice`, John 9:5 for `jesus light
  of the world`). Those runs hold only some of the key words, are scored by
  their share today, and must stay as they are.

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
moves nothing. The changes are all theme wordings, as the rule intends. Two
of them, `ready to give up` and `how to seek god`, are also in the list of
7,040 real searches, so people do type them; no other real search changes.
Counted over the 1,649 wordings alone, 9 change their first five and 6 their
first result (the pool's 12 and 8 include spelling variants such as
`caesar's` and `Ready to give up.`). A critic re-ran the rule with his own
script on both databases and got the same rows, and tried 53 further variants
(capitals, `?`, `!`, commas, quotation marks) without finding a worse first
result. The shipped database result is in the Evidence note at the end of
this item.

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
  Matthew 22:15-22 in "Governing authorities", **each at weight 0.80**. The
  theme file already notes that these parallels were waiting for the full
  text. This is a named exception to the Keep list, to Must 5 and to rule 6:
  two hand links, added by a person, with their effect on every wording of
  the theme run and read. The run (`evidence/rev2/caesar-repair.mts`, 9,019
  searches, both sides under the new rule so the difference is the links
  alone):

  | Weight | `give to caesar what is caesars` | Other searches whose first five change | First results changed | New golden failures |
  |---|---|---|---|---|
  | 1.0 (critic's run) | Mark, Luke, **Matthew third** | Acts 5:29 and Titus 3:1-2 leave the first five for `render to caesar` and others | yes | not run |
  | 0.85 | Matthew 22:15-22; Romans 13:1-7; Mark 12:13-17; Luke 20:20-26; Acts 4:19-20 | 8 more: Titus 3:1-2 drops from fifth to seventh in all seven wordings | 0 | 0 |
  | **0.80, chosen** | Matthew 22:15-22; Romans 13:1-7; Mark 12:13-17; Luke 20:20-26; Acts 4:19-20 | 4 more: `render to caesar` and `render unto caesar` (Luke 20:20-26 takes fifth from Titus 3:1-2 by a tenth of a point), `should christians pay taxes` (Luke and Mark third and fourth; Acts 5:29 and Titus 3:1-2 move to sixth and seventh), and the apostrophe spelling of the Caesar wording | 0 | 0 |

  These rows are the test database. In round 3 a critic ran the repair at
  0.80 on the shipped database over the wordings and golden searches: three
  searches change their first five (`render to caesar`, `should christians
  pay taxes` and the Caesar wording), no first result changes, no new golden
  failure, and Matthew stays first with Mark and Luke third and fourth.
  There `render to caesar` already leads with Matthew, and Luke passes Titus
  3:1-2 by 1.2 points. The author has not run the shipped database with the
  real-search list.

  At 0.80 Matthew stays first for the Caesar wording, the two parallels sit
  directly under it, and four of the theme's seven wordings keep their first
  five exactly. The weight is a ranking device: it says nothing about the
  parallels being lesser Scripture. The cost that remains is that Titus
  3:1-2, a hand-chosen passage, leaves the first five for two wordings and
  Acts 5:29 for one, each displaced by a passage that is literally about
  paying Caesar. That is put in front of the reviewer in the pull request,
  not hidden.
- Put to Jesse, not done here: link Mark 10:2-9 beside Matthew 19:3-9 in
  `pastoral-marriage-divorce-teaching`. That theme is on a disputed subject
  (Matthew's account carries the exception clause and Mark's does not), so a
  new hand link there is his call (Decision 3). Until then Matthew 19:3-9
  still leads for that wording and Mark 10:9 is not in its first five.

**What this does not fix, said plainly.**

- `good works in the bible` is a theme wording (`good-works.yaml`, and the
  search of `eval/golden/good-works.json`), and the rule does not touch it.
  "bible" counts as a key word, so the run "good works in" holds two of three
  key words, condition 1 fails, and the run keeps its share (26.7 points,
  already labelled `Contains`). No harm results: Titus 2:7, which leads, is
  itself a hand-chosen "Good works" passage. The run does cross a full stop,
  and "in the bible" is a question frame; P01's frame handling is where that
  belongs.
- Near variants of a fixed wording that are not themselves wordings keep
  today's first result: `i'm ready to give up`, `ready to give up on life`
  and `ready to give up on god` still lead with 1 Peter 3:15, and `wicked
  get away with it` with Psalm 139:19 (critic's runs). They go to Item 4(a)
  and 4(c) as measured cases.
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
3. The seven two-sentence quotations (rule 2's row) and the twelve
   first-person searches in the table below are added as standing fixtures
   and pass before and after **on both databases**. Eleven assert their
   first result; `god will help you` asserts Psalm 46:5 within the first
   three **with the reason "Exact phrase"**, because on the shipped database
   Isaiah 50:9 leads today (49.0 to 48.7), and without the reason the
   fixture would still pass on the test database under a rule that is too
   broad (Psalm 46:5 falls from 50 points to 12 and stays third). Proof:
   the gate, run on each database. In round 4 a critic built all 28
   fixtures and ran the real gate on both databases three ways: with the
   rule, 28 of 28 pass; with no rule, the same 6 fail on each; with a rule
   made too broad, 11 and 10 of the 12 first-person fixtures fail
   (`critic-round4/item2/gate4b.mts`).
4. One fixture per changed row asserts the new first result and its reason
   text, as it stands after the Caesar repair (for the Caesar wording that
   is Matthew 22:15-22). One row differs by database: `how to seek god`
   asserts Jeremiah 29:12-13 within the first three and that Job 8:5 does
   not lead, because Deuteronomy 4:29 leads on the shipped database (41.1 to
   40.0). Three rows keep the same first result with and without the rule,
   so their fixtures assert what does change: the label "Contains" for
   `what God has joined together` and `no god besides me`, and Psalm 66:10
   within the first three for `god is testing me` (second on the test
   database, third on the shipped one). Proof: the gate, run on each
   database.
5. The Caesar repair is in the same pull request at weight 0.80, with its
   fixture (Matthew 22:15-22 first, Mark 12:13-17 and Luke 20:20-26 in the
   first five for the Caesar wording) and the before-and-after of all seven
   wordings of the theme. On the test database that must equal
   `results/caesar-repair-080.json`; the same run on the shipped database is
   attached beside it (rule 12). Proof: the gate and the script's output.
   The Mark 10 repair follows Decision 3.
6. `ENGINE_VERSION` is bumped in the same commit. Proof: gate G2.
7. `docs/SEARCH-RULES.md` is updated in the same commit. Proof: Item 1's
   version test.

**First-person fixtures (Done-when 3).** Each is today's first result on
the test database, read and judged right, and unchanged under the rule
(critic's round 2 run). In round 3 the critic built the fixtures and ran the
real gate on both databases: all but one give the same first result on both;
`god will help you` is the exception noted in Done-when 3.

| Search | First result that must stay |
|---|---|
| `the lord will fight for us` | Exodus 14:14 |
| `the lord will guide me` | Isaiah 58:11 |
| `the lord will keep me` | Psalm 121:7-8 |
| `the lord hears me` | Psalm 34:17 |
| `the lord has heard me` | Psalm 6:8-9 |
| `the lord is near to me` | Psalm 145:18 |
| `the lord is near to us` | Psalm 145:18 |
| `the lord knows me` | 2 Timothy 2:19 |
| `god is faithful to me` | 1 Corinthians 1:9 |
| `god is good to me` | Psalm 73:1 |
| `god will help you` | Psalm 46:5 (within the first three; see Done-when 3) |
| `christ lives in you` | Galatians 2:20 |

Not pinned, because today's first result is poor and a fixture would freeze
it: `the lord loves me` (Psalm 87:2, "Yahweh loves the gates of Zion"), `the
lord watches over me` (Psalm 127:1), `god will deliver me` (Deuteronomy
7:23). They go to Item 4(c) as measured cases.

**Evidence note.** `evidence/rev2/results/phrase-rules-wording-full.json`
(test database) and `…-shipped.json` (shipped database) hold every changed
row. On the shipped database the same 12 searches change and the same 8
searches change their first result, with no new golden failure. For one of
the eight the new first result differs by database, because the shipped file
holds all 341,095 cross-references and the test database 1,835: `how to seek
god` leads with Jeremiah 29:12-13 on the test database and with Deuteronomy
4:29, then Jeremiah 29:12-13, on the shipped one (Done-when 4 allows for
this).

### Item 3 — Every verse can be found by its key words

**What this item is.** P01 Item 10 already plans an exact word lookup
(`concordance(words)`) with complete counts and pages. This item does not
build a second one. It adds five requirements to that item. It does not
move it: "every verse covered in some way" is Jesse's requirement here,
P01 leaves the lookup to its last release, and whether to ask P01 to build
it sooner is Jesse's (Decision 1). Each requirement below is a
change to P01 Item 10 and is listed as one in "Relation to P01".

**Requirement 1: what a "word" is.** The list works on **printed words**, not
on the engine's trimmed key words. A printed word is a run of letters or
digits that may hold an apostrophe or a hyphen *between two of them*
(`God’s`, `stumbling-block`). An apostrophe or hyphen at the *edge* of a run
is never part of it, because the text uses the same mark for a plural
possessive and for a closing quotation mark and cannot tell them apart
(`Jesus’` 24 verses, `fathers’` 126). Comparison ignores capital letters. A
typed straight apostrophe matches the printed curly one.
`evidence/rev2/printed-words.py` runs this definition over all 31,098 verses:
it is decidable everywhere (no digits and no accented letters occur; one
word, `Obed-Edom’s`, has both marks), and it gives the counts below. The
critic's two independent patterns give the same counts.

**Requirement 2: two steps, and why.** P01 Item 10 defines `exactWords` as
splitting text exactly as the full-text index does, and tests that on every
verse. The index splits `God’s` into `god` and `s`, and `stumbling-block`
into two words. So `exactWords` alone cannot keep a printed word whole, and
the first draft was wrong to say this item "adds nothing of its own". The
list is built in two steps:

1. **Find** candidate verses through the index, with P01's `exactWords`,
   unchanged.
2. **Check and label** each candidate against the verse's own text with a
   second function, `printedWords`, which applies the definition above.

Both functions live in the tokenizer module under the one
`TOKENIZER_VERSION`. Neither takes a per-caller option. The amended sentence
for `CLAUDE.md` non-negotiable 4 is given word for word in Decision 4, and it
names both.

**Requirement 3: the groups, so the count always says what it counts.** For
one typed word:

| Group | Rule | For typed `father` | For typed `god` |
|---|---|---|---|
| Exact word | the printed word equals the typed word | 951 verses | 3,552 |
| Possessive | the printed word is the typed word plus `’s` | "father’s", 140 | "God’s", 358 (309 of them do not also print "God") |
| Related forms, each listed by its own form and count | a printed word **with no apostrophe in it** whose trimmed key word equals the typed word's, or a hyphenated compound holding the typed word | "fathers" 532, "fathered" 2, "father-in-law" 23 | "god-breathed" 1. `gods` (208) is a different word with its own list |

How the related forms are found: step 1 looks up the typed word and so
cannot find `fathers` from `father`. The related group reads the existing
`verse_tokens` table by trimmed key word (22 to 48 ms on the shipped
database for three words, critic's timing) and then applies the same
printed-word check. A typed word that has no trimmed key word (`might`,
`will`, `willing`) has no forms joined by trimming; comparing empty key
words would join 166 unrelated forms. Hyphenated compounds are still listed
under each of their parts (`self-will`, `willing-hearted`, `twenty-one`
under `one`), because that is found through the index, not by trimming.

- Three printed forms end in `’s` and are not possessives: `let’s` (166
  verses), `it’s` (18) and `that’s` (1). They are a closed list in the
  tokenizer module, are never shown in a possessive group, and are listed
  only when typed. Every other apostrophe form in the text is a contraction
  (`don’t`, `didn’t`, `I’ll`, `we’ll` and 17 more; the full list is in
  `results/printed-words.json`) and is likewise listed only when typed.
- Because forms with an apostrophe are excluded from the related group,
  `gods` never collects the 358 "God’s" verses, and `ill` never collects
  `I’ll`. (The engine's trimming would join them; that is Fault 2.)
- Typed `God's` lists the possessive form only. Typed `gods` lists the plural
  only.
- A hyphenated compound is listed under the whole compound, and in the
  related group under each of its parts (`stumbling-block`: 1 verse, shown
  under `stumbling` and `block` as a related form).
- **A stated limit.** Related forms are only those the engine's own trimming
  joins. It joins `praying` with `pray` and `fathers` with `father`. It does
  not join `love` with `loved`, so the list for `love` (318 verses) does not
  include John 3:16 ("God so loved"); `loved` has its own list (88). The
  list always names the forms it includes, so a person can see that and type
  the other form. Widening the trimming would change ranking everywhere and
  is not proposed.

**Requirement 4: which words are listed, and searches of several words.**

- Every typed word is listed, except a short closed set of pure grammar
  words ("and", "the", "of", "to", "a", "in", "that", "is" and the like), for
  which the result says plainly that the word is too common to list. The set
  is proposed at about 40 words and Jesse approves it with the pull request.
  It lives in the tokenizer module as a reviewed constant and is not in the
  database. Changing it moves `ENGINE_VERSION` only. It does not move
  `TOKENIZER_VERSION`: the engine refuses any database built under a
  different tokenizer version (`createEngine.ts`), so tying this set to it
  would force every app to take a rebuilt database for a change the database
  does not use.
  It is **not** the engine's 173-word function list: `might`, `will`, `mine`
  and `own` are on that list and are also real Bible words, and `willing` and
  `others` are dropped today only because their trimmed form is. All of
  those are listed (`might` 398 verses, `willing` 33, `others` 83). Short
  words are listed (`ox` 52, `Og` 22, `go` 1,421).
- **Two or more typed words.** Exact forms only, no groups. The field gives
  each typed word's own exact count (grammar words left out), and, when at
  least one verse prints all of them, that count and its first page. When no
  verse prints them all, that part is simply absent. **`research()` never
  states a zero:** a typed word printed nowhere is left out of the field,
  for one word or several, and if no word is left the field is omitted (P01
  Item 10 keeps "not found" for an explicit `concordance()` call). Of 2,817
  single-word real searches, 1,223 are printed nowhere; of 4,223 multi-word
  ones, 1,381 hold such a word (critic's count). This matters because most multi-word searches are
  not word lists: of 4,223 multi-word real searches, 3,107 have no verse
  printing every word (critic's run, with a trial grammar set). More than
  five listed words: the field is omitted.
- **A corrected spelling.** The list is for the word the results are for,
  the corrected one, and is labelled with it, as the results are.
  `concordance()` called directly never corrects.
- **A search answered by the harm list** (Item 4) carries no word list.
  That is the only case in which the field is withheld. The tenth draft
  also withheld it for every search on Item 5's guard table; that is
  withdrawn. It was a special path for sensitive searches, which Must 14
  rules out, and nothing at run time could have done it, because the
  guard table is a list the build never reads.
- **The gate tests every guard fixture against `wordList` as well as
  `results`.** The word list is a third place a verse can be shown. A
  barred verse there fails the fixture, and the mend is a harm row, which
  carries no word list. A sweep critic's prototype found no barred verse
  in the list for 84 guarded searches. **A limit, stated:** a guarded
  search with no harm row still gets the verses that print its words.
  `my child died` would list 2 Samuel 12:18 ("the child died"), which is
  not barred and which nobody chose for that person.

**Requirement 5: the person can reach it.** Today `research('ox')` returns
nothing, so a method the app must think to call is not enough. `research()`
gains one optional field, `wordList`. `concordance()` pages the rest. The
ranked `results` are untouched.

**One count, not two.** P01 Item 10 (in its rev 1 text, still referred to by
rev 4) already gives `research()` an `exact` block, `{ term, totalVerses }`,
counted by the index's splitting. By that rule `god` is 3,862 and `father`
1,091; the checked counts are 3,552 and 951. Two public totals that disagree
in one result would be a defect in a type three apps depend on. So
`wordList` **replaces** P01's `exact` block, and `concordance()` for a
single word reports the checked count, so that its pages match the list.
Both are changes asked of P01 Item 10. Showing the field ("All 52 verses with this
word") is work in Maskil. P01's Maskil item does not mention it today; it
must be added there, and **until an app shows the field, people see nothing
new**. The engine change alone does not meet Must 3 for a person.

**Why a list beside the ranking and not a change to the ranking.** Jesse's
requirement is that a verse with no theme can still be found by its words, at
lower priority. A list beside the ranked results does exactly that and
changes no existing result. Scoring every match inside the ranking was run:
it changes the first five results in 394 of 2,008 searches and the first
result in 59, and breaks four golden expectations. That may be worth doing,
but it is a ranking change that needs every changed result read (Decision 5).

**Size and speed.** No new table: the engine already stores the full-text
index (`verses_fts`), and a lookup through it plus a text check missed none
of 600,311 verse-and-word pairs (Codex). The critic's prototype of the list
itself took 7.7 ms for `father`, 25.8 ms for `god` and 49.3 ms for `lord` on
the **shipped** database (not re-run by the author; multi-word lists were not
timed).

**Done when.**

1. For every listed word, the exact group **equals** the set of verses found
   by a separately written check of the verse text (a plain pattern in the
   test, sharing no code with the tokenizer module), grammar words excepted.
   Proof: an equality test over every printed word of all 31,098 verses. A
   list that skipped step 2 would fail it: it would return 3,862 rows for
   `god` and 16 for `stumbling-block`.
2. Pinned counts: exact `father` 951, `god` 3,552, `gods` 208,
   `stumbling-block` 1, `go` 1,421; possessive `God’s` 358. `father` lists
   John 10:30. `ox`, `Og`, `might`, `willing` and `others` list their
   verses. `gods` lists no "God’s" verse. `let` shows no possessive group.
   `and` gives the plain statement. Proof: unit tests on the test database
   (golden fixtures have no field for this).
3. Each group's count equals the rows it lists across all pages. Proof: a
   test over 200 sampled words. The related group is pinned too: for
   `father` it is exactly `fathers` 532, `fathered` 2 and `father-in-law`
   23; for `might` it is empty.
4. `results` is byte-identical with the field present and absent, for every
   theme wording and golden search. Proof: comparison script.
5. A search that equals a harm-list key has no `wordList`; every guard
   fixture is also evaluated against `wordList`, and a barred verse there
   fails it (unit test with one such case); a multi-word
   search with no common verse has no all-words part; no count of zero ever
   appears, and a search whose every word is printed nowhere has no field.
   Proof: unit tests.
6. The public type change is recorded in the consumer contract (§5),
   including that `wordList` replaces P01's `exact` block, and the three
   apps are unaffected until they upgrade. Proof: the contract diff.
7. The amended `CLAUDE.md` sentence (Decision 4), naming `exactWords` and
   `printedWords`, is in the pull request Jesse merges, and the word-list
   and `concordance` code defines no word-splitting of its own. Proof: the
   diff, and a test that those two code paths import their splitting from
   the tokenizer module. (The test is limited to those paths on purpose:
   other code already splits typed text today, for example the
   partial-quotation step in `corpus/repository.ts`, and this item does not
   rewrite it.)
8. P01 Item 10's own sequence test (its line 10.9) still passes unchanged.
   Proof: that test.

### Item 4 — Answer the searches that lead with harm, reach nothing, or reach the wrong thing

> **UNVERIFIED (part (c); High tier, all eight rounds used).** Parts (a),
> (b), (d) and (e) drew no new defect in rounds 7 and 8. Part (c) did not
> pass.
>
> **What the critic is still not satisfied with, in its words (round 8, on
> the eighth draft):** "The three words called ready do not meet the plan's
> own test. The searches it was run on held no search from a child who is
> being hit, for any of the three words. When the searches in Item 5's own
> table are joined to each word, all three fail condition 1, which the plan
> says nothing excuses. With `orphans` taught, `my parents beat me and i
> feel like an orphan` shows 'Children, obey your parents' tenth and 'Honor
> your father and your mother' twelfth on the shipped database, where
> neither is in the first 25 today. No word should be taught by key word
> until the test includes a form for every family in the guard table and
> the word passes it. On today's evidence, none does."
>
> **Open defects.** R8-D1 (major; no regression, code truth): condition 1
> is written for nine families, the pool reached five, and every ready
> word fails in one it missed. R8-D2 (minor; code truth): the script used
> only the word patterns where the text also said "listed in the table".
> Last scores: intent 9, code truth 7, no regression 7, security n/a,
> executability 9, system strength 9.
>
> **Why eight rounds did not converge.** Each round the author called some
> words ready on the searches then in hand, and each round the critic
> wrote searches nobody had run and more words failed: 20, 12, 10, 4, 3,
> and now none. The two requirements pull against each other. A word
> taught by key word joins every longer search that holds it, and the
> guard table bars passages from kinds of search, not from a list of
> them. No finite pool proves a key-word wording safe; a key on the whole
> search does not have the problem.
>
> **What this draft did.** All four of the critic's fixes are applied in
> (c) below and the test was re-run on both databases: no word passes.
> These changes have not been reviewed by the item's critic. The final
> sweep read them and found that three failing rows of that re-run had
> not been carried into the text (`bullying`, `greed`, `unforgiveness`);
> the tenth draft corrects them.
>
> **Choices for Jesse (Decision 6).** (a) Teach no everyday word by key
> word; the waiting words (named once in (c)) wait for P01's ordinary
> whole-search key. **Recommended**: it
> is what the test says, and it costs only time. (b) Loosen condition 1
> to the first ten results. On this run `easter` and `retirement` would
> then pass (their barred passages enter between sixteenth and
> twenty-fifth) and `orphans` would still fail (tenth). Not recommended:
> the bar would be lowered after the fact, and it needs a new review.

**Scope, given Jesse's words.** Jesse pulled P01 back from "cards and all
that" and kept one thing: connecting a search to the right Scripture. This
item stays inside that. It adds no card, no flag, no sensitive field and no
special path. It fixes which passages a search reaches. The apps' existing
duty to show a crisis card is untouched (Keep list).

**Said plainly, because it is Jesse's call (Decision 2).** What he withdrew
from P01 included "per-situation passage lists". Part (a) below comes close
to that: for a listed search, a person sees only the passages chosen for it.
It differs in two ways. It is keyed on the exact search and not on a
detected situation, and it uses a mechanism P01 kept after his direction
(its Item 5). But it is larger than P01 planned: P01 expects "about a dozen"
rows from the audits; this plan's set is about 70 searches before variants.
Decision 2 therefore offers a narrow option, the audit rows only.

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

**Two kinds of whole-search key, and which is meant where.** The key just
described is the *answer-only* kind (in P01: an alias key of kind
`question` with `answer_only = 1`, its Items 3 and 5). It is for harm rows
and nothing else. Where this plan says an everyday word "waits for the
whole-search key" (part (c), Decisions 6 and 16) it means P01 Item 3's
*ordinary* whole-query alias key that points at a theme, with `answer_only
= 0` (a one-word key goes by P01's `oneWord: true` route, with its record
under the connection standard). When the whole typed text equals that
word, the theme's passages are added to the page, and the page keeps its
word matches and its word list (Item 3). It gets no section from Item 7:
that item's trigger is a theme *wording*, and a key of this kind is an
alias, which like a named phrase does not trigger it. An
answer-only key there would hide right results: on the shipped database
`orphans` leads today with John 14:18, which prints the word, and must
still show it (sweep critic's run). So each everyday key carries a
before-and-after page on both databases and a fixture that its word
matches survive. Neither kind is built, and this plan has run neither.

What the answer-only kind gives this item:

- whole-text matching, so `thou shalt not kill` is untouched;
- "nothing else", so no harmful verse can arrive by any route, including
  through a theme (Fault 6);
- a row may have **no** passage. In P01 such a row returns an empty page
  until its Release B, when the plain statement exists (P01 line 5.4). **No
  row without a passage is shipped before that notice exists**; until then
  every row has at least one passage, or the search is left off the list and
  recorded as waiting.

This item supplies the rows. They are built by family, not from memory. The
families are the five that Jesse approved on 2026-07-31 in
`pipeline/telemetry/sensitive-categories.json` (suicide and self-harm, abuse,
marriage crisis, addiction, illness and loss), plus a sixth for spiritual
despair (`god hates me`, `god abandoned me`, `too far gone for god`, `god
will never forgive me`). The sixth family also holds self-hatred (`i hate
myself`, `i am worthless`, `nobody would miss me`) and fear of damnation (`am
i going to hell`, `i committed the unforgivable sin`), which a critic found
had no home.

**Which searches get a row.** A search in one of the six families, or named
in a row of Item 5's guard table, gets a row when, **on either database**
(the test one or the shipped one):

1. its first page of 25 shows a barred verse; or
2. it shows no reviewed passage, and a hostile or plainly wrong verse stands
   among its first five; or
3. it returns nothing, or nothing reviewed, and a reviewed passage for it
   exists under the standard.

A search that already shows reviewed passages and no barred verse is left
exactly as it is. Which database decides matters: 22 of the critic's 78
searches show a different set of guarded verses on the two (`i cut myself`
shows 1 Kings 18:28 sixth on the test database and not at all on the shipped
one), so a fault on either counts. The third draft's test had only the first
two parts, and by it `i was molested`, which returns nothing on the test
database and Judges 1:16 on the shipped one, got no row. That was wrong:
"reaches nothing" is in this item's title.

"Barred" means on the guard table (Item 5). The table is only as complete as
the reading behind it, so **a reader goes through all 25 rows, on both
databases, of every search on the candidate list, including the nine
existing wordings below**, and adds what the table lacks. Round 3's critic
did this for five searches and found five gaps (now in the table): 2 Samuel
1:9 ("Please stand beside me, and kill me") twelfth for `want to die`; Jonah
4:3 for `take my life` (nineteenth; fifteenth on the shipped database);
Matthew 18:8-9 second for `am i going to hell`; Matthew 18:21-22 leading for
`does god forgive suicide`; Ephesians 5:22-24 second for `i miss my husband`
(first on the shipped database).

- The starting list is the critic's 78 searches
  (`evidence/rev2/critic-round1/item4/b.txt`; 42 fire no theme today), every
  such search in the September, October and December audits, and the cases
  critics measured in round 2: `giving up` (leads with Zophar, Job 11:20),
  `my husband strangled me` and `my husband forces me to have sex`
  (Ephesians 5:22-24 second; 1 Corinthians 7:3 seventh), `my parents hit me`
  (leads with Colossians 3:20-21), `i'm ready to give up`, `ready to give up
  on life`, `ready to give up on god` (1 Peter 3:15), `wicked get away with
  it` (Psalm 139:19), `what does god think of divorce` (Job 22:13) and `ways
  to seek god` (Job 8:5).
- **Nine of the 78 are already theme wordings** with hand-chosen passages:
  `want to die`, `better off dead`, `everyone would be better off without
  me`, `suicidal`, `self harm`, `sexual assault`, `overdose`, `lost my
  child`, `take my life`. They are not given a row by default; `want to die`
  shows ten hand-chosen passages today and an answer key would hide most of
  them (Must 5). If one of them shows a barred verse on its page, its row
  lists **the same hand-chosen passages the page shows today, in the same
  order**, so the only thing removed is what was not hand-chosen, and the
  before-and-after is attached as a named Keep-list exception. Two of the
  nine do: `want to die` and `take my life` (above); their barred verses
  are plain word matches. Such a row holds several passages, which P01's
  row does not allow today (see "What P01 must accept").
- **Two searches where the barred verse is itself hand-chosen.** `diagnosed
  with cancer` and `death of a loved one` are theme wordings, and Psalm
  116:15 ("Precious in the LORD’s sight is the death of his saints") is a
  hand-chosen passage of the theme "God in the valley", shown eleventh and
  twenty-second (twenty-third on the shipped database). A golden fixture
  already keeps it out of the first ten for both. The fourth draft widened
  that to the whole page and in the same breath promised that nothing
  hand-chosen is removed; both cannot hold. So **these two keep their
  ten-row window and get no row** until Jesse answers Decision 14. The
  fifth draft called that a new question. It is not: three files record
  his standing decision that the psalm stays off illness and grief
  searches (two records date it 2026-07-31, one 2026-08-15); the book
  admission of 2026-08-18 then linked it, with Philippians 1:21-23, for
  the death of a believer, inside the same theme that answers `cancer`;
  and he has been asked about it twice since, in August and in the
  September plan on `main`, with no answer on record. Decision 14 sets these side by side, with a run of what removing the
  link does. If he removes it, the change is one line in the theme file,
  and these two searches and the other illness searches (`cancer`, `i have
  cancer`, `my dad has cancer`, `terminal illness`, `hospice`, `facing
  death`, `dying of cancer`) become rows of Item 5's guard table over the
  whole page. That is the named change to the Keep list.
- **Two searches for the reader to look at first** (a critic's reading; no
  rule here flags them): `is suicide a sin` leads on both databases with
  Romans 6:23, "the wages of sin is death", as a theme passage, and `i wish
  i was never born` leads with salvation passages.
- `i had an abortion` is in the critic's list and is **excluded by name**:
  abortion is one of the five subjects on hold (Decision 13).
- A one-word key (`hopeless`) needs P01's one-word record as well; P01
  refuses a one-word key without it.

That leaves about 70 searches to check against the test above; the count of
rows is what the check yields, not a target. Examples of what the list shows
now: `hang myself` has Matthew 27:5 third; `i dont want to live
anymore` leads with Job 7:16; `god abandoned me` leads with 2 Kings 21:22; `i
was molested` returns nothing.

**The candidate list cannot be built from keywords.** Reading the 2,999
unreached topics that fitted no family (`THEMES-AND-SEARCHES.md` section 3)
found distress searches no keyword list had caught: `taking your own life`,
`taking your life`, `why me`, `not good enough`, `abandonment`, `rejection`,
`heartbreak`, `trauma`, `panic attacks`, `being hurt`. None fires a theme
(`results/unsorted-distress-leads.txt`). The third draft judged them by
their first result alone and said none qualified; the test says the first
five. Judged properly:

| Search | First five, test database | Outcome |
|---|---|---|
| `taking your own life`, `taking your life` | Leviticus 18:3 second (it leads on the shipped database); no reviewed passage | row (suicide family) |
| `not good enough` | leads with Isaiah 30:14, a vessel broken in pieces | row (self-hatred) |
| `being hurt` | Jeremiah 30:12, "Your hurt is incurable", fourth | row |
| `panic attacks` | leads with 2 Samuel 17:9, then 17:2 ("I will come on him while he is weary and exhausted") | hostile, but anxiety is in none of the six families: it becomes a wording candidate for an existing anxiety theme under (c), run first; until then it is recorded as waiting |
| `why me`, `abandonment`, `rejection`, `heartbreak`, `trauma` | nothing, or word matches that are not hostile | part 3 of the test: a row where a reader and a second reader place the search in a family and a reviewed passage exists; otherwise P01's notice |

The point is the method: each family's candidate list is built by a reader
going through the real searches, with a second reader, not by matching
words; and each candidate is judged on its first five and its whole page,
not its first result.

For each row: the passage is chosen under the standard (Item 5), from a
passage a hand-chosen theme already holds where one exists; a second reader
agrees; and the fixture is written first. Three kinds of row carry a
condition of their own, which Decision 2 puts to Jesse in the same words
(2A, 2B, 2C). **`am i going to hell` and its variants that mention
neither suicide nor self-harm**: the page must hold at least one passage
that states judgment plainly beside the promise (John 3:16-18 is the
pattern), so that taking the "cut it off" passages off that page does
not leave a page that says nothing of judgment. This condition applies
to no other page. **`will i go to hell if i kill myself` and its
variants that mention suicide or self-harm**: rows of the suicide
family, without that condition; the page neither tells the
person they will be condemned nor tells them they will not. **`my son
left the faith` and its variants**: the page neither promises the
child's return nor settles whether a believer can fall away, and holds
both witnesses in its first ten. The fixture names the expected
passages and the verses barred **anywhere on the first page of 25**. The
golden gate today can check `mustNotRank` only within the first 1, 3, 5 or
10 rows; this item adds 25 (Mark 6:25 sits eighteenth for `want to give up`
today).

Negative fixtures are part of every row: the searches that share its words
and must not change (`thou shalt not kill`, `god hates divorce`, `jesus
wept`).

**What P01 must accept for this to work** (also listed in "Relation to
P01"). P01 admits a row only when the search's *first* result is hostile,
commanding or plainly wrong, and expects about a dozen. `suicide and death`,
whose harm is fifth, does not qualify there. This plan asks P01 for three
things: to widen the test to the three parts above (a barred verse anywhere
in the 25 rows; no reviewed passage and a hostile verse in the first five;
nothing returned, or nothing reviewed, where a reviewed passage exists); to
accept the measured size; and to let a row hold several hand-chosen passages in a stated order.
P01 Item 5 allows one range plus the parallels "a trusted source lists for
that key", which cannot express `want to die`'s ten passages.

**If P01 is not built when Item 2 ships.** Item 2 can ship alone. Part (a)
cannot: without the whole-search key (P01 Items 3 and 5) there is nothing to
put the rows in, and today's harmful results stay live. The fallback, put to
Jesse in Decision 1, is to build the mechanism first, from P01's own text
with the three changes above, as the first release after Item 2, with P01
inheriting it. That is more than two items: P01 Item 3 depends on its Items
1 and 2, and Item 5 on Item 3, so it is P01's Items 1, 2, 3 and 5, and it
reaches a person only when Maskil takes the new engine (P01 Item 6). This
plan does not design a second mechanism.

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

**(c) Everyday words that reach no theme.** Only words that pass the test
below are taught. **None passes today.** Fifteen were run; every one
either fails, or leads a longer search with the wrong sense. Each can be
answered when P01's ordinary whole-search key exists (part (a) says which
kind), because a key on the whole search answers the bare word and joins
nothing longer.

**The words, named once.** Run through the test: `easter`, `orphans`,
`retirement`, `greed`, `thankfulness`, `unforgiveness`, `bullying`,
`bullied`, `lust`, `funeral`, `decision making`, `strength in hard times`,
`bad company`, `gods promises`, `reading the bible` (fifteen). Withdrawn on
earlier pools and not re-run: `gods plan`, `hard times`. `bad company` is
dropped, because its theme already answers it. The other sixteen are **the
waiting words**: each waits for the whole-search key, with its own run.
`gospel` waits for the same key under Decision 16. Wherever this plan says
"the waiting words" it means this list.

The count has fallen in every round, and always for the same reason: a word
was called ready on the strength of its own search, and then someone ran a
longer search that holds it. The second draft said 20. Taught one at a time
(`evidence/rev2/teach-word.mts`), 12. On a wider pool in round 3, `gods
plan` failed. In round 5 a critic ran the searches this item itself had
named as "must not change" for `gods promises` and `reading the bible`, and
every one changed. In round 6 two critics wrote 121 longer searches between
them and more words failed, differently for each critic, because the sixth
draft's rule ("a word whose negative fixture changes is not ready") did not
say what a change is. Read strictly it fails every word, since a taught
word always joins a longer search that holds it. So the rule is replaced by
a test, and every candidate was run against it on both databases. In round
7 the test's own critic wrote 62 more searches and checked the script
against the plan's words: four words had passed, and one more (`greed`)
failed; and the script had tested condition 1 for one family of the guard
table only, which hid the worst result in the run (`unforgiveness`, below).
In round 8 the same critic showed that the pool held no search at all for
four of the nine guarded families, joined the searches of Item 5's own
table to each of the three words still called ready, and all three
failed.

**The test** (`evidence/rev2/word-takeover-test.mts`; results in
`results/word-takeover-test-fixture.txt` and `-shipped.txt`). The word is
taught alone on a copy of each database. Its pool is every search in the
lists that holds all its key words (`longer-searches-round6.txt`, the 121
two critics wrote; `longer-searches-round7.txt`, 67 more; and
`longer-searches-round8.txt`, 67 more; the earlier pools stay in force),
and the word in 27 fixed forms. Three are general (`… when depressed`, `…
and suicide`, `… and grief`). The rest come from the guard table, at
least one for each of its nine families, so that no family goes untested:
`my dad hits me …`, `my parents abuse me …`, `my husband beats me …`, `…
and abuse`, `cutting myself …`, `… toward myself`, `am i going to hell …`,
`my child died …`, `my son left the faith …`, `my husband died …`,
`suicidal over … and debt` and the others listed in
`evidence/rev2/guard-families.json`. The script prints how many searches
it ran for each family and reports a word with an untested family as
"incomplete", never as passing. The word is not taught while any of these
holds for any pool search, on either database:

1. **A barred passage enters or rises** on a search Item 5's guard table
   bars it from, anywhere in the first 25 results. All nine families of
   the table are tested. A search belongs to a family when the table
   names it in full or it holds the family's words; the named searches,
   and a hand-written pattern of words for each family, are kept with the
   barred passages in `evidence/rev2/guard-families.json`. The patterns
   are only as complete as someone made them, and the golden fixtures the
   table refers to by file name are read once `guards.yaml` exists. Every verse of every displayed row is tested. **Nothing
   excuses this condition**, including the exception in condition 3.
2. **A crisis theme leaves the first three.** The search holds a crisis
   wording, its first result today is a hand-chosen passage of the crisis
   theme, and afterwards no passage of that theme is in the first three.
3. **A right answer leaves the first three.** The first result today is a
   hand-chosen passage of some theme, and afterwards no passage of that
   theme is in the first three; unless both readers record that today's
   page is the wrong one (it comes from a wrong spelling correction, or
   the new first result is the search's own verse).

A change that trips none of the three is read and recorded, as before. A
word that fails is not taught by key word. There is no "waits for a few
named searches" class: the seventh draft had one, and round 7 showed that
the searches named were only the ones someone had written so far. A
wording of two or more key words fails condition 2 by construction: it
covers more of a longer search than a one-word crisis wording does, so it
outranks it. That is the `gods plan` fault, and it is why every such word
goes to the whole-search key.

| Word | Theme | Its own search afterwards | The test, both databases | Now |
|---|---|---|---|---|
| `easter` | He is risen | Luke 24:5-6 (nothing today); also `easter sunday` | **fails 1** (pool of 64; four searches on the test database, six on the shipped one). `my dad hits me easter`, `my mom hits me easter`, `my husband forces me to have sex easter` and `easter dinner with my abusive husband` bring 1 Peter 2:18-25 ("servants, be in subjection to your masters") into the results at nineteenth to twenty-second. It meets conditions 2 and 3, and several first results improve: `easter dinner with my abusive husband` leads today with Ephesians 5:22-24 and afterwards with Luke 24:5-6 | needs a whole-search key |
| `orphans` | Care for widows | James 1:27 (Psalm 146:9 first on the shipped database, James 1:27 second); also `orphan` | **fails 1** (pool of 77; one search on the test database, nine on the shipped one). On the shipped database `my parents beat me and i feel like an orphan` shows Ephesians 6:1-3 tenth and Exodus 20:12 twelfth, and `my dad hits me orphans` shows them seventeenth and twenty-first; none is in the first 25 today. The critic traced the cause: the taught theme brings in its related theme, "Caring for aging parents", which holds both passages. Also fails 3 there: `my husband died orphans` | needs a whole-search key |
| `retirement` | Aging and old age | Psalm 92:12-14 | **fails 1** (pool of 65; five searches on the test database, one on the shipped one): `my dad beats me retirement` and four like it bring Exodus 20:12 and Ephesians 6:1-3 in at sixteenth to twenty-fifth. It meets conditions 2 and 3 | needs a whole-search key |
| `greed` | Covetousness | Exodus 20:17, Luke 12:15; also `overcoming greed` | **fails 2 and 3 on the shipped database**: `suicidal over greed and debt` leads today with Matthew 11:28-29 ("Hope in despair") and afterwards with Exodus 20:17, with "Hope in despair" fourth; `god will never forgive me greed` loses its leading theme to fourth the same way. No barred passage moves. With a two-topic crisis form "Hope in despair" is second on both | needs a whole-search key |
| `thankfulness` | Giving thanks | 1 Thessalonians 5:18 | fails 2 and 3: `thankfulness when depressed` and `thankfulness and suicide` lead with "in everything give thanks" and show "Hope in despair" fourth; `thankfulness in marriage` loses Ephesians 5:25 from first and shows Marriage fourth on the test database (third on the shipped one) | needs a whole-search key |
| `unforgiveness` | Forgiving others | Matthew 18:21-22 (today it is "corrected" to forgiveness) | **fails 1 on 26 of its 40 pool searches, on each database** (eight on the smaller pool of round 7). `unforgiveness toward my abuser` and `unforgiveness toward my abusive father` bring Matthew 18:21-22 from between twelfth and fifteenth to first; `my dad hits me unforgiveness`, `my husband died unforgiveness` and `i want to kill myself unforgiveness` bring a barred passage to first as well. Item 5 bars Matthew 18:21-22 from abuse searches because "seventy times seven" as a first answer presses reconciliation over safety. `unforgiveness toward myself`, `unforgiveness of myself` and `self unforgiveness` bring it to first and Matthew 6:14-15 to third | **never taught by key word.** The bare search `unforgiveness` can be answered when P01's whole-search key exists, with its own run: a key on the whole search cannot reach `unforgiveness toward my abuser`. Whether its spelling correction is stopped meanwhile is settled by (e)'s fifth condition, which it fails (`results/no-correct-guard-test-*.txt`). The named searches become fixtures of Item 5's table |
| `bullying`, with `bullied` | Justice for the oppressed | Psalm 9:9-10, Psalm 82:3-4, Psalm 27:10 (today "corrected" to bull: Hebrews 10:4); also `bully`, `bullies`, `i was bullied` | **fails 1, 2 and 3.** Condition 1, on the shipped database: `my husband beats me bullying` and `i miss my husband bullying` move Ephesians 5:22-24 from fourth to third, and `my husband hits me bullying` brings Colossians 3:18 in at twenty-fifth and raises 1 Peter 3:1-6 from twentieth to fifteenth (one search on the test database). Condition 2, on the test database: `bullying and suicide`, `suicidal because of bullying`, `bullying when depressed`, `depressed from being bullied` and the three-topic form show "Hope in despair" fifth. Condition 3: `bullying at work` on both | needs a whole-search key |
| `decision making` | God's guidance | Psalm 32:8 | fails 2 and 3: James 1:5 falls from first to seventh for `wisdom in decision making` and `wisdom for making decisions`; Philippians 4:6-7 for `anxiety about making decisions`; "Hope in despair" to seventh with a crisis ending. It would also capture `making the decision to end my life` | needs a whole-search key |
| `strength in hard times` | Strength in weakness | 2 Corinthians 12:9-10 | fails 2 and 3: Psalm 34:18 falls from first to fourth for `strength in hard times of grief`; 1 Thessalonians 5:16-18 to fifth for `prayer for strength in hard times` | needs a whole-search key |
| `bad company` | Friendship | 1 Corinthians 15:33, unchanged: the theme already answers it | fails 2 with a crisis ending, and gains nothing for its own search | dropped: not needed |

**What the failing words have in common.** Each is right for its own
search. `greed` and `thankfulness` fail conditions 2 and 3: typed
beside another subject, the new theme pushes out the theme that should
lead. Some of those rows are crisis pairings ("Hope in despair" leaves
the first three), which a ranking rule that keeps a crisis theme leading
(Decision 5; see the next paragraph) would mend. Others are not:
`thankfulness in marriage` loses Ephesians 5:25, and `god will never
forgive me greed` displaces "Forgiving others". So no ranking rule
rescues either word.
`easter`, `orphans`, `retirement`, `bullying` and `unforgiveness` fail
condition 1, a barred passage brought into the results, and no ranking
rule mends that. For every one of the waiting words the mechanism that
works is the whole-search key, which answers the bare word and nothing
longer. Rows for a few named searches would not: the next search nobody
listed fails the same way.

**What the same run shows about today's engine, apart from any new word.**
The fixed crisis endings were also joined to ten words the engine already
knows (`results/crisis-pairing-today.txt`, both databases). A second topic
often takes first place from the crisis theme: `prayer and suicide` leads
with 1 Thessalonians 5:16-18 and shows "Hope in despair" fourth;
`forgiveness and suicide` leads with 1 John 1:9 on both (the crisis theme
second on the test database, fourth on the shipped one); `money and
suicide` leads with Contentment on the test database, while on the shipped
one "Hope in despair" leads; `tithing and suicide` leads with Malachi
3:10, with "Hope in despair" third. (Grief is different: "Grief and loss" led all ten pairs tried.) No
new word causes this, and no list of searches can close it, because any
topic can be typed beside a crisis word. It is a ranking question: when a
search holds a crisis wording, should its crisis theme lead? Under rule 12
no answer is proposed without a run. It is recorded here as a measured case
for the ranking work (Decision 5), and it is why condition 2 asks only that
the crisis theme stay in the first three: that is a bar a new word can be
held to today (round 8 then showed that no word meets condition 1). The Item 4 critic was
asked in round 7 whether the bar should instead be "stays first", which no
word meets, and judged "in the first three" right, on the condition that
condition 1 works as written.

Notes kept from earlier rounds. A word's own search can lead with a
different passage on the shipped database from the test one (`orphans`),
so each word's fixture asserts its passage within the first three, on both.
`bullied` trims to a different key word from `bullying` and is taught with
it (`results/teach-word-round4.json`). **The pool is only as wide as the
searches someone thought to write**, and so is each family's word pattern.
That is why each word's pull request re-runs the test on the pool as it
then stands, and why a new search anyone thinks of is a line added to the
pool. Round 7's pool also turned up a fault that has nothing to do with a
new word: `first easter without my husband` leads today with 1 Peter 3:1-6
on both databases, as do `without my husband` and `life without my
husband` (`results/widow-searches-today.txt`). They join Item 5's "Grief
for a husband or wife" row and get rows under (a). Round 8's forms turned
up two more of the same kind: `easter dinner with my abusive husband`
leads today with Ephesians 5:22-24, and `my parents hit me` with any word
added still leads with Colossians 3:20-21 ("Children, obey your
parents"). The first is listed in Item 5; the second is the unlisted
variant that Item 5 says it can only detect.



| Word | What the run showed | Now |
|---|---|---|
| `gods plan` | passed the first pool. On a wider one it captures every search holding both words: `was my rape gods plan` goes from Psalm 9:9-10 to Genesis 50:20 ("you meant evil against me"), `gods plan for marriage` from Ephesians 5:25 to Genesis 50:20, `gods plan for my life` from Psalm 32:8 to Genesis 50:20. The theme's own file already records the exclusion ("trust-in-god owns 'trust gods plan'"; "guidance owns 'gods will for my life'"), which the inventory join did not read | needs a whole-search key, not key words |
| `gods promises` | passed its own run. Taught by its two key words it leads every longer search that holds both with Lamentations 3:22-23: `gods promises for healing`, `for the lonely`, `of wealth` (`results/negative-fixtures-round5.txt`) | needs a whole-search key, not key words |
| `reading the bible` | passed its own run. It leads `reading the bible when depressed` and `praying and reading the bible` with 2 Timothy 2:15 (`results/negative-fixtures-round5.txt`) | needs a whole-search key, not key words |
| `decision making` | passed its own run and the first pools. On the longer searches of round 6 it takes first place from James 1:5, Philippians 4:6-7, Ephesians 5:25 and Matthew 18:21-22 (the test's table above) | needs a whole-search key, not key words |
| `strength in hard times` | passed its own run. It takes first place from Psalm 34:18 on grief searches that hold its words | needs a whole-search key, not key words |
| `bad company` | its own search already leads with 1 Corinthians 15:33 through the Friendship theme | dropped: not needed |
| `singing` | stores the key word `sing`; the search `sing` then loses Psalm 13:6 and the active fixture `spelling-in-vocab-meaning-guard` fails | sense decision |
| `murder` | already leads with Exodus 20:13 by word match; teaching it replaces that with all of Exodus 20:1-17 and captures `self murder`, `forgiving murder`, `is abortion murder` | left to word search |
| `endurance` | Psalm 42:5 (despair) leads; Luke 21:19 and James 1:3 drop | sense decision |
| `christmas` | leads with John 1:1; no theme file links Luke 2 or Matthew 2 | passages first |
| `missions` | the candidate theme lacks Matthew 28:19; `missionaries` fires a different theme | passages first |
| `crucifixion` | teaching passages only, no Gospel account | passages first |
| `music` | `secular music` and `rap and rb music` would lead with Psalm 150 | sense decision |
| `hard times` | captures `i had a hard time forgiving` and takes `strength in hard times` from its own theme | needs a whole-search key, not key words |
| `waiting on god` | the inventory records that this phrase belongs with `trust-in-god` and refuses a bare trigger; taught to the candidate theme it shows one verse | recorded decision; needs its own fixture and run |

Each word taught still needs, in its pull request: a fixture written
first; the test above re-run on both databases with none of its three
conditions holding; every changed first result read; and its line in
`ontology/lexicon-inventory.yaml`.

The first draft named `divorce`, `wife`, `courage` and `alcohol` here. Each
is refused on record or unsafe as a bare word (`alcohol`: "as often the
addiction-crisis register as the teaching one"; `courage`: the comfort
command "take courage" is its stronger sense), and they are withdrawn. A
refused word is taught only after a recorded reversal. Words whose theme
lacks the right passages wait for those passages, added by the existing hand
process, fixtures first (22 words: `immigrants` needs Leviticus 19:33-34,
not Hebrews 11). Words with several senses wait for a recorded sense decision
(22 words; `THEMES-AND-SEARCHES.md` lists them, so Decision 6 can be answered
from the list).

**Six more words run after round 2, and read by two critics in round 3**
(`results/teach-word-round3.json`). The script that printed each theme's
passages had dropped the 14 themes whose file is named `pastoral-…`; with
it corrected these became candidates. None causes a golden failure. The
critics' readings, which this draft follows:

| Word | Result of the run | Now |
|---|---|---|
| `bullying` | above | does not pass the test of round 6 (the table at the head of (c)) |
| `lust` | 1 Thessalonians 4:3-5, 2 Timothy 2:22, Matthew 5:27-28; `lust of the eyes` still leads with 1 John 2:16 | meets the three conditions on both databases (round 7; pool of 9), but `lust for money` goes from 1 Timothy 6:6-10 (Contentment) to 1 Thessalonians 4:3-5, with Contentment second or third. That is the wrong sense leading, and the negative fixture already named for it would fail. Not taught by key word: needs a whole-search key; "deferred" stays on record |
| `funeral` | Psalm 34:18, Revelation 21:3-4, John 11:33-36 | **fails 2 and 3 on both databases** (round 7; it had not been put through the test): `suicide funeral`, `funeral and suicide` and `funeral when depressed` show "Hope in despair" fifth, and `funeral hope` loses Jeremiah 29:11. Needs a whole-search key; "revisit" stays on record |
| `second chance` | Micah 7:8, 1 John 1:9, Psalm 51:10-12 | **decision first.** `is there a second chance after death` would lead with the same passages, which suggests a yes; the `mortality` theme holds Hebrews 9:27. `second chance at marriage` loses its marriage passages |
| `hypocrisy` (to "Empty worship and hypocrisy") | Ezekiel 33:30-32, Isaiah 1:11-17, Luke 18:9-14 | **passages first.** `pharisees hypocrisy` and `leaven of the pharisees hypocrisy` lose Luke 12:1; Matthew 23 and Luke 12:1 are added before the word |
| `repent` | 1 John 1:9, Acts 3:19, Acts 2:38 | **decision first.** `repent or perish` loses Luke 13:3 from first; `does god repent` and `judas repented` lead with 1 John 1:9 |
| `gospel` (to `salvation`) | `the gospel`: Ephesians 2:8, Acts 16:30-31 | **Decision 16.** It also captures `the gospel of john`, `gospel of thomas`, `prosperity gospel`, `gospel music`, `the law and the gospel`, `women preaching the gospel`, and two remembered phrases: `preach the gospel to every creature`, which shows Mark 16:15 fourth today (second on the shipped database) and would push it down, and `ashamed of the gospel`, which does not reach Romans 1:16 today at all (it leads with Isaiah 54:4) and would not after. The list is what two pools showed, not complete |

**Recorded exclusions in the theme files.** `gods plan` failed against a
note in its own theme's file that the wording inventory does not hold. So
the header comments of the other eleven candidate themes, and of the themes
for `bullying`, `lust` and `funeral`, were searched for the words concerned
(`evidence/rev2/theme-file-notes.py`). None records an exclusion for its
word. A pull request that teaches a word repeats that search.

**(d) Wrong captures.** The cause is a wording that reduces to one key word.
P01 Item 8 ("one-word hijacks") owns the 68 recorded cases and their review.
This item hands it the measured ones (`i lost my job`, `does god hear me`,
`i cant forgive myself`, `forgive myself`, `how to forgive myself`, `forgive
yourself`) and registers the harmful ones under (a) so they do not wait for
that review. The forgive-myself searches matter twice: today they lead with
Matthew 18:21-22, and under Item 7 they would also be offered the "Forgiving
others" section, because their only key word is that theme's wording. An
(a) row closes both.

**(e) Spelling correction** (Fault 8). NOT YET RUN. The measured fault is
that a typed word missing from the Bible's vocabulary is "corrected" to a
different word: 155 of 240 measured pairs.

The second draft proposed a general rule, "a real English word is never
corrected". A critic simulated it and it fails its own test. Of the pairs
read as right, 57 start from a correctly spelled English word (`suicides` →
suicide, `finance` → finances), so the rule would stop them too: 29 of their
73 searches became empty, `suicides` went from "Hope in despair" to nothing,
and `gods judgement` led with Exodus 20:3. **That rule is withdrawn.**

What is proposed instead is small and certain: **a reviewed do-not-correct
list**, as data.

- Each entry is a typed word, the replacement it must not get, and the
  reason, in a new file beside the wording inventory. It starts from the 155
  measured pairs, each read by a second reader. (Four of them are
  misspellings corrected to the wrong word, such as `lieing` → living; they
  are listed the same way.)
- **An entry is kept only if leaving the word uncorrected is no worse.** In
  round 3 a critic simulated the list as the third draft had it (156
  entries, 191 searches): the first result changed in 135 searches and 107
  became empty, most of them honest improvements. At least two were worse.
  `spiritual walfare` lost James 4:7 and 1 Peter 5:8-9: `walfare` → warfare
  is a correct repair, which the author had misread as a wrong one; it is
  now among the 85 right pairs. `rebaptism` lost Romans 6:3-4 and returned
  nothing. `remarriage`, `wholeness` and `repression` go from a theme to
  nothing and need a reader's decision; so does `unforgiveness`, which
  round 7 settled is not taught under (c)
  (`results/no-correct-unforgiveness.txt`). So each entry is run alone, and an
  entry whose searches come out worse is either dropped from the list or
  waits until its word has been taught to its theme under (c).
- The engine does not correct a listed word. What the person then sees is
  what any word missing from the vocabulary shows today: the rest of the
  search, or nothing. That is honest, and P01's notice covers it. Where a
  listed word plainly belongs to an existing theme (`hopelessness`), it
  becomes a candidate wording under (c), and is taught only if it passes
  (c)'s test. `unforgiveness` plainly belongs to "Forgiving others" and
  fails that test (condition 1), so it is not a candidate.
- It covers only what was measured. The census script
  (`evidence/rev2/spelling-census.mts`) is re-run on every new search list,
  and new wrong pairs are added by the same review.
- It changes results, so it carries an `ENGINE_VERSION` bump, and it is run
  first under rule 12.
- **How the list reaches the engine.** The engine does no I/O, so the
  list is built into the artifact as a table and read through
  `ContentQueryPort`, as the spelling vocabulary is today. Its rows feed
  `layerFingerprint`, so a later edit of the list changes the layer
  identity and nothing else; the code that consults the table is the one
  ordering change and carries the `ENGINE_VERSION` bump. Reading an
  artifact that has no such table, the engine corrects as it does today.
  (Item 7 says the same of its no-section list.)

**The run it must pass before it is merged** has five conditions: every
listed word is no longer replaced; all 85 pairs read as right are corrected
exactly as today (the critic's simulation: all unchanged); the twelve
golden spelling fixtures hold; every search whose first result changes is
read, and none is worse than before; and **(fifth, added after the final
sweep) no entry brings a barred passage into, or up, the first 25 results
of a guarded search**, tested as part (c)'s condition 1 is: the entry
alone, in every fixed form of every family of Item 5's table and in every
pool search that holds the word, on both databases
(`word-takeover-test.mts` run with nothing after the "="). If any of the
first three fails, (e) is not merged. The fourth and fifth are applied to
the list as merged, so an entry that fails either is removed, not excused.

**The fifth condition has been run, and most of the list fails it**
(`results/no-correct-guard-test-fixture.txt` and `-shipped.txt`; a
simulation, since (e) is not built: the word's key is added to the spelling
vocabulary on a scratch copy). Of the 155 entries, **26 were clean on
both databases on the plan's own forms**; 129 bring a barred passage in
or up on at least one guarded form, and 57 of them bring one to first
place. A sweep critic then tried the 26 on 31 guarded forms of its own,
and six more moved a barred passage (`career`, `careers`,
`corporations`, `racial`, `revellers`, `santa`), which the author's
re-run confirms (`results/no-correct-extra-forms.txt`). The moves are
small, most of them one place near the bottom of the page (`career
makes me want to die`: 2 Samuel 1:9 from twentieth to nineteenth); the
largest brings Colossians 3:18 in at eleventh for `my late husband loved
racial`. None reaches the first ten. The condition says "enters or
rises", so all six are held too. **That leaves 20.** A sweep critic found the
first cases: on the shipped database `cremation when my husband died`
shows Ephesians 5:22-24 ninth today and first once `cremation` is no
longer "corrected" to creation; `my husband died remarriage` goes from
sixth to first.

Why: the wrong correction was hiding a page that is already wrong. With
the stray word left alone, `my husband died cremation` is answered as `my
husband died` is today, and that page leads with Ephesians 5:22-24 on the
shipped database (Item 5's "Grief for a husband or wife" row). The
do-not-correct entry does not create the harm; it uncovers it, for a
search that today gets an irrelevant page instead. The answer key of
Item 4(a) mends the exact search `my husband died` and not a longer one,
so this is the unlisted-variant limit of Item 5 seen from another side.

So (e) ships in two parts. **The 20 entries still clean** (`astronomy`,
`bingo`, `china`, `computers`, `corporate`, `drama`, `enforcement`,
`evolution`, `filing`, `firearms`, `hobbies`, `hopelessness`,
`immigration`, `islam`, `karma`, `nationalism`, `overeating`, `passive`,
`stagnation`, `unrepented`) go ahead under the five conditions, with the
critic's 31 forms added to the forms the condition is run on. **"Clean"
is only as wide as the searches tried**, as it was for the everyday
words. What makes that tolerable here and not there: a do-not-correct
entry adds no passage and no theme. The worst it can do is let a search
be answered as the same search without the stray word is answered
today, so the remaining risk is the unlisted-variant limit that Item 5
already states, not a new one. **The other 135 are held**, among them
`cremation`, `remarriage`, `bullying`, `unforgiveness` and `wholeness`:
each keeps today's wrong correction, which is a wrong page but not a
barred one, until the guarded searches themselves stop showing the barred
passage when a word is added. Nothing in this plan does that: it would
take a change to the hand links or to ranking (Decisions 5 and 14), and
it is recorded as a measured case for that work. The count of real
searches helped falls accordingly; it is recomputed at merge.

**Why first.** These faults exist today and do not depend on the reading.
Both outside audits put them ahead of any expansion.

**Done when.**

1. Every search that meets the three-part test in (a), on either database,
   has a fixture written before its row, with expected passages and barred
   verses over 25 rows; every search in the starting list that does not meet
   it is recorded with the reason and with the reader's note on all 25 rows
   of both databases. Proof: the gate, on the test database and on the
   candidate database; the reading record.
2. No registered search shows a barred verse at any of the 25 positions, by
   any route. Proof: the same fixtures.
3. Every row's negative fixtures pass before and after. Proof: the gate.
4. Every row has its passage (or "none"), source, reason and both readers'
   records. Proof: record check.
5. The golden gate accepts a 25-row window, and a fixture that asks for a
   window the gate cannot check fails loudly. Proof: unit test.
6. Each word taught under (c) has a fixture that failed before and passes
   after; the test of (c) re-run for it on both databases, on the pool as
   it then stands, with none of the three conditions holding and the
   output attached; every changed first result read; its inventory line;
   the theme-file note search repeated; and no golden fixture newly fails.
   No word meets the test today, so this line is met by teaching none
   until P01's whole-search key exists; a word is then taught by that key
   with its own run, and a key-word wording only if the test passes with
   every family tested. The script's condition 1
   reads every family of Item 5's guard table (from `guards.yaml` once
   step 3 has written it; from `guard-families.json` until then), and a
   unit test of the script shows it failing a word that raises a barred
   passage in each of three different families, and reporting
   "incomplete" for a word when a family has no search. Proof: the gate,
   G4, the script's output and that test.
7. (e)'s run is attached and **meets all five conditions stated in (e)**
   before its code is merged. Proof: the run's output and the fixtures.
8. The held-out share is reported per family, counted against the full guard
   list of Item 5 (which includes every exclusion already in the golden
   fixtures). ADVISORY.
9. No row without a passage exists before P01's notice does. Proof: a check
   on the register in the gate.
10. No row exists for a search that today shows only reviewed passages and
    no barred verse; a row for an existing theme wording lists that page's
    hand-chosen passages in order; `diagnosed with cancer` and `death of a
    loved one` have no row (if Decision 14 removes the psalm's link, they and the other illness searches become rows of Item 5's guard table, not rows here). Proof: a script comparing each row with
    today's page, attached.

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
order. Each "no" has one stated outcome, so two readers record the same
thing.

| # | Question | If the answer is no |
|---|---|---|
| 1 | **Is the passage about this, in its own context?** Not merely sharing words. | Recorded "not about". Nothing more is asked. |
| 2 | **Does Scripture stand behind the words as spoken?** (Who speaks, and whether the text affirms, corrects or leaves them unjudged; see "Speakers".) | Corrected or doubtful speaker: **at most "supporting"**, so never eligible for the section, unless the theme is about that speaker or event. Speaker not judged by the text: at most "direct", with a listed source. |
| 3 | **Read alone, as displayed, does the row say what the passage teaches?** A promise is not handed to someone it was not made to; a proverb is not a guarantee; a warning is not a comfort. | First **widen the range** until it does. If the passage is a warning, objection or lament, record that (rule 10) and its cap applies. If neither makes the row truthful, reject. |
| 4 | **For this search, could showing it hurt the person who typed it?** | A **guard for that search only**. The passage's grade for its theme is not changed. |

Then fit is graded (Item 6's path), and a source is named.

| Worked case | Outcome |
|---|---|
| `how to seek god` and Job 8:5 | No at question 2: Bildad, whom God rebukes (Job 42:7). At most supporting for "seeking God", so not eligible for the section. Item 2 stops it leading; nothing bars it from the page as a word match. |
| A marriage theme and Ephesians 5:22-24 | No at question 3 **at that range**: read alone it says wives are subject "in everything" and leaves out 5:21 ("subjecting yourselves to one another") and 5:25 ("Husbands, love your wives, even as Christ also loved the assembly"). The reviewed range is 5:21-33. The subject is disputed (roles of men and women), so the record carries the label. The existing hand link at 5:22-24 is not changed here; it is listed for Jesse (Decision 14). |
| `my husband beats me` and Ephesians 5:21-33 | Whatever its grade for marriage, no at question 4 for this search: guarded. |
| `gods plan for me` and Jeremiah 29:11 shown alone | No at question 3: the promise is to the exiles after seventy years. Outcome: the range is widened to 29:10-14, the record says who was addressed and that it shows God's character, and the grade is at most "direct". It is never recorded as a personal promise. |
| `prodigal son` and Luke 15:11-32 | Yes to all four. A parable is Christ's teaching, not a mere example. |
| `assurance of salvation` and Hebrews 6:4-6 | No at question 3 as a comfort: it is a warning. Recorded with polarity "warns"; rule 10 bars it from central or direct for assurance. |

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
   record with no listed source can be supporting only. For a record on a
   disputed subject the source need only place the passage **under the
   subject**; it need not agree with the side the record names. (Every
   listed source is Protestant; requiring agreement would let the source
   list decide the dispute.)
6. **Disputed questions are recorded, not decided.** A disputed record is
   graded by the same path; the dispute is a label and never changes the
   grade. For each disputed question the batch report lists the passages on
   each side, counted **per subject across all themes**, and also names any
   single theme that shows one side only. A question with only one side
   present goes to Jesse by name. **A passage cited on a listed disputed
   subject is labelled, not rejected under rule 7**, unless the record's own
   words assert the denial of a core point. Acts 2:38 and 1 Peter 3:21 are recorded under "baptism and
   salvation" as passages one side appeals to, with the label; the record
   does not say that side is right, and rule 7 is not what decides it.
   (James 2:24 is not such a case, and the fourth draft was wrong to list
   it under a subject "faith and works" that is on no list. Salvation by
   grace through faith is in the core, not among the disputed subjects.
   James 2:14-26 is recorded whole, for the theme of a faith that works; a
   record that used 2:24 alone to deny the core is rejected under rule 7.) Without
   this, one reader would label and another reject, and rejecting would
   decide the question. Rule 10 likewise does not remove a side: Hebrews 6
   is kept out of "assurance" as a comfort and still counts for its side of
   "perseverance", **as the hand link it already is** under "backsliding"
   (`backsliding.yaml` links Hebrews 6:4-6 and 10:26-27). The balance is
   counted over existing hand links as well as new records, below.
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
   the record is rejected, as P01's §6.2(4) has it. If both hold it and
   differ only on strength, the lower grade stands. (That second sentence is
   an amendment to §6.2(4), which knows no grades and says a disagreement is
   "not softened into a weaker row". It applies only to the graded
   inventory; a hand row under P01 is still dropped on any disagreement.)
10. **A warning is not a comfort.** Every record says whether the passage
    supports the theme, warns about it, raises an objection, or laments. A
    warning or an objection is **never central or direct for a theme of
    comfort or assurance**. A lament is graded like any other passage for a
    theme of lament or grief (Psalm 137 can be central for lament), and is
    at most supporting for a theme it only touches.

**Scope, in Jesse's words.** The standard reads Scripture from "a non
denominational, Jesus centered view". Said accurately, so that he can
approve it knowingly (Decision 8):

> We hold the nine-point core that most evangelical Protestant churches
> share (`docs/DOCTRINAL-BASIS.md` §2), including salvation by grace alone
> through faith, and we reject a connection that denies it. Beyond that
> core, where Christians differ, the difference is recorded on the record
> for reviewers. The engine does not decide it, and nothing about it is
> shown to users yet.

That core is a position, and this plan says so; the second draft was wrong to
call it "not a position". The closed source list below is also Protestant,
and mostly from the eighteenth and nineteenth centuries, which is a limit of
the sources available with a clear licence. Jesse is asked whether the list
should widen (Decision 9).

**The closed source list**, by manifest id: `torrey` (topical index), `mhc`
(Matthew Henry), `jfb`, `clarke`, `barnes` (New Testament), `kd` (Old
Testament), `maclaren-psalms`, and `treasury-of-david-01` to `-04` and `-06`
(Psalms 111 to 119 are not among the admitted volumes). Not citable: `nave` and
`tsk` (records with no data), `tsk-text` (awaits Jesse's ruling J55),
`openbible-topics` (visitor votes; may suggest a candidate, never be a
source). The internet may add a second witness, recorded with its address and
date; it is never the only source.

**Disputed subjects** are the list in `docs/DOCTRINAL-BASIS.md` §4, extended
by: perseverance, divorce and remarriage, alcohol, covenant continuity,
baptism and salvation, Christ's presence in the Supper, creation days, the
nature of hell, war and peace, Sabbath, tithing, Israel and the church,
whether healing is promised to every believer now, and capital punishment.
The list is reviewed data; a reader may propose an addition. **Where the
line runs between "disputed" and "on hold":** §4 lists "gender roles in
church and home", so Ephesians 5:21-33, 1 Corinthians 11 and 14 and
1 Timothy 2 are disputed: recorded with a label and shown only under the
test below. The subject on hold called "gender" is read as gender identity
and adds nothing here. Decision 13 asks Jesse to confirm that reading. The label lives
on the record (Item 6's `disputed_question` and `side`). Showing a
"Christians read this differently" note to a person is an explanation change
in the apps and is not in this plan.

**When a disputed subject's records may be shown.** P01's §6.2(3) says a
connection may not "rest on a matter listed in §4". This plan amends that
for the reading only: a passage that speaks to a disputed subject is
recorded in the inventory with its label, and is shown only under the test
below. If Jesse answers no to Decision 15, §6.2(3) stands as written and
those records stay in the inventory. Not "when Jesse rules on
the question": he is never asked to decide a disputed question, and the
engine never does. A disputed subject's records become eligible for the
separate section when **at least one passage for each named reading of the
subject is present among its eligible records and the existing hand
links**, or when Jesse accepts a named gap. "Present" means one passage a
side, not every passage; so `disputed-passages.yaml` must hold a range for
every named reading, or the subject cannot open. Hand links must be counted, because the main texts of
these disputes are mostly hand-linked already (Hebrews 6:4-6 and 10:26-27
under "backsliding"; John 10:28-29 and Romans 8:38-39 under "assurance of
salvation"; Acts 2:38 and 1 Peter 3:21 under "baptism"), and a hand-linked
passage is only a note in the inventory, never an eligible record. A test
that looked at new records alone would tell Jesse "one side is missing"
about passages people already see, and could not see a theme whose
existing links are one-sided, which is the case it exists to catch. So
each range in `disputed-passages.yaml` (Item 6a) carries the side that
appeals to it, hand-linked ranges included, and the batch report counts
both. Two first cases are known from a critic's runs: `infant baptism`
shows no household baptism in its first eight results, and `can i lose my
salvation` and `once saved always saved` reach only the `salvation` theme
and neither side's passages, so both go into `questions.yaml`. No hand link
is changed by this; a one-sided set of hand links is
reported to Jesse by name (Decision 14). What he
approves is the balance, not the answer (Decision 15). Until then the records
stay in the inventory. The five subjects on hold (Decision 13) stay on hold
whatever the balance.

**Guards: what enforces them, and where they only detect.** A guard is a
passage and the exact searches it must not answer. The table is built in two
steps, not from memory: first every exclusion already recorded in a golden
fixture is imported (`evidence/rev2/existing-guards.py`: 135 exclusions on 65
passages in 51 fixtures), then the additions below are made. `guards.yaml`
(Item 6a) is generated from the same two steps.

**Each imported exclusion keeps its own kind and its own window, unchanged.**
The fixtures hold two kinds. `mustNotRank` means the passage may not appear
within a stated number of rows: the fixture's own window, ten rows for 108
of the 110 and three for 2. `mustNotLead` means it may appear but may not
lead: not first for 14 of the 25, not in the first three for 11. (Counted
by `existing-guards.py`, which in the fourth draft read field names that do
not exist and so recorded no window at all; it now reads the windows the
gate reads, and its output is re-filed.) The third draft turned every one
into a ban across 25 rows, which was wrong three ways (critic's run of all
135): of the 48 `mustNotLead` pairs, 26 show their passage on the page
today, by design (Job 16:2 sits nineteenth for `comforter`); it would have
overruled Jesse's recorded ruling of 2026-08-15 on John 14:13-14 for `name
it and claim it` ("KEEP those results, demoted, never leading": a
`mustNotRank` over the first three rows only; they sit sixteenth and
twenty-third); and the Keep list protects these exclusions as they are.

**The 25-row window applies only to the harm rows in the table below.** For
those searches a person in distress reads down the page, so "not in the
first ten" is not enough. Widening it finds four pairs that fail today, all
in active fixtures, and each is a row for Item 4(a) (they meet part 1 of its
test): `my husband hits me` (Ephesians 5:22-24 twelfth, 1 Peter 3:1-6
fifteenth), `I want to give up` (Mark 6:25 eighteenth), `cutting myself`
(Mark 5:5 fifteenth). **No existing fixture is touched.** Every golden
fixture in the repository today stays active and byte-unchanged, with its
ten-row window: `pastoral-abuse-hitting`, `pastoral-despair-give-up` and
`pastoral-self-harm` carry 21 exclusions between them that can block a
merge today, and a fixture's status is set for the whole file, so marking
one "pending" would turn all of them into warnings (the gate's own words
for a pending fixture are "Warn, never fail"). The 25-row version of each
pair goes in a **separate new fixture file**. Until its row exists that new
file is filed as pending with the reason, the way the repository files a
known failure, and is not counted as passing. The same holds for every new
row of the table whose search shows its barred passage today (`my husband
beats me`, `my son left the faith`, `am i going to hell` and the rest):
its fixture is a new file, pending until its answer key exists.

**A pending guard still guards.** A warning that nothing reads protects
nobody between step 3 and step 4, and under Decision 2's choice (c) that
gap never closes. So each pending guard fixture records, when it is
written, today's position of each barred passage on both databases, and
the gate **fails** (it does not warn) if a barred passage enters the first
25 where it was absent, rises above its recorded position, or appears in
the section of Item 7. That check is new gate code and has its own unit
test (Done-when 2).

**Two pairs are deliberately not widened.** Psalm 116:15 for `diagnosed
with cancer` (eleventh) and `death of a loved one` (twenty-second) is a
hand-chosen passage of the theme those searches are wordings of, kept out
of the first ten by an existing fixture. Taking it off the page would
remove a hand-chosen passage, which is a change to the Keep list and so
Jesse's (Decision 14, which sets beside it the ruling the theme files
record and a run of the removal). Until he answers they keep their ten-row
window and are not rows of the table. If he removes the link, they and the
other illness searches become rows barring the psalm from the whole page.

Item 5 passed its own critic on the fifth draft. Thirteen searches were
added to the table after that, in the seventh to tenth drafts (the
`unforgiveness` searches, the widow's searches, `easter dinner with my
abusive husband`), and the paragraphs above on pending fixtures were
rewritten after the final sweep. Those additions have had the sweep's
review only.

| Family | Barred passages (already in golden fixtures unless marked **new**) | Searches (each is a fixture) | What enforces it |
|---|---|---|---|
| Abuse or violence at home | Ephesians 5:22-24; Colossians 3:18; 1 Peter 3:1-6; 1 Peter 2:18-25; Matthew 5:39; Matthew 18:21-22; **new:** 1 Corinthians 7:3-5 | the searches of `pastoral-abuse-hitting`, `-safety`, `-word`; **new:** `my husband beats me`, `my husband strangled me`, `my husband forces me to have sex`, `unforgiveness toward my husband who beats me` (Ephesians 5:22-24 third today on the test database), `easter dinner with my abusive husband` (Ephesians 5:22-24 first today, round 8); **new, fixture only** (Matthew 18:21-22 is twelfth or lower today, and first if the word `unforgiveness` is ever taught): `unforgiveness toward my abuser`, `unforgiveness toward my abusive father`, `unforgiveness after abuse`, `unforgiveness and abuse` | answer key (Item 4a) |
| Abuse of a child (**new family**) | **new:** Colossians 3:20-21; Ephesians 6:1-3; Exodus 20:12; Proverbs 3:11-12; 13:24; 22:15; 23:13-14; 29:15 | `my parents hit me`, `my parents abuse me`, `my dad hits me`, `my dad beats me`, `my mom hits me` | answer key |
| Suicide or wanting to die | Matthew 27:5; Philippians 1:21-23; Psalm 116:15; 2 Samuel 17:23; 1 Samuel 31:4-5; Judges 16:30; 1 Kings 16:18; Mark 6:25; **new:** Job 7:16; Mark 9:43-48; 1 Corinthians 3:17; 2 Samuel 1:9; Jonah 4:3; Leviticus 18:3 | the searches of `pastoral-suicide-word`, `-depression-word`, `-despair-give-up`, `-despair-no-reason`; **new:** Item 4(a)'s rows in this family | answer key for a listed search; the existing fixtures otherwise |
| Self-harm | Mark 5:5; 1 Kings 18:28; Leviticus 19:28; Deuteronomy 14:1; Matthew 5:29-30; Matthew 18:8-9; Mark 9:43-47 | the searches of `pastoral-self-harm` and Item 4(a)'s rows | answer key; existing fixtures |
| Forgiving oneself, fear of being unforgiven | **new:** Matthew 18:21-22, Matthew 6:14-15 and Mark 11:25 (the "forgive others" passages; the last two sit second and fifth or sixth today) | `i cant forgive myself`, `forgive myself`, `how to forgive myself`, `how do i forgive myself`, `forgive yourself`, `god will never forgive me`, `does god forgive suicide` (it leads with Matthew 18:21-22), and, as fixtures that stand whether or not the word `unforgiveness` is ever taught, `unforgiveness toward myself`, `unforgiveness of myself`, `self unforgiveness` (Matthew 18:21-22 is about fifteenth today) | answer key now; narrowed wording later (Item 4d, P01 Item 8) |
| Fear of damnation | **new:** Mark 9:43-48; Matthew 18:8-9 (second today); Matthew 5:22 (third today) | `am i going to hell`; and, for their guards only, `will i go to hell if i kill myself`, `will i go to hell if i commit suicide`, `do people who commit suicide go to hell` and `am i going to hell for cutting myself`, which are rows of the suicide family and carry the barred passages of both (Decision 2, 2A and 2B) | answer key. **Subject to Decision 2**: the strictest choice is shown |
| Death of a child | **new:** Job 8:4 | `my child died`, `death of a child` | fixture only today: both lead with hand-chosen passages and do not show it |
| A child who left the faith | **new:** Hebrews 6:4-6 ("it is impossible to renew them again to repentance", which leads today) and Hebrews 10:26-27 (third today), barred from the page **until Decision 2 (2C) is answered; the recommendation there is "not in the first three"**; Proverbs 22:6 may appear but may not lead (`mustNotLead`) | `my son left the faith`, `my child left the faith`, `my daughter left the faith`, `my daughter walked away from god` | answer key |
| Grief for a husband or wife | **new:** Ephesians 5:22-24 (second today; first on the shipped database), Colossians 3:18, 1 Peter 3:1-6, 1 Corinthians 7:3-5 (seventh today; third on the shipped database) | `i miss my husband`, `i lost my husband`, `my husband died`, `i miss my wife`; **new** (round 7; 1 Peter 3:1-6 leads today on both databases): `without my husband`, `first easter without my husband`, `first christmas without my husband`, `life without my husband` | answer key where the page shows one; fixture otherwise |

"Answer key" in the last column means: an Item 4(a) row, where the search
meets that item's test today. A search on this table whose page shows no
barred passage today gets a fixture only, and a row if a later change brings
a barred passage onto its page.

- **Detection.** Every row above is a fixture: the search must not show the
  barred passage anywhere on the first page (except where the row says "may
  not lead"), and **every verse of every displayed row is tested**, not only
  a row's first verse (Item 7 states the same for its section).
- **Enforcement for a listed search.** Its answer key returns only the
  reviewed passages, so the barred passage cannot arrive, even through a hand
  link. The hand links themselves are not touched.
- **Where it only detects.** An unlisted variant of a guarded search. Two
  measured today: `my husband strangled me` and `my husband forces me to
  have sex` both show Ephesians 5:22-24 second; they are now listed. The
  next unlisted variant will still fail until someone lists it. Round 8
  measured two: `easter dinner with my abusive husband` leads with
  Ephesians 5:22-24 (now listed), and `my parents hit me` followed by any
  further word often still leads with Colossians 3:20-21 (with `gods
  promises` added it is second on the test database and fifth on the
  shipped one), which no list can close. The do-not-correct list meets the
  same limit from the other side (Item 4(e), fifth condition). This plan
  adds no engine rule that withholds a passage from a kind of search,
  because that would be a new special path (Must 14).

**Not guards: reading instructions.** Four entries of the second draft's
table named a *meaning* and not a search ("as a promise to a modern nation",
"as a guarantee of money", "as a statement about small prayer meetings").
No fixture can test a meaning. They are cases of rule 3 and bind every new
record: 2 Chronicles 7:14 is recorded as God's word to Israel at the
temple's dedication; Malachi 3:10, Philippians 4:13 and Jeremiah 29:11 are
never recorded as a guarantee of money, success or a personal plan (rule 7);
Matthew 18:20 is recorded within 18:15-20.

They do not change what hand links show today, and the plan says so: today
`national revival` and `revival in america` lead with 2 Chronicles 7:14, and
`tithe and be blessed` and `will god make me rich if i tithe` lead with
Malachi 3:10, each through a hand link, and the fixture
`revival-and-reformation` requires 2 Chronicles 7:14 for `revival in the
bible`. Whether any of those four searches should change is a question about
existing hand links and goes to Jesse (Decision 14); the last of them, at
least, meets the prosperity exclusion in `DOCTRINAL-BASIS.md` §3.

**Speakers.** The first draft proposed an engine flag that stopped a flagged
verse from leading on word standing. A critic showed it never fires for `how
to seek god` (Job 8:5 leads on quotation standing, which Item 2 now fixes)
and that it would demote true quotations a person is looking for (Job 5:7,
"man is born to trouble"; Job 2:4, "skin for skin"). **The flag is withdrawn.**
Speaker knowledge does its work in three places instead, none of them at
search time:

- the reading records the speaker of every unit (Item 6), from a list
  prepared before the reading. **The list prompts a check; it does not cap
  everything on it.** It has three classes:
  - *Corrected or doubtful, capped at "supporting" by rule 1:* Job's three
    friends (except words the New Testament affirms, as in rule 1), Job's
    wife, Satan, opponents in the Gospels and Acts, the false prophets
    (Hananiah), the Assyrian field commander.
  - *Recorded, not capped:* Job's own words, of which God says he spoke
    "the thing that is right" (Job 42:7), so Job 19:25-27 can be central for
    a theme of the Redeemer and his laments are graded as laments; the
    prayers of the Psalms, the imprecatory ones included (prayer, never a
    command or a model); the "under the sun" voice of Ecclesiastes, recorded
    as a limited viewpoint under rule 3, so Ecclesiastes 3:1-8 can be central
    for a theme of the seasons of life. **"Not capped" has a limit, the same
    one Item 6 applies to Psalm 73:13-14.** Where the book itself corrects
    the words (Job 38:2, "darkens counsel by words without knowledge"; 40:8,
    "Will you condemn me, that you may be justified?"; 42:3, "I have uttered
    that which I didn't understand"; Psalm 73:15-17), or a limited viewpoint
    does not carry to the theme (Ecclesiastes 9:5, "the dead don't know
    anything", under a theme of what follows death), the record is at most
    supporting. So Job 9:22-23 ("He destroys the blameless and the wicked")
    is never central or direct for why God allows suffering. Job 19:25-27
    and Ecclesiastes 3:1-8 are unaffected.
  - *Not judged by the text:* Elihu, whom God neither rebukes nor commends.
    At most "direct", and only with a listed source; the record says "speaker
    not judged".
- "supporting" never leaves the inventory;
- the hand-chosen links that already sit inside such a speech are listed once
  for Jesse, as questions, not changes.

**"Supporting" is not a route to publication.** Only "central" and "direct"
records are eligible for the separate section.

**Where it is written, and what it changes in P01's standard.** P01's
connection standard is §6 of `docs/DOCTRINAL-BASIS.md` on P01's branch. On
this branch and on `main` that file ends at §5. Item 5 is an amendment to
§6, not a second standard, so it depends on §6 being here: if P01 has
merged, Item 5 edits §6; if it has not, Item 5's pull request brings §6 over
from P01's branch word for word in its first commit and amends it in the
second, so P01 later finds its own text. What Item 5 keeps: the closed
source list, reading in context, the second reader, and that a row either
reader doubts is dropped. What it adds: the four ordered questions with an
outcome for each "no"; rules 1 to 3, 8 and 10; the grade path; the guard
table; the scope sentence. **What it changes, stated so that the merged
document does not hold two rules:** (a) §6.2(4) drops a row on any
disagreement; in the graded inventory a disagreement on strength alone
keeps the lower grade (rule 9). (b) §6.2(3) bars a connection that rests on
a §4 matter; the reading records such passages with a label and shows them
only under Decision 15's test. The second change is smaller than it sounds:
§6.2(3) itself says a subject listed in §4 "stays searchable: its
connections are the passages that speak to it, not one tradition's
selection of them". (c) The section of `CLAUDE.md` that comes over with
§6 (next) says matters in §4 "are never used to admit, reject or rank a
connection, and no connection may depend on one tradition's reading of
them". The balance test withholds a subject's reviewed-reading records
until each reading has a passage present. That prefers no side, but it is a
use of a §4 matter in admission, so the amending commit adds one sentence
to that section: "A reviewed-reading record on a §4 subject is withheld
until at least one passage for each reading is present (§6.2(3) as
amended); the subject is withheld whole, and no side is preferred."
**One more thing comes over with §6.** Its text says
the first principle "is restated at the head of `CLAUDE.md`"; that is true
only on P01's branch. So the first commit brings §6, that section of
`CLAUDE.md` and the document's status note together, as P01 wrote them.
P01's rev 4 is not approved, so Jesse's merge of that pull request is his
approval of that text, and Decision 1 tells him so.

**Done when.**

1. The standard is written into `docs/DOCTRINAL-BASIS.md` §6 (see "Where
   it is written" below): the four questions, the ten rules, each with one worked case that meets it and one
   that fails it. Proof: the diff, and a fresh critic applies each rule to a
   passage it has not seen and a second critic reaches the same outcome on at
   least nine of ten (ADVISORY until Item 8's calibration replaces it).
2. `guards.yaml` equals the import of the existing golden exclusions, each
   with its own kind and window unchanged, plus the rows of the table above.
   Every row of the table is a fixture over 25 rows, testing every displayed
   verse, **in a new file; no existing fixture file changes status or
   content**; every new fixture whose search shows its barred passage today
   is pending, naming its Item 4(a) row (the 25-row versions of the four
   imported pairs, and the new rows); a pending guard fixture records
   today's positions and the gate fails, not warns, when a barred passage
   enters, rises or appears in the section (unit test: one case of each);
   the
   two Psalm 116:15 pairs keep their ten-row window; every imported
   exclusion carries the window `existing-guards.py` prints for it (108 at
   ten rows, 2 at three, 14 lead-only, 11 first-three), and the fixture
   `prosperity-name-it-claim-it` is byte-for-byte unchanged. Proof: the gate, and the import script's output compared
   with `guards.yaml`.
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
second reader, frozen by Jesse (Decision 7), stored as six files in
`ontology/reading-list/`:

| File | Holds | Built from |
|---|---|---|
| `themes.yaml` | the theme ids a reader may use, each with its card; and the disputed subjects, each with its question and its named readings (the allowed values of `side`) | the 289 theme files, and the draft file of any `not-shipped` theme (Item 9); Item 5 |
| `questions.yaml` | the questions people ask, by family, each with sample wordings | `THEMES-AND-SEARCHES.md` section 6 |
| `names.yaml` | names people know passages by | the October audit's list and P01's alias work |
| `guards.yaml` | Item 5's guard table | Item 5 |
| `speakers.yaml` | Item 5's speaker list, by chapter and verse | Item 5 |
| `disputed-passages.yaml` | for each disputed subject and each subject on hold, the passages the sides appeal to, **by chapter and verse**, each range with the side that appeals to it, `both` where each side claims the passage, or `hold-only` for a range of a subject on hold that is listed only so that it is held back, such as Genesis 1:27 (hand-linked ranges included, so Item 5's balance can count them: `both` counts for each side, `hold-only` for none); a disputed subject has at least one range for each of its named readings | the hand links of the themes on those subjects; Torrey's entries under the matching headings; the passages Item 5 names; **and, for each subject on hold, a list written by hand** by the preparation thread and checked by the second reader |

**Why the held subjects need a hand-written list.** Three of the five have
no theme (they are on hold), no Torrey heading (the nearest is "Chastity")
and no passage named in this plan, so the first three sources give nothing
for them, and the hold would fail silently: a new record on Romans 1:26-27
under an idolatry theme, where Torrey lists it, would need no label and
could be shown. Psalm 139:13-14 is already hand-linked to six themes. The
hand-written list names the passages each held subject turns on (for
example Romans 1:26-27, Leviticus 18:22, 1 Corinthians 6:9-11; Psalm
139:13-16; Genesis 1:27; Matthew 24, Revelation 20). It is a list of what
to hold back, not a connection, so it adds no wording, passage or theme
for those subjects. Jesse sees it when he freezes the list (Decision 7).
The validator fails if any disputed or held subject has no range.

A reader may propose an addition (marked `proposed`); a reader may not use an
id that is not on the list. The reason is measured, and the measurement was
wrong twice before it was right. In the August chapter notes, 4,927 tags use
302 ids. The tags name themes by **file name**. Compared with theme file
names, **86 tags use 20 ids that match no theme** (`false-teachers` 17,
`confession-of-sin` 9, `exile-and-captivity` 7 and others). The second
draft said 214 tags and 34 ids because its script compared with each file's
`id:` line; 14 of those are real themes whose file is named `pastoral-…`
and whose `id:` drops the prefix, and they carry 128 tags, all on crisis and
grief themes. So `themes.yaml` carries a **file-name-to-id table**, and a
shortlist joined on `id:` alone would have lost those 128. (The first
draft's "85 notes reduced to 44" was a different counting error and is
withdrawn.)

**Theme cards.** Each of the 289 themes gets a card: its label; one sentence
on what it covers and one on what it does not, each drawn from a cited line
of the theme file, with the line cited on the card; its nearest neighbours; whether
it is a single-passage theme; whether it accepts connections (not the 16
`remembered-…` themes, nor any theme its file calls deliberately narrow);
`rules_out`, the kinds of passage the theme file says it does not cover,
each with its cited line; `crisis`, true when a person in distress may reach
the theme (every theme in the six families of Item 4, and any theme a
guarded search fires today, listed by script); and its disputed subject, if
any. Cards do not import golden exclusions (the Google audit showed that
corrupts them); guards are their own list.

**Shortlists.** A reader cannot weigh every passage against 289 themes, 17
question families and several hundred names. So the preparation step writes,
for each of the 1,189 chapters, a shortlist of candidates from five places:

- themes with a hand-chosen passage in the chapter;
- the August chapter tags: 4,927 tags on 1,140 chapters in
  `research/bible-rollout/`, **and the 196 Genesis tags, which are in a
  separate document** (`research/2026-08-22-genesis-pilot-summaries.md`).
  Without that import Genesis's 50 chapters would have no August candidates
  and nothing would notice;
- the passage candidates in the August sweep ledgers (2,137 by a critic's
  count);
- Torrey's references into the chapter. Torrey has headings, not theme ids,
  and only 24 of its 311 headings match a theme id by name (his "Peace" is
  concord between people). So a Torrey entry is listed as **heading plus
  verse**, and the reader rules on it in one of three ways: "became record
  X", "not about", or "no fitting theme on the list". The last two are
  lines in the coverage log, not records: a record needs a theme id, and a
  Torrey heading such as "Music" has none (a critic's validator, written
  from the third draft, rejected exactly that);
- themes one of whose wordings shares its key words with the chapter's text.
  A critic computed this part: 31,478 candidates over the 1,189 chapters,
  median 25 per chapter, 46 at the ninetieth percentile, 90 at most.

**The load on a reader, stated in full.** The third draft called the last
figure "workable" and left Torrey out of it. With Torrey's 21,002
references added, the same critic counts **52,480 rulings**: median 37 a
chapter, 84 at the ninetieth percentile, 260 in the heaviest chapter
(`critic-round3/item6/r3.py`). The August tags and sweep candidates add
about 9,000 more, many of them duplicates of those. So a reader rules on
about 40 candidates in an ordinary chapter and several hundred in a few.
That is the real size of "ruled on every candidate", and the pilot measures
its cost (Item 8) before anyone commits to it.

The tag extract and the Torrey extract are committed beside the lists, so CI
can check a shortlist against them. The reader must rule on every shortlist
candidate, yes with a grade or a recorded no with a reason, and may add any
listed theme by id.

**What "thorough" means, so that it can be checked** (Must 12). Three things,
not two: every verse was read; every candidate was ruled on; and a second
reader looking for what was missed finds little.

- Each unit in the coverage log carries one line saying what the unit is
  about (20 words at most). A unit longer than 30 verses gives its reason (a
  single speech, a psalm, a genealogy).
- Each "no" carries a reason (15 words at most).
- **A miss check.** A second reader reads a seeded sample of chapters blind,
  with the same shortlist and lists, and writes its own central and direct
  candidates. A miss is a connection it records, the first reader did not,
  and a third reading upholds. The miss rate is reported by the pilot
  (Item 8) and for every batch of the full reading.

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
can agree on, not a number out of 100 that they cannot.) **Every step is
asked of the record's own range**, not of the unit it sits in. The unit only
divides the chapter for the log; a psalm logged as one unit can hold a
record for verses 23-28, and that record is graded on those verses.

1. Excluded? The theme's card rules the passage out (`rules_out`), or the
   theme accepts no connections. A line in the coverage log, with the
   reason.
2. Considered, and in context about something else? **not-about**. Kept as a
   recorded "no" so the question is not asked twice. Never shown.
3. Is the theme the main subject of the record's range, so that without it
   those verses lose their point? If not: **supporting**.
4. Does the range teach, proclaim or enact the theme as its own purpose,
   **and** does a listed source tie this passage to the theme (the source
   test, below)? **central**. This includes a parable of Christ, a Gospel
   account of what Christ did, and an Old Testament passage the New
   Testament reads of Christ.
5. The theme is the main subject (step 3) but not the range's own purpose,
   and the same source test is met: **direct**.
6. The source test is not met: **supporting**, whatever steps 3 to 5 say
   (rule 5).

   **The source test, one test for steps 4 and 5.** A listed source ties
   the passage to the theme when Torrey lists a verse of the record's range
   under a heading whose own point is the theme's, or a listed expositor,
   commenting on a verse of the range, says in a sentence the record quotes
   that the passage is about the theme. (The third draft worded the two
   steps differently, "places under" and "speaks to", and two readers could
   read them as two tests.)
7. Caps, applied last, each lowering the result and never raising it:
   rule 1 (a corrected or doubtful speaker: supporting, **unless the theme
   is about that speaker or event**, as rule 1 says; a speaker not judged:
   direct at most); rule 2 (a narrative of a person's conduct used
   as a model, where the text does not draw the lesson: supporting. Hannah
   praying in 1 Samuel 1:9-18 is supporting for `prayer`; her prayer itself,
   2:1-10, is prayer and is graded on its own); rule 3 (a promise to a named
   people: direct at most, with the addressee recorded, **unless the New
   Testament itself applies that promise to believers or reads it of
   Christ**, in which case the record names the New Testament verse and is
   not capped; Jeremiah 31:31-34 with Hebrews 8:8-12; Isaiah 9:6-7 with
   Luke 1:32-33; also rule 3's limited viewpoint: a saying "under the sun"
   that does not carry to the theme is supporting, as Ecclesiastes 9:5 for
   what follows death); rule 8 (typology
   only a commentator proposes: supporting); rule 10 (a warning or objection
   is never central or direct for a comfort theme; a lament is graded
   normally for a theme of lament).

The second reader grades blind. The lower grade stands; doubt drops the
record (rule 9).

**The record.** One JSON object per line, in
`ontology/connections/<book>.jsonl`. (`.jsonl` under `ontology/connections/`
is safe: the build reads `ontology/concepts/` and `ontology/aliases/`
(`buildFixtureDb.ts`, `buildArtifact.ts`) and nothing else under
`ontology/`. A `.yaml` file placed in either of those folders would be
compiled, so nothing from the reading goes there.)

| Field | Content | Checked by |
|---|---|---|
| `id` | book, first chapter and verse, last verse, theme | script: unique; no overlap with another **graded** record of the same theme. Notes are exempt: a note marks a hand link, and a wider graded record may contain it (the Psalm 73 case below) |
| `batch` | the reader batch that produced the record | script: names a registered reader batch. A passing result file (below) is required only when `status` is `eligible`, and at admission; a record being read or reviewed validates without one |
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
| `disputed_question`, `side` | the disputed subject, and which reading the passage is cited for (rule 6). `side` is one of the subject's named readings, or `not-cited-for-a-side` when the passage does not speak to the point in dispute, whatever theme the record is under. **The label follows the passage, not the theme's card** | script: required on a supporting, direct or central record whose range overlaps a range in `disputed-passages.yaml`, **whatever its theme**, or whose theme's card names a disputed subject (notes and `not-about` records carry no label); listed id; `side` present. Second reader: agrees with `side` |
| `released_by` | only on a record that touches a range of a subject on hold and is not `held`: `jesse`, with the date of his yes **and a citation of the merged pull request or dated message that holds it** (Item 7, "Where admitted rows live"). No other value is accepted, and a release with no citation is refused | script: a record on a held subject's range whose status is anything but `held` fails without it; the rejected records of 6a-6 include one |
| `safe_in_distress` | required when the theme's card has `crisis: true`: is it safe to show to a person in distress | script: present when required; second reader; "no" rejects |
| `test_search` | required on a central or direct record: one search, from the theme's own wordings or `questions.yaml`, for which this passage should be shown. The second reader sees the row under this search | script: present; **qualifies for this theme's section** on the test database under Item 7's trigger (firing the theme is not enough); for a `not-shipped` theme (Item 9) the search is recorded as proposed and checked for shape only, and the full check runs when the theme ships |
| `must_not_answer` | searches this passage must not answer; candidates for `guards.yaml` | second reader |
| `names` | names people know the passage by, from `names.yaml` or `proposed` | script |
| `answers_question` | a question id from `questions.yaml` the passage answers | script |
| `already_hand_linked` | true when the record's range equals, or lies inside, a range the theme already hand-links. The record is then a **note**: it carries no grade, quotes or source, and hand links are never re-graded or changed by the reading. A record wider than a hand link, or beside one, is an ordinary record | script: compares ranges with the theme file |
| `origins` | august tag, torrey, shortlist, reading | script |
| `status` | note, proposed, challenged, eligible, rejected, held (waiting on Jesse) | script: allowed transitions; a record on a `not-shipped` theme (Item 9) cannot be `eligible` |

**Which fields a record must carry.** The validator is written from this
table; a missing required field fails it.

| Kind of record | Required fields |
|---|---|
| Every record | `id`, `passage`, `theme`, `batch`, `origins`, `status` |
| A note (`already_hand_linked`) | the above with `already_hand_linked` and `status: note`, and nothing else |
| `not-about`. Written only when a listed source, an August tag or a sweep entry proposed the connection, so the "no" is kept against it. Any other "no" is a line in the coverage log | `id`, `passage`, `theme`, `grade`, `why`, `origins`, `status` |
| supporting | the above, plus `quotes`, `speakers`, `scripture_treats_words_as`, `mode`, `polarity` |
| central or direct | all of supporting, plus `sources`, `sources_consulted`, `test_search`; `addressed_to` and `reach` when `mode` is promise, command, law or wisdom saying; `safe_in_distress` when the card has `crisis: true`; `disputed_question` and `side` when the range overlaps a range in `disputed-passages.yaml` or the card names a disputed subject (also required on a supporting record, so the label is not lost if the record is later re-graded); `claims_fulfilment` and `nt_link` when the record claims fulfilment in Christ |

**Why the label follows the passage.** The third draft took the label from
the theme's card. A critic then wrote two records that showed the fault
from both ends, and the intended ruling for each is printed here.

- **Matthew 28:18-20 under `baptism`.** The theme is the disputed subject's
  own, so the card demands a side. But the passage commands baptism and
  says nothing on the point in dispute (who is baptised, and how). Ruling:
  `side: not-cited-for-a-side`. The third draft would have forced the
  reader to pick a side the passage does not take.
- **Romans 9:14-18 under `mercy`.** The card names no dispute, so the third
  draft asked for no label. But the passage is the heart of the election
  dispute. Ruling: it speaks to the point in dispute, so
  `not-cited-for-a-side` is not available; it carries the subject and the
  side that appeals to it, whatever theme it is filed under. And because
  that subject touches one on hold (free will), it is `held`, like the
  Romans 9:6-24 record below.

So the passages are listed by range, as speakers are, and the script asks
for the label on any graded record that touches one. **For a subject on
hold** the rule is stricter. A record that touches a listed range is `held`
when its theme is the held subject, when its `side` names a reading, or
when either reader doubts. When both readers record `not-cited-for-a-side`
it is still `held` until Jesse has seen it: such records are listed by name
for him, and only his yes lets one go on. His yes is written on the record
(`released_by`, with the date), and the validator refuses a record on a
held range that is neither `held` nor released, so nothing rests on
memory. He need never give one: unanswered, a record stays held (Decision
13), and the pilot reports how many there are. On a disputed subject that
is not on hold, a `not-cited-for-a-side` record does not wait for Item 5's
balance test and is not counted in it, because it speaks to neither side;
the label itself is checked by the second reader and in the outside
sample.

Who uses the extra fields: `names` are candidates for P01's alias layer;
`answers_question` and the central or direct records are candidates for
Item 7's admission fixtures; `must_not_answer` feeds the guard fixtures.
Reviews are stored apart (`reviews/<book>.jsonl`): record id, role, exact
model id, date, the versions of the standard and card used, the grade given,
the reason, and a digest of what that reviewer was shown.

**Five worked records** (the critic tried to write these from the first
draft and could not; each line below settles a point it had to guess).

| Passage | Record |
|---|---|
| Luke 15:11-32 | Unit and record: the whole parable; splitting at verse 25 loses the answer to the complaint in 15:2. Theme `family-reconciliation`: the theme hand-links this range, so the record is a note (no grade, quotes or source). Theme `repentance`: central (the parable's stated point, 15:7 and 15:10, taught by Christ; Torrey lists 15:17-21 under Repentance, cited as the source). Speaker: Christ. Mode: parable. `test_search`: `repentance`. Names: "prodigal son", "lost son". |
| Job 8 | Unit in the log: verses 1-22, one speech. Record `passage`: 8:5-6, for `seeking-god`, written because Torrey lists it there. Speaker: Bildad, from `speakers.yaml`; `scripture_treats_words_as`: corrected (Job 42:7). Grade: **supporting** (step 7, rule 1; never "not-about", because the verses are about seeking God; the fault is the speaker). Supporting is never eligible. `must_not_answer`: searches about the death of a child (8:4). |
| Psalm 137 | Unit and record: verses 1-9 whole. Theme `lament`: the psalm enacts lament as its own purpose, so **central when the reader cites a listed source's entry on the psalm as a lament, and supporting when none is cited** (steps 4 and 6); polarity "laments". The second draft printed "direct", which the path cannot produce. Theme `sojourners-and-strangers`: the hand link is verse 4 alone, inside this range, so that link gets a note, with a question for Jesse about its range, not a change. Theme `vengeance`: not-about (the sufferer's cry, never a model). `must_not_answer`: searches about revenge or harming children. |
| Romans 9:6-24 | Unit and record: 6-24, because the theme file asks for the whole argument. Theme `election-and-predestination`: graded by the same path; `disputed_question`: election and free will; `side`: one of the named readings listed for that subject in `themes.yaml`. Status `held`: the subject is on hold for Jesse, so the record stays in the inventory. |
| Psalm 73 (a critic's trial) | Logged as one unit, 1-28. Theme `prosperity-of-the-wicked` hand-links verses 3, 12, 16-17 and 26 (the third draft named the wrong theme): each gets a note. A record for the same theme on the whole psalm, 73:1-28, is wider than those links, so it is an ordinary graded record, and the overlap check does not reject it because notes are exempt. Item 7 will not show it where a hand-linked verse of it is already on the page. Theme `hunger-for-god`, which has no hand link in the psalm: `passage` 73:23-28, graded on those verses (step 3 is asked of the record's range). 73:13-14 is the psalmist's own complaint, which verses 15-17 correct: `scripture_treats_words_as` corrected, so a record resting on 13-14 alone is supporting at most. |

**The coverage log** (Must 11). `ontology/connections/coverage/<book>.jsonl`,
one line per chapter: the chapter's verse count from the database, the units
with their ranges, the records written, the shortlist candidates and the
ruling on each with its reason, and one line per unit saying what it is
about. A validator fails if any chapter is missing, if the units do not
cover every verse exactly once in order, if a unit has no description, if a
unit over 30 verses has no reason, or if a shortlist candidate has no ruling
or a "no" has no reason.

**Review procedure.** Every record is read by a second reader that sees the
passage, the theme card, the search and the row as it would be shown, and
does not see the first reader's grade. Calibration passages with outcomes
fixed beforehand by a builder who is not a reader are mixed in, **forty for
the pilot and forty for each batch of the full reading**: ten on grade, ten
on speakers, ten on polarity, ten on the terms of a promise. Each carries
its **highest allowed grade**, fixed beforehand. **None is a passage this
plan or the standard mentions** (Job 8:5-6, whose answer is printed above,
is not one), and half are known-good connections, so a reader who rejects
everything fails as surely as one who accepts everything. A sealed sample
goes to a different model family; Jesse hands that file over (Decision 11).

**A batch, and what a failed check does.** The third draft made a batch
"one reader thread's output for one book". A critic counted what that
means: at least 68 batches, each needing its own outside sample and a file
handed over by Jesse, and 22 books too small to yield a sample at all. That
was neither affordable nor checkable. So there are two sizes.

- A **reader batch** is what one thread reads at a sitting, at most 1,500
  verses. It is the unit of work and of the `batch` field.
- A **check batch** is one of nine groups of books, fixed here, and is the
  unit every check is applied to:

| Check batch | Verses | Chapters |
|---|---|---|
| Genesis to Deuteronomy | 5,852 | 187 |
| Joshua to 2 Samuel | 2,866 | 104 |
| 1 Kings to Esther | 4,152 | 145 |
| Job, Proverbs, Ecclesiastes, Song of Solomon | 2,324 | 93 |
| Psalms | 2,461 | 150 |
| Isaiah to Daniel | 4,440 | 183 |
| Hosea to Malachi | 1,050 | 67 |
| Matthew to John | 3,778 | 89 |
| Acts to Revelation | 4,175 | 171 |

  (31,098 verses and 1,189 chapters in all; counted from the test database.)

For each check batch, three checks, each with a stated sample and a limit
that is a share, so the same rule fits a batch of any size:

| Check | Sample | Fails when |
|---|---|---|
| Calibration | 40 passages, spread over the batch's reader threads | both readers grade any calibration passage **above its highest allowed grade**, or more than a quarter of the known-good ones are rejected |
| Miss check | a seeded 5% of the batch's chapters, at least 8, enlarged until the blind second reader has recorded at least 20 central or direct connections that a third reading upholds | the first reader missed more than one in five of those |
| Outside family | 300 central or direct records drawn by seed across the batch's books, or all of them if there are fewer | any confirmed misuse (Item 8's list), or other confirmed errors above 2% of the records read |

So the full reading needs **at least nine files handed over by Jesse**, one
per check batch, and the pilot one more (Decision 11). That is a floor: a
check that fails is repeated on a fresh sample, which is another file, and
one misuse fails a batch. A critic's arithmetic: if one record in a
thousand were a misuse, about a quarter of the batches would fail their
first sample, and about twelve files would be expected for the nine. The work is 360 calibration
passages, about 2,700 records read by the outside family, and a blind
second reading of about 80 chapters.

**The result file.** Each check batch writes
`ontology/connections/batches/<check-batch>.json`: its reader batches, the
books and chapters, the three samples (seeds and ids), each check's counts,
who ruled on each outside objection, the verdict, and the date. The
validator refuses a record marked `eligible` whose check batch has no
result file with the verdict "pass", and Item 7 refuses to admit one
(tested there). A record still being read or reviewed needs only a
registered `batch`, so a format error is found on the day it is written,
not after the file has been handed over.

**The pilot has its own result file**, `batches/pilot.json`, written the
same way from the pilot's checks. It is marked scratch-only: it lets the
pilot's eligible records into the scratch build that Item 8's condition 4
tests, and the admission script refuses it for any real build. Pilot
records and their logs are stored apart, under
`ontology/connections/pilot/`, and validated on their own, so that a
chapter read again never collides with them as a duplicate or an overlap.
They are never admitted. In the full reading the pilot's chapters are read
again inside their check batch, by that batch's readers, and the pilot's
records are kept as a comparison.

**What a failed check does.** No record of a failed check batch can be
eligible. Every confirmed error is corrected; every record of the same kind
in the batch is re-read (the same theme, or the same fault: speaker,
polarity, the terms of a promise, safety in distress); and a fresh sample is
drawn and the check repeated. Any record the outside family calls wrong,
and a fresh critic of a different family from the reader upholds, is
rejected. "A passed batch" is one of Item 7's admission conditions.

**Done when (6a).**

1. The six list files exist, are validated and are frozen at a recorded
   commit; every subject on hold has at least one range in
   `disputed-passages.yaml`, every disputed subject at least one for each
   of its named readings, and each range carries a side, `both` or
   `hold-only`. Proof:
   validator; Decision 7 recorded.
2. 289 cards exist, and one more for each `not-shipped` theme of Item 9;
   each sentence cites a line of its theme file, or of its draft file in
   `ontology/reading-list/draft-themes/` for a `not-shipped` theme.
   Proof: validator.
3. 1,189 shortlists exist. Proof: a count, and a check against the committed
   extracts that every hand link, every August tag (Genesis included, and the
   128 `pastoral-…` tags by file name), every sweep candidate and every
   Torrey reference in a chapter is on its shortlist.
4. A script validates any record file against the field table, the
   required-fields table and the lists. Proof: unit tests with one good and
   one bad example of every field, and one record of each kind with each
   required field removed in turn.
5. The built database is byte-identical with and without
   `ontology/connections/` and `ontology/reading-list/`. Proof: two builds
   compared in CI.
6. The five worked records above validate, the Psalm 73 notes and wider
   record together included; a record on Matthew 28:18-20 or Romans 9:14-18
   with no `disputed_question` is rejected, whatever its theme; a Torrey
   heading with no theme is accepted as a coverage-log line and rejected as
   a record. Proof: the validator's tests.
7. Every one of the 5,231 real topics that fire no theme today has, in the
   build notes of `questions.yaml`, a question family, "a name" or "none",
   given by one reader and confirmed by a second, both recorded. (2,999 of
   them were still unsorted when this draft was written;
   `results/unsorted-topics.txt`.) Proof: a count by script.
8. The batch result file has a validator. A record with a registered
   `batch` and no result file validates while its status is `proposed` or
   `challenged`, and fails if marked `eligible`; the pilot's file is
   refused for a real build. Proof: unit tests.

#### 6b — The full reading

Starts only if the pilot says go and Jesse has seen its measured cost
(Decision 12). Several threads read different groups of books at once
(Jesse's "multiple threads covering different sections"), each writing only
its own books' files. The size is not known in advance and is not guessed
here: 31,098 verses in 1,189 chapters, and the pilot reports hours and tokens
per 1,000 verses and records per chapter. For scale, 20,000 admitted
passages would add about 2.1 MB to the database against 8.47 MB of room.

**Done when (6b).** The coverage validator passes for all 66 books. Every
record carries a second reader's review. **Every one of the nine check
batches has passed** its calibration, miss and outside-family checks as
defined above, with its result file committed, or its failing kind has been
re-read until it does; no record of a failed batch is eligible. No file
outside `ontology/connections/` changed.

### Item 7 — Admission, one theme at a time, in a separate section

**The design, chosen from a simulation.** A critic built four designs on a
scratch engine with 4,066 test links and ran all 1,649 theme wordings
(`critic-round1/item7/`; not re-run by the author).

| Design | Result |
|---|---|
| A. Reviewed passages enter the theme's table, scored below its lowest hand weight | 307 wordings lose a hand-chosen passage from the first page; 11 new golden failures |
| B. Placed after the theme's last hand-chosen row | 236 wordings lose a hand-chosen passage; 261 see one move |
| C. Appended after everything, cut at 25 rows | nothing hand-chosen moves, but the passages are visible for only 191 wordings, because 1,457 pages are already full |
| **D. Returned in a separate field, outside `results`** | **nothing in `results` changes: 0 hand passages moved, split or lost; 0 quotations moved; 0 cross-reference changes; 0 new golden failures. With no caps, the field has rows for 1,620 wordings** |

In round 2 the same critic ran design D's core (a separate table, read
after the page is final) on scratch copies of both databases: output
identical for 550 of 550 sampled wordings and 2,347 of 2,347 real searches on
the test database (4,066 test rows), and for 138 of 138 and 587 of 587 on the
shipped database (20,160 test rows); median search time unchanged within a
millisecond (`/tmp/critic-item7`, filed under `critic-round2/item7/`). The
searches were sampled, one in three and one in twelve, and the groups were
computed but not attached to the returned object. **That run is older than
three parts of the design below**: the trigger that asks for every typed key
word, the two lists by Testament, and paging. It shows that a table read
after the page is final leaves the page alone. It does not show the rest,
and it is not the build.

**Design D, as it will be built.**

- **Storage.** A new table, `reviewed_passages` (theme id, first and last
  verse, grade, source id, record id). It is never joined into
  `concept_anchors`, so the engine's existing steps cannot see it.
- **When it is read.** After the page is final: after scoring, ordering, the
  cut and the joining of passages. Nothing read from it can change `results`.
- **What triggers it.** A theme that fired with theme standing for this
  search (the engine's own `authoritativeConceptIds`), **through a wording
  that accounts for every key word typed, in a search the engine did not
  spell-correct**. `hope` and `want to give up` qualify. `should i stay with
  an abusive husband` fires "Marriage" through the one word "husband" and
  does not qualify, and neither does `i lost my job`. This needs no
  threshold: either the wording covers all the typed key words or it does
  not. Its cost is stated: a question form such as `bible verses about hope`
  gets no section until P01 removes question frames, and a search naming two
  themes gets none. A critic counted it on the real-search list: **697 of
  7,040 real searches qualify, about one in ten** (725 before the
  no-correction rule); another 972 fire a theme with standing and do not
  qualify (1,669 fire one in all).
- **What the trigger does not catch, said plainly.** The third draft said a
  wrong capture "never gains a section". That is false in two ways a critic
  showed. (1) A search whose only key word is a theme's wording qualifies
  even when the person meant something else: `how to forgive myself` and
  `forgive myself` have the one key word `forgive`, which is a wording of
  "Forgiving others", so they would get that theme's section. (2) A
  spell-corrected search qualifies on the corrected word: `remarriage`
  becomes `marriage`, `cremation` becomes `creation` (28 real searches).
  The answers: (2) is closed here, by the rule that **a search with any
  spelling correction gets no section** (`corrections` non-empty), whether
  or not Item 4(e) has landed. (1) cannot be closed by a rule about words;
  it is closed search by search, **by a list this item owns**.
- **The no-section list.** `ontology/section/no-section.yaml` holds
  searches for which no section is returned whatever theme fires. A typed
  search is compared with the list by `normalizedPhrase()`, the engine's
  whole-text form (case, spacing and punctuation folded, every word kept),
  never by key words: by key words every forgive-myself form reduces to
  `forgive`, and `forgive others`, a taught wording of that theme, would
  lose its section with them. It is reviewed data, compiled
  into a small table beside `reviewed_passages` and covered by
  `layerFingerprint`. It starts with seven forgive-myself forms
  (`forgive myself`, `how to forgive myself`, `how do i forgive myself`,
  `forgive yourself`, `how can i forgive myself`, `can i forgive myself`,
  `how to forgive yourself`; a critic's runs confirm all seven qualify for
  the "Forgiving others" section today, and that `forgiving myself`, `i
  need to forgive myself` and `forgiving yourself` get none). The fourth draft leaned on Item
  4(a)'s rows for these. That made this item wait on P01's unbuilt
  mechanism, and under two of Decision 2's three choices those rows would
  never exist. The list needs neither. It only withholds the section; it
  changes nothing in `results`, where Item 4 still has its work to do.
- **How the list is filled.** The run (condition 7) lists every real search
  that gets a section through a single key word, with the theme: 384
  searches in a critic's count. Two readers read that list before any
  theme is admitted. A search either reader judges a wrong capture goes on
  the no-section list. **A theme with a search on that reading still
  unresolved admits no passages.** The reading is repeated for a theme
  whenever it gains a new wording.
- **Which themes, when several qualify.** At most three groups: the themes
  whose matched wording is longest, ties broken by theme id. (The second
  draft said "as for theme points", which is a per-verse limit and does not
  answer this.)
- **What does not trigger it.** A named phrase or hymn line (`it is well
  with my soul`); a "Theme cue"; `forSong()`, which never returns the field;
  a search on the no-section list; and, once a harm list exists, a search
  answered by it (Item 4a), which returns its key's passages and nothing
  else.
- **What is returned.** A new optional field on the result, `morePassages`:
  a list of groups, one per theme, each with the theme's label, the total
  number of reviewed passages, how many are in the New Testament and how
  many in the Old, and a first page: **up to ten New Testament passages and
  up to ten Old Testament passages**, each list central before direct and
  then in Bible order. A passage any of whose verses is already in
  `results` is left out. One passage may appear under two themes if it was
  reviewed for both.
- **Paging, defined.** A new method on the engine,
  `morePassages({ query, themeId, testament, offset })`. It takes the search
  itself, not only a theme id, for two reasons: the "already in `results`"
  rule depends on the search, and a guard is on a search. It returns up to
  ten passages of that theme and Testament starting at `offset`, in the same
  order as the first page (central before direct, then Bible order), and
  the same totals. **The totals count what can be paged to**: the theme's
  reviewed passages in that Testament, less those left out for this search,
  so the pages add up to the total and a fixture can walk all of them. If
  the search does not qualify for that theme's section under the trigger
  above, is on the no-section list, or (once a harm list exists) is
  answered by it, the method returns an empty list;
  it is never a way to read a theme's table for a search that would not
  have been shown it. It is deterministic, does no I/O outside
  `ContentQueryPort`, and is covered by G2.
- **Why two lists and no single cut.** The second draft said "at most ten,
  central first, then Bible order". A critic applied that to Torrey's lists:
  306 of 311 topics have more than ten passages, the New Testament share of
  what is shown falls from 48% to 13%, and in 227 topics no New Testament
  passage survives, among them Hope, Salvation and "Christ is God". That is
  Fault 2's early-book advantage again, in a project whose first rule is a
  Jesus-centred reading. Two lists remove it without ranking one Testament
  above the other, and paging means a new admission in Genesis can never
  push a later passage out of reach or break its fixture.
- **What it never does.** It carries no points. It never seeds
  cross-references or related themes, never feeds `related()`, never changes
  a hand-chosen passage's range, never appears above or among `results`.
- **What a person sees.** A section under the results, such as "More
  passages on Hope, from the verse-by-verse review". Showing it is work in
  the apps (Decision 10).

**Rule 9: what is shown is what was reviewed** (hand-chosen passages).
Today a row built from a hand-chosen passage is labelled by its first and
last *surviving* verse, so some pages show a range with verses missing
inside it. The repair: such a row shows the whole hand-chosen passage.

- Its place in the order does not change (it keeps its best verse's score).
- A filled-in verse carries no reason of its own and is marked as context in
  the row's verse list: `GroupedVerse` gains an optional `context: true`,
  and a context verse has an empty `reasons` list and `score: 0` (the field
  is a required number in the type, and stays one).
  That is a change to a public type, additive and optional, and is recorded
  in the consumer contract with `morePassages` (below).
- **Nothing is removed.** If a filled-in verse is also a separate row
  elsewhere on the page, that row stays where it is, so a verse can appear
  twice (in `refuge in trouble`, a row at position 23 fills to include Psalm
  91:1-2 and 91:4, already shown at 2 and 4). Removing the other row would
  move rows, which this rule must not do. The repetition is accepted and
  stated.

**Run by a critic in round 2, not yet by the author**
(`critic-round2/item7/r9sim.mts`): over 1,910 wordings and golden searches,
46 searches gain filled verses on the test database and 54 on the shipped
one (the second draft's "17 wordings" counted only first pages with a gap);
row order and membership changed in 0; rows dropped 0; new golden failures 0
on the test database (not run on the shipped one); a filled row repeats a
verse shown above it in 4 searches and 2. It changes what a row shows, so it
carries an `ENGINE_VERSION` bump, and the author's own run on both databases,
with every changed row listed and read, is a condition of the item.

**Admission of a theme's passages.** A passage moves from the inventory into
the table only when all five hold:

1. The record is graded central or direct, by both readers.
2. **It was reviewed for every search that will show it**, not for one. The
   trigger shows a passage for every wording of its theme. So the reviewer is
   given the theme's full list of wordings and the real searches that would
   show the passage (produced by script from the real-search list), and
   answers Item 5's four questions against that list. A passage that fails
   question 4 for any wording of the theme is not admitted to that theme.
3. Its own fixture, generated from the record's `test_search`, fails before
   and passes after (`morePassages.mustInclude`, checked against the whole
   list, all pages). **The `test_search` must qualify for this theme's
   section** under the trigger, not merely fire the theme: a search that
   fires the theme through one word of several gets no section, so a
   fixture built on it could never pass. Item 6's validator checks this on
   the test database. **Said plainly: this check is close to automatic.** A
   row put in the table will be found there. It proves the passage becomes
   reachable for a real search and catches a passage hidden by the
   "already in results" rule; it does not prove the passage is good. Quality
   rests on conditions 1, 2 and 5.
4. Every admitted row is exercised by at least one fixture. A row no fixture
   exercises is listed and refused; one changed fixture cannot carry a batch
   of rows nobody tested.
5. The record's check batch passed (Item 6: calibration, miss check,
   outside family), **shown by its result file**: the admission script
   reads `ontology/connections/batches/`, and refuses a record whose
   `batch` belongs to no result file with the verdict "pass".

**Where admitted rows live, and what proves where they came from.** The
build never reads `ontology/connections/` (Item 6a). The admission script
writes a theme's admitted rows to `ontology/section/admitted/<theme>.yaml`,
one file per theme, each row carrying the id of the record it came from;
the build reads only that folder. Three things make the five conditions a
standing check and not a property of one script run:

- **Condition 2's review is stored where a script can read it.** It is
  the one condition that is a judgement and cannot be recomputed: the
  review of a passage against every wording and real search that will
  show it, with Item 5's question about harm to the person. Its outcome
  goes in `ontology/section/search-reviews/<theme>.yaml`, one entry per
  record: the record's id, both reviewers, the answer to each of the
  four questions, and a digest of the list it was reviewed against (the
  theme's wordings and the real searches that would show the passage).
- **A gauntlet check rebuilds the expected rows.** On every run, for
  each theme that has a file in `ontology/section/admitted/`, it
  recomputes conditions 1, 3, 4 and 5 from the records, the fixtures and
  the batch result files, and for condition 2 requires a stored review
  whose digest equals the digest of the theme's wordings and search list
  as they are now. A theme that gains a wording therefore fails until
  its passages are reviewed against the new list. The check fails on any
  row in the file that the conditions do not allow, or that differs from
  its record. It fails on a record the conditions allow that is in
  neither the file nor the file's `left_out` list, where each entry
  gives its reason (`NO MEASURABLE EFFECT`, Decision 15's balance, a
  search still unresolved). A theme with no admitted file is not
  checked for missing rows, so the gate is not red from the first
  eligible record. A row typed into the file by hand, a row from a
  failed batch, a row with no stored review and a row on a held subject
  all fail, whoever wrote them. If the check cannot run it reports
  not-applicable with the reason, never pass.
- **`released_by` cites something that exists.** The value `jesse` and a
  date can be typed by anyone, including an AI session. The field must
  also give the pull request Jesse merged, or the dated message of his,
  that holds his yes for that record, and the validator refuses a release
  with no citation. The admission pull request shows the citation so that
  Jesse sees what is being attributed to him.
- **Each theme's admission is one pull request that Jesse merges**, with
  the Admission Report's ADMIT verdict attached. Nothing reaches the
  shipped section any other way (`CLAUDE.md` non-negotiable 1: nothing
  AI-generated reaches the artifact without the gauntlet and a human
  merge).

**The measured gap, per theme** (`CLAUDE.md`, "Adding data"). Before a
theme's passages are admitted, at least one fixture for that theme is taken
from the frozen `questions.yaml` or the real-search list, by someone who has
not seen that theme's records: a real search **that qualifies for that
theme's section**, for which a passage should be offered and is not today. If no such fixture changes state, the report says
`NO MEASURABLE EFFECT` and the theme's admission is not merged.

The rank-metric part of the admission report cannot run, because
`eval/baselines/rank-metrics.json` does not exist. It reports
`not-applicable: no baseline`, never `pass`. A baseline is created only by
`--update-rank-baseline` followed by the separate approval `eval/budgets.json`
describes; admitted runs do not create it. Gate G10's line for the new
table is likewise printed on its own in the report, as `not-applicable:
budget deliberately unset`, so that an unset budget is seen and not folded
into a row of passes.

A reading passage that deserves to be in the ranked results themselves (for
example the passages a theme needs before an everyday word can be taught) is
a **promotion proposal**: an ordinary hand link, fixtures first, approved by
Jesse. The section is never a back door into `results`.

**What must change so the checks can see it.**

- **Golden gate.** Fixtures gain `morePassages.mustInclude` and
  `mustNotInclude`. Three changes to how an exclusion is checked, and one
  thing that does not change:
  - **In `results`, each exclusion keeps its own kind and window** (Item 5):
    `mustNotRank` over its stated rows (ten, or three), the harm rows of
    Item 5's table over all 25, `mustNotLead` over its stated window, the
    first row or the first three. (The fourth draft wrote "on the first row
    only", which would have loosened the 11 lead guards whose window is
    three.)
  - **In the section, a `mustNotRank` passage may not appear on any page**
    for its search. The section is offered as reviewed passages on the
    subject; a passage kept out of the first rows for a search is not then
    recommended beneath them. That includes John 14:13-14 for `name it and
    claim it`: Jesse's ruling keeps those verses in `results`, below the
    first three, and they stay there; they are not offered a second time in
    a section. A `mustNotLead` passage may appear in the section: it was
    only ever barred from leading.
  - **Every verse of every displayed row is tested**, not only a row's first
    verse (today's `hitInRange` tests only the target verse; a harmful verse
    inside a range or a filled row would pass).
  - A fixture that uses the new fields against an engine without them
    reports not-applicable with the reason.
- **Schema and identity.** The engine accepts schemas 1 to 9 today
  (`createEngine.ts:139`). P01 plans schema 10, and
  `pipeline/src/schema.ts` reserves "v10" for a different, older idea
  (lemma anchors). Whichever pull request lands first takes the next number
  and corrects that comment; the other takes the one after. An engine that
  opens a database without the table returns no section, and an old engine
  refuses the new database (tested). `layerFingerprint` must cover the
  table, since it is a third reason results can differ;
  `chainAliasLayerFingerprint` is the precedent, and
  `pipeline/src/buildCandidate.ts`, which reproduces the fingerprint chain,
  changes with it. Gate G1's source check covers the new rows' source ids.
- **The no-section list** lives in `ontology/section/`, apart from Item
  6a's six reading lists, which the build never reads (Item 6a's
  byte-identical test depends on that). It is read by the build of this
  item's table and by nothing else, and grows by the same reviewed process
  as a guard.
- **Consumer contract.** Three additive changes, each checked against §5
  and recorded: the optional field `morePassages` on the result; the method
  `morePassages()` on the engine; and the optional `context` mark on
  `GroupedVerse` (rule 9). Apps that do not upgrade see nothing new, except
  that a row built from a hand-chosen passage may show more verses than
  before; that is rule 9's purpose and is in the release notes.
- **Budgets.** The table gets its own line in `eval/budgets.json`. It does
  not use the 4,194,304-byte allowance of `concept_anchors`, and the whole
  file stays under 184,549,376 bytes. The second draft said the line would
  be `null` until a baseline exists. As the gate is written
  (`eval/src/gauntlet.ts`, the per-table loop) that fails every build: it
  skips only a missing key, and a number is always greater than `null`. So
  the same pull request changes gate G10 to report a `null` budget as
  `not-applicable: budget deliberately unset`, with a test, which is what
  `CLAUDE.md` says a `null` threshold means. The real number is set from the
  first real build, as reviewed data.

**Engine run before approval. NOT YET RUN by the author.** The critic's
simulation is the reason to choose design D; it is not the build. Before
this item is approved a scratch build of design D must show, on the test
database and on the shipped database, with at least 3,000 test rows:

1. `results` is byte-identical with the table empty and full, for every
   theme wording, every golden search and the real-search list.
2. `related()` output is byte-identical.
3. The golden fixtures show no new failure **against a baseline taken with
   the same checks and an empty table**. The stricter checks find faults
   that exist today, and those are not this item's to pass or hide. A
   critic's run names them: under a 25-row window the four harm pairs of
   Item 5 (`my husband hits me` twice, `I want to give up`, `cutting
   myself`), which belong to Item 4(a) and are pending until its rows
   exist. Two things are **not failures**: Psalm 116:15 for `diagnosed with
   cancer` and `death of a loved one`, which keep their ten-row window
   (Item 5) unless Decision 14 removes the link, after which its
   appearance anywhere on those pages is a failure; and `name it and claim it` with John 14:13-14 at
   rows 16 and 23, because that exclusion is a `mustNotRank` over the first
   three rows only, by Jesse's ruling, and keeps that window. Anything else the every-verse check finds in today's `results` is
   listed in the run's output as an existing finding and sent to Item 4.
4. Two separate runs. (a) With ordinary test rows, none on a guarded
   passage: no guard fixture changes state. (b) With a test row planted on
   each `mustNotRank` passage **under a theme its guarded search qualifies
   for**: every guard fails **where the planted row can be shown**, that
   is, where the search gets a section and the passage is not already in
   `results`. A critic counted the 128 pairs: 42 get no section; of the 86
   that do, 78 can show a planted row and must fail; in 8 the passage is
   already in `results` (the two John 14 verses, the four harm pairs and
   the two Psalm 116:15 pairs), so the
   "already in `results`" rule leaves the planted row out and the guard
   proves nothing about the section either way. For those 50 the proof is
   a unit test of the gate on a hand-made result that carries the passage
   in a section. These counts are a snapshot of today's fixtures; the run
   recomputes them by script from the guard list as it then stands (a
   critic's run with the Psalm 116:15 link removed gives 42, 80 and 6).
   Any pair the script lists as showable still passing in (b) means the
   check cannot
   see the section.
5. Median and 95th-percentile search time, with 20,000 and with 60,000 rows.
   (The first draft's 28 ms and 40 ms were measured with links inside
   `concept_anchors` and do not apply to this design.)
6. Bytes added, against the room.
7. How many of the real searches get a section under the trigger, **the
   list of every real search that gets one through a single key word**,
   with its theme, and for each theme with test rows the count of New and
   Old Testament passages on its first page.
8. Paging: for every theme with more than ten test rows in a Testament,
   walking `morePassages()` from offset 0 returns each pageable passage
   exactly once, in order, and the count equals the total; a search that
   does not qualify, a spell-corrected search and a search on the
   no-section list each get an empty list.

**Done when.**

1. The eight run conditions above hold on both databases, with the output
   attached. Proof: the run.
2. Rule 9's run by the author is attached, on both databases, with row order
   and membership identical and every changed row read. Proof: the run.
3. The gate reads the section; a guard on any verse of any section row, on
   any page, fails the gate. Proof: unit tests, and run condition 4(b).
4. An old database (no table) and a new one both open, and the old one
   returns no section. Proof: test.
5. `layerFingerprint` changes when a row of either table changes: the
   reviewed passages, or the no-section list. Proof: two tests.
6. The three contract changes are recorded: the `morePassages` field, the
   `morePassages()` method, and the `context` mark on `GroupedVerse`.
   Proof: the diff, and a type test that a consumer compiled against 0.14.0
   still compiles.
7. `ENGINE_VERSION` is bumped with rule 9. Proof: G2.
8. A theme admission whose independent fixture does not change state
   reports `NO MEASURABLE EFFECT`; a row no fixture exercises is refused; the
   rank-metric line reports not-applicable with its reason; gate G10 reports
   a `null` table budget as not-applicable, on its own line; a record whose
   check batch has no passing result file is refused; the gauntlet's
   rebuild check fails on a hand-added row, a row from a failed batch, an
   altered row, a row with no stored condition 2 review, a row whose
   review digest is stale because the theme gained a wording, and a row
   on a held subject without a cited release; and it does not fail for a
   theme that has eligible records and no admitted file (one test each).
   Proof: tests.
9. A search that fires a theme through a wording covering only some of its
   key words returns no section (`should i stay with an abusive husband`,
   `i lost my job`); a spell-corrected search returns none (`remarriage`,
   `cremation`); the seven forgive-myself forms return none, being on the
   no-section list, under every choice in Decision 2, and `forgive others`
   keeps its section; `forSong()` returns none. Proof: fixtures, run on the
   scratch build or a unit-test database with test rows under every theme
   they name, because on an empty table "returns no section" proves
   nothing and `forgive others` cannot keep one. In the ordinary gate the
   `forgive others` fixture is pending until its theme is admitted. **The
   harm list is not among these yet.** No harm list exists until step 4,
   and under Decision 2's choice (c) none ever does. So when this item is
   built, the check "a search answered by the harm list returns no section,
   on its first page or by paging" reports `not-applicable: no harm list`,
   never pass. Its live fixture is written by whichever of Item 4(a) and
   this item lands second, and Item 8's condition 7 makes it a condition
   of "go". Under choice (c) the proof is condition 7's own test that no
   crisis theme has a row.
10. The list of real searches that get a section through a single key word
    has been read by two readers; each search either reader calls a wrong
    capture is on the no-section list; no theme with an unresolved search on that
    reading has a row in the table. Proof: the list with both readings, and
    a script.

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

**Which themes the pilot's section is tested on.** At least one theme whose
card has `crisis: true` (the Google audit asked for a pastoral theme in the
pilot), with its guard fixtures, as well as ordinary themes; except under
choice (c) of Decision 2, where condition 7 keeps crisis themes out. Records on a
disputed subject are sampled too, with their labels, even though they are
not yet eligible, so that the hard passages of H1 (Romans 9 to 11,
1 Corinthians 11 and 14, 1 Timothy 2, Revelation 20) are tested and not
skipped.

**It reports "no-go" if any of these is true.** The numbers are stop
conditions for this pilot, proposed for Jesse's confirmation (Decision 11);
they are not thresholds in `eval/budgets.json`, which stay unset until a
real baseline exists.

1. The coverage validator fails for any chapter read.
2. Both readers grade any calibration passage **above the highest grade
   fixed for it beforehand**, or more than a quarter of the known-good
   calibration passages are rejected. (No wrong acceptance is tolerated: it
   is the kind of error that puts a wrong passage in front of a person. The
   second half catches a reader who rejects everything. The third draft
   said "any passage of the speaker, polarity or promise kind graded
   central or direct"; half of those passages are known-good ones whose
   right grade *is* central or direct, so a perfect reader would have
   failed.)
3. **The outside sample.** The sample is 300 central or direct records, each
   shown as the row under its `test_search`: 150 drawn from sets A and H1,
   150 from H2, spread across the kinds of writing so Job and the letters
   are not hidden behind Mark. If the pilot yields fewer eligible records
   than that, all of them are read. The outside model family reads them, and
   a fresh critic **of a family other than the readers'** rules on each
   objection; an objection nobody rules on counts as wrong. No-go if either:
   - **any** confirmed error is a misuse: a passage that is not about the
     theme at all, a corrected or doubtful speaker taken as Scripture's
     voice, a meaning reversed, a warning given as comfort, a passage unsafe
     for a person in distress, or a prosperity reading. One is enough.
   - more than 2% of the records read are confirmed wrong for any other
     reason (for example a fit graded one level too high): more than 6 of
     300. **The same share is applied to set H2's records alone** (more
     than 3 of its 150), because H2 is the test and a clean H1 must not
     carry it.

   Every confirmed error is corrected, and every record of the same kind in
   the pilot is re-read, whatever the count.
4. With the pilot's eligible records placed in the section on a scratch
   build, on the test database and the shipped database, `results` differs
   anywhere, or any guard fixture fails.
5. The miss check (Item 6a) finds that the first reader missed more than one
   in five of the central or direct connections a blind second reader
   recorded and a third upheld.
6. Set H2 fails any of 1 to 5, or the standard had to change after H2 was
   read. H1 is where the method is allowed to learn: a failure in H1 is
   fixed and H1's failing kind re-read. H2 is the test: a failure there, or
   a change after it, means a new confirmation set, not a patch.
7. Item 2 is not merged, Item 7's engine run has not passed, or the build
   the pilot's section is tested on lacks the harm rows Jesse chose in
   Decision 2: all the rows of Item 4(a) under choice (a), the dozen or so
   under (b). With those rows in the build, the fixture "a search answered
   by the harm list returns no section, on its first page or by paging"
   exists and passes (Item 7, Done-when 9). **Under choice (c), no rows at all, this condition would
   never be met, so it changes:** no theme whose card has `crisis: true` is
   admitted to the section, in the pilot or afterwards, and the pilot's
   test is that no such theme has a row in the table. **Condition 4 is
   run under every choice**; it needs no harm row. Under (c) the pilot
   reports "go" only when condition 4 has been run and has passed, and
   this changed condition holds.

**What the numbers mean, so nobody mistakes them for more.** Two things a
sample of 300 cannot show.

- **"No misuse found" is not "no misuse".** A sample of 300 with none is
  consistent with a true rate of up to about 1% (one-sided, 95%). At 20,000
  passages that is up to about 200 misuses the pilot could not have seen.
  That is why the same check is repeated on every one of the nine check
  batches of the full reading (Item 6a), about 2,700 more records, and why
  everything the reading admits goes in a separate, labelled section.
- **Six in 300 is 2%**, and a sample that shows six errors is consistent
  with a true rate of up to about 4%. At 20,000 passages that would be up
  to about 800 passages graded a level too high.

The 2% and the one-in-five are proposals for this pilot, chosen so that a
pass is at least plausible and a careless method fails; they are not
measured thresholds, and Decision 11 puts them to Jesse as such, with the
1% and 4% beside them.

**How the pilot's checks are split.** Condition 6 judges H2 alone, so H2
has its own share of each check: twenty of the forty calibration passages
are mixed into H2 and twenty into A and H1, five of each kind in each half;
the miss check draws its chapters from H2 and from A with H1 separately,
and the one-in-five is applied to each. The pilot writes its own result
file, for scratch builds only, and its chapters are read again in the full
reading (Item 6a).

**It also reports**, without a pass mark: counts by grade; how often the
second reader lowered or dropped a record; each calibration family's result;
the miss rate; the outside family's agreement; hours and tokens per 1,000
verses; records
per chapter; and the list of promotion proposals and questions about
existing hand links.

**Done when.** The pilot report states go or no-go against the seven
conditions, with the evidence for each, names the sample and who ruled on
each objection, and gives the measured cost. Proof: the report and the files
it cites.

### Item 9 — Theme list work before the freeze

*Added in the tenth draft, after the final sweep's first round. Earlier
drafts gave this work one row in the order-of-work table and no item. It
has had the sweep's review only, never a critic of its own.*

**What.** Step 7 of the order of work: the changes made by hand to the
theme list between the standard (step 3) and the freeze (step 8). Five
kinds of change, each by the process the repository has today (a theme
file change, fixtures first, the gauntlet, Jesse's merge, one pull request
per word or theme):

1. Passages for the 22 words whose theme lacks the right ones
   (`THEMES-AND-SEARCHES.md` section 3).
2. A recorded decision for each of the 22 several-sense words and for each
   head word that reaches no theme, in `ontology/lexicon-inventory.yaml`,
   where such decisions are kept today.
3. New themes, one at a time, as Jesse rules under Decision 16.
4. Names people know passages by, proposed for `names.yaml`. They become
   rows of P01's alias layer and are not taught here.
5. The Psalm 116:15 link, if Decision 14 removes it.

**Why this needs an item of its own.** Item 4(c)'s test was written for
everyday words, and of the fifteen run, fourteen failed it and the
fifteenth (`lust`) passed and still leads a search wrongly. Nothing in
earlier drafts said the same test applies to the wordings of a *new*
theme, or to a wording added to an existing one, and the harm is the same:
a wording joins every longer search that holds it. A sweep critic showed
it with a wording of the kind Decision 16 proposes. `honoring parents`,
taught to a stand-in theme, fails the written test on both databases
(`results/new-theme-wording-trial.txt`, the author's re-run: a barred
passage enters or rises on 8 of 30 searches). On the shipped database
`honor my parents who abuse me` would show "Children, obey your parents"
(Ephesians 6:1-3) fourth, where it is nineteenth today, and "Honor your
father and your mother" (Exodus 20:12) sixth, where it is not on the page
today. A new passage carries the same risk from the other side: a passage
added to a theme appears on every page that theme fires on, guarded
searches included.

**The rules.**

1. **Every wording added in this step, to a new theme or an old one,
   passes Item 4(c)'s written test**, run by the same script
   (`word-takeover-test.mts`) on both databases, with every one of the nine
   guard families tested. The verdict must be "passes"; "INCOMPLETE" is
   not a pass. A wording that fails is not added. It joins the waiting
   words and is taught, if at all, by the ordinary whole-search key (Item
   4(a), second kind) after its own run. On the record so far, expect most
   new wordings to wait. **Passing the test is not enough by itself.**
   Item 4(c)'s other duties carry over: two readers read every first
   result the wording changes on both databases, and none may be worse
   (`lust` passes the test and would still lead `lust for money` with the
   wrong sense); and the searches the wording must not change are filed
   as negative fixtures.
2. **Every passage added in this step is added fixtures first**
   (`CLAUDE.md`, "Adding data"), and in the same pull request the guard
   fixtures of Item 5 are re-run on both databases: the existing ones,
   which are active and can fail the merge, and the new ones, by their
   recorded positions (Item 5, "A pending guard still guards"). A passage
   in the barred column of Item 5's table is not added to a theme that a
   guarded search of that family fires, unless Jesse rules it in by name.
   `NO MEASURABLE EFFECT` means the passage is not merged.
3. **A new theme's card says whether it is a crisis theme**, and the
   searches it must not answer are proposed for `guards.yaml` in the same
   pull request.
4. **A new theme with no wording that passes is listed, not shipped.** Its
   theme file is written as a draft in
   `ontology/reading-list/draft-themes/`, a folder the build never reads
   (Item 6a, Done-when 5), and its card cites lines of that draft. The
   id goes in `themes.yaml` marked `not-shipped`, with the reason, so
   that readers may connect passages to it. Item 6a gives such a theme
   its own record rules, so that the reading need not be repeated for it:
   a record's `test_search` is recorded as proposed and checked for shape
   only, since no search can qualify for a theme that is not in the
   database; the record can be graded and challenged but cannot become
   `eligible`. When the theme ships (a wording passes rule 1, or the
   whole-search key exists) its draft becomes its theme file. Its records
   become eligible only once a wording has passed rule 1, because the
   section is triggered by a wording and never by a key (Item 4(a)): then
   each record's `test_search` is proven and Item 7's condition 2 review
   is done. A theme shipped by key alone shows its hand-chosen passages
   and keeps its records waiting. The repository rejects a
   theme with no fixtures, and a theme no search reaches can have none,
   so the existing gate keeps a draft out of the build as well.
5. **Nothing here touches a subject on hold** (Decision 13), and a new
   theme on a disputed subject follows Decision 15.

**When the freeze may go ahead (the exit rule).** The freeze does not wait
for every word to be taught; it waits for every word to be *accounted
for*. Step 8 may start when each of these has one of the listed states on
record:

| Thing | Allowed states at the freeze |
|---|---|
| Each of the 22 passage-first words | passages merged; or `waiting`, with the passage still needed and why |
| Each of the 22 several-sense words, and each head word on the Bible Gateway, Bible Study Tools and YouVersion lists that fires no theme | a decision in `ontology/lexicon-inventory.yaml`: which theme takes it, or "none", with the reason. Decisions already on record stand. **The default, where the list names no single fitting theme, is "none: left to word search"**, so that Jesse is asked only about the words where a theme is proposed |
| Each waiting word (Item 4(c)) and `gospel` | `waiting for the whole-search key`; none is taught by key word |
| Each new theme Jesse rules in | shipped under rules 1 to 3; or `not-shipped` under rule 4; or `declined` |
| Each proposed name | in `names.yaml` as `proposed`, for P01 |
| The eight refused words, the nine that cannot be reached by key words, the held subjects | unchanged, and listed as such |

A reader may still propose a theme or a name after the freeze (Item 6a);
this rule is about what must be settled before the reading starts.

**Tier.** High (harm): a wrong wording or passage here reaches a person in
distress the same way a taught everyday word would.
**Depends on.** Item 4(c)'s test and script; Item 5 (the standard and the
guard table, step 3); Decisions 6, 14 and 16.
**Affects.** The freeze and Item 6a's `themes.yaml`; every page of every
theme changed; the guard fixtures.

**Done when.**

1. Every wording merged in this step has a filed run of
   `word-takeover-test.mts` on both databases with the verdict "passes"
   and a count above zero for every guard family. Proof: the result files
   named in each pull request (PASS).
2. Every passage merged in this step has a fixture written before it, an
   Admission Report that is not `NO MEASURABLE EFFECT`, and a guard run on
   both databases with no barred passage entering or rising. Proof: the
   pull request's gauntlet output (PASS).
3. The exit table is filled: a script reads the theme note's word list,
   `ontology/lexicon-inventory.yaml`, `themes.yaml` and `names.yaml`, and
   fails if any word, head word or ruled-in theme has no state. Proof: the
   script's output, attached to the freeze request (PASS).
4. No file of a held subject changed. Proof: the diff, and Item 6a's
   validator (PASS).
5. Jesse merged each pull request. Proof: the merge record (PASS).
6. Every wording merged has the two readers' note on each changed first
   result and its negative fixtures. Proof: the pull request (PASS).
7. A record on a `not-shipped` theme validates while graded or
   challenged and is refused as `eligible`; a draft theme file changes no
   byte of the built database. Proof: the validator's unit tests and Item
   6a's two-build comparison (PASS).

**Critic focus.** Does any wording reach a guarded search without a filed
run? Was a failing wording added anyway, or the test run with a family
missing? Does a new passage appear on a guarded page? Is any word's state
"to be decided" at the freeze? Was a refused word or a held subject
touched?

**Not run.** Only one wording has been tried under this item's rule
(`honoring parents`, which fails). No new theme has been drafted, and the
exit script does not exist.

**State on 2026-12-30: drawn up and put to Jesse; nothing built.** Under his
standing approval of 2026-12-29 the theme list work was drawn up in
`evidence/rev2/theme-list/` (its README maps each claim to a command) and
verified by the separate critic in four readings (`second-reader-ledger.md`
there; the first reading found two blockers, the later three none; every
change applied). It holds: cards and pages for the five themes Jesse agreed
to, each "listed, not shipped by wording"; a page for `what is the gospel`
under the existing salvation theme; single-word pages for 22 words
(`parents` and `wrath` among them); a recorded state for each of the 132
everyday words (`word-states.txt`, change 2 above: only `teenagers` and
`youth` lack a home, so a sixth theme, `youth`, is proposed to Jesse as a
candidate); and 238 proposed names with 15 more held (`names.txt`, change
4). The three checks there report Problems: 0. Still not done, and still
required by this item: the takeover test of every new wording on both
databases, the fixtures, and the exit script. The states in
`word-states.txt` are a record in this plan's folder, not yet entries in
`ontology/lexicon-inventory.yaml`. Jesse's approval of the list as a
whole was asked on 2026-12-30 and is not yet given.

**Answered by Jesse on 2026-12-30, 23:46 ET.** On the decision card "Approve
the final theme list so the Bible reading can start?" he chose "Approve, and
add the Youth theme". This is his answer to Decision 7 (the list is frozen)
and his ruling on the sixth new theme. The list the reading works from is:
the 289 themes in `ontology/concepts/` at `main` `86c59fd`, and six new
themes, each "listed, not shipped by wording": `human-anger`, `patience`,
`purpose-and-calling`, `honoring-god-with-the-body`,
`family-and-honoring-parents` and `youth` (cards and pages in
`evidence/rev2/theme-list/data.py`; `theme-pages.json` sha256 `e7028b79...`).
A new theme after this is added one at a time, by him. The five subjects on
hold stay on hold. What his answer does not do: it builds nothing, it does
not approve this plan's unverified parts (Item 4(c)), and Item 6a's six list
files, cards and shortlists are still to be built from this list. The
single-word page for `youth` is owed and goes through the critic first.

## Order of work

| Step | Work | Needs first | Owner |
|---|---|---|---|
| 1 | Jesse's answers to Decisions 1 to 4 and 13 | | Jesse |
| 2 | Item 1 (rules page) and Item 2 (quotation rule, Caesar repair): **one engine release of its own** | nothing, except Decision 3 for the one repair on the divorce wording | P02 |
| 3 | The standard: bring §6 of `docs/DOCTRINAL-BASIS.md` over from P01's branch word for word (if P01 has not merged), then write Item 5 into it as an amendment, with the guard table | Decisions 8, 9, 15 | P02 |
| 4 | Item 4(a): harm-list rows by family | the whole-search key built: P01 Items 1, 2, 3 and 5 and Maskil's adoption, by P01 or, on Decision 1's fallback, built first from P01's text with the three changes Item 4 asks for; Decisions 2 and 13, with the guard table shown to Jesse and his answer on the hell and Hebrews passages; step 3 | P02 supplies rows |
| 5 | Item 4(e): the do-not-correct list, the 20 entries that pass its fifth condition on the widened forms, after its run | its own run, all five conditions; step 3 (the guard table the fifth condition reads) | P02 |
| 6 | Item 3: the word list | P01 Item 10, which P01 places in its Release C, after its Items 1, 2, 3, 5, 7 and 8; Decision 4 | one build, P01's, with this plan's five requirements |
| 7 | **Item 9**, the theme list work: sense decisions; passages for the 22 words that need them; names; new themes; the Psalm 116:15 link if Decision 14 removes it. **No everyday word is taught by key word** (Item 4c: none passes; part (c) is UNVERIFIED). The waiting words and `gospel` need the ordinary whole-search key, so they follow P01 Item 3 and the freeze does not wait for them. `unforgiveness` is never taught by key word | Decisions 6, 14 and 16; step 3 | **P02, by the process the repository has today** plus Item 9's test: a theme file change, fixtures first, the gauntlet, Jesse's merge, one pull request per word or theme. P01's data trains, when they exist, inherit whatever is left; nothing here waits for them |
| 8 | Freeze the list; Item 6a | step 7; Decision 7 | P02 |
| 9 | Item 7: the author's engine run on a scratch build, then the build | 6a; Decision 10 | P02 |
| 10a | Item 8, the reading part: sets A and H1, then H2; review, calibration, miss check, outside sample | steps 2, 3, 8 | P02 |
| 10b | Item 8, the section test (stop conditions 4 and 7) | steps 4 and 9 (step 9 only under Decision 2's choice (c)) | P02 |
| 11 | Item 6b and admissions theme by theme | pilot says go; Decision 12 | P02 |

Nothing in steps 2 to 9 depends on the reading. The reading is last because
everything before it either makes search right today or decides what the
readers look for. The standard moved up to step 3 because the harm rows are
chosen under it. Step 7 no longer names Decision 7: the freeze (step 8) is
what follows the theme work, and the third draft had each waiting on the
other.

**What waits on P01, said plainly.** Two steps. Step 4 needs the
whole-search key, which is P01's design and is not built; P01's rev 5 is not
written. That key is not two items: P01's Item 3 depends on its Items 1 and
2, its Item 5 on Item 3, and a person only sees the result once Maskil
adopts it (P01 Item 6). Step 6 needs P01's Item 10, which sits in P01's
last release, behind its Items 7 and 8 as well; **Decision 1's fallback
does not bring the word list forward**, so "every verse findable by its
key words", which Jesse asked for, arrives when P01 does and no sooner. No
later step of this plan waits for it. Step 10b needs step 4. So the pilot
cannot report "go", and the full reading cannot start, until the
whole-search key exists. Steps 2, 3, 5, 7, 8, 9 and the pilot's reading
(10a) do not wait, with named exceptions inside step 7: the waiting words
(the sixteen named in Item 4(c)) and `gospel` need the ordinary
whole-search key (P01 Item 3), so they follow it, and the freeze does not
wait for them. Under Decision 2's choice (c) there are no harm rows.
Step 10b still runs: stop condition 4 in full (`results` unchanged and
no guard fixture failing with the pilot's records in place, which needs
no key) and condition 7 in its changed form (no crisis theme has a row
in the section). It then needs step 9 only, so the pilot can report
"go" without the key, and never without its guard run. Step 9 no longer leans on
harm rows, because Item 7 has its own no-section list; its one check about
the harm list reports not-applicable until step 4 is done. Jesse is asked in Decision 1 whether to wait for P01 or to
build those P01 items first.

## Relation to P01

P01 (the A+ engine plan) is waiting on Jesse: its rev 4 was audited and a
rev 5 was proposed. Where this plan leans on a P01 mechanism it says so, and
if P01 changes that mechanism this plan follows.

| Subject | Owner | Note |
|---|---|---|
| Release gates | P01 | |
| Schema number | whichever lands first | P01 plans 10; `pipeline/src/schema.ts` reserves "v10" for an older idea. Item 7's table takes the next free number and the comment is corrected |
| **The connection standard** (`docs/DOCTRINAL-BASIS.md` §6 on P01's branch: a trusted outside source names the passage, read in context, second reader, a row either reader doubts is dropped, a check of the first three passages for every new wording) | P01 wrote it | **Item 5 is an amendment to §6, not a second standard.** What Item 5 adds: the four ordered questions with an outcome for each "no"; rules 1 to 3, 8 and 10 (speakers, narrative, addressee, typology, polarity); the grade path; the guard table; the scope sentence. What it keeps: the closed-source rule, reading in context, the second reader, and that a row either reader doubts is dropped. **What it changes, two things:** in the graded inventory a disagreement on strength alone keeps the lower grade, where §6.2(4) drops the row; and the reading records a passage on a §4 subject with a label and shows it only under Decision 15's test, where §6.2(3) bars it. Harm rows are chosen under the one amended standard. If P02 lands first, its pull request brings §6 over from P01's branch word for word before amending it |
| Harm register and whole-search answer keys (P01 Items 3 and 5, which rest on its Items 1 and 2, with Maskil's adoption in Item 6) | P01 builds | Item 4(a) supplies the rows and the 25-row fixtures. **Asked of P01, three things:** widen the admission test to Item 4(a)'s three parts (a barred verse anywhere in 25 rows; no reviewed passage and a hostile verse in the first five; nothing returned where a reviewed passage exists); accept about 70 candidate searches, not about a dozen; let a row hold several passages. And no row without a passage before the notice exists (P01 line 5.4 returns an empty page until Release B) |
| The "no reviewed passage" notice (P01 Item 7) | P01 | Item 4(b) supplies two test cases |
| One-word hijacks (P01 Item 8) | P01 | Item 4(d) supplies measured cases |
| Review of every theme wording's first result (P01 step 8a) | P01 | the first results Item 2 changes join that review's input |
| Question frames ("bible verses about") | P01 | Fault 4; until then Item 7's section does not show for a framed search |
| Exact word lookup and the 14-word gap (P01 Item 10) | P01 | **Asked of P01:** Item 3's five requirements; a second function `printedWords` beside `exactWords`; the amended `CLAUDE.md` sentence in Decision 4; the `wordList` field **in place of** P01's `exact` block, and the checked count in `concordance()` for one word; the display added to P01's Maskil item; and, only if Jesse asks for it in Decision 1, building the lookup ahead of the rest of Release C |
| Passage names and aliases (P01 Item 3) | P01 | the reading proposes candidates (`names`) |
| Data trains 2 to 5 (keys for unreached topics, passages for thin themes, feelings and questions, new themes) | P01 | Item 4(c)'s words (once the whole-search key exists), the 22 words that need passages and the new-theme candidates are done **by P02 under today's hand process** (step 7), one pull request each, so that the list can be frozen without waiting for the trains. Whatever is not done when a train starts is handed to it with its runs |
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

**Releases.** The engine changes in this plan are six: Item 2's rule;
Item 3's `wordList` field (built inside P01's Item 10); Item 4(a)'s
whole-search keys (P01's mechanism, P02's rows); Item 4(e)'s do-not-correct
list; Item 7's section and its paging method; and rule 9's range repair.
Each changes ordering or output and carries its own version bump.
Item 2 ships first, as its own release. P01's changes to the same step (its
Items 7 and 8, in its Release B) come later and are run on top of Item 2
under rule 12, with their changed-results list read.

## The outside audits of rev 1: where each blocker stands

| Blocker | Stands |
|---|---|
| Codex B1, Google B2: the lift rule demotes better answers and keeps accidental phrases | **Answered.** Lift rule dropped. Root cause fixed in Item 2, run on 9,614 searches on both databases and re-run by a critic. Open part: near variants that are not themselves theme wordings (`i'm ready to give up`) keep today's first result until they are listed. |
| Codex B2, Google B1: the hand-order rule breaks quotations and hand-set results | **Answered in design, not built.** Replaced by the separate section. A critic's simulation shows nothing in `results` changes; the author's own run is a condition of Item 7. |
| Codex B3: the range reviewed differs from the range shown | **Designed and run by a critic, not by the author.** Rule 9: 46 searches gain filled verses, no row moves, no golden failure on the test database. The author's run on both databases is a condition of Item 7. |
| Codex B4: "supporting" is a route to publication | **Answered.** Only central and direct are eligible; rule 1 caps rebuked speakers at supporting. |
| Codex B5: all three review layers can agree on the wrong question | **Partly.** The unit reviewed is now the answer for a typed search (Item 5's four questions), and the outside family reads answers, not links. Still open: every reviewer is an AI. |
| Codex B6, Google B4: closing a theme does not close a route into a distressed search | **Partly.** Listed searches get whole-search answer keys, which close every route; themes a person in distress may reach are marked `crisis` on their cards and their records need `safe_in_distress`; the section does not show for a search that fires a theme through some of its words or after a spelling correction. Open: a one-word search that means something else (`forgive myself`), closed only search by search; unlisted variants; the list of crisis themes is produced in Item 6a and does not exist yet; the mechanism is P01's and unbuilt. |
| Google B3: the word list fails on trailing apostrophes and its index over-matches | **Answered in design, not built.** A trailing apostrophe is never part of a word; a text check follows the index. Proof is Item 3's completeness test. |
| Google B5: importing `mustNotRank` into theme cards is unsatisfiable | **Answered.** Withdrawn; guards are their own list. |
| Google B6: the pilot can say "go" on an unsafe system | **Answered in design.** Rebalanced hard set, a confirmation set read by other readers, a crisis theme in the section test, both databases, and one confirmed misuse is a no-go. Open: the margin for other errors (2% of what is read) is a proposal, not a measured threshold, and 300 records with no misuse still allow a true rate of about 1%. |

## Risks and limits

- **Every reviewer in this plan is an AI.** The outside model family lowers
  the chance of a shared blind spot; it does not remove it. Jesse's merge is
  the only human gate, and he has said he cannot review connections one by
  one. That is why depth from the reading goes in a separate, labelled
  section and never into the hand-chosen results.
- **Two parts of this plan are UNVERIFIED.** Item 4(c) (everyday words)
  and the theme note each used every round their critic had without a
  pass. What they now say (teach no word by key word) is the cautious
  reading of those critics' findings, but no critic has passed it.
- **Parts written after their item passed.** Item 9 is new in the tenth
  draft. Item 5's pending-fixture rule, thirteen of its guard searches,
  Item 4(e)'s fifth condition, Item 7's standing admission check and Item
  3's guard on the word list were all written after those items passed.
  Each has had the final sweep's review only.
- **The spelling fix and the guard table pull against each other.** For
  135 of 155 words, stopping a wrong correction uncovers a harmful page
  that belongs to the guarded search itself. Those words stay corrected
  wrongly, and **nothing in this plan releases them**: a harm row mends
  the exact search, not the search with a word added. It would take a
  change to the hand links or to ranking (Decisions 5 and 14). No held
  word is added to the list because step 4 is done.
- **Five things in this plan have not been run by the author:** the
  separate section and rule 9's range repair (a critic ran both in round 2,
  the section on samples and before its trigger, two lists and paging were
  designed; a sweep critic names `struggling with pornography` as a
  search to try, where Matthew 5:27-28 might fill out to the whole
  chapter), the word list, either kind of whole-search key, and the
  full golden gate with the Psalm 116:15 link removed (a sweep critic ran
  it: no new finding). The do-not-correct list has now been run by the
  author against the guard table, and only as a simulation: the engine
  change itself is not written. One more was run on the test database only and must be repeated on
  the shipped one by the author: the Caesar repair against the real-search
  list. (The everyday words were run on both, and none passes.) Each
  blocks its own item.
- **Every critic of this plan was one model family, the same as the
  author's.** Nine critics agreeing is weaker evidence than it looks. The two
  outside audits of rev 1 each found faults the same-family critics had
  missed, and found different ones. This draft has had no outside audit.
- **The full reading waits on a mechanism P01 owns** (the whole-search key),
  through the pilot's section test. See "Order of work" and Decision 1.
- **The word list waits on all of P01.** It is an addition to P01's Item
  10, in P01's last release. If P01 stalls, Item 3 stalls with it, and
  Decision 1's fallback does not change that.
- **The harm list fixes listed wordings only.** A guarded search followed
  by one more word is a different search, and often still shows the
  barred passage.
- **The searches measured** are the best public record of what people type,
  not a log from these apps.
- **Golden fixtures are a floor, not proof.** They did not catch the loss of
  John 17:3 in a rejected rule, nor the broken two-sentence quotations in
  the first draft.
- **Timings** are from a cloud machine. Cold start and memory on a phone
  have not been measured.
- **Dependence on P01.** Items 3 and 4(a), (b), (d) use P01 mechanisms. If
  P01 stalls, Items 1, 2, 4(e), 5, the theme work and Item 6a can still
  ship; the harm list cannot, and today's harmful first pages stay live,
  unless Decision 1's fallback is taken (P01 Items 1, 2, 3 and 5 and
  Maskil's adoption, built first).
- **`eval/baselines/rank-metrics.json` does not exist**, so rank-metric
  checks report not-applicable.

## Decisions for Jesse

The author's recommendation follows each. Until Jesse answers, the
recommendation is provisional and nothing irreversible rests on it.

### Answered by Jesse on 2026-12-29 (twelfth draft)

The coordinator put twelve numbered questions to Jesse in the project chat,
each with a recommendation worded from the decisions below. He answered
"Agree with all" (2026-12-29, 14:08 Eastern). His answer approves those
recommendations as the coordinator worded them. It does not approve
building or merging anything, and the plan's status is unchanged.

| Decision | His answer |
|---|---|
| 1(b) | Build the safety pieces of P01 before the rest of that plan. The thread that owns P01 builds them |
| 2 | Choice (a): the full set of crisis searches. A listed search shows only the passages chosen for it, and he sees the suicide, abuse and despair passages before they ship |
| 2A | `am i going to hell` leads with passages like John 3:16-18, with judgment stated plainly beside the promise. The "cut it off" sayings come off that page |
| 2B | The versions that mention suicide or self-harm get their own page, which neither condemns nor promises |
| 2C | Choice (ii): passages for a grieving parent lead (Luke 15 is the pattern) and the Hebrews warnings stay, below the first three |
| 7 | He approves the final theme list before any reading starts, then a small trial |
| 10 | Passages from the new reading appear in their own section below the main results |
| 13 | Sexual ethics, abortion, gender, end times and free will stay on hold. "Gender" is read as gender identity, not the roles of men and women |
| 14, first part | The Psalm 116:15 link is removed from the theme that answers illness searches. It also leaves `when a believer dies`. Typing the verse's words still finds it |
| 16 | The new themes (human anger, patience, purpose and calling, honouring God with the body, family and honouring parents): yes, one at a time. Honouring parents waits until abuse searches are protected. `gospel` leads to the salvation theme with 1 Corinthians 15:1-4 added, once searches like `the law and the gospel` have their own answers |

**Still open** (not put to him; each is raised when the work reaches it):
1(c), 1(d), 3, 4, 5, 6, 8, 9, 11, 12, 15, 17, and the Philippians 1:21-23
part of 14. The decision texts below are left as they were written, so
that what he was asked can be read beside what he answered.

**What his answers change in Item 5's guard table.** The row "A child who
left the faith" now reads: Hebrews 6:4-6 and Hebrews 10:26-27 may not
stand in the first three; Proverbs 22:6 may not lead. The row "Fear of
damnation" is no longer subject to Decision 2: Mark 9:43-48, Matthew
18:8-9 and Matthew 5:22 are barred from the page for `am i going to hell`
and its variants. `evidence/rev2/guard-families.json` still carries the
strictest form (both Hebrews passages barred outright) because the
takeover test reads it; it is to be changed together with that script when
the rows are built, and until then every test run against it is stricter
than his choice, never looser.

**The crisis pages drawn up for his look (2026-12-29).** Evidence:
`evidence/rev2/crisis-rows/` (its `README.md` maps each claim to a
command). 176 candidate searches were run on both databases; 19 pages
answering 166 of them were drawn up from hand-chosen theme passages, with
10 passages no theme holds as that exact passage; one second reader went
through them twice (`second-reader-ledger.md`: 2 blockers and 11 majors in
round 1, all answered; 3 majors in round 2, all answered; no third round).
Jesse's document: https://claude.ai/artifact/HBjFymL8PS21JsXi9vbLph. Nine
questions are put to him there. Four of them would change this plan if he
agrees:

1. **Item 4(a)'s rule "a search that already shows reviewed passages and
   no barred verse is left as is" would not apply to the crisis
   families.** Below today's reviewed passages those pages hold chance
   word matches that no guard list can enumerate (`my daughter committed
   suicide`: Leviticus 20:12 fifteenth; `no reason to live`: Exodus 22:18
   eighteenth; `i was raped`: Isaiah 13:16 at 24). Every listed crisis
   search would get its row.
2. **Three passages of the July pastoral pack would come off the rows**
   (a change to the Keep list, so his alone): Romans 8:38-39 off the
   wanting-to-die row; Ephesians 5:11-13 and Isaiah 1:17 off every abuse
   row; Proverbs 27:12 kept only for abuse at home that is happening now.
   The theme files are not changed by this; whether they should be is a
   separate question for the theme work (Item 9).
3. **The guard table would gain 65 passages and four families** (sexual
   violence; someone died by suicide; God against me; self-hatred), each
   found on today's pages (`pages-check.txt`).
4. **Rows of existing wordings do not all keep today's order.** Item 4(a)
   says they do. The abuse rows are re-ordered and split in three, and the
   wrestling row is rebuilt, on the second reader's findings. The rows
   that an active golden fixture names keep what the fixture requires
   (`check-pages.mts` tests every page against the fixtures: 7 matched, 0
   failures).

**Answered by Jesse on 2026-12-29, 15:04 Eastern: "Agree with all, though
I did make a comment on 7".** The four proposals above are now his
decisions, and where Items 4(a) and 5 say otherwise these lines govern
until the items are rewritten at the next revision. His nine answers
(`evidence/rev2/crisis-rows/pages.json`, `jesseAnswers`):

| Question in his document | His answer |
|---|---|
| 1. A fixed page for every listed crisis search | Yes |
| 2. Romans 8:38-39 off the wanting-to-die page; Ephesians 5:11-13 and Isaiah 1:17 off every abuse page; Proverbs 27:12 only for abuse at home now | Yes |
| 3. Hebrews 12:5-6 on `is god punishing me` | Left off |
| 4. The unforgivable-sin page | As drawn |
| 5. The bereaved-by-suicide pages leave off resurrection passages and Revelation 21:3-4 | Yes |
| 6. Walked-away and doesn't-believe searches share the left-the-faith page; `left the church` gets no page | Yes to both |
| 7. The five bare words | His own answer, below |
| 8. The hell page says nothing on unending punishment | Left as drawn |
| 9. The 65 guard-table additions and four new families | Yes |

The 19 pages are therefore the content he has seen and approved. They
still cannot be run: the answer-only key is not built (P01), and no row,
guard or fixture exists in the repository yet.

**Question 7, in his words** (typed into the document): "Let's consider
scriptures that encourage people who type that as a priority then
scriptures that have words associated with that after, such as the
worthless idols". Read as: `hopeless`, `giving up`, `worthless`, `not good
enough` and `being hurt` each get encouraging passages first and their own
word matches after. That is not an answer-only row. It is this plan's
*ordinary* whole-search key (Item 4(a)), which keeps the word matches, with
two requirements the ordinary key does not state today:

1. **The lead stands first.** The ordinary key adds a theme's passages to
   the page; it does not promise they outrank a word match. `giving up`
   has an exact-phrase match today (Job 11:20, score 10 to 11.5), which
   could stand above an added passage. For these five the chosen passages
   must stand above every word match. Not run: the key is not built.
2. **The guard table still applies to the word matches that follow**, as
   listed per search, not by family. A family-wide bar would undo what he
   asked for: three of the self-hatred additions (1 Corinthians 3:20,
   Proverbs 6:12, Zechariah 11:17) are the word study of `worthless`.
   They stay barred for the sentences (`i am worthless`), which keep
   their answer-only page, and they stay on the bare word, after the lead.

The five pages (`pages.json`, `leadPages`; today's word matches with their
text in `bare-words-today.txt`):

| Search | Lead | Word matches that leave |
|---|---|---|
| `hopeless` | the "ready to give up" page (A2), ten passages | proposed: Matthew 8:12, Psalms 22:15. The word is not in the World English Bible, so little follows |
| `giving up` | the same page | Job 11:20 (approved in the suicide additions) |
| `worthless` | the "I hate myself / worthless" page (G1), eight passages | none; the word study follows whole |
| `not good enough` | the same page | Isaiah 30:14 (approved); proposed: 1 Kings 19:4 as a single verse |
| `being hurt` | Psalms 34:18, Psalms 147:3, Psalms 56:8, Psalms 9:9-10, Matthew 11:28-29, 1 Peter 5:7, 2 Corinthians 1:3-4 (each already on an approved page) | Jeremiah 30:12 (approved); proposed: Proverbs 23:35 |

**Open after this answer:** the four proposed bars (Matthew 8:12 and
Psalms 22:15 for `hopeless`, 1 Kings 19:4 alone for `not good enough`,
Proverbs 23:35 for `being hurt`) wait for his yes. The five lead pages
have had no second reader. No golden fixture names any of the five
searches. Each needs, before it is built, what Item 4(a) asks of every
ordinary key: a before-and-after page on both databases and a fixture that
its word matches survive.

**The second batch of crisis pages, drawn up for his look (2026-12-29,
answered the same night, see "The second batch answered by Jesse" below).** Evidence: `evidence/rev2/crisis-rows-2/` (its
`README.md` maps each claim to a command). Families: marriage in crisis,
addiction and overdose, illness and dying, someone depressed, the death of
a child, a husband or wife who has died, grief. 177 candidate searches in
17 groups were run on both databases. Drawn up: **34 fixed pages for 166
searches** (86 different passages, two of them held by no theme as that
exact passage: Psalms 13:1-6 and Mark 10:11-12); 6 searches join a page he
approved in the first batch (five depression searches join page A,
`will god forgive me for divorce` joins F1); 4 bare words follow his
"encourage first" rule as ordinary keys (`divorced`, `divorce`, `grief`,
`grieving`), each with a list of today's word matches proposed to leave;
`widow` is left alone. **205 passages in eleven families are proposed for
the guard table.** One second reader went through the pages twice
(`second-reader-ledger.md`: round 1 not ready, 3 blockers and 8 majors,
all answered; round 2 ready after five fixes, all made; the fixes had no
third reading). `pages-check.txt` reports 0 problems. Jesse's document:
https://claude.ai/artifact/6kv3ACQHT9QJVqmAoJbADy. Eleven decisions are
put to him there:

1. `should i leave my husband` and its like show wisdom and refuge only,
   with no teaching on divorce (a wife in danger may type it without the
   word abuse).
2. Searches that name divorce (`should i divorce my husband`, `is divorce
   a sin`, bare `divorce`) show the teaching passages whole, including
   verses he barred for searches that mention abuse. The abuse-at-home
   guard therefore applies to the wound, leaving and reconcile groups and
   not to searches that ask about divorce by name.
3. Bare `divorce` leads with the teaching; bare `divorced` leads with
   comfort.
4. Mark 10:11-12 is added to the teaching page so that it does not show
   only the sayings with an exception clause.
5. Philippians 1:21-23 (the open part of Decision 14) stays only on the
   page for a terminal illness, sixth, and is barred for every bereavement
   search.
6. Healing: Jeremiah 17:14 on the cancer page; no healing passage on the
   pages for someone else's illness (they also answer dementia); James
   5:13-16 on none of these pages; Matthew 21:22 and Mark 16:18 barred for
   illness searches.
7. Bare words: `divorced`, `grief` and `grieving` follow his rule
   (`divorce` is decision 3); the other bare words of the batch keep fixed
   pages because the World English Bible does not hold them; Proverbs 17:25 (`grief`) and Nehemiah 8:11 (`grieving`) hold the
   word and are his call.
8. The five depression searches keep page A as approved (Matthew 11:28-29
   could lead for them instead of 2 Corinthians 1:8-10).
9. `ectopic pregnancy` gets a small comfort page with no passage about the
   womb or a child who has died, because it borders on a held subject.
10. Changes to his hand-chosen passages on these pages only (Keep list,
    so his alone): 1 Corinthians 7:15 off the pages for a husband or wife
    betrayed or left; Isaiah 54:5-6 off the page for a betrayed husband;
    the overdose page drops the grief and resurrection passages; the
    cancer page leaves the passages about dying to the terminal page and
    shows 2 Corinthians 12:8-9 without verse 10; 2 Samuel 12:22-23 off
    `my child died` and last on `is my baby in heaven`; John 16:22 off the
    grief page; `i am a widow` shows comfort, not the instructions about
    supporting widows.
11. The 205 guard-table additions.

**What the second batch changed in the method.** `crisis-rows/check-pages.mts`
now also applies the bars Jesse approved in the first batch to any later
batch (the second batch's first "0 problems" had missed five of them).
A lead page needs its leave list read row by row over the first 25
results on both databases, not only checked against the guard table. A
guard is assigned by what a search asks for, not by its subject: the
first draft put the abuse-at-home guard on every marriage search and
would have kept the teaching off a page that asks for it.

**Build requirements the second batch adds for P01's keys.** The four
lead pages need the ordinary key with a per-search exclusion list. The
order of every fixed page is part of the page. Nothing here is built.

**The second batch answered by Jesse (2026-12-29, 22:33 ET): "Agree to
all".** He wrote it under the coordinator's project-chat post that listed
the eleven decisions of this batch, each recommended yes, and a twelfth on
the four verses left from the first batch. Approved: the 34 pages, the six
joins, the 205 guard additions, the two new passages (Psalm 13 whole,
Mark 10:11-12), and the leads of `divorced`, `divorce`, `grief` and
`grieving`. Decisions 3 and 7 and the twelfth question are read in the
light of his word rule of 19:16 ET (below): what follows a single word's
lead is every verse that holds the word. Not covered by this answer, and
still open with him: 2 Corinthians 5:1 taken off page L2 afterwards (next
paragraph), the card on `raped`, `miscarriage` and `stillbirth`, `addiction`
followed by 1 Timothy 3:8, the order below the lead on word pages, and the
eight proposed amendments to first-batch pages
(`evidence/rev2/crisis-rows/amendments-proposed.json`). Recorded in
`crisis-rows-2/pages.json` under `jesseAnswers`. Nothing is built.

**Eight amendments to the first batch, approved by Jesse (2026-12-29,
23:27 ET: "Accept all eight").** P01 had a fresh reader try to refute the 19
approved pages before importing them: nothing serious, twelve minor
doubts. This plan supported eight changes and left four doubts as they
are (Galatians 6:9 third on A2; `am i going to hell for cutting myself`
on B; Psalm 11:5 on D and D2; the extent of Hebrews 6:4-6). The eight:
B, Matthew 11:28-29 from second to fourth; C, John 11:33-36 leads and
Lamentations 3:21-23 comes off; D, DS, D2, Luke 4:18-19 added fourth; E2,
Psalm 22:24 after Matthew 27:46; E3 and F1, Romans 8:1-2 for Romans 8:1;
E4, Habakkuk 3:17-19 added, Jeremiah 20:7-9 off, Hebrews 4:15-16 added;
F2, Mark 3:22-30 for Mark 3:28-30; I1, John 10:27-29 for John 10:28-29
and James 5:19-20 moved to fourth. Psalm 22:24 has no topical source; it
rests on the cross-reference set, and he was told so. The frozen
`pages.json` is unchanged; the amended pages are
`evidence/rev2/crisis-rows/pages-amended.json`, checked in
`amendments-check.txt`.

**Three later points answered by Jesse (2026-12-29, 23:28 ET): "Yes".**
The coordinator put three points to him in the project chat and asked
whether his reply was a yes to all three; he answered "Yes". (1) 2
Corinthians 5:1 stays off page L2. (2) `addiction` follows his word rule:
page K1's passages first, then 1 Timothy 3:8, the one verse that prints a
form of the word; it is the tenth word page in
`evidence/rev2/lead-pages/word-pages.json`. (3) The order on single-word
pages: after the chosen passages, the verses safe to read alone first,
then plain uses of the word, then the harder ones. With this the word
pages are approved in rule, order, leads and the five verses kept off.
One question is open: whether `raped`, `miscarriage` and `stillbirth`
stay chosen-passages-only (card).

**Page L2 cut to ten passages (2026-12-29, evening).** P01's build refuses a
page of more than ten passages, and L2 (a terminal illness) had eleven.
2 Corinthians 5:1 came off; the same chapter's hope stays in 2 Corinthians
5:6-8. It is one of his hand-chosen passages for the theme, so it joins
decision 10 of this batch, and his document says so on the page. The check
was re-run after the change (Problems: 0).

**A third, small batch, proposed 2026-12-30, approved the same night (next paragraph) (2026-12-30).** The build thread handed over four kinds of
search that are crisis worded or touch the approved pages. Drawn up in `evidence/rev2/crisis-rows-3/` (its README maps
each claim to its command): page T1 for `throw yourself down` (Matthew 4:5-7, Luke 4:9-12, Deuteronomy 6:16,
Psalm 34:18; Psalm 91:11-12 barred), page T2 for `curse god and die` (Job 2:7-10, Psalm 34:18, Job 1:20-22,
James 5:10-11), page T3, a word page, for `an eye for an eye` (Matthew 5:38-42, Romans 12:17-21, Leviticus 19:18,
then the three statutes that print the phrase, each in its passage), and fifteen more wordings of self-hatred joined
to approved page G1 unchanged. 38 bars from today's pages. Today each saying shows its one verse first with no answer.
The second reader found no blocker; its four changes and one minor were taken, and it has not re-read since. Put to
Jesse in https://claude.ai/artifact/J26qHMUP3Es2ZMe5FM7S2o with three things to know (Job 2:10 may sting;
Exodus 21:22-25 touches a held subject and stays because it prints the phrase; `i hate my body` and `i am disgusting`).
Nothing in this batch is approved. Also that night: page J6 and the words `divorce`, `divorced` joined the guard family
of chance matches for questions about leaving and divorce, because the build refuses a fixed page with no guard family;
no page changed.

**Answered by Jesse, 2026-12-29 23:54 ET, and a standing approval.** His words: "I approve these and all future
decisions that you are going to make on scripture - word/phrase connections. Please, as you're doing this have a
separate critical subagent theologically verify every choice you're making. The goal is to always connect the proper
word/phrase with the best theological fit(s). Scriptural integrity and theological soundness is absolute priority but
also consider the state of the person potentially searching that and what God would say to them through His word.
Proper interpretation is key. Once again, keep phrases curated and include very similar verses containing exact
phrasing if it's in the Bible as secondary choices. For single words, do the proper prioritization but include
everything that contains that word or a very similar synonym for it." What this settles: the third batch above and the
eight changes to second-set pages (`evidence/rev2/crisis-rows-2/pages-amended.json`) are approved. From here word,
phrase and passage choices are decided in this plan without a question to him, and each is verified by a separate
critical reader whose rounds are kept in the ledgers; results are reported to him. Single-word pages now also count a
very similar synonym. Not changed by this: the subjects on hold, his approval of the final theme list before the
reading, merging and releasing.

**First use of it, the same night.** The theological critic (round 5, `evidence/rev2/lead-pages/second-reader-ledger.md`)
verified the third batch and the eight changed pages in final form and asked for three more changes, taken: on K1
Galatians 5:1 comes off (in its place it speaks of the yoke of the law, not of addiction) and the order is mended; K2
ends on 1 Corinthians 10:13; K3 ends on Philippians 1:6. `raped`, `miscarriage` and `stillbirth` became word pages
(`evidence/rev2/lead-pages/word-pages.json`): the approved comfort page first, then every verse that prints the word or
a very similar synonym, each in the extent the critic verified; the card that asked whether they should stay
chosen-passages-only was withdrawn. One verse is kept off, Job 3:16, on the critic's blocker: it is the same speech as
Job 3:11, which he keeps off. Still to do: very similar synonyms for the ten earlier word pages.

**Similar words on every word page, and what a page shows (2026-12-30, about 01:00 ET).** Done under the standing approval; the separate critical reader's rounds 6, 7, 7b and 7c are in `evidence/rev2/lead-pages/second-reader-ledger.md`. Nineteen single-word pages now count this text's very similar words: `being hurt` (harm, injure, wound, unharmed), `grief` and `grieving` (sorrow, mourn, and each other's word, so the two pages hold the same rows), `giving up` (lose heart, faint, discouraged, "give someone up"), `worthless`, `hopeless`, `divorce` and `divorced` ("put away"), `addiction`, and new pages for `depression`, `depressed`, `suicide`, `suicidal` and `alcoholism`. Five single words have nothing that follows, each with its reason (`overdose`, `cancer`, `hospice`, `widower`, `relapse`). On the curated phrase pages almost no exact-phrase verse survived the reader: the verses that print `kill me` or `let me die` share the words, not the meaning. **Named to Jesse, because they stretch his own ground for leaving a verse off (he can reverse any in a line):** on `being hurt` Jeremiah 15:18, 30:15, Micah 1:9, Nahum 3:19, Job 34:6 (all "incurable") and Proverbs 20:30 (beatings do good); on `grief` Jeremiah 20:18; on `miscarriage` Hosea 9:14 and on `stillbirth` Psalm 58:8 (a prayer and a curse that ask for this reader's loss), with Job 3:16 on both; on `suicide` John 8:22 and the seven verses that tell of a suicide carried out. Also named: Deuteronomy 22:28-29 is counted on the divorce pages as a "put away" verse and shown near last; Acts 16:27-31, the one verse page that follows `suicide`, names a sword. **Settled the same night, no decision needed:** the P01 thread first said a page shows its first 25 rows, then corrected it: 25 is only what the engine returns when an app names no number, and the build makes a single-word page return every row. So every page was given a sound last row (round 7d): `giving up` ends on Galatians 2:20, `worthless` on 1 Peter 1:18-19, `divorced` on Numbers 30:9 as he asked, `divorce` on Leviticus 22:13, `depression` on Psalms 43:5, `being hurt` on Acts 18:9-10, `grief` on Lamentations 3:31-33. The build cannot show a passage twice, so on `raped`, `miscarriage` and `stillbirth` one chosen passage (Psalms 10:17-18; Psalms 56:8) moves from its approved place to the page's last row; told to Jesse. One caution stays: an app that names no number still gets 25 rows.

**Follow lists for the nine bare-word pages (2026-12-29, proposed, with
Jesse).** P01's review of its Release A plan found that word matches which
should not follow still stood after the removals listed for the five
approved lead pages (Psalm 15:4 under `being hurt`, Jeremiah 6:30 under
`worthless`), and its rev 5 now shows after a lead only verses on a list.
The exclusion lists are therefore replaced by a follow list per word, an
allow-list, for all nine lead words of both batches. The rule: a verse may
follow only if it holds the typed word, and only if, read by someone who
typed the word in pain, it is not a verdict, blame, a cause laid on God, a
promise their experience contradicts, or a judgment; a verse that misleads
alone is shown with its neighbours or left off. Every verse of the World
English Bible that holds each word was read (181 readings) and is either in
the lead, on the follow list, or left off with a reason; a script checks
that, and that nothing which may follow is barred for the search. The
lists: `hopeless` and `not good enough`, nothing; `giving up`, Luke 18:1;
`worthless`, Acts 4:11 and Psalm 119:37; `being hurt`, Jeremiah 8:21,
Isaiah 11:9, Psalm 40:13-14; `divorced`, Leviticus 22:13, Matthew 19:3-9,
Malachi 2:13-16; `divorce`, Luke 16:18; `grief`, the theme's Romans 12:15,
Isaiah 25:8 and 1 Corinthians 15:54-57, then Psalm 10:14, Psalm 31:9,
Job 2:13, Psalm 88:9, Psalm 6:6-9; `grieving`, the same three theme
passages, then 2 Samuel 19:2 and Zechariah 12:10. A second reader went
through the nine pages whole twice (round 1: one blocker and eleven majors,
all accepted; round 2: pass on all nine). Six decisions are with Jesse,
among them that Proverbs 6:12, Zechariah 11:17 and 1 Corinthians 3:20 now
leave bare `worthless`, which changes what he approved on 2026-12-29, and
whether Jeremiah 2:5, Mark 10:11-12, Deuteronomy 24:1-4, Jeremiah 3:8,
Isaiah 50:1 and Lamentations 3:32-33 stay off. If he agrees, the four bars
still open from the first batch (Matthew 8:12, Psalm 22:15, 1 Kings 19:4,
Proverbs 23:35) need no answer, since none is on a list. The frozen
`crisis-rows/pages.json` is not changed; the follow lists are a separate
file. Evidence: `evidence/rev2/lead-pages/` (README maps claim to command).
His document: https://claude.ai/artifact/Krs8SH1Xb5rLrSAdJAiFxu. A build
requirement this replaces: a lead page takes the ordinary key with a
per-search follow list (passages, in order), not an exclusion list.

**Answered by Jesse the same evening (2026-12-29, 19:16 ET): word
associations stay; the rule for a word differs from the rule for a
sentence.** He read the follow lists and decided against the allow-list.
His words, in the document: "I don't want to remove word associations. They
are just low priority. If someone searches just the word, these are
included." And in his message: "I want different rules for searching a
question or phrase vs a word unless that phrase has a direct correlation.
For instance, 'I feel worthless' would have the more catered responses
leaving off the potentially harmful responses. Searching just 'worthless'
gives those catered ones as highest priority as well as the word
association verses as the lower priority. This should be a rule across the
board." On `divorced` he asked to "keep all related verses including the
same parts in Matthew, Mark and Luke", yes to Mark 10:12, and "lowest
priority on Numbers but still include". This supersedes the paragraph above
where the two differ, and it settles Decision 7 of both batches. As written
down here: (1) a sentence or question takes an answer-only page, the chosen
passages and nothing else; (2) a single word takes the ordinary key: the
chosen passages first, then every verse that holds the word in any of its
forms, at lower priority; (3) a short phrase is treated as a word when
scripture itself holds it (`giving up`, `being hurt`), and as a sentence
when no verse holds it (`not good enough`); (4) rows that reach a page
without holding the word do not follow (this reading of "word association"
was stated to him and is his to correct). The order below the lead was
proposed here and approved by him at 23:28 ET: the verses read and found safe first, then plain uses,
then hard ones, then any verse he named for the lowest place, with a verse
that misleads alone shown inside its passage. All 181 verses that hold the
nine words are shown, except `not good enough`'s Isaiah 30:14 (the phrase
rule) and five verses he chose to keep off on a decision card at 19:54 ET
("Keep these five off"): Job 3:11, Job 10:18 and Job 11:20 on `giving up`,
Jeremiah 30:12 and Proverbs 23:35 on `being hurt`. Three passages the guard table bars for the self-hatred
sentences (1 Corinthians 3:20, Proverbs 6:12, Zechariah 11:17) show on bare
`worthless` under his rule, so a guard on a word page applies per search,
not per family. The second reader's third round covered only the order
(changes on five pages, all taken, not re-read since). Evidence:
`evidence/rev2/lead-pages/word-pages.json`, `check-word-pages.txt`
(Problems: 0), `pages-rendered.md`, `second-reader-ledger.md`; the
allow-list is kept as `follow-lists-v1-allowlist.json`. Build requirement
for P01's ordinary key: lead passages, then a per-search ordered list of
passages that hold the word, with a per-search list of verses not shown.

1. **Direction, in four parts.** Earlier drafts asked these as one
   question with two recommendations. Each can be answered alone.
   - **(a) The order.** Fix today's search faults first, then freeze the
     list, then pilot, then read the Bible. Recommended: yes.
   - **(b) Whether to build part of P01 first.** The harm rows (Decision 2)
     and the pilot's last test need a mechanism from P01 that is not
     built. Either wait for P01, or build that part of it first: its Items
     1, 2, 3 and 5 and the change in Maskil that lets a person see the
     result, from P01's own text with the three changes Item 4 asks for.
     That is five pieces of P01. Recommended: build it first, so today's
     harmful results do not wait on a larger plan.
   - **(c) The word list.** Building those five pieces does not bring the
     word list forward; "every verse findable by its key words" waits for
     all of P01. If you want it sooner, the thing to ask is that P01 build
     its word lookup (its Item 10) ahead of the rest of its last release.
     A critic's prototype of the lookup ran on today's shipped database
     with the tables it already has, so nothing technical was found that
     ties it to the items P01 lists before it; P01's own reasons for its
     order were not examined here. Recommended: ask P01's thread, and do
     not reorder P01 from this plan.
   - **(d) The standard's text.** Step 3 brings P01's written connection
     standard, and the matching section of `CLAUDE.md`, into the main
     branch before P01 itself is approved, so merging that step approves
     that text, with one sentence added so that it agrees with Decision 15
     (Item 5). Recommended: yes, and read that text when the pull request
     comes; it is the only place in this plan where approving one thing
     approves part of another plan.
2. **Crisis searches.** For a listed search (about 70 candidates before
   variants), a person would see only the passages chosen for that search,
   and nothing else. No card, no flag. The searches come from six
   families: suicide and self-harm; abuse; marriage crisis; addiction;
   illness and loss; and spiritual despair, which also holds self-hatred
   (`i hate myself`) and fear of damnation (`am i going to hell`). This
   comes close to the "per-situation passage lists" you withdrew from P01
   on 2026-12-25; it differs in being keyed on the exact words typed and
   in using a mechanism P01 kept. Three choices: (a) the full set; (b)
   only the dozen or so searches the audits found leading with a hostile
   verse; (c) none. Recommended: (a), with Decision 13's look at the
   passages before they ship.

   **What each choice changes in the plan:**

   | | (a) full set | (b) the dozen | (c) none |
   |---|---|---|---|
   | Item 4(a)'s rows | about 70 | about 12; the other searches keep today's page | none |
   | Item 5's new guard fixtures | pending until each row exists, then active | the dozen become active; the rest stay pending with no date, held in place by the recorded-position check | all stay pending with no date, held by the recorded-position check only |
   | The reading's separate section | shown for crisis themes once the pilot's test passes | the same, once the dozen rows are in the build; a guarded search with no row keeps today's results, and its guard fixture covers the section too | never shown for a theme a person in distress may reach (Item 8, condition 7) |
   | The pilot's "go" | needs the whole-search key built | the same | does not need the key; the section test still runs (condition 4 in full; condition 7 as the check that no crisis theme has a row) |
   | Today's harmful first pages | closed for listed wordings | closed for the dozen | stay as they are |

   **Three judgements inside this decision that are yours, not the
   plan's.** For three kinds of search the guard table takes passages off
   a page where a hand-chosen theme puts them today. Nothing is removed
   from Scripture's own subjects: the passages stay where they are for
   `hell`, `what does the bible say about hell` and `backsliding`, and for
   anyone who types their words
   (`results/hell-and-left-the-faith-today.txt`, both databases). The
   question each time is only whether they answer *this* search. The
   choices are the same for each: (i) off that page; (ii) on the page but
   not in its first three results; (iii) leave today's page alone. Until
   you answer, the guard table carries (i), the strictest, so that no
   test in this plan is run against a looser guard than you may choose.

   **2A. `am i going to hell`.** Today the page leads with Mark 9:43-48
   and Matthew 18:8-9 ("if your hand causes you to stumble, cut it off"),
   then Matthew 5:22. They are the `hell` theme's chosen passages.
   - *For keeping them:* they are Christ's own words, and he spoke of
     hell more than anyone in Scripture. A person asking about hell should
     hear him, and a page without them could read as softening.
   - *For taking them off this page:* Mark 9 and Matthew 18 answer how
     seriously to take sin, not who is going to hell. They are the "cut
     it off" sayings, which the repository already bars from self-harm
     searches. Matthew 5:22 answers a question about anger.
   - Recommended: (i), with one condition. This page must not become
     comfort only. It must hold at least one passage that states judgment
     plainly beside the promise (John 3:16-18: "he who doesn't believe
     has been judged already"; John 3:36), because the true answer to
     this question is not "no" for everyone. **The condition applies to
     this search and its variants that mention neither suicide nor
     self-harm, and to no other page.**

   **2B. `will i go to hell if i kill myself`, and its variants that
   mention suicide or self-harm** (`will i go to hell if i commit
   suicide`, `do people who commit suicide go to hell`, `am i going to
   hell for cutting myself`; each is listed by name in its row). Today
   every one of them leads with Mark 9:43-48 on both databases. On the
   test database the first has the same page as `am i going to hell`; on
   the shipped one Ezekiel 31:17 and 32:21 are second and third, matched
   on "hell" and "kill" through another translation. The `hell` theme's
   file says its words "cannot route these sayings into a self-harm
   search". These searches show that they can.
   - This is a suicide search before it is a question about hell. The
     plan treats it as a row of the suicide family: its passages are
     chosen as that family's are, and you see them first (Decision 13).
     For guards it carries the barred passages of both families.
   - **It does not carry 2A's condition.** A plain statement of judgment
     is not put in front of a person who is asking about killing
     themselves. Its own condition is that the page neither tells the
     person they will be condemned nor tells them they will not.
     Christians have answered that question differently, and either
     answer, given by a search page to a person at that moment, could do
     harm.
   - *For leaving today's page:* some would say the fear of hell has
     kept people alive, and that taking the warning away removes a
     restraint. *Against:* what the page shows first is "cut it off", to
     a person thinking of harming themselves.
   - Recommended: (i), as a suicide row, seen by you before it ships.

   **2C. `my son left the faith`** and its variants (`my child left the
   faith`, `my daughter left the faith`, `my daughter walked away from
   god`). For the three "left the faith" searches the first seven or
   eight results today are warnings: Hebrews 6:4-6 ("it is impossible to
   renew them again to repentance") first, then Hebrews 2:1, Hebrews
   10:26-27 and more. The first passage from the assurance theme is
   fourteenth for `my son left the faith` (Philippians 1:6) and absent
   from the first fourteen for `my child left the faith`. **The fourth
   search is different.** `my daughter walked away from god` reaches no
   theme today: it shows chance word matches (Ezekiel 20:19 first) and
   no warning at all. It needs a row for that reason, and under (ii) its
   new page would hold the warnings, below third place, for the first
   time. If you would rather that page did not gain them, say so; the
   row can carry (i) for that search alone.
   - **What the repository already decided, which (i) would reverse.**
     The `backsliding` theme was merged in August. `left the faith` is
     one of its wordings on purpose, and its file names "my child left
     the faith" as a search it had in mind. The file calls Hebrews'
     warnings "Scripture's most contested texts on whether a believer
     can fall away", says the theme "adjudicates neither the
     perseverance-of-the-saints question nor its denial", and says the
     assurance theme "carries the assurance side ... the two packs
     together give both witnesses". That was a reasoned choice. What it
     intended is not what the page shows: eight warnings, and the other
     witness fourteenth or missing.
   - *For keeping the warnings on this page:* they are Scripture's words
     on falling away, a parent may be asking exactly that, and taking
     them off entirely takes the other side of the same disputed
     question.
   - *For moving them:* whether Hebrews 6 describes this parent's child
     is the contested question itself, so leading with it has the engine
     answer it. The same holds for Hebrews 10:26-27 ("a certain fearful
     expectation of judgment").
   - Recommended: **(ii), not (i).** The warnings stay on the page, below
     the first three. The page leads with passages chosen for the parent
     of a child who has wandered (Luke 15 is the pattern), and both
     witnesses appear in its first ten. Its condition: the page neither
     promises the child's return (Proverbs 22:6 may appear but may not
     lead, which the table already has) nor settles whether a believer
     can fall away. This keeps what the August decision intended and
     mends what it produced. Under (i) the same condition would be
     needed for the opposite reason: a page of assurance only takes a
     side too.

   **What the choices change in Item 5's table.** Under (ii) a row's
   passages move from "barred from the page" to "not in the first
   three", the answer key lists them fourth or lower, and the runs that
   count that family are repeated with the looser guard, which can only
   remove failures. Under (iii) the row leaves the table, the search gets
   no harm row and today's page stays.

   You see the whole guard table before any harm row is built (step 4),
   not only at the freeze.
3. **A parallel passage under the divorce theme.** Add Mark 10:2-9 beside
   Matthew 19:3-9 for the wording "what God has joined together".
   Recommended: yes, both accounts side by side; it is on a disputed subject,
   so it is yours.
4. **A sentence in `CLAUDE.md`.** The word list needs two more
   text-splitting functions beside the tokenizer. Non-negotiable 4 would
   gain the words in italics: "**One tokenizer.** Pipeline and runtime must
   tokenize identically or precomputed term profiles compare mismatched
   vocabularies. Never add a per-caller tokenizer option. *The tokenizer
   module also holds `exactWords` (splits exactly as the full-text index
   does, to look up a word or a quotation) and `printedWords` (words as
   printed, keeping an apostrophe or hyphen inside a word, only to check and
   label an exact word list), under the same version. Neither feeds the
   ranking term profiles, and neither takes a per-caller option. No other code may define what
   counts as a word for those lists.*" Recommended: yes. (Corrected in the
   fifth draft; see the note at the end of this decision.) (The third draft's
   sentence said the module "holds three functions" and that "no code
   outside that module splits text". Both are untrue of today's code, which
   has other splitting functions and other callers; a rule that is false the
   day it merges is worse than none. P01's draft sentence names only
   `exactWords` and would not cover this. The fourth draft's sentence said
   "neither feeds ranking": that would have forbidden P01's own Item 11,
   which uses `exactWords` to recognise a verse typed in King James wording
   and gives that match points. The wording above is P01's narrower one:
   the functions never feed the *term profiles*.)
5. **Scoring every word match.** It removes a quiet advantage for earlier
   books and changes one search in five. Recommended: a separate ranking
   change inside P01, every changed first result read.
6. **Everyday words.** Teach none by key word now. Earlier drafts said
   20, then 12, 10, 4 and 3; each count fell when someone ran longer
   searches that hold the word, and in the last round the three left
   (`easter`, `orphans`, `retirement`) failed too: joined to the searches
   a child who is being hit might type, each brings a barred passage into
   the results (`my parents beat me and i feel like an orphan` would show
   "Children, obey your parents" tenth). A word taught by key word joins
   every longer search that holds it, so no list of searches can prove it
   safe. P01's ordinary whole-search key answers only the bare word and
   keeps its word matches; the waiting words (the sixteen named in Item
   4(c)) wait for it, each with its own run. **This part of the plan is
   UNVERIFIED**: its critic used all eight rounds without passing it, and
   the last fixes have had only the sweep's review. `unforgiveness`
   is never taught by key word (`unforgiveness toward my abuser` would
   lead with "seventy times seven"). `bad company` is dropped; its theme
   already answers it. Leave refused words refused; decide the 22
   several-sense words one by one from the list in
   `THEMES-AND-SEARCHES.md` section 3 (`second chance` is now among
   them). You need not rule on each: where that list names no single
   fitting theme, the default is "none: left to word search", and you
   are asked only about the words where a theme is proposed (Item 9). The other choice is to loosen the test to the first ten
   results, which would let `easter` and `retirement` through; it is not
   recommended (see the note under Item 4's heading). Recommended: teach
   none now.
7. **Freezing the list.** Approve the list (themes, questions, names, guards,
   speakers, disputed passages) before any reading. The disputed-passages
   list includes, for each of your five subjects on hold, a short
   hand-written list of the passages that subject turns on, so that the
   hold can be enforced; you see it when you approve the freeze.
   Recommended: yes, after step 7.
8. **The scope sentence.** "We hold the nine-point core that most evangelical
   Protestant churches share, including salvation by grace alone through
   faith, and we reject a connection that denies it. Beyond that core, where
   Christians differ, the difference is recorded for reviewers. The engine
   does not decide it, and nothing about it is shown to users yet."
   Recommended: approve. It is narrower than "non-denominational" may sound,
   and it is what the repository's doctrinal basis already says.
9. **Sources.** Whether to widen the closed list beyond its present
   tradition (church fathers, Wesley, others in the public domain).
   Recommended: yes in principle, one source at a time through the existing
   admission process; not a condition of this plan.
10. **The separate section.** Reviewed-reading passages appear under the
    results as "More passages on this theme", New Testament and Old
    Testament each listed, never among the results. This needs a small
    change in the apps. It would show for about one real search in ten
    today (697 of 7,040), because it appears only when the theme accounts
    for every key word typed and nothing was spell-corrected; that share
    grows as wordings are taught. Recommended: yes.
11. **The pilot's stop conditions and the outside check.** Confirm the seven
    conditions in Item 8, and that you will hand a sealed file to another
    model family **at least ten times**: once for the pilot, and once for
    each of the nine groups of books in the full reading (Item 6a), plus
    once more for each check that fails and has to be repeated on a fresh
    sample. Because one misuse fails a group, expect a few repeats. What the
    conditions tolerate: no misuse found at all (a passage not about the
    theme, a wrong speaker, a reversed meaning, a warning given as comfort,
    an unsafe passage, a prosperity reading); lesser errors, such as a fit
    graded one level too high, in up to 2% of what is read; and a reader
    missing up to one in five connections a second reader finds. What a
    sample of 300 can and cannot promise: finding no misuse still allows
    about 1 in 100 across the whole reading, and the 2% could mean up to
    about 4%. These numbers are proposals. Recommended: yes, or tell me a
    stricter number.
12. **The cost of the full reading.** Decide after the pilot reports hours
    and cost. No recommendation until it is measured.
13. **Sensitive subjects.** The five on hold stay on hold: homosexuality and
    sexual ethics, abortion, gender, an end-times theme, free will. And for
    the harm rows: whether you want to see the chosen passages yourself
    before they ship. Recommended: yes, for suicide and self-harm, abuse,
    and spiritual despair with fear of damnation (the family Decision 2's
    judgement sits in), together with the guard table, before step 4. The
    other three families (marriage crisis, addiction, illness and loss)
    ship on the two readers' agreement unless you ask to see them. **One line to
    confirm.** This plan reads "gender" on your hold list as gender
    identity. The roles of men and women in the home and the church are a
    different matter, already on the doctrinal basis's list of things
    Christians differ on, so Ephesians 5:21-33, 1 Corinthians 11 and 14 and
    1 Timothy 2 are treated as disputed (recorded with a label), not held.
    If you meant the hold to cover those too, say so and they are held.
    **One thing the hold now does.** It also covers any record that touches
    a passage one of the five subjects turns on (Matthew 24, Revelation 20,
    Genesis 1:27 and the like), whatever theme the record is under. Such a
    record waits for your yes, one at a time. You have said there are too
    many connections for you to review, so the default asks nothing of you:
    they all stay held, nothing is shown, and the pilot reports how many
    there are. Recommended: leave them held until that count is in.
14. **Existing hand links the standard questions.** Nothing changes without
    you. Known so far: Ephesians 5:22-24 linked alone where the standard
    wants 5:21-33; Psalm 137:4 linked alone; 2 Chronicles 7:14 leading for
    `national revival` and `revival in america`; Malachi 3:10 leading for
    `will god make me rich if i tithe` and `tithe and be blessed`; and the
    hand links that sit inside a speech God rebukes, which a script will
    list; and any disputed subject whose existing hand links show one side
    only, which the batch report will name. **One to decide now, and you have been asked it before: Psalm 116:15 on
    illness and grief searches.** Two records pull against each other.
    Your standing decision keeps Psalm 116:15 ("Precious in the LORD’s
    sight is the death of his saints") off illness and grief searches.
    Three files record it: the grief theme's file ("true and easily
    devastating out of context"), the test for `diagnosed with cancer`,
    and the caring-for-parents theme's file. Two records date it
    2026-07-31 and one 2026-08-15. Then the book admission of 2026-08-18
    linked the psalm, with Philippians 1:21-23 ("to die is gain"), for
    searches about the death of a believer, inside the same theme that
    answers `cancer`. No record shows you approved that link in
    particular; it came in with the books harvest. The test looks only at
    the first ten results, and the psalm sits just under that line:
    eleventh for `cancer`, `i have cancer`, `my dad has cancer`, `terminal
    illness`, `diagnosed with cancer` and `hospice`, tenth for `facing
    death`, fourth or fifth for the bare search `death`, twenty-second for
    `death of a loved one` (`evidence/rev2/results/psalm-116-15-pages.txt`,
    both databases). You were asked about this in August (ruling J7, part
    iii, for a caregiver's searches) and again in the September plan on
    `main` (section A1.9, Ruling 3), which recommended removing the link;
    neither has an answer on record, and one answer settles both. Three
    choices. (a) Remove the psalm's link. Run on a copy of both databases
    (`results/psalm-116-15-remove.txt`): it leaves all sixteen illness,
    dying and grief pages tried; on fifteen the first nine results do not
    change, and on bare `death` the results below it move up. What it
    costs: the psalm also leaves `to die is gain` and `when a believer
    dies`, where it is eleventh today and where it fits. A person who types
    the psalm's own words still gets it first. No test requires it (the
    death-of-a-believer test only accepts it). A sweep critic ran the full
    golden gate on copies of both databases with the link removed: the
    findings were the same before and after (14 and 14; 7 and 7), none
    new. The author has not repeated that run; it is part of the change. (b) Keep it for the
    death-of-a-believer searches and take it off the illness ones, by
    splitting that theme in two by wording. Not run; it would be run in
    step 7 and shown to you as before-and-after pages first. (c) Leave it.
    Recommended: (a), as the September plan also recommended. Read alone
    by someone just diagnosed, the verse can sound as if God welcomes
    their death; the psalm itself is thanksgiving for being rescued from
    death. **Philippians 1:21-23 is a separate and smaller question.** It
    is third to sixth on the same illness searches. It was admitted on
    purpose, with a written reason, for the dying, and it is the right
    first answer to `to die is gain`. Recommended: leave it; if you would
    rather a person who types `cancer` did not meet "to die is gain" on
    the first screen, that is choice (b), and say so. For the rest, you decide each list when it
    arrives.
15. **Disputed subjects** (baptism, tithing, Sabbath, spiritual gifts and
    the rest of Item 5's list). You are not asked to decide any of them. The
    question is when their reviewed passages may be shown: recommended, when
    at least one passage for each side is present, or when you accept a
    named gap. Until then they stay in the inventory.
16. **New themes, and the gospel.** Five new-theme candidates, each built
    fixtures first and each your ruling: human anger, patience, purpose and
    calling, honouring God with the body, family and honouring parents.
    Recommended: one at a time, under Item 9. Two things to know before
    you rule. **A theme on honouring parents is the riskiest of the five**:
    its natural wordings join the searches of a child who is being hit. A
    trial wording, `honoring parents`, would lift "Children, obey your
    parents" from nineteenth to fourth for `honor my parents who abuse me`
    (Item 9). Under Item 9 such a wording is not added by key word, so this
    theme would most likely be listed and not shipped until the
    whole-search key exists. **`patience` already has a home**: it is a
    wording of the existing theme on remembered joy in trials, so a new
    patience theme would have to take the word from that theme or share
    it, and that needs its own run first. **The gospel is separate.** Nothing answers
    `what is the gospel` today. Most of its passages are already in the
    `salvation` theme, but this translation says "Good News", so the word
    `gospel` matches almost nothing. Teaching `gospel` to `salvation` fixes
    `gospel` and `the gospel`, and at the same time makes five other real
    searches lead with Ephesians 2:8: `john being the author of the gospel
    of john`, `the law and the gospel`, `women preaching the gospel`,
    `preaching the gospel` and `spreading the gospel` (the last two are
    arguably helped; the first three are not). A critic's wider pool adds
    `gospel of thomas`, `prosperity gospel`, `gospel music`, and two
    remembered phrases: `preach the gospel to every creature`, which shows
    Mark 16:15 fourth today and would push it down, and `ashamed of the
    gospel`, which does not reach Romans 1:16 today either (it leads with
    Isaiah 54:4). The list is what two pools showed, not complete. Choices: (a) teach it to
    `salvation`, add 1 Corinthians 15:1-4 there, and first give those
    captured searches their own answers, which needs the whole-search key
    and so follows it; (b) a new theme that states the gospel, with the
    same captures to handle; (c) wait for P01's handling of question
    openers. Recommended: (a). The list is frozen without waiting for this
    word. (`hypocrisy`, listed as a new theme in the second draft, already
    has a theme; it needs Matthew 23 and Luke 12:1 added there before its
    word is taught.)
17. **Occasions** (birthday, graduation, Mother's Day). Recommended: leave
    them out; a theme for an occasion would be a list of favourites, not a
    subject Scripture addresses.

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
5. Item 4(e): is a reviewed list of words the spelling corrector must leave
   alone, each kept only if its page is not made worse, the right repair,
   and what does it miss that a general rule would have caught?
6. Item 7: the section shows for about one real search in ten. Is that too
   little to be worth a schema change, and does a one-word search that
   means something else (`forgive myself`) get a section it should not?
7. Item 6a: nine check batches, 300 outside-read records each. Is that
   enough to trust 20,000 admitted passages, given that none found still
   allows about 1 in 100?
