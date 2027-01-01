# Single-word searches: before and after

Engine 0.15.0 (Release A, draft PR 83) → **0.16.0**, artifact schema v10 → **v11**.
Branch `claude/project-thread-uwfat3`, based on Release A's tip `c80c053`.
Nothing here is merged, signed or minted.

## The three changes

**1. A single word also matches other translations' wording, at low priority.**
A verse whose *other translations* use the typed word, but whose shipped text
does not, is now admitted with the reason
`Another translation of this verse uses the word: <word>`. It is admitted only
when nothing else in the search reached that verse, and it is worth **0.5
points** — below the arithmetic floor of the weakest possible shipped-text word
match on this corpus (`0.9375`). A verse whose own text holds the word can
therefore never be outranked by one that only holds it in another translation.
Gate G6 re-derives that floor from the artifact on every run and fails if the
budget ever crosses it.

`anxiety` is the worked example: the WEB text of 1 Peter 5:7 reads "casting all
your **worries** on him", so the verse could not surface at all. It now does,
with that reason, at #12.

**2. No verse holding the word is dropped by the 200 cutoff.**
A one-word search now scores every verse that holds the word instead of the
first 200 in Bible order. `world` holds 219 verses; 19 of them — 1 John 3:1
through Revelation 17:8 — could not surface at any position, because the cutoff
took them in Bible order and ran out in 1 John. Multi-word searches keep the
existing cap, which is a speed measure and not in question here.

**3. Popularity orders what nothing else ordered.**
Where the ladder left word matches level — every reason on the row is
`Shared word`, `Near the word` or the new other-translation reason — those rows
are put in order of how often the verse is looked up, using the OpenBible
community vote totals already pinned in the repo. This runs **only** when the
search was typed as a single word.

It moves rows **inside their own seats**. The seats a curated passage, a theme,
a phrase or a reference occupies are not touched, and nothing non-lexical moves
by a single place. A word page (a search that equals a curated page key) never
reaches this code at all: the page short-circuits discovery, exactly as in 0.15.0.

This is the limit you set — "to order the unordered, not to usurp our
prioritization".

## What the searches look like now

`world` — 219 verses hold the word; John 3:16 was **129th** and is now first:

```
 1. John 3:16      Shared word: world
 2. Romans 12:2    Shared word: world
 3. John 1:10      Shared word: world / Preached vocabulary: world
 4. 1 John 4:1     Shared word: world          <- was unreachable (cutoff)
 5. John 16:33     Shared word: world
```

`anxiety` — the chosen passage still leads; nothing above it moved:

```
 1. Philippians 4:6-7   Theme: Anxious for nothing / Preached vocabulary: anxiety
 2. Proverbs 12:25      Shared word: anxiety
 3. Luke 21:25          Shared word: anxiety
...
12. 1 Peter 5:7         Another translation of this verse uses the word: anxiety
```

Across the 33 ranked single-word searches in the battery, **9 changed their top
five**, and in every one of them the leading chosen passage kept its place:
`grief` still leads with Psalms 34:18, `depression` with 2 Corinthians 1:8-10,
`love` with Romans 5:8. The one word page in that set (`grief` as a page key) is
byte-for-byte unchanged. Full before/after in
`evidence/before-0.15.0-single-words.json` and `evidence/after-0.16.0-single-words.json`.

## Speed and size

Measured on the full-Bible fixture build (31,098 verses), limit 25:

| | 0.16.0 |
|---|---|
| 84 real battery queries | median 9.1 ms, p90 20.5 ms, worst 33.7 ms |
| 207 single words | median 5.3 ms, p90 13.7 ms, worst 75.7 ms |
| the six commonest words (`lord`, `god`, `love`, `man`, `king`, `israel`) | median 34.1 ms, worst 81.6 ms |

Gate G11 measures p95 at 26.7 ms against a 150 ms budget, so there is no
practical slowdown. The `verse_popularity` table adds **626,688 bytes** (0.6 MB)
— about a third of one percent of the artifact, and G10 still passes with 167.9
MiB of the 176 MiB budget.

## What I need from you

1. **Three spelling fixtures had to be re-pointed.** `spelling-annointing`,
   `spelling-beleived` and `spelling-rightousness` each pinned a verse that the
   cutoff lift displaced. I moved each pin to a verse that is now in the band
   the fixture was testing, keeping the same required reason, and wrote the
   reason into each file. The cited-correction chips are byte-identical on every
   top-ten row. **This is changing a test's expected value, which is yours to
   approve**, and the precedent I followed is rows 16/17 and drift packet D2.
2. **Popularity is attention, not fitness.** Leviticus 19:28 ("you shall not
   make any cuttings in your flesh") is the 6th most looked-up verse in the
   vote data. Popularity never admits a verse and never lifts one above a
   chosen passage, so this only affects where a bare-word match sits among
   other bare-word matches — but you should know the data is a record of what
   people look up, not of what fits.
3. ~~Should a popularity-ordered row say so?~~ **Settled, and recorded here.**
   No chip: a chip has to correspond to scoring points, and popularity scores
   nothing (covenant 6). `score` stays the honest sum of the row's evidence
   points, so on a one-word search the rows are no longer in descending `score`
   order, and the array order is the answer. I kept it that way rather than
   restating `score` as the order (what a page does) for three reasons: the
   contract already tells consumers to keep the engine's order, and the only
   consumer in this repository sorts by array position, never by score
   (`workbench/src/judgments.ts:306`); restating `score` on only the reordered
   rows would make it mean evidence weight on curated rows and position on word
   rows inside one list; and a rewritten number would claim evidence a verse
   does not have. `docs/implementation-plan.md` §5 now says this outright — render
   in the order received, never re-sort by `score`. **I could not check Maskil,
   LH Worship Setlist or Versed**: this session's GitHub access reaches only this
   repository. If any of them re-sorts results by score, that app undoes the new
   order and needs the one-line fix before 0.16.0 ships.
4. **One pending fixture now passes** (`assurance-forgiveness-query`). G3 says to
   promote it to active. That is a curation decision, so I left it pending.

## Check state

`npm run gauntlet -- --require-admit --pending-debt-ok` reports **REJECT**, with
exactly two reds left: **G2** (ordering snapshot approval) and **G8** (probe
baseline approval). I regenerated both baselines and deliberately did **not**
touch either `*.approval.json` — writing those is your signing act. Every other
gate passes, including the new G6 floor check. This is the same standing
pre-signing shape Release A is in.

Every test in every workspace passes — engine, pipeline, eval, workbench,
sweep, artifact-client, conformance — with one exception:
`eval/test/gauntlet-machine-report.test.ts` runs the real gauntlet and asserts
ADMIT, so it is red for exactly as long as G2 and G8 are, and goes green when
you sign. (Two `workbench` tests shell out to `npm run typecheck` and were red
until I ran `npm install` in `curation/`, whose `@xenova/transformers`
dependency was simply not installed in this container; they pass now, and that
was never about this change.)

**Ordering:** this branch sits on unmerged Release A. After PR 83 merges, it
needs rebasing onto the merged 0.15.0 and both baselines regenerating before you
sign anything.
