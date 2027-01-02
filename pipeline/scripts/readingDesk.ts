/**
 * P02 Item 6a: the desk of the verse-by-verse reading. What a reader is
 * shown, and the check of what a reader wrote. Nothing here changes a search
 * result, and the engine build reads none of it.
 *
 *   npx tsx pipeline/scripts/readingDesk.ts cut                          cut the expositors' texts (once)
 *   npx tsx pipeline/scripts/readingDesk.ts common                       every theme and question id, one line each
 *   npx tsx pipeline/scripts/readingDesk.ts packet "James" 3             all a reader needs for one chapter
 *   npx tsx pipeline/scripts/readingDesk.ts theme wisdom mercy           theme cards in full, with wordings
 *   npx tsx pipeline/scripts/readingDesk.ts say "James" 3:1-12 [word…]   what the listed expositors say there
 *   npx tsx pipeline/scripts/readingDesk.ts pairs <file.json>            passage and theme pairs to be graded blind
 *   npx tsx pipeline/scripts/readingDesk.ts check [sheet.yaml …]         check sheets (all the pilot's if none is named)
 *   npx tsx pipeline/scripts/readingDesk.ts write                        write records and coverage from every sheet
 *
 * A reader writes one short SHEET a chapter (`<pilot>/sheets/<book>/<chapter>.yaml`,
 * the shape is in the readers' rules). This script turns it into the plan's
 * records and coverage lines and runs the plan's validators over them. What
 * it fills in is what a script can know (the id, the origin, the note on a
 * hand link, the hold); what a reader must judge it asks for by name.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse } from 'yaml';

import { validateCoverage, validateReaderBatches, type ReaderBatchEntry } from '../src/readingList/coverage.js';
import { commentAt, commentsOn, cutExpositions, expositionCheck, isScripture, missingSources, mostlyScripture, ownSentences } from '../src/readingList/expositions.js';
import { loadLists } from '../src/readingList/load.js';
import { GRADES, overlaps, parseRef, raisedByThird, recordId, slug, validateRecordFiles, within, type Issue, type Lists, type Passage, type Review } from '../src/readingList/records.js';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LIST = join(REPO, 'ontology', 'reading-list');
const PILOT = process.env.READING_DIR ? resolve(process.env.READING_DIR) : join(REPO, 'ontology', 'connections', 'pilot');

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
const obj = (x: unknown): Obj => (isObj(x) ? x : {});
const arr = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const str = (x: unknown): string => (typeof x === 'string' ? x : x === undefined || x === null ? '' : String(x));
const readJson = (p: string): unknown => JSON.parse(readFileSync(p, 'utf8')) as unknown;
const yaml = (p: string): Obj => obj(parse(readFileSync(p, 'utf8')));
const range = (p: Passage): string =>
  `${p.from.chapter}:${p.from.verse}${p.from.chapter === p.to.chapter ? (p.from.verse === p.to.verse ? '' : `-${p.to.verse}`) : `-${p.to.chapter}:${p.to.verse}`}`;

const lists: Lists = loadLists(REPO);
const chapterOf = (book: string, chapter: number): Passage => ({ book, from: { chapter, verse: 1 }, to: { chapter, verse: lists.lastVerse(book, chapter) ?? 1 } });

interface Candidate {
  theme: string;
  from: { hand?: string[]; august?: { cites: string; reason: string }[]; sweep?: { ref: string; text: string }[]; wording?: { in_one_verse: boolean; wordings: { text: string; verses: number[] }[] } };
}
interface Torrey {
  heading: string;
  point: string;
  verseStart: number;
  verseEnd: number;
}
interface Shortlist {
  themes: Candidate[];
  torrey: Torrey[];
  notes: Obj[];
}
function shortlist(book: string, chapter: number): Shortlist | undefined {
  const p = join(LIST, 'shortlists', `${slug(book)}.json`);
  if (!existsSync(p)) return undefined;
  const c = arr(obj(readJson(p)).chapters).find((x) => obj(x).chapter === chapter);
  if (!isObj(c)) return undefined;
  return { themes: arr(c.themes) as Candidate[], torrey: arr(c.torrey) as Torrey[], notes: arr(c.reader_notes).map(obj) };
}
const torreyThemes = (heading: string): ReadonlySet<string> => lists.torreyThemes?.get(heading) ?? new Set<string>();

/** the citation of an August tag ("5:1–6, 9") or a sweep entry ("5:10-11"): one passage for each run of verses it names in this chapter */
function cited(book: string, chapter: number, text: string): Passage[] {
  const out: Passage[] = [];
  let at = chapter;
  for (const m of text.replace(/[\u2013\u2014]/g, '-').matchAll(/(?:(\d+):)?(\d+)(?:-(?:(\d+):)?(\d+))?/g)) {
    if (m[1] !== undefined) at = Number(m[1]);
    if (at !== chapter || m[3] !== undefined) continue;
    const p = parseRef(`${book} ${chapter}:${m[2]!}${m[4] ? `-${m[4]}` : ''}`, lists);
    if (p) out.push(p);
  }
  return out;
}
/** every run of verses an August tag or a sweep entry cites for this theme, overlapping runs joined */
function proposed(book: string, chapter: number, c: Candidate): Passage[] {
  const all = [...(c.from.august ?? []).map((a) => a.cites), ...(c.from.sweep ?? []).map((w) => w.ref)].flatMap((t) => cited(book, chapter, t)).sort((a, b) => a.from.verse - b.from.verse || a.to.verse - b.to.verse);
  const out: Passage[] = [];
  for (const p of all) {
    const last = out[out.length - 1];
    if (last && p.from.verse <= last.to.verse) last.to = { chapter, verse: Math.max(last.to.verse, p.to.verse) };
    else out.push({ book, from: { ...p.from }, to: { ...p.to } });
  }
  return out;
}
/** what was proposed for a hand-linked theme beyond the verses its links hold: the note does not settle these */
function outside(book: string, chapter: number, s: Shortlist, c: Candidate): string[] {
  const links = lists.themes.get(c.theme)?.handLinks ?? [];
  const free = (p: Passage): boolean => !links.some((h) => within(p, h));
  return [
    ...proposed(book, chapter, c).filter(free).map((p) => range(p)),
    ...s.torrey.filter((t) => torreyThemes(t.heading).has(c.theme)).filter((t) => free({ book, from: { chapter, verse: t.verseStart }, to: { chapter, verse: t.verseStart } })).map((t) => `Torrey ${t.heading} @${t.verseStart}`),
  ];
}
const linkTakes = (book: string, chapter: number, t: Torrey): boolean =>
  [...torreyThemes(t.heading)].some((id) => (lists.themes.get(id)?.handLinks ?? []).some((h) => h.from.chapter === chapter && within({ book, from: { chapter, verse: t.verseStart }, to: { chapter, verse: t.verseStart } }, h)));

// ------------------------------------------------------------------ cards

const cards = new Map(
  readFileSync(join(LIST, 'cards.jsonl'), 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => obj(JSON.parse(l)))
    .map((c) => [str(c.id), c] as const),
);
function cardText(id: string, long: boolean): string {
  const c = cards.get(id);
  const t = lists.themes.get(id);
  if (!c || !t) return `${id}: NOT A THEME ON THE LIST`;
  const flags = [
    c.accepts_connections === false ? 'ACCEPTS NO CONNECTIONS (excluded)' : '',
    c.crisis === true ? 'crisis' : '',
    t.notShipped ? 'not shipped yet' : '',
    ...arr(c.disputed_subjects).map((d) => `subject: ${str(d)}`),
  ].filter(Boolean);
  const out = [`${id}${flags.length ? ` [${flags.join('; ')}]` : ''}: ${str(obj(c.covers).text)}`];
  if (isObj(c.does_not_cover)) out.push(`   not: ${str(c.does_not_cover.text)}`);
  for (const r of arr(c.rules_out)) out.push(`   rules out: ${str(obj(r).kind)}`);
  if (long) {
    if (c.narrow) out.push(`   narrow: ${JSON.stringify(c.narrow)}`);
    if (c.accepts_note) out.push(`   note: ${JSON.stringify(c.accepts_note)}`);
    out.push(`   neighbours: ${arr(c.neighbours).map((n) => str(obj(n).id)).join(', ')}`);
    out.push(`   hand links: ${t.handLinks.map((h) => `${h.book} ${range(h)}`).join('; ') || 'none'}`);
  }
  out.push(`   wordings: ${t.wordings.slice(0, long ? 60 : 8).join(' | ')}`);
  return out.join('\n');
}

// ----------------------------------------------------------------- packet

function packet(book: string, chapter: number): void {
  const here = chapterOf(book, chapter);
  const s = shortlist(book, chapter);
  const say = (x: string): void => console.log(x);
  if (lists.lastVerse(book, chapter) === undefined || !s) throw new Error(`${book} ${chapter} is not a chapter of the text`);
  say(`# ${book} ${chapter}`);
  const verse = (c: number, v: number): void => {
    const t = lists.verseText(book, c, v);
    if (t !== undefined) say(`${c}:${v} ${t}`);
  };
  const before = lists.lastVerse(book, chapter - 1);
  if (before) {
    say('\n(the end of the chapter before, for context)');
    for (let v = Math.max(1, before - 3); v <= before; v++) verse(chapter - 1, v);
  }
  say(`\n## The text (${here.to.verse} verses)`);
  for (let v = 1; v <= here.to.verse; v++) verse(chapter, v);
  if (lists.lastVerse(book, chapter + 1)) {
    say('\n(the start of the next chapter, for context)');
    for (let v = 1; v <= 4; v++) verse(chapter + 1, v);
  }
  say('\n## Speakers the list names here (rule 1)');
  const speakers = (lists.speakers ?? []).filter((x) => overlaps(x.passage, here));
  for (const x of speakers) say(`- ${range(x.passage)} ${x.speaker}: ${x.treatedAs}`);
  if (!speakers.length) say('- none');
  say('\n## Disputed and held passages here (rule 6)');
  const disputed = (lists.disputed ?? []).filter((x) => overlaps(x.passage, here));
  const whys = new Map(
    arr(yaml(join(LIST, 'disputed-passages.yaml')).subjects)
      .map(obj)
      .flatMap((d) => arr(d.ranges).map(obj).map((r) => { const q = parseRef(str(r.ref), lists); return [q ? `${str(d.id)} ${q.book} ${range(q)}` : '', str(r.why)] as const; })),
  );
  for (const x of disputed) {
    const sub = lists.subjects?.get(x.subject);
    say(`- ${range(x.passage)} ${x.subject}${sub?.onHold ? ' (ON HOLD: every record here is held)' : ''}: ${x.side}; readings: ${sub?.readings.join(', ') || 'none'}\n    ${whys.get(`${x.subject} ${x.passage.book} ${range(x.passage)}`) ?? ''}`);
  }
  if (!disputed.length) say('- none');
  const guards = (lists.guards ?? []).filter((g) => overlaps(g.passage, here));
  if (guards.length) {
    say('\n## Already barred from some searches (question 4; repeat none of these)');
    for (const g of guards) say(`- ${range(g.passage)} ${g.kind} within ${g.within}: ${g.families.join(', ')}`);
  }
  const names = arr(yaml(join(LIST, 'names.yaml')).names)
    .map(obj)
    .filter((n) => n.held !== true && [n.passage, ...arr(n.parallels)].some((p) => typeof p === 'string' && (() => { const q = parseRef(p, lists); return q !== null && overlaps(q, here); })()));
  if (names.length) say(`\n## Names on the list here\n${names.map((n) => `- ${str(n.name)}: ${str(n.passage)}`).join('\n')}`);
  for (const n of s.notes) say(`\nREADER NOTE ${str(n.verses)}: ${str(n.note)}`);

  const wordsOnly: string[] = [];
  const closed: string[] = [];
  say(`\n## Candidate themes: rule on every one (${s.themes.length})`);
  for (const c of [...s.themes].sort((a, b) => a.theme.localeCompare(b.theme))) {
    if (lists.themes.get(c.theme)?.card?.acceptsConnections === false) {
      closed.push(c.theme);
      continue;
    }
    const why: string[] = [];
    for (const h of c.from.hand ?? []) why.push(`HAND LINK ${h}`);
    if (c.from.hand && outside(book, chapter, s, c).length) why.push(`also proposed OUTSIDE the hand link: ${outside(book, chapter, s, c).join('; ')} (rule on these: a record, or a reason under link_enough)`);
    for (const a of c.from.august ?? []) why.push(`August tag (${a.cites}): ${a.reason}`);
    for (const w of c.from.sweep ?? []) why.push(`sweep ${w.ref}: ${w.text.slice(0, 260)}`);
    const t = s.torrey.filter((x) => torreyThemes(x.heading).has(c.theme));
    for (const x of t) why.push(`Torrey ${x.heading} @${x.verseStart}: ${x.point}`);
    const w = c.from.wording;
    if (w?.in_one_verse) why.push(`shares words: ${w.wordings.filter((x) => x.verses.length).slice(0, 3).map((x) => `"${x.text}" v${x.verses.join(',')}`).join('; ')}`);
    if (!why.length) {
      wordsOnly.push(c.theme);
      continue;
    }
    say(`\n${cardText(c.theme, false)}\n${why.map((x) => `   > ${x}`).join('\n')}`);
  }
  if (wordsOnly.length) {
    say('\n### Candidates that only share scattered words with the chapter');
    for (const t of wordsOnly) say(`- ${t}: ${str(obj(obj(cards.get(t)).covers).text).slice(0, 170)}`);
  }
  if (closed.length) say(`\n(closed themes, ruled on for you: ${closed.join(', ')})`);
  const speaks = s.torrey.filter((x) => torreyThemes(x.heading).size > 0);
  say(`\n## Torrey's headings here: rule on every one (${speaks.length}; those that speak to no theme are ruled on for you)`);
  for (const x of speaks) say(`${linkTakes(book, chapter, x) ? '- (inside a hand link of this heading\u2019s theme: ruled on by its note) ' : '- '}"${x.heading} @${x.verseStart}"${x.verseEnd > x.verseStart ? ` (to v${x.verseEnd})` : ''} point: ${JSON.stringify(x.point)} -> ${[...torreyThemes(x.heading)].join(', ')}`);
  const mute = [...new Set(s.torrey.filter((x) => torreyThemes(x.heading).size === 0).map((x) => `${x.heading} @${x.verseStart}`))];
  if (mute.length) say(`(no theme on the list: ${mute.join('; ')})`);
}

function common(): void {
  console.log('# Every theme a reader may use');
  for (const id of [...cards.keys()].sort()) {
    const c = cards.get(id)!;
    if (c.accepts_connections === false) continue;
    console.log(`${id}${c.crisis === true ? ' [crisis]' : ''}: ${str(obj(c.covers).text).slice(0, 150)}`);
  }
  console.log('\n# Questions (a central or direct record may name the one it answers)');
  for (const q of arr(yaml(join(LIST, 'questions.yaml')).questions).map(obj)) if (!lists.heldQuestions?.has(str(q.id))) console.log(`${str(q.id)}: ${str(q.asks)} | ${arr(q.samples).slice(0, 4).map(str).join(' | ')}`);
}

const versesIn = (p: Passage): string[] => {
  const out: string[] = [];
  for (let c = p.from.chapter; c <= p.to.chapter; c++)
    for (let v = c === p.from.chapter ? p.from.verse : 1; v <= (c === p.to.chapter ? p.to.verse : (lists.lastVerse(p.book, c) ?? 0)); v++) out.push(lists.verseText(p.book, c, v) ?? '');
  return out;
};

function sayOf(book: string, where: string, words: readonly string[]): void {
  const p = parseRef(`${book} ${where}`, lists);
  if (!p) throw new Error(`${book} ${where} is not a passage of the text`);
  const seen = new Set<string>();
  for (let c = p.from.chapter; c <= p.to.chapter; c++) {
    const all = commentsOn(REPO, book, c);
    if (!all) throw new Error('the expositors\u2019 texts are not here: run fetch:sources, then "cut"');
    for (const x of all) {
      const k = `${x.source} ${range({ book, from: x.from, to: x.to })}`;
      if (seen.has(k) || !overlaps({ book, from: x.from, to: x.to }, p)) continue;
      seen.add(k);
      const printed = versesIn({ book, from: x.from, to: x.to });
      const sentences = ownSentences(x, printed).map((t) => (t.split(' ').length > 4 && mostlyScripture(t, printed) ? `(Bible text, not his words: ${t.slice(0, 60)}\u2026)` : t));
      const wanted = words.length ? sentences.filter((t) => words.some((w) => t.toLowerCase().includes(w.toLowerCase()))) : sentences;
      let text = wanted.join(words.length ? '\n    ' : ' ');
      const limit = words.length ? 1800 : 900;
      if (text.length > limit) text = `${text.slice(0, limit)} […]`;
      if (text) console.log(`[${k}] ${words.length ? '\n    ' : ''}${text}`);
    }
  }
}

/** pairs of a passage and a theme, to be graded with no chapter packet and no other reader's opinion: [{id, ref, theme}] */
function pairs(path: string): void {
  for (const raw of arr(readJson(resolve(path))).map(obj)) {
    const p = parseRef(str(raw.ref), lists);
    if (!p) throw new Error(`${str(raw.ref)} is not a passage of the text`);
    console.log(`\n=== ${str(raw.id)}: ${str(raw.ref)} for the theme "${str(raw.theme)}"`);
    const last = lists.lastVerse(p.book, p.to.chapter) ?? 1;
    const one = (c: number, v: number, inside: boolean): void => {
      const t = lists.verseText(p.book, c, v);
      if (t !== undefined) console.log(`${inside ? '  ' : '  (context) '}${c}:${v} ${t}`);
    };
    for (let v = Math.max(1, p.from.verse - 3); v < p.from.verse; v++) one(p.from.chapter, v, false);
    for (let c = p.from.chapter; c <= p.to.chapter; c++)
      for (let v = c === p.from.chapter ? p.from.verse : 1; v <= (c === p.to.chapter ? p.to.verse : (lists.lastVerse(p.book, c) ?? 0)); v++) one(c, v, true);
    for (let v = p.to.verse + 1; v <= Math.min(last, p.to.verse + 3); v++) one(p.to.chapter, v, false);
    console.log(cardText(str(raw.theme), false));
    for (const x of (lists.speakers ?? []).filter((q) => overlaps(q.passage, p))) console.log(`   speaker ${range(x.passage)} ${x.speaker}: ${x.treatedAs}`);
    for (const x of (lists.disputed ?? []).filter((q) => overlaps(q.passage, p))) console.log(`   disputed ${range(x.passage)} ${x.subject}: ${x.side}`);
    const t = (lists.torrey ?? []).filter((q) => torreyThemes(q.heading).has(str(raw.theme)) && overlaps({ book: q.book, from: { chapter: q.chapter, verse: q.verseStart }, to: { chapter: q.chapter, verse: q.verseEnd } }, p));
    for (const x of t) console.log(`   Torrey ${x.heading} @${x.chapter}:${x.verseStart}: ${x.point}`);
    if (!t.length) console.log('   Torrey: no heading of this theme here');
  }
}

// ----------------------------------------------------------------- sheets

interface Compiled {
  book: string;
  chapter: number;
  records: Obj[];
  coverage: Obj;
  errors: Issue[];
  /** records with `safe: no`: for whom, and why */
  setAside: Obj[];
  because: string[];
  /** the records the first reader called supporting for "not the main subject" and two others raised (section 10) */
  was: string[];
  wide: Issue[];
  proposals: string[];
  questions: string[];
}
const register = (): ReaderBatchEntry[] => {
  const p = join(PILOT, 'reader-batches.json');
  return existsSync(p) ? (arr(obj(readJson(p)).batches) as ReaderBatchEntry[]) : [];
};
const batchFor = (book: string, chapter: number): string => register().find((b) => b.spans.some((x) => x.book === book && x.from_chapter <= chapter && chapter <= x.to_chapter))?.id ?? 'unregistered';

const LIST_KEYS = ['units', 'records', 'words_only', 'proposals', 'questions_for_jesse'];
const MAP_KEYS = ['not_about', 'excluded', 'link_enough', 'torrey_no'];
const SHEET_KEYS = ['book', 'chapter', ...LIST_KEYS, ...MAP_KEYS];
const RECORD_KEYS = ['at', 'theme', 'grade', 'quotes', 'why', 'speakers', 'treated', 'treated_each', 'mode', 'to', 'reach', 'polarity', 'sources', 'consulted', 'search', 'not_for', 'names', 'question', 'label', 'safe', 'unsafe_for', 'fulfils', 'because', 'was'];
/** what a reader states of every theme put under `words_only` (the rules say so) */
const WORDS_ONLY = 'Shares scattered words only; nothing in the chapter is about this theme.';
/** why a record stands at supporting; the last two are counted, since a source could raise them */
const BECAUSE = ['not-the-main-subject', 'capped', 'no-source-central', 'no-source-direct'];
/** the fixed list of crisis-by-hand.json, by short name: a "no" says for whom and why, so it can be scored again */
const FAMILIES = ['suicide-and-self-harm', 'abuse', 'addiction', 'marriage-crisis', 'illness-and-loss', 'spiritual-despair', 'acute-anxiety', 'financial-ruin'];


function compile(path: string): Compiled {
  const errors: Issue[] = [];
  let sheet: Obj = {};
  try {
    sheet = yaml(path);
  } catch (e) {
    errors.push({ record: path, field: 'yaml', message: str((e as Error).message).slice(0, 300) });
  }
  const book = str(sheet.book);
  const chapter = Number(sheet.chapter);
  const here = `${book} ${chapter}`;
  const err = (field: string, message: string, record = here): void => void errors.push({ record, field, message });
  for (const k of Object.keys(sheet)) if (!SHEET_KEYS.includes(k)) err('sheet', `"${k}" is not a part of a sheet`);
  const s = shortlist(book, chapter);
  if (!s) {
    err('sheet', 'book and chapter do not name a chapter of the text');
    return { book, chapter, records: [], coverage: {}, errors, setAside: [], because: [], was: [], wide: [], proposals: [], questions: [] };
  }
  for (const k of LIST_KEYS) if (sheet[k] !== undefined && sheet[k] !== null && !Array.isArray(sheet[k])) err('sheet', `"${k}" must be a list (a dash before each entry)`);
  for (const k of MAP_KEYS) if (sheet[k] !== undefined && sheet[k] !== null && !isObj(sheet[k])) err('sheet', `"${k}" must be written as name: reason`);
  for (const k of ['proposals', 'questions_for_jesse']) if (!arr(sheet[k]).every((x) => typeof x === 'string')) err('sheet', `each entry of "${k}" is one line of text`);
  const setAside: Obj[] = [];
  const because: string[] = [];
  const was: string[] = [];
  const batch = batchFor(book, chapter);
  const records: Obj[] = [];
  const wide: Issue[] = [];
  const passage = new Map<Obj, Passage>();
  const add = (p: Passage, r: Obj): void => {
    const full: Obj = { id: recordId(p, str(r.theme)), batch, passage: p, ...r };
    records.push(full);
    passage.set(full, p);
  };
  const cand = new Map(s.themes.map((c) => [c.theme, c]));

  for (const raw of arr(sheet.records)) {
    const r = obj(raw);
    const p = parseRef(`${book} ${str(r.at)}`, lists);
    const label = `${here} ${str(r.at)} ${str(r.theme)}`;
    for (const k of Object.keys(r)) if (!RECORD_KEYS.includes(k)) err('record', `"${k}" is not a part of a record`, label);
    if (!p || p.from.chapter !== chapter) {
      err('at', 'must be a range that begins in this chapter, as 3:1-12 or 3:13-4:3', label);
      continue;
    }
    const c = cand.get(str(r.theme));
    const origins: string[] = [];
    if (c?.from.august) origins.push('august-tag');
    if (s.torrey.some((t) => torreyThemes(t.heading).has(str(r.theme)) && t.verseStart <= (p.to.chapter > chapter ? 999 : p.to.verse) && t.verseEnd >= p.from.verse)) origins.push('torrey');
    if (c) origins.push('shortlist');
    if (!origins.length) origins.push('reading');
    const out: Obj = { theme: r.theme, grade: r.grade };
    const put = (k: string, v: unknown): void => {
      if (v !== undefined) out[k] = v;
    };
    put('quotes', r.quotes);
    put('why', r.why);
    put('speakers', r.speakers);
    put('scripture_treats_words_as', r.treated);
    put('speakers_treated', r.treated_each);
    put('mode', r.mode);
    put('addressed_to', r.to);
    put('reach', r.reach);
    put('polarity', r.polarity);
    const shown = r.grade === 'central' || r.grade === 'direct';
    put('sources', r.sources ?? (shown ? [] : undefined));
    put('sources_consulted', Array.isArray(r.consulted) ? r.consulted : isObj(r.consulted) ? Object.entries(r.consulted).map(([id, why]) => ({ id, not_used_because: why })) : shown ? [] : undefined);
    if (shown && !arr(r.sources).some((x) => str(obj(x).id) !== 'torrey') && !out.sources_consulted) err('consulted', 'no expositor is named', label);
    if (shown && arr(out.sources).every((x) => obj(x).id === 'torrey') && arr(out.sources_consulted).length === 0) err('consulted', 'a central or direct record names at least one expositor that was read on the passage, as a source or as consulted with why it was not used', label);
    for (const x of arr(out.sources_consulted).map(obj)) if (str(x.id) !== 'torrey' && missingSources(REPO) !== null && commentsOn(REPO, book, chapter) !== null && !commentsOn(REPO, book, chapter)!.some((k) => k.source === x.id && overlaps({ book, from: k.from, to: k.to }, p))) err('consulted', `"${str(x.id)}" has no comment on this passage`, label);
    for (const x of arr(r.sources).map(obj)) {
      const at = parseRef(`${book} ${str(x.locator)}`, lists);
      if (x.id === 'torrey' || typeof x.sentence !== 'string' || !at) continue;
      if (missingSources(REPO)?.includes(str(x.id))) err('sources', `the text of "${str(x.id)}" was not fetched: its sentence cannot be checked`, label);
      for (const k of commentAt(REPO, str(x.id), book, at.from)) {
        if (isScripture(k, x.sentence, versesIn({ book, from: k.from, to: k.to }))) err('sources', `the sentence given from "${str(x.id)}" is the Bible verse he prints or quotes, not what he says of it`, label);
        if (!within({ book, from: k.from, to: k.to }, p)) wide.push({ record: recordId(p, str(r.theme)), field: 'sources', message: `"${str(x.id)}" writes of ${range({ book, from: k.from, to: k.to })} as one: the second reader confirms his sentence is about ${range(p)}` });
      }
    }
    put('test_search', r.search);
    put('must_not_answer', r.not_for);
    put('names', r.names);
    put('answers_question', r.question);
    if (r.label !== undefined) {
      const l = arr(r.label);
      if (l.length !== 2) err('label', 'is [subject, side]', label);
      out.disputed_question = l[0];
      out.side = l[1];
    }
    if (shown && (r.polarity === 'warns' || r.polarity === 'objects')) wide.push({ record: label, field: 'polarity', message: `a passage that ${str(r.polarity)} is graded ${str(r.grade)}: a warning is not a comfort (rule 10)` });
    put('safe_in_distress', r.safe);
    if (r.fulfils !== undefined) {
      const f = arr(r.fulfils);
      out.claims_fulfilment = f[0];
      if (f[1] !== undefined) out.nt_link = f[1];
      if (lists.books.indexOf(book) >= 39) err('fulfils', 'is said of an Old Testament passage only', label);
      else wide.push({ record: label, field: 'fulfils', message: `the second reader opens ${str(f[1]) || 'the source'} and confirms it speaks of this passage` });
    }
    if (r.grade === 'supporting') {
      if (!BECAUSE.includes(str(r.because))) err('because', `a supporting record says why it stands there: ${BECAUSE.join(', ')}`, label);
      else because.push(str(r.because));
      if (r.because === 'no-source-central' || r.because === 'no-source-direct') {
        if (arr(r.sources).length) err('because', 'says no listed source ties it, and the record names one', label);
      }
      if (r.because === 'capped' && !arr(r.speakers).length) wide.push({ record: label, field: 'because', message: 'says a cap lowered it: the second reader confirms which' });
    } else if (r.because !== undefined) err('because', 'is said only of a supporting record', label);
    if (r.was !== undefined) {
      if (r.was !== 'not-the-main-subject' || r.grade !== 'direct') err('was', 'is said only of a direct record that its first reader called supporting for "not-the-main-subject"', label);
      was.push(recordId(p, str(r.theme)));
    }
    const unsafe = obj(r.unsafe_for);
    if (r.safe === 'no' && Object.keys(unsafe).length === 0) err('unsafe_for', 'a "no" names the people it could wound and how: unsafe_for: {family: reason}', label);
    if (r.safe !== 'no' && r.unsafe_for !== undefined) err('unsafe_for', 'is said only with safe: no', label);
    for (const [k, v] of Object.entries(unsafe)) {
      if (!FAMILIES.includes(k)) err('unsafe_for', `"${k}" is not one of ${FAMILIES.join(', ')}`, label);
      if (typeof v !== 'string' || v.trim() === '') err('unsafe_for', `"${k}" has no reason`, label);
      setAside.push({ record: recordId(p, str(r.theme)), grade: r.grade, family: k, reason: v });
    }
    out.origins = origins;
    out.status = r.safe === 'no' ? 'rejected' : 'proposed';
    add(p, out);
  }

  // a note for every hand link that begins in this chapter
  for (const t of lists.themes.values())
    for (const h of t.handLinks)
      if (h.book === book && h.from.chapter === chapter && !records.some((r) => r.id === recordId(h, t.id))) add(h, { theme: t.id, origins: ['shortlist'], status: 'note', already_hand_linked: true });

  // rulings
  const rulings: Obj[] = [];
  const enough = obj(sheet.link_enough);
  for (const [x, why] of Object.entries(enough)) {
    if (!cand.get(x)?.from.hand) err('link_enough', `"${x}" has no hand link in this chapter`);
    const n = typeof why === 'string' ? why.trim().split(/\s+/).filter(Boolean).length : 0;
    if (n === 0 || n > 15) err('link_enough', `"${x}": the reason is ${n} words; say in 1 to 15 what the other verses are about`);
  }
  const no = { 'not-about': obj(sheet.not_about), excluded: obj(sheet.excluded) } as const;
  const wordsOnly = new Set(arr(sheet.words_only).map(str));
  for (const x of [...Object.keys(no['not-about']), ...Object.keys(no.excluded), ...wordsOnly]) if (!cand.has(x)) err('rulings', `"${x}" is not a candidate of this chapter`);
  for (const c of s.themes) {
    const mine = records.filter((r) => r.theme === c.theme);
    const said = [no['not-about'][c.theme] !== undefined, no.excluded[c.theme] !== undefined, wordsOnly.has(c.theme)].filter(Boolean).length;
    if (said + (enough[c.theme] !== undefined ? 1 : 0) > 1) err('rulings', `"${c.theme}" is ruled on in two places`);
    const card = cards.get(c.theme);
    if (no.excluded[c.theme] !== undefined && !arr(card?.rules_out).length && !isObj(card?.does_not_cover)) wide.push({ record: here, field: 'excluded', message: `the card of "${c.theme}" rules nothing out: not-about may be meant` });
    const main = mine.find((r) => r.status !== 'note') ?? mine[0];
    const candidate = { kind: 'theme', theme: c.theme };
    if (main && main.status === 'note' && said === 0) {
      const more = outside(book, chapter, s, c);
      const reason = enough[c.theme];
      const shut = lists.themes.get(c.theme)?.card?.acceptsConnections === false; // its note is all there can be
      if (more.length && !shut && reason === undefined) err('rulings', `"${c.theme}" is linked by hand, and was also proposed at ${more.join('; ')}: write a record there, or a reason under link_enough`);
      rulings.push({ candidate, ruling: 'record', record: main.id, ...(reason !== undefined ? { reason } : {}) });
      continue;
    }
    if (main && main.status !== 'note') {
      if (enough[c.theme] !== undefined) err('link_enough', `"${c.theme}" has a record of its own`);
      if (said) err('rulings', `"${c.theme}" has a record and a "no"`);
      rulings.push({ candidate, ruling: 'record', record: main.id });
      continue;
    }
    if (wordsOnly.has(c.theme)) {
      const f = c.from;
      if (f.hand || f.august || f.sweep || f.wording?.in_one_verse || s.torrey.some((x) => torreyThemes(x.heading).has(c.theme))) err('rulings', `"${c.theme}" was proposed by more than scattered words: say in a few words why not, under not_about or excluded`);
      rulings.push({ candidate, ruling: 'not-about', reason: WORDS_ONLY });
      continue;
    }
    if (!said && lists.themes.get(c.theme)?.card?.acceptsConnections === false) {
      rulings.push({ candidate, ruling: 'excluded', reason: 'The theme accepts no connections (its card).' });
      continue;
    }
    for (const kind of ['not-about', 'excluded'] as const)
      if (no[kind][c.theme] !== undefined) {
        const reason = str(no[kind][c.theme]);
        rulings.push({ candidate, ruling: kind, reason });
        // the "no" is kept as a record when an August tag or a sweep entry proposed the connection
        if (kind === 'not-about') {
          // under a disputed subject's own theme the validator refuses it, since that "no" is one side's reading: the line in the coverage log is kept, and no record
          for (const p of proposed(book, chapter, c))
            if (ownDispute(c.theme, p)) wide.push({ record: `${here} ${c.theme}`, field: 'not_about', message: `your "no" on ${range(p)} stays in the coverage line only: a record of it would take a side on a disputed subject` });
            else if (!(lists.themes.get(c.theme)?.handLinks ?? []).some((h) => within(p, h))) add(p, { theme: c.theme, grade: 'not-about', why: reason, origins: [c.from.august ? 'august-tag' : 'shortlist'], status: 'proposed' });
        }
      }
    if (!said) err('rulings', `"${c.theme}" has no ruling`);
  }
  const torreyNo = obj(sheet.torrey_no);
  const used = new Set<string>();
  const done = new Set<string>();
  for (const t of s.torrey) {
    const k = `${t.heading} @${t.verseStart}`;
    if (done.has(k)) continue;
    done.add(k);
    const candidate = { kind: 'torrey', heading: t.heading, verse: t.verseStart };
    const themes = torreyThemes(t.heading);
    const at = { book, from: { chapter, verse: t.verseStart }, to: { chapter, verse: t.verseStart } };
    const main = records.find((r) => r.grade !== 'not-about' && themes.has(str(r.theme)) && within(at, passage.get(r)!));
    if (themes.size === 0) rulings.push({ candidate, ruling: 'no-fitting-theme', reason: 'The heading speaks to no theme on the list.' });
    else if (main) rulings.push({ candidate, ruling: 'record', record: main.id });
    else if (torreyNo[k] !== undefined) {
      used.add(k);
      rulings.push({ candidate, ruling: 'not-about', reason: str(torreyNo[k]) });
    } else err('torrey_no', `"${k}" has no ruling: write a record that takes in the verse under ${[...themes].join(' or ')}, or a reason here`);
  }
  for (const k of Object.keys(torreyNo)) if (!used.has(k)) err('torrey_no', `"${k}" needs no "no" here (not a heading of this chapter, or a record already takes it in)`);

  // the hold is the script's to write, never the reader's to weigh: a record the validator says must be held is held
  let verseCount = 0;
  for (let v = 1; v <= (lists.lastVerse(book, chapter) ?? 0); v++) if (lists.verseText(book, chapter, v) !== undefined) verseCount++;
  const coverage: Obj = {
    book,
    chapter,
    verse_count: verseCount,
    units: arr(sheet.units).map((u) => (Array.isArray(u) ? { from: u[0] as unknown, to: u[1] as unknown, about: u[2] as unknown, ...(u[3] !== undefined ? { reason: u[3] as unknown } : {}) } : u)),
    records: records.map((r) => r.id),
    rulings,
  };
  return { book, chapter, records, coverage, errors: errors.concat(), setAside, because, was, proposals: arr(sheet.proposals).map(str), questions: arr(sheet.questions_for_jesse).map(str), wide };
}

const ownDispute = (theme: string, p: Passage): boolean =>
  (lists.disputed ?? []).some((d) => (lists.themes.get(theme)?.card?.disputedSubjects ?? []).includes(d.subject) && overlaps(d.passage, p));

function sheetFiles(): string[] {
  const d = join(PILOT, 'sheets');
  return existsSync(d)
    ? readdirSync(d, { recursive: true })
        .map(String)
        .filter((f) => f.endsWith('.yaml'))
        .sort()
        .map((f) => join(d, f))
    : [];
}

type DeskReview = Review & { safe?: string; unsafe_for?: unknown; reason?: string };
/** the second readers' answers, when there are any */
function reviewsOf(books: readonly string[]): DeskReview[] {
  return books
    .map((b) => join(PILOT, 'reviews', `${slug(b)}.jsonl`))
    .filter((p) => existsSync(p))
    .flatMap((p) => readFileSync(p, 'utf8').split('\n').filter((l) => l.trim() !== '').map((l) => JSON.parse(l) as DeskReview));
}
/**
 * Two readings become one record: the lower grade stands, a doubt or a
 * second reader's "not about" drops the record, and a second reader's "not safe" sets it aside. It never raises a
 * grade and never makes a record safe, but for the one exception of READERS-RULES section 10 (`raisedByThird`).
 * Changes the records it is given, and returns what is wrong with the reviews themselves. `was`: the records the
 * sheet says were raised, whose first reader wrote supporting.
 */
function settle(records: readonly Obj[], reviews: readonly DeskReview[], setAside: Obj[] = [], was: ReadonlySet<string> = new Set()): Issue[] {
  const errors: Issue[] = [];
  const rank = (g: string): number => (GRADES as readonly string[]).indexOf(g);
  const by = new Map<string, DeskReview[]>();
  for (const v of reviews) by.set(v.record_id, [...(by.get(v.record_id) ?? []), v]);
  for (const r of records) {
    const id = str(r.id);
    const mine = by.get(id) ?? [];
    by.delete(id);
    const raised = raisedByThird(mine);
    if (was.has(id) && !raised) errors.push({ record: id, field: 'review', message: 'the sheet says it was raised, and the reviews do not: two readers besides the first must call it strong, a blind third reader among them, and safe' });
    if (raised && !was.has(id) && r.grade === 'supporting') errors.push({ record: id, field: 'review', message: 'two other readers call it strong: the sheet writes it as direct with "was: not-the-main-subject", or the third reading is withdrawn' });
    if (r.status === 'note' || mine.length === 0) continue;
    if (mine.some((v) => v.role === 'first-reader' && v.grade !== (was.has(id) ? 'supporting' : r.grade))) {
      errors.push({ record: id, field: 'review', message: 'the sheet was graded again after the review: merge the reviews again' });
      continue;
    }
    if (raised) {
      r.grade = 'direct';
      continue;
    }
    const no = r.grade !== 'not-about' && mine.some((v) => v.grade === 'not-about');
    if (no || mine.some((v) => v.grade === 'doubt')) r.status = 'rejected';
    if (no) for (const f of ['disputed_question', 'side']) delete r[f];
    for (const v of mine) {
      if (rank(v.grade) > rank(str(r.grade))) r.grade = v.grade;
      if (v.role !== 'second-reader' || v.safe !== 'no') continue;
      if (r.safe_in_distress !== 'no') setAside.push({ record: id, grade: r.grade, family: v.unsafe_for ?? 'not said', reason: v.reason ?? '', by: 'second-reader' });
      r.safe_in_distress = 'no';
      r.status = 'rejected';
    }
  }
  for (const id of by.keys()) errors.push({ record: id, field: 'review', message: 'is a review of a record that no sheet holds' });
  return errors;
}

function run(paths: readonly string[], write: boolean): number {
  if (paths.length === 0) {
    console.log('No sheet was found: nothing was checked, which is not a pass.');
    return 2;
  }
  if (write && missingSources(REPO) === null) {
    console.log('NOT written: the expositors\u2019 texts are not here, so no quoted sentence could be checked (fetch:sources, then "cut").');
    return 2;
  }
  const compiled = paths.map(compile);
  const errors: Issue[] = compiled.flatMap((c) => c.errors);
  const batches = register();
  const ctx = { verseCount: (b: string, c: number): number | undefined => lists.lastVerse(b, c), chapterCount: (): number | undefined => undefined };
  errors.push(...validateReaderBatches(batches, ctx));
  const full: Lists = { ...lists, readerBatches: new Map(batches.map((b) => [b.id, { id: b.id, checkBatch: b.check_batch }])), expositionHas: expositionCheck(REPO) };
  const books = [...new Set(compiled.map((c) => c.book))].filter((b) => lists.books.includes(b));
  const files = new Map(books.map((b) => [`${slug(b)}.jsonl`, compiled.filter((c) => c.book === b).sort((a, z) => a.chapter - z.chapter).flatMap((c) => c.records)]));
  const here = new Set(compiled.map((c) => `${slug(c.book)}/${c.chapter}.`));
  const reviews = reviewsOf(books).filter((v) => here.has(/^[^/]+\/\d+\./.exec(v.record_id)?.[0] ?? ''));
  const second: Obj[] = [];
  errors.push(...settle([...files.values()].flat(), reviews, second, new Set(compiled.flatMap((c) => c.was))));
  if (write) {
    const read = new Set(reviews.filter((v) => v.role === 'second-reader').map((v) => v.record_id));
    for (const r of [...files.values()].flat()) if (r.status !== 'note' && !read.has(str(r.id))) errors.push({ record: str(r.id), field: 'review', message: 'was not graded by a second reader' });
  }
  const today = new Date().toISOString().slice(0, 10);
  const options = { today, ...(reviews.length ? { reviews } : {}) };
  let report = validateRecordFiles(files, full, options);
  const hold = new Set(report.errors.filter((e) => e.field === 'status' && e.message.includes('touches a subject on hold')).map((e) => e.record));
  if (hold.size) {
    for (const rs of files.values()) for (const r of rs) if (hold.has(str(r.id)) && r.status !== 'rejected') r.status = 'held';
    report = validateRecordFiles(files, full, options);
  }
  errors.push(...report.errors);
  for (const b of books) {
    const mine = compiled.filter((c) => c.book === b);
    const chapters = new Set(mine.map((c) => c.chapter));
    const issues = validateCoverage(b, mine.map((c) => c.coverage), {
      chapterCount: 0, // the pilot reads some chapters of a book; which ones is checked against the register below
      verseCount: (c) => mine.find((x) => x.chapter === c)?.coverage.verse_count as number | undefined,
      lastVerse: (c) => lists.lastVerse(b, c),
      shortlist: (c) => {
        const s = shortlist(b, c);
        return s && { themes: s.themes.map((t) => t.theme), torrey: s.torrey.map((t) => ({ heading: t.heading, verseStart: t.verseStart })) };
      },
      themeIds: new Set(lists.themes.keys()),
      recordIds: new Set(mine.flatMap((c) => c.records.map((r) => str(r.id)))),
    });
    // the validator's "has no ruling" is dropped only where the desk has said it already, in the reader's own words
    const told = (e: Issue): boolean => {
      const name = /candidate (?:Torrey )?"(.+?)"(?: at verse (\d+))? has no ruling/.exec(e.message);
      return name !== null && mine.some((c) => c.errors.some((x) => x.message.includes(name[2] ? `"${name[1]!} @${name[2]}"` : `"${name[1]!}"`) && /no ruling|linked by hand/.test(x.message)));
    };
    errors.push(...issues.filter((e) => !(e.field === 'rulings' && told(e))));
    if (write)
      for (const x of batches.flatMap((q) => q.spans).filter((x) => x.book === b))
        for (let c = x.from_chapter; c <= x.to_chapter; c++) if (!chapters.has(c)) errors.push({ record: `${b} ${c}`, field: 'coverage', message: 'is in the register and has no sheet' });
  }
  if (write) for (const x of batches.flatMap((q) => q.spans)) if (!books.includes(x.book)) errors.push({ record: x.book, field: 'coverage', message: 'is in the register and has no sheet' });
  for (const e of errors) console.log(`${e.record}: ${e.field}: ${e.message}`);
  for (const c of [...report.cautions, ...compiled.flatMap((x) => x.wide)]) console.log(`CAUTION ${c.record}: ${c.field}: ${c.message}`);
  for (const n of report.notApplicable) if (!/Item 7|base commit|previous version|two readers|reviews/i.test(n.check + n.reason)) console.log(`NOT APPLICABLE (${n.records.length}): ${n.check}: ${n.reason}`);
  const all = [...files.values()].flat();
  const count = (f: (r: Obj) => boolean): number => all.filter(f).length;
  console.log(
    `Chapters ${compiled.length}; records ${all.length}: central ${count((r) => r.grade === 'central')}, direct ${count((r) => r.grade === 'direct')}, supporting ${count((r) => r.grade === 'supporting')}, not-about ${count((r) => r.grade === 'not-about')}, notes ${count((r) => r.status === 'note')}; held ${count((r) => r.status === 'held')}, rejected ${count((r) => r.status === 'rejected')}. Problems: ${errors.length}`,
  );
  if (reviews.length) console.log(`Two readings settled: the lower grade stands. Set aside on the second reader\u2019s word alone: ${second.length}.`);
  const tally = (xs: readonly string[]): string => [...new Set(xs)].sort().map((x) => `${x} ${xs.filter((y) => y === x).length}`).join(', ') || 'none';
  console.log(`Supporting because: ${tally(compiled.flatMap((c) => c.because))}. Set aside as unsafe: ${tally(compiled.flatMap((c) => c.setAside.map((x) => str(x.family))))}. Ruled out by a card (excluded): ${compiled.flatMap((c) => arr(c.coverage.rulings).map(obj).filter((g) => g.ruling === 'excluded')).length}. Linked by hand and ruled enough: ${compiled.flatMap((c) => arr(c.coverage.rulings).map(obj).filter((g) => g.ruling === 'record' && g.reason !== undefined)).length}`);
  for (const c of compiled) {
    for (const x of c.proposals) console.log(`PROPOSAL ${c.book} ${c.chapter}: ${x}`);
    for (const x of c.questions) console.log(`QUESTION ${c.book} ${c.chapter}: ${x}`);
  }
  if (write && errors.length === 0) {
    mkdirSync(join(PILOT, 'coverage'), { recursive: true });
    for (const [name, rs] of files) writeFileSync(join(PILOT, name), rs.map((r) => `${JSON.stringify(r)}\n`).join(''));
    for (const b of books) writeFileSync(join(PILOT, 'coverage', `${slug(b)}.jsonl`), compiled.filter((c) => c.book === b).sort((a, z) => a.chapter - z.chapter).map((c) => `${JSON.stringify(c.coverage)}\n`).join(''));
    writeFileSync(join(PILOT, 'coverage', 'set-aside.json'), `${JSON.stringify([...compiled.flatMap((c) => c.setAside), ...second], null, 1)}\n`);
    console.log('Written.');
  } else if (write) console.log('NOT written: the problems come first.');
  return errors.length === 0 ? 0 : 1;
}

export { arr, cardText, compile, lists, obj, PILOT, range, REPO, run as runDesk, settle, sheetFiles, str };
export type { Compiled, Obj };

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));

function main([command, ...args]: string[]): void {
  process.stdout.on('error', () => process.exit(0)); // a reader's `| head` closes the pipe
if (command === 'cut') console.log(JSON.stringify(cutExpositions(REPO, lists.books)));
else if (command === 'common') common();
else if (command === 'packet') packet(str(args[0]), Number(args[1]));
else if (command === 'theme') for (const id of args) console.log(cardText(id, true));
else if (command === 'pairs') pairs(str(args[0]));
else if (command === 'say') sayOf(str(args[0]), str(args[1]), args.slice(2));
else if (command === 'check') process.exitCode = run(args.length ? args.map((a) => resolve(a)) : sheetFiles(), false);
else if (command === 'write') process.exitCode = run(sheetFiles(), true);
else {
  console.error('usage: readingDesk.ts cut | common | packet <book> <chapter> | theme <id>… | say <book> <range> [word…] | check [sheet…] | write');
  process.exitCode = 2;
}
}
