/**
 * P02 Item 6a: reads the real lists for the record validator.
 *
 * What exists is read. What does not exist yet (the theme cards,
 * `questions.yaml`, `names.yaml`, `speakers.yaml`, `disputed-passages.yaml`,
 * the exposition texts, Item 7's trigger) is handed to the validator as
 * `null`, and the validator reports every check that needed it as
 * NOT APPLICABLE with the reason. Nothing is guessed in their place.
 *
 * Usage:  npx tsx pipeline/src/readingList/load.ts <repo root> [<ontology/connections at the base commit>]
 *   validates every record file under `ontology/connections/` and exits 1
 *   on any error. With no record file it says so and exits 0.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { parse } from 'yaml';

import { validateRecordFiles, type Lists, type Passage, type ThemeEntry, type TorreyRef } from './records.js';

interface SubsetVerse {
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
}
const jsonl = (path: string): Record<string, unknown>[] =>
  readFileSync(path, 'utf8')
    .split('\n')
    .filter((l) => l.trim().length > 0)
    .map((l) => JSON.parse(l) as Record<string, unknown>);

export function loadLists(repo: string): Lists {
  const list = join(repo, 'ontology', 'reading-list');
  const subset = JSON.parse(readFileSync(join(repo, 'pipeline', 'fixtures', 'web-subset.json'), 'utf8')) as { verses: SubsetVerse[] };
  const text = new Map<string, string>();
  const counts = new Map<string, number>();
  const books: string[] = [];
  for (const v of subset.verses) {
    if (!books.includes(v.book_name)) books.push(v.book_name);
    text.set(`${v.book_name}\u0000${v.chapter}\u0000${v.verse}`, v.text);
    const k = `${v.book_name}\u0000${v.chapter}`;
    counts.set(k, Math.max(counts.get(k) ?? 0, v.verse));
  }

  const hand = new Map<string, Passage[]>();
  for (const h of jsonl(join(list, 'extracts', 'hand-links.jsonl'))) {
    const p: Passage = {
      book: String(h.book),
      from: { chapter: Number(h.chapter), verse: Number(h.verseStart) },
      to: { chapter: Number(h.chapterEnd), verse: Number(h.verseEnd) },
    };
    hand.set(String(h.theme), [...(hand.get(String(h.theme)) ?? []), p]);
  }
  const ids = JSON.parse(readFileSync(join(list, 'theme-ids.json'), 'utf8')) as { themes: { id: string; file: string; status: string }[] };
  const themes = new Map<string, ThemeEntry>();
  for (const t of ids.themes) {
    const path = join(repo, 'ontology', 'concepts', `${t.file}.yaml`);
    const wordings: string[] = [];
    if (t.status === 'shipped') {
      const doc = parse(readFileSync(path, 'utf8')) as { lexicon?: unknown[] };
      for (const w of doc.lexicon ?? []) if (typeof w === 'string') wordings.push(w);
    }
    themes.set(t.id, { id: t.id, notShipped: t.status !== 'shipped', wordings, handLinks: hand.get(t.id) ?? [], card: null });
  }
  const torrey = jsonl(join(list, 'extracts', 'torrey-refs.jsonl'))
    .filter((t) => !t.not_in_this_text)
    .map((t): TorreyRef => ({ heading: String(t.heading), book: String(t.book), chapter: Number(t.chapter), verseStart: Number(t.verseStart), verseEnd: Number(t.verseEnd) }));

  return {
    books,
    lastVerse: (book, chapter) => counts.get(`${book}\u0000${chapter}`),
    verseText: (book, chapter, verse) => text.get(`${book}\u0000${chapter}\u0000${verse}`),
    themes,
    torrey,
    torreyThemes: null,
    // not built yet: each makes the validator report its checks as not applicable, with the reason
    subjects: null,
    disputed: null,
    speakers: null,
    questions: null,
    names: null,
    qualifies: null,
    expositionHas: null,
    readerBatches: new Map(),
    results: new Map(),
  };
}

/**
 * `previousDir`: the same folder at the base commit (CI checks it out), for the status-transition check. Without it
 * that check is reported as not applicable on every record, and no record can be eligible.
 */
function main(repo: string, previousDir?: string): number {
  const dir = join(repo, 'ontology', 'connections');
  const recordFiles = (d: string): string[] => (existsSync(d) ? readdirSync(d, { recursive: true }).map(String).filter((f) => f.endsWith('.jsonl') && !/(^|[\\/])(coverage|reviews)[\\/]/.test(f)) : []);
  const files = recordFiles(dir);
  // every file of the base commit is read, whether or not it still exists: a deleted file is deleted records
  const filesBefore = previousDir ? recordFiles(previousDir) : [];
  if (files.length === 0 && filesBefore.length === 0) {
    console.log('No record file under ontology/connections/: nothing to validate. This is NOT a pass of any record.');
    return 0;
  }
  const lists = loadLists(repo);
  let problems = 0;
  // The reading's files are one set, and the pilot's are another: pilot records are stored apart and validated on their own.
  const isPilot = (f: string): boolean => /(^|[\\/])pilot[\\/]/.test(f);
  for (const [name, group] of [['the reading', files.filter((f) => !isPilot(f))], ['the pilot', files.filter(isPilot)]] as const) {
    const groupBefore = filesBefore.filter((f) => isPilot(f) === (name === 'the pilot'));
    if (group.length === 0 && groupBefore.length === 0) continue;
    const now = new Map(group.sort().map((f) => [f, jsonl(join(dir, f))]));
    const before = previousDir ? groupBefore.flatMap((f) => jsonl(join(previousDir, f))) : undefined;
    const report = validateRecordFiles(now, lists, { previous: before, today: new Date().toISOString().slice(0, 10) });
    for (const e of report.errors) console.log(`${name}: ${e.record}: ${e.field}: ${e.message}`);
    for (const c of report.cautions) console.log(`${name}: CAUTION ${c.record}: ${c.field}: ${c.message}`);
    for (const n of report.notApplicable) console.log(`${name}: NOT APPLICABLE (${n.records.length} records): ${n.check}: ${n.reason}`);
    problems += report.errors.length;
  }
  console.log(`Problems: ${problems}`);
  return problems === 0 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exit(main(resolve(process.argv[2] ?? '.'), process.argv[3] ? resolve(process.argv[3]) : undefined));
