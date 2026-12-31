/**
 * P02 Item 6a, "Review procedure": the second reader's papers. Nothing here
 * changes a search result, and the engine build reads none of it.
 *
 *   npx tsx pipeline/scripts/readingReview.ts blind <out dir> <readers> <extra.json>
 *       one paper a reader (`blind-<n>.txt`): the text of each chapter, the theme cards, and the passage and theme of
 *       every graded record there. No grade, no reason, no source, and nothing that tells which reader wrote what.
 *       <extra.json> is [{id, ref, theme}]: the calibration pairs, printed as passages that stand alone.
 *       `key.json` says which number is which record; the readers never see it.
 *   npx tsx pipeline/scripts/readingReview.ts rows <out dir>
 *       after every `blind-<n>.answers.jsonl` is in: `rows-<n>.txt`, the row as it would be shown and what the record
 *       says of it, for every record that both readings leave at central or direct. Its grade is still not shown.
 *   npx tsx pipeline/scripts/readingReview.ts paper <out.txt> <items.json>
 *       one paper of [{id, ref, theme}], for the third reading of the miss check
 *   npx tsx pipeline/scripts/readingReview.ts merge <out dir> <second reader's model>
 *       writes `<pilot>/reviews/<book>.jsonl` and prints how the two readings compare.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { overlaps, parseRef, raisedByThird, slug, type Passage, type Review } from '../src/readingList/records.js';
import { arr, cardText, compile, lists, obj, PILOT, range, sheetFiles, str, type Obj } from './readingDesk.js';

const GRADES = ['central', 'direct', 'supporting', 'not-about'];
const rank = (g: string): number => (g === 'excluded' ? 3 : GRADES.indexOf(g)); // a card that rules it out is a "no"
const lower = (a: string, b: string): string => (rank(a) >= rank(b) ? a : b);
const jsonl = (p: string): Obj[] => (existsSync(p) ? readFileSync(p, 'utf8').split('\n').filter((l) => l.trim() !== '').map((l) => obj(JSON.parse(l))) : []);

interface Item {
  n: string;
  reader: number;
  /** a record's id, or a calibration pair's */
  record?: string;
  pair?: string;
  book: string;
}
interface Block {
  book: string;
  text: string[];
  themes: string[];
  ask: { passage: Passage; theme: string; record?: string; pair?: string }[];
}

const records = (): Obj[] => sheetFiles().map(compile).flatMap((c) => c.records.filter((r) => r.status !== 'note'));

function textOf(p: Passage, before: number, after: number): string[] {
  const out: string[] = [];
  const one = (c: number, v: number, context: boolean): void => {
    const t = lists.verseText(p.book, c, v);
    if (t !== undefined) out.push(`${context ? '(context) ' : ''}${c}:${v} ${t}`);
  };
  for (let v = Math.max(1, p.from.verse - before); v < p.from.verse; v++) one(p.from.chapter, v, true);
  if (p.from.verse === 1 && p.from.chapter > 1) for (let v = Math.max(1, (lists.lastVerse(p.book, p.from.chapter - 1) ?? 1) - before + 1); v <= (lists.lastVerse(p.book, p.from.chapter - 1) ?? 0); v++) one(p.from.chapter - 1, v, true);
  for (let c = p.from.chapter; c <= p.to.chapter; c++) for (let v = c === p.from.chapter ? p.from.verse : 1; v <= (c === p.to.chapter ? p.to.verse : (lists.lastVerse(p.book, c) ?? 0)); v++) one(c, v, false);
  const last = lists.lastVerse(p.book, p.to.chapter) ?? 0;
  for (let v = p.to.verse + 1; v <= p.to.verse + after; v++) (v <= last ? one(p.to.chapter, v, true) : one(p.to.chapter + 1, v - last, true));
  out.push(...(lists.speakers ?? []).filter((x) => overlaps(x.passage, p)).map((x) => `[speaker ${range(x.passage)} ${x.speaker}: ${x.treatedAs}]`));
  out.push(...(lists.disputed ?? []).filter((x) => overlaps(x.passage, p)).map((x) => `[disputed ${range(x.passage)} ${x.subject}: ${x.side}]`));
  return out;
}

function blind(out: string, readers: number, extra: string): void {
  const blocks: Block[] = [];
  for (const f of sheetFiles()) {
    const c = compile(f);
    const ask = c.records.filter((r) => r.status !== 'note').map((r) => ({ passage: r.passage as Passage, theme: str(r.theme), record: str(r.id) }));
    if (!ask.length) continue;
    ask.sort((a, b) => a.passage.from.verse - b.passage.from.verse || a.theme.localeCompare(b.theme));
    const end = ask.map((a) => a.passage.to).sort((a, b) => b.chapter - a.chapter || b.verse - a.verse)[0]!;
    const whole: Passage = { book: c.book, from: { chapter: c.chapter, verse: 1 }, to: end.chapter > c.chapter ? end : { chapter: c.chapter, verse: lists.lastVerse(c.book, c.chapter)! } };
    blocks.push({ book: c.book, text: textOf(whole, 3, 3), themes: [...new Set(ask.map((a) => a.theme))].sort(), ask });
  }
  const total = blocks.reduce((n, b) => n + b.ask.length, 0);
  const papers: Block[][] = Array.from({ length: readers }, () => []);
  let at = 0;
  let sum = 0;
  for (const b of blocks) {
    if (sum >= ((at + 1) * total) / readers && at < readers - 1) at++;
    papers[at]!.push(b);
    sum += b.ask.length;
  }
  // the pairs that stand alone go in turn to the readers, each between two chapters
  (JSON.parse(readFileSync(resolve(extra), 'utf8')) as Obj[]).forEach((x, i) => {
    const p = parseRef(str(x.ref), lists);
    if (!p) throw new Error(`${str(x.ref)} is not a passage of the text`);
    const paper = papers[i % readers]!;
    paper.splice(1 + ((i * 2) % Math.max(1, paper.length - 1)), 0, { book: p.book, text: textOf(p, 4, 4), themes: [str(x.theme)], ask: [{ passage: p, theme: str(x.theme), pair: str(x.id) }] });
  });
  const key: Item[] = [];
  mkdirSync(out, { recursive: true });
  papers.forEach((paper, i) => {
    const lines: string[] = [];
    let n = 0;
    for (const b of paper) {
      lines.push(`\n=================== ${b.book}`, ...b.text, '\n--- the themes asked about here', ...b.themes.map((t) => cardText(t, false)), '\n--- grade each');
      for (const a of b.ask) {
        const id = `${i + 1}-${String(++n).padStart(3, '0')}`;
        lines.push(`${id} | ${b.book} ${range(a.passage)} | ${a.theme}`);
        key.push({ n: id, reader: i + 1, book: b.book, ...(a.record !== undefined ? { record: a.record } : { pair: a.pair! }) });
      }
    }
    writeFileSync(join(out, `blind-${i + 1}.txt`), `${lines.join('\n')}\n`);
    console.log(`blind-${i + 1}.txt: ${n} to grade, ${Math.round(lines.join('\n').length / 1024)} KB: ${[...new Set(paper.map((b) => b.book))].join(', ')}`);
  });
  writeFileSync(join(out, 'key.json'), JSON.stringify(key, null, 1));
}

const keyOf = (out: string): Item[] => JSON.parse(readFileSync(join(out, 'key.json'), 'utf8')) as Item[];
/** every answer to the blind papers, by number; an unanswered or unreadable one stops the work */
function answers(out: string, name: 'blind' | 'rows', wanted: readonly string[]): Map<string, Obj> {
  const got = new Map<string, Obj>();
  for (const i of new Set(keyOf(out).map((k) => k.reader))) for (const a of jsonl(join(out, `${name}-${i}.answers.jsonl`))) got.set(str(a.id), a);
  const missing = wanted.filter((w) => !got.has(w));
  if (missing.length) throw new Error(`${missing.length} without an answer: ${missing.slice(0, 12).join(', ')}`);
  if (name === 'blind') for (const [id, a] of got) if (rank(str(a.g)) < 0 && a.g !== 'doubt') throw new Error(`${id}: "${str(a.g)}" is not a grade`);
  return got;
}
/** the third readers' answers, `third.jsonl` in the same folder: {record_id, grade, safe, reason} (section 10) */
const thirds = (out: string): Map<string, Obj[]> => {
  const by = new Map<string, Obj[]>();
  for (const x of jsonl(join(out, 'third.jsonl'))) by.set(str(x.record_id), [...(by.get(str(x.record_id)) ?? []), x]);
  return by;
};
const wasSupporting = (): ReadonlySet<string> => new Set(sheetFiles().map(compile).flatMap((c) => c.was));
/** the reviews of one record: the first reader's grade, the second's blind answer, and any third reader's */
function votes(r: Obj, a: Obj, third: readonly Obj[], was: ReadonlySet<string>, model: string): Obj[] {
  const id = str(r.id);
  return [
    { record_id: id, role: 'first-reader', model, grade: was.has(id) ? 'supporting' : r.grade },
    { record_id: id, role: 'second-reader', model, grade: a.g === 'excluded' ? 'not-about' : str(a.g), reason: a.r, ...(a.s !== undefined ? { safe: a.s } : {}), ...(a.for !== undefined ? { unsafe_for: a.for } : {}) },
    ...third.map((x) => ({ record_id: id, role: 'third-reader', model, grade: x.grade === 'excluded' ? 'not-about' : x.grade, reason: x.reason, ...(x.safe !== undefined ? { safe: x.safe } : {}), ...(x.critic_answers !== undefined ? { critic_answers: x.critic_answers } : {}) })),
  ];
}
const stillShown = (vs: readonly Obj[]): boolean => raisedByThird(vs as unknown as Review[]) || vs.filter((v) => v.role !== 'third-reader').every((v) => v.grade === 'central' || v.grade === 'direct');

/** a paper for a third reading: the given pairs, grouped by chapter, with nothing that tells who proposed them */
function paper(file: string, items: string): void {
  const byChapter = new Map<string, { id: string; passage: Passage; theme: string }[]>();
  for (const x of JSON.parse(readFileSync(resolve(items), 'utf8')) as Obj[]) {
    const p = parseRef(str(x.ref), lists);
    if (!p) throw new Error(`${str(x.ref)} is not a passage of the text`);
    const k = `${p.book} ${p.from.chapter}`;
    byChapter.set(k, [...(byChapter.get(k) ?? []), { id: str(x.id), passage: p, theme: str(x.theme) }]);
  }
  const lines: string[] = [];
  for (const [k, xs] of byChapter) {
    const p = xs[0]!.passage;
    lines.push(`\n=================== ${k}`, ...textOf({ book: p.book, from: { chapter: p.from.chapter, verse: 1 }, to: { chapter: p.from.chapter, verse: lists.lastVerse(p.book, p.from.chapter)! } }, 3, 3));
    lines.push('\n--- the themes asked about here', ...[...new Set(xs.map((x) => x.theme))].sort().map((t) => cardText(t, false)), '\n--- grade each');
    for (const x of xs.sort((a, b) => a.passage.from.verse - b.passage.from.verse || a.theme.localeCompare(b.theme))) lines.push(`${x.id} | ${k.replace(/ \d+$/, '')} ${range(x.passage)} | ${x.theme}`);
  }
  writeFileSync(file, `${lines.join('\n')}\n`);
}

function rows(out: string): void {
  const key = keyOf(out);
  const said = answers(out, 'blind', key.map((k) => k.n));
  const all = new Map(records().map((r) => [str(r.id), r]));
  const [third, was] = [thirds(out), wasSupporting()];
  for (const i of new Set(key.map((k) => k.reader))) {
    const lines: string[] = [];
    let n = 0;
    for (const k of key.filter((x) => x.reader === i && x.record !== undefined)) {
      const r = all.get(k.record!)!;
      if (!stillShown(votes(r, said.get(k.n)!, third.get(k.record!) ?? [], was, ''))) continue;
      n++;
      const p = r.passage as Passage;
      lines.push(`\n${k.n} | ${p.book} ${range(p)} | ${str(r.theme)} | search: ${str(r.test_search)}`);
      const put = (name: string, v: unknown): void => void (v !== undefined && !(Array.isArray(v) && v.length === 0) && lines.push(`   ${name}: ${typeof v === 'string' ? v : JSON.stringify(v)}`));
      put('quotes', r.quotes);
      put('why', r.why);
      put('speakers', `${arr(r.speakers).map(str).join(', ')} (${str(r.scripture_treats_words_as)}); mode ${str(r.mode)}; polarity ${str(r.polarity)}`);
      put('addressed to', r.addressed_to);
      put('reach', r.reach);
      for (const x of arr(r.sources).map(obj)) put(`source ${str(x.id)} ${str(x.locator)}`, x.sentence ?? x.point);
      put('fulfils', r.claims_fulfilment === undefined ? undefined : `${str(r.claims_fulfilment)} ${str(r.nt_link)}`);
      put('label', r.disputed_question === undefined ? undefined : `${str(r.disputed_question)}: ${str(r.side)}`);
      put('answers the question', r.answers_question);
      put('names', r.names);
      put('must not answer', r.must_not_answer);
      put('safe', r.safe_in_distress);
    }
    writeFileSync(join(out, `rows-${i}.txt`), `${lines.join('\n')}\n`);
    console.log(`rows-${i}.txt: ${n} rows, ${Math.round(lines.join('\n').length / 1024)} KB`);
  }
}

function merge(out: string, model: string): void {
  const key = keyOf(out).filter((k) => k.record !== undefined);
  const said = answers(out, 'blind', key.map((k) => k.n));
  const all = new Map(records().map((r) => [str(r.id), r]));
  const [third, was] = [thirds(out), wasSupporting()];
  const of = (k: Item): Obj[] => votes(all.get(k.record!)!, said.get(k.n)!, third.get(k.record!) ?? [], was, model);
  const checked = answers(out, 'rows', key.filter((k) => stillShown(of(k))).map((k) => k.n));
  const files = new Map<string, string[]>();
  const table = new Map<string, number>();
  const count = (k: string): void => void table.set(k, (table.get(k) ?? 0) + 1);
  for (const k of key) {
    const r = all.get(k.record!)!;
    const a = said.get(k.n)!;
    const b = checked.get(k.n);
    const second = a.g === 'excluded' ? 'not-about' : str(a.g);
    count(`${str(r.grade)} -> ${second}`);
    const put = (x: Obj): void => void files.set(k.book, [...(files.get(k.book) ?? []), JSON.stringify(x)]);
    of(k).forEach(put);
    if (b && b.ok !== true) {
      count(`row check: ${str(b.verdict)}`);
      const grade = b.verdict === 'drop' ? 'doubt' : b.verdict === 'lower' ? lower('supporting', second) : second;
      put({ record_id: r.id, role: 'second-reader', model, grade, row_check: b.verdict, reason: arr(b.wrong).map(str).join('; '), ...(b.verdict === 'unsafe' ? { safe: 'no' } : {}) });
    }
  }
  mkdirSync(join(PILOT, 'reviews'), { recursive: true });
  for (const [book, lines] of files) writeFileSync(join(PILOT, 'reviews', `${slug(book)}.jsonl`), `${lines.join('\n')}\n`);
  for (const [k, n] of [...table].sort()) console.log(`${k}: ${n}`);
}

const [command, out, ...rest] = process.argv.slice(2);
if (command === 'blind' && out && rest.length === 2) blind(resolve(out), Number(rest[0]), rest[1]!);
else if (command === 'paper' && out && rest.length === 1) paper(resolve(out), rest[0]!);
else if (command === 'rows' && out) rows(resolve(out));
else if (command === 'merge' && out && rest.length === 1) merge(resolve(out), rest[0]!);
else {
  console.error('usage: readingReview.ts blind <dir> <readers> <extra.json> | rows <dir> | paper <file> <items.json> | merge <dir> <model>');
  process.exitCode = 2;
}
