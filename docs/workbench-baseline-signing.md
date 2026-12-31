# Sign the baselines in the workbench (J39)

The Study serves a guided signing page at **`/sign`** (linked from the
header). It replaces the terminal walkthrough for steps 1–4 of
[docs/governance/probe-baseline-review.md](governance/probe-baseline-review.md)
with a point-and-click flow. It changes **none** of the governance: the same
files are written, bound by the same digests, checked by the same gates, and
the independence policy is quoted on the page rather than restated.

## What the page does, step by step

1. **What you're signing** — shows the identity triple this checkout
   produces (derived the same way the gauntlet derives it: a fresh fixture
   build), the identity the committed approvals bind, and a plain verdict
   ("Approvals are stale — they bind engine 0.9.0; signing will bind
   0.14.0", or "Approvals are current"). Git branch, HEAD, and cleanliness
   are shown so the signer knows exactly what tree they are signing.
2. **What changed** — one button renders the probe review packet with the
   same code `npm run review-packet --workspace eval` runs, with `--before`
   extracted from git: the file this change replaces, which is the one at
   the merge base with `origin/main`, or, when main already holds the
   current baseline, the last signed one, found in history as the blob of
   `eval/baselines/probes.json` whose canonical-JSON SHA-256 equals the
   digest the *committed* approval binds ("Which earlier baseline the
   signature compares with", below). Nothing is hardcoded, so the flow
   survives every future signing cycle. The packet and an ordering diff
   render inline; the extracted prior and the saved packet live in the
   gitignored `eval/.runs/`. The page keeps the digests of what it showed
   and sends them with the preview and with the write.
3. **Who reviewed it** — reviewer name, contact, independence attestation,
   per-file rationale, and the review-record markdown. Every field is typed
   by the human; the workbench never prefills, suggests, or completes
   reviewer prose. The one default is the review date (today) — a date is a
   fact, not prose.
4. **Make it official** — the server builds the exact three files a write
   would produce, validates the two approvals with the gauntlet's **own**
   validators (`validateProbeBaselineApproval`,
   `validateOrderingSnapshotApproval`), and shows them for reading. An
   explicit confirm click writes:
   - `docs/reviews/<date>-j39-baseline-signing.md` — the reviewer's text,
     byte-for-byte (absolute local paths are refused before writing, the
     same patterns the docs-governance guard enforces after). The name
     holds only the date: a second signing on the same date replaces the
     first record in the working tree, so commit the first before signing
     again;
   - `eval/baselines/probes.approval.json` — schema v2, including
     `reviewPacketSha256`;
   - `eval/baselines/ordering.snapshot.approval.json` — schema v2,
     exact-keys, deliberately **without** `reviewPacketSha256`.
   All digests (`canonicalJsonSha256`, `probeListsSha256`,
   `reviewPacketSha256`, evidence bytes) are computed by importing eval's
   functions — no reimplementation that could drift. `priorProvenance`
   names the same earlier file the packet was rendered from: the merge-base
   file, or in the usual train the last signed one, found through the
   committed approvals' own bindings. The preview and the write are refused
   (`packet_changed`) when the comparison is no longer the one the page
   showed.
5. **Prove it** — runs the existing allowlisted `gauntlet` job and streams
   its output. Expected after a sound signing: **ADMIT WITH WARNINGS** with
   G2 and G8 passing. On REJECT the page names the failing gate and says to
   stop.
6. **Commit it yourself** — the flow never runs `git commit`. The final
   screen lists exactly the three files written and a short copyable
   branch/commit/push block. The PR and Jesse's merge remain the human gate.

## What the flow refuses, by design

- Writing anywhere except the two approval paths and one
  `docs/reviews/*.md` record matching the gates' evidence-path pattern
  (realpath-canonicalized; symlinked parents refuse).
- Signing when the approvals are already current (the page says so and
  disables the write), or when the committed baselines do not describe this
  checkout's identity (regenerate first — the page tells you the command).
- Any empty reviewer prose, and any review record carrying an absolute
  local path.
- Committing, pushing, or approving anything on its own. There is no AI
  anywhere in the flow — deterministic digests, git lookups, and forms.

## Which earlier baseline the signature compares with

The review packet runs from an earlier baseline to the current one, and each
approval names that earlier file in `priorProvenance`. CI's provenance job
requires the name to be the file at the merge base with `origin/main`. The
page decides "earlier" once, for each of the two files by itself, and uses
that one decision for the packet and for both records, so the packet a
reviewer reads and the file the approval names are never two different files
(P01 amendment B6, 2026-12-31). The page prints the commit it takes as the
merge base and what `origin/main` points at in this checkout; if main has
moved since the last fetch, run `git fetch origin main` and reload.

"Signed" below means the approval committed at the merge base binds the
baseline committed there.

1. **The file at the merge base is the current one** (the usual train: merged
   first, signed once). The earlier baseline is the last signed one, found in
   git history by the digest the committed approval binds. Nothing changed
   here. This is the only case in which the earlier baseline is not the
   merge-base file.
2. **It differs and is signed.** The merge-base file is the earlier one.
3. **It differs and nobody signed it.** The merge-base file is the earlier
   one, and the engine identity in `priorProvenance` is taken from it. The
   page also shows the movement nobody signed, from the last signed baseline
   to the merge-base one. For the probe baseline that is a second packet with
   its SHA-256, and the review notes must name that digest, or the preview is
   refused (`unsigned_movement_unnamed`). For the ordering snapshot it is the
   ordering difference, shown on the page; the amendment gives only the probe
   packet a digest, so when the ordering snapshot alone moved without a
   signature there is no digest to name and the page says so. The second
   packet is a record of what nobody signed: its "must bind" section
   describes a signature nobody is being asked to make, and the page says
   that above it.

**What is signed is what was shown.** With the packet the page receives the
digests of what it showed: the packet, the unsigned-movement packet if there
is one, and the git blob of each earlier file and of each last signed file.
It sends them back with the preview and with the write. The server works the
comparison out again each time and refuses with `packet_changed` when any of
them differs, naming which. So a `git fetch origin main` or a regenerated
baseline between the steps cannot put a packet nobody read under a signature:
generate the packet again and read it.

**The page never guesses what main holds.** It refuses, and never falls back
to the last signed baseline, when:

- the checkout has a remote and none is named `origin`, or `origin/main` is
  not known (`merge_base_unavailable`; add the remote or run
  `git fetch origin main`);
- `origin/main` and this checkout share no commit, as in a shallow clone
  (`merge_base_unavailable`; run `git fetch --unshallow origin`);
- the baseline at the merge base cannot be read or is not JSON
  (`merge_base_unreadable`);
- the merge base holds no such baseline at all (`bootstrap_unsupported`: a
  first baseline has no earlier one, CI's provenance job asks for
  `priorProvenance: null` there, and this page does not write that record);
- in case 3, the approval at the merge base binds the merge-base file's own
  digest for another engine identity, so that no last signed baseline differs
  from it and no unsigned movement could be shown (`prior_not_found`).

Only a git checkout with no remote at all, which is what the tests run, has no
main to have moved. It is case 1, and the page says in its own words that it
compared with the last signed baseline for that reason. A copy that is no git
repository at all is not that case: the page refuses there (`git_unavailable`),
because the earlier baselines are read from git.

Nothing is rewritten after signing. The one-release script that renamed
`priorProvenance` after the fact is gone.

## A third baseline the trains do not regenerate: the page snapshot

`eval/baselines/pages.snapshot.json` holds what every registered page of
`eval/registers.json` returns, row by row: reference, score, and the reasons
of the row and of each verse. Gate G13 holds every search of a page to those
rows, so a changed label is a changed page though no verse moved. It is not
signed: it is reviewed data in the pull request that changes it, and
`.github/scripts/plan-lints.mjs` requires a new line in the register's
`changes` for every page whose rows differ from the base commit.

**Recorded limit (P01 amendment B1, 2026-12-31).** The workbench's data
trains regenerate the probe baseline and the ordering snapshot and no other
file (`workbench/src/trainStages.ts`). A train whose data changes something a
registered page shows, such as the label of a theme named on a page, fails G13
with `snapshot-mismatch`, and the train stops there as `verify-failed` before
it regenerates anything. That stop is intended. Such a change goes through an
ordinary pull request:

```
npm run gauntlet -- --update-page-snapshot
```

then a `changes` line in `eval/registers.json` for each page that differs,
naming the page and the reason, and review of the diff, which is one line for
each changed row. The run that writes the file refuses its own report, as the
other update flags do; run the gauntlet again to see the result. Train support
for the page snapshot is work for a later release.

## Server surface

| Route | Method | Effect |
|---|---|---|
| `/sign` | GET | The guided page |
| `/api/v2/signing/status` | GET | Identity triple, bound approvals, verdict, git state |
| `/api/v2/signing/review-packet` | POST | Renders the packet + ordering diff into `eval/.runs/` (gitignored) |
| `/api/v2/signing/preview` | POST | The exact three files a write would produce, validated, with a confirm digest |
| `/api/v2/signing/write` | POST | Writes the three files after digest confirmation |

The POST routes require same-origin localhost JSON like every other
workbench write, are disabled in degraded-read-only startup, and the write
takes the single repository-mutation slot (no overlap with checks,
promotions, or admissions).

Implementation: `workbench/src/signingOperations.ts`; tests:
`workbench/test/signingOperations.test.ts`.
