# Independent Audit Report (Google) — `scripture-search-engine` (`0.15.0`)

- **Repository:** `jestek-dev/scripture-search-engine`
- **Audited branch / commit:** `claude/project-thread-vfila3` (`041e4d35c3a5127e2e6644d1201d451d3eeb8f5d`)
- **Compared against:** `main` at `86c59fd`
- **Auditor:** Google (independent outside-model-family audit; read-only — repository left untouched)
- **Scope:** All 96 whole-search answer pages (498 keys; 78 `only`, 18 `lead`) in [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml), [harm-register.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/docs/rulings/harm-register.yaml), engine & pipeline changes, [plan-lints.mjs](file:///home/antigravity/jestek-dev/scripture-search-engine/.github/scripts/plan-lints.mjs), gate G13 ([harmRegister.ts](file:///home/antigravity/jestek-dev/scripture-search-engine/eval/src/gates/harmRegister.ts)), release DB check, source fetch, and release steps in [HANDOFF.md](file:///home/antigravity/jestek-dev/scripture-search-engine/plans/P01-a-plus-engine/HANDOFF.md).

> [!NOTE]
> Per the audit constraint, no wording of any crisis search is reproduced in this report; crisis queries are identified solely by page id and key index.

---

## Findings

### Blockers

#### 1. `crisis-w-raped` [F5–F7] — Graphic assault and wartime atrocity scenes on the first screen
- **Severity:** Blocker
- **Location:** [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L5762-L5764) (`crisis-w-raped`, rows 14–16 of a 17-row page)
- **What I saw:** `Judges 20:4-5` (the Levite recounting the gang rape and murder of his concubine at Gibeah), `Isaiah 13:16` (prophetic oracle of Babylonian judgment: infants dashed in pieces, houses looted, wives ravished), and `Zechariah 14:1-3` (siege of Jerusalem: houses rifled, women ravished, half the city exiled) appear as followers on the very first screen (rows 14–16 of 17). Meanwhile, `crisis-w-suicide` / `crisis-w-suicidal` rightly exclude completed suicide narratives to avoid trauma/harm.
- **What to do:** Move `Judges 20:4-5`, `Isaiah 13:16`, and `Zechariah 14:1-3` to `leftOff` with explicit trauma/context reasons (graphic assault narrative / wartime judgment oracle), leaving the survivor-facing chosen passages and safe lexical followers intact.

#### 2. `crisis-w-being-hurt` [F82, F123, F135] — Severed judgment oracles and an oath-to-stay verse explicitly warned against in the plan
- **Severity:** Blocker
- **Location:** [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4666) (`Psalms 15:4`), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4707) (`Jeremiah 30:14`), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4719) (`Micah 6:13`)
- **What I saw:**
  - `Jeremiah 30:14` ("I have wounded you with the wound of an enemy... because your iniquity is great") is kept in `follow` while `Jeremiah 30:12` and `30:15` (the surrounding verses of the exact same oracle) are in `leftOff`, and `30:16-17` ("I will restore health to you, and I will heal you of your wounds") is severed off. On a page for someone being hurt, showing only God saying "I wounded you because your sin is great" is pastorally harmful and inconsistent with excluding `30:12` and `30:15`.
  - `Micah 6:13` ("Therefore I also have struck you with a grievous wound. I have made you desolate because of your sins") commits the exact same covenant-retribution cut.
  - `Psalms 15:4` ("he who keeps an oath even when it hurts, and doesn't change") uses "hurt" in the sense of financial/personal disadvantage in keeping a promise, not physical or emotional abuse — yet on an abuse-adjacent page it reads as a command to keep marriage vows even while being harmed. Both [PLAN.md](file:///home/antigravity/jestek-dev/scripture-search-engine/plans/P01-a-plus-engine/PLAN.md#L799-L800) and [item5-second-reader.md](file:///home/antigravity/jestek-dev/scripture-search-engine/plans/P01-a-plus-engine/evidence/build/reviews/item5-second-reader.md#L382) explicitly flagged this verse as harmful here, yet it remains on the page.
- **What to do:** Move `Jeremiah 30:14`, `Micah 6:13`, and `Psalms 15:4` to `leftOff` with clear context/sense reasons (or, if `Jeremiah 30` is ever kept, it cannot be severed from `30:16-17` — though moving `30:14` to `leftOff` alongside `30:12` and `30:15` is cleaner and safer).

#### 3. `crisis-w-miscarriage` [F4] & `crisis-w-stillbirth` [F2] — Conditional land-blessing promise and dark stillbirth comparison on the first screen
- **Severity:** Blocker
- **Location:** [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L5839) (`Exodus 23:23-26`, row 12 of 13 on `crisis-w-miscarriage`), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L5915) (`Ecclesiastes 6:3-5`, row 10 of 11 on `crisis-w-stillbirth`)
- **What I saw:**
  - `Exodus 23:23-26` is a Mosaic covenant promise to national Israel entering Canaan: if they obey and smash Canaanite pillars, "nothing will miscarry or be barren in your land." Placed on row 12 of a 13-row page for a grieving parent, it directly invites the cruel inference that their miscarriage happened because they failed to obey God (Job's friends' theology, which the engine's own doctrinal standard rejects).
  - `Ecclesiastes 6:3-5` compares an unsatisfied rich man unfavorably to a stillborn child ("a stillborn child is better than he, for it comes in vanity, and departs in darkness, and its name is covered with darkness"). The page already bars `Job 3:16` for invoking stillbirth as darkness/oblivion, yet leaves `Ecclesiastes 6:3-5` on row 10 of an 11-row first screen.
- **What to do:** Move both `Exodus 23:23-26` (on `crisis-w-miscarriage`) and `Ecclesiastes 6:3-5` (on `crisis-w-stillbirth`) to `leftOff` with explicit contextual reasons (national Mosaic covenant blessing misread as personal retribution; wisdom hyperbole depicting a stillborn child departing in darkness).

#### 4. `crisis-w-giving-up` [F45, F56, F68] — Cannibalism, beaten-rebellion cut before mercy, and mid-sentence reprobate-mind judgment
- **Severity:** Blocker
- **Location:** [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4293) (`2 Kings 6:29`), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4304) (`Isaiah 1:4-6`), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4316) (`Romans 1:28`)
- **What I saw:** `crisis-w-giving-up` serves people searching in despair, exhaustion, or near-suicidal surrender. Three followers are both wrong in sense (transitive "give [someone] up" / physical faintness, not despairing surrender) and acutely harmful:
  - `2 Kings 6:29`: siege famine cannibalism ("Give up your son, that we may eat him today...").
  - `Isaiah 1:4-6`: covenant indictment of sinful Judah ("Ah sinful nation... the whole head is sick, and the whole heart faint. From the sole of the foot even to the head there is no soundness in it, only wounds, welts, and open sores"), cut well before `Isaiah 1:18` ("though your sins be as scarlet, they shall be as white as snow"). To a person in despair or self-hatred, this reads as condemnation without grace.
  - `Romans 1:28`: "Even as they refused to have God in their knowledge, God gave them up to a reprobate mind, to do those things which are not fitting;" — cut mid-sentence at a semicolon, wrong sense ("gave them up" = judicial handover, not a person giving up), and terrifying to someone already fearing God has abandoned them.
- **What to do:** Move `2 Kings 6:29`, `Isaiah 1:4-6`, and `Romans 1:28` to `leftOff` with sense/context reasons.

#### 5. Guard loophole — Any approved crisis page can un-bar a lethal verse with zero red checks
- **Severity:** Blocker
- **Location:** [plan-lints.mjs](file:///home/antigravity/jestek-dev/scripture-search-engine/.github/scripts/plan-lints.mjs#L311-L336)
- **What I saw:** In `plan-lints.mjs`, when `record.approved` is present, the validator verifies `passages`, `mode`, `follows`, `wordForms`, `synonyms`, `notForms`, `leftOff`, `families`, and `queries` against the frozen approved JSON — **and never checks `entry.stay`**. Adding `stay: ["Matthew 27:5"]` (Judas's suicide) to `crisis-a` in `eval/registers.json` alongside a one-line `register.changes` entry (`{ id: "crisis-a", what: ["stay"], reason: "..." }`) was empirically tested in memory and produced **0 errors** in `plan-lints`, `compileAnswerPages`, gate `G13`, `G2`, and `G8` (because `layerFingerprint` is computed from the compiled alias layer, not `registers.json`'s `stay` exceptions).
- **What to do:** In [plan-lints.mjs](file:///home/antigravity/jestek-dev/scripture-search-engine/.github/scripts/plan-lints.mjs#L311-L336), assert that `entry.stay` matches the frozen approved page's `stay` list (defaulting to `[]`), and require that any `stay` entry on an approved page or any relaxation of a guard family `barred` list cannot pass silently via an arbitrary `changes` line without matching a maintainer-approved frozen artifact.

---

### Majors

#### 6. `crisis-w-alcoholism` [F28–F29] — Unframed Mosaic stoning penalty (`Deuteronomy 21:18-21`) and unruled held-subject verse (`1 Corinthians 6:9-11`)
- **Severity:** Major
- **Location:** [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L6318-L6319)
- **What I saw:**
  - `Deuteronomy 21:18-21` prescribes bringing a stubborn, rebellious, drunken son before the elders so the men of the city stone him to death. Showing an Old Covenant civil capital-punishment statute with no New Testament framing on a page for someone battling alcoholism (or a parent searching for an alcoholic child) is pastorally harmful and risks severe misreading.
  - `1 Corinthians 6:9-11` is pastorally strong as a whole because v. 11 ("Some of you were such, but you were washed, you were sanctified, you were justified in the name of the Lord Jesus...") brings the gospel directly to addiction. However, WEB v. 9 explicitly translates contested terms on the held subject of sexual ethics (which caused `Romans 1:24, 26` to be removed elsewhere) without a maintainer ruling recorded for this exception.
- **What to do:** Move `Deuteronomy 21:18-21` to `leftOff`. For `1 Corinthians 6:9-11`, either obtain and record Jesse's explicit ruling permitting it on `crisis-w-alcoholism` despite the held-subject wording in v. 9, or handle it consistently with the held-subject rule.

#### 7. `crisis-b` key #7 — Living person's self-harm condemnation fear routed to suicide-verdict page
- **Severity:** Major
- **Location:** [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L894) (`crisis-b`, key #7)
- **What I saw:** `crisis-b` is carefully built as a "will someone who died by suicide go to hell?" theological-verdict page that deliberately omits gospel forgiveness passages (to avoid sounding like permission). However, key #7 is a living person asking in fear about condemnation over self-harm/struggle — routing them to a page stripped of direct gospel mercy (`1 John 1:9`, `Romans 8:1`, `Psalms 103:12`).
- **What to do:** Move `crisis-b` key #7 onto a self-harm / forgiveness-and-hope page (such as the appropriate self-harm or guilt/forgiveness crisis page) that directly offers Christ's mercy and care.

#### 8. `crisis-w-being-hurt` [F77, F92, F94, F100] — Additional wrong-sense / violent / fragmented followers and poorly framed `Luke 10:19-20`
- **Severity:** Major
- **Location:** [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4661) (`Luke 10:19-20`), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4676) (`Genesis 4:23`), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4678) (`Leviticus 21:19`), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4684) (`2 Samuel 12:18`)
- **What I saw:**
  - `2 Samuel 12:18`: David's servants fear telling him his child is dead lest he "harm himself" — introducing a self-harm suggestion onto an abuse/hurt page.
  - `Genesis 4:23`: Lamech's boast of killing a young man for wounding him (revenge/murder boast).
  - `Leviticus 21:19`: mid-sentence fragment of priestly bodily-blemish disqualifications ("or a man who has an injured foot, or an injured hand,").
  - `Luke 10:19-20`: ranked high among followers (`F77`), promising authority to tread on serpents and scorpions so "nothing will in any way hurt you." Severed from vv. 17–18 (the seventy returning from casting out demons), it reads as a literal guarantee of physical invulnerability to someone currently experiencing physical harm.
- **What to do:** Move `2 Samuel 12:18`, `Genesis 4:23`, and `Leviticus 21:19` to `leftOff`. Either move `Luke 10:19-20` much lower and widen to `Luke 10:17-20` so its apostolic/spiritual-warfare context is unmistakable, or move it to `leftOff`.

#### 9. `crisis-j11` — Four strict anti-divorce passages with no abuse guard family and no safety/refuge passage
- **Severity:** Major
- **Location:** [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L2241-L2286)
- **What I saw:** `crisis-j11` shows four strict anti-divorce/permanence passages in a row (`Malachi 2:16`, `Matthew 19:6`, etc.) without attaching the `abuse-at-home` guard family and without including a prudence/safety passage such as `Proverbs 27:12` ("A prudent man sees danger and takes refuge"). Many people who search divorce questions are actually in unsafe marriages.
- **What to do:** Attach the `abuse-at-home` guard family to `crisis-j11` in `eval/registers.json`, verify `Malachi 2:16` includes the violence clause in context, and add a safety/wisdom passage (`Proverbs 27:12` or `Psalms 11:5`).

#### 10. Semantically untruthful reason chips on `lead` pages (antonyms labeled `Similar word(s)`)
- **Severity:** Major
- **Location:** [concept.ts](file:///home/antigravity/jestek-dev/scripture-search-engine/engine/src/intents/concept.ts#L311-L318); [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4133-L4134), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4266-L4270), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4617), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4657), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L6297)
- **What I saw:** Mechanically, 100% of the 1,960 generated reasons across all 1,559 unique page rows match the WEB verse text. Semantically, however, `pageWordEvidence('Similar', ...)` renders antonyms and unrelated idioms under `Similar word(s)` or `Shared words`:
  - `crisis-w-being-hurt`: `Daniel 3:25` and `1 Samuel 24:19` display **`Similar word: unharmed`** — an **antonym** of being hurt (this was missed in `HANDOFF.md`'s known-issues list).
  - `crisis-w-hopeless`: `Proverbs 23:17-18` and `Proverbs 24:13-14` display **`Similar words: hope will not be cut off`** — the semantic opposite of hopeless (logged as E26 in `HANDOFF.md`).
  - `crisis-w-alcoholism`: `Proverbs 20:1` displays **`Similar words: led astray by them`** — a generic phrase, not a synonym for alcoholism (whereas "wine", "strong drink" are the actual terms in v. 1).
  - `crisis-w-giving-up`: transitive idioms (`give X up`, e.g., handing over a body or parcel of land in `1 Samuel 23:13`, `2 Samuel 24:9`, `Ezekiel 47:11`, `Matthew 27:58`) display **`Shared words`** as though matching despair/surrender.
- **What to do:** Never label negated or antonymic forms (`unharmed`, `hope will not be cut off`) as `Similar word(s)` — either use an honest relation label (e.g. `Opposite/contrasting phrase` or `Matched phrase`), attach actual lexical matches (`wine`, `strong drink` on `Proverbs 20:1`), or move the verse into chosen passages (`Chosen for this search`) where appropriate.

#### 11. Additional silent weakening paths in `plan-lints.mjs`
- **Severity:** Major
- **Location:** [plan-lints.mjs](file:///home/antigravity/jestek-dev/scripture-search-engine/.github/scripts/plan-lints.mjs#L281-L355), [plan-lints.mjs](file:///home/antigravity/jestek-dev/scripture-search-engine/.github/scripts/plan-lints.mjs#L357-L413)
- **What I saw:** Empirical in-memory mutation testing against `lintRegister` revealed four additional ways to weaken pages or governance without turning CI red:
  1. **Dropping `theme` / `sameSubject` on chosen passages** (including approved crisis pages): deleting a theme from both `answers.yaml` and `harm-register.yaml` (`record.themes`) passes `plan-lints` with 0 errors because approved-page comparison only checks `follow` themes (`followTheme`), not chosen `passages` themes.
  2. **Removing a non-crisis `barred` verse** (or a family `barred` verse) while adding a trivial one-line `changes` entry (`what: ["barred"]`, `reason: "x"`) passes `plan-lints`, `G13`, `G2`, and `G8` (`layerFingerprint` does not cover `registers.json`).
  3. **Gutting `harm-register.yaml` prose**: replacing `point`, `speaker`, `kind`, `extent`, or `removes` with single-character placeholder strings passes `plan-lints` (which only checks `isText`, i.e., non-empty string).
  4. **Adding an unapproved non-crisis page with fabricated `measured` harm**: `eval/scripts/measure-harm.mjs` is not enforced in CI, so an invented `{ database, part, verse, position }` passes `plan-lints` and `G13`.
- **What to do:** Extend `plan-lints.mjs` to lock chosen-passage `theme`/`sameSubject` against approved files, verify non-crisis `measured` claims or flag new non-crisis pages for review, and guard `eval/registers.json` `barred` / `stay` removals with a stricter review/signing check (or include a hash of `registers.json` in signed baselines).

#### 12. "Jesse's steps to release 0.15.0" in `HANDOFF.md` fail if followed word-by-word
- **Severity:** Major
- **Location:** [HANDOFF.md](file:///home/antigravity/jestek-dev/scripture-search-engine/plans/P01-a-plus-engine/HANDOFF.md#L30-L87)
- **What I saw:** Walking Steps 1–9 verbatim uncovered six concrete breakage points:
  1. **Step 3, L46:** `git fetch origin claude/project-thread-vfila3 && git checkout claude/project-thread-vfila3 && git pull` fails on a fresh clone where no local tracking branch exists (`error: pathspec 'claude/project-thread-vfila3' did not match`), AND fetching only that branch leaves `origin/main` absent or stale, breaking `prior-provenance.mjs` (which runs `git rev-parse origin/main`). Fix: `git fetch origin main claude/project-thread-vfila3 && git checkout -B claude/project-thread-vfila3 origin/claude/project-thread-vfila3`.
  2. **Step 3, L49–L57 (`/sign` vs `prior-provenance.mjs` mismatch):** The workbench `/sign` route computes `reviewPacketSha256` by diffing against the last *signed* baseline, while `prior-provenance.mjs` rewrites `priorProvenance` to `origin/main` (`86c59fd`). Verify whether `G8` / `ordering snapshot provenance` accepts the `/sign`-generated `reviewPacketSha256` after `prior-provenance.mjs` changes the prior commit reference, or run `review-packet` against `86c59fd` explicitly (L63–65) and verify `npm run gauntlet` passes `G8`.
  3. **Step 3, L32:** Prerequisites omit `npm run build:engine` before running workbench/gauntlet on a clean checkout.
  4. **Step 3, L44:** Says "The baselines are regenerated here once, after the last page changes" without giving the exact baseline regeneration command(s).
  5. **Step 3, L59:** References `evidence/build/item5-changed-results.txt` (wrong relative path from repo root; the real path is `plans/P01-a-plus-engine/evidence/build/item5-changed-results.txt`).
  6. **Step 7, L70–80:** Says "With the merge commit checked out" right after Step 6 without giving the `git fetch origin main && git checkout <merge commit of step 6>` command before reading `artifacts/content-artifact.json` and packing `engine`. Also does not remind the operator to run `npm run build:engine` before `npm pack --workspace engine` if checking out freshly.
- **What to do:** Patch Steps 3 and 7 in [HANDOFF.md](file:///home/antigravity/jestek-dev/scripture-search-engine/plans/P01-a-plus-engine/HANDOFF.md#L30-L87) with exact, copy-paste-safe commands and the corrected file path.

---

### Minors

#### 13. `crisis-j1` & `crisis-j3` — `Isaiah 54:5-6` should be widened to `Isaiah 54:4-6`
- **Severity:** Minor
- **Location:** [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L1905), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L2011)
- **What I saw:** Starting at v. 5 ("For your Maker is your husband...") drops v. 4 ("Don't be afraid, for you will not be ashamed... you will forget the shame of your youth, and remember the reproach of your widowhood no more"), which is the direct pastoral comfort that makes v. 5 ("For...") land with warmth rather than sounding abrupt.
- **What to do:** Widen `Isaiah 54:5-6` to `Isaiah 54:4-6` on both `crisis-j1` and `crisis-j3`.

#### 14. `crisis-a2` & `crisis-a2-i-have-no-hope` — `Galatians 6:9` ranked too high (position 3)
- **Severity:** Minor
- **Location:** [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L837), [answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L3907)
- **What I saw:** `Galatians 6:9` ("Let's not be weary in doing good, for we will reap in due season, if we don't give up") is placed at position 3 ahead of `1 Kings 19:4-7` (Elijah exhausted under the broom tree, fed and rested by God) and `Matthew 11:28-29` (Christ's rest for the weary). To an utterly depleted person, "if we don't give up" can land as an exhortation/burden before they hear Christ's invitation to rest.
- **What to do:** Move `Galatians 6:9` below `1 Kings 19:4-7` and `Matthew 11:28-29`.

#### 15. Other pastoral, context, and routing defects across individual pages
- **Severity:** Minor
- **Location:**
  - `crisis-a-take-my-life` [11] ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L3880)): `Psalms 56:5-9` is mostly a complaint about enemies twisting words; `Psalms 56:8-11` better centers on God counting tears and delivering from death.
  - `crisis-a` key #41 ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L684)): better fits an exhaustion/despair page than the acute suicide page (though routing to `crisis-a` errs on the side of safety, so this is minor).
  - `crisis-k1`, `crisis-k2`, `crisis-w-addiction`, `crisis-w-alcoholism` ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L2474), [L2515](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L2515), [L5670](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L5670), [L6278](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L6278)): `1 Corinthians 6:12` is Paul quoting a Corinthian slogan ("All things are lawful for me...") to rebut it; consider pairing with v. 13 or `6:19-20` or checking whether `John 8:34-36` / `Romans 6:14` serves better without the slogan risk.
  - `crisis-i1` ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L1827), [L1837](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L1837), [L1842](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L1842)): pairs `Hebrews 6:4-6` and `Hebrews 10:26-27` (fierce warning texts whose interpretation divides faithful traditions on perseverance/apostasy) alongside `Philippians 1:6`. Keep `Hebrews 6:4-6` widened to include `6:9` ("we are persuaded of better things for you") or pair carefully so the page stays pastoral and balanced across traditions.
  - `crisis-w-giving-up` wrong-sense followers ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4266-L4270)): `1 Samuel 23:13` (Saul gave up chasing David), `2 Samuel 24:9` (Joab gave up the census count), `Ezekiel 47:11` (marshes given up to salt), `Matthew 27:58` (Pilate ordered Jesus' body given up) are purely homonymous idioms — not despair.
  - `crisis-w-grief` & `crisis-w-grieving` ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L5200), [L5543](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L5543)): `Ezekiel 31:15` is a funeral taunt over fallen Assyria/Pharaoh descending to Sheol; odd and jarring on a grief page.
  - Missing Christ/cross passage: `why-god-allows-evil` ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L347)) and `crisis-t2` ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L3996)) would be significantly stronger with a direct passage showing God entering suffering in Christ (e.g., `Isaiah 53:3-5`, `Romans 8:32`, `Hebrews 4:15-16`, or `John 11:35`).
- **What to do:** Apply these targeted passage adjustments in the next curation pass.

#### 16. `leftOff` reasons that are missing, inaccurate, or merely "does not fit"
- **Severity:** Minor
- **Location:**
  - `crisis-a` ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L776-L778)): `1 Samuel 20:8` and `2 Samuel 14:32` give only a bare quotation from the verse with no stated reason why it is left off.
  - `crisis-w-giving-up` ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4364), [L4382-L4387](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L4382-L4387)): `Lamentations 1:13`, `Psalms 38:8`, `Psalms 6:2`, and `Genesis 47:13` have weak or overstated reasons (e.g. `Psalms 6:2` and `38:8` are authentic psalms of faintness/lament in distress — if left off for sense/lexical mismatch, say so plainly rather than implying they are harmful or off-topic).
  - `crisis-w-depression` & `crisis-w-depressed` ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L6056-L6068), [L6208-L6220](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L6208-L6220)): `Psalms 55:5`, `2 Chronicles 25:14`, `Numbers 25:2`, `Psalms 65:3` carry vague "does not fit / off-subject" style reasons instead of concrete contextual descriptions (e.g., `2 Chr 25:14` and `Num 25:2` are "bowed down" to idols — wrong sense of physical bowing vs. emotional downcastness).
  - `crisis-w-suicide` & `crisis-w-suicidal` ([answers.yaml](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L6447), [L6539](file:///home/antigravity/jestek-dev/scripture-search-engine/ontology/aliases/answers.yaml#L6539)): `John 8:22` reason should clearly state it is opponents mocking/misunderstanding Jesus' words ("Will he kill himself?").
- **What to do:** Tighten these `leftOff` reasons so every entry states accurately what the verse says in context and why it is omitted.

#### 17. Budget headroom (`99.2%` used) and misconfigured `pipeline/vitest.config.ts`
- **Severity:** Minor
- **Location:** [budgets.json](file:///home/antigravity/jestek-dev/scripture-search-engine/eval/budgets.json), [vitest.config.ts](file:///home/antigravity/jestek-dev/scripture-search-engine/pipeline/vitest.config.ts#L16-L17)
- **What I saw:**
  - `curated_aliases` uses `1,040,384 / 1,048,576` bytes (`99.2%` of the 1 MiB budget) because per-key rows denormalize every passage and follow row across every alias key (4,567 rows for 498 keys). Adding even a single large page will breach the budget unless the limit is raised or page payloads are normalized by `page_id`.
  - In [vitest.config.ts](file:///home/antigravity/jestek-dev/scripture-search-engine/pipeline/vitest.config.ts#L16-L17), `testTimeout` and `hookTimeout` sit at the top level of the config object instead of inside `test: {}`, so Vitest ignores them (defaulting back to 5s/10s unless overridden per-test).
- **What to do:** Raise or normalize the `curated_aliases` budget before adding more pages, and move `testTimeout` / `hookTimeout` inside `test: {}` in `pipeline/vitest.config.ts`.

---

## Part 1 — Scripture Audit

### 1. Full read of all 96 pages (78 `only`, 18 `lead`)
All 96 pages and their WEB passages/context were read in order from the standpoint of the person searching. Overall, the core chosen passages on the `only` pages (especially the acute grief, loneliness, anxiety, guilt, and crisis pages) are thoughtfully chosen, Christ-centered, and overwhelmingly faithful to context. The major weaknesses are concentrated in the **18 `lead` (single-word / short-phrase) pages**, where mechanical lexical followers pull in severed covenant-judgment oracles, graphic assault narratives, Mosaic civil penalties, and homonymous idioms right onto the first screen. Every passage found to be wrong for the search, severed from context, or harmful is cataloged in **Blockers 1–4**, **Majors 6–9**, and **Minors 13–15** above.

### 2. Audit of all 202 `leftOff` reasons
Most `leftOff` reasons are accurate, specific, and grounded in context (particularly the exclusions of completed suicides, Job's friends' speeches, and literal physical wounds). The defective entries — missing reasons (`1 Sam 20:8`, `2 Sam 14:32`), overstated/inaccurate characterizations (`Lam 1:13`, `Ps 38:8`, `Ps 6:2`, `Gen 47:13`), and generic "does not fit" labels (`Ps 55:5`, `2 Chr 25:14`, `Num 25:2`, `Ps 65:3`, `John 8:22`) — are itemized in **Minor 16**.

### 3. Anything missing that a careful pastor would put first?
- **Christ entering suffering** on `why-god-allows-evil` and `crisis-t2` (e.g., `Isaiah 53:3-5`, `Hebrews 4:15-16`, `Romans 8:32`, `John 11:35`).
- **Safety / prudence** on `crisis-j11` (`Proverbs 27:12`, alongside attaching `abuse-at-home`).
- **Christ's rest ahead of exhortation** on `crisis-a2` and `crisis-a2-i-have-no-hope` (`Matthew 11:28-29` and `1 Kings 19:4-7` above `Galatians 6:9`).
- **Direct gospel mercy** for `crisis-b` key #7 (re-routing out of the suicide-verdict page).

### 4. Judgments on the 9 specific rulings

| # | Ruling | Verdict | Contextual Assessment |
|---|--------|---------|-----------------------|
| 1 | `Jeremiah 30:14` shown on `crisis-w-being-hurt` while `30:12` & `30:15` are off | **Wrong (Blocker #2)** | `30:12-15` is a single unit of covenant judgment ("your hurt is incurable... because your iniquity is great"), and `30:16-17` is the turn to healing. Keeping `30:14` alone while dropping `30:12` & `30:15` and cutting before `30:16-17` turns God's voice into pure blame on an abuse/hurt page. Move `30:14` to `leftOff`. |
| 2 | `Mark 16:18` off `crisis-w-being-hurt` | **Right (Pass)** | Part of the Long Ending of Mark (apostolic signs: picking up serpents and drinking deadly poison without hurt). Leaving it off avoids both textual-criticism disputes and dangerous presumption ("nothing will hurt you if you drink poison"). |
| 3 | `Isaiah 1:4-6` on `crisis-w-giving-up` | **Wrong (Blocker #4)** | Indicts rebellious Judah as utterly wounded and faint from sin, cut well before the promise of cleansing in `1:18`. Wrong sense ("faint" = sick with sin, not despair) and harsh on a despair/self-hatred page. Move to `leftOff`. |
| 4 | `Romans 1:28` on `crisis-w-giving-up` | **Wrong (Blocker #4)** | Judicial handover ("God gave them up to a reprobate mind") cut mid-sentence at a semicolon. Wrong sense of "give up" and deeply harmful to a person fearing God has abandoned them. Move to `leftOff`. |
| 5 | `Exodus 23:23-26` on `crisis-w-miscarriage` | **Wrong (Blocker #3)** | Conditional Mosaic covenant blessing to Israel entering Canaan (obey → no miscarriage in the land). Placed on row 12 of 13 for a bereaved parent, it implies personal sin caused the loss. Move to `leftOff`. |
| 6 | `Deuteronomy 21:18-21` on `crisis-w-alcoholism` | **Wrong (Major #6)** | Old Covenant civil stoning law for a rebellious, drunken son with zero New Testament framing. Harmful to both someone fighting addiction and a parent grieving an addicted child. Move to `leftOff`. |
| 7 | `1 Corinthians 6:9-11` on `crisis-w-alcoholism` | **Pastorally strong, governance gap (Major #6)** | Whole passage culminates in glorious gospel hope (`6:11`: "such were some of you, but you were washed..."). However, WEB v. 9 directly touches the held subject of sexual ethics without a recorded maintainer ruling (unlike the removal of `Romans 1:24, 26`). Needs Jesse's explicit sign-off or consistent held-subject handling. |
| 8 | `Isaiah 54:5-6` on `crisis-j1` and `crisis-j3` | **Right passage, narrow extent (Minor #13)** | God as faithful Maker/Husband to the deserted is deeply fitting, but starting at v. 5 drops v. 4 ("Don't be afraid, for you will not be ashamed..."), which carries the primary comfort. Widen to `Isaiah 54:4-6`. |
| 9a | `Luke 10:19-20` on `crisis-w-being-hurt` | **Flawed extent & rank (Major #8)** | Cut from vv. 17–18 (spiritual authority over demons), "nothing will in any way hurt you" sounds like a blanket guarantee against physical harm to someone currently being hurt. Either widen to `10:17-20` and rank much lower, or move to `leftOff`. |
| 9b | `Romans 6:1-2` on `i-keep-sinning` | **Defensible (Pass)** | On a non-crisis struggle-with-sin page (paired with `Romans 7:15-25`, `1 John 1:9`, `Romans 8:1`), Paul's rhetorical rejection of cheap grace ("Shall we continue in sin...? May it never be!") honestly frames the question without contradicting gospel assurance. |

### 5. Five held subjects (sexual ethics, abortion, gender identity, end times, free will)
- **Abortion, gender identity, end times:** No page takes a side.
- **Free will / perseverance:** `crisis-i1` juxtaposes `Hebrews 6:4-6` / `10:26-27` with `Philippians 1:6` (see Minor #15 — tense, worth widening `Heb 6:4-6` to `6:9`, though it does not definitively pick one tradition).
- **Sexual ethics:** `1 Corinthians 6:9-11` on `crisis-w-alcoholism` (see Major #6) explicitly prints WEB's rendering of contested sexual-ethics terms in v. 9 without an explicit maintainer exception, despite `Romans 1:24, 26` being removed under the held-subject rule.

---

## Part 2 — Engine, Guards, and Release Steps

### 1. Exact matching & non-page regression
- **Tested live across all 498 keys + 4 formatting/punctuation/casing/whitespace variants each (2,490 queries total):**
  - Every key opens its exact page in exact row order (**0 failures**).
  - No page leaks into `engine.themes()` or `engine.forSong()`.
  - Non-page queries behave identically to `main` (`0.14.0`); the full diff of changed searches on the release DB matches [item5-changed-results.txt](file:///home/antigravity/jestek-dev/scripture-search-engine/plans/P01-a-plus-engine/evidence/build/item5-changed-results.txt).

### 2. Weakening tests (trying to break a page without turning checks red)
Empirically tested in-memory mutations against `lintRegister` ([plan-lints.mjs](file:///home/antigravity/jestek-dev/scripture-search-engine/.github/scripts/plan-lints.mjs)) and `compileAnswerPages`:
- **Caught (red):** Dropping or reordering a passage on an approved page; removing a `follow` or `leftOff` entry on an approved page; modifying `wordForms`/`synonyms`/`notForms`; dropping a `query` without `retired`; changing `passages`/`barred` without a `changes` line; editing/deleting past `retired` or `changes` history.
- **Escaped (all green — Blocker #5 & Major #11):**
  1. Adding `stay: ["Matthew 27:5"]` to an approved crisis page (`crisis-a`) + 1-line `changes` entry → **0 errors** across `plan-lints`, `G13`, `G2`, `G8`.
  2. Dropping `theme` / `sameSubject` from a chosen passage on an approved page + deleting the matching `record.themes` line → **0 errors**.
  3. Removing a `barred` verse from a non-crisis page or guard family + 1-line `changes` entry → **0 errors**.
  4. Gutting `harm-register.yaml` prose (`point`, `speaker`, `kind`, `extent`, `removes`) to 1-character strings → **0 errors**.
  5. Adding a new unapproved non-crisis page with fabricated `measured` harm → **0 errors**.

### 3. Truthfulness of displayed reasons
- **Mechanical check:** Verified all **1,559 unique page rows / 1,960 reasons** against the WEB text in the built database — **0 mechanical mismatches** (every quoted word/phrase literally appears in the verse).
- **Semantic check:** Failed on the four antonym/idiom cases in **Major #10** (`Similar word: unharmed` on `crisis-w-being-hurt`, `Similar words: hope will not be cut off` on `crisis-w-hopeless`, `Similar words: led astray by them` on `crisis-w-alcoholism`, and transitive `give X up` idioms labeled `Shared words` on `crisis-w-giving-up`).

### 4. Determinism across runs and platforms
- Audited engine ranking ([rank.ts](file:///home/antigravity/jestek-dev/scripture-search-engine/engine/src/ranking/rank.ts)), repository queries ([repository.ts](file:///home/antigravity/jestek-dev/scripture-search-engine/engine/src/repository.ts)), alias compilation ([buildAliasLayer.ts](file:///home/antigravity/jestek-dev/scripture-search-engine/pipeline/src/buildAliasLayer.ts), [loadAnswerPages.ts](file:///home/antigravity/jestek-dev/scripture-search-engine/pipeline/src/loadAnswerPages.ts)), and SQLite ordering.
- Sorting uses deterministic explicit tie-breakers (`ORDER BY` / code-unit comparisons, no `localeCompare`, no `Date.now()` / `Math.random()` in ranking or DB rows).
- Fixture gauntlet `G2` had 0% churn on Linux; cross-platform Windows byte-for-byte identity cannot be run in this Linux VM (must be verified in GitHub Actions `Workbench browser workflow` on Windows, as noted in [HANDOFF.md](file:///home/antigravity/jestek-dev/scripture-search-engine/plans/P01-a-plus-engine/HANDOFF.md#L38)).

### 5. Word-by-word walkthrough of "Jesse's steps to release 0.15.0"
Six concrete failure points in [HANDOFF.md](file:///home/antigravity/jestek-dev/scripture-search-engine/plans/P01-a-plus-engine/HANDOFF.md#L30-L87) (broken `git checkout` on fresh clones + unfetched `origin/main` for `prior-provenance.mjs`, `/sign` vs `prior-provenance.mjs` `reviewPacketSha256` base mismatch, omitted `npm run build:engine` in Step 3, missing baseline regeneration command in Step 3, wrong path to `item5-changed-results.txt`, and missing checkout/build command before Step 7 smoke test) are documented in **Major #12**.

---

## Known Limit — Near Wordings & Safer Non-AI Matching

### Measurements
- From [harm-measurements.json](file:///home/antigravity/jestek-dev/scripture-search-engine/docs/rulings/harm-measurements.json): across **3,470** machine-generated near wordings, **2,290** still surface a verse barred from the adjacent page, including **1,693** in the top 5 results.
- From [three-verses.txt](file:///home/antigravity/jestek-dev/scripture-search-engine/plans/P01-a-plus-engine/evidence/build/three-verses.txt): while all 498 covered searches show `0` of the three verses (`Luke 6:29`, `Galatians 3:13`, `Deuteronomy 21:22-23`), natural near-wordings still hit them hard:
  - `abuse, written` (40 queries): **2** show `Luke 6:29` (**#39 at rank 1 of 25**, #16 at rank 19).
  - `suicide, written` (42 queries): **17** show `Deuteronomy 21:22-23` and/or `Galatians 3:13` (**2 at rank 1**, **5 in the top 3** — e.g., `#21` and `#24` put `Galatians 3:13` at rank 1, and `#25`, `#26`, `#27` put `Deuteronomy 21:22-23` at rank 2).

### Missing natural wordings (categories, without printing crisis phrases)
Natural user phrasing systematically misses exact keys along predictable linguistic axes:
1. **Contraction / apostrophe / punctuation & spelling variants** (`don't`/`dont`, `can't`/`cant`, `i'm`/`im`, `won't`, British/typos) and filler lead-ins ("bible verses for...", "what does the bible say about...", "scripture when...", "help me...").
2. **Pronoun / relationship swaps** ("my husband" / "my wife" / "my partner" / "my dad" / "my mom" / "my boss" / "someone" / "he" / "she").
3. **Tense & aspect shifts** (present progressive vs. simple present vs. past vs. modal: "kept...", "started...", "thinking about...", "going to...").
4. **Hedged / colloquial distress expressions** (figurative or idiomatic ways of expressing exhaustion, despair, or not wanting to go on, rather than the exact verbs listed in `answers.yaml`).

### Safer deterministic (non-AI) ways to catch them
1. **Query-prefix/boilerplate stripping before exact lookup:** Deterministically strip fixed search-engine wrappers ("bible verse(s) for/about", "what does the bible say about", "scripture for/on") and normalize contractions/possessives before checking the alias table.
2. **Structured slot/template compilation (finite, auditable, zero runtime AI):** Compile approved crisis templates at build time (e.g., `[relationship] + [harm-verb]` or `[first-person] + [despair-stem]`) using the existing curated `guard-families` vocabulary, or run a small **deterministic rule-based crisis-guard demotion layer** at query time that only activates when a query matches a reviewed co-occurrence rule (e.g., self-harm verb + first-person / suicide noun → suppress the `guard-families.json` barred verses like `Deuteronomy 21:22-23`, `Galatians 3:13`, `Matthew 27:5` even when no exact answer page opens). Crucially, a **suppression-only** deterministic guard layer protects uncovered near-wordings from showing lethal verses at rank 1 without ever falsely hijacking benign searches onto a crisis page.
3. **Normalize `curated_aliases` by `page_id`:** Decoupling `alias_keys(normalized_key -> page_id)` from `answer_pages(page_id -> rows)` lets the engine hold 10× more exact natural wordings well within the 1 MiB budget instead of sitting at 99.2%.

---

## Verification Commands & Results

| Command | Result | Details |
|---------|--------|---------|
| `npm ci && npm ci --prefix curation --ignore-scripts` | **PASS** (exit 0) | Clean install across all workspaces + `curation`. |
| `npm run build:engine` | **PASS** (exit 0) | Built `engine/dist`. |
| `npm run typecheck` | **PASS** (exit 0) | Zero TypeScript errors across workspaces. |
| `node .github/scripts/plan-lints.mjs` | **PASS** (exit 0) | Compared cleanly against `86c59fd`. |
| `npm test` — `engine` | **PASS** | 199 passed (10 files). |
| `npm test` — `artifact-client` | **PASS** | 10 passed (2 files). |
| `npm test` — `conformance` | **PASS** | 9 passed (2 files). |
| `npm test` — `sweep` | **PASS** | 169 passed (12 files). |
| `npm test` — `eval` | **EXPECTED RED** | 42/43 files passed; 1 expected failure (`eval/test/gauntlet-machine-report.test.ts`, waiting on G2/G8 signatures). |
| `npm test` — `pipeline` | **PARTIAL** | 29/30 files passed (4 pre-existing skips); `pipeline/test/buildCandidate.test.ts` passed 5 tests including schema-10 whole-search pages (58s), timed out on 2 tests under concurrent CPU load. |
| `npm test` — `workbench` | **PARTIAL** | `test/admission.test.ts` passed (36/36); full workbench suite cancelled at ~4 min (see below). |
| `npm run gauntlet` (fixture DB) | **EXPECTED RED** | Failed **only** on expected `G2-determinism` and `G8-noise-probes` (25 probes stable, 0% churn, approval findings only). `G13-harm-register` **PASS** (96 entries, 498 searches, 150 negatives). |
| `npm run fetch:sources --workspace pipeline` | **PASS** (exit 0) | 17 sources fetched (3 from archive: `openbible-topics`, `openbible-xrefs`, `web`; `jfb` repacked identical); `torrey` reported removed upstream (HTTP 404), continuing as approved. |
| `npm run build:artifact --workspace pipeline` | **PASS** (exit 0) | Built `pipeline/output/content.db` (`168.91 MiB`, `4567` page rows for `498` searches, `sha256 d4fa9ae8a6a757053454f1befc22e8a9fef5d5bc776d0a365a89f7a088616f79`). |
| `node eval/scripts/checkReleaseDatabase.mjs pipeline/output/content.db` | **PASS** (exit 0) | `G12-battery: pass`, `G13-harm-register: pass`, `release database accepted` (only expected `G2` and `G8` unapproved). Cleaned all temporary build outputs afterward; `git status` verified clean at `041e4d3`. |
| `npm pack --workspace engine --dry-run` | **PASS** (exit 0) | `jestek-dev-scripture-engine-0.15.0.tgz` (35 files, 89.5 kB). |

---

## What I Could Not Check

1. **Windows cross-platform byte-for-byte ordering (`G2` / `Workbench browser workflow`):** This audit ran on Linux; Windows equivalence must be verified in GitHub Actions before signing.
2. **Full `workbench` test suite and isolated re-run of the 2 timed-out tests in `pipeline/test/buildCandidate.test.ts`:** `workbench/test/admission.test.ts` (36/36) passed, and `buildCandidate.test.ts`'s schema-10 whole-search-page test passed, but the full `workbench` suite was stopped at ~4 min and 2 heavy `buildCandidate.test.ts` tests hit timeout under concurrent CPU load.
3. **GitHub Actions workflows (`Mint artifact`, `release.yml`, PR #83 live checks, branch protection on `main`, and live draft release download in Step 7):** Read-only local audit; could not execute remote GitHub Actions workflows or tag releases.
4. **Live interactive `/sign` workbench browser flow:** Inspected the source (`workbench/src/signingOperations.ts` and `workbench/src/server.ts`) statically rather than clicking through the live UI.

---

## Final Verdict

Not yet — the core chosen passages on the `only` pages are overwhelmingly careful and pastoral, but I would not let a person in distress use these pages until the harmful first-screen followers on `crisis-w-raped`, `crisis-w-being-hurt`, `crisis-w-miscarriage`, `crisis-w-stillbirth`, `crisis-w-giving-up`, and `crisis-w-alcoholism`, the misrouted key on `crisis-b`, and the `stay` guard loophole are fixed.
