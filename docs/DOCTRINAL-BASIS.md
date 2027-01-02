# Doctrinal basis for source admission

**Date:** 2026-08-15
**Status:** Sections 1 to 5 were drafted for Jesse's review on 2026-08-15 and
ratified by his merge of PR #22 on 2026-08-16. Section 6 was added on 2026-12-25
on the authority of his message quoted there, and is ratified when he merges
the change that carries it. The criteria were recommended in the 2026-08-15
theological-guardrail research; the anchor is the shared core below, rather
than any one congregation's statement adopted whole.

---

## 1. Purpose and scope

This document is the written standard for one decision: **whether a curated
source — and the verse-topic framings it carries — may be admitted into the
artifact at all.** Before it existed, that call was made correctly but
unrepeatably: the 2026-08-15 books assessment rejected a seed-faith devotional
with nothing citable behind the rejection. The next assessor would have had to
re-derive the standard from scratch. Now they cite this file.

What this document does **not** do:

- **It does not touch runtime ranking.** CLAUDE.md #6: the engine "never
  adjudicates" theology. The engine reports that a named source associates a
  passage with a concept, and says which source. There is no doctrinal score,
  no runtime filter, and none is wanted — a "doctrinal correctness" weight
  would be exactly the adjudication the covenant forbids.
- **It does not hide that curation-side judgment exists.** The precedent is
  the `editorial` source manifest (`pipeline/manifests/editorial.json`), which
  exists so that LH's "own theological judgment" is a *cited source* rather
  than a hidden weight. This document extends that pattern to admission:
  judgment stays human, named, and attributed. The machine never makes the
  call; it can only be taught, by fixtures, to hold a call that was already
  made.
  (Since 2026-12-25, §6 sets out how a connection is admitted when the
  maintainer does not rule on each one. The engine at runtime still makes no
  call.)

The enforcement arms of this standard are the ones the repo already has:
golden fixtures (the `prosperity-*` family in `eval/golden/` encodes the
exclusion criterion of §3 as `mustNotRank` assertions, checked by gate G3 on
every run) and Jesse's PR merge, which remains the actual gate on every
admission.

## 2. Admission baseline — the shared core

The baseline is the doctrinal core affirmed, in their own words, by all three
of the statements of faith Jesse named as anchors:

- The Gospel Coalition, **Confessional Statement**
  (https://www.thegospelcoalition.org/about/foundation-documents/)
- The Village Church, **Statement of Faith**
  (https://thevillagechurch.net/our-beliefs/statement-of-faith)
- Lighthouse Church, Glen Burnie, **Statement of Faith**
  (https://lhchurch.vercel.app/about#statement-of-faith)

The nine points every one of the three affirms:

1. **Scripture** — inspired, inerrant, authoritative.
2. **Trinity** — one God in three persons; full deity of Christ and of the
   Holy Spirit.
3. **Christ** — incarnation, virgin birth, sinless life, atoning death,
   bodily resurrection.
4. **Sin** — universal human sinfulness and need of salvation.
5. **Salvation by grace alone through faith** — a gift, not a technique.
6. **Humanity in God's image**, with intrinsic dignity.
7. **The church** — all believers, expressed in local congregations.
8. **Two ordinances** — baptism and the Lord's Supper.
9. **Christ's personal, visible return**; judgment; eternal states.

This shared core lands almost exactly on the National Association of
Evangelicals' Statement of Faith (https://nae.org/statement-of-faith/), which
is deliberately uncopyrighted so that organizations can adopt it — the
baseline did not need to be drafted from scratch, and its overlap with a
widely-adopted trans-denominational statement is evidence that it is a core
and not a party platform.

**The rule:** a source whose framing of passages contradicts this core is not
admitted. Note the wording — *framing of passages*, not *author's tradition*.
An author from outside these congregations' traditions can frame Scripture
faithfully against this core (see §4); an author who signs every point can
still pair verses in a way that denies point 5 in practice (see §3).

## 3. Named exclusion criterion — prosperity and seed-faith teaching

None of the three statements names the prosperity gospel; they exclude it only
by implication (grace-not-technique, cross-centered gospel). The document that
names it, and the citable standard for this criterion, is the Lausanne
Movement's **"A Statement on the Prosperity Gospel"** (Lausanne Theology
Working Group, Akropong, Ghana, 2008–09;
https://lausanne.org/content/a-statement-on-the-prosperity-gospel).

The Akropong statement defines prosperity teaching as the claim that believers
have a *right* to health and wealth, obtainable through positive confession
and the "sowing of seeds" in tithes and offerings. It rules that this teaching
is "false and gravely distorting of the Bible" — a "false gospel." And it is
carefully balanced, which matters for applying it honestly:

- It **affirms** God's miraculous power, and that material blessing can be a
  biblical reality — a source is not excluded for saying God heals, provides,
  or blesses.
- It **denies** that God's power is a technique to operate, that spiritual
  welfare can be measured by material welfare, or that poverty and illness
  signal weak faith. Prosperity teaching, it observes, "tends to victimize the
  poor by making them feel that their poverty is their own fault."

The positive test is TGC Confessional Statement §6's definition of the gospel:
"the gospel is not proclaimed if Christ is not proclaimed, and the authentic
Christ has not been proclaimed if his death and resurrection are not central."
A source's framing of a passage must be compatible with a gospel whose content
is Christ crucified and risen — not material return on spiritual investment.
TGC's companion Theological Vision for Ministry states the same ethic
positively: Christ "wins our salvation through losing, achieves power through
weakness and service, and comes to wealth through giving all away."

The grounding in §2 is point 5 — salvation by grace alone, **a gift, not a
technique** — which all three congregations confess in their own words. This
criterion is therefore the consumers' own doctrine applied, not an editorial
preference added.

### The worked example

The 2026-08-15 books assessment rejected Mike Murdock's *31 Scriptures Every
Achiever Should Memorize* under this criterion, and it is recorded here so the
verdict is repeatable. The book's method is word→verse pairing:
Achievement→John 14:12, Prosperity→Job 36:11, and so on — each verse recruited
as a memorizable warrant for a personal-success outcome.

**The criterion judges a source's framing, never the verses themselves.**
John 14:12 and Job 36:11 are Scripture; both belong in the artifact and may
rank honestly wherever their own words and faithful curation put them. The
distortion is the *pairing frame*: presenting "greater works than these" as an
achievement formula, or Job 36:11's "spend their days in prosperity" (Elihu's
argument, inside a book whose entire point is that Job's suffering was *not*
caused by unfaithfulness) as a prosperity mechanism. A source built on such
pairings teaches technique-for-blessing — the exact thing Akropong names and
point 5 denies — and is not admitted. The same shape governs the fixture
family: `eval/golden/prosperity-*.json` forbids query→verse pairings, and its
notes say in each case why the pairing, not the verse, is the problem.

## 4. Explicit non-criteria

The following are **not** admission criteria, and no source may be rejected
over them:

- Baptism — mode or subjects (immersion vs. sprinkling, believers vs. infants)
- Election — Calvinism vs. Arminianism
- Continuation or cessation of spiritual gifts
- Gender roles in church and home
- Millennial views
- Church polity and denominational structure

Why, plainly:

1. **The three anchor congregations themselves differ or are silent on every
   one of these.** Election and gender roles: in TGC's confession proper,
   a self-labeled "Distinctive" (secondary) at The Village Church, unmentioned
   at Lighthouse. Baptism mode: deliberately unspecified by TGC, a Distinctive
   at TVC, in the core at Lighthouse. Spiritual gifts: TVC is
   continuationist by Distinctive, the other two are silent. A criterion the
   anchors do not share cannot be the anchors' shared standard.
2. **The artifact serves multiple congregations.** Maskil, LH Worship
   Setlist, and Versed all consume it. Gating on a secondary point imports one
   congregation's position into every consumer's search results.
3. **It would disqualify admitted, trustworthy sources.** Matthew Henry — a
   paedobaptist Presbyterian — is already admitted
   (`pipeline/manifests/mhc.json`, decided by Jesse 2026-07-29) and is among
   the best sources in the artifact. An immersionist admission criterion would
   retroactively impugn him while doing nothing whatsoever against prosperity
   teaching.

This list is load-bearing. It is what keeps the guardrail from quietly
becoming a denominational filter. Prosperity teaching is gateable precisely
because it is not a Calvinist error, an Arminian error, or a charismatic error
— Akropong treats it as a distortion of the gospel itself, which every anchor
confesses. The secondary points above are differences *within* that shared
gospel, and the engine carries trustworthy sources from across those lines
without adjudicating between them.

## 5. Limits, and the process that remains human

*(This section is about admitting a **source**. How a single connection is admitted
when the maintainer does not rule on each one is §6, added 2026-12-25.)*

**What a written standard catches:** explicit seed-faith framing — the
Murdocks, where the word→verse transaction is on the cover. That case is now
citable and repeatable.

**What it does not catch:** subtle distortion. A devotional that pairs true
verses with a self-help frame, without ever printing the word "prosperity,"
will not trip a checklist. Catching it still requires a human reading the
source carefully and judging it. This document makes that judgment consistent
and teachable; it cannot replace it, and it should never be described as if it
could.

**Whose judgment:** review verdicts are Jesse's. Every admission still lands
the way every admission has always landed — through the gauntlet and his PR
merge. Nothing in this document creates an automatic pass; at most it creates
a citable reason for a refusal.

**The wired mechanism (2026-08-15):** two reviewed data files carry this
standard into the gauntlet. `ontology/doctrinal-reviews.yaml` holds one human
review record per source manifest (who reviewed, when, a closed-vocabulary
verdict, which criterion applied — merging the PR that adds or edits a row is
the review act), and `ontology/flagged-pairings.yaml` lists the §3 proof-texts
with their known material-return recruitments plus the material-frame
vocabulary that scopes the scan. A deterministic sub-check (merged into gates
G1 and G4) presence-checks the records against the manifests and scans curated
anchors for watchlist pairings; anything it finds is a **red flag** — a loud
`DOCTRINAL RED FLAG` line in the Admission Report — and a missing or
unreadable data file is itself flagged rather than skipped. A flag never flips
the verdict: like G1b-reachability it warns and never blocks, because the flag
is information for the human merge, and the check never scores whether
theology is "correct" (CLAUDE.md #6) — it only reports that a recorded human
decision is missing, orphaned, or contradicted by a pairing a human said to
watch for.

## 6. The connection standard (2026-12-25)

**Authority.** Jesse, 2026-12-25: "I'm going to put trust in the connections that are
there and that you will add. However, I want the absolute priority to be biblical
integrity and theological accuracy. … Every decision must align with the goal of
ensuring everything is valid theologically with a non denominational, Jesus centered
view of scripture. Use the resources for connections and trusted sources. Build off
the connections already made." He will not rule on connections one by one. This
section is what stands in the place of that row-by-row ruling. It is restated at the
head of `CLAUDE.md`.

A **connection** is any row that ties what a person types to Scripture: a wording to a
theme (a lexicon phrase or alias key), a theme to a passage (an anchor), or a wording
straight to a passage (a named passage, a saying, a question key).

**6.1 Existing connections are trusted.** A connection already in the curated layer is
kept and built upon. It is changed only when a measured defect shows it leading a
search to a passage that is hostile, commanding or plainly wrong for that search, or
when the lead audit (6.2b) rejects what it leads with, and then by the procedure
below.

**6.2 A new wording-to-passage or theme-to-passage connection is admitted only when
all of these hold.**

1. **A trusted source, outside this project, names the passage for that subject.** The
   trusted sources are a closed list: the sources whose row in
   `ontology/doctrinal-reviews.yaml` has the verdict `compatible` and that themselves
   tie passages to subjects, which today means Torrey's topical data (credited for
   exactly the verses an entry names, with the entry's own point, not only its
   heading) and the admitted public-domain expositors (by locator). Nothing else
   names a passage. In particular these are **candidate finders only** and can never
   be the source of a row: the project's chapter sweep ledgers and its rulings ledger
   (both are AI-written worklists, and the rulings ledger's calls were never
   answered), OpenBible's votes, cross-reference tables, lineage-only records, an
   app's own lists, and the editorial packs. Editorial rows that existed at v0.14.0
   are trusted under 6.1 and may be built upon; a new row cannot cite "editorial" as
   what names its passage, nor the source id under which rows added by this standard
   are themselves stored (6.4). Where the source is an expositor, whose commentary has
   a locator for nearly every verse, the record quotes the sentence in which the
   expositor ties the passage to the subject, taken from the pinned text, and the
   second reader checks the quotation against it.
2. **The passage is read in its context,** with the verses around it, and the row
   records the point the passage makes about the subject, its polarity (a warning,
   objection or lament filed under a positive heading is marked or left out), who is
   speaking, and the exact extent. A proof-text list is never copied wholesale.
3. **It passes the first principle.** It is consistent with the shared core of §2; it
   does not rest on a matter listed in §4; it does not fall under §3; and it reads the
   passage the way Scripture as a whole, centred on Jesus Christ, reads it. A passage
   need not mention Jesus to pass. Where faithful traditions differ on how a promise
   or command applies in him (§4), §4 governs and neither reading is preferred. A subject listed in §4 stays searchable: its
   connections are the passages that speak to it, not one tradition's selection of
   them.
4. **A second reader who did not write the row agrees,** working from the passage, the
   source and this document, not from the writer's reasoning. Offline AI assistance is
   permitted for both readings (`CLAUDE.md` non-negotiable 1); they must be separate
   sessions. **If the two disagree, or either is unsure, the row is dropped.** It is
   not escalated and not softened into a weaker row.
5. **Fixtures first, and a measured effect** (`CLAUDE.md`, "Adding data").
6. **The human gate remains the PR merge.** Jesse merges a change as a whole. The PR
   description lists, at most ten, the rows the readers judged closest to the line, so
   that a short look is possible; it does not ask for a ruling on each row.

**6.2a A new wording-to-theme connection** (a phrase or key that sends what people type
to an existing theme) names no passage, so no source names it. Lists of what people
type (OpenBible's topic wordings, an app's theme strings, the audits' miss lists)
supply the wording. It is admitted only when both readers, shown the wording, the
theme and **the first three passages the wording would actually return**, agree that
the theme is what a person typing it means and that the first passage suits the
wording itself, not only the theme. If the theme fits and the first passage does not,
the wording is given a direct passage under 6.2 or the row is dropped. The record
keeps the three passages shown. Points 3 to 6 of 6.2 apply.

**6.2b The lead audit.** A wording that matches a theme is shown the theme's passages
as reviewed results, so what comes first is checked. Every curated wording in the
layer (every lexicon phrase and every key that targets a theme), typed as curated, is
read once under 6.2a. After that, any change that alters the first three passages of
any such wording, whether by adding a wording, adding or re-weighting an anchor, or
changing the engine, sends that wording through 6.2a again before release. A lead
either reader rejects is fixed before release: by a direct passage under 6.2, by
re-ordering, or by removing the wording from the theme, which is always possible. A
new anchor's weight and the reason for it are part of its record.

**6.2c A whole-search page.** A page is a set of rows keyed to one exact
search that fixes what that search shows. For a sentence, a question or a
phrase: the chosen passages, and after them any verse that prints the search's
exact words and is very similar to it in meaning. For a single word, or a phrase
that names a state and is searched like one: the chosen passages first, then at
lower priority every verse that holds the word or a very similar synonym of it,
except one left off for a recorded reason; "it does not fit the meaning" is not
such a reason. (The maintainer's rule, 2026-12-29.) Because it replaces or outranks every other
result, it is admitted only under these rules, which stand in place of 6.2
point 1 for it.
1. The search has a measured harm (a hostile or wrongly commanding verse
   anywhere on its first page, or a plainly wrong verse among its first five
   with no reviewed passage on the page), or it is on a list of crisis
   searches that the maintainer has approved.
2. Every passage has one of three warrants, named in its record. It contains,
   whole, a passage that a curated theme held at the base recorded in
   `ontology/aliases/anchors-base.json`, from a source other than crowd
   votes. Or a closed-list source names it for the subject (6.2 point 1). Or
   the maintainer has approved it: he has himself seen that passage on that
   page, or it falls under his standing approval of 2026-12-29 and a separate
   critical reader has checked that choice; this warrant is claimed only for a
   passage the approved page shows.
   Verses added around an anchor or a named passage are only the context
   needed to read it, and the record gives the misreading each prevents.
3. Both readers read each passage in context (6.2 point 2) and judge the
   page as a whole in its order: what it says first, what it leaves out, and
   what a person in that situation would take from it. Where a result names
   a theme, both confirm that the theme's subject is the search's subject.
   The second reader is told to refute, and reads the page as it finally
   stands.
   On a word's page both readers read every verse that follows, each synonym
   and why it is one, and each verse left off and why. No verse stands among
   the first results after the chosen passages that would wound or mislead the
   person there; such a verse stands lower.
4. Points 3 to 6 of 6.2 apply. A page either reader doubts is not shipped; a
   doubt about a page the maintainer approved goes to him.
5. The record states what right results the page removes.

A page is not a curated wording of a theme, so 6.2b does not send it through
6.2a; any change to a page's passages, order or following matches is read
again under this clause. 6.2 point 1's sentence that a new row cannot cite
"editorial" remains true of every other kind of row.

**6.3 The record.** Each admitted row carries, in `docs/rulings/`: its source id from
the closed list and exact locator (6.2) or the passages shown (6.2a); the point,
speaker, polarity and extent; and the two readers' session references, which must
differ. Each dropped row is logged with its reason, and returns only with a trusted
source it did not have before, so that a doubtful row cannot be retried until a reader
agrees. A check confirms every field is present for every new row. It never scores the
theology (`CLAUDE.md` non-negotiable 6).

For a page (6.2c) the record carries, in place of a closed-list source id, the warrant
of each passage: the anchor and its theme, a closed-list source and locator, or the date
and place of the maintainer's approval.

**6.4 What a result may say about itself.** Rows added under this standard are stored
under a source id of their own whose manifest states the process truthfully (named by
the outside source it credits, read by two independent AI sessions, merged by the
maintainer). They are never stored or shown as the church's own editorial judgment or
as reviewed by a person, and each new source id gets its own row in
`ontology/doctrinal-reviews.yaml`.

The manifest of the source id under which pages are stored says: chosen for one exact
search; each passage already held by a curated theme, named by a closed-list source, or
approved on that page by the maintainer; read by two independent AI sessions; merged by
the maintainer.

**6.5 Said plainly.** This standard lowers the chance of a wrong connection; it cannot
remove it. Both readers are AI sessions, and separate sessions can share the same
blind spot, so their agreement is weaker evidence than two people's and far weaker
than the maintainer's own review. Every row is attributed and can be removed by a
data-only release, and a reported wrong connection is treated as a defect with a
fixture, never argued away.
