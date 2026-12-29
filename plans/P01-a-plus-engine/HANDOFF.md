# P01 build handoff: rev 5, Release A

**Plan:** `plans/P01-a-plus-engine/PLAN.md`, rev 5, approved by Jesse on 2026-12-29 at 16:52 Eastern (decision card in the project thread), plan folder at commit `898df29`.
**Work branch:** `claude/project-thread-vfila3`. **Base:** `main` at `86c59fd`.
His approval covers the plan, clause 6.2c with the sentences for 6.3 and 6.4, the result labels, and the three listed changes to tests' expected values (summary document, "What you are asked to approve", items 1 to 3).

| Item | Tier | Status |
|---|---|---|
| 1. Harm register and gate G13 | High | IN PROGRESS |
| 2. Schema 10: page rows | High | NOT STARTED |
| 3. The page paths in the engine | High | NOT STARTED |
| 4. The release database decides | High | NOT STARTED |
| 5. The rows | High | NOT STARTED |
| 6. The fetch, and release preparation | High | NOT STARTED |
| Final sweep | | NOT STARTED |

**Open RELEASE proofs:** 1.6 (`plan-lints` required on main), 4.3 (a mint run), 5.4b (five lead pages), 5.5 (outside audit of the rows, before Jesse signs), 6.4 (Torrey), 6.5 (sign, merge, mint, tag). 2.7 and 3.7 were answered by his approval.

**Continuation prompt:** "Resume the build of P01 rev 5 (Release A) in jestek-dev/scripture-search-engine on branch claude/project-thread-vfila3 with the critic-loop-implementation skill. Read plans/P01-a-plus-engine/PLAN.md (with its intent sheet and the minors table M1 to M8, which bind the builder) and this whole log before doing anything, check the branch tip against the last entry, and continue from its next step."

---

## Log (append only)

### 2026-12-29 16:55 Eastern: setup, preflight and baseline (tip 898df29)

- **Preflight.** Subagents can be started, given a model and resumed. Node v22.23.5. Sources can be fetched here except Torrey (404 upstream) and WEB (Item 6 fixes it); a source build takes about 51 seconds. The mint and branch protection can only be proved on GitHub (RELEASE class). No PASS proof is out of reach in this session.
- **Before anything else:** `npm ci --prefix curation --ignore-scripts`, or the type check fails on a package CI installs and a plain checkout lacks.
- **Baseline.** Type check exit 0. Tests: engine 199, artifact-client 10, conformance 9, pipeline 355 (4 skipped), workbench 807 (1 skipped), sweep 169, eval 686 passed and **1 failed**: `eval/test/gauntlet-machine-report.test.ts` "generates and verifies a real candidate-target report" expects ADMIT.
- **Why that one fails:** the fixture gauntlet (`npm run gauntlet`) is REJECT on `main` already, from G2 (2 findings) and G8 (2 findings) only, because the baselines have not been signed since the `virgin-birth` pack. G3 warns (14 pending), G1b and G12 are not-applicable, the rest pass.
- **Inputs.** P02's approved files at commit `f2ac233` of `claude/project-thread-mak7f4` (`plans/P02-verse-connections/evidence/rev2/`), hashes checked here: `crisis-rows/pages.json` `9c460968df2d1bf6358c74a1628528583f0cae779d2d0a6925e8ea7022b0e6a6`; `crisis-rows/candidates.json` `5530be328a70409958ad525029faca91c1486d2864827b7a70b1fdbbc603bbca`; `guard-families.json` `93d89aa2fb3a42184eeb6d8206d621cd2e5c43ddb51cd130bdb53e29b147e120`.
- **P02's answers on using them** (its thread, not Jesse): a page's families are the union over the groups of all its searches; an addition with no `groups` applies by its family name read as a group id; the test is verse overlap. The four bars marked "proposed" for the lead words are not approved.
- **Next step:** Item 1.
