/**
 * Writes settled corrections into a reading's sheets and keeps everything else as the reader wrote it.
 *
 *   READING_DIR=… npx tsx pipeline/scripts/readingPatch.ts <patches.jsonl>
 *
 * One JSON line a record: {"chapter":8,"book":"Matthew","at":"8:5-13","theme":"faith","set":{"why":"…","label":null}}.
 * `null` takes a field out. `set.at` changes the range. A patch that finds no record, or two, stops the work before
 * anything is written. Nothing here changes a search result.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { isMap, isSeq, parseDocument, type Document, type YAMLMap } from 'yaml';

import { slug } from '../src/readingList/records.js';
import { PILOT } from './readingDesk.js';

interface Patch {
  book: string;
  chapter: number;
  at: string;
  theme: string;
  set: Record<string, unknown>;
}
const docs = new Map<string, Document>();
let n = 0;
for (const line of readFileSync(process.argv[2]!, 'utf8').split('\n').filter((l) => l.trim() !== '')) {
  const p = JSON.parse(line) as Patch;
  const path = join(PILOT, 'sheets', slug(p.book), `${p.chapter}.yaml`);
  const doc = docs.get(path) ?? parseDocument(readFileSync(path, 'utf8'));
  docs.set(path, doc);
  const records = doc.get('records');
  const hit = isSeq(records) ? records.items.filter((x): x is YAMLMap => isMap(x) && String(x.get('at')) === p.at && String(x.get('theme')) === p.theme) : [];
  if (hit.length !== 1) throw new Error(`${p.book} ${p.at} ${p.theme}: ${hit.length} records`);
  for (const [k, v] of Object.entries(p.set)) v === null ? hit[0]!.delete(k) : hit[0]!.set(k, doc.createNode(v, { flow: typeof v === 'object' }));
  n++;
}
for (const [path, doc] of docs) writeFileSync(path, doc.toString({ lineWidth: 0, flowCollectionPadding: false }));
console.log(`${n} records changed in ${docs.size} sheets`);
