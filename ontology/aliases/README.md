# Curated aliases: hymns, and whole-search pages

Two kinds of row share one table. Hymn and phrase aliases are the first part of
this page. [Whole-search pages](#whole-search-pages) (`answers.yaml`) are the
second, with rules of their own.

## Hymn and phrase aliases (QR-6)

Reviewed data, compiled into the artifact's `curated_aliases` table by
`pipeline/src/importers/aliasImporter.ts` + `pipeline/src/buildAliasLayer.ts`.

## What an alias is — and is not

An alias maps a **whole typed query** to a curated target: exactly one of a
curated concept (`concept:`) or an explicit verse range (`range:`), never
both, never neither (the schema enforces the XOR). Matching is **equality**
on `normalizedPhrase` (lowercase, punctuation folded, stopwords KEPT, no
stemming) — never containment. That equality line is what keeps this table
from becoming a hidden second ranking system: an alias can only answer the
exact line it names, and brittleness to extra words is accepted by design.

An alias is **not** a lexicon entry. Lexicon phrases are token sets and feed
ordinary concept matching; aliases exist precisely for the stopword-heavy
lines tokens cannot carry ("it is well with my soul" → `well soul`). Adding
an alias adds **no** tokens to any lexicon and cannot blur G4 distinctness.

An alias is **not** a fixture. Fixtures are the measurement; aliases are the
data. Every alias family ships with a golden fixture written FIRST
(`eval/golden/hymn-*.json`) pinning the full chip label, and a row with no
measured gap is not added (see the measured-out list in `hymn-lines.yaml`).

## Admission rules (enforced by the importer)

- `title`, `author`, `year`, `provenance` required per hymn — the
  public-domain evidence is per-row data, not folklore.
- Target concept must exist in `ontology/concepts`; ranges must parse.
- Phrases must normalize to **at least two raw words** — an alias may never
  become a bare-word trigger (the F5 class).
- `normalized_raw` must be unique across the whole pack set.
- Weights in (0, 1]: the editorial prior that the typed phrase names the
  hymn and the hymn names the target.

## Copyright posture (J37)

Starter pack is **PD-only**: pre-1930 US publication, provenance recorded
per hymn. Titles/short phrases are not copyrightable (Circular 33), but no
in-copyright hymn ships until Jesse rules J37 (title-only vs PD-only).
Hymnary.org's index is not openly licensed and is not used (J38).

Every row feeds the layer fingerprint per-record; changing any row moves the
artifact's layer identity (covenant 2).

## Whole-search pages

`answers.yaml` fixes what **one exact search** shows. A page exists because the
search has a measured harm, or is on a list of crisis searches the maintainer
approved. It is not a way to improve a page that is merely thin. The standard is
`docs/DOCTRINAL-BASIS.md` 6.2c; read it before writing one.

```yaml
sourceId: standard-curation
answers:
  - id: treating-an-enemy
    mode: only                 # these passages alone; "lead": a word's page, below
    keys: ["how should i treat my enemies"]
    passages:                  # in the order they show, at most ten
      - range: Matthew 5:43-48
        warrant: { anchor: { concept: loving-others, range: "Matthew 5:44-45" } }
      - range: Romans 12:19-21
        warrant: { anchor: { concept: vengeance, range: "Romans 12:19-21" } }
        theme: vengeance       # the result names this theme
```

**Every passage has one warrant**, and it is what the result says about itself:

| Warrant | Means | Checked against |
|---|---|---|
| `anchor: {concept, range}` | a theme already held this passage, whole, at the base | `anchors-base.json` |
| `torrey: {topic, point, range}` | Torrey names it for that point | `docs/research/torrey-topical/` (an entry listed there as a discrepancy or for review does not count) |
| `maintainer: {approved, page}` | the maintainer approved this passage on this page for this search | `approved/*.json` |

- `theme: <concept>` makes the result name that theme. Only where the passage
  **equals** an anchor of it, and only when both readers confirm that the theme's
  subject is the search's.
- `sameSubject: true` records the same confirmation for a theme that only warrants
  a wider passage.
- The record carries both confirmations (`themes`), and the lint looks for them.

**A key** is matched whole, as `normalizedPhrase` writes it. The build refuses it
until the entry says, where it applies:

- `oneWord: true`: the key is a single word;
- `replacesTheme: {<key>: [<concept>, ...]}`: the key is a wording of those themes,
  and the page takes their place;
- `quotes: {<key>: <reference>}`: the person is typing that verse, and the first
  passage holds it; or `notAQuotation: {<key>: <reason>}`: a verse happens to hold
  those everyday words.

It also refuses a key the engine reads as a Bible reference, a hymn's key, a passage
longer than twelve verses that no theme holds, a whole chapter, overlapping passages,
a verse the corpus lacks, a passage the register bars for that search, a declaration
nothing calls for, and a key with no entry in `eval/registers.json`.

**A word's page** (`mode: lead`) shows the chosen passages first and then every verse
that holds the word, at lower priority: a word search is also a word study. A
sentence or a question gets an `only` page.

- **Only a word has such a page.** Every key must be one of the page's own
  `wordForms`. A key of two or more words also needs
  `asWord: {<key>: <reason>}`: why `giving up` is searched as a word and not said
  as a sentence. The other way round, a single word that verses hold may have an
  `only` page just where `asSentence: {<key>: <reason>}` says why they do not follow.
- `wordForms: [hurt, hurts, {form: grieve, why: <reason>}]`: every form of the word
  as the text prints it, with a reason where the spelling does not show it is one.
  The build finds each verse that holds one and refuses the page until each is
  accounted for. It also refuses a form no verse holds, and a form with a regular
  ending (`hurts`, `divorced`, `cried`, `sinning`) that a verse holds and the list
  lacks. **It cannot see an irregular form** (`grief` and `grieve`, `weep` and `wept`,
  `lose` and `lost`, `forgive` and `forgiven`, `child` and `children`, `wife` and
  `wives`): the readers look for those. A form with fewer words than the key gives its
  reason (`{form: hurt, why: ...}` for `being hurt`).
- `notForms: {<word>: <reason>}`: a word the build takes for a form and is another. The
  build prints how many verses each one sets aside.
- `follow`: those verses in the order they show, each alone or inside the passage
  needed to read it rightly, and at most twelve verses long. `{range, theme}` is a theme's own passage that does
  not hold the word.
- `leftOff: {<reference>: <reason>}`: a single verse that holds the word and is not
  shown.
- The maintainer sees the whole page first. The lint refuses one that does not claim
  an approved page, and compares its forms, its followers, what it leaves off and why.

**What goes with a page, in the same change:** its entry in `eval/registers.json`
(what it must and must not show, for ever), its record in
`docs/rulings/harm-register.yaml` (the readings), and nothing in `approved/` or
`anchors-base.json`, which are frozen. `.github/scripts/plan-lints.mjs` checks that
they agree.
