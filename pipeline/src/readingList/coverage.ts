/**
 * P02 Item 6a: validators for the two files that stand beside the records.
 *
 * 1. The COVERAGE LOG (`ontology/connections/coverage/<book>.jsonl`, one
 *    line per chapter): which verses were read as which units, and the
 *    ruling on every shortlist candidate. It is what makes "every verse was
 *    read and every candidate was ruled on" checkable (Must 11 and 12).
 * 2. The BATCH RESULT FILE (`ontology/connections/batches/<check-batch>.json`)
 *    and the register of reader batches. No record can be eligible until
 *    its check batch has a result file whose verdict is "pass"; this file
 *    recomputes that verdict from the counts so that a written "pass" over
 *    failing counts is refused.
 *
 * No I/O here. Nothing in this file is read by the engine build.
 */

import { GRADES, slug, wordCount, type Issue } from './records.js';

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isInt = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x);

// ------------------------------------------------------------ coverage log

export interface ShortlistCandidates {
  themes: readonly string[];
  torrey: readonly { heading: string; verseStart: number }[];
}
export interface CoverageContext {
  chapterCount: number;
  /** how many verses of the chapter the text holds */
  verseCount(chapter: number): number | undefined;
  /** the number of the chapter's last verse (larger than the count where the translation leaves a verse out) */
  lastVerse(chapter: number): number | undefined;
  /** the committed shortlist of a chapter */
  shortlist(chapter: number): ShortlistCandidates | undefined;
  themeIds: ReadonlySet<string>;
  /** ids of the records in this book's record file */
  recordIds: ReadonlySet<string>;
}
/** `yes`: the candidate became a record. The other three are a recorded no, each with a reason. */
export const RULINGS = ['record', 'not-about', 'no-fitting-theme', 'excluded'] as const;

export function validateCoverage(book: string, lines: readonly unknown[], ctx: CoverageContext): Issue[] {
  const errors: Issue[] = [];
  const seen = new Set<number>();
  const listed = new Set<string>();
  lines.forEach((raw, index) => {
    const chapter = isObj(raw) && isInt(raw.chapter) ? raw.chapter : null;
    const label = chapter === null ? `#${index}` : `${book} ${chapter}`;
    const err = (field: string, message: string): void => void errors.push({ record: label, field, message });
    if (!isObj(raw) || chapter === null || raw.book !== book) return err('line', `each line is one chapter of ${book}: {book, chapter, verse_count, units, records, rulings}`);
    if (seen.has(chapter)) err('chapter', 'has two lines');
    seen.add(chapter);
    const count = ctx.verseCount(chapter);
    const n = ctx.lastVerse(chapter);
    if (n === undefined || count === undefined) return err('chapter', 'is not a chapter of the book');
    if (raw.verse_count !== count) err('verse_count', `is ${String(raw.verse_count)}; the text has ${count}`);

    // units: every verse belongs to exactly one unit, in order
    if (!Array.isArray(raw.units) || raw.units.length === 0) err('units', 'must be a non-empty list of {from, to, about}');
    else {
      let next = 1;
      for (const u of raw.units) {
        if (!isObj(u) || !isInt(u.from) || !isInt(u.to) || u.from > u.to) {
          err('units', 'each unit is {from, to, about} with from not after to');
          continue;
        }
        if (u.from !== next) err('units', `the unit ${u.from}-${u.to} does not begin where the last ended (verse ${next}): every verse belongs to exactly one unit, in order`);
        next = u.to + 1;
        if (!isStr(u.about)) err('units', `the unit ${u.from}-${u.to} has no line saying what it is about`);
        else if (wordCount(u.about) > 20) err('units', `the unit ${u.from}-${u.to} is described in ${wordCount(u.about)} words; 20 at most`);
        if (u.to - u.from + 1 > 30 && !isStr(u.reason)) err('units', `the unit ${u.from}-${u.to} is longer than 30 verses and gives no reason (a single speech, a psalm, a genealogy)`);
      }
      if (next !== n + 1) err('units', `the units end at verse ${next - 1}; the chapter has ${n}`);
    }

    // records written from this chapter (a record that crosses a chapter break is filed under its first chapter)
    const prefix = `${slug(book)}/${chapter}.`;
    if (!Array.isArray(raw.records) || !raw.records.every(isStr)) err('records', 'must be a list of record ids');
    else {
      for (const id of raw.records) {
        listed.add(id);
        if (!ctx.recordIds.has(id)) err('records', `"${id}" is not in the record file`);
        else if (!id.startsWith(prefix)) err('records', `"${id}" does not begin in this chapter`);
      }
    }

    // a ruling on every shortlist candidate
    const short = ctx.shortlist(chapter);
    const ruledThemes = new Set<string>();
    const ruledTorrey = new Set<string>();
    if (!Array.isArray(raw.rulings)) err('rulings', 'must be a list');
    else
      for (const g of raw.rulings) {
        const c = isObj(g) ? g.candidate : null;
        if (!isObj(g) || !isObj(c) || !(RULINGS as readonly unknown[]).includes(g.ruling)) {
          err('rulings', `each ruling is {candidate, ruling (${RULINGS.join(', ')}), reason or record}`);
          continue;
        }
        let what: string;
        if (c.kind === 'theme' && isStr(c.theme)) {
          what = c.theme;
          if (!ctx.themeIds.has(c.theme)) err('rulings', `"${c.theme}" is not an id on the theme list`);
          if (g.ruling === 'no-fitting-theme') err('rulings', `"${c.theme}": "no fitting theme" is a ruling on a Torrey heading, not on a theme`);
          ruledThemes.add(c.theme);
        } else if (c.kind === 'torrey' && isStr(c.heading) && isInt(c.verse)) {
          what = `Torrey "${c.heading}" at verse ${c.verse}`;
          ruledTorrey.add(`${c.heading}\u0000${c.verse}`);
        } else {
          err('rulings', 'a candidate is {kind: "theme", theme} or {kind: "torrey", heading, verse}');
          continue;
        }
        if (g.ruling === 'record') {
          if (!isStr(g.record) || !ctx.recordIds.has(g.record)) err('rulings', `${what}: "became a record" names the record, and it must be in the record file`);
          else if (c.kind === 'theme' && !g.record.endsWith(`/${String(c.theme)}`)) err('rulings', `${what}: the record named is under another theme`);
        } else if (!isStr(g.reason)) err('rulings', `${what}: a "no" carries a reason`);
        else if (wordCount(g.reason) > 15) err('rulings', `${what}: the reason is ${wordCount(g.reason)} words; 15 at most`);
      }
    if (!short) err('rulings', 'the chapter has no committed shortlist to check against');
    else {
      for (const t of short.themes) if (!ruledThemes.has(t)) err('rulings', `the shortlist candidate "${t}" has no ruling`);
      for (const t of short.torrey) if (!ruledTorrey.has(`${t.heading}\u0000${t.verseStart}`)) err('rulings', `the shortlist candidate Torrey "${t.heading}" at verse ${t.verseStart} has no ruling`);
    }
  });
  for (let c = 1; c <= ctx.chapterCount; c++) if (!seen.has(c)) errors.push({ record: `${book} ${c}`, field: 'chapter', message: 'has no line in the coverage log' });
  for (const id of ctx.recordIds) if (!listed.has(id)) errors.push({ record: id, field: 'records', message: 'is in the record file and on no chapter\u2019s line of the coverage log' });
  return errors;
}

// ------------------------------------------------- batches and result files

/** The nine check batches, fixed by the plan. `pilot` is the tenth, scratch-only. */
export const CHECK_BATCHES: Readonly<Record<string, readonly string[]>> = {
  'genesis-to-deuteronomy': ['Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy'],
  'joshua-to-2-samuel': ['Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel'],
  '1-kings-to-esther': ['1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther'],
  'job-proverbs-ecclesiastes-song': ['Job', 'Proverbs', 'Ecclesiastes', 'Song of Solomon'],
  psalms: ['Psalms'],
  'isaiah-to-daniel': ['Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel'],
  'hosea-to-malachi': ['Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi'],
  'matthew-to-john': ['Matthew', 'Mark', 'Luke', 'John'],
  'acts-to-revelation': ['Acts', 'Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians', 'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude', 'Revelation'],
};
export const PILOT = 'pilot';
/** a reader batch is what one thread reads at a sitting */
export const READER_BATCH_MAX_VERSES = 1500;

export interface BatchContext {
  /** how many verses of the chapter the text holds */
  verseCount(book: string, chapter: number): number | undefined;
  chapterCount(book: string): number | undefined;
}
export interface ReaderBatchEntry {
  id: string;
  check_batch: string;
  spans: { book: string; from_chapter: number; to_chapter: number }[];
}

export function validateReaderBatches(entries: readonly unknown[], ctx: BatchContext): Issue[] {
  const errors: Issue[] = [];
  const ids = new Set<string>();
  entries.forEach((raw, index) => {
    const label = isObj(raw) && isStr(raw.id) ? raw.id : `#${index}`;
    const err = (field: string, message: string): void => void errors.push({ record: label, field, message });
    if (!isObj(raw) || !isStr(raw.id) || !isStr(raw.check_batch) || !Array.isArray(raw.spans) || raw.spans.length === 0) return err('batch', 'a reader batch is {id, check_batch, spans: [{book, from_chapter, to_chapter}]}');
    if (ids.has(raw.id)) err('id', 'is registered twice');
    ids.add(raw.id);
    const books = raw.check_batch === PILOT ? null : CHECK_BATCHES[raw.check_batch];
    if (books === undefined) err('check_batch', `must be one of the nine check batches or "${PILOT}"`);
    let verses = 0;
    for (const s of raw.spans) {
      if (!isObj(s) || !isStr(s.book) || !isInt(s.from_chapter) || !isInt(s.to_chapter) || s.from_chapter > s.to_chapter) {
        err('spans', 'each span is {book, from_chapter, to_chapter}');
        continue;
      }
      if (books && !books.includes(s.book)) err('spans', `${s.book} is not a book of ${raw.check_batch}`);
      for (let c = s.from_chapter; c <= s.to_chapter; c++) {
        const n = ctx.verseCount(s.book, c);
        if (n === undefined) {
          err('spans', `${s.book} ${c} is not a chapter of the text`);
          break;
        }
        verses += n;
      }
    }
    if (verses > READER_BATCH_MAX_VERSES) err('spans', `covers ${verses} verses; a reader batch is ${READER_BATCH_MAX_VERSES} at most`);
  });
  return errors;
}

const CALIBRATION_KINDS = ['grade', 'speakers', 'polarity', 'promise-terms'] as const;
const rank = (g: unknown): number => (GRADES as readonly unknown[]).indexOf(g);

export interface ResultReport {
  errors: Issue[];
  /** what the counts themselves say, whatever the file's `verdict` line says */
  computed: 'pass' | 'fail' | null;
}

/**
 * `registered`: reader batch id to its check batch (from the register).
 * `opts.build === 'real'` refuses the pilot's file, which is scratch-only.
 */
export function validateBatchResult(raw: unknown, registered: ReadonlyMap<string, string>, ctx: BatchContext, opts: { build?: 'scratch' | 'real' } = {}): ResultReport {
  const errors: Issue[] = [];
  const label = isObj(raw) && isStr(raw.check_batch) ? raw.check_batch : 'result file';
  const err = (field: string, message: string): void => void errors.push({ record: label, field, message });
  if (!isObj(raw)) {
    err('file', 'a result file is one JSON object');
    return { errors, computed: null };
  }
  const batch = raw.check_batch;
  const isPilot = batch === PILOT;
  const books = isStr(batch) && !isPilot ? CHECK_BATCHES[batch] : undefined;
  if (!isStr(batch) || (!isPilot && !books)) err('check_batch', `must be one of the nine check batches or "${PILOT}"`);
  if (isPilot && raw.scratch_only !== true) err('scratch_only', 'the pilot\u2019s result file is marked scratch_only: true');
  if (!isPilot && raw.scratch_only !== undefined) err('scratch_only', 'only the pilot\u2019s result file is scratch-only');
  if (isPilot && opts.build === 'real') err('check_batch', 'the pilot\u2019s result file is refused for a real build');
  if (!isStr(raw.date) || !/^\d{4}-\d{2}-\d{2}$/.test(raw.date)) err('date', 'must be a date, YYYY-MM-DD');
  if (!Array.isArray(raw.reader_batches) || raw.reader_batches.length === 0 || !raw.reader_batches.every(isStr)) err('reader_batches', 'must list the reader batches of this check batch');
  else for (const id of raw.reader_batches) if (registered.get(id) !== batch) err('reader_batches', `"${id}" is not registered to this check batch`);

  let chapters = 0;
  if (books) for (const b of books) chapters += ctx.chapterCount(b) ?? 0;
  else if (isPilot && isInt(raw.chapters)) chapters = raw.chapters;
  if (isPilot && !isInt(raw.chapters)) err('chapters', 'the pilot states how many chapters it read');

  let failed = false;

  // 1. calibration: 40 passages with outcomes fixed beforehand
  const cal = raw.calibration;
  if (!isObj(cal) || !isStr(cal.seed) || !Array.isArray(cal.passages)) err('calibration', 'is {seed, passages: [{id, kind, known_good, highest_allowed, first, second}]}');
  else {
    const ps = cal.passages.filter(isObj);
    if (cal.passages.length !== 40 || ps.length !== 40) err('calibration', `has ${cal.passages.length} passages; 40 are required`);
    for (const k of CALIBRATION_KINDS) {
      const n = ps.filter((p) => p.kind === k).length;
      if (n !== 10) err('calibration', `has ${n} passages on ${k}; ten on each of grade, speakers, polarity and the terms of a promise`);
    }
    const good = ps.filter((p) => p.known_good === true);
    if (good.length !== 20) err('calibration', `has ${good.length} known-good passages; half (20) must be known-good, so that rejecting everything fails too`);
    if (new Set(ps.map((p) => p.id)).size !== ps.length) err('calibration', 'lists a passage twice');
    let goodRejected = 0;
    for (const p of ps) {
      const ok = isStr(p.id) && typeof p.known_good === 'boolean' && rank(p.highest_allowed) >= 0 && [p.first, p.second].every((g) => rank(g) >= 0 || g === 'doubt');
      if (!ok) {
        err('calibration', `passage ${String(p.id)}: needs id, known_good, highest_allowed and both readers\u2019 grades`);
        failed = true;
        continue;
      }
      const above = (g: unknown): boolean => rank(g) >= 0 && rank(g) < rank(p.highest_allowed);
      if (above(p.first) && above(p.second)) failed = true;
      if (p.known_good === true && [p.first, p.second].some((g) => g === 'not-about' || g === 'doubt')) goodRejected++;
    }
    if (good.length > 0 && goodRejected > good.length / 4) failed = true;
  }

  // 2. miss check: a seeded sample of chapters read blind by the second reader
  const miss = raw.miss_check;
  if (!isObj(miss) || !isStr(miss.seed) || !Array.isArray(miss.chapters) || !isInt(miss.upheld) || !isInt(miss.missed)) err('miss_check', 'is {seed, chapters, upheld, missed}');
  else {
    const floor = Math.max(8, Math.ceil(chapters * 0.05));
    if (miss.chapters.length < floor) err('miss_check', `sampled ${miss.chapters.length} chapters; at least ${floor} (5% of the batch, and never fewer than 8)`);
    if (miss.upheld < 20) err('miss_check', `rests on ${miss.upheld} upheld connections; the sample is enlarged until there are at least 20`);
    if (miss.missed < 0 || miss.missed > miss.upheld) err('miss_check', 'the count of misses is not between 0 and the upheld connections');
    if (miss.missed > miss.upheld / 5) failed = true;
  }

  // 3. the sealed sample read by a different model family
  const out = raw.outside_family;
  if (!isObj(out) || !isStr(out.seed) || !isStr(out.model_family) || !Array.isArray(out.records) || !isInt(out.available) || !isInt(out.confirmed_misuse) || !isInt(out.other_confirmed_errors) || !Array.isArray(out.objections))
    err('outside_family', 'is {seed, model_family, records, available, confirmed_misuse, other_confirmed_errors, objections: [{record, ruled_by, upheld}]}');
  else {
    const want = Math.min(300, out.available);
    if (out.records.length !== want) err('outside_family', `read ${out.records.length} records; ${want} are required (300, or all of them if there are fewer)`);
    let upheld = 0;
    for (const o of out.objections) {
      if (!isObj(o) || !isStr(o.record) || !isStr(o.ruled_by) || typeof o.upheld !== 'boolean') err('outside_family', 'each objection is {record, ruled_by, upheld}: who ruled on it is recorded');
      else if (o.upheld) upheld++;
    }
    if (upheld !== out.confirmed_misuse + out.other_confirmed_errors) err('outside_family', 'the upheld objections do not add up to the confirmed misuses and errors');
    if (out.confirmed_misuse > 0) failed = true;
    if (out.records.length > 0 && out.other_confirmed_errors > out.records.length * 0.02) failed = true;
  }

  const computed = errors.length > 0 ? null : failed ? 'fail' : 'pass';
  if (raw.verdict !== 'pass' && raw.verdict !== 'fail') err('verdict', 'must be "pass" or "fail"');
  else if (computed !== null && raw.verdict !== computed) err('verdict', `says "${raw.verdict}"; the counts say "${computed}"`);
  else if (computed === null && raw.verdict === 'pass') err('verdict', 'cannot be "pass" while the file itself does not validate');
  return { errors, computed };
}
