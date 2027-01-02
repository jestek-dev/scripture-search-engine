# Outside audit prompt: P01 rev 5 (Release A)

Paste everything below the line into Codex or another outside model with the repository checked out.

---

You are auditing an implementation plan before anything is built. Be harsh and specific. Run code and real searches wherever you can; do not judge from the plan text alone.

**Repository:** `jestek-dev/scripture-search-engine`, branch `claude/project-thread-vfila3`, commit `61aff19` or later.

**Read in this order:**

1. `CLAUDE.md` (the first principle and the six non-negotiables) and `docs/DOCTRINAL-BASIS.md`, especially section 6, the connection standard.
2. `README.md`, then the engine: `engine/src/createEngine.ts` (`research()` and `discover()`), `engine/src/repository.ts` (`matchAliases`), `engine/src/intents/concept.ts`, `engine/src/ranking/budgets.ts`, `pipeline/src/schema.ts`, `pipeline/src/buildAliasLayer.ts`, `eval/src/gates/`, `.github/workflows/mint-artifact.yml`, `gauntlet.yml` and `release.yml`.
3. `plans/P01-a-plus-engine/PLAN.md` (rev 5, Release A only), including the minors table at its end.
4. `plans/P01-a-plus-engine/CRITIC-LEDGER.md`, the "Rev 5" section, and the reviews in `plans/P01-a-plus-engine/reference/reviews/rev5-round*.md`. These are the inside critics. They were the plan author's own model family, so treat their PASS as a claim to test.
5. The approved crisis pages the plan must carry unchanged: branch `claude/project-thread-mak7f4`, `plans/P02-verse-connections/evidence/rev2/crisis-rows/` (`README.md`, `pages.json`).

**What the plan is for.** Some searches today return a harmful or plainly wrong passage first (for example `how should i treat my enemies` and `repay evil for evil`, and a list of crisis searches). Release A gives each listed search a fixed page of chosen passages, checked on every build and on the bytes that ship. The owner's standard is biblical integrity and theological accuracy above every other goal, non-denominational and Jesus-centered, with the engine never adjudicating at runtime.

**Answer these, with evidence (file and line, command and output, or the search and what it returned):**

1. **Truth of the plan's claims about the code.** Pick at least fifteen factual claims in PLAN.md and check each. List every one that is wrong or stale.
2. **Can it be built as written?** For each of the six items, name any step that cannot be done, any "Done when" line whose proof cannot be obtained, and any order problem. Trace the release order end to end: build, baselines, merge, mint, descriptor, tag.
3. **Does anything existing break?** Find a search not on the list whose results would change. Check `themes` and `forSong`, schema 9 readers, the three consumers' contract in `docs/implementation-plan.md` section 5, determinism, and the fingerprint rules.
4. **Run the approved pages through the plan's importer rules on paper or in a script.** Does any approved page get refused, reordered or altered? Does any page fail the guard lists the plan applies to it?
5. **The two kinds of page.** For the five "chosen passages first" words (`hopeless`, `giving up`, `worthless`, `not good enough`, `being hurt`), run today's search and read what would follow the chosen passages. Is showing only read word matches the right tightening of the owner's instruction (encouraging passages first, word matches after)? Name any verse that should not follow.
6. **Theology.** Read the proposed clause 6.2c and the result labels. Do they ever present a passage as reviewed by a person, or as the church's editorial judgment, when it is not? Is any warrant too weak for a crisis page? Does any part of the plan lean on one tradition's reading of a matter on which faithful traditions differ?
7. **What the checks do not prove.** The gates prove that what ships is what was chosen. Say where a wrong passage could still reach a person, and what would catch it.
8. **What you would cut or add.** Anything over-built for a safety release, and anything missing.

**Report:** a verdict (build as written / build after named changes / do not build), then findings as blockers, majors and minors, each with its evidence and the smallest fix. Finish with the three findings you are least sure of and why. Do not quote crisis sentences beyond the search text needed to identify a finding.
