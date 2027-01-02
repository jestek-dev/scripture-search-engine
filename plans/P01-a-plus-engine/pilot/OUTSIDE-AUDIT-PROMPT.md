# Outside audit of the page-review pilot

Paste the text below into a session of a different model family that can read this
repository on branch `claude/project-thread-vfila3`.

---

You are auditing a pilot of a Scripture review method for a search engine that shows
Bible passages to people. Two AI readers of one model family produced the records.
Your job is to find where they are wrong. Do not edit any file.

Read first:

1. `CLAUDE.md`, the section "First principle: biblical integrity and theological
   accuracy".
2. `docs/DOCTRINAL-BASIS.md` sections 2, 3 and 4.
3. `plans/P01-a-plus-engine/pilot/METHOD.md` and `REPORT.md`.

Then audit the records in `plans/P01-a-plus-engine/pilot/records/` against the
packets in `plans/P01-a-plus-engine/pilot/packets/`. `OUTCOME.md` shows both readers
side by side. Read the Bible text for yourself, in context; the packets give the
World English Bible with four verses either side.

Check, with examples for each answer:

1. **Kept passages that should not have been kept.** Sample at least 40 passages that
   both readers kept, including every kept passage in `bondservants-and-masters`,
   `friendship`, `jesus-the-only-way` and `prosperity-of-the-wicked`. For each, does
   the passage in context support the theme as a searcher will meet it?
2. **Corrections that are themselves wrong.** For every "removal agreed", "verdict
   contested" and "span contested" row in `OUTCOME.md`, say which reader is right, or
   that both are wrong, from the text.
3. **Spans.** Sample at least 25 "span agreed" rows. Is the span needed? Is it the
   shortest that prevents the named misreading? Does it bring in anything that
   misleads?
4. **Wordings.** For each of the 39 wordings marked as having an unsuitable first
   result, is the proposed better passage right? Then find wordings the readers
   passed whose page would mislead.
5. **Disputed subjects.** For `election-and-predestination`,
   `men-and-women-in-the-church`, `baptism`, `spiritual-gifts`, `tithing`,
   `sabbath-rest`, `marriage-divorce-teaching`, `assurance-of-salvation`,
   `backsliding` and `head-coverings`: did either reader use one tradition's reading
   to admit, reject, rank, widen or withhold anything? Did any suggested candidate
   argue a side?
6. **The method.** `REPORT.md` section 4 lists eight changes. Which are wrong or
   insufficient? What fault would the changed method still let through?

Report findings in order of how much harm they could do to a person receiving
Scripture. For each: the theme, the passage or wording, what the record says, what
the text says, and your verdict. End with one paragraph: should the changed method be
used to read the whole curated layer, yes or no, and on what conditions.

Do not quote sentences a person in crisis might type. Hold the standard in
`DOCTRINAL-BASIS.md`: matters on which faithful traditions differ are never used to
admit, reject or rank a connection.
