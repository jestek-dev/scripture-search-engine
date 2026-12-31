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

import { validateRecordFiles, type DisputedRange, type GuardRow, type Lists, type Passage, type SpeakerRange, type Subject, type ThemeCard, type ThemeEntry, type TorreyRef } from './records.js';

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

const REF = /^(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$/;
/** `Book C:V`, `Book C:V-V` or `Book C:V-C:V`; both ends must be verses of the text. */
function parseRef(ref: string, books: readonly string[], hasVerse: (book: string, chapter: number, verse: number) => boolean): Passage {
  const m = REF.exec(ref);
  if (!m) throw new Error(`cannot read the reference "${ref}"`);
  const book = m[1]!;
  const from = { chapter: Number(m[2]), verse: Number(m[3]) };
  const to = m[5] === undefined ? from : { chapter: m[4] === undefined ? from.chapter : Number(m[4]), verse: Number(m[5]) };
  if (!books.includes(book)) throw new Error(`"${ref}": ${book} is not a book of the text`);
  // each end must itself be a verse of this text: Acts 8:37 is inside its chapter's count and is not in the WEB
  for (const end of [from, to]) if (!hasVerse(book, end.chapter, end.verse)) throw new Error(`"${ref}": ${book} ${end.chapter}:${end.verse} is not in the text`);
  if (to.chapter < from.chapter || (to.chapter === from.chapter && to.verse < from.verse)) throw new Error(`"${ref}" ends before it begins`);
  return { book, from, to };
}

export interface SpeakersDoc {
  speakers: { range?: unknown; speaker?: unknown; scripture_treats_words_as?: unknown }[];
}

export interface GuardsDoc {
  families?: { id?: unknown }[];
  groups?: { id?: unknown; carries?: unknown; searches?: unknown }[];
  bars?: { id?: unknown; families?: unknown; kind?: unknown; within?: unknown; passages?: unknown; applies_to?: unknown }[];
}
/**
 * guards.yaml (generated): one row for each barred passage. Throws on a bar that names a family or a group the
 * file does not list, a passage that is not in the text, a kind or window that is not one of the allowed ones, or a
 * bar that reaches no search: a guard that reaches nothing would read as protection and give none.
 */
export function readGuards(doc: GuardsDoc, books: readonly string[], hasVerse: (book: string, chapter: number, verse: number) => boolean): GuardRow[] {
  if (!doc || !Array.isArray(doc.bars) || !Array.isArray(doc.groups) || !Array.isArray(doc.families)) throw new Error('guards.yaml: families, groups and bars are lists');
  const families = new Set(doc.families.map((f) => String(f.id)));
  const groups = new Map(doc.groups.map((g) => [String(g.id), g]));
  const strs = (x: unknown): string[] | null => (Array.isArray(x) && x.every((y) => typeof y === 'string') ? (x as string[]) : null);
  const out: GuardRow[] = [];
  for (const b of doc.bars) {
    const id = String(b.id);
    const fams = strs(b.families);
    const passages = strs(b.passages);
    const applies = strs(b.applies_to);
    if (!fams || fams.length === 0) throw new Error(`guards.yaml: the bar ${id} names no family`);
    for (const f of fams) if (!families.has(f)) throw new Error(`guards.yaml: the bar ${id} names the family ${f}, which the file does not list`);
    if (b.kind !== 'must-not-appear' && b.kind !== 'must-not-lead') throw new Error(`guards.yaml: the bar ${id} is neither must-not-appear nor must-not-lead`);
    const within = Number(b.within);
    if (!(b.kind === 'must-not-appear' ? within === 25 : within === 1 || within === 3)) throw new Error(`guards.yaml: the bar ${id} has a window of ${String(b.within)}: 25 for must-not-appear, 1 or 3 for must-not-lead`);
    if (!passages || passages.length === 0) throw new Error(`guards.yaml: the bar ${id} bars no passage`);
    if (!applies || applies.length === 0) throw new Error(`guards.yaml: the bar ${id} reaches no group of searches`);
    const searches = new Set<string>();
    for (const g of applies) {
      const group = groups.get(g);
      if (!group) throw new Error(`guards.yaml: the bar ${id} applies to the group ${g}, which the file does not list`);
      const carries = strs(group.carries) ?? [];
      if (!fams.some((f) => carries.includes(f))) throw new Error(`guards.yaml: the bar ${id} applies to the group ${g}, which carries none of its families`);
      for (const q of strs(group.searches) ?? []) searches.add(q);
    }
    if (searches.size === 0) throw new Error(`guards.yaml: the bar ${id} reaches no search`);
    for (const ref of passages) out.push({ passage: parseRef(ref, books, hasVerse), bar: id, families: fams, kind: b.kind, within, searches: searches.size });
  }
  return out;
}

/**
 * speakers.yaml: every row says how the text treats the words; the adversary and an unclean spirit are never
 * affirmed, God and Christ always are; no verse has two rows. A list that is present and wrong stops the run.
 */
export function readSpeakers(
  doc: SpeakersDoc,
  books: readonly string[],
  hasVerse: (book: string, chapter: number, verse: number) => boolean,
  lastVerse: (book: string, chapter: number) => number,
): SpeakerRange[] {
  const speakers: SpeakerRange[] = [];
  const taken = new Map<string, string>();
  for (const r of doc.speakers) {
    if (typeof r.range !== 'string') throw new Error('speakers.yaml: a row has no range');
    const passage = parseRef(r.range, books, hasVerse);
    if (typeof r.speaker !== 'string' || !/^[a-z]+(-[a-z]+)*$/.test(r.speaker)) throw new Error(`speakers.yaml: ${r.range}: the speaker is not a lower-case name`);
    if (r.speaker === 'narrator') throw new Error(`speakers.yaml: ${r.range}: the narrator needs no row`);
    const treatedAs = r.scripture_treats_words_as;
    if (treatedAs !== 'affirmed' && treatedAs !== 'corrected' && treatedAs !== 'doubtful' && treatedAs !== 'not-judged') throw new Error(`speakers.yaml: ${r.range} does not say how the text treats these words`);
    // not-judged is the class that needs no exception (direct at most): never the adversary's, a spirit's or an opponent's
    if ((r.speaker === 'adversary' || r.speaker === 'unclean-spirit' || r.speaker === 'opponent') && (treatedAs === 'affirmed' || treatedAs === 'not-judged')) throw new Error(`speakers.yaml: ${r.range}: the words of ${r.speaker} are never ${treatedAs}`);
    if ((r.speaker === 'god' || r.speaker === 'christ') && treatedAs !== 'affirmed') throw new Error(`speakers.yaml: ${r.range}: the words of ${r.speaker} are affirmed`);
    for (let c = passage.from.chapter; c <= passage.to.chapter; c++) {
      const first = c === passage.from.chapter ? passage.from.verse : 1;
      const last = c === passage.to.chapter ? passage.to.verse : lastVerse(passage.book, c);
      for (let v = first; v <= last; v++) {
        const key = `${passage.book} ${c}:${v}`;
        if (taken.has(key)) throw new Error(`speakers.yaml: ${key} is in two rows (${taken.get(key)} and ${r.range})`);
        taken.set(key, r.range);
      }
    }
    speakers.push({ speaker: r.speaker, passage, treatedAs });
  }
  return speakers;
}

export interface DisputedDoc {
  subjects: { id: string; ranges?: { ref: string; side: string | string[] }[] }[];
}
/**
 * The ranges of disputed-passages.yaml. Throws on a subject that is not listed, a reference that is not in the
 * text, a side that is not allowed, a reading with no range, or a subject with no range: a list that is present
 * and wrong must stop the run, never pass as an empty list.
 */
export function readDisputed(
  doc: DisputedDoc,
  subjects: ReadonlyMap<string, Subject>,
  books: readonly string[],
  hasVerse: (book: string, chapter: number, verse: number) => boolean,
): DisputedRange[] {
  const disputed: DisputedRange[] = [];
  for (const s of doc.subjects) {
    const subject = subjects.get(s.id);
    if (!subject) throw new Error(`disputed-passages.yaml: the subject ${s.id} is not in themes.yaml`);
    for (const g of s.ranges ?? []) {
      const passage = parseRef(g.ref, books, hasVerse);
      // a list of sides is one range a side: the balance counts a passage once for each reading that appeals to it
      for (const side of Array.isArray(g.side) ? g.side : [g.side]) {
        const ok = subject.onHold ? side === 'hold-only' : subject.readings.includes(side) || (side === 'both' && subject.readings.length === 2);
        if (!ok) throw new Error(`disputed-passages.yaml: ${s.id}, ${g.ref}: the side ${String(side)} is not allowed here`);
        disputed.push({ subject: s.id, passage, side });
      }
    }
  }
  for (const [id, s] of subjects) {
    const mine = disputed.filter((d) => d.subject === id);
    if (mine.length === 0) throw new Error(`disputed-passages.yaml: the subject ${id} has no range`);
    for (const r of s.readings) if (!mine.some((d) => d.side === r || d.side === 'both')) throw new Error(`disputed-passages.yaml: ${id}: the reading ${r} has no range`);
  }
  return disputed;
}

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

  // themes.yaml (generated): each theme's card, and the disputed and held subjects with their readings.
  // disputed-passages.yaml (by hand): the ranges. Either file missing leaves its lists null, and the validator
  // then reports the checks that need them as not applicable. A file that is present and wrong is an error, not a null.
  const cards = new Map<string, ThemeCard>();
  let subjects: Map<string, Subject> | null = null;
  const themesPath = join(list, 'themes.yaml');
  if (existsSync(themesPath)) {
    const doc = parse(readFileSync(themesPath, 'utf8')) as {
      themes: { id: string; status: string; accepts_connections: boolean; crisis: boolean; disputed_subjects?: string[]; held_as_theme?: string[]; held_nearby?: string[] }[];
      subjects: { id: string; on_hold: boolean; readings: Record<string, string> | null; side_held_with?: string }[];
    };
    subjects = new Map(doc.subjects.map((s) => [s.id, { id: s.id, onHold: s.on_hold === true, readings: Object.keys(s.readings ?? {}), ...(s.side_held_with ? { sideHeldWith: s.side_held_with } : {}) }]));
    for (const s of subjects.values())
      if (s.sideHeldWith !== undefined && (s.onHold || subjects.get(s.sideHeldWith)?.onHold !== true)) throw new Error(`themes.yaml: ${s.id}: side_held_with must stand on a disputed subject and name a subject on hold`);
    for (const t of doc.themes) {
      if (typeof t.accepts_connections !== 'boolean' || typeof t.crisis !== 'boolean') throw new Error(`themes.yaml: ${t.id} has no card fields`);
      for (const s of [...(t.disputed_subjects ?? []), ...(t.held_as_theme ?? []), ...(t.held_nearby ?? [])]) if (!subjects.has(s)) throw new Error(`themes.yaml: ${t.id} names the subject ${s}, which is not listed`);
      // `held_nearby` is a warning to the reader and is not carried here: a record is held by its passage, or because
      // its theme is itself a held subject (`held_as_theme`). See the README, "The theme cards", choice 4.
      const mine = [...(t.disputed_subjects ?? []), ...(t.held_as_theme ?? [])];
      cards.set(t.id, { acceptsConnections: t.accepts_connections, crisis: t.crisis, ...(mine.length ? { disputedSubjects: mine } : {}) });
    }
    for (const t of ids.themes) if (!cards.has(t.id)) throw new Error(`themes.yaml: the listed theme ${t.id} has no card`);
  }
  const disputedPath = join(list, 'disputed-passages.yaml');
  const disputed = existsSync(disputedPath) && subjects ? readDisputed(parse(readFileSync(disputedPath, 'utf8')) as DisputedDoc, subjects, books, (b, c, v) => text.has(`${b}\u0000${c}\u0000${v}`)) : null;
  const themes = new Map<string, ThemeEntry>();
  for (const t of ids.themes) {
    const path = join(repo, 'ontology', 'concepts', `${t.file}.yaml`);
    const wordings: string[] = [];
    if (t.status === 'shipped') {
      const doc = parse(readFileSync(path, 'utf8')) as { lexicon?: unknown[] };
      for (const w of doc.lexicon ?? []) if (typeof w === 'string') wordings.push(w);
    }
    themes.set(t.id, { id: t.id, notShipped: t.status !== 'shipped', wordings, handLinks: hand.get(t.id) ?? [], card: cards.get(t.id) ?? null });
  }
  // names.yaml (generated): the names people know passages by. A held name is neither used nor proposed.
  const namesPath = join(list, 'names.yaml');
  let names: Set<string> | null = null;
  let heldNames: Set<string> | null = null;
  if (existsSync(namesPath)) {
    const doc = parse(readFileSync(namesPath, 'utf8')) as { names: { name: unknown; also?: unknown[]; passage: string; parallels?: string[]; held?: boolean }[] };
    names = new Set();
    heldNames = new Set();
    const hasVerse = (b: string, c: number, v: number): boolean => text.has(`${b}\u0000${c}\u0000${v}`);
    for (const n of doc.names) {
      for (const ref of [n.passage, ...(n.parallels ?? [])]) parseRef(ref, books, hasVerse);
      for (const x of [n.name, ...(n.also ?? [])]) {
        const name = String(x);
        if (!/^[a-z0-9]+( [a-z0-9]+)*$/.test(name)) throw new Error(`names.yaml: "${name}" is not plain lower case`);
        if (names.has(name) || heldNames.has(name)) throw new Error(`names.yaml: the name "${name}" is given twice`);
        (n.held === true ? heldNames : names).add(name);
      }
    }
  }
  // speakers.yaml (by hand): where WHO SPEAKS changes what the words can be used for.
  const speakersPath = join(list, 'speakers.yaml');
  const speakers = existsSync(speakersPath)
    ? readSpeakers(parse(readFileSync(speakersPath, 'utf8')) as SpeakersDoc, books, (b, c, v) => text.has(`${b}\u0000${c}\u0000${v}`), (b, c) => counts.get(`${b}\u0000${c}`) ?? 0)
    : null;

  // guards.yaml (generated by build_guards.py): passages that must not answer certain searches
  const guardsPath = join(list, 'guards.yaml');
  const guards = existsSync(guardsPath) ? readGuards(parse(readFileSync(guardsPath, 'utf8')) as GuardsDoc, books, (b, c, v) => text.has(`${b}\u0000${c}\u0000${v}`)) : null;

  const torreyAll = jsonl(join(list, 'extracts', 'torrey-refs.jsonl'));
  const torrey = torreyAll
    .filter((t) => !t.not_in_this_text)
    .map((t): TorreyRef => ({ heading: String(t.heading), point: String(t.point), book: String(t.book), chapter: Number(t.chapter), verseStart: Number(t.verseStart), verseEnd: Number(t.verseEnd) }));

  // torrey-headings.yaml (by hand): which themes each of Torrey's headings speaks to (the source test). Every
  // heading of the extract must be there once, so that a heading left out is an error here and never a silent
  // "no witness"; a theme must be on the list and open, since no record could use a closed one.
  const headingsPath = join(list, 'torrey-headings.yaml');
  let torreyThemes: Map<string, Set<string>> | null = null;
  if (existsSync(headingsPath)) {
    const doc = parse(readFileSync(headingsPath, 'utf8')) as { headings: { heading: unknown; themes: unknown; why?: unknown }[] };
    const known = new Set(torreyAll.map((t) => String(t.heading)));
    torreyThemes = new Map();
    for (const h of doc.headings) {
      const heading = String(h.heading);
      if (!known.has(heading)) throw new Error(`torrey-headings.yaml: "${heading}" is not one of Torrey's headings`);
      if (torreyThemes.has(heading)) throw new Error(`torrey-headings.yaml: "${heading}" is given twice`);
      if (!Array.isArray(h.themes)) throw new Error(`torrey-headings.yaml: "${heading}" has no list of themes`);
      if (h.themes.length === 0 && (typeof h.why !== 'string' || h.why.trim() === '')) throw new Error(`torrey-headings.yaml: "${heading}" speaks to no theme and does not say why`);
      for (const t of h.themes as unknown[]) {
        const card = typeof t === 'string' ? cards.get(t) : undefined;
        if (typeof t !== 'string' || !ids.themes.some((x) => x.id === t)) throw new Error(`torrey-headings.yaml: "${heading}" names ${String(t)}, which is not a theme`);
        if (card && !card.acceptsConnections) throw new Error(`torrey-headings.yaml: "${heading}" names ${t}, which takes no new passages`);
      }
      torreyThemes.set(heading, new Set(h.themes as string[]));
    }
    for (const h of known) if (!torreyThemes.has(h)) throw new Error(`torrey-headings.yaml: Torrey's heading "${h}" is missing`);
  }

  return {
    books,
    lastVerse: (book, chapter) => counts.get(`${book}\u0000${chapter}`),
    verseText: (book, chapter, verse) => text.get(`${book}\u0000${chapter}\u0000${verse}`),
    themes,
    torrey,
    torreyThemes,
    subjects,
    disputed,
    // not built yet: each makes the validator report its checks as not applicable, with the reason
    speakers,
    guards,
    questions: null,
    names,
    heldNames,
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
