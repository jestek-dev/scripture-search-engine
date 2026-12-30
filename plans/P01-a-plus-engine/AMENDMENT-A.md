# P01 rev 5, amendment A: the page of a word

Status: PROPOSED. The rule is Jesse's; the wording changes below wait for his yes.
Nothing here is in the data: no word's page is in the database until he has seen it whole (line 5.4b).

## His rule (2026-12-29, 19:16 Eastern, in the P02 thread)

> "I want to make sure that word associations are still valid across the board. However,
> I want different rules for searching a question or phrase vs a word unless that phrase
> has a direct correlation. For instance, "I feel worthless" would have the more catered
> responses leaving off the potentially harmful responses. Searching just "worthless"
> gives those catered ones as highest priority as well as the word association verses as
> the lower priority. This should be a rule across the board."

And, on the lists rev 5 asked for: "I don't want to remove word associations. They are
just low priority. If someone searches just the word, these are included."

## What it changes

Rev 5 let a verse follow the chosen passages only if somebody had read it and put it on
a list, and showed it only if today's search also returned it. His rule turns that
round: every verse that holds the word is shown, below the chosen passages.

| Rev 5 | Now |
|---|---|
| Item 2: `follow` is a list of allowed word matches. | `follow` is the verses that hold the word, in the order they show, each alone or inside the passage it must be read with. `wordForms` names every form of the word; the build finds every verse holding one and refuses the page until each is shown or stands in `leftOff` with a reason. `{range, theme}` is a theme's own passage that does not hold the word. |
| Item 2, table checks: a `follow` row names nothing. | It names the form of the word it holds (`locator`), or its theme (`theme_concept`), or both. |
| Item 3, lead key: run `discover()`, keep the results on the list, in its order, `base` from their scores. | The page is its rows in the stated order: chosen passages, then `follow`. `discover()` is not called, so what was read is exactly what is shown, on any database and engine, and a verse beyond the search's first 25 is not lost. `score` counts down over the whole page. The page is cut to the limit, as every page is. |
| Item 3, reasons: none stated for a follower. | "Shared word: <form>" (the label a word match has today), or the theme's own reason. A verse shown only as its neighbor's context has no reason of its own; its row has. |
| Line 3.8 | With a word's key of three passages and followers: the three in order, then every follower in its order with its reason, scores counting down to 1, cut to the limit; an exact-phrase match that is not on the page does not appear; no `corrections`. |
| Item 5: "whether verses that do not print the word should follow (recommended: no)". | Answered: they do not, except a theme's own passages where the approved page names them. |

A sentence or a question is unchanged: an `only` page shows its chosen passages and
nothing else.

**A bar on a word's page.** Three verses barred for the sentences of a family (1 Corinthians
3:20, Proverbs 6:12, Zechariah 11:17) hold the bare word. Under his rule they show for the
word. The register already has the means: the entry lists each under `stay` with its reason,
and the lint and the gate check it. The bar stands for every sentence.

**Searches with no page.** Nothing changes: a single word that is a theme's wording already
puts the theme's passages above its word matches, because an anchor earns up to 40 points and
a shared word at most 10. Measured over the one-word theme wordings before release and
reported with Item 3.

## Wording that needs his yes

1. `docs/DOCTRINAL-BASIS.md` 6.2c, first sentence: "...the chosen passages alone, or the
   chosen passages first followed only by word matches of that search that both readers have
   read and listed" becomes "...the chosen passages alone, or, for a word, the chosen
   passages first followed by every verse that holds the word, and by passages a theme of
   that subject holds, in an order both readers have read".
2. 6.2c rule 3, last sentence: "On a lead page both readers read every word match that will
   follow" becomes "On a word's page both readers read every verse that follows, and each
   verse that holds the word and is left off, whose reason the maintainer has seen".

Until then the standard's text stays as he approved it on 2026-12-29.
