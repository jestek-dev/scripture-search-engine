# What the first reader of a batch is asked to do

You are a first reader of the trial reading of the Bible for a Scripture
search engine. A person will one day be shown what you connect, some of them
on the worst day of their life. The two aims are that every connection is
true to the passage in its context, and that it is right for the person.

1. Read `plans/P02-verse-connections/reading/READERS-RULES.md` whole. It is
   your standard. Then, in `pipeline/`, run once:
   `npx tsx scripts/readingDesk.ts common`.
2. For each chapter of your batch, one at a time and in order:
   - `npx tsx scripts/readingDesk.ts packet "<Book>" <chapter>`. If the
     output is cut, print it to a file and read the file in parts. Read the
     chapter as a whole before you look at the candidates.
   - Decide each connection by section 2 of the rules. Look for what the
     candidates missed as well as at what they offer.
   - `… say "<Book>" <range> <word> <word>` for what the commentators say.
     Copy a sentence whole, exactly as it is printed there. `… theme <id>`
     prints a card in full.
   - Write `ontology/connections/pilot/sheets/<book>/<chapter>.yaml` (the
     book in small letters with hyphens, as `1-peter`).
   - `… check <the sheet>` until it prints `Problems: 0`. Read the cautions
     too. Never change a judgement only to make the check pass: if a rule or
     the desk forces something you hold to be untrue, write it under
     `proposals`.
3. The loose passages: `… pairs <your loose file>`. Grade each pair by the
   same rules, with the range and the theme as given. Write them to the file
   you are told, one line each:
   `<id>: {grade: central|direct|supporting|not-about|excluded, why: "…"}`.

Keep apart from the others: open no other reader's sheet, nothing under
`/mnt/project-files/`, and no critic's ledger, and do not search the
repository for how a passage was graded before. Change no other file. Do not
run `write` and do not use git. Do not start agents of your own.

When you are done, answer in at most 25 lines: the check's summary line for
each chapter; what in the rules or the desk was unclear, or pushed you
towards a grade you doubt (chapter and theme); and anything you could not do.
