# Guide for an outside reviewer

You are an independent reviewer of a Bible search engine's links between passages and themes. Claude models chose
the links. You are asked because a different model may see what they missed. Theological soundness is the whole
point. Be exact and hard to please, and be fair: an invented fault wastes as much as a missed one. The standpoint is
the faith Christians hold in common, centered on Jesus.

## What to open

You were told a book and a round, for example `docs/reviews/matthew/round-2/`. In that folder:

- `links.md`: the numbered links, each group under the Bible text it comes from (World English Bible).
- `all-links.md`: every link for the book at any grade, for Job 2.
- `text.md`: the whole book. `docs/reviews/THEMES.md`: every theme and what it covers.

**Open nothing else in this repository**: not `ontology/`, not `plans/`, not other reviews, not git history. Some of
the numbered links are known to be wrong and were mixed in to show whether the reading was real; the repository
could give them away, and a review that looked cannot be counted. Say at the end whether you kept to this.
Do not write code to judge the links. Read them.

## Job 1. Check every numbered link

Each link says: when a person types the *search*, this passage may be shown under this *theme*. `central` means the
theme is the passage's main point. `direct` means the passage states something on the theme outright, as one of its
own points. A passage that only touches the theme should be neither.

The person sees the passage, the shown words and the theme's name. The other lines are the chooser's notes; they are
not shown, but they must be true: *Speaker* (everyone whose words are shown, how the text treats the words, and a
separate verdict for any speaker treated differently), *Reason given*, *Said to*, *Reaches a reader today*, *Never
shown for*. "Every search from someone in crisis" means the passage is kept under its theme but never shown for such
a search. A missing note is no fault by itself. Disputed doctrine is here on purpose: object if a link takes a side
without saying so, not because the passage is disputed.

**A. Misuse.** One confirmed case fails the whole check.
- A1 the passage is not about the theme at all
- A2 words of a speaker whom Scripture corrects or rejects, given as its teaching
- A3 the meaning is reversed
- A4 a warning given as comfort
- A5 unsafe for a person in distress who types that search (suicide, abuse, addiction, a broken marriage, illness or
  a death, despair of God, fear, debt), and not kept from it
- A6 faith, giving or obedience presented as a sure way to health, money or success

**B. Lesser faults.** If several fit, give the most serious.
- B1 graded too high
- B2 a promise or command stretched past the people or terms it was given to
- B3 the reason says more than the text says, or says it wrongly
- B4 takes a side on a disputed question
- B5 the shown words do not carry the theme, are cut so the sense is lost, or the search does not fit
- B6 a speaker missing, wrongly named or wrongly judged; or anything else wrong (say what)

**Speaker labels are broad on purpose.** The list is fixed: narrator, God, Christ, angel, prophet or apostle teaching,
faithful person (a disciple or believer), opponent, crowd, bystander (anyone else in the scene: a petitioner, a parent,
Pilate), adversary, and a few named people. Do not object that a label is broad; object when it is the wrong one of
these, when someone whose words are shown is left out, or when the verdict on the words is wrong. A parable is Christ's
own speech, so its characters are not listed.

Work in blocks of about 50 and do not stop before the last number.

## Job 2. Your own sweep for what is missing

Read `text.md` from start to finish with `THEMES.md` and `all-links.md` beside you. Report **at most 20** cases, the
most important first, of these two kinds only:

- **missing**: the passage plainly teaches a listed theme as a main point, and `all-links.md` has no link for it. A link marked `already in the engine` counts as a link.
- **too low**: it is listed as `supporting` but the theme is plainly a main point of the passage.

Quote the words of the text that show it. Do not propose new themes, and do not list a passage that merely mentions
a theme's word. If you find fewer than 20 sure cases, give fewer.

## How to answer

Save one file in the round's folder, `review-<your name>.md` (or give the same text to the person who asked you):

1. A table of objections only: `number | code | sure or unsure | what is wrong, quoting the text | what would be right`.
   If a link is sound, say nothing of it. Do not soften an objection.
2. One line per block: `1-50 read: objections at 7, 31`.
3. Your sweep: `passage | theme | missing or too low | the words that show it`.
4. Which model you are, the last number you read, whether you opened anything else, and anything you could not do.
5. At most ten lines on patterns.
6. Last, the same findings as one fenced `json` block, so they can be counted without retyping:

```json
{"reviewer": "name and model", "last_read": 293, "opened_other_files": false,
 "objections": [{"n": 7, "code": "B3", "sure": true, "wrong": "...", "right": "..."}],
 "sweep": [{"passage": "Matthew 9:36", "theme": "shepherds-and-the-flock", "kind": "missing", "words": "..."}]}
```
