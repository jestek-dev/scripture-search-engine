# P01 rev 5, amendment A: the page of a word

Status: IN FORCE. The rule is Jesse's, in three messages of 2026-12-29, quoted below. The
third gives his standing approval to choices that connect a word or a phrase to scripture,
on the condition that a separate critical reader checks each one. The build takes that to
cover line 5.4b (he no longer has to see each word's page whole) and the wording of
`docs/DOCTRINAL-BASIS.md` 6.2c that states his rule. It covers no test, no merge, no
signature and no release, and it lifts none of his holds.

## His rule (2026-12-29, 19:16 Eastern, in the P02 thread)

> "I've made some notes. I keep seeing a lot of verses being left off because it may not
> follow the intended meaning behind the search. I want to make sure that word associations are still valid across the board. However,
> I want different rules for searching a question or phrase vs a word unless that phrase
> has a direct correlation. For instance, "I feel worthless" would have the more catered
> responses leaving off the potentially harmful responses. Searching just "worthless"
> gives those catered ones as highest priority as well as the word association verses as
> the lower priority. This should be a rule across the board."

And, on the lists rev 5 asked for: "I don't want to remove word associations. They are
just low priority. If someone searches just the word, these are included."

## His third message (2026-12-29, 23:54 Eastern, in the project chat)

> "I approve these and all future decisions that you are going to make on scripture -
> word/phrase connections. Please, as you're doing this have a separate critical subagent
> theologically verify every choice you're making. The goal is to always connect the proper
> word/phrase with the best theological fit(s). Scriptural integrity and theological
> soundness is absolute priority but also consider the state of the person potentially
> searching that and what God would say to them through His word. Proper interpretation is
> key.
>
> Once again, keep phrases curated and include very similar verses containing exact phrasing
> if it's in the Bible as secondary choices. For single words, do the proper prioritization
> but include everything that contains that word or a very similar synonym for it."

## What it changes

Rev 5 let a verse follow the chosen passages only if somebody had read it and put it on
a list, and showed it only if today's search also returned it. His rule turns that
round: every verse that holds the word is shown, below the chosen passages.

| Rev 5 | Now |
|---|---|
| Item 2: `follow` is a list of allowed word matches. | `follow` is the verses that hold the word, in the order they show, each alone or inside the passage it must be read with. `wordForms` names every form of the word; the build finds every verse holding one and refuses the page until each is shown or stands in `leftOff`, by itself, with its own reason. `{range, theme}` is a theme's own passage that does not hold the word. |
| Item 2, table checks: a `follow` row names nothing. | It names the form of the word it holds (`locator`), or its theme (`theme_concept`), or both. |
| Item 1: `mustFollow` names those of `follows` that must be on the page. | Every one must, in the order listed, so the field and `mustFollowEmpty` are gone. G13 also fails a result that gives no reason. |
| Item 3, lead key: run `discover()`, keep the results on the list, in its order, `base` from their scores. | The page is its rows in the stated order: chosen passages, then `follow`. `discover()` is not called, so what was read is exactly what is shown, on any database and engine, and a verse beyond the search's first 25 is not lost. `score` counts down over the whole page. Every row is returned unless the app asks for fewer: see "The limit" below. |
| Item 3, reasons: none stated for a follower. | "Shared word: <form>" (the label a word match has today), or the theme's own reason. A verse shown only as its neighbor's context has no reason of its own; its row has. |
| Line 3.8 | With a word's key of three passages and followers: the three in order, then every follower in its order with its reason, scores counting down to 1, every row of it unless the app sets a limit; an exact-phrase match that is not on the page does not appear; no `corrections`. |
| Item 5: "whether verses that do not print the word should follow (recommended: no)". | Answered by him: those that print a very similar synonym do. `synonyms` names each with the reason it is one, as the text prints it; every verse holding one is accounted for like a verse holding the word. A theme's own passages follow where the page names them. |
| Item 2, table: no column for it. | `similar_words`, on `follow` rows only, part of the layer's fingerprint. |
| Item 3, reasons. | A follower that holds only a synonym says "Similar word: <form>", so that no result claims to hold a word it does not. One that holds the word says "Shared word: <form>" as before. |
| Item 5, `only` pages: a verse that prints a search's words is covered by one reason for the search. | A verse that prints the exact words of a search of two or more words is on the page as one of its passages, after the chosen ones, when it is very similar in meaning; or in `leftOff` with its reason; or covered by the search's `notAQuotation` reason, when none of them is. The build refuses the page otherwise. |

A sentence or a question gets an `only` page: its chosen passages, and after them any verse
that prints its exact words and means nearly the same. The build keeps the two apart: a page with followers may only have keys that
are forms of its word, and a key of several words must say why it is searched as a word
(`asWord`). Every single word that is answered by its chosen passages alone must say why
nothing follows (`asSentence`), also where no verse prints it, because a synonym might.

**What he objected to.** His first sentence is about verses left off for not fitting the
intended meaning. So "it does not fit the meaning" is no reason in `leftOff`. Four grounds are:
he kept the verse off himself; the verse is not about the thing at all, because the word or its
synonym is used there **in another sense** (a body that faints from hunger is not giving up); the
verse is on a subject he holds, and waits for him, with no judgment made; or
P02's critic ruled that the verse, read by a person in that distress, does harm, and gave the
reason. On the four word pages of the first batch 55 verses are left off: 33 on `giving up`, 19 on `being hurt`, two on
`worthless` and one on `hopeless`; 40 are in another sense, eight were ruled
harmful by the critic, and two (Romans 1:24 and 1:26) are held.
He chose the other five himself (card of 19:54 Eastern). The rest rest on his message of 23:54
Eastern, which leaves such choices to the critic. **An earlier version of this paragraph said
that only his five were left off. That was untrue once synonyms were counted.** He is to be told
the number in the closing report. The batch's fifth page, `not good enough`, is a sentence (question 3 below).

**A bar on a word's page.** Three verses barred for the sentences of a family (1 Corinthians
3:20, Proverbs 6:12, Zechariah 11:17) hold the bare word. Under his rule they show for the
word. The register already has the means: the entry lists each under `stay` with its reason,
and the lint and the gate check it. The bar stands for every sentence.

**The limit.** Ordinary searches return 25 rows unless the app says otherwise. A page returns
all of its rows unless the app says otherwise, because he asked for every verse that holds the
word: `grief` and `grieving` are the longest. An app that sets its own number gets that many,
from the top. Because the last row can now be read, every page ends on a sound one.

**A verse that suits one search of a page.** Where a verse prints the exact words of one
search and suits that search only, the search gets a page of its own: the same chosen
passages, then the verse (`take my life`, `i have no hope`). A page holds at most twelve
passages, ten chosen and room for these; rev 5 said ten.

**Searches with no page.** This change reaches only searches that have a page. A single word
without one: nothing changes, and his rule mostly holds there already, because a word that is a theme's wording already
puts the theme's passages above its word matches, because an anchor earns up to 40 points and
a shared word at most 10. Measured over the one-word theme wordings before release and
reported with Item 3. **A sentence without a page still shows word matches, the wrong ones
among them.** His rule is carried out for sentences one page at a time, not by a switch.

## The questions this amendment asked, and their answers

1. **Crisis words approved as chosen passages only, before the rule** (`raped` on page DS and
   the single words of the second batch). His third message settles it: a word shows what
   holds it or a very similar synonym. Each has a word's page, or says why nothing follows.
2. **Sentences with no page** keep today's results until they get one, one page at a time.
3. **What counts as a word.** A single word; or a name for a state that is searched like one
   (`giving up`, `being hurt`), with the reason stated. Any other phrase is a sentence.

The wording of `docs/DOCTRINAL-BASIS.md` 6.2c and 6.3 was changed to match, in the same
commit as this file's status. **He has not been told yet.** The closing report says it in one
plain sentence, and he can have the old wording back.

## What the build cannot see

- A synonym is named by a person or a reader; the build only makes sure that no verse holding
  a named one is forgotten.
- "Very similar in meaning" is a reader's judgment. The build only makes sure that each verse
  with the exact words was judged.
- A page is keyed to exact searches. A near wording that is not a key gets today's results.
