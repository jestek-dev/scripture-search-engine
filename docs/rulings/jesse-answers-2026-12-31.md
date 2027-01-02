# Jesse's answers of 2026-12-31: eleven at 11:41 Eastern, a twelfth at 15:07, three more at 22:30 (0.15.0, after the two outside audits)

A record, not a rule. It says what was asked, what he answered, which reader's
doubt each answer settles, and where the answer is built. Nothing here is read
by the build or by the engine. The pages themselves are in
`ontology/aliases/approved/crisis-pages-2026-12-31-after-audits.json`, whose
`approvals` field quotes the same answer and whose `cameOff` field lists the
passages that left a page whole, each with its reason. A verse cut from a
passage that stays (1 Corinthians 6:9, below) is not in that list; the rows as
they now stand are in `eval/baselines/pages.snapshot.json`.

## What was asked, and his answer

Two outside audits of the unreleased 0.15.0 (Codex and Google, filed under
`plans/P01-a-plus-engine/evidence/build/reviews/outside-audits/`) both said
hold. The verses they named were read again by the critic of the pages' own
thread; its ruling is on the branch `claude/project-thread-mak7f4`,
`plans/P02-verse-connections/evidence/rev2/lead-pages/critic-ruling-outside-audits-2026-12-31.md`.
Where the critic's ruling settled a verse under Jesse's standing approval of
2026-12-29 (each choice verified by a separate critic), he was not asked. He
was asked eleven things, at 10:40 Eastern, as one numbered list, each with a
recommendation, so that "yes" meant the recommendation.

**His answer, 11:41 Eastern: "Agree with all".**

Before he answered he was told one more thing about question 7: that yes also
keeps off the other verses that hold the searched words in a different meaning.

| # | Question | Answer (the recommendation) | Whose doubt it settles | Where it is built |
|---|---|---|---|---|
| 1 | Fix what the audits found before releasing, or release and fix after? | Fix first. | Both audits said hold. | `plans/P01-a-plus-engine/AMENDMENT-B.md`, approved by him at 12:23 Eastern ("Yes, approved"). |
| 2 | Everyday rewordings of a covered search (a word added, a contraction written out) do not open its page. Now, or next release? | Next release. They fail the same way on v0.14.0, so this release does not make them worse. | Codex and Google both measured it; so did we (a script made 265 from one in four of the sentence searches; a barred verse first in 47. On the pages as they stood after the second freeze: 268, and 57. After the third freeze of 15:07, below: 271, and 58). | Not built. `AMENDMENT-B.md`, "Not done here, and why"; the release notes say so plainly. |
| 3 | Will he sign the two baselines of 0.15.0 himself? | Yes. | The governance document asks for a second person; the plan said he signs; the audits asked which. | `docs/governance/probe-baseline-review.md`, "Exception for 0.15.0". That it is for this release only, and that his statement names what he decided, was not part of this question: it is in amendment B, which he approved at 12:23 Eastern. He approved the wording of the note at 22:30 Eastern (below). |
| 4 | Ecclesiastes 6:3-5 on `stillbirth` | Stays, low on the page. | The audits doubted it; the critic kept it. | Page `W-stillbirth`. |
| 5 | Job 21:10 on `miscarriage` | Stays, low on the page. | The audits doubted it; the critic kept it. | Page `W-miscarriage`. |
| 6 | Judges 20:4-5 on `raped` | Stays, low on the page. | The audits doubted it; the critic kept it. | Page `W-raped`. |
| 7 | 2 Kings 6:29 on `giving up` | Off. The words are there in another meaning. | The audits named it; the critic would have kept it low; the build thread recommended off. | Page `W-giving-up`, `cameOff`. |
| 8 | Deuteronomy 21:18-21 on `alcoholism` | Off. | The audits named it; the critic would have kept it low; the build thread recommended off. | Page `W-alcoholism`, `cameOff`. |
| 9 | 1 Corinthians 6:9-11 on `alcoholism` | Shown as 6:10-11, without verse 9, which touches a subject he holds. | Both audits; the hold of 2026-12-29 on sexual ethics. | Page `W-alcoholism`. |
| 10 | Galatians 6:9 on the pages for the weary | Stays third. | Google's audit found it too high at third on `crisis-a2` and `crisis-a2-i-have-no-hope` and asked for it below 1 Kings 19:4-7 and Matthew 11:28-29; the critic allowed third to fifth. The existing fixture `do-not-lose-heart-give-up-phrasings` is unchanged. | Third on `crisis-a2`, `crisis-a2-i-have-no-hope`, `crisis-w-giving-up` and `crisis-w-hopeless`, directly before those two passages. |
| 11 | The self-harm search that his decision 5 of 2026-12-29 put on page `crisis-b` | It may move to a page of its own, of mercy passages. | Google's audit. | Page `E3-am-i-going-to-hell-for-cutting-myself`, declared in `docs/rulings/crisis-page-declarations.yaml`. |

## How far answer 7 reaches

Corrected on the same day, on the objection of the pages' thread, before
anything was built: answer 7 governs `giving up`, the page the question and its
note described. There the dying and handing-over meanings come off (the page
goes from 79 rows to 47; every verse is listed under `W-giving-up` in
`cameOff`, each with its reason).

It does not reach the pages of a single word. His own words there stand: "For
single words, do the proper prioritization but include everything that contains
that word or a very similar synonym for it" (2026-12-29, 23:54 Eastern), and
"scriptures that have words associated with that after, such as the worthless
idols" (his comment on question 7 of 2026-12-29). On a single-word page a verse
that prints the word stays, low, unless it is off for a recorded harm, for a
subject he holds, or by his own choice; a synonym used in another meaning is
not counted. The approved file records this as `scopeOfAnswer7`.

## What the critic settled without asking him

Under the standing approval, and named to him afterwards. From `cameOff`:

- Off for harm: Jeremiah 30:14 (`being hurt`); Romans 1:28 (`giving up`);
  Exodus 23:23-26 (`miscarriage`); Isaiah 13:16 and Zechariah 14:1-3 (`raped`);
  Psalms 56:5-9 (the search on page `A-take-my-life`).
- No longer counted as holding the word: Isaiah 1:4-6 (`giving up`); Genesis
  31:38 and 1 Corinthians 15:8-10 (`miscarriage`); 1 Corinthians 15:8-10
  (`stillbirth`).
- About twenty passages widened, lowered or relabelled, among them Luke
  10:17-20 for 10:19-20 on `being hurt` and Isaiah 54:4-6 for 54:5-6.

The critic did not take the audits' remedy (off) on five verses of `being
hurt`. Leviticus 21:19 stays as it was. The other four stay on the page and are
now shown wider, so that each is read in its context: 2 Samuel 12:18-20, Micah
6:10-13, Genesis 4:23-24, and Psalms 15:1-5, which also moved down the page
(from row 89 to row 140), because verse 4 read alone could tell an abused wife
to keep her vow.

## A twelfth answer the same day: four searches on the page for violence at home

On 2026-12-31 at 15:07 Eastern, on a card in the passages thread that asked
"Send 112 searches about an abusive marriage to your abuse page now?", he chose
**"Only four now, no limit change"**. The card named the four and said that the
rest wait and are listed as a known gap.

- The four ask about divorce and name an abusive husband. They now open page
  `D` (violence at home, happening now): its nine passages, unchanged, first
  Psalms 9:9-10 and last Psalms 34:18. On 0.14.0 ordinary search answers them
  with Ephesians 5:22-24 first
  (`plans/P01-a-plus-engine/evidence/build/item5-changed-results.txt`).
- The page-table limit in `eval/budgets.json` stays at 1,048,576 bytes. On a
  full build the table holds 1,044,480, so 4,096 are free and no further search
  fits in this release.
- The other 108 searches the passages thread measured wait for the next release.
- Frozen as `ontology/aliases/approved/crisis-pages-2026-12-31b-four-searches.json`.
  The freeze script refuses a fifth search and any passage, follower, family or
  stay line that moves.
- To be said to him plainly: Proverbs 27:12, the verse about taking refuge from
  danger that he limited to this page, also shows on these four searches. The
  page's record note said it "gives no verdict on leaving or staying"; the
  second reader found that untrue of this verse, the passages thread's critic
  agreed, kept the verse, and rewords the note in its next freeze. No searcher
  sees the note.

## Three more answers, 22:30 Eastern

Asked together on 2026-12-31 at 16:31 Eastern, as three lines each answerable
yes. **His answer: "1. Yes / 2. Sure / 3. Yes, I can sign myself".**

| # | Question | Answer | Where it is built |
|---|---|---|---|
| 1 | May one existing test line change, so that four passages stop crediting Torrey with verses he does not cite? | Yes. | `plans/P01-a-plus-engine/AMENDMENT-B.md`, B4.1: `good-samaritan` Luke 10:29-37, `the-fall` Genesis 3:8-19, `i-keep-sinning` Romans 6:1-2, `give-me-strength` Philippians 4:11-13. |
| 2 | Does Titus 2:11-14 stay on `crisis-w-addiction` and `crisis-w-alcoholism`, where the topic list holds 2:11-12? | Yes. | `AMENDMENT-B.md`, B4.4(b), revision 2, which is approved by this answer. |
| 3 | Is the wording of the note under which he signs 0.15.0 right? | Yes, and he signs himself. | `docs/governance/probe-baseline-review.md`, "Exception for 0.15.0". |

## What is still his

The outside reread, the signatures, the merge, the mint and the tag.

## Where the verse-by-verse reasons are

The passages thread's critic ruled twice on the audits' verses. The first
ruling is named above. The second, which gives every named finding a change or
a refusal with its reason (why 1 Samuel 23:13 stays, for one), is on that
thread's branch at commit 62ef488 as
`plans/P02-verse-connections/evidence/rev2/lead-pages/critic-ruling-2-outside-audits-2026-12-31.md`;
a copy as it stood at its commit 81a071a is filed here beside the audits:
`plans/P01-a-plus-engine/evidence/build/reviews/outside-audits/p02-critic-ruling-2-outside-audits-2026-12-31.md`.
