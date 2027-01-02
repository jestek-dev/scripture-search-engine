# Evidence scripts for P01 (throwaway, read-only)

These reproduce the figures marked [M] in `../RESEARCH.md`. They only read.

Needs: the engine built (`npm ci --ignore-scripts && npm run build:engine` at the repo
root), the published v0.14.0 `content.db` at `/home/user/release/content.db`
(sha256 `dc89740b30d2909778ae9dcdfb94d0cd93a28d73dc7700284a87efe2f7060f02`, as in
`artifacts/content-artifact.json`), and for `m.mjs` / `m2.mjs` a checkout of the Versed
app at `/home/user/scripture-reps` (for its `topics.json`). Paths are constants at the
top of each script.

- `m.mjs`: Torrey to concept mapping and agreement (M1), Versed theme strings by lead
  class (M2b). Its M3 and M4 lines double-count; use `m4.mjs` for those.
- `m2.mjs`: Versed passage list against existing anchors (M2a).
- `m4.mjs`: lead classes on the battery (M4) and sensitive-list coverage (M3), once per distinct query.
- `m3.mjs`: how often a word-match result outranks a reviewed one (M5).
- `queries-all.txt`: the 1,160-query audit battery of 2026-12-08.
- `versed-theme-strings.txt`: the 355 distinct `themes` strings in Versed's `topics.json`.
- `lib.mjs`: opens the database and engine.

Run: `node m.mjs` (about two minutes).
