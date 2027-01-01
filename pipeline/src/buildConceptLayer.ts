/**
 * Writes Layer A (concepts) and the cross-reference graph into the artifact.
 *
 * Runs after the scripture corpus exists, because both layers are filtered
 * against the verses actually present: an anchor or edge pointing at a verse
 * this artifact does not contain is dead weight, and dead weight in a
 * size-budgeted artifact is a cost with no benefit.
 */

import { createHash } from 'node:crypto';

import { checkProvenance, type ManifestSet } from './provenance/manifest.js';
import type { CompiledOntology } from './importers/ontologyImporter.js';
import type { CrossReferenceRow, TopicAnchorRow } from './importers/openbibleImporter.js';
import { scoreToWeight } from './importers/openbibleImporter.js';
import type { SqliteDatabase } from './buildCorpus.js';
import type { PericopeRow } from './buildPericopes.js';
import type { CrossReferencePhraseRow } from './importers/tskImporter.js';
import { rankVersePopularity, type VersePopularityRow } from './buildVersePopularity.js';

export interface ConceptLayerInput {
  readonly ontology: CompiledOntology;
  readonly topicRows: readonly TopicAnchorRow[];
  readonly crossReferences: readonly CrossReferenceRow[];
  /**
   * Derived pericope tiling (schema v8, CO-3 PR 1) — ALREADY derived over
   * this artifact's present verses by buildPericopes.ts; inserted verbatim
   * and fed per-record into the layer fingerprint, because a re-tiled
   * corpus returns differently-grouped results once PR 2 lands and a
   * consumer must be able to tell that happened.
   */
  readonly pericopes?: readonly PericopeRow[];
  /**
   * TSK phrase-keyed triples (schema v9, P6.3/B3 Phase A) for the
   * cross_reference_phrases capability table ONLY. Load-bearing restriction:
   * none of these rows may reach cross_references in Phase A — the engine
   * expands ALL xref rows with no source filter, so a tsk-text edge there
   * would change ordering under a capability-only framing.
   */
  readonly crossReferencePhrases?: readonly CrossReferencePhraseRow[];
  readonly manifests: ManifestSet;
  /** Verse ids present in this artifact; anything outside is dropped. */
  readonly presentVerseIds: ReadonlySet<number>;
  /**
   * Cross-translation vocabulary, verse-keyed. Stems only — see schema.ts.
   * Empty when the derived index has not been generated.
   */
  readonly translationTokens?: ReadonlyMap<number, readonly string[]>;
  /**
   * Verse popularity (schema v11): the scaled OpenBible vote totals, already
   * derived over this artifact's verses by buildVersePopularity.ts. Ranked
   * here, not there, so the dense 1..N rank is a function of exactly the
   * verses that shipped. Absent means the artifact carries no popularity and
   * the engine orders word matches the way it always did.
   */
  readonly versePopularity?: readonly VersePopularityRow[];
  /** Layer B distillate, verse-keyed. Empty until expositions are ingested. */
  readonly verseTerms?: readonly {
    verseId: number;
    term: string;
    pmi: number;
    count: number;
    sourceIds: string;
    authorCount: number;
    minSpanVerses: number;
    locator: string;
  }[];
}

export interface ConceptLayerResult {
  readonly concepts: number;
  readonly lexiconEntries: number;
  readonly editorialAnchors: number;
  readonly topicAnchors: number;
  readonly crossReferences: number;
  readonly pericopes: number;
  readonly crossReferencePhrases: number;
  readonly verseTerms: number;
  readonly translationTokens: number;
  readonly versePopularity: number;
  readonly droppedOutOfCorpus: number;
  /**
   * Identifies everything in the curated layers that can change a result.
   *
   * The corpus fingerprint covers scripture text only, so before this existed
   * an ontology edit altered rankings while both published identities stayed
   * the same — which made the reproducibility contract
   * (engineVersion, corpusFingerprint, query) -> identical ordering
   * quietly false. Consumers must pin this too.
   */
  readonly layerFingerprint: string;
}

/** True when any verse of the range exists in this artifact. */
function rangeIsPresent(
  start: number,
  end: number,
  present: ReadonlySet<number>,
): boolean {
  if (present.has(start) || present.has(end)) return true;
  // Ranges are small in practice; a bounded scan beats materializing them.
  for (let id = start; id <= end && id - start < 400; id += 1) {
    if (present.has(id)) return true;
  }
  return false;
}

export function buildConceptLayer(
  database: SqliteDatabase,
  input: ConceptLayerInput,
): ConceptLayerResult {
  // G1 runs BEFORE a single row is written. A build that would ship
  // unattributable rows must fail, not produce an artifact somebody then has
  // to remember not to release.
  const topicCited = input.ontology.topicSubscriptions.length > 0 ? ['openbible-topics'] : [];
  const xrefCited = input.crossReferences.length > 0 ? ['openbible-xrefs'] : [];
  // Popularity is DERIVED from both OpenBible files, so both must be admitted
  // even in a build that ships no topic anchors and no edges of its own.
  const popularityCited =
    (input.versePopularity ?? []).length > 0 ? ['openbible-topics', 'openbible-xrefs'] : [];
  const pericopeCited = (input.pericopes ?? []).length > 0 ? ['openbible-sections'] : [];
  const phraseCited = (input.crossReferencePhrases ?? []).length > 0 ? ['tsk-text'] : [];
  const termCited = [
    ...new Set((input.verseTerms ?? []).flatMap((term) => term.sourceIds.split('+'))),
  ];
  const failures = checkProvenance({
    manifests: input.manifests,
    citedSourceIds: [
      ...input.ontology.citedSourceIds,
      ...topicCited,
      ...xrefCited,
      ...popularityCited,
      ...pericopeCited,
      ...phraseCited,
      ...termCited,
    ],
    tier: 'public_distribution',
  });
  if (failures.length > 0) {
    throw new Error(`buildConceptLayer: provenance check failed:\n  ${failures.join('\n  ')}`);
  }

  const insertConcept = database.prepare('INSERT INTO concepts(id, label) VALUES (?, ?)');
  const insertLexicon = database.prepare(
    'INSERT INTO concept_lexicon(concept_id, phrase, normalized, token_count) VALUES (?, ?, ?, ?)',
  );
  const insertAnchor = database.prepare(
    `INSERT INTO concept_anchors(concept_id, start_verse_id, end_verse_id, source_id, weight, locator)
     VALUES (?, ?, ?, ?, ?, ?)`,
  );
  const insertRelated = database.prepare(
    'INSERT INTO concept_related(concept_id, related_id) VALUES (?, ?)',
  );
  const insertTranslationToken = database.prepare(
    'INSERT INTO verse_translation_tokens(verse_id, token) VALUES (?, ?)',
  );
  // Ranked before the transaction so a derivation error cannot leave a
  // half-written table behind.
  const rankedPopularity =
    (input.versePopularity ?? []).length > 0
      ? rankVersePopularity(input.versePopularity!, input.presentVerseIds)
      : [];
  const insertPopularity = database.prepare(
    'INSERT INTO verse_popularity(verse_id, rank, topic_points, xref_points) VALUES (?, ?, ?, ?)',
  );
  const insertVerseTerm = database.prepare(
    `INSERT INTO verse_terms(verse_id, term, pmi, count, source_ids, author_count,
                             min_span_verses, locator)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertXref = database.prepare(
    `INSERT INTO cross_references(from_verse_id, to_start_verse_id, to_end_verse_id, source_id, votes)
     VALUES (?, ?, ?, ?, ?)`,
  );
  const insertPericope = database.prepare(
    `INSERT INTO pericopes(start_verse_id, end_verse_id, boundary_votes, source_id)
     VALUES (?, ?, ?, ?)`,
  );
  const insertPhrase = database.prepare(
    `INSERT INTO cross_reference_phrases(from_verse_id, normalized_phrase, to_start_verse_id,
                                         to_end_verse_id, source_id)
     VALUES (?, ?, ?, ?, ?)`,
  );

  let editorialAnchors = 0;
  let topicAnchors = 0;
  let crossReferences = 0;
  let pericopes = 0;
  let crossReferencePhrases = 0;
  // The rows that actually shipped, for the per-record fingerprint feed —
  // feeding the unfiltered input would hash evidence the artifact does not
  // carry.
  const shippedPhrases: CrossReferencePhraseRow[] = [];
  let verseTerms = 0;
  let translationTokens = 0;
  let dropped = 0;

  database.exec('BEGIN');
  try {
    for (const concept of input.ontology.concepts) {
      insertConcept.run(concept.id, concept.label);
    }
    for (const entry of input.ontology.lexicon) {
      insertLexicon.run(entry.conceptId, entry.phrase, entry.normalized, entry.tokenCount);
    }
    for (const edge of input.ontology.related) {
      insertRelated.run(edge.conceptId, edge.relatedId);
    }

    for (const anchor of input.ontology.anchors) {
      if (!rangeIsPresent(anchor.startVerseId, anchor.endVerseId, input.presentVerseIds)) {
        dropped += 1;
        continue;
      }
      insertAnchor.run(
        anchor.conceptId,
        anchor.startVerseId,
        anchor.endVerseId,
        anchor.sourceId,
        anchor.weight,
        anchor.locator,
      );
      editorialAnchors += 1;
    }

    // Topic subscriptions: a concept opts into a named OpenBible topic, and
    // that topic's voted passages become anchors CITING OPENBIBLE — never
    // laundered into editorial anchors.
    const rowsByTopic = new Map<string, TopicAnchorRow[]>();
    for (const row of input.topicRows) {
      const bucket = rowsByTopic.get(row.topic);
      if (bucket) bucket.push(row);
      else rowsByTopic.set(row.topic, [row]);
    }
    for (const subscription of input.ontology.topicSubscriptions) {
      for (const row of rowsByTopic.get(subscription.topic) ?? []) {
        if (!rangeIsPresent(row.startVerseId, row.endVerseId, input.presentVerseIds)) {
          dropped += 1;
          continue;
        }
        const weight = scoreToWeight(row.score);
        if (weight <= 0) continue;
        insertAnchor.run(
          subscription.conceptId,
          row.startVerseId,
          row.endVerseId,
          'openbible-topics',
          weight,
          `topic: ${subscription.topic}`,
        );
        topicAnchors += 1;
      }
    }

    for (const edge of input.crossReferences) {
      if (!input.presentVerseIds.has(edge.fromVerseId)) {
        dropped += 1;
        continue;
      }
      if (!rangeIsPresent(edge.toStartVerseId, edge.toEndVerseId, input.presentVerseIds)) {
        dropped += 1;
        continue;
      }
      insertXref.run(
        edge.fromVerseId,
        edge.toStartVerseId,
        edge.toEndVerseId,
        'openbible-xrefs',
        edge.votes,
      );
      crossReferences += 1;
    }
    // Pericope rows are derived over the present verses upstream
    // (buildPericopes.ts checks its tiling invariants there), so they are
    // inserted verbatim — a drop here would silently break the tiling.
    for (const pericope of input.pericopes ?? []) {
      insertPericope.run(
        pericope.startVerseId,
        pericope.endVerseId,
        pericope.boundaryVotes,
        'openbible-sections',
      );
      pericopes += 1;
    }
    // TSK phrase triples (v9 capability): same presence filtering as the
    // cross_references they will one day gate — a phrase row whose verses
    // this artifact does not carry is dead weight in a size-budgeted file.
    for (const phrase of input.crossReferencePhrases ?? []) {
      if (!input.presentVerseIds.has(phrase.fromVerseId)) {
        dropped += 1;
        continue;
      }
      if (!rangeIsPresent(phrase.toStartVerseId, phrase.toEndVerseId, input.presentVerseIds)) {
        dropped += 1;
        continue;
      }
      insertPhrase.run(
        phrase.fromVerseId,
        phrase.normalizedPhrase,
        phrase.toStartVerseId,
        phrase.toEndVerseId,
        'tsk-text',
      );
      shippedPhrases.push(phrase);
      crossReferencePhrases += 1;
    }
    for (const term of input.verseTerms ?? []) {
      if (!input.presentVerseIds.has(term.verseId)) {
        dropped += 1;
        continue;
      }
      insertVerseTerm.run(
        term.verseId,
        term.term,
        term.pmi,
        term.count,
        term.sourceIds,
        term.authorCount,
        term.minSpanVerses,
        term.locator,
      );
      verseTerms += 1;
    }
    for (const [verseId, tokens] of input.translationTokens ?? new Map()) {
      if (!input.presentVerseIds.has(verseId)) {
        dropped += 1;
        continue;
      }
      for (const token of tokens) {
        insertTranslationToken.run(verseId, token);
        translationTokens += 1;
      }
    }
    // Popularity is ranked HERE, over exactly the verses that shipped, so the
    // rank is dense and means "of this artifact" rather than "of some corpus
    // the derivation happened to see".
    for (const row of rankedPopularity) {
      insertPopularity.run(row.verseId, row.rank, row.topicPoints, row.xrefPoints);
    }
    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }

  // Length-delimited canonical stream, same discipline as the corpus
  // fingerprint: without length prefixes, differently-split fields could hash
  // identically and the fingerprint would not be evidence of anything.
  const hash = createHash('sha256');
  const feed = (parts: readonly (string | number)[]): void => {
    const record = parts.join(' ');
    hash.update(String(record.length));
    hash.update(' ');
    hash.update(record);
  };
  for (const concept of [...input.ontology.concepts].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    feed(['c', concept.id, concept.label]);
  }
  for (const entry of [...input.ontology.lexicon].sort((a, b) =>
    a.conceptId !== b.conceptId
      ? a.conceptId < b.conceptId
        ? -1
        : 1
      : a.normalized < b.normalized
        ? -1
        : 1,
  )) {
    feed(['l', entry.conceptId, entry.normalized]);
  }
  for (const anchor of [...input.ontology.anchors].sort((a, b) =>
    a.conceptId !== b.conceptId
      ? a.conceptId < b.conceptId
        ? -1
        : 1
      : a.startVerseId - b.startVerseId || (a.sourceId < b.sourceId ? -1 : 1),
  )) {
    feed(['a', anchor.conceptId, anchor.startVerseId, anchor.endVerseId, anchor.sourceId, anchor.weight]);
  }
  for (const edge of [...input.ontology.related].sort((a, b) =>
    a.conceptId !== b.conceptId ? (a.conceptId < b.conceptId ? -1 : 1) : a.relatedId < b.relatedId ? -1 : 1,
  )) {
    feed(['r', edge.conceptId, edge.relatedId]);
  }
  // Pericope rows join the fingerprint PER-RECORD (CO-3 PR 1): the derived
  // tiling is a deterministic function of (source rows, threshold, present
  // verses), and a change to any of the three — a re-rolled upstream file,
  // a threshold edit, a corpus change — re-groups results once PR 2 lands.
  // Rows arrive already sorted by verse id from the derivation; sorted again
  // here so the fingerprint never depends on a caller's ordering.
  for (const pericope of [...(input.pericopes ?? [])].sort(
    (a, b) => a.startVerseId - b.startVerseId,
  )) {
    feed(['p', pericope.startVerseId, pericope.endVerseId, pericope.boundaryVotes]);
  }
  // TSK phrase rows join per-record (P6.3/B3 Phase A) for the same reason
  // pericopes do: today nothing reads them, but the Phase B behavior will
  // consult exactly these rows, and a consumer must be able to tell the
  // shipped evidence changed. Sorted here so the fingerprint never depends
  // on the caller's ordering; only rows that actually shipped feed.
  for (const phrase of [...shippedPhrases].sort((a, b) =>
    a.fromVerseId - b.fromVerseId ||
    (a.normalizedPhrase < b.normalizedPhrase ? -1 : a.normalizedPhrase > b.normalizedPhrase ? 1 : 0) ||
    a.toStartVerseId - b.toStartVerseId ||
    a.toEndVerseId - b.toEndVerseId,
  )) {
    feed(['x', phrase.fromVerseId, phrase.normalizedPhrase, phrase.toStartVerseId, phrase.toEndVerseId]);
  }
  // translationTokens joins the fingerprint because it changes RESULTS:
  // admitting another translation's vocabulary makes verses reachable that
  // were not before, and a consumer must be able to tell that happened.
  // The pericope count joined in the same move (CO-3 PR 1) — this widening
  // moves EVERY layer fingerprint once, sanctioned and baselined in-train.
  // The phrase count joined in the v9 move — this widening moves EVERY
  // layer fingerprint once, sanctioned and baselined in-train (the exact
  // pericope-count precedent).
  // Popularity joins the fingerprint PER-RECORD, for the same reason the
  // pericope tiling does: it changes the ORDER a consumer sees, so a consumer
  // must be able to tell that the shipped ordering data changed. Rows arrive
  // sorted by rank from rankVersePopularity; fed in that order, which is the
  // order that decides results.
  for (const row of rankedPopularity) {
    feed(['pop', row.verseId, row.rank, row.topicPoints, row.xrefPoints]);
  }
  feed(['counts', topicAnchors, crossReferences, verseTerms, translationTokens, pericopes, crossReferencePhrases]);
  const layerFingerprint = hash.digest('hex');

  // Written with REPLACE because the corpus build already populated meta.
  database
    .prepare('INSERT OR REPLACE INTO meta(key, value) VALUES (?, ?)')
    .run('layer_fingerprint', layerFingerprint);

  return {
    layerFingerprint,
    concepts: input.ontology.concepts.length,
    lexiconEntries: input.ontology.lexicon.length,
    editorialAnchors,
    topicAnchors,
    crossReferences,
    pericopes,
    crossReferencePhrases,
    verseTerms,
    translationTokens,
    versePopularity: rankedPopularity.length,
    droppedOutOfCorpus: dropped,
  };
}
