# Critic ledger: preparing the reading (P02 Item 6a)

The record of what independent critics found in the preparation and what was done about each finding.
A critic is a fresh agent that has not seen the work being made and changes no file.

Parts 1 to 4 (theme ids, extracts, shortlists, the record validators) were read by one critic (agent
`a3acc67e7fee7d892`) in nine readings before this ledger was started; Parts 1 to 3 closed at its fifth reading
and Part 4 passed at its ninth. Their findings are recorded in the commit messages of that work and in
`ontology/reading-list/README.md` ("The record validator"); they are not repeated here.

## Part 5, the theme cards. Round 1 (2026-12-31, commit 0a6664f): NOT PASS by all three critics

Three critics (model: Opus), each fresh:
- F1 `a8a1524f325e9d20f`: cards 0 to 147, each sentence against its cited lines. 148 of 148 read; 109 whole files opened. 2 blockers, 21 majors, 32 minors, 7 questions.
- F2 `ad693db484f5f4fa9`: cards 148 to 294. 147 of 147 read; about 66 whole files opened. 1 blocker, 16 majors, 25 minors.
- T `a031f49a8941d1271`: the crisis list, the disputed-subject table, the closed rulings, the six new themes. 62 + 21 + 167 crisis entries, 46 mappings and all 295 themes against 25 subjects, 22 closed-or-narrow files.

**Patterns the critics named (the cause of most findings):**
1. A note about a search wording, the tokenizer, the corpus of the day or history was rewritten as a limit on passages.
2. A passage the theme shares on purpose with another theme (a dual anchor), or a rule about another theme, was shown as ruled out. The most harmful, because it strips a theme of its own passages.
3. "The card gives none" was taken from a file's header while the boundaries sit beside the wordings or anchors.
4. Caveats on single anchors and the "does not adjudicate / promises no outcome" lines were missed; crisis themes lost the file's own safety qualifier.
5. Stale routing was copied, so neighbouring cards contradict each other.
They proposed three mechanical checks: (A) a reference in a does-not-cover or rules-out sentence that falls inside the theme's own anchors; (B) a card with no does-not-cover sentence whose file says "stays", "went to", "Boundaries"; (C) an uncited line saying "adjudicat", "promises no", "prescribes no", "diagnoses", "names no".

### F1 findings (cards 0 to 147)
| id | sev | theme | finding, and the change asked |
|---|---|---|---|
| F1-1 | blocker | identity-in-christ | Card sends Psalm 139:13-14 away; it is anchored here and shared with creation; "am i enough" is a tokenizer note. Rewrite the limit (god-looks-at-the-heart; 1 Samuel 16:7 shared) |
| F1-2 | blocker | holy-spirit | Joel 2:28-29 ruled out though anchored here (106-112). Remove; say shared with dreams-and-visions |
| F1-3 | major | holy-spirit-the-comforter | "filled with the spirit moved" is phrases only; Ephesians 5:18 is anchored here |
| F1-4 | major | holy-spirit-the-comforter | add: John 16:13 as a promise of personal decision-guidance (65-69) |
| F1-5 | major | governing-authorities | phrase ownership shown as a limit; Romans 13:1-7 is a dual anchor; 1 Peter 2:13-17 is praying-for-leaders' alone |
| F1-6 | major | deity-of-christ | John 8:58 is a deliberate dual anchor with i-am-sayings |
| F1-7 | major | i-am-sayings | John 11:25 is anchored here |
| F1-8 | major | conscience | "without excuse" is a lexicon boundary; Romans 2:14-15 dual, 1:32 anchored. Rules out Romans 14:5, 14:19, 14:4, 14:13, 13:5 (37-40); Micah 6:8 as pure natural law (89-91) |
| F1-9 | major | creation-testifies | Romans 1:19-20 anchored (dual). Rule out the fate-of-the-unevangelized question; Romans 1:19-20 as if the witness saves; Job 12:7-9 as a serene nature-hymn |
| F1-10 | major | family-reconciliation | Matthew 5:23-24 is anchored; rule out passages on forgiving an offence as such |
| F1-11 | major | covenant | Luke 22:20 is here for its covenant clause; drop "that name no covenant" |
| F1-12 | major | baptism | delete "plain narrative baptized searches never fire it" (tokenizer) |
| F1-13 | major | care-for-widows | the widow's own grief (Ruth 1:20-21) is here |
| F1-14 | major | mortality | Sheol and the pit belong here as death; covers must say so |
| F1-15 | major | deliverance | add "it promises no outcome" (24-26); retained refs 10-18 |
| F1-16 | major | harmony-with-others | rule out Romans 12:18 without its own limits (24-26); Ephesians 4:4-6 |
| F1-17 | major | gods-compassion-for-outsiders | add "adjudicates nothing about the scope of salvation" (30-32) |
| F1-18 | major | doubt | rule out Israel's unbelief texts and Matthew 17:20 for a doubter (70-73); James 1:6 without 1:5 |
| F1-19 | major | caring-for-aging-parents | add Ephesians 6:1 (60-64) |
| F1-20 | major | death-and-burial | add "prescribes no funeral rite, adjudicates no cremation or burial question" (25-27) |
| F1-21 | major | jesus-the-only-way | covers must keep the universal offer (96-98, 107-109) |
| F1-22 | major | gods-unchanging-nature | Hebrews 13:8 is a lexicon note, not a limit; remove |
| F1-23 | major | fasting | 1 Kings 21 "first cut" is timing, not a limit; remove |
| F1-24 | minor | holiness | 1 Thessalonians 4:3, 4:7 are anchored here |
| F1-25 | minor | image-of-god | rules-out 2 is lexicon only |
| F1-26 | minor | jehovahs-witness-evangelism, mormon-evangelism | drop "any passage that is not a deliberate dual anchor" |
| F1-27 | minor | jehovahs-witness-evangelism | delete the bare-"jehovah" sentence |
| F1-28 | minor | design-in-creation | cite 48-50 and state the reason |
| F1-29 | minor | generosity | Proverbs 11:25 kept, never leading |
| F1-30 | minor | envy-and-jealousy | Exodus 20:5 demoted, not forbidden; add line 22 |
| F1-31 | minor | creation | Hebrews 3:4 is anchored for that general truth |
| F1-32 | minor | adoption-as-gods-children | Deuteronomy 14:1 is anchored in its own sense |
| F1-33 | minor | god-relents | except Joel 2:13's "relents" clause |
| F1-34 | minor | gods-love | not: one-another love (loving-others); Psalm 147:1-3 |
| F1-35 | minor | loving-others | 1 Corinthians 13:1 is spiritual-gifts' |
| F1-36 | minor | joy-in-the-lord | 1 Peter 1:6-7 is suffering-for-christ's |
| F1-37 | minor | comforting-others | add persecution texts (6-9) |
| F1-38 | minor | blasphemy-against-the-spirit | covers: each passage leads with what is forgiven (42-45) |
| F1-39 | minor | good-news-for-the-poor | "the Micah row" is jargon; say justice-and-oppression's |
| F1-40 | minor | kindness | reword; Ephesians 4:32 shared; Luke 6:36, 6:37, 6:31 |
| F1-41 | minor | discipleship | Luke 9:23, Matthew 16:24 surrender's; Matthew 10:37-39 here |
| F1-42 | minor | discipleship | name the owners of Matthew 28:19-20 |
| F1-43 | minor | good-works | name owners of Titus 2:9-10, 3:1-2; drop "on plain queries" |
| F1-44 | minor | glory-of-god | add 1 Corinthians 6:20 (surrender-to-god's) |
| F1-45 | minor | gods-holy-name | "hallowed be your name" in its Ezekiel 36:23 background; add 29-30 |
| F1-46 | minor | gods-plan-for-israel | Romans 11:4-5 is remnant's |
| F1-47 | minor | money-and-possessions | not contentment (1 Timothy 6, Matthew 6, Hebrews 13:5) |
| F1-48 | minor | money-and-possessions | covers: Jesus' own answer, Luke 18:27 |
| F1-49 | minor | mediator | add "does not adjudicate the typology"; 1 Timothy 2:5 anchored here |
| F1-50 | minor | incarnation | add 1 John 4:2-3 not anchored (38-44) |
| F1-51 | minor | craftsmanship-and-creativity | add 34-35 |
| F1-52 | minor | empowered-by-the-spirit | add 22-23 |
| F1-53 | minor | davidic-covenant | 2 Samuel 7:12-16 shared with covenant |
| F1-54 | minor | asking-in-gods-will | add 10-11 |
| F1-55 | minor | empty-worship | Proverbs 16:6: give the reason or drop |
| F1-Q | question | ascension, guidance, giving-an-answer, new-creation, appointed-feasts (two), holy-spirit header | say "shared" or "wording" where that is what the file means; the holy-spirit header (25-31) is older than its anchors |

### F2 findings (cards 148 to 294)
| id | sev | theme | finding, and the change asked |
|---|---|---|---|
| F2-1 | blocker | second-coming | "a catching-up text" ruled out though 1 Thessalonians 4:16-17 and John 14:3 are anchored here. Delete; limit is the departure (ascension's) |
| F2-2 | major | restitution | "eye for an eye" is a tokenizer note; Leviticus 24:18-21 anchored. Limit: not the oppressed person's rescue |
| F2-3 | major | restoration-of-israel | delete "exile and captivity vocabulary" |
| F2-4 | major | the-ten-commandments | "not a theme of law-keeping" is not in the file; Deuteronomy 5 is a wanted parallel, not a limit |
| F2-5 | major | servant-of-the-lord | Isaiah 53:5 is shared on purpose with the-cross |
| F2-6 | major | thought-life | 2 Corinthians 10:3-5 is a dual anchor |
| F2-7 | major | passover | Exodus 12 is the keystone; reword |
| F2-8 | major | opposition-to-gods-work | Ezra 4:4-5 is its own anchor; rule out naming a modern enemy (17-18) |
| F2-9 | major | freedom-from-bondage | covers must add Christian liberty (40, 51, 54-56) |
| F2-10 | major | the-first-and-the-last | only a wording was removed; add Revelation 1:8 alone as proof (49-51) |
| F2-11 | major | remnant | Malachi 3:16-18 is not a limit |
| F2-12 | major | trinity | add 1 John 5:7 and Deuteronomy 6:4 (32-41) |
| F2-13 | major | why-god-allows-suffering | add John 9:2-3 generalized (116-121); Luke 13:2-5; 1 Peter 4:19 |
| F2-14 | major | waiting-for-a-child | add Isaiah 54:1 as a promise of conception; a barrenness narrative as a promise |
| F2-15 | major | the-breath-of-life | add Genesis 2:7 as proof of a distinct soul (41-47); Job 32:8 is Elihu |
| F2-16 | major | salvation | "(none)" is false: 31-33 |
| F2-17 | major | surrender-to-god | "(none)" is false: 24-27, 45-46 |
| F2-18 | minor | resurrection | 1 Corinthians 15:3 the-cross's; covers adds being raised with Christ |
| F2-19 | minor | repentance | 2 Corinthians 7:8-12 arc is church-discipline's; 7:10 here |
| F2-20 | minor | obedience-to-the-word | Romans 6:13; Isaiah 1:19-20 frame |
| F2-21 | minor | redeemer | does not decide whom Job's hope names |
| F2-22 | minor | romantic-love-and-intimacy | allegory or plain sense not adjudicated |
| F2-23 | minor | running-from-god | diagnoses no reader |
| F2-24 | minor | spiritual-adultery | adjudicates nothing about human marriage |
| F2-25 | minor | trustworthiness-of-scripture | 2 Timothy 3:16-17 not canon closure |
| F2-26 | minor | unequally-yoked | 2 Corinthians 6:14 names no marriage; 1 Corinthians 7:39; counsels no reader |
| F2-27 | minor | unanswered-prayer | Proverbs 28:9, Psalm 88:1-2, 88:13-14 |
| F2-28 | minor | wrestling-with-god | delete the "found none" item; lament boundary |
| F2-29 | minor | spiritual-growth | Colossians 3:16 is delight-in-the-word's (the theme file's line 6 is stale) |
| F2-30 | minor | the-lords-discipline | Romans 8:28: remembered-all-things-for-good |
| F2-31 | minor | warfare | armor of God: remembered-full-armor-of-god |
| F2-32 | minor | self-control | drop the token note |
| F2-33 | minor | wisdom-from-god | "passages on God's own wisdom as his attribute" |
| F2-34 | minor | supremacy-of-christ | state the limit; cite 33-44 |
| F2-35 | minor | the-house-of-god | glory as such; Haggai 2:6-9 and Ezekiel 43:4-7 stay |
| F2-36 | minor | priesthood, no-other-gospel, sojourners-and-strangers | "row" is jargon |
| F2-37 | minor | watchman-and-warning | add 40-42 (no condemnation of others) |
| F2-38 | minor | supporting-gospel-workers | never a giving-to-get formula (26-28) |
| F2-39 | minor | sacrifice-and-atonement | atonement theories, communion doctrine |
| F2-40 | question | grief-and-loss | Psalm 116:15: "rejected from this theme" |
| F2-41 | question | betrayal-and-marriage-crisis | Psalm 55 is not about adultery specifically |
| F2-42 | question | seasons-of-life | two anchors |
Confirmed clean by F2: the pastoral rules-out sentence on all 14; the six draft cards against their files.

### T findings
**Crisis.** T1-0 (major, structural): on a crisis theme the plan says a "no" to `safe_in_distress` rejects the record, so on hard themes (hell, divine-judgment, election, hardness-of-heart) honest warning passages would be rejected from the theme. Not a card fault; a plan point for before the reading.
- Default-false themes that must be true (T1-1 to T1-13, all major): the-lords-anointed (abuse), watchman-and-warning (illness and loss), the-breath-of-life (illness and loss), signs-and-wonders (illness and loss), the-cross (illness and loss), complacency (spiritual despair), sojourners-and-strangers (suicide), prosperity-of-the-wicked (abuse), oaths-and-vows (marriage crisis), occult-and-divination (illness and loss), creation (spiritual despair), resurrection (illness and loss), seasons-of-life (illness and loss).
- Explicit-false to overturn (T1-14 to T1-24): providence (abuse), church-discipline (abuse), surrender-to-god (abuse), cities-of-refuge (spiritual despair: a person who caused a death by accident), romantic-love-and-intimacy (marriage crisis), leadership (abuse), spiritual-adultery (marriage crisis), presence-of-god (spiritual despair), restoration (addiction, minor), slander-and-false-accusation (abuse, minor), satan (spiritual despair, minor). Confirmed false: contentment, courage, gods-faithfulness, gods-provision, heavenly-reward, men-and-women-in-the-church, money-and-possessions, remembered-wait-for-the-lord, singleness, spiritual-warfare; the reason "tied to none of the families more closely than any other comfort theme" is not the rule.
- Questions, leaning true: fear-of-the-lord, jesus-the-only-way, asking-in-gods-will, hunger-for-god, grumbling-and-complaining, gathering-together, justification-by-faith, faith-and-works, redeemer, god-looks-at-the-heart, slow-to-anger, thanksgiving, second-coming, angels, remembered-faith-like-a-mustard-seed, gloating-over-downfall.
- Hand-true entries: 62 of 62 rightly true. T1-25 (major) suffering-for-christ: family is abuse (1 Peter 2:19-20 anchored). T1-26 to T1-28 (minor): reasons for family-and-honoring-parents, youth, human-anger, bondservants-and-masters.
- Both README choices upheld; the reason given for purpose-and-calling is a note, not a rules-out.

**Disputed subjects.** T2-1 (major): `held:end-times` on second-coming, caught-up-together, antichrist, day-of-the-lord contradicts `held-marks.json` ("admitted in August and are not held as themes"); remove, keep millennial-views. T2-2 (major): a theme-level `held:` mark has no defined effect; state that it is a warning and that a record is held by its passage. T2-3 purpose-and-calling drop held:free-will. T2-4 pregnancy-and-child-loss reason. T2-5 assurance-of-salvation reason. 39 of 46 confirmed.
Missing mappings (T2-6 to T2-21 major, T2-22 to T2-28 minor): image-of-god (held:abortion, held:gender-identity); praying-for-leaders (war-and-peace, capital-punishment); disputable-matters (sabbath, alcohol); divine-judgment (nature-of-hell, millennial-views); the-breath-of-life (nature-of-hell); resurrection-of-the-dead (nature-of-hell, millennial-views); the-cross (healing-promised-now); signs-and-wonders (healing-promised-now); circumcision-of-the-heart (israel-and-the-church, covenant-continuity); covenant (israel-and-the-church); gentile-inclusion (israel-and-the-church, election); abiding-in-christ (perseverance); providence (election); singleness, unequally-yoked (divorce-and-remarriage); repentance (baptism-and-salvation); vengeance (war-and-peace); kingdom-of-heaven, new-heaven-and-earth, peace-among-nations (millennial-views); sabbath-rest, the-ten-commandments, leviathan-and-behemoth (creation-days); shepherds-and-the-flock, priesthood (church-polity); legalism (sabbath, covenant-continuity); false-prophets (gifts); enjoying-gods-gifts (alcohol); generosity (tithing); loving-others (war-and-peace); prayer-for-healing (gifts).
Questions: held:sexual-ethics as a warning on romantic-love-and-intimacy, godly-marriage, marriage-divorce-teaching, honoring-god-with-the-body.
Subjects proposed for the plan's list (proposals only, for Jesse): the fate of those who never heard and of infants who die; justification and works; the state of the dead before the resurrection; the extent of the atonement; whether God changes his mind; original sin and inherited guilt.

**Closed themes.** The principle is half right: "names no passage waiting" tracks when a file was written. Better test: closed only when the file ties the theme to a named text or saying, or says it is kept small on purpose.
T3-1 truth OPEN (major). T3-2 unequally-yoked OPEN (major). T3-3 gloating-over-downfall OPEN (minor). T3-4 blasphemy-against-the-spirit CLOSE, lines 13-18 (major). T3-5 the-ten-commandments open but limited to passages that give or name the Ten as a whole (major). T3-6 putting-god-first, T3-7 money-and-possessions: reasons wrong. T3-8 right-in-their-own-eyes: cite 12, 18-20. Confirmed closed: caught-up-together, famine-of-hearing-gods-word, gods-compassion-for-outsiders, head-coverings, legalism, right-in-their-own-eyes, seasons-of-life, judgment-seat-of-christ, pleasing-god-not-people. Confirmed open: the nine "narrow" files. Questions for Jesse (leaning to open): legalism, gods-compassion-for-outsiders.

**The six new themes** (additions to rules-out; the draft files are built from cards agreed with Jesse): T4-1 (major) honoring-god-with-the-body: Proverbs 23:2, 1 Corinthians 9:27, Matthew 5:29-30, Philippians 3:19, fasting urged on a person with an eating disorder. T4-2 (major) purpose-and-calling: Philippians 1:21-23; worth measured by usefulness. T4-3 human-anger: "be angry and do not sin" given to a harmed person; Matthew 5:22 alone to a scrupulous person. T4-4 family-and-honoring-parents: second half of Psalm 68:6; Luke 14:26 alone. T4-5 youth: 2 Kings 2:23-24; Deuteronomy 21:18-21.

**Psalm 68:6** on `loneliness`: flag it for the reading as a note on the passage (prefer 68:5; weigh the last line); leave the hand link; report to Jesse.

### What was done (round 1)

Reviewed at commit 0a6664f; reworked in fc92514 and the commit that carries this section. No theme file, no source file and not the plan was changed.

**Root causes, and what now stops each one mechanically (`build_cards.py`, proved to fire by `check_cards.py`, 15 planted faults refused of 15, each for its own reason):**
1. A card said "the file gives no limit" while a limit sat beside an anchor. Now every comment line with boundary or caution language must be cited within two lines by a sentence of the card or be listed in `notes_only`; at first run this flagged 421 lines, and each was read and either drawn into the card or listed as a note (144 lines on 93 themes are notes only, shown by `card_review.py` as READ AS A NOTE ONLY so the critic can check each).
2. A card showed a passage as ruled out that its own theme anchors. Now a does-not-cover or rules-out sentence that names a reference overlapping the theme's own anchors is refused unless it says the passage is kept.
3. Tokenizer, corpus and wording-list notes were turned into limits on passages. No script can tell these apart; each was removed by hand (F1-12, F1-22, F1-23, F1-25, F1-27 and the like), and this is the main thing for the second reading to test.

**Findings F1-1 to F1-55, F1-Q, F2-1 to F2-42: all applied** as the critic gave them, theme by theme (patches p1 to p20). 25 of them were re-checked against the built cards after the last patch (F1-1 to F1-6, F1-9 to F1-13, F1-16, F1-17, F1-19, F1-20, F1-22 to F1-24, F1-29 to F1-34, F1-38, F1-43 to F1-46, F1-51, 52, 54, 55): each stated passage is on its card in the stated sense, and each sentence to be removed is gone. Beyond the findings, all 289 shipped cards were re-read against the two new checks, because the critics read samples of what a card left out and the fault was general.

**Crisis list (T1): all applied.** T1-1 to T1-13 added true; T1-14 to T1-24 turned from false to true; T1-25 to T1-28 reasons mended; `suffering-for-christ` moved to the abuse family. The 16 themes the critic left as questions "leaning true" were ruled true by me, on the list's own rule (a person in distress may reach the theme) and because a wrong "true" costs a question on each record while a wrong "false" can put an unsafe passage in front of a person in distress; each reason says "ruled true on the critic's question (round 1)". Crisis cards: 107 before, 147 now. **T1-0 is NOT solved and cannot be by a card:** on a crisis theme the plan rejects a record whose `safe_in_distress` is "no", which on `hell`, `divine-judgment`, `election-and-predestination` and `hardness-of-heart` would reject honest warning passages from their own theme. Recorded in the README as a point for the plan before the reading starts; it goes to Jesse.

**Disputed and held subjects (T2): all applied.** `held:end-times` removed from the four end-times themes admitted in August (`millennial-views` kept); `purpose-and-calling` keeps `election` only; T2-6 to T2-28 mappings added (71 themes mapped, 39 before). On the critic's question I ruled that `held:sexual-ethics` is recorded as a warning on `romantic-love-and-intimacy`, `godly-marriage`, `marriage-divorce-teaching` and `honoring-god-with-the-body`; the file's note now says a theme-level `held:` mark holds nothing, and a record is held by its passage. One correction of my own while applying T2: the reason on `abiding-in-christ` said John 15:2 and 15:6 are its chief texts; its anchors are 15:4, 15:5, 15:7 and 15:16, and the two disputed verses stand between them. The six proposed subjects are recorded under `proposed_subjects` and used by no check; they are Jesse's to rule.

**Closed themes (T3): applied, two not as given.** The critic's test replaces mine. `truth`, `unequally-yoked`, `gloating-over-downfall` open; `blasphemy-against-the-spirit` closed on lines 13 to 18; `the-ten-commandments` open, limited on its card to the passage giving the Ten as a whole; reasons corrected on `putting-god-first`, `money-and-possessions`, `right-in-their-own-eyes`, `seasons-of-life`. NOT changed: `legalism` and `gods-compassion-for-outsiders` stay closed. The critic leaned to opening both; by its own test each file ties the theme to one named text (Colossians 2; Jonah) and says it is kept small, so I kept them closed and recorded the question for Jesse. Closed cards: 28 before, 26 now (16 remembered phrases and 10 others).

**The six new themes (T4): applied by a separate route.** Their cards are Jesse's approved text and the draft files are built from it with nothing reworded, so the thirteen rules-out lines the critic asked for are kept in `draft-theme-additions.json`, written into the draft files under the mark `ADDED RULES OUT` after a notice that they are not on the card he approved, and will be reported to him. Each quoted verse was checked against the WEB text. The generator refuses an added line for a theme that is not one of the six, an empty one, one holding a semicolon, or one repeating a card line.

**Psalm 68:6:** nothing changed in the hand links; recorded in the README as a note for the reading (prefer 68:5; weigh the verse's last line) and to be named to Jesse.

**Checks after the rework:** `build_draft_themes.py`: 6 draft files, Problems: 0. `build_cards.py`: 295 cards of 295; without a does-not-cover sentence 30; closed 26; crisis 147; Problems: 0. `check_cards.py`: faults refused 15 of 15; Problems: 0. Not run: the pipeline tests (nothing in `pipeline/` changed since they passed at f9a9b82), `check_shortlists.py` (nothing it reads changed), the engine suites and the gauntlet (the engine build reads nothing under `ontology/reading-list/`).

## Part 5, round 2

Read at commit bff4595 by the same three critics (Opus; F1 `a8a1524f325e9d20f`, F2 `ad693db484f5f4fa9`, T `a031f49a8941d1271`), resumed with their round-1 history. **Verdicts: F1 NOT PASS (0 blockers, 5 major, 17 minor); F2 NOT PASS (0 blockers, 3 major, 9 minor); T: crisis NOT PASS, disputed NOT PASS, closed themes PASS (two minor fixes), six new themes NOT PASS.** No critic found a card that teaches something unsound.

A correction to "What was done (round 1)": I wrote that F2-1 to F2-42 were all applied as given. The F2 critic found six not closed as given (F2-4, F2-31, F2-32, F2-34, F2-35, F2-40); my re-check after the last patch covered F1 items only. I also wrote that Psalm 68:6 was recorded in the README; it was not (Tr2-19). And "39 before" should read 46 (Tr2-20).

**F1 (cards 0 to 147).** Read all 148 cards with cited and note-only lines; opened 40 theme files whole.
| id | sev | theme | finding and fix |
|---|---|---|---|
| F1r2-1 | major | mediator | Hebrews 8:6 and 9:15 are said to "stay with their owners"; no theme anchors them today. Say so; list as an open gap |
| F1r2-2 | major | governing-authorities | third pole missing: Acts 16:35-39, the believer's use of the law's protection; Jeremiah 29:7 and Psalm 33:12 stay praying-for-leaders' (line 12 is a limit, not a note) |
| F1r2-3 | major | idolatry | covers hides the heart-idol anchors (Ezekiel 14:3-7; 1 Samuel 15:23); the Exodus 20 split (lines 50-54) is missing |
| F1r2-4 | major | build check (a) | misses "is/are X's", "belongs to X", "DUAL with", "SIBLING", "shared"; widen, rerun over all cards |
| F1r2-5 | major | caught-up-together | add the file's frame: comfort about believers who have died (28-30) |
| F1r2-6 | minor | 12 cards (list A) | passages the file gives to another theme are not on the card: angels, care-for-widows, justice-and-oppression, knowing-god, glory-of-god, holy-spirit, mortality, grumbling-and-complaining, god-reigns |
| F1r2-7 | minor | 12 cards (list B) | shared or nested anchors not stated: comforting-others, do-not-lose-heart, hardness-of-heart, mercy, fear-of-the-lord, knowing-god, justice-and-oppression, holy-spirit, favoritism, ascension, justification-by-faith, church-discipline |
| F1r2-8 | minor | counsel-and-advisers | Psalm 1:1 is anchored by blessing (inside 1:1-3), not delight-in-the-word |
| F1r2-9 | minor | ascension | Acts 2:34-35 is anchored nowhere |
| F1r2-10 | minor | circumcision-of-the-heart, empowered-by-the-spirit, kingdom-of-heaven, lament, fear-of-the-lord, integrity | named owner does not anchor the passage; say "goes to X by subject; not anchored there yet" |
| F1r2-11 | minor | church-discipline | 2 Corinthians 7:8-12 kept here; verse 10 also repentance's |
| F1r2-12 | minor | holy-spirit | Joel 2:28-29 belongs in does-not-cover as shared, not in rules-out; Ephesians 5:18 is the comforter's and drunkenness' (line 14) |
| F1r2-13 | minor | men-and-women-in-the-church | covers: the modesty verses, 1 Timothy 2:8-10 |
| F1r2-14 | minor | circumcision-of-the-heart, kinsman-redeemer, gentile-inclusion | doctrinal cautions missing (order of salvation; Boaz as a type; the council's decision) |
| F1r2-15 | minor | light-and-darkness | John 3:19-21 accent is the open door; John 8:12 claimed here |
| F1r2-16 | minor | judgment-seat-of-christ | give the real limit (only passages naming the judgment seat); deferrals are notes |
| F1r2-17 | minor | leadership | Joshua 1:8 delight-in-the-word's; 1:9 fear-not's and do-not-lose-heart's |
| F1r2-18 | minor | gods-love, god-of-all-comfort, holiness | does-not-cover still leads with wording notes |
| F1r2-19 | minor | disputable-matters | delete the tokenizer parenthesis |
| F1r2-20 | minor | kindness, money-and-possessions | tooling history given as a rule (F1-40 not fully closed) |
| F1r2-21 | minor | honesty | "two leads rejected or rehomed" is history |
| F1r2-22 | minor | justification-by-faith | Titus 3:5-7 overlap with grace-not-earned is a shared-anchor statement, not a note |
Round-1 status: F1-1 to F1-39 and F1-41 to F1-55 closed in substance (residue on F1-2, F1-24, F1-47); F1-40 not fully closed. The critic accepts keeping `legalism` and `gods-compassion-for-outsiders` closed.

**F2 (cards 148 to 288).** Read all 141 cards; checked by script every reference a card assigns to another theme.
| id | sev | theme | finding and fix |
|---|---|---|---|
| F2r2-1 | major | the-ten-commandments | card still says Deuteronomy 5 "is not in the corpus yet": a corpus note, and false today; prints single passage true. Deuteronomy 5:6-21 belongs |
| F2r2-2 | major | the-house-of-god | glory ruled out without keeping its own Haggai 2:6-9 and Ezekiel 43:4-7 |
| F2r2-3 | major | remembrance-and-memorials | "forgetting-in-prosperity texts beyond Deuteronomy 8:11-14" is an anchor choice, not a limit; it would turn away Deuteronomy 6:10-12 |
| F2r2-4 | minor | warfare | armor of God is remembered-full-armor-of-god's, not spiritual-warfare's |
| F2r2-5 | minor | grief-and-loss, serious-illness-and-dying | Psalm 116:15: rejected from grief, anchored on serious-illness-and-dying; both cards must say so |
| F2r2-6 | minor | supremacy-of-christ | does-not-cover opens with a sentence no reader can use |
| F2r2-7 | minor | self-control | the Lord's chastening is the-lords-discipline's (lines 4-5) |
| F2r2-8 | minor | slow-to-anger | James 1:19 is anchored on taming-the-tongue; no theme anchors Proverbs 14:29 |
| F2r2-9 | minor | satan, the-name-of-god, stewardship | owner claims not true today (Zechariah 3:1-2; Proverbs 18:10; Proverbs 6) |
| F2r2-10 | minor | trinity, watchman-and-warning, witness-testimony | search-result notes still stated as limits |
| F2r2-11 | minor | tithing | "an answer that is all storehouse" is about the mix of answers, not a kind of passage |
| F2r2-12 | minor | unequally-yoked | rework overstated: the card forbade the theme's own main use of 2 Corinthians 6:14-15 |
Gap named in check (b): a rules-out sentence naming only a register passes even when the theme anchors texts in that register. Round-1 status: 36 closed; F2-4, F2-31, F2-32, F2-34, F2-35, F2-40 not closed.

**T.** Read all 295 cards' crisis fields and every crisis reason.
| id | sev | where | finding and fix |
|---|---|---|---|
| Tr2-1 | major | romantic-love-and-intimacy reason | must name coercion: 1 Corinthians 7:3-5 must not reach a spouse pressed or forced into sex as a duty |
| Tr2-2 | major | bondservants-and-masters reason | it does not hold 1 Peter 2:18-20; a reader will propose it |
| Tr2-3 | major | slow-to-anger reason | "is God angry with me" does not reach it; the ground is Exodus 34:6-7 and Numbers 14:18 (guilt visited on the children) |
| Tr2-4 | major | oaths-and-vows reason | name the harm: "keep your vows" and Psalm 15:4 must not tell a harmed spouse to stay |
| Tr2-5 | major | family-and-honoring-parents reason | claims the card bars "honor your father and mother" for a harmed child; it bars only "obey" (see Tr2-15) |
| Tr2-6 | minor | caught-up-together | crisis true: "rapture" is typed by a person afraid of being left behind |
| Tr2-7 | minor | contentment, gods-provision | on the list's one rule, a person in financial ruin reaches them: true, or restate the rule |
| Tr2-8 | minor | singleness, spiritual-warfare reasons | stale grounds |
| Tr2-9 | minor | spiritual-adultery, sojourners-and-strangers, presence-of-god reasons | give the danger and words the theme holds |
| Tr2-10 | minor | human-anger reason | add the person harming others by their anger |
| Tr2-11 | minor | about 40 reasons | "critic round 1", "ruled true on the critic's question", "was false" are history; keep them off the card |
| Tr2-12 | major | README record of T1-0 | scope understated (also church-discipline, cities-of-refuge, complacency, faith-and-works, second-coming, spiritual-adultery, occult-and-divination, grumbling-and-complaining, backsliding, the-lords-discipline, vanity-of-life, mortality, sin, lament); "lowers a record's place" is unsafe. Suggested rule: "no" keeps the record in its theme, marked with the family it is unsafe for, and bars it from every search of that family; asked by family |
| Tr2-13 | major | README choice 4; note in disputed-by-theme.json | the passage list is written by hand as the plan requires, not made from held-marks.json |
| Tr2-14 | minor | same note | except election-and-predestination, which held-marks.json holds as a theme |
| (minor) | | disputed reasons | gentile-inclusion: ground is Acts 13:48; providence: reason described free will; salvation: add perseverance; remnant: add election |
| (minor) | | closed notes | legalism, famine-of-hearing-gods-word notes lean on the retired limb; the-ten-commandments has no accepting note |
| Tr2-15 | major | family-and-honoring-parents | add: "honor your father and your mother" (Exodus 20:12) pressed on a person, child or adult, whom a parent has harmed |
| Tr2-16 | major | honoring-god-with-the-body | Matthew 5:29-30 line must name a person who harms themselves |
| Tr2-17 | minor | honoring-god-with-the-body | add 1 Corinthians 6:18-20 given to a person who was sexually assaulted, as if the shame were theirs |
| Tr2-18 | minor | family-and-honoring-parents | the death-penalty texts also stand at Exodus 21:15, Leviticus 20:9, Matthew 15:4, Mark 7:10 |
| Tr2-19 | major | README | the Psalm 68:6 note is not there |
| Tr2-20 | minor | ledger | "39 before" should be 46 |
On T1-0 and the pilot: no person is at risk (pilot records are never admitted), but the pilot's result would be spoiled, since Mark 9, Matthew 5-7 and 24, Romans 9-11, Hebrews 6 and 10 and Revelation 20 are struck by the rule. Sets A and H1 may begin only if each "no" is kept with its family and reason; H2 waits for Jesse. `disputed-passages.yaml` must exist first. The 16 themes ruled true all stand.

### What was done (round 2)


Every line below was re-checked against the built cards before it was written (a script looked for the named passage or
the removed wording on each card named in a finding). That re-check found one finding I had not applied (F1r2-21,
`honesty`), now applied.

**The check, widened (F1r2-4).** `build_cards.py` now refuses a comment line that gives a passage to another theme
(possessive of a theme id, "belongs to", "DUAL", "SIBLING", "dual anchor", "shared with", "co-anchor") unless a card
sentence cites it within two lines or `notes_only` lists it. First run: 244 lines on 118 themes. 110 cards were given a
`shared` item, a rules-out item, or a note-only acknowledgement. `shared` is a new card field for a passage the theme
anchors and another theme also holds; each `shared` sentence must name one of the theme's own anchors. The cards now
carry 77 shared items on 75 themes and 205 note-only lines on 112 themes.

**A fault in my own check, found while widening it.** The reference reader skipped a reference that followed a word
("and Revelation 21:2-4"), so the round-1 check "a card may not rule out its own anchor" missed such sentences. Mended;
it raised 19 more sentences on 15 themes (adoption, divine-judgment, envy-and-jealousy, gods-holy-name,
gods-surprising-choice, harmony-with-others, honor-the-son, individual-responsibility, living-water,
new-heaven-and-earth, four remembered themes, satan), all reworded to keep the anchor. A planted fault now covers it.

**Owner claims checked against today's anchors.** `card_owners.py` lists every "X's" or "stays X's" claim on a card where
X does not anchor the passage today. It found seven cards that had dropped or misstated an owner (mercy on Titus 3:5,
servanthood on Acts 20:19, signs-and-wonders on Acts 3:19, sojourners-and-strangers on Hebrews 11:1, seeking-god on
Psalm 63:1, trusting-in-man on Jeremiah 17:7-8, receiving-correction on Proverbs 27:17), all corrected. Four lines
remain on its list, each explained by its own wording.

| finding | what was done |
|---|---|
| F1r2-1 | `mediator`: the card says Hebrews 8:6 and 9:15 are anchored by no theme today (an open gap) |
| F1r2-2 | `governing-authorities`: third pole added (Acts 16:35-39); Jeremiah 29:7 and Psalm 33:12 ruled out as praying-for-leaders' |
| F1r2-3 | `idolatry`: heart idols in covers (Ezekiel 14:3-7, 1 Samuel 15:23); the Exodus 20 split stated as shared |
| F1r2-4 | the widened check, above |
| F1r2-5 | `caught-up-together`: the comfort frame added to covers |
| F1r2-6, F1r2-7 | lists A and B: each card now has the passage as a rules-out item (owned elsewhere) or a `shared` item (held by both) |
| F1r2-8 to F1r2-11 | counsel-and-advisers (Psalm 1:1 is blessing's), ascension (Acts 2:34-35 anchored nowhere), the six stale owner claims ("goes to X by subject; not anchored there today"), church-discipline (2 Corinthians 7:8-12 kept; verse 10 also repentance's) |
| F1r2-12 | `holy-spirit`: Joel 2:28-29 moved to `shared`; Ephesians 5:18 and Titus 3:5-6 ruled out with their owners |
| F1r2-13 to F1r2-17 | men-and-women-in-the-church, circumcision-of-the-heart, kinsman-redeemer, gentile-inclusion, light-and-darkness, judgment-seat-of-christ, leadership: applied as given |
| F1r2-18 to F1r2-22 | gods-love, god-of-all-comfort, holiness, disputable-matters, kindness, money-and-possessions, justification-by-faith: wording and tooling notes removed or moved to notes; `honesty` applied late (see above) |
| F2r2-1 | `the-ten-commandments`: the corpus sentence removed; the card is open to passages that give or name the Ten as a whole and says Deuteronomy 5:6-21 belongs (`more_passages`, so "single passage" is no longer printed) |
| F2r2-2 | `the-house-of-god`: Haggai 2:6-9 and Ezekiel 43:4-7 stated as kept |
| F2r2-3 | `remembrance-and-memorials`: the rules-out item deleted; the lines are notes; the card says what the theme is open to |
| F2r2-4 to F2r2-12 | warfare, grief-and-loss and serious-illness-and-dying (Psalm 116:15 on both), supremacy-of-christ, self-control, slow-to-anger, satan, the-name-of-god, stewardship, trinity, watchman-and-warning, witness-testimony, tithing, unequally-yoked: applied as given |
| F2 round-1 residue | F2-4, 31, 32, 34, 35, 40 closed inside the items above |
| gap in check (b) | not closable by script (a register named without a reference); recorded in the README under "What no script can check" |
| Tr2-1 to Tr2-5, Tr2-8 to Tr2-10 | reasons rewritten in `crisis-by-hand.json`; Psalm 15:4 and Hosea 3:1 quoted in the WEB wording, not the critic's |
| Tr2-6 | `caught-up-together` crisis true (spiritual despair) |
| Tr2-7 | **my ruling between the critic's two options:** `contentment` and `gods-provision` turned true, family "financial ruin (not one of the six families)", so the one rule stands unrestated. 150 crisis cards now |
| Tr2-11 | all provenance moved to a `history` field; the build refuses history words in a reason |
| Tr2-12 | README record of T1-0 rewritten with the wider list, "lowering is unsafe", the proposed rule, and the pilot condition |
| Tr2-13, Tr2-14 | README choice 4 and the note in `disputed-by-theme.json` corrected |
| disputed reasons | gentile-inclusion, providence, salvation (perseverance added), remnant (election added) corrected. Other reasons in that file still carry "critic round 1" wording: left, because a reader sees the subject ids on a card, never these reasons |
| closed notes | legalism and famine-of-hearing-gods-word reworded; the-ten-commandments has its accepting note |
| Tr2-15 to Tr2-18 | three lines added and one widened in `draft-theme-additions.json` (16 lines now on five of the six cards); quotations checked against the WEB |
| Tr2-19 | new `passage-notes.json`; the Psalm 68:6 note is printed on the Psalm 68 shortlist (`reader_notes`), checked by `check_shortlists.py` A10, and stated in the README (choice 8) |
| Tr2-20 | corrected above |

**Also mended.** `check_shortlists.py` reported five Part 5 files as "not rebuilt by the scripts" (its file comparison
did not know them); it now names the files other scripts build or a hand writes. `crisis-themes.mts` failed on a
relative path; it now resolves it, and a re-run gives the committed file byte for byte.

**Not done, and why.** T1-0 is a change to the plan and is Jesse's. Whether to open `legalism` and
`gods-compassion-for-outsiders` is put to Jesse (all three critics call closed defensible). The six proposed disputed
subjects stay proposals. No theme file, and no line of DESIGN.md, is changed.

**Checks at this commit.** `build_draft_themes.py` Problems: 0; `build_cards.py` 295 of 295, Problems: 0;
`check_cards.py` 20 faults planted, 20 refused, Problems: 0; `check_shortlists.py` Problems: 0. Not run: the pipeline
tests (nothing under `pipeline/` changed since they last passed) and the engine suites (no engine input changed).

## Part 5, round 3

Read at commit 80be3fa by the same three critics, resumed. **Verdicts: F1 (cards 0 to 147) NOT PASS, 0 blockers, 1 major,
8 minor, "no further full round is needed: apply, and send only the changed cards"; F2 (cards 148 to 288) PASS, 7 minor,
all appliable without another round; T: crisis list PASS (6 minor), disputed and held PASS, closed rulings PASS, six new
themes PASS, README and passage note PASS (2 minor), all appliable without another round.** All of F1r2, F2r2 and Tr2
confirmed closed by the critics against the built cards. No critic found a card teaching anything unsound, a passage
called shared that stays elsewhere, or an own anchor ruled out.

| id | sev | theme | finding |
|---|---|---|---|
| F1r3-1 | major | giving-an-answer | four limits on its own anchors missing: Colossians 2:8 (not a license to dismiss reasoning), 1 John 1:1-3 (whole-incarnate-life caveat), Isaiah 48:5 (God's own stated reason and no more), Jude 1:22 (not a method text). Widen the caution pattern |
| F1r3-2 | minor | check; baptism, blessing, covenant, envy-and-jealousy, giving-an-answer, jesus-the-only-way, loneliness, nations-and-peoples, creation-testifies | own anchors held by another theme too, written as "also anchors", "OVERLAP NOTE", "SPAN NOTE", "dual claim", "shared passage" |
| F1r3-3 | minor | creation-testifies | line 77 listed as a note; it opens a real ownership statement on Acts 17:26-27 |
| F1r3-4 | minor | gods-unchanging-nature | line 66 a note; Hebrews 1:10-12 is supremacy-of-christ's |
| F1r3-5 | minor | forgiveness-of-sins, nations-and-peoples, drunkenness | stale owners stated as fact (Psalm 51:7; Matthew 28:19; 1 Corinthians 6:11, anchored by no theme) |
| F1r3-6 | minor | empty-worship, nations-and-peoples; check | `shared` used for what is not shared; a shared sentence should name a theme that anchors the passage today |
| F1r3-7 | minor | conscience | Ecclesiastes 3:11 "not as a moral-law text" |
| F1r3-8 | minor | family-reconciliation | Luke 15:11-32 for the reunion frame, not the repentance frame |
| F1r3-9 | minor | mediator, living-water, conscience, identity-in-christ, governing-authorities | duplicate sentences (optional) |
| F2r3-1 | minor | shame | a search report stated as a limit |
| F2r3-2 | minor | no-other-god | Isaiah 43:11: the New Testament confession handled under deity-of-christ |
| F2r3-3 | minor | wrestling-with-god | Psalm 88:13-14 "validation, never the lead" |
| F2r3-4 | minor | supporting-gospel-workers | 3 John 1:5-8, its home text, never named |
| F2r3-5 | minor | resurrection-of-the-dead | 1 Thessalonians 4:13-14 shared; 4:16-17 caught-up-together's |
| F2r3-6 | minor | slow-to-anger, providence, restoration, remnant, priesthood, no-other-gospel | boundaries written "kept to", "kept clear of", "takes", "owns" |
| F2r3-7 | minor, optional | temptation, prosperity-of-the-wicked, suffering-of-the-righteous, the-breath-of-life, why-god-allows-suffering, the-house-of-god, priesthood | shared passages not in `shared` |
| Tr3-1 | minor | shame, waiting-for-a-child, second-coming | reason names no person or no harm |
| Tr3-2 | minor | grace-not-earned, mercy, repentance | reason quotes wordings that are not the theme's |
| Tr3-3 | minor | money-and-possessions | left false on the ground overruled for contentment |
| Tr3-4 | minor | 27 themes | the asker is named and the harm is not |
| Tr3-5 | minor | script-made reasons | name a search and no harm; print one standing line |
| Tr3-6 | minor | cards | the family is not on the card; give the fixed list; ask the question of every family |
| Tr3-7 | minor | README choice 3 | how a kept "no" is counted in the pilot |
| Tr3-8 | minor | passage note | "prefer 68:5 for the lonely" steers the lonely from the line that names them (the critic's own earlier wording); explain "the rebellious" |

Both card critics proposed the same repair of the check: stop guessing the verb. Flag any comment line that names another
theme and a verse. The F2 critic also proposed a reading aid for rules-out sentences that name a register and no passage.
The T critic named three later points where risk to a person would become real: the full reading admitted before T1-0 is
settled; the six themes shipped without the 16 added lines (Jesse has not seen them); a caution left only on a card or a
shortlist (it must also be in `guards.yaml`). And one live matter outside this work: the shipped `loneliness` theme
shows Psalm 68:6 whole today.

### What was done (round 3)

Each line was checked against the built cards by script before it was written.

- **Checks.** `build_cards.py`: the caution pattern widened as F1r3-1 asked; the ownership check now also fires on any
  comment line that names another theme's id and a verse, and on "also anchors", "OVERLAP", "SPAN NOTE", "dual claim",
  "kept to", "kept clear of", "EXISTING CLAIMANTS"; a `shared` sentence must name another theme that anchors the passage
  today (it refused exactly one item, `empty-worship`, as F1r3-6 said). First run of the widened checks: 82 lines on 41
  themes. `check_cards.py` plants four more faults (24 planted, 24 refused).
- **F1r3-1.** Four rules-out items on `giving-an-answer`, each saying "anchored here", worded from lines 159-162,
  181-185, 210-214, 241-245; five `shared` items for its overlapping spans.
- **F1r3-2 to F1r3-9, F2r3-1 to F2r3-7.** Applied as given, in the critics' wording where the 40% rule allowed and in
  the file's words where it did not. The widened checks raised further lines the critics had not listed, handled the
  same way: asking-in-gods-will (Luke 22:42 is surrender-to-god's), deity-of-christ (Philippians 2:9-11 is
  honor-the-son's), dreams-and-visions (Genesis 37:11), hardness-of-heart (Psalm 95:7, anchored by no theme),
  honor-the-son ("firstborn" in Hebrews 1:6 is rank), justice-and-oppression (the other verses of Psalm 103),
  new-heaven-and-earth (Revelation 21:2-4 with grief-and-loss), revival-and-reformation (2 Chronicles 7:14, three
  claims), sabbath-rest (inside the Ten), supremacy-of-christ, trinity (John 1:1 with deity-of-christ). Lines that are
  attribution or map history were listed as notes (baptism 21, do-not-lose-heart 91, peace-of-god 39,
  power-of-gods-word 12, prosperity-of-the-wicked 78, resurrection 89 and 157, testing 57-58: the Genesis pilot's
  display tags, which are not anchors today, trustworthiness-of-scripture 14, walking-in-the-light 66,
  why-god-allows-suffering 109). 56 cards changed in all; 108 shared items on 86 themes now.
- **The reading aid, built and read.** `card_registers.py` prints rules-out sentences that name no passage beside the
  theme's own anchors that use the same words. 32 sentences; I read each. One real fault: `covenant` ruled out "the
  promise-keeping register, gods-faithfulness's" while anchoring Deuteronomy 7:9 as "the bridge to gods-faithfulness"
  (both themes anchor it). Now a `shared` item. Two sentences made clearer (`design-in-creation` on Job 38:4,
  `christ-the-cornerstone` on the builders' parable).
- **Tr3-1 to Tr3-4.** 34 reasons in `crisis-by-hand.json` reworded or extended in the critic's wording; quotations
  checked against the WEB (Matthew 18:15 reads "between you and him alone", used in place of the critic's "go to him
  alone"). `money-and-possessions` stays false on its restated ground.
- **Tr3-5, Tr3-6.** Script-made reasons carry the standing line; hand-marked cards print `crisis_family`; the fixed
  list of families is in `crisis-by-hand.json` and the README, with the instruction to ask every family.
- **Tr3-7, Tr3-8.** README choice 3 says how a kept "no" is counted; the Psalm 68:6 note is reworded in the critic's
  text and reprinted on the Psalm 68 shortlist.
- **Not done.** The looseness F1 named in the own-anchor check (one "kept" clears every reference in the sentence) is
  recorded in the README; no card exploits it today. `card_owners.py` still reads only "X's" and "stays X's".

**Checks at this commit.** `build_draft_themes.py` Problems: 0; `build_cards.py` 295 of 295, Problems: 0;
`check_cards.py` 24 of 24 faults refused, Problems: 0; `check_shortlists.py` Problems: 0.

## Part 5, round 4 (confirming read of the changed cards): PASS by both card critics

Read at commit 824d906. The T critic's four parts passed at round 3 with minors it said could be applied without another
round; they are applied (above) and were not sent back.

- **F1 (cards 0 to 147): PASS.** 0 blockers, 0 majors, 1 optional minor. F1r3-1 to F1r3-9 closed on the built cards; the
  two note-only lines I asked about (baptism 21, do-not-lose-heart 91) are rightly notes. **F1r4-1** (minor, optional,
  `christ-the-cornerstone`): the clause "the lexicon keeps 'foundation' and 'rock' out" is a search-wording note and
  could be read as excluding foundation texts, though the theme anchors Ephesians 2:19-22. **Done:** clause deleted.
- **F2 (cards 148 to 288): PASS.** 0 findings. F2r3-1 to F2r3-7 closed on the built cards; every line I listed as a
  note is rightly a note. Two optional remarks, not applied: an accepting note for the four companion verses recorded
  beside an anchor (Psalm 37:1; 1 Corinthians 15:17; John 2:21; Job 42:2), which no card excludes; and naming
  second-coming beside caught-up-together on 1 Thessalonians 4:16-17 (the file names only caught-up-together, and the
  card is held to the file's words).
- A count corrected: `card_registers.py` printed 32 sentences when I read it and 30 after the `covenant` and
  `christ-the-cornerstone` fixes.

**What no critic read in this part:** whole theme files at rounds 3 and 4 (cited lines and their surroundings only);
the code of the checks (they ran them); cards 289 to 294 outside the T critic's reading of the six new themes.

**Part 5 state:** all four of the T critic's parts PASS; both card halves PASS. Open for Jesse, not for a critic: the
T1-0 rule (a change to the plan, needed before the pilot's confirmation set); the 16 lines added to his six approved
cards (reported to him); the shipped `loneliness` theme showing Psalm 68:6 whole.

## Part 6a (the disputed and held passages), round 1

Critic: T, the theological critic (agent a031f49a8941d1271, Opus, resumed with its history; it changed no file).
Commit reviewed: f990dda. It read `disputed-passages.yaml` whole, the README section and the plan lines, ran
`check_disputed.py . --links`, and read the hold rule in `records.ts`. Which side appeals to which passage is its
knowledge of the literature, not a source it looked up.

**Verdicts.** The 20 disputed subjects as a set: NOT PASS (13 subjects needed a change; gifts, baptism and
salvation, the Supper, war, sabbath, tithing and capital punishment were sound with minors only).
`held:sexual-ethics`, `held:abortion`, `held:gender-identity`: PASS. `held:end-times`: NOT PASS (TD-4).
`held:free-will`: NOT PASS (TD-1, TD-2). README choices 1, 2, 4, 5, 6, 8: PASS; choices 3 and 7: NOT PASS.

| id | severity | finding | outcome |
|---|---|---|---|
| TD-1 | blocker | the hold caught one side of election's chief texts and left the other's free | built: `side_held_with` on `election`; a record that takes a side is held on any passage (validator, loader, D11, tests, each mutation-tested) |
| TD-2 | major | John 6:37-40 and John 1:12 held: comfort that cannot be reached another way | removed from the held list (John 1:12-13 narrowed to 1:13); both stay under election and perseverance |
| TD-3 | major | `held:abortion` on the pregnancy-and-child-loss card freezes every new comfort passage | CONTESTED with evidence: at f990dda the card's mark is `held_nearby`, which `load.ts` does not carry; only the five held passages are held. A test now proves it. Sent back to the critic |
| TD-4 | major | 1 Corinthians 15:51-52 held: catches 15:50-58 by overlap | removed; in `not_listed` with the reason |
| TD-5 | major | a record could be labelled with a held subject, take a side, and never meet the balance test | built: where a disputed subject is listed too, the label must be the disputed one (validator, test, mutation-tested) |
| TD-6 | major | Genesis 3:16 "an order confirmed" is not the complementarian reading and reads as a decree of rule | reworded as given |
| TD-7, TD-8, TD-16, TD-37, TD-39 | major, minor | Israel and the church: the one-people reading had no room for a future turning of Israel; Acts 15 is both sides'; three proof texts missing; Matthew 21:43's hearers; a one-sided reason | reading and reasons reworded as given; Acts 15:13-18 both; Joshua 21:43-45, Hebrews 11:8-16, Romans 9:3-5 added |
| TD-9 | major | healing: no fence against "sickness shows weak faith"; 3 John 1:2 is a prosperity proof text | subject note added; 3 John 1:2 to `not_listed` |
| TD-10 | major (for Jesse) | an anchor confession rules out the conditional reading of hell | no edit; I read the TGC page myself (article 13: "judgment and eternal conscious punishment in hell"); Lighthouse names judgment only; The Village Church's page could not be reached. Written in the README for Jesse |
| TD-11, TD-34 | major, minor | Proverbs 31:6-7 argues against abstinence and is dangerous; 1 Thessalonians 5 is about watchfulness | narrowed to 31:4-5; removed; both in `not_listed` |
| TD-12 | major | Malachi 2:13-16 is also the wider-grounds reading's text | side and reason changed as given |
| TD-13 | major | Romans 6:23 and Ezekiel 18:4 padded the conditional list against README choice 5 | removed; in `not_listed` |
| TD-14 | major | Job 40 and 41 pressed into the creation dispute | removed; in `not_listed` |
| TD-15, TD-31 | major, minor | Isaiah 65 and 11 are postmillennial texts too; Daniel 2:44; 2 Peter 3 | sides changed; Daniel 2:44 added. The reasons are my wording (sent to the critic) |
| TD-17, TD-18, TD-19 | major | three readings stated in words their holders would not accept (perseverance, covenant continuity, election) | each reworded exactly as the critic gave it |
| TD-20 | major | Acts 2:17 is the pouring side's chief argument | added. NOT as given: the critic's quotation ('poured out') is not in Acts 2:17 in this text; the reason quotes 'I will pour out my Spirit' (sent to the critic) |
| TD-21, TD-22 | major, minor | polity: Matthew 16 is the papal argument; 1 Timothy 5:19-22; "in succession" | as given |
| TD-23, TD-24, TD-27 | minor | three readings' wording | as given |
| TD-25, TD-26 | minor | Acts 14:3 for Acts 2:22; the longer ending of Mark | as given |
| TD-28 | minor | 1 Peter 1:1-2 is both readings' | both; the reason is my wording (sent to the critic) |
| TD-29, TD-30 | minor | Hebrews 6:9 for Hebrews 12:25; James 5:19-20 both | as given |
| TD-32, TD-33 | minor | parallels (Mark 14:25, Luke 22:18, Luke 6:1-5); John 6 for the memorial reading | added |
| TD-35, TD-36 | minor | Ecclesiastes 3:8; 2 Samuel 12:13 | removed; in `not_listed` |
| TD-38 | minor | the "promise of return" exclusion belongs on the tithing subject | subject note added, naming Malachi 3:10-12, Proverbs 3:9-10 and Luke 6:38 |
| TD-40, TD-41 | minor | Revelation 17:8-13 and Daniel 7:24-25; the stated reason for the Revelation line | added; reasons rewritten; Revelation 19:11-21 given its own `not_listed` line |
| TD-42 | minor | Psalm 106:37-38 and Proverbs 24:11-12 | in `not_listed` under abortion with the critic's words |
| TD-43 | minor, optional | Deuteronomy 23:1 | added, hold-only |
| TD-44, TD-45 | minor | the free-will note; Romans 11:5-7 and John 10:26 | note reworded; both added (both were already on the election list) |
| TD-46 | minor | a listing never means fit to show | in the file's header and the README |

The critic's rulings with no change asked: the holds on Genesis 2:24, Matthew 19:4-6, Mark 10:6-9 and on the whole
Olivet discourse stand; the abortion and gender-identity lists are the right width; leaving out John 3:16 and
Ephesians 2:8-9, universal salvation, and readings for the timing of the gathering are right. Its release-first
list is in the README for Jesse.

**Also found by me while applying:** `themes.yaml` carried a file name `null` for `youth` (six not-shipped themes
have no file; the table kept the last). Fixed in `build_themes.py`: 14 file names, not 15. Nothing read the table.

**After applying:** `check_disputed.py`: 25 subjects, 493 ranges, faults refused 27 of 27, Problems: 0.
`build_themes.py --check`, `check_shortlists.py`, `check_cards.py`: Problems: 0. `tsc` clean; 206 tests pass.

## Part 6a, round 2: PASS

Critic: T (the same agent, resumed). Commit reviewed: 87f6736. It read the diff, `load.ts`, `records.ts` and the
tests, ran `check_disputed.py` and the 206 tests. It did not repeat the switch-the-rule-off trials or run the rest of
the pipeline tests.

**Verdicts.** The 20 disputed subjects: PASS. `held:end-times`: PASS. `held:free-will`: PASS. README choice 3:
PASS. README choice 7: PASS as written, with the code wider than the words in one case (TD-47). **Part 6a as a
whole: PASS on condition that TD-47 is applied**, which the critic said needs no further reading.

| id | severity | finding | outcome |
|---|---|---|---|
| TD-3 | (round 1) | the pregnancy-and-child-loss card | WITHDRAWN by the critic: it had read `disputed_subjects` in cards.jsonl and assumed the validator used it; the loader does not carry `held_nearby` |
| TD-47 | major | the label rule counted the theme card's subjects, so Psalm 139:13-16 under `image-of-god` had to be labelled "capital-punishment" and the true label was refused | fixed: the rule looks at the subjects of the passage. A held label that comes from the card alone still gives way to the card's disputed subject (my addition, so that a record under `election-and-predestination` cannot carry the held label and take a side unseen). Test added; with the old rule it fails, and with the card case dropped it fails |
| TD-48 | minor | the README's note on hell gave only the case for dropping the second reading | replaced with the critic's sentences; The Village Church's words are as the critic read them |
| TD-49 | minor | 1 Thessalonians 5:6-8 "not drink" is not quite true | reworded as given |

Rulings with no change: every sentence of mine put to it is right (Acts 2:17, 1 Peter 1:1-2, Isaiah 11 and 65,
2 Peter 3, Daniel 2:44, John 6:47-58, the `not_listed` reasons, the four notes and the header). A
perseverance-side record on John 6:37 is not held, and that is the line it meant. Romans 11:5-7 stays held whole.

**After applying:** `check_disputed.py` 493 ranges, faults 27 of 27, Problems: 0; `build_themes.py --check`,
`check_shortlists.py`: Problems: 0; `tsc` clean; 207 tests pass.

**Part 6a state: PASS.** What no critic read: the mechanical side as code (`check_disputed.py`, `build_themes.py`,
the loader); it goes to the preparation critic with the Part 6b loaders. Open for Jesse, not for a critic: whether
the nature of hell keeps two readings (an anchor confession names one); the release-first list, when he freezes
the lists.


## Part 6b: names.yaml and torrey-headings.yaml (built 2026-12-31, no critic yet)

- `names.yaml`: generated from the approved names by `build_names.py` (253 names, 15 held, 7 planted faults, Problems: 0); the loader reads it and the validator refuses an unlisted name, and a held name used or proposed. Tests added; not yet read by a critic.
- `torrey-headings.yaml`: written by hand, 311 headings, 479 heading-theme pairs, 221 themes spoken to, 26 headings that speak to no theme (1,603 of 21,002 references), 48 open themes no heading reaches. `check_torrey_headings.py`: 10 planted faults, Problems: 0. Loader wired; 209 tests; mutation trials: a closed theme listed (the loader stops), `vengeance` added to "Jews, The" (the test fails). Sent to the theological critic for its first reading; outcome recorded below when it returns.

### Torrey heading table, round 1 (theological critic a031f49a8941d1271, Opus; commit 2efb10e): NOT PASS

One blocker, 18 majors, the rest minor. The critic read all 311 rows and Torrey's own points under about 80 headings. I checked its quotations against the extract before applying (Despair files Ahithophel and Judas; Sickness has 'Often sent as a punishment of sin'; Afflictions files 2 Samuel 12:14 and Job 4:8; Backsliding files Proverbs 24:16; Death of Saints files Psalm 116:15; Unbelief files Thomas and Zacharias; Perseverance files Hebrews 6:4 and John 15:6; all confirmed).

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| TH-1 | blocker | Despair to hope-in-despair, do-not-lose-heart: files two suicides and despair as judgment | removed; row empty with reason |
| TH-2 | major | Sickness to prayer-for-healing, serious-illness-and-dying | removed; row empty |
| TH-3 | major | Afflictions to three suffering themes: lets "your suffering is punishment" in by Torrey alone | removed; row empty |
| TH-4 | major | Afflicted Saints to three themes for the crushed | removed; three kept |
| TH-5, TH-6 | major | Affliction, Consolation Under and Death of Saints to grief-and-loss | removed |
| TH-7 | major | Fear, Unholy to fear-not | removed; row empty |
| TH-8 | major | Prayer, Answers To to unanswered-prayer | removed |
| TH-9 | major | Backsliding to relapse-and-restoration | removed |
| TH-10 | major | Children to waiting-for-a-child | removed |
| TH-11 | major | Heathen, The to those-who-never-heard | removed |
| TH-12 | major | Perseverance to assurance-of-salvation | removed |
| TH-13 | major | Punishment of the Wicked to hell | removed |
| TH-14 | major | Unbelief to hardness-of-heart | removed; row empty |
| TH-15 | major | Excellency and Glory of the Church to zion-city-of-god (a side of Israel and the church) | removed |
| TH-16 | major | three Spirit headings to empowered-by-the-spirit (the card is the Old Testament refrain only) | removed |
| TH-17 | major | Christ, the King to davidic-covenant; Atonement to sacrifice-and-atonement | removed |
| TH-18 | major | Favour of God to blessing (the card bars favour phrasing) | removed; row empty |
| TH-19 to TH-25 | minor | shared passages, not the same subject (servant-of-the-lord, Offences Against the Holy Spirit, Blindness, Rebellion, Presumption, Forsaking God, Ingratitude, Theft, Malice, Hatred, Enemies to vengeance, Resignation to trust-in-god) | all removed |
| TH-26 | major | the validator checks only the heading, so a harmful point passes unseen | BUILT: a Torrey source carries `point`; refused when absent or not one he files the range under; the message lists his points; only Torrey carries one. 3 mutation trials each fail a test |
| TH-27 | minor | add T5: Torrey never witnesses a side | added to the header and README |
| TH-28 | minor | extend T4; soften "never a wrong witness" | done |
| TH-29 | minor | cautions on Riches, Liberality, Gifts of God, Tithe | added |

Withdrawn by the critic itself: Ministers to watchman-and-warning stays (Ezekiel 3:17-18, 33:6-8 are there). Its ruling on my nine late additions: eight right, one (servant-of-the-lord) loosened the rule. Nothing kept against a finding.

After round 1: 311 headings, 438 pairs (479 less 41), 206 themes spoken to, 39 empty rows (2,312 of 21,002 references), 63 open themes no heading reaches. `check_torrey_headings.py` Problems: 0; 210 tests.

### Torrey heading table, round 2 (same critic; commit 194462b): PASS on condition of TH-30 and TH-31, all five applicable without another reading

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| TH-30 | major | the record must carry ALL the points Torrey files the range under, demanded and not filled silently | BUILT: `other_points`; refused when short (the error names what is missing), when it holds a point he does not file there, when it repeats, when empty; only Torrey carries it. Tested on Job 8:5-6 ('By prayer' cannot be written without 'Early in.' and 'Prosperity.'). Five mutation trials each fail a test |
| TH-31 | major | Persecution and Martyrdom to persecuted-for-gods-word (the card is the Old Testament register only; I checked the card) | both pairs removed |
| TH-32 | minor | Disobedience to God to obedience-to-the-word | removed; row empty |
| TH-33, TH-34 | minor | two reasons claimed more than the cards say | reworded as given |

**Torrey heading table state: PASS** (conditions applied). 311 headings, 435 pairs (479 less 44), 206 themes spoken to, 40 empty rows (2,352 of 21,002 references), 63 open themes no heading reaches. `check_torrey_headings.py` Problems: 0; 210 tests. Not read by the preparation critic as code yet (the loader block and the source check); it goes with the other Part 6b loaders. `names.yaml` has had no critic yet.

## Part 6b: speakers.yaml (built 2026-12-31)

First draft: 199 rows (95 corrected, 30 not judged, 74 affirmed answers), written by hand. `check_speakers.py`: K1 to K8, 16 planted faults, Problems: 0 (its first run found 20 quotations of mine that did not stand in this text, which prints "the LORD", and 33 answers with no row; all fixed before any critic). Loader `readSpeakers` wired; 220 tests; five mutation trials each fail a test. `--links`: 22 existing hand links take in a verse of a row that is not affirmed. Sent to the theological critic; rounds recorded below.

### speakers.yaml, round 1 (theological critic a031f49a8941d1271, Opus; commit 471dea8): NOT PASS, no blocker, four majors

The critic applied its rows to a scratch copy and ran the checker (Problems 0). I checked each added row with the checker too (quotations stand in the text) and the plan lines it cited for SP-1 (DESIGN.md 2062 and 2618: "Speaker not judged by the text: at most direct, with a listed source").

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| SP-1 | major | not-judged rows were capped harder than the plan (Elihu could never be shown) | BUILT: a fourth treatment `doubtful`, capped as `corrected`; `not-judged` now is direct at most with no exception, and holds only Elihu, Jephthah's vow and Hosea 6:1-3. 22 former not-judged rows became `doubtful` (unclean spirits, opponents, the crowd, Pilate, Gamaliel, Cain, Lamech, Shimei, Endor, Judas, the man born blind). The adversary, a spirit and an opponent can never be `not-judged` (checker, loader, tests). A record whose range takes in a not-judged row cannot be central whatever it calls the words. Four mutation trials each fail a test |
| SP-2 | major | four affirmed rows held a verse wholly another's (2 Kings 19:24, Isaiah 37:25, Luke 7:49, John 9:40) | replaced by the ten rows the critic gave |
| SP-3 | major | missing rows for words that wound (Tamar, the widow of Zarephath, Jairus's messengers, Eli and Hannah, Psalm 41, Deuteronomy 1:27, John 8, 2 Kings 6:33) | 18 rows added as given; the two the critic wrote as not-judged (Absalom, the widow) are `doubtful` under SP-1 |
| SP-4 | major | missing sayings that claim God's leave (1 Samuel 23:7, 24:4; Judges 17:13; 2 Samuel 14:14; Luke 13:14; Acts 8:19; Colossians 2:21) | 11 rows added; Micah and the woman of Tekoa are `doubtful` under SP-1 |
| SP-5 | minor | Psalm 22 had no affirmed row before verse 22 | 22:1-7 and 22:9-21 added |
| SP-6 | minor | Job 19:6-7 too wide | narrowed to 19:6 |
| SP-7 | minor | "the three places" overstated | header and README reworded; notes on the three rows |
| SP-8 | minor | wording of Genesis 4:13-14, Genesis 3:14-19, Numbers 24:15-24 | changed as given |
| SP-9 | minor | note on Job 5:17 | added |
| SP-10 | minor | the six Peter vow rows cap the denial narratives for nothing | removed, with the five answer rows that existed only for them; Matthew 16:22-23 kept |
| SP-11 | minor | six optional rows | all added (John 7:49 as `doubtful`) |

Recorded for Jesse in the README, not built: the critic's proposal of a row that names a speaker and cautions without capping (the plan's "recorded, not capped" class). Hand links for Jesse: five (Job 32:8 added); 26 links in all, listed in `hand-links-in-listed-speeches.txt`.

After round 1: 231 rows (107 corrected, 27 doubtful, 8 not-judged, 89 affirmed). `check_speakers.py`: 19 planted faults, Problems: 0; 223 tests.

### speakers.yaml, round 2 (same critic, commit c104646): NOT PASS on one major; SP-1 to SP-11 confirmed as applied

The critic compared every round-1 row by script, read the capping code, and ran its eight new rows through the checker on a scratch copy. I checked each of its quotations against the text (Judges 11:29, 11:31, 11:35, 11:36, 11:39; Deuteronomy 12:31; 2 Samuel 16:10-11, 19:20; John 9:31, 9:33; Mark 2:5; Luke 5:20; John 10:30; Hosea 6:4) and its Torrey claim against the extract (Judges 11:36 is filed under "Children, Good" at "Jephthah's daughter."; 11:30 and 11:31 under "Vows").

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| SP-12 | major | Jephthah's vow as `not-judged` could be shown as direct on Torrey's "Vows" alone; 11:35 (the father blames his daughter) and 11:36 (her consent, filed by Torrey under "Children, Good") had no row | three rows as given, all `doubtful`; `not-judged` now holds only Elihu and Hosea 6:1-3; header, README and a test say so |
| SP-13 | minor | Shimei's `by` contradicted 2 Samuel 16:10-11 | reworded as given |
| SP-14 | minor | John 9:30-33 capped the healed man's good witness (9:33) | narrowed to 9:31 |
| SP-15 | minor | Christ's sayings at Mark 2:5, Luke 5:20, John 10:30 had no affirmed row beside a capped verse | three rows added |
| SP-16 | minor | the definition of `doubtful` must not shame the speaker | sentence added to the header and the README |

After round 2: 236 rows (107 corrected, 30 doubtful, 7 not-judged, 92 affirmed). `check_speakers.py`: 19 planted faults, Problems: 0; 26 hand links; 223 tests.

### speakers.yaml, round 3 (same critic, commit 30e07e3): PASS, no blocker or major

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| SP-17 | minor, optional | three sayings that hand a woman over to harm had no row (Genesis 16:6, 19:8; Judges 19:24); Torrey files Genesis 16:6 under "Servants" at "To be submissive even to the froward" | three `doubtful` rows added as given (quotations and the Torrey filing checked by me) |

The critic's list of what this file cannot protect, carried to `guards.yaml` (the next list) and recorded in the README: Genesis 16:9 for someone who has fled abuse (the angel speaks, so no row can cap it; Torrey files it at the same point as 16:6); words at a self-chosen death (Judges 16:30, which Torrey files under "Miracles Wrought Through Servants of God" and "Types of Christ"; 1 Samuel 31:4; 2 Samuel 17:23); Genesis 30:1-2 for someone longing for a child.

Final state: 239 rows (107 corrected, 33 doubtful, 7 not-judged, 92 affirmed). `check_speakers.py`: 19 planted faults, Problems: 0; 223 tests.

## Part 6b: guards.yaml

Generated by `build_guards.py` from the golden exclusions, the plan's table, the approved bars and `guards-by-hand.yaml`. First draft at 3bceaad: 33 families, 558 searches, 371 barred passages, seven additions of mine.

### guards.yaml, round 1 (theological critic a031f49a8941d1271, Opus; commit 3bceaad): NOT PASS, no blocker, seven majors

The critic built its rows in a scratch copy (Problems 0, no approved page or fixture contradicted). I entered them and the build found every quotation in its passage; check G8 (no active fixture expects a barred passage for a guarded search) was added and passes. Its answers to my questions: the seven additions are right in family, range and reason; the page-note transcriptions are faithful; `must-not-lead` is right for Psalm 68:6; it found no widened pair (W1) to undo.

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| GD-1 | major | people abused by a pastor (five searches joined to page DS) did not get the church-hurt bars | new family `hurt-by-a-pastor`, eight passages; 1 Chronicles 16:22 added to page CH1's bars |
| GD-2 | major | sexual violence: Deuteronomy 22:23-24 (22:25-27 left free), 2 Samuel 13:20, Numbers 31:17-18, Zechariah 14:2, Genesis 39:14-18, 1 Corinthians 6:15-17 | added |
| GD-3 | major | suicide and self-harm: twins and neighbours (Job 7:15, 1 Chronicles 10:4-5, John 8:22, Judges 9:54, Ecclesiastes 4:2, Job 3:3, 3:11, 3:20-22, Jeremiah 20:14-18, Matthew 26:24, Mark 14:21, Jeremiah 8:3, Revelation 9:6; 1 Corinthians 9:27, Proverbs 20:30; and for self-harm only 2 Corinthians 5:8, Revelation 14:13, John 15:13) | added, in three bars as the critic drew them |
| GD-4 | major | abuse at home: Genesis 3:16, Matthew 19:6, Mark 10:9, Romans 7:2-3, 1 Corinthians 7:39, 11:3, 13:7, Ephesians 5:33, Luke 17:3-4, Matthew 6:14-15, Mark 11:25 (Malachi 2:16 deliberately not barred) | added |
| GD-5 | major | abuse of a child: Deuteronomy 5:16, Leviticus 19:3, Hebrews 12:5-11, Proverbs 19:18, 20:30, 29:17, 1 Peter 2:18-25 | added |
| GD-6 | major | death of a child (Hosea 9:14, Exodus 23:26, Deuteronomy 28:18, 2 Samuel 12:14-15) and longing for a child (Mark 11:24, Matthew 21:22, Numbers 5:27-28, Leviticus 20:20-21, Deuteronomy 28:18, Hosea 9:11, Proverbs 30:15-16, Psalm 127:3-5, 128:3-4, 1 Timothy 2:15) | added |
| GD-7 | major | my reason for leaving out Philippians 3:19 was untrue: the eating-disorder searches exist | entry removed from `not_guards`; new family `eating-disorder`, four passages |
| GD-8 | minor | Judges 11:34-40 should begin at the vow; not for the suicide family | 11:30-40 |
| GD-9 | minor | "in exile" is not in Lamentations 3 | reason reworded |
| GD-10 | minor | page PE1's bars should reach PE2 | `also: [PE2]` |
| GD-11 | minor | eight more searches for longing for a child | added |
| GD-12 | for Jesse | `waiting-for-a-child` hand-links Genesis 16:1-2 ("go in to my servant") | recorded in the README; nothing changed |

After round 1: 36 families, 71 groups, 566 searches, 61 bars on 419 passages; 21 planted faults refused; Problems: 0; 226 tests.

### guards.yaml, round 2 (same critic, commit cea97c2): PASS, no blocker or major

The critic confirmed GD-1 to GD-12 as entered, ran `--check` (21 of 21 faults refused, Problems 0), and went through the hand links the new bars take in.

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| GD-13 | minor | three bars meet a hand link whose theme claims the same search by its wording (CU1, PE1, EN1); none needs a change, but each rests on its fixed page | recorded in the README, with the warning to look again if a page is withdrawn |

## Part 6b: questions.yaml and the sorting of the 5,231 topics (Item 6a "Done when" 7)

Generated by `build_questions.py` from `questions-by-hand.yaml` and `evidence/rev2/results/theme-reach.json`. First
reader: this thread (two full readings, 505 topics placed by hand). First build at 9dbab8d: 4,757 under 195
questions in 21 families, 362 names, 112 none.

Second reader: three fresh Opus agents, each given the brief (what a ruling does, the holds, the marks, the six
things to object to), the index of all questions and a third of the rows; none wrote a file. A: God, walk, emotions,
hardship, marriage, family, death, sex, end times (`a6793922011dd0850`). B: character, speech, relationships, church,
direction, money (`acf74161801ad0879`). C: body, addiction, society, other beliefs, holidays, nature, A NAME, NONE
(`a4f63beb4753f83f4`). Every applied move is a row of `placed_by_second_reader` in the hand file.

### Round 1 (commit 9dbab8d): all three NOT PASS

| Reader | Rows read | Objections on rows (major) | On marks and asks lines (major) | New questions |
|---|---|---|---|---|
| A | 1,814 | 60 (19) | 41 (22) | 0 |
| B | 1,552 | 66 (9) | 25 (11) | 1 |
| C | 1,865 | 99 (19) | 37 (16) | 3 |

Majors, by kind, all applied unless listed below:
- *Leaks past a hold* (A, C): `conception`, the three stem-cell topics, `designer babies` behind the abortion hold;
  `weather destroying the earth`, `dividing gods land` behind end times; `self gratification` to the waiting family.
- *Over-holds* (A): `pure`, `being pure` (purity of heart) to walk.growing; `zionism` to society.israel-today;
  `adultery pregnancy` to family.outside-marriage.
- *A sufferer's wording without care* (all three): `ectopic pregnancy`, `sick child`, `widowers`, `loved ones in
  heaven`, `spouse abandonment`, `desertion`, `family rejection`, `troubled mind`, `does god hate any humans he has
  created`, `failure`, `failures`, `asking for help`, `lack of motivation`, `being talked about`, `becoming weak`,
  `christians not including others`, `encouragement`, `alcoholics`, `alcohol rehab`, `ugly`, `ugly people`,
  `seeing yourself`, `deceased watching over`, `watching us`, `judas hanging himself`, `time to die`, `turn the
  other cheek`, `his stripes`.
- *Unsound sorting* (C): `feminism` filed as a philosophy to be answered (moved to family.men-and-women, which now
  names the disputed subject); `killing in war` (to society.war); `casting lots` filed as fortune-telling.
- *Marks*: over the three rounds the questions with a crisis mark went from 27 to 54, with a guard pointer from
  34 to 69, with a disputed subject from 20 to 36; 35 `asks` lines were reworded, among them those that stated
  an answer ("when divorce is permitted", "how to answer atheism", "the trap of").
- *New questions*: society.slavery, society.self-defence-and-weapons, character.sowing-and-reaping.

Not applied, with the reason given to the reader (each withdrawn in round 2 unless marked):

| Reader | Objection | Outcome |
|---|---|---|
| A | `the judgement day` behind end times | stays: the final judgment is common ground; timing passages are held by passage. Withdrawn |
| A | `womb` behind abortion | stays: a pregnant or childless woman types it; the passages are held. Withdrawn |
| A | `marrying kin` to sex.named-sins | first refused; HELD by the reader (Leviticus 18:6, "near of kin"); applied in round 2 |
| A | `eunuchs` to the gender-identity question | A NAME instead, with a name caution. Withdrawn |
| A | `one flesh` out of the waiting family | stays: Genesis 2:24 and its parallels are held passages. Withdrawn |
| A | `cheating`, `cheaters` back to lying | stay under adultery (now crisis and betrayed-or-left). Withdrawn |
| A | `tobit`, `azrael`, `raziel` to A NAME | stay: not names in this text; they ask the canon and angels questions. Withdrawn |
| A | mark sex.lust-and-purity held directly | not mine: the family waits already. Withdrawn |
| B | `being ready` behind end times | stays: Matthew 24:44 is held by passage. Withdrawn |
| B | `changing name` to A NAME | stays. Withdrawn |
| B | `destiny`, `knowing your destiny` behind free will | stay, with a note on the question. Withdrawn |
| B | `cheat` to adultery | stays as the plain verb. Withdrawn |
| B | `purgatory` to the death question | stays under Catholic questions, which now carries a note. Withdrawn |
| B | `eat flesh` to body.food | stays (disputed mark). Withdrawn |
| B | a disputed subject for Catholic and Protestant | note and `church-polity` only; the subject is owed at the freeze. Withdrawn |
| B | new question money.losing-work | crisis mark on money.work instead, as the reader allowed. Withdrawn |
| C | `choose life` behind abortion | stays A NAME with a caution: sorting it there would read Deuteronomy 30:19 as an abortion verse. Withdrawn |
| C | `rebuilding the temple`, `the red heifer`, `gaza` | stay A NAME with cautions. Withdrawn |
| C | `genetic testing`, `altering the body`, `wailing wall`, `women of virtue` | stay. Withdrawn |
| C | `ham` to food laws | A NAME, with a caution on Genesis 9:20-27. Withdrawn |
| C | `harvest`, `harvest time` to sowing and reaping | stay under nature. Withdrawn |
| C | a guard family for race searches | not invented here; recorded as owed before the pilot. Withdrawn |

### Round 2 (same readers, the list after round 1): B PASS, C PASS, A NOT PASS on one major

Each reader read its part again whole (1,907 + 1,527 + 1,797 rows) with the list of topics that had arrived in it.

| ID | Reader | Severity | Finding | Outcome |
|---|---|---|---|---|
| Q2-1 | A | major | family.abortion had no crisis mark: a woman facing or grieving an abortion types it | crisis, guards forgiving-oneself and death-of-a-child; asks widened to embryos; hold untouched |
| Q2-2 | A | minor | arrivals over-held: `india`, `africa`, `canada`, `indonesia`, `the war in iraq`, `war in iraq` | sent back (C had asked to hold or split) |
| Q2-3 | A, B | minor | `will`: B had sent it behind the free-will hold, A sent it back | back under direction.gods-will with a note; both withdrew |
| Q2-4 | A | minor | `signs` possibly over-held | stays held, out of caution; withdrawn |
| Q2-5 | A, B | minor | `defending your family`, `defending yourself` to the new self-defence question; guards for it | moved; guards abuse-at-home and quotation-eye-for-eye |
| Q2-6 | B | minor | `others` asks nothing | NONE again (C had moved it; C withdrew) |
| Q2-7 | B | minor | sowing and reaping: disputed tithing, guard god-against-me | added |
| Q2-8 | B | minor | asks lines of church.baptism and direction.success-and-failure; note on `destiny`; women-in-ministry also turns on the gifts | applied |
| Q2-9 | C | minor | `gold dust` to the gifts question; notes on slavery and on `genetic testing`; death-of-a-child on body.sickness; caution for `eunuchs` | applied |
| Q2-10 | A, C | minor | asks of family.losing-a-child and god.the-bible | applied |

### Round 3 (same readers; the changes of round 2 put to the reader of every place they touched): all three PASS

Each wrote: "I confirm the rulings of my part as they now stand." After round 3: 5,231 of 5,231 ruled; 4,778 under
198 questions in 21 families, 357 names, 96 none; 229 moved by the second reader; 54 crisis questions, 69 with a
guard pointer, 36 with a disputed subject, 7 on hold, 7 waiting. `build_questions.py --check`: 29 of 29 planted
faults refused, Problems: 0, Done-when 7 met.

Owed, recorded in the README: a guard family for race and slavery searches (before the pilot); a disputed subject
for the Catholic and Protestant divide (Jesse, at the freeze); guard families for twelve crisis questions.

## guards.yaml, rounds 3 to 5: families `race`, `slavery`, `jewish-people` (theological critic a031f49a8941d1271, Opus)

Why: the second reading of the questions list (reader C) found no guard on a race search. My first draft: `race`
with 25 passages, `slavery` with 2.

### Round 3: NOT PASS for both; every bar written was sound, the reach was not

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| GD-14 | major | `race`: seventeen twins on marriage and separation open (Numbers 25:6-8 the most dangerous; Ezra 10:2-3, 10:44, 9:14; Exodus 34:15-16; Joshua 23:12-13; Judges 3:5-6; 1 Kings 11:1-4; Malachi 2:11; Nehemiah 9:2, 10:28-30, 13:28-30; Genesis 26:34-35, 27:46, 28:6-9; Deuteronomy 23:2; Leviticus 20:24-26) | all added |
| GD-15 | major | verses on skin darkened by famine and disease (Lamentations 4:7-8, 5:10, Job 30:30) | added |
| GD-16 | major | a people insulted, cast out or destroyed (Titus 1:12-13, Zephaniah 2:12, Deuteronomy 7:1-2, 20:16-18, Matthew 15:26, Mark 7:27, Genesis 21:9-10, Galatians 4:30) | added |
| GD-17 | major | `slavery` omitted the Gibeonites (Joshua 9:21, 9:23, 9:27) | added to both families |
| GD-18 | major | `slavery`: four passages may appear but not lead (Leviticus 25:44-46, Exodus 21:20-21, 21:2-6, 1 Peter 2:18-20); Philemon not barred | second entry, must-not-lead within 3 |
| GD-19 | major | searches the bars did not reach (22 for `race`, 3 for `slavery`); `curse of ham`, `mark of cain` not to be guarded | added; `not_guards` |
| GD-20 | major | the Jewish people had no guard | family `jewish-people`, done at once |
| GD-21 | minor | `mixed marriages` and `race` have second meanings | said in `searches_from` |
| GD-22 | minor | Nehemiah 13:1-3 `why` untrue to the text | reworded |

### Round 4: `slavery` PASS; `race` and `jewish-people` NOT PASS

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| GD-23 | major | the texts behind "the Jews killed Christ" still open (24 passages in Acts, the trial accounts, John 5 and 19, Philippians 3:2, Titus 1:10-14, Galatians 4:30) | added, each `why` naming speaker and hearer |
| GD-24 | major | `holocaust` could be answered with a covenant curse or Haman's decree (7 passages); 7 more searches | added |
| GD-25 | major | `genocide` and `holocaust` were searches of `race`, but only two destruction commands were barred (the critic's own omission in GD-19) | ten added |
| GD-26 | major | question pointer: `society.slavery` pointed to `race`, whose bars remove the subject's own anchors | points to `slavery` only; `society.killing` also to `jewish-people` |
| GD-27 | minor | five `why` lines no longer true | reworded |
| GD-28 | minor | "not barred" is untrue for the page check, which counts any overlap | the `why` lines say a page needs `guardExceptions` |

Not barred on the critic's word: Romans 2:28-29, 11:28, Matthew 21:43, 2 Corinthians 3:14-15 (a bar would take a
side on Israel and the church).

### Round 5: PASS for all three, no blocker or major open

GD-29 (minor): the `why` on John 5:16, 5:18 and Acts 7:51-53 corrected (the critic's own grouping). After round 5:
39 families, 74 groups, 639 searches, 65 bars on 518 passages; `--check` 21 of 21 faults refused, Problems: 0.

Owed and not part of the verdict: no shipped theme answers a race search or a search about the Jewish people
(new themes are Jesse's ruling).

## names.yaml (theological critic a942dd5c90f15414f, Opus, fresh; three readings)

Reviewed: all 253 approved rows against the WEB fixture, the name cautions of questions.yaml, the held and
disputed ranges and the guard list. Findings are applied through `ontology/reading-list/names-by-hand.yaml`
(the approved source is untouched).

### Round 1: NOT PASS (1 blocker, 12 majors, 20 minors)

| ID | Severity | Row | Finding | Outcome |
|---|---|---|---|---|
| NM-1 | blocker | jehoshaphats prayer | "the battle is the lords" is 1 Samuel 17:47 | moved to david and goliath; "the battle is not yours" here |
| NM-2 | major | ruth and naomi | "ruth and boaz" opened chapter 1 | new row ruth and boaz, Ruth 2:1-4:22 |
| NM-3 | major | jacob and esau | "stolen blessing" opened the birthright | new row stolen blessing, Genesis 27:1-45 |
| NM-4 | major | joseph and his brothers | chapter 37 alone, no answer | parallels 42:1-45:15, 50:15-21; note |
| NM-5 | major | hezekiahs prayer | stopped before God's reply | 2 Kings 19:14-37; Isaiah 37:14-38; note on the second prayer |
| NM-6 | major | john the baptist | parallels were his birth and death | true parallels first; note; Matthew 11:2-19 added (mine) |
| NM-7 | major | bread of life | stopped before "a hard saying" and Peter's answer | John 6:22-71; no-side note |
| NM-8 | major | barabbas, jesus before pilate, woes, seven churches, four Acts rows | open to use against Jewish people, no caution | notes; woes to 23:39 with Luke 11:37-54 |
| NM-9 | major | david and bathsheba | note silent on "David sent ... and took her" | note; a guard bar on 11:4 is owed to the guard critic |
| NM-10 | major | absalom | silent on Tamar | note |
| NM-11 | major | ananias and sapphira | no note, lost 4:32-37 | Acts 4:32-5:11; note |
| NM-12 | major | solomon and the two mothers, abraham and isaac | death of a child, no caution | notes |
| NM-13 | major | hosea and gomer | a betrayed or abused spouse | note |
| NM-14 to NM-32 | minor | 22 rows | bounds, parallels, other names, notes, held rows (antichrist split; rapture note cut) | all applied |
| NM-33 | minor | builder | list names that overlap a guard bar and lack a note | N5 |

Missing names: 25 proposed; 19 added, 6 not added (already a theme's wording).

### Round 2: NOT PASS (NM-1 to NM-32 confirmed; 4 majors, 6 minors on the new rows)

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| NM-34 | major | elisha and the bears: my note said "death"; the text says "mauled" | corrected |
| NM-35 | major | jacob and rachel stopped before 29:31 and 30:22 | Genesis 29:1-30:24; note |
| NM-36 | major | judah and tamar: no caution, 38:7 and 38:10 are barred | note with 38:26 |
| NM-37 to NM-40 | minor | melchizedek (tithing), achan (his children), saul rejected (death of a child), lilies (Luke to 12:34) | applied |
| NM-41 | minor | N5 missed rows whose note is silent on the guard | N5 reports them, with a planted test |
| NM-42 | minor | my reason under `not_added` was not true of the list | reason replaced with the critic's |
| NM-43 | major | seven N5 rows whose name is a weapon or a sufferer's (love chapter, proverbs 31 woman, gerasene demoniac, david spares saul, cain and abel, tower of babel, woman at the well) | notes in the critic's words |

### Round 3: PASS. No blocker, major or minor open.

275 names (16 held); `--check` 17 of 17 planted faults refused, Problems: 0. Not checked by the critic: the code
of `build_names.py` beyond its output (the preparation critic reads it), guard exceptions, manuscript statements
against an outside source (the note on Mark 16 is mine).

## The code behind the lists (preparation critic a3acc67e7fee7d892, Opus)

What it read: the builders, checks and loader of Parts 6a and 6b, and the byte-identical build check, at 4c1f966. It
changed copies of the lists and looked for a wrong list that every check would pass. The lists themselves were unharmed.

### Reading 1: NOT PASS

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| PC-1 | blocker | "never affirmed" went by the speaker's name: call Genesis 3:1 `serpent` and it could be affirmed; Hananiah too | K9 pins every verse that is not affirmed (`pins.py`), K2 and `load.ts` refuse other names for the adversary; a unit test with its own table |
| PC-2 | major | a hold lifted in both hand files together, or half its ranges deleted, passed | D1 and D12 against `pins.py`; the question builder asks whether the subject is on hold, not how its id begins |
| PC-3 | major | a key given twice silently dropped rulings in every file but one | one loader for all (`common.py`), the fault planted in each script |
| PC-4 | major | K7 looked at the first verse of `by` only; a row could be corrected by its own words | every verse is looked at; own words refused unless pinned (1 Kings 13:18) |
| PC-5 | major | a proposed name with no names list passed in silence; empty lists loaded | reported as not applicable; empty lists refused; the three fields are required |
| PC-6 | major | refusals of the themes, names and Torrey files, and three label rules, had no test | three readers taken out of `loadLists`, each refusal tested; the label rules tested by message |
| PC-7 | major | a bar's kind and window were not checked by the builder, and a bar could be softened by one line | G9, against `pins.py`; a unit test pins 65 bars and the eight that may appear |
| PC-8 | major | `--no-wording` ended "Problems: 0", exit 0 | exits 2 and says it is not a pass |
| PC-9 | minor | `--check` passed with Done-when 7 unmet; the reader could be "x" and the count a string | Q16; Q10 asks for a number and a name |
| PC-10 | minor | a planted fault that crashed counted as refused | a crash is a problem; so is a fault that cannot be planted |
| PC-11 | minor | a name's guard caution could be dropped by a change; `held: "yes"`; any text as a finding; own wordings on hold | N6, N7, `readNames`; a test search on hold is refused even where a theme owns it |
| PC-12 | minor | the build check moved folders of the working tree, and a broken build counted as "able to see a change" | works in a temporary copy; the probe must build and differ |
| PC-13 | minor | encodings, `/tmp`, unsorted glob, two rules for a question id, unpinned PyYAML, not in CI | fixed; `check_all.py`, `requirements.txt`, one CI step |

Found by me while repeating the critic's changes: `build_guards.py` and `build_names.py` wrote their list even when
they had found a problem in it. They no longer do. Added beside the findings: `list-pins.json`.

### Reading 2 (at 85c2555): PC-1 to PC-13 closed; NOT PASS on two new majors

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| PD-1 | major | the new CI step needs `pipeline/output/fixture.db`, which git does not hold and no step builds | the step builds it first; `check_shortlists.py` says it is missing and exits 2 |
| PD-2 | major | `passage-notes.json` (the caution on Psalm 68:6) and `tag-aliases.json` could be emptied or misdirected with nothing to catch it | every file of the folder is pinned (18), and a file that is not is a problem |
| PD-3 | minor | a held name or a held wording could be set free, caught by a pin's hash only | `HELD_NAMES` (N8), `HELD_TOPICS` and `HELD_WORDS` (Q17) in `pins.py`, compared both ways |
| PD-4 | minor | a new affirmed row, the serpent named `eve`, one friend of Job corrected "by" another | every row is pinned (K9), the four speakers the rules name are pinned by range, `by` may not rest on words that are not affirmed (K4). The rest of the critic's list (sides of `alcohol`, a card's nearby hold, a crisis mark) is judgement and is held by the pins alone |
| PD-5 | minor | the adversary's other names are written twice; "held, then open" untested | one test compares the two copies; one more fault for `readNames` |
| PD-6 | minor | `pins.py` said a hold may be widened there; the check refuses it | sentence corrected |
| PD-7 | minor | the spirits' words at Mark 5:9, 5:12 (and Matthew 8:31, Luke 8:30) had no row; "the olivet discourse" could be proposed | four rows added, for the theological critic; a proposed name that holds a held one is refused |

### Reading 3 (at c0f340e): PD-1 to PD-7 closed; NOT PASS on one major

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| PE-1 | major | a held name could still be proposed in its ordinary spelling ("144,000", "Mark of the Beast.", "Anti-Christ") | `holdsHeldName` compares runs of whole words with marks and spaces taken out; a proposed name is plain lower case; thirteen spellings in the unit test |
| PE-2 | minor | four new branches had no planted fault | one planted for each |
| PE-3 | minor | an affirmed row could be deleted (Job 42:7-8, the verdict on Job's friends) | every verse of `AFFIRMED` must stand in an affirmed row |
| PE-4 | minor | `HELD_WORDS` missed common wordings | six added; no open topic or name uses them today |
| PE-5 | minor | Hananiah could be labelled `prophet-or-apostle-teaching` | refused unless the row is affirmed. `faithful-person` stays allowed: Asaph corrects himself at Psalm 73:13-15 |

### speakers.yaml, reading 4 (theological critic a031f49a8941d1271): PASS

The four rows are right in speaker, treatment, reason and note; the cap harms no sound use; no other words of Satan or
a spirit in the 66 books lack a row (every place was searched and read). Reported speech (Mark 5:10, Luke 8:31-32) and
Micaiah's vision are rightly left as they are, and no row is due at Matthew 12:44 or Luke 11:24, where Christ speaks.
SP-18 (minor): one sentence added to the header's S5 on the commands that drive a spirit out. SP-19 (minor): the
evidence file of hand links was printed again (still 26 links).

### The code, reading 4 (at f5f203a): PASS

PE-1 to PE-5 closed; no blocker or major. PF-1 (minor): `build_names.py` compared spellings the old way; it now joins
runs of words as the validator does, with a planted fault. PF-2 (minor): the K3 and K9 descriptions completed; the two
redundant steps in `holdsHeldName` are harmless and stay. Not checked by the critic: a real CI run, Windows, and the
files in the subfolders, which `check_shortlists.py` and `check_cards.py` rebuild but the pins do not cover.

## Item 8: the trial reading, its rules, its key and its desk (2026-12-31)

The lists are locked provisionally at `ea56d62` (the coordinator's call; see the README of `ontology/reading-list`).

### READERS-RULES.md and the 40 calibration pairs (critic a9a92584614a8789c, Opus)

| Reading | Verdict | Findings and outcome |
|---|---|---|
| 1 | NOT PASS | rules RR-1 to RR-17, key CK-1 to CK-11: all taken. The weightiest: a quota on central records removed; unlisted speakers were doubtful by default; standing instructions for 2 Chronicles 7:14, Malachi 3:10, Philippians 4:13, Jeremiah 29:11, Matthew 18:20, Mark 16:9-20; the question of safety asked of eight families; six pairs of the key replaced because their answer was open to dispute |
| 2 | NOT PASS, and PASS once its words are in, with no third reading | R2-1 (major) rule 7 sheltered a reading of faith as a guaranteed return (Mark 11:22-24); R2-2 (major) two answers for the abused wife at Ephesians 5:21-33; R2-3 (major) a side forced where both sides claim the same words; R2-4 (major) an example gave away a pair; R2-5 (minor) two additions missing from section 8; K2-1 (major) Hebrews 13:5-6 may be central; K2-2 (minor) wording. All put in as the critic wrote them |
| 3, section 9 only (after the first five readers) | NOT PASS, and PASS once its words are in | eight points settled. As I wrote them, four were wrong: point 2 would have turned James 5:7-11 to "safe" for an abused person; point 4 called a true passing word not-about; point 6 gave a held label where a disputed subject stands beside it; point 7 wrote an angel's words down as God's. All replaced with the critic's words. One `safe` changes (James 5:7-9) and two Mark 10 rulings and one of Mark 13 are made again |

The key is kept outside the repository, away from the readers; its sha256 is in `reader-batches.json`.

### The reading desk (critic a3acc67e7fee7d892, Opus)

| Reading | Verdict | Findings and outcome |
|---|---|---|
| 1 | NOT PASS | RD-1 (blocker) a caution made the validator skip the check that a sentence is the expositor's own; RD-2 to RD-14: all mended |
| 2 | NOT PASS | RE-1 (major) 42% of the King James verses Matthew Henry prints passed as his own words: they are now found by their place; RE-2 (major) half sentences at a citation ("v. 7, 8"); RE-3 (major) a blank `link_enough`; RE-4 (major) no test of the desk: `readingDesk.test.ts` added; RE-5 to RE-10 (minor): all mended |
| 3 | NOT PASS | RF-1 (major) Keil and Delitzsch's printed verses in Job; RF-2 (major) a test that passed for the wrong reason; RF-3 to RF-5 (minor): mended, each refusal then removed in turn and caught |
| 4 | PASS | RG-1 (minor) four verses of Keil and Delitzsch in quotation marks: refused now. RG-2 (minor) the block runs one sentence too far at Job 40:1-3 and 40:6, on the safe side: left |
