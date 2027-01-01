# Crisis page declarations: second reader, round 5

- **File:** `docs/rulings/crisis-page-declarations.yaml`
- **Commit read:** a15f11e7144b5f20c2cc052037c9d61eeabb9ba5 (local, not pushed), through `git show`
- **sha256, computed by me:** `c9440bc4d496d1bbe2a86657cf76e9a02fb3b477c28bc7a82836f242d4f2d0f4`
- **Reader:** P01 second reader (agent a881c6dc9c1c6188e), an AI session. Nothing in the repository was changed.

**Verdict: PASS** for the declarations at this digest. No new finding.

## 1. The change
The file I passed in round 4 (db44e06) has the sha256 I named then. The diff from it to this one is one line, 462: the last sentence of `collisions` under W-miscarriage. Nothing else differs.

## 2. The new sentence: true
> Psalm 58:8 and Ecclesiastes 6:3 say "stillborn"; the page of that word shows Ecclesiastes 6:3 and leaves Psalm 58:8 off.

- **The text.** Ecclesiastes 6:3 says "a stillborn child is better than he". Psalm 58:8 says "like the stillborn child". No other verse of the WEB text prints the word.
- **The approved file in force** for both pages is `crisis-pages-2026-12-31-after-audits.json`; the four-searches file does not hold either page. W-stillbirth shows Ecclesiastes 6:3-5 after the chosen passages. It lists Psalms 58:8 under `leftOff`, as "a curse wishing men dead, with a stillborn child as the picture".
- **answers.yaml** at this commit holds the same passages, followers and left-off verses for both pages.
- **The other declarations agree.** W-stillbirth's own note already says "except Job 3:16 and Psalm 58:8". I reread the rest of both entries against the pages, and nothing in them disagrees.
- **The register** carries the same sentence. In all 77 approved records its `collisions` text equals the declarations.

**The old sentence was false, and I missed it.** I read it in rounds 1 to 4 and passed it, although W-stillbirth's note, six lines below, said the opposite. The sweep critic was right.

## 3. The two header lines in harm-register.yaml: true
- **"Kept word for word":** I compared `from` in all 77 approved records with the approved file in force for each page. All 77 are equal, and no other record has a `from`.
- **"Where the two do not add up, the passages hold":** needed, and right. On page C2, for example, `from` says "Page C without Psalm 34:18", but the page also lacks Lamentations 3:21-23. The declarations already say so.

## Not checked
I ran no build, gate, lint or importer. I read nothing else in the commit for this round. Verse text is from the WEB text in the base database.
