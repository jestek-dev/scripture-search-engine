# P01 critic ledger

Plan revision 1. Architect: Claude Fable 5.2 (session of 2026-12-20). Critics: Claude
Opus 5.5, each a fresh subagent with no view of the writing. This harness cannot resume a
subagent, so each round uses a new critic that is given the item's history from this
ledger (the skill's fallback). Scouts: Claude Sonnet (three mapping runs, facts in
`RESEARCH.md`).

Tiers and round limits: High 8, Normal 5.

Format per round: item, round, critic, commit reviewed, verdict, defects (ID, lens,
severity, outcome), scores.
