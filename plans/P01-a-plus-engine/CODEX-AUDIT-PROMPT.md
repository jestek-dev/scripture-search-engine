# Codex audit prompt for P01

Paste everything below the line into Codex, run at the root of
`jestek-dev/scripture-search-engine` on branch `claude/project-thread-vfila3`.

---

You are auditing an implementation plan for a deterministic Bible search engine. The
plan is `plans/P01-a-plus-engine/PLAN.md`. Your job is an honest assessment of whether
it, built exactly as written, gets this engine to A+, and what must change if not.
Theological soundness is the highest priority: the engine must connect the right
words, concepts and phrases to the right Scripture, and never put wrong or harmful
Scripture first, above all for someone in distress.

Work in three stages, in order. Do not read the plan until stage 3.

**Stage 1. Orient yourself in the engine (read only).**
- Read `CLAUDE.md` (the six covenants: no AI at runtime, determinism, no I/O in the
  engine, one tokenizer, explanations are contract, no theology scores), `README.md`,
  and the consumer contract in `docs/implementation-plan.md` §5.
- Skim `engine/src/createEngine.ts`, `engine/src/corpus/repository.ts`,
  `engine/src/tokenizer/`, `engine/src/ranking/`, `pipeline/`, `ontology/`, `eval/`
  and `.github/workflows/gauntlet.yml`.
- Get the real published database, not the fixture: `gh release download v0.14.0
  -p content.db` (sha256 in `artifacts/content-artifact.json`). Build the engine
  (`npm ci --ignore-scripts && npm run build:engine`) and run a handful of searches
  yourself, including "Job", "prodigal son", a named passage, an exact verse and a
  reference range. Write down what you see before reading anyone's opinion.

**Stage 2. Read the audits** in `plans/P01-a-plus-engine/reference/` (its README lists
them): your own earlier audit and blueprint (Dec 7 and 8), Claude's review of them,
Claude's independent audit, the theme-association research, and the Dec 19 direction
document that P01 implements. Note where they agree, where they conflict, and any
finding you can no longer reproduce on the real database.

**Stage 3. Audit the plan.** Read `PLAN.md` in full, then `RESEARCH.md`,
`CRITIC-LEDGER.md` and `REPORT.md` beside it. The plan is marked PLAN UNVERIFIED:
Item 12 (quotation recognition) and the final review sweep did not pass; the last
open fault was a false "not found in these editions" answer. Assess:
1. **Does it reach A+?** Against the direction's three promises (never wrong Scripture
   as an answer; excellent on what people commonly ask; honest everywhere else). Give
   a grade for the engine as it would stand after each release (A, B, C) and say what
   caps it.
2. **Theological safety.** Trace the crisis path end to end, and look for any route by
   which a word match, alias, name, frame, quotation or merge puts an unreviewed or
   hostile verse first, or gives a false "not in the Bible" or "not found".
3. **Code truth.** Check the plan's file and line citations and its measured figures
   against the code and the real database. List every claim that is wrong.
4. **Covenants and regressions.** Anything that breaks a covenant, the determinism
   identity, the gauntlet, or the three consuming apps (Maskil, Versed, LH Worship
   Setlist) as the plan describes them.
5. **Over-building and gaps.** What is heavier than the goal needs, what is missing,
   and whether the order of work is right.
6. **Item 12 and the sweep.** Is the remaining "not found" design sound, or should
   it be cut?

Rules: read and run only; change no file. Do not quote crisis sentences verbatim in
your report (describe them). Mark each finding blocker, major or minor, with evidence
(file:line, command and output). Separate what you ran from what you inferred.

Deliver one markdown report: verdict and grades first; then findings by severity; then
the shortest list of plan changes that would get it to A+, each tied to a finding;
then what you could not verify.
