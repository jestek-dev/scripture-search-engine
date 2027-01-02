# scripture-search-engine — working agreements

Read `README.md` first, then `docs/implementation-plan.md` for the phase you
are working in.

## First principle: biblical integrity and theological accuracy

Stated by Jesse on 2026-12-25 and governing everything below:

> "I want the absolute priority to be biblical integrity and theological accuracy.
> … Every decision must align with the goal of ensuring everything is valid
> theologically with a non denominational, Jesus centered view of scripture."
> "Use the resources for connections and trusted sources. Build off the connections
> already made."

What that means when you work here:

- **It outranks every other goal.** Coverage, speed, a score, a deadline or a tidy
  design never justifies a connection between a search and a passage that the passage,
  read in its context, does not support. When in doubt, leave the connection out. An
  honest "nothing reviewed for this search" is a correct result; a wrong passage is not.
- **Non-denominational.** The standard is the shared core in `docs/DOCTRINAL-BASIS.md`
  §2. Matters on which faithful traditions differ (§4) are never used to admit, reject
  or rank a connection, and no connection may depend on one tradition's reading of
  them.
- **Jesus-centered.** Scripture is read as one account that leads to and centres on
  Jesus Christ: his person, his death and resurrection, and the gospel of grace. A
  connection that sets a passage against that centre, or that turns a promise or
  command away from the way the New Testament applies it in him, is not admitted.
- **Connections come from trusted sources and from what is already here.** The
  connections in the curated layer are trusted and built upon. A new one must be named
  by a trusted source, read in context, and checked against this principle before it
  is added. `docs/DOCTRINAL-BASIS.md` §6 is the procedure.
- **The engine still never adjudicates** (non-negotiable 6). This principle governs
  the people and offline tools that build the data and write the code. At runtime the
  engine reports which source names a passage, and nothing else.

## Non-negotiables

1. **No AI at runtime.** AI may assist in building datasets offline; nothing
   AI-generated reaches the artifact without passing the gauntlet and a human
   PR merge. The runtime is statistics and lookups. No exceptions, no "just
   for this one intent".
2. **Determinism is the product.** `(engineVersion, corpusFingerprint,
   layerFingerprint, query)` must yield identical ordering on every platform.
   Three identities, because results change for three independent reasons:
   engine code, scripture text, and the curated layers. If you change anything
   that can alter ordering — weights, caps, tokenizer rules, tie-breaks —
   bump `ENGINE_VERSION` in the same commit. Gate G2 will catch you.
3. **The engine package does no I/O.** `ContentQueryPort` is the only seam.
   If you find yourself importing `node:fs` into `engine/`, the design has
   drifted.
4. **One tokenizer.** Pipeline and runtime must tokenize identically or
   precomputed term profiles compare mismatched vocabularies. Never add a
   per-caller tokenizer option.
5. **Explanations are part of the contract.** A result that ranks correctly
   but carries the wrong reason is a G3 failure, not a cosmetic bug.
6. **No theology scores.** The engine reports that a curated source names a
   passage for a concept, and says which source. It never adjudicates.

## Adding data

Never add data because it exists. Add it to close a *measured* gap:

1. Write the golden fixture first — the query you'd type and what should
   surface. A pack with no fixtures is rejected structurally.
2. Run the gauntlet. Read the Admission Report.
3. `NO MEASURABLE EFFECT` means don't merge. It is not a soft pass; it means
   the addition is weight without value.

## Gate discipline

A gate that cannot run reports `not-applicable` **with a reason**. Never let
an unrun check report `pass` — that is how a guardrail becomes decoration.

Thresholds live in `eval/budgets.json` as reviewed data. A threshold set to
`null` is deliberately unset until a real baseline exists; a guessed threshold
that never fires is worse than an absent one, because it reads as protection.

## Consumers

Maskil, LH Worship Setlist, and Versed pin `(engine semver, artifact
descriptor)`. Changes here ripple to three apps — check the consumer contract
in `docs/implementation-plan.md` §5 before changing a public type.
