/**
 * Writes `ontology/aliases/anchors-base.json`: every theme anchor of the base
 * build whose source is not a crowd vote. It is the closed set a page's
 * `anchor` warrant may name (DOCTRINAL-BASIS 6.2c rule 2), so it was generated
 * once, from a source build of `86c59fd`, and the register lint refuses any
 * change to it.
 *
 *   npx tsx scripts/generateAnchorsBase.ts --database <built content.db> [--check]
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { BOOKS } from '../src/books.js';
import type { BaseAnchor } from '../src/importers/aliasImporter.js';
import { parseAnchorRef } from '../src/importers/ontologyImporter.js';
import { ANCHORS_BASE_PATH } from '../src/loadAnswerPages.js';
import { parseVerseId } from '../src/verseId.js';

/** The one source whose anchors come from votes. */
const CROWD_SOURCES = new Set(['openbible-topics']);

function rangeLabel(start: number, end: number): string {
  const from = parseVerseId(start);
  const to = parseVerseId(end);
  const head = `${BOOKS.find((book) => book.id === from.bookId)!.name} ${from.chapter}:${from.verse}`;
  if (start === end) return head;
  return from.chapter === to.chapter ? `${head}-${to.verse}` : `${head}-${to.chapter}:${to.verse}`;
}

export function readAnchorsBase(databasePath: string): readonly BaseAnchor[] {
  const database = new DatabaseSync(databasePath, { readOnly: true });
  try {
    const rows = database.prepare(
      `SELECT concept_id AS concept, start_verse_id AS start, end_verse_id AS end, source_id AS source, locator
       FROM concept_anchors ORDER BY concept_id, start_verse_id, end_verse_id, source_id`,
    ).all() as { concept: string; start: number; end: number; source: string; locator: string }[];
    return rows.filter((row) => !CROWD_SOURCES.has(row.source)).map(({ start, end, ...row }) => {
      const range = rangeLabel(start, end);
      const back = parseAnchorRef(range);
      if (back?.start !== start || back.end !== end) throw new Error(`${row.concept}: ${range} does not read back as ${start}-${end}`);
      return { concept: row.concept, range, source: row.source, locator: row.locator };
    });
  } finally {
    database.close();
  }
}

if (process.argv[1]?.endsWith('generateAnchorsBase.ts')) {
  const at = process.argv.indexOf('--database');
  const databasePath = process.argv[at + 1];
  if (at < 0 || databasePath === undefined) throw new Error('generateAnchorsBase: --database <path> is required');
  const anchors = readAnchorsBase(databasePath);
  const text = `[\n${anchors.map((anchor) => `  ${JSON.stringify(anchor)}`).join(',\n')}\n]\n`;
  const target = join(import.meta.dirname, '..', '..', ANCHORS_BASE_PATH);
  if (process.argv.includes('--check')) {
    if (readFileSync(target, 'utf8') !== text) throw new Error(`${ANCHORS_BASE_PATH} is not what this database gives`);
    process.stdout.write(`${ANCHORS_BASE_PATH}: equal to the database, ${anchors.length} anchors\n`);
  } else {
    writeFileSync(target, text);
    process.stdout.write(`${ANCHORS_BASE_PATH}: ${anchors.length} anchors written\n`);
  }
}
