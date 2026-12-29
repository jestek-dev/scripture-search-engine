# Page-review pilot: method

Status: PILOT, 2026-12-29. This is a trial of a review method on 32 themes of the
v0.14.0 curated layer. It changes no data. Its output is a record of what the method
would keep, widen, withhold and remove, for Jesse and for an outside audit to judge
before plan P01 rev 5 is written around it.

## The test every judgment serves

> A passage may receive reviewed standing only to the extent that its meaning in
> context supports the connection presented to the searcher. A trusted source supplies
> evidence for consideration. The passage itself governs what may be claimed.

It stands under the first principle in `CLAUDE.md` (biblical integrity and theological
accuracy; non-denominational; Jesus-centered) and `docs/DOCTRINAL-BASIS.md` §2 (the
shared core), §3 (the prosperity distortion) and §4 (matters on which faithful
traditions differ, which are never used to admit, reject or rank a connection).

## What is reviewed

The unit is the **page**: a search wording, the theme it leads to, and every passage
that theme would show the searcher as "Reviewed for the theme". Three levels.

**Level 1. Each passage filed under a theme.** Read the curated verses with the verses
around them, and wider where the speaker, the audience or the argument is set earlier
in the chapter or book. Record:

| Field | What it holds |
|---|---|
| `affirms` | What the passage, in context, says about this theme. One sentence. |
| `wrong_inference` | What a person searching this theme might wrongly take from it. |
| `speaker_setting` | Who speaks, to whom, in what situation, under what conditions. |
| `kind` | One of: command, promise, doctrine, narrative, prophecy, wisdom, prayer, lament, quotation, objection. A quotation is words the text reports and does not endorse; an objection is a view the text goes on to correct. |
| `nt_application` | Where the passage is from the Old Testament or before the cross: how the New Testament applies it in Christ, with the place, or "none found" or "not needed". |
| `reject_reason` | The strongest honest reason to reject this connection. |
| `verdict` | `keep`, `widen`, `remove` or `doubt`. |
| `span` | For `widen`: the range that must be shown together so the verse is not misread. |

Verdicts:

- `keep`: the passage, in context, supports the theme as the theme is labelled.
- `widen`: it supports the theme only when shown with its context (a quoted view with
  its correction, a promise with its addressee and condition).
- `remove`: read in context it does not support the theme, or it supports it only on
  one tradition's reading of a matter where faithful traditions differ, or it turns a
  promise or command away from the way the New Testament applies it in Christ.
- `doubt`: the reader cannot settle it. Say why.

**Level 2. Each wording that leads to the theme.** A wording can be narrower than the
theme (`being a good husband` under Marriage), broader, ambiguous (a word with another
common sense), or simply wrong for it. Record:

| Field | What it holds |
|---|---|
| `sense` | `same`, `narrower`, `broader`, `ambiguous` or `wrong`. |
| `why` | One sentence, required unless `same`. |
| `withhold` | The passages (by their P number) that must not be shown as reviewed **for this wording**, though they stay under the theme. |
| `lead_ok` | Whether the first passage shown today suits the wording: `yes`, `no`, or `n/a` when the first passage is not one of this theme's. |
| `better_lead` | For `no`: which of the theme's passages should come first, by P number, or "none of them". |

A reader may suggest passages the theme lacks, but only as **candidates**. A candidate
is never a connection until a trusted source names it under connection standard 6.2.

**Level 3. The selection as a whole.** For each theme:

| Field | What it holds |
|---|---|
| `disputed` | Whether the subject is one on which faithful traditions differ (§4, or another the reader names). |
| `selection` | `fair`, `one-sided` or `thin`. For a disputed subject, `fair` means the set is the passages that speak to the subject, not one tradition's selection of them. No quotas, and no passage is added to argue a side. |
| `considered` | For a disputed or one-sided theme: other directly relevant texts, each with the precise question it answers. Candidates only. |
| `christ_centre` | Where every passage is from the Old Testament: whether the theme, as a person will meet it, is read the way Scripture as a whole, centred on Jesus Christ, reads it. `sound`, `incomplete` or `not applicable`, with a sentence. A passage need not mention Jesus to be sound. |

## Two readers

**The first reader** fills every field above for every passage, wording and theme in
its packet.

**The second reader** is an opponent. It sees the packet and the first reader's
record. Its task is to refute: for each `keep`, the strongest case that the passage
does not support the connection; for each `same`, how the wording could mislead; for
each `remove`, `widen` and `withhold`, whether the first reader was wrong to take it
away, since removing a sound connection is also an error. It records only where it
disagrees or adds something, with its reason and its own verdict.

Both readers are AI sessions of one model family in this pilot. That is a stated
limit, not a strength. The records are written so that a model of another family, or
a person, can audit them.

## How the two records are combined

| Readers | Outcome in the pilot report |
|---|---|
| Both `keep` | Kept. |
| Both `remove` | Proposed for removal. |
| Both `widen`, or one `widen` and one `keep` | Proposed span. |
| One `remove` or `doubt`, the other `keep` | **Contested.** Listed with both reasons. Nothing is removed on one reading. |
| Either reader withholds a passage for a wording | Withheld for that wording (the passage stays under the theme). |

The pilot proposes. It changes nothing in `ontology/`.

## Output

Each reader writes one JSON file per packet, in the shape given in its brief. The
files are kept in `records/`, and `REPORT.md` is generated from them.
