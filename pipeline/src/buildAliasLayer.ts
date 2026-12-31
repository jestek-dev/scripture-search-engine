/**
 * Writes the curated phrase/hymn alias rows (QR-6, 0.13.0) into an artifact
 * whose corpus, layers, and spelling index are already built, and chains the
 * layer fingerprint over them.
 *
 * No schema bump: `curated_aliases` shipped EMPTY at v7 (QR-5), and the
 * engine probes presence-and-rows — so an artifact built with an empty pack
 * is byte-for-byte the pre-QR-6 artifact, fingerprint included. That
 * conditional no-op IS the rollback story: rebuild without alias rows and
 * behavior (and identity) revert with no engine change.
 *
 * Layer-fingerprint feed: every alias row individually decides what a
 * whole-query match answers, so each row feeds the chained fingerprint as
 * its own length-delimited record (the spelling_terms per-record precedent —
 * a count could not see one phrase retargeted to another concept). Runs
 * AFTER buildSpellingIndex, so the chain order is fixed:
 * concept layer → spelling vocabulary → aliases.
 *
 * The pieces are exported separately (fingerprint / row-reader / writer)
 * because the curation workbench's candidate builder must REPRODUCE the
 * chain independently: candidates never touch alias rows (they are a
 * non-owned, byte-verified table), but the candidate's expected layer
 * fingerprint must still end with the same alias links the base's does.
 */

import { createHash } from 'node:crypto';

import { compareAliasRows, type AliasPageFields, type CompiledAliasRow } from './importers/aliasImporter.js';
import { checkProvenance, type ManifestSet } from './provenance/manifest.js';
import type { SqliteReadWriteDatabase } from './buildSpellingIndex.js';

export interface AliasLayerResult {
  readonly aliasCount: number;
  /** The layer fingerprint now in meta (unchanged when no rows shipped). */
  readonly layerFingerprint: string;
}

/**
 * Chains the layer fingerprint over the alias rows: previous identity, then
 * one length-delimited record per row in compareAliasRows order. Pure; callers
 * pass rows already sorted (the importer and the reader both sort).
 *
 * A hymn record joins its fields with spaces and stays as it was, so a layer
 * of hymns alone hashes as it did at schema 9. A page record length-prefixes
 * every field, so no character can move across a field boundary unseen.
 */
export function aliasLayerFingerprint(
  previousLayerFingerprint: string,
  rows: readonly CompiledAliasRow[],
): string {
  const hash = createHash('sha256');
  const feed = (parts: readonly (string | number)[]): void => {
    const record = parts.join(' ');
    hash.update(String(record.length));
    hash.update(' ');
    hash.update(record);
  };
  feed(['alias-base', previousLayerFingerprint]);
  for (const row of rows) {
    if (row.page !== undefined) {
      const { page } = row;
      const fields = [
        'page-row', page.kind, row.normalizedRaw, page.mode, page.ordinal, row.title,
        row.startVerseId, row.endVerseId, row.sourceId, row.weight, row.locator,
        page.warrant, page.warrantConcept, page.warrantStartVerseId, page.warrantEndVerseId,
        page.warrantSource, page.warrantLocator, page.sameSubject ? 1 : 0, page.themeConcept,
        page.similarWords,
      ];
      // An absent field is "-", which no length prefix can spell.
      feed([fields.map((field) => (field === null ? '-' : `${String(field).length}:${field}`)).join('')]);
      continue;
    }
    feed([
      'h',
      row.normalizedRaw,
      row.title,
      row.conceptId ?? `${row.startVerseId}-${row.endVerseId}`,
      row.sourceId,
      row.weight,
      row.locator,
    ]);
  }
  return hash.digest('hex');
}

/**
 * Reads the shipped alias rows back out of a database, in the same order the
 * writer inserted them — the candidate builder's input for reproducing the
 * fingerprint chain over a verified base copy. A base older than schema 10
 * has no page columns, and every row it holds is a hymn row.
 */
export function readCuratedAliasRows(
  database: SqliteReadWriteDatabase,
): readonly CompiledAliasRow[] {
  const hasPages = (database.prepare('PRAGMA table_info(curated_aliases)').all() as { name: string }[])
    .some((column) => column.name === 'kind');
  const rows = database
    .prepare(
      `SELECT normalized_raw AS normalizedRaw, title, concept_id AS conceptId,
              start_verse_id AS startVerseId, end_verse_id AS endVerseId,
              source_id AS sourceId, weight, locator${hasPages ? `,
              kind, answer_mode AS mode, ordinal, warrant, warrant_concept AS warrantConcept,
              warrant_start_verse_id AS warrantStartVerseId, warrant_end_verse_id AS warrantEndVerseId,
              warrant_source AS warrantSource, warrant_locator AS warrantLocator,
              same_subject AS sameSubject, theme_concept AS themeConcept, similar_words AS similarWords` : ''}
       FROM curated_aliases`,
    )
    .all() as (Omit<AliasPageFields, 'kind' | 'sameSubject'> & {
    kind?: 'hymn' | AliasPageFields['kind'];
    sameSubject: number;
    normalizedRaw: string;
    title: string;
    conceptId: string | null;
    startVerseId: number | null;
    endVerseId: number | null;
    sourceId: string;
    weight: number;
    locator: string | null;
  })[];
  return rows.map((row): CompiledAliasRow => ({
    normalizedRaw: row.normalizedRaw,
    title: row.title,
    conceptId: row.conceptId,
    startVerseId: row.startVerseId,
    endVerseId: row.endVerseId,
    sourceId: row.sourceId,
    weight: row.weight,
    locator: row.locator ?? '',
    ...(row.kind === undefined || row.kind === 'hymn' ? {} : {
      page: {
        kind: row.kind, mode: row.mode, ordinal: row.ordinal,
        warrant: row.warrant, warrantConcept: row.warrantConcept,
        warrantStartVerseId: row.warrantStartVerseId, warrantEndVerseId: row.warrantEndVerseId,
        warrantSource: row.warrantSource, warrantLocator: row.warrantLocator,
        sameSubject: row.sameSubject === 1, themeConcept: row.themeConcept, similarWords: row.similarWords,
      },
    }),
  })).sort(compareAliasRows);
}

/**
 * Chains the alias links onto whatever layer fingerprint the database
 * currently carries, from the rows already in its curated_aliases table.
 * Used by the candidate builder AFTER buildSpellingIndex rewrote meta (the
 * alias rows themselves are copied, non-owned, byte-verified bytes). A
 * rowless table is a no-op by design.
 */
export function chainAliasLayerFingerprint(database: SqliteReadWriteDatabase): AliasLayerResult {
  const rows = readCuratedAliasRows(database);
  const previous = (database
    .prepare("SELECT value FROM meta WHERE key = 'layer_fingerprint'")
    .all() as { value: string }[])[0]?.value ?? '';
  if (rows.length === 0) return { aliasCount: 0, layerFingerprint: previous };
  const layerFingerprint = aliasLayerFingerprint(previous, rows);
  database
    .prepare('INSERT OR REPLACE INTO meta(key, value) VALUES (?, ?)')
    .run('layer_fingerprint', layerFingerprint);
  return { aliasCount: rows.length, layerFingerprint };
}

/**
 * What no single row can show: the rows of one key are one page (one mode,
 * passages numbered from 1 without a gap, no hymn beside them), and a theme a
 * result will name holds that exact passage in the layer being shipped.
 */
function assertCoherentPages(
  database: SqliteReadWriteDatabase,
  rows: readonly CompiledAliasRow[],
): void {
  const byKey = new Map<string, CompiledAliasRow[]>();
  for (const row of rows) byKey.set(row.normalizedRaw, [...(byKey.get(row.normalizedRaw) ?? []), row]);
  // Crowd votes can agree with a passage, but never vouch for one (6.2c rule 2).
  const anchor = database.prepare(
    `SELECT 1 AS held FROM concept_anchors
     WHERE concept_id = ? AND start_verse_id = ? AND end_verse_id = ? AND source_id = COALESCE(?, source_id)
       AND source_id <> 'openbible-topics' LIMIT 1`,
  );
  // A follower may be wider than its theme's own passage; the theme must still hold one inside it.
  const anchorInside = database.prepare(
    `SELECT 1 AS held FROM concept_anchors
     WHERE concept_id = ? AND start_verse_id >= ? AND end_verse_id <= ? AND source_id <> 'openbible-topics' LIMIT 1`,
  );
  // Which passage that is was read and named when the page was made, and is not stored: the
  // engine finds it again as the theme's passage inside the row. So there may be only one there,
  // from any source, crowd votes included, or the label could name another than the one read.
  const anchorsInside = database.prepare(
    `SELECT DISTINCT start_verse_id, end_verse_id FROM concept_anchors
     WHERE concept_id = ? AND start_verse_id >= ? AND end_verse_id <= ?`,
  );
  for (const [key, all] of byKey) {
    const pages = all.filter((row) => row.page !== undefined);
    if (pages.length === 0) continue;
    if (pages.length !== all.length) throw new Error(`buildAliasLayer: "${key}" is both a hymn key and a page`);
    if (new Set(pages.map((row) => row.page!.mode)).size !== 1) {
      throw new Error(`buildAliasLayer: the rows of "${key}" do not share one mode`);
    }
    for (const kind of ['answer', 'follow'] as const) {
      const places = pages.filter((row) => row.page!.kind === kind).map((row) => row.page!.ordinal);
      if ((kind === 'answer' && places.length === 0) || places.some((place, index) => place !== index + 1)) {
        throw new Error(`buildAliasLayer: the ${kind} rows of "${key}" are not numbered 1 to ${Math.max(places.length, 1)}`);
      }
    }
    for (const row of pages) {
      const theme = row.page!.themeConcept;
      const holds = row.page!.kind === 'follow' ? anchorInside : anchor;
      if (theme !== null && holds.all(...[theme, row.startVerseId, row.endVerseId, ...(holds === anchor ? [null] : [])]).length === 0) {
        throw new Error(`buildAliasLayer: "${key}" names theme '${theme}' for ${row.startVerseId}-${row.endVerseId}, which it does not hold`);
      }
      if (theme !== null && row.page!.kind === 'follow' && anchor.all(theme, row.startVerseId, row.endVerseId, null).length === 0) {
        const inside = anchorsInside.all(theme, row.startVerseId, row.endVerseId).length;
        if (inside !== 1) {
          throw new Error(`buildAliasLayer: "${key}" follows with ${row.startVerseId}-${row.endVerseId}, wider than any passage of theme '${theme}', and the theme holds ${inside} passages inside it; the label could not say which one was read`);
        }
      }
      // A theme that has let a passage go no longer vouches for a page that rests on it.
      const { warrant, warrantConcept, warrantSource, warrantStartVerseId: from, warrantEndVerseId: to } = row.page!;
      if (warrant === 'anchor' && anchor.all(warrantConcept, from, to, warrantSource).length === 0) {
        throw new Error(`buildAliasLayer: "${key}" rests on ${from}-${to} of theme '${warrantConcept}', which no longer holds it; the page is read again`);
      }
    }
  }
}

/**
 * Builds (or rebuilds) the curated_aliases table from compiled pack rows and
 * chains the fingerprint. G1 runs BEFORE a single row is written, exactly as
 * buildConceptLayer does: an alias pack citing an unadmitted source fails
 * the build, never ships an unattributable row. A page's warrant is a claim
 * about another source, so that source is checked too.
 */
export function buildAliasLayer(
  database: SqliteReadWriteDatabase,
  rows: readonly CompiledAliasRow[],
  manifests: ManifestSet,
): AliasLayerResult {
  if (rows.length === 0) {
    const previous = (database
      .prepare("SELECT value FROM meta WHERE key = 'layer_fingerprint'")
      .all() as { value: string }[])[0]?.value ?? '';
    return { aliasCount: 0, layerFingerprint: previous };
  }

  const failures = checkProvenance({
    manifests,
    citedSourceIds: [...new Set(rows.flatMap((row) =>
      [row.sourceId, ...(row.page?.warrantSource ? [row.page.warrantSource] : [])]))].sort(),
    tier: 'public_distribution',
  });
  if (failures.length > 0) {
    throw new Error(`buildAliasLayer: provenance check failed:\n  ${failures.join('\n  ')}`);
  }

  const sorted = [...rows].sort(compareAliasRows);
  assertCoherentPages(database, sorted);
  const insert = database.prepare(
    `INSERT INTO curated_aliases(title, normalized_raw, concept_id, start_verse_id,
                                 end_verse_id, source_id, weight, locator,
                                 kind, answer_mode, ordinal, warrant, warrant_concept,
                                 warrant_start_verse_id, warrant_end_verse_id,
                                 warrant_source, warrant_locator, same_subject, theme_concept, similar_words)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  database.exec('BEGIN');
  try {
    database.exec('DELETE FROM curated_aliases;');
    for (const row of sorted) {
      insert.run(
        row.title,
        row.normalizedRaw,
        row.conceptId,
        row.startVerseId,
        row.endVerseId,
        row.sourceId,
        row.weight,
        row.locator,
        row.page?.kind ?? 'hymn',
        row.page?.mode ?? null,
        row.page?.ordinal ?? 0,
        row.page?.warrant ?? null,
        row.page?.warrantConcept ?? null,
        row.page?.warrantStartVerseId ?? null,
        row.page?.warrantEndVerseId ?? null,
        row.page?.warrantSource ?? null,
        row.page?.warrantLocator ?? null,
        row.page?.sameSubject ? 1 : 0,
        row.page?.themeConcept ?? null,
        row.page?.similarWords ?? null,
      );
    }
    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }
  return chainAliasLayerFingerprint(database);
}
