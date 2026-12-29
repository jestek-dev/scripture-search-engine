# Page-review pilot: report

2026-12-29. Trial of the review method in `METHOD.md` on 32 themes of the v0.14.0
curated layer: 204 passages and 183 search wordings. Two AI readers of one model
family, the second set to refute the first. **Nothing in `ontology/` was changed.**
Every line below is a proposal or a measurement.

Files: `METHOD.md` (the method as piloted), `packets/` (what the readers were given),
`records/` (each reader's record, unedited), `OUTCOME.md` (every passage and wording,
both readers side by side), `merge.mjs` and `build-packets.mjs` (the generators),
`OUTSIDE-AUDIT-PROMPT.md` (for a reader of another model family).

## Verdict on the method

It works as a way of finding faults, and it should not be adopted as piloted. It found
what the two outside audits found in these themes, it found more that nobody had, and
the second reader caught real over-corrections by the first. But one in three passages
came back with "show more context", the rules for combining two readers had gaps, and
the readers' suggestions of passages to add were unreliable on disputed subjects.
Section 4 lists the changes rev 5 should make. Until a reader from another model
family has audited these records, none of the outcomes should be applied.

## 1. What came back

### Passages (204)

| Outcome | Count | Meaning |
|---|---|---|
| Kept by both readers | 111 | Sound as filed. |
| Span agreed | 56 | Sound, but both accept it should be shown with named context. |
| Span contested | 27 | Readers disagree on whether a span is needed (15) or how long (12). |
| Verdict contested | 5 | See below. |
| Removal agreed | 5 | Four are crowd-vote rows that are never shown as reviewed. One reviewed passage: Ephesians 5:18 under "The Holy Spirit, the Comforter". |

No passage was kept by one reader and removed by the other. The five contested
verdicts:

| Theme | Passage | First | Second | The point |
|---|---|---|---|---|
| revival-and-reformation | Habakkuk 3:2 | doubt | remove | "Your work" in the book is the Chaldean judgment (1:5-6), not renewed devotion. |
| revival-and-reformation | Nehemiah 13:30-31 | widen | remove | "Cleansed them from all foreigners"; the wider span adds the beatings of 13:25. |
| mediator | Job 33:23-24 | doubt | remove | Elihu's supposed angelic go-between, in a speech the book does not endorse. |
| gathering-together | 1 Thessalonians 5:11 | doubt | keep | The searcher's own words for "build each other up". |
| jesus-the-only-way | Matthew 7:13-14 | widen | doubt | The narrow gate is not Jesus calling himself the gate. |

The first three were also withheld by the first reader from every wording of their
theme, which removes them in effect while the verdict says otherwise.

### Wordings (183)

| Measure | Count |
|---|---|
| Wording means the theme (`same`) | 47 |
| Narrower than the theme | 106 |
| Ambiguous | 17 |
| Broader | 11 |
| Wrong for the theme | 2 |
| At least one of the theme's passages should not be shown as reviewed for it | 100 |
| Today's first result does not suit the wording | 39 |
| ... of which no passage in the theme suits it | 8 |
| Records the second reader contested | 39 |

Wrong first results nobody had reported before this pilot include `gift of tongues`,
`speaking in tongues` and `praying in tongues` (Romans 12:4-8, which does not mention
tongues), `lord of the sabbath` (Exodus 20, not Mark 2:27-28), `the truth will set you
free` (John 18, not John 8:32), `guilt offering` (no passage about that offering),
`prayer for my husband` and `prayer for my wife` (no prayer at all), `redeemer of
israel` (Job), and `slavery` (four of the first five are commands to slaves; the
masters' duty in Colossians 4:1 is cut off from Colossians 3:22).

### Selections (32 themes)

First readers: 10 fair, 14 thin, 8 one-sided. Second readers moved five of the eight
"one-sided" to "thin" (men and women in the church, sabbath rest, marriage and
divorce, backsliding, prayer for healing), each time because the set is short, not
slanted. Three stay one-sided after contest: tithing (nothing from after the cross),
assurance of salvation, and bondservants and masters.

All seven themes with no New Testament passage that were in the pilot came back thin:
atonement stops before Hebrews 10, messianic prophecy lacks Isaiah 53, and "Empowered
by the Spirit" is six episodes from Judges.

## 2. Against what was already known

| Known before the pilot | What the pilot did |
|---|---|
| `being a good husband` leads with instruction to wives (Codex) | Found. Ephesians 5:25 should lead; 5:22-24 needs 5:21 and 5:25 with it. |
| 2 Chronicles 7:14 leads "revival" with no addressee (Google) | Found. Both readers want it shown from 7:12; the shorter span is 7:12-16. |
| Malachi 3:10 as a prosperity proof text (Google) | Found. Malachi 3:8 and 3:10 need 3:6-12; `firstfruits` should lead with Proverbs 3:9-10. |
| Hebrews 6:4-6 leads every "backsliding" wording | Found. The only call to return, Jeremiah 31:22, has the lowest weight. |
| `men-and-women-in-the-church` is three cuts of 1 Timothy 2 (Google) | Found, and judged thin, not one tradition's selection. |
| "Mediator" is led by Job (Google) | Found. 1 Timothy 2:5 should carry it; Hebrews 8:6, 9:15, 12:24 are absent. |
| Lamentations 3:64-66 under "vengeance" (Google; I proposed removing it) | **Disagreed with me.** Both readers keep it under the theme as a prayer that hands vengeance to God, shown from 3:58, and withhold it from `repay evil for evil`, `getting back at someone` and `revenge`. |
| "Election" pack should be balanced with other texts (Google) | Not done. No passage removed, set judged thin, and the second reader rejected candidates that argue a side. |

## 3. What went wrong with the method

1. **"Show more context" was the default answer.** First readers asked for a span on
   82 of 204 passages. Second readers rejected 15 as unnecessary and shortened 12,
   and in at least six cases the proposed span made things worse: it reached a
   disputed line (Acts 2:39, 41), an unrelated harsh verse (Jeremiah 17:18, Nehemiah
   13:25, Numbers 15:30-31, Hebrews 12:17), or verses the same reader had withheld
   elsewhere (1 Timothy 2:8-10). A span has to name the misreading it prevents, be
   the shortest that prevents it, and be checked for what it adds.
2. **The combining table had holes.** It had no row for doubt against remove, widen
   against remove, widen against doubt, or two different spans. "Either reader
   withholds" let one reading hide a passage for a wording, while removal needed two;
   so a passage withheld from every wording was removed on one reading.
3. **`withhold` meant two things.** "Misleads for this wording" and "less relevant for
   this wording" were both recorded as withheld. The second is a matter of order.
4. **`sense` mixed scope with fit.** A wording that is the verse's own words was
   marked "narrower". There was no value for a quotation.
5. **"One-sided" was used for tone.** Five of eight uses did not survive. The word
   should mean one tradition's selection on a disputed matter and nothing else.
6. **`christ_centre` was misapplied.** It was given "incomplete" mostly for lacking a
   New Testament text, which the method itself said was not the test, and it was
   switched off for tithing by one saying from before the cross.
7. **Candidate passages were unreliable.** First readers offered 183. Second readers
   rejected 19, twelve of them on disputed subjects in one packet, for arguing a
   side, and one because the WEB text of the verse does not say what the reader
   assumed (Jude 22). Readers should not be a source of candidates on disputed
   subjects; only the trusted-source list should.
8. **`lead_ok: n/a` hid a bad result.** `the wicked get away with it` leads with Psalm
   139:19, from outside the theme, and the field recorded nothing.
9. **`kind` had no "warning"**, so the Hebrews warnings were filed as doctrine or
   command.
10. **There was no clean control.** The four themes picked at fixed intervals as
    controls drew as many findings as the rest (slavery, the prosperity of the
    wicked). Either the layer has these faults throughout or the method over-flags.
    This pilot cannot tell which. An outside reader sampling the kept and widened
    passages can.

## 4. What rev 5 should take from this

1. **A verdict scale with a rule for every pair.** keep, widen, doubt, remove, in that
   order. A passage is deleted from a theme only when both readers say remove. It
   loses reviewed standing, and stays in ordinary results, when both are at doubt or
   remove. Anything else is kept. A span is adopted only when both readers say the
   bare passage misleads, and then it is the shortest span either proposed that
   contains the cure both named; if they do not agree a span is needed, the passage
   stays as filed.
2. **Spans are data, and they change results.** Anchors are already ranges, so a span
   is an edit to an anchor's range in `ontology/`. Each one moves rankings, so each
   needs its fixture and goes through the gauntlet like any other data change. On
   these 32 themes the rule above yields about 68 spans; scaled to the layer, several
   hundred. That is a data train of its own, not a side effect of the read.
3. **Narrow wordings need somewhere to go.** 100 of 183 wordings should not show every
   passage of their theme as reviewed, and the engine has no way to say so: the
   reviewed label belongs to the theme. Two routes, both needed: split out a narrower
   theme where several wordings share one (husbands, wives, tongues, firstfruits,
   encouragement), which is data only; and a per-wording list of the passages a
   wording presents, for the rest, which is a schema change in Release B.
4. **Order is separate from standing.** "This passage should lead for this wording" is
   recorded apart from "this passage must not be shown as reviewed for this wording".
5. **Field changes.** `sense` gains `quotation`. `kind` gains `warning`. `selection`
   keeps `fair` and `thin`, and `one-sided` is allowed only with the disputed matter
   named. `christ_centre` is asked of every theme whose passages are all from before
   the cross, as a question about what the searcher is shown.
6. **Candidates.** Readers may name gaps ("no passage on growth in faith"). They do
   not name passages for disputed subjects. A gap is filled only through connection
   standard 6.2.
7. **Wrong first results are a list of their own.** The 39 found here are ordinary
   fixtures: the wording, the passage that should lead, the passage that must not.
   They do not wait for the full read.
8. **Another model family reads the records before anything is applied**, and every
   release after that. Two same-family readers agreed on 84 percent of verdicts; that
   measures consistency, not correctness.

## 5. Cost and scale

Each reader took a packet of eight themes in three to four minutes. The pilot used
eight reader runs. The whole layer is 288 themes, about nine times this: roughly 72
reader runs, well within one working session. What does not scale is a person
reading the disagreements, which would number in the hundreds; hence the mechanical
rule in section 4.1 and the outside audit in 4.8.

## 6. Limits

- Both readers are AI sessions of one model family. Neither is an authority.
- The second reader saw the first's record. It was told to refute it, but it was
  not blind.
- I spot-checked records against the text; I did not re-read all 204 passages.
- Held subjects (sexual ethics, abortion, gender identity, end times, free will) and
  the crisis searches owned by the verse-connections plan were left out on purpose.
- Themes were chosen to be hard. Rates here are not rates for the whole layer.
