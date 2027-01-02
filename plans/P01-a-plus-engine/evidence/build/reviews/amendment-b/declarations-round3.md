# Crisis page declarations: second reader, round 3

- **File:** `docs/rulings/crisis-page-declarations.yaml`
- **Commit read:** c90780019dfc818faf76b3843eac19e90c817d1d (HEAD). The bytes are the same at c22076e.
- **sha256, computed by me on the output of `git show`:** `4a06a6f853eb11e9ce02a80651db6869324792b4118fdd26425554a958325eb3`. It matches the digest I was given.
- **Reader:** P01 second reader (agent a881c6dc9c1c6188e), an AI session. Nothing in the repository was changed.

**Verdict: PASS** for the file at that digest. No blocker, no major, 3 minor. All three are in notes about pages. None is in a `themes:` list, and none changes what a person sees.

## 1. The theme lists: all sound
I read every page: 77 in all, 63 of them with a `themes:` list. The build puts a theme on 342 chosen passages, which are 116 different pairs of theme and passage. I read all 116 against the verse text and the theme's label.

- **The labels are what the declarations say.** Each label in answers.yaml comes from a declared theme that holds exactly that passage in `anchors-base.json`. No declared theme names nothing.
- **No label misstates why its passage is there.** Where the verse is not itself about the theme's subject, the page still uses it as the theme does. Three I tried hardest to refute:
  - James 1:5 under "Betrayed by a companion" (J1, J2). It is about asking God for wisdom. The person was betrayed, and the theme offers it to them for that reason.
  - Matthew 19:14 under "Losing a child" (N2, N3, W-miscarriage, W-stillbirth). It is Jesus' welcome of children. The label makes no claim about where a child is.
  - Hebrews 13:5 under "Loneliness" (G2) and "The presence of God" (E2). The verse begins with money, but its ground is the promise "I will in no way leave you".
- **Leaving labels off is right where it was done.** B carries no theme, so "Hope in despair" does not sound like an answer to its question. On N5, Romans 8:26 is not labelled "Losing a child", which would speak on a subject on hold.

Two observations, not faults:
- **Two themes hold the same passage.** The first one listed gives the label.
  - Psalms 42:5 is shown as "Do not lose heart" on A2, A2-i-have-no-hope, W-hopeless and W-giving-up. "Hope in despair" is nearer to its words ("Why are you in despair, my soul?… Hope in God!"). Both are true.
  - 1 John 1:9 on J8 is shown as "Repentance". That is also true, since the verse is about confessing.
- **The label "Justice for the oppressed" is narrower than its theme,** which is about refuge as well. On D it stands on Proverbs 27:12 ("sees danger and takes refuge"), and on DS, D2 and W-raped on Psalms 27:10. The label belongs to the theme's own file, not to this one.

## 2. My last two wordings
- **R2-9: closed.** The declarations and the register now say "which a parent in mourning may read as saying the loss was their fault".
- **R2-10: closed.** The reason for Romans 6:23 in `eval/golden/pastoral-self-harm-and-fear-of-hell.json` is as I asked, and true to the whole verse.

## 3. The rest of the text
I checked each `replacesTheme` note against the page's rows and the theme's own passages. I tested the statements about which verses print a word against the whole WEB text. I reread the other notes. Three are not quite true.

| # | Severity | Page and line | What is wrong | What closes it |
|---|---|---|---|---|
| R3-1 | minor | K1, line 228; register 2206, 2210 | The note lists what differs from the theme's own passages and leaves one out: Titus 2:11-12 is now read on to 2:14. I missed this in rounds 1 and 2. | "with John 8:36 read from verse 34, Titus 2:11-12 read on to verse 14, and Romans 7:6…" |
| R3-2 | minor | D, line 88; DS, line 93; register 1238-1262, 1315, 1319 | "with those the maintainer took off (…), and Luke 4:18-19… added" can be read as saying that the page shows the passages he took off. It shows none of them. | "without those the maintainer took off (…), and with Luke 4:18-19… added" |
| R3-3 | minor | W-grief, line 434; W-grieving, line 440; register 3573, 3637 | The note says every verse where someone sorrows is shown, except Jeremiah 20:18. Four more are left off: Isaiah 13:8, Jeremiah 13:21, Jeremiah 49:24 and Hosea 13:13 ("The sorrows of a travailing woman will come on him"). Leaving them off is right, and the approved file gives the reason: the pains of labor as a picture, not mourning. | Name the four with that reason |

The other verses left off those two pages speak of a land, a gate, a road or the sea that mourns, so the word "someone" already leaves them out.

One smaller point, no change needed: W-divorced and W-divorce name 1 Chronicles 8:8 as the one verse that says wives were sent away. Exodus 18:2 also says that Moses had sent Zipporah away. It is one wife, and the verse does not say that it was a divorce.

## If the three are fixed
The digest will change, so I made the corrected text and read it too. It is `/tmp/reviews/declarations-round3-corrected.yaml`. It differs from the file at HEAD in five lines only: 88, 93, 228, 434 and 440.

- **sha256:** `7955918de6d71d66be6782edfd164c3f086e3797ba370813d68f1abf68224642`
- **Verdict: PASS** at that digest, with nothing open.

The author must still agree with the wording. If it is taken byte for byte, the record can carry this second digest. Any other wording needs a new reading of the lines that change. The register's copies must be written again by the importer.

## Not checked
- I ran no build, gates, lint or importer. I did not read the new lint or the planned record.
- I did not re-rule the passages, which are P02's. The labels on verses that follow the chosen ones come from the approved file, not from this one.
- For verse text I used the WEB text in the base database.
