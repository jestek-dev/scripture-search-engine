/**
 * P02 Item 6a: the validator for the records of the verse-by-verse reading.
 *
 * Written from the field table and the required-fields table of
 * `plans/P02-verse-connections/DESIGN.md` (Item 6a, "The record"). A record
 * is one JSON object: a passage, a theme, and (unless it is a note on an
 * existing hand link) a grade with what supports it.
 *
 * This file does NO I/O. Everything it needs to know about the Bible text
 * and the lists comes in through `Lists`, so the tests can state small lists
 * and the loader (`load.ts`) can read the real ones.
 *
 * GATE DISCIPLINE. A check whose list does not exist yet is reported under
 * `notApplicable` WITH A REASON; it never counts as passed. And a record
 * marked `eligible` fails while any check on it could not be run, so nothing
 * becomes showable on the strength of an unrun check.
 *
 * Nothing here is read by the engine build. The build reads
 * `ontology/concepts/` and `ontology/aliases/` only.
 */

export interface VerseRef {
  chapter: number;
  verse: number;
}
/** Consecutive verses of ONE book. A record may cross a chapter break. */
export interface Passage {
  book: string;
  from: VerseRef;
  to: VerseRef;
}

export interface ThemeCard {
  /** false for the `remembered-…` themes and any theme its file calls deliberately narrow */
  acceptsConnections: boolean;
  /** true when a person in distress may reach the theme */
  crisis: boolean;
  /** the disputed or held subjects the theme belongs to, if any (a theme may sit on more than one: `baptism` on two) */
  disputedSubjects?: readonly string[];
}
export interface ThemeEntry {
  id: string;
  /** listed but not shipped (Item 9): may hold records, never an eligible one */
  notShipped: boolean;
  /** the theme's own wordings (its lexicon), for `test_search` */
  wordings: readonly string[];
  /** the ranges the theme file already links by hand */
  handLinks: readonly Passage[];
  /** null until the cards are built */
  card: ThemeCard | null;
}
export interface Subject {
  id: string;
  onHold: boolean;
  /** the named readings: the allowed values of `side` */
  readings: readonly string[];
  /** a subject on hold that this disputed subject touches: while that one is on hold, a record that takes a
   *  side on this one is held, on any passage, so that the hold falls on every reading alike */
  sideHeldWith?: string;
}
export interface DisputedRange {
  subject: string;
  passage: Passage;
  /** one of the subject's readings, `both`, or `hold-only` */
  side: string;
}
export interface SpeakerRange {
  speaker: string;
  passage: Passage;
  /** how the text treats this speaker's words here, where Item 5's list says; the record must then agree */
  /** How the text treats this speaker's words here. Required on every row: a row without it is refused. */
  /**
   * `corrected` and `doubtful` are capped by rule 1 (the plan's "corrected or doubtful"); `not-judged` is the plan's
   * third class (Elihu): direct at most, with a listed source, and no exception is needed.
   */
  treatedAs: 'affirmed' | 'corrected' | 'doubtful' | 'not-judged';
}
export interface TorreyRef {
  heading: string;
  /** Torrey's own line under the heading, as the extract has it ("Often sent as a punishment of sin") */
  point: string;
  book: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
}
export interface ReaderBatch {
  id: string;
  /** one of the nine check batches, or `pilot` */
  checkBatch: string;
}
export interface BatchVerdict {
  checkBatch: string;
  verdict: 'pass' | 'fail';
  /** the pilot's file: lets records into a scratch build only */
  scratchOnly: boolean;
  /** the reader batches the result file covers */
  readerBatches: readonly string[];
}

/**
 * One barred passage of guards.yaml: the passage, the families of searches it must not answer, and how
 * (`must-not-appear` within the first 25 rows, or `must-not-lead` within the first 1 or 3).
 */
export interface GuardRow {
  passage: Passage;
  bar: string;
  families: readonly string[];
  kind: 'must-not-appear' | 'must-not-lead';
  within: number;
  /** how many listed searches the bar reaches */
  searches: number;
}
/**
 * Is this a held name, or a longer name with a held one inside it, in any spelling? "the 144,000", "Mark-of-the-Beast.",
 * "anti christ" and "rapture of the church" are held names. A run of whole words is compared with its spaces taken
 * out, so "enraptured" is not "rapture".
 */
export function holdsHeldName(name: string, held: ReadonlySet<string>): boolean {
  const words = name.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'\u2019]/g, '').replace(/(\d)[,.](?=\d)/g, '$1').split(/[^a-z0-9]+/).filter((w) => w !== '');
  const wanted = new Set([...held].map((h) => h.replaceAll(' ', '')));
  for (let i = 0; i < words.length; i++) for (let j = i + 1; j <= words.length; j++) if (wanted.has(words.slice(i, j).join(''))) return true;
  return false;
}

export interface Lists {
  /** the 66 book names in canonical order */
  books: readonly string[];
  /** the number of the chapter's last verse; undefined if the chapter does not exist */
  lastVerse(book: string, chapter: number): number | undefined;
  /** undefined for a verse this text leaves out (Acts 8:37 in the WEB) */
  verseText(book: string, chapter: number, verse: number): string | undefined;
  themes: ReadonlyMap<string, ThemeEntry>;
  subjects: ReadonlyMap<string, Subject> | null;
  disputed: readonly DisputedRange[] | null;
  speakers: readonly SpeakerRange[] | null;
  /** guards.yaml: passages that must not answer certain searches. The validator only tells the readers; it bars nothing. */
  guards: readonly GuardRow[] | null;
  /** question id to its wordings (questions.yaml), the questions on hold included */
  questions: ReadonlyMap<string, readonly string[]> | null;
  /** ids of questions a reader may neither answer nor test with: the subject is on hold, or the question's
   *  family waits on one (questions.yaml `held`, `waits_on`) */
  heldQuestions: ReadonlySet<string> | null;
  names: ReadonlySet<string> | null;
  /** names of a subject on hold (names.yaml, `held: true`): a reader may neither use nor propose one */
  heldNames: ReadonlySet<string> | null;
  torrey: readonly TorreyRef[] | null;
  /**
   * Which Torrey headings have, as their own point, which themes (the source
   * test asks for "a heading whose own point is the theme's": Torrey's "Jews,
   * The" at Psalm 137:8 is no witness for `vengeance`). null until that table
   * is written and reviewed.
   */
  torreyThemes: ReadonlyMap<string, ReadonlySet<string>> | null;
  readerBatches: ReadonlyMap<string, ReaderBatch>;
  /** validated result files, by check batch */
  results: ReadonlyMap<string, BatchVerdict>;
  /** does the search qualify for this theme's section on the test database (Item 7's trigger)? */
  qualifies: ((theme: string, search: string) => boolean) | null;
  /** does this listed expositor, commenting on this verse, say this sentence? */
  expositionHas: ((sourceId: string, book: string, at: VerseRef, sentence: string) => boolean) | null;
}

export const GRADES = ['central', 'direct', 'supporting', 'not-about'] as const;
export type Grade = (typeof GRADES)[number];
export const STATUSES = ['note', 'proposed', 'challenged', 'eligible', 'rejected', 'held'] as const;
export type Status = (typeof STATUSES)[number];
export const FIXED_SPEAKERS = [
  'narrator',
  'god',
  'christ',
  'angel', // sent by God: he brings God's word and is not God (Revelation 22:9)
  'prophet-or-apostle-teaching',
  'faithful-person',
  'opponent',
  'crowd', // people the text does not call believers or opponents, speaking together (Mark 1:27, 7:37)
  'bystander', // one such person (the centurion, Mark 15:39): what he believed is not said
  'adversary',
] as const;
export const TREATS = ['affirmed', 'corrected', 'doubtful', 'not-judged'] as const;
export const MODES = [
  'teaching',
  'command',
  'promise',
  'prayer-or-praise',
  'lament',
  'wisdom-saying',
  'law',
  'prophecy',
  'parable',
  'vision',
  'narrative',
] as const;
/** modes for which rule 3 asks who was addressed and how the words reach a reader */
export const ADDRESSED_MODES: readonly string[] = ['promise', 'command', 'law', 'wisdom-saying'];
export const POLARITIES = ['supports', 'warns', 'objects', 'laments'] as const;
export const ORIGINS = ['august-tag', 'torrey', 'shortlist', 'reading'] as const;
export const FULFILMENTS = ['none', 'nt-cites', 'nt-echoes', 'messianic-promise', 'commentator-typology'] as const;
export const NOT_CITED = 'not-cited-for-a-side';
/** written by the second reader on its review when rule 1's exception holds: the theme is about that speaker or event */
export const RULE_1_EXCEPTION = 'rule-1-theme-is-about-the-speaker';
/**
 * The other way a doubtful speaker's words may be shown: the text itself affirms them (Caiaphas in John 11:49-52,
 * affirmed by the narrator in 11:51). Written `rule-1-the-text-affirms-these-words: John 11:51`, naming the verse.
 */
export const RULE_1_AFFIRMED = 'rule-1-the-text-affirms-these-words';
/** written `rejection-seen: <id of the rejected record>` when a wider record takes in ground already rejected */
export const REJECTION_SEEN = 'rejection-seen';
export const REVIEW_ROLES = ['first-reader', 'second-reader', 'third-reader', 'outside-family'] as const;
/** the longest chapter of the Bible (Psalm 119); no record is longer */
export const LONGEST_RECORD = 176;

/**
 * The closed source list (DESIGN, "The closed source list"), with the books
 * each one covers. `nave`, `tsk`, `tsk-text` and `openbible-topics` are not
 * citable and are not here.
 */
export const SOURCES: Readonly<Record<string, 'any' | 'ot' | 'nt' | 'psalms'>> = {
  torrey: 'any',
  mhc: 'any',
  jfb: 'any',
  clarke: 'any',
  barnes: 'nt',
  kd: 'ot',
  'maclaren-psalms': 'psalms',
  'treasury-of-david-01': 'psalms',
  'treasury-of-david-02': 'psalms',
  'treasury-of-david-03': 'psalms',
  'treasury-of-david-04': 'psalms',
  'treasury-of-david-06': 'psalms',
};

export const FIELDS = [
  'id',
  'batch',
  'passage',
  'theme',
  'grade',
  'quotes',
  'why',
  'speakers',
  'scripture_treats_words_as',
  'speakers_treated',
  'mode',
  'addressed_to',
  'reach',
  'polarity',
  'sources',
  'sources_consulted',
  'web_witness',
  'claims_fulfilment',
  'nt_link',
  'disputed_question',
  'side',
  'released_by',
  'safe_in_distress',
  'test_search',
  'must_not_answer',
  'names',
  'answers_question',
  'already_hand_linked',
  'origins',
  'status',
] as const;
const NOTE_FIELDS: readonly string[] = ['id', 'passage', 'theme', 'batch', 'origins', 'status', 'already_hand_linked'];

/**
 * Status changes allowed between two versions of a record file. The plan
 * says "allowed transitions" and prints no table; this one is the
 * preparation thread's reading of it and is stated in the README:
 * a note stays a note; a rejection is final; a held record leaves the hold
 * only as rejected or with Jesse's release written on it.
 */
export const TRANSITIONS: Readonly<Record<Status, readonly Status[]>> = {
  note: ['note'],
  proposed: ['proposed', 'challenged', 'eligible', 'rejected', 'held'],
  challenged: ['challenged', 'proposed', 'eligible', 'rejected', 'held'],
  eligible: ['eligible', 'challenged', 'rejected', 'held'],
  rejected: ['rejected'],
  held: ['held', 'rejected', 'proposed', 'challenged', 'eligible'],
};

export interface Review {
  record_id: string;
  role: string;
  /** one of the four grades, or `doubt` (rule 9: doubt drops the record) */
  grade: string;
  /** exceptions the reviewer confirms, by name (`RULE_1_EXCEPTION`) */
  exceptions?: readonly string[];
  /** whether the reader called a central or direct record safe to show to someone in distress */
  safe?: string;
  /** set on a review of the finished row (`fix`, `lower`, `drop`, `unsafe`), which is no grade of its own */
  row_check?: string;
  /** on a third reader's review: the theological critic's answer to another reader's supporting grade */
  critic_answers?: string;
}

/**
 * The one exception to "the lower grade stands" (READERS-RULES section 10): the first reader's supporting grade
 * for "not the main subject" is outvoted when every other reader, a blind third reader among them, says central or
 * direct and the third says safe. A supporting grade from any other reader stands (in the retest three of four such
 * grades, outvoted, were right), unless the critic has answered it from the verse's own words (`critic_answers`). The record is then direct, never central. A doubt, a "not
 * about", a "not safe" or a failed row still wins.
 */
export function raisedByThird(mine: readonly Review[]): boolean {
  const strong = (v: Review): boolean => v.grade === 'central' || v.grade === 'direct';
  const votes = mine.filter((v) => v.row_check === undefined);
  const third = votes.filter((v) => v.role === 'third-reader');
  return (
    third.length > 0 &&
    third.every((v) => strong(v) && v.safe === 'yes') &&
    votes.filter(strong).length >= 2 &&
    votes.some((v) => v.grade === 'supporting') &&
    (votes.every((v) => v.grade !== 'supporting' || v.role === 'first-reader') || third.some((v) => (v.critic_answers ?? '').trim() !== '')) &&
    mine.every((v) => (strong(v) || v.grade === 'supporting') && v.safe !== 'no') &&
    mine.every((v) => v.row_check === undefined || v.row_check === 'fix')
  );
}

export interface Issue {
  /** the record's id, or `#<index>` when it has none */
  record: string;
  field: string;
  message: string;
}
export interface NotApplicable {
  check: string;
  reason: string;
  /** the records the check could not be run on */
  records: string[];
}
export interface Report {
  errors: Issue[];
  /** not failures: combinations the second reader must look at */
  cautions: Issue[];
  notApplicable: NotApplicable[];
}

export interface Options {
  /** the same file at the base commit, for the status-transition check */
  previous?: readonly unknown[];
  /** the reviews file; without it the "lower of two readers" check cannot run */
  reviews?: readonly Review[];
  /** only `scratch` accepts the pilot's scratch-only result file; left out, the build is taken to be a real one */
  build?: 'scratch' | 'real';
  /** today's date, YYYY-MM-DD, so that a release dated in the future is refused */
  today?: string;
}

// ---------------------------------------------------------------- helpers

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isStrArr = (x: unknown): x is string[] => Array.isArray(x) && x.every(isStr);
const key = (r: VerseRef): number => r.chapter * 1000 + r.verse;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
/** a pull request by number or address, or a message by its id */
const CITATION = /\b(?:pull request|PR)\s*#?\d+\b|\/pull\/\d+\b|\bcmsg_[A-Za-z0-9]{12,}\b/i;

export function slug(book: string): string {
  return book.toLowerCase().replace(/\s+/g, '-');
}
/** `luke/15.11-15.32/repentance`: book, first chapter and verse, last chapter and verse, theme */
export function recordId(p: Passage, theme: string): string {
  return `${slug(p.book)}/${p.from.chapter}.${p.from.verse}-${p.to.chapter}.${p.to.verse}/${theme}`;
}
export function overlaps(a: Passage, b: Passage): boolean {
  return a.book === b.book && key(a.from) <= key(b.to) && key(b.from) <= key(a.to);
}
export function within(inner: Passage, outer: Passage): boolean {
  return inner.book === outer.book && key(outer.from) <= key(inner.from) && key(inner.to) <= key(outer.to);
}
function isOld(lists: Lists, book: string): boolean {
  const i = lists.books.indexOf(book);
  return i >= 0 && i < 39;
}
/** quotation marks and spacing differ between a reader's copy and the text; the words may not */
export function normText(s: string): string {
  return s
    .replace(/[\u2018\u2019\u201B\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201F\u2033]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}
export function wordCount(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}
function parsePassage(x: unknown): Passage | string {
  if (!isObj(x)) return 'must be an object {book, from: {chapter, verse}, to: {chapter, verse}}';
  const ref = (r: unknown): VerseRef | null =>
    isObj(r) && Number.isInteger(r.chapter) && Number.isInteger(r.verse) && Object.keys(r).length === 2
      ? { chapter: r.chapter as number, verse: r.verse as number }
      : null;
  const from = ref(x.from);
  const to = ref(x.to);
  if (!isStr(x.book) || !from || !to || Object.keys(x).length !== 3) return 'must be exactly {book, from: {chapter, verse}, to: {chapter, verse}}';
  return { book: x.book, from, to };
}
/**
 * Every verse of the passage that the text holds, in order; null if the
 * range leaves a chapter or begins or ends on a verse the text does not hold.
 * A verse the translation leaves out in the middle of a range is passed over.
 */
function versesOf(p: Passage, lists: Lists): VerseRef[] | null {
  const out: VerseRef[] = [];
  const has = (r: VerseRef): boolean => lists.verseText(p.book, r.chapter, r.verse) !== undefined;
  if (!has(p.from) || !has(p.to)) return null;
  for (let c = p.from.chapter; c <= p.to.chapter; c++) {
    const n = lists.lastVerse(p.book, c);
    if (n === undefined) return null;
    const first = c === p.from.chapter ? p.from.verse : 1;
    const last = c === p.to.chapter ? p.to.verse : n;
    if (first < 1 || last > n || first > last) return null;
    for (let v = first; v <= last; v++) if (has({ chapter: c, verse: v })) out.push({ chapter: c, verse: v });
  }
  return out;
}
/** `Hebrews 8:8-12`, `Luke 1:32-33`, `1 John 1:9` */
export function parseRef(s: string, lists: Lists): Passage | null {
  const m = /^(.+?)\s+(\d+):(\d+)(?:\s*-\s*(?:(\d+):)?(\d+))?$/.exec(s.trim());
  if (!m || !lists.books.includes(m[1]!)) return null;
  const from = { chapter: Number(m[2]), verse: Number(m[3]) };
  const to = m[5] ? { chapter: m[4] ? Number(m[4]) : from.chapter, verse: Number(m[5]) } : from;
  const p = { book: m[1]!, from, to };
  return versesOf(p, lists) ? p : null;
}

/** does the sentence use a word of the theme's id or wordings (compared on the first five letters, so "repents" meets "repentance")? */
function sharesWording(sentence: string, theme: ThemeEntry): boolean {
  const words = (x: string): string[] => x.toLowerCase().split(/[^a-z]+/).filter((w) => w.length >= 4);
  const stems = new Set([...words(theme.id.replace(/-/g, ' ')), ...theme.wordings.flatMap(words)].map((w) => w.slice(0, 5)));
  return words(sentence).some((w) => stems.has(w.slice(0, 5)));
}

/**
 * The record files of the reading are validated AS ONE SET, so that a range rejected in one file cannot be written
 * again in another, and each file `<book>.jsonl` holds that book's records only.
 */
export function validateRecordFiles(files: ReadonlyMap<string, readonly unknown[]>, lists: Lists, opts: Options = {}): Report {
  const all: unknown[] = [];
  const misfiled: Issue[] = [];
  for (const [name, records] of files) {
    const base = name.replace(/^.*[\\/]/, '').replace(/\.jsonl$/, '');
    records.forEach((r, i) => {
      all.push(r);
      const book = isObj(r) && isObj(r.passage) && isStr(r.passage.book) ? r.passage.book : null;
      if (book === null || slug(book) !== base) misfiled.push({ record: isObj(r) && isStr(r.id) ? r.id : `${name}#${i}`, field: 'passage', message: `is in ${name}; a record is filed in its own book\u2019s file` });
    });
  }
  const report = validateRecords(all, lists, opts);
  return { ...report, errors: [...misfiled, ...report.errors] };
}

// --------------------------------------------------------------- validator

export function validateRecords(records: readonly unknown[], lists: Lists, opts: Options = {}): Report {
  const errors: Issue[] = [];
  const cautions: Issue[] = [];
  const naMap = new Map<string, NotApplicable>();
  const naByRecord = new Map<string, string[]>();
  const seen = new Map<string, number>();
  const graded: { id: string; theme: string; passage: Passage; quoted: VerseRef[]; eligible: boolean }[] = [];
  const rejected: { id: string; theme: string; passage: Passage }[] = [];
  if (opts.reviews)
    for (const v of opts.reviews) {
      if (!(REVIEW_ROLES as readonly string[]).includes(v.role)) errors.push({ record: v.record_id, field: 'review', message: `the role "${v.role}" is not one of ${REVIEW_ROLES.join(', ')}` });
      if (!(GRADES as readonly string[]).includes(v.grade) && v.grade !== 'doubt') errors.push({ record: v.record_id, field: 'review', message: `the grade "${v.grade}" given by the ${v.role} is not a grade` });
    }

  // speakers.yaml says how the text treats each listed speaker's words. A row that does not say is refused, because
  // a reader could otherwise call those words whatever suits the record.
  if (lists.speakers)
    for (const s of lists.speakers)
      if (!(TREATS as readonly string[]).includes(s.treatedAs as string))
        errors.push({ record: 'speakers.yaml', field: s.speaker, message: `the row for ${s.passage.book} ${s.passage.from.chapter}:${s.passage.from.verse} does not say how the text treats these words (${TREATS.join(', ')})` });

  records.forEach((raw, index) => {
    const label = isObj(raw) && isStr(raw.id) ? raw.id : `#${index}`;
    const err = (field: string, message: string): void => void errors.push({ record: label, field, message });
    const caution = (field: string, message: string): void => void cautions.push({ record: label, field, message });
    const na = (check: string, reason: string): void => {
      const e = naMap.get(check) ?? { check, reason, records: [] };
      e.records.push(label);
      naMap.set(check, e);
      naByRecord.set(label, [...(naByRecord.get(label) ?? []), check]);
    };
    if (!isObj(raw)) return err('record', 'a record is one JSON object');
    const r = raw;

    for (const k of Object.keys(r)) if (!(FIELDS as readonly string[]).includes(k)) err(k, 'is not a field of a record');
    for (const k of ['id', 'passage', 'theme', 'batch', 'origins', 'status']) if (r[k] === undefined) err(k, 'is required on every record');

    // ---- passage, theme, id
    const parsed = r.passage === undefined ? null : parsePassage(r.passage);
    let passage: Passage | null = null;
    let verses: VerseRef[] | null = null;
    if (typeof parsed === 'string') err('passage', parsed);
    else if (parsed) {
      if (!lists.books.includes(parsed.book)) err('passage', `"${parsed.book}" is not a book of the text`);
      else if (key(parsed.from) > key(parsed.to)) err('passage', 'the first verse comes after the last');
      else {
        verses = versesOf(parsed, lists);
        if (!verses) err('passage', 'names a verse that does not exist in the text');
        else {
          passage = parsed;
          if (verses.length > LONGEST_RECORD) err('passage', `covers ${verses.length} verses: a record is the smallest run of verses that states the point with its necessary context`);
          else if (verses.length > 40) caution('passage', `covers ${verses.length} verses; the second reader confirms that the point needs them all`);
        }
      }
    }
    const theme = isStr(r.theme) ? lists.themes.get(r.theme) : undefined;
    if (r.theme !== undefined && !theme) err('theme', 'is not an id on the theme list (a Torrey heading with no theme is a coverage-log line, not a record)');
    if (theme) {
      if (!theme.card) na('theme: the card accepts connections', 'the theme cards are not built yet');
      // a note only marks a link that is already there, so a closed theme may carry one; it may take nothing new
      else if (!theme.card.acceptsConnections && r.status !== 'note') err('theme', 'the theme\u2019s card accepts no connections');
    }
    if (r.id !== undefined) {
      if (!isStr(r.id)) err('id', 'must be a string');
      else {
        if (passage && isStr(r.theme) && r.id !== recordId(passage, r.theme)) err('id', `must be "${recordId(passage, r.theme)}" (book, first verse, last verse, theme)`);
        if (seen.has(r.id)) err('id', `is used twice (records ${seen.get(r.id)} and ${index})`);
        seen.set(r.id, index);
      }
    }

    // ---- status, origins, batch
    const status = (STATUSES as readonly unknown[]).includes(r.status) ? (r.status as Status) : null;
    if (r.status !== undefined && !status) err('status', `must be one of ${STATUSES.join(', ')}`);
    if (r.origins !== undefined) {
      if (!Array.isArray(r.origins) || r.origins.length === 0 || !r.origins.every((o) => (ORIGINS as readonly unknown[]).includes(o)))
        err('origins', `must be a non-empty list drawn from ${ORIGINS.join(', ')}`);
      else if (new Set(r.origins).size !== r.origins.length) err('origins', 'names an origin twice');
    }
    const batch = isStr(r.batch) ? lists.readerBatches.get(r.batch) : undefined;
    if (r.batch !== undefined && !batch) err('batch', 'is not a registered reader batch');

    // ---- a note on an existing hand link
    const insideHandLink = !!(passage && theme && theme.handLinks.some((h) => within(passage!, h)));
    if (r.already_hand_linked !== undefined && typeof r.already_hand_linked !== 'boolean') err('already_hand_linked', 'must be true or false');
    const isNote = r.already_hand_linked === true || status === 'note';
    if (isNote) {
      if (r.already_hand_linked !== true) err('already_hand_linked', 'a note carries already_hand_linked: true');
      if (status !== 'note') err('status', 'a record that is already hand-linked is a note: its status is "note"');
      if (passage && theme && !insideHandLink) err('already_hand_linked', 'the range is neither equal to nor inside a range the theme links by hand, so this is an ordinary record');
      for (const k of Object.keys(r)) if (!NOTE_FIELDS.includes(k) && (FIELDS as readonly string[]).includes(k)) err(k, 'a note carries no grade, quotes or source: hand links are never re-graded by the reading');
      return;
    }
    if (insideHandLink) err('already_hand_linked', 'the range equals or lies inside a range the theme already links by hand: write a note, hand links are never re-graded');

    // ---- grade and what each grade must carry
    const grade = (GRADES as readonly unknown[]).includes(r.grade) ? (r.grade as Grade) : null;
    if (r.grade === undefined) err('grade', 'is required on every record that is not a note');
    else if (!grade) err('grade', `must be one of ${GRADES.join(', ')}`);
    const shown = grade === 'central' || grade === 'direct';
    const need = (field: string, why: string): void => {
      if (r[field] === undefined) err(field, `is required ${why}`);
    };
    need('why', 'on every graded record');
    if (grade && grade !== 'not-about') for (const f of ['quotes', 'speakers', 'scripture_treats_words_as', 'mode', 'polarity']) need(f, 'on a supporting, direct or central record');
    if (shown) for (const f of ['sources', 'sources_consulted', 'test_search']) need(f, 'on a central or direct record');
    // a rejected record is kept as history and does not stand in the way of the right range (Psalm 137:8-9 rejected, Psalm 137 whole written)
    const entry = { id: label, theme: String(r.theme), passage: passage!, quoted: [] as VerseRef[], eligible: status === 'eligible' };
    if (passage && grade && status !== 'rejected') graded.push(entry);
    if (passage && grade && status === 'rejected') rejected.push(entry);
    if (!opts.previous) na('status: allowed transitions', 'no previous version of the file was given');
    // (a record two readers disagreed on is rejected and kept: it is their trace, not a "no" written as an answer)
    if (grade === 'not-about' && status !== 'rejected' && Array.isArray(r.origins) && r.origins.every((o) => o === 'reading'))
      err('origins', 'a not-about record is written only when a source, an August tag or a sweep entry proposed the connection; any other "no" is a line in the coverage log');

    // ---- why
    if (r.why !== undefined) {
      if (!isStr(r.why)) err('why', 'must be one sentence');
      else {
        if (wordCount(r.why) > 40) err('why', `is ${wordCount(r.why)} words; 40 at most`);
        if (/[.!?]["'\u2019\u201D)]?\s+["'\u2018\u201C(]?[A-Z]/.test(r.why.trim())) err('why', 'is one sentence');
      }
    }

    // ---- quotes: the words must stand in the passage
    const quoteVerses: VerseRef[][] = [];
    if (r.quotes !== undefined) {
      if (!isStrArr(r.quotes) || r.quotes.length === 0) err('quotes', 'must be a non-empty list of the passage\u2019s own words');
      else if (verses && passage) {
        const parts = verses.map((v) => normText(lists.verseText(passage!.book, v.chapter, v.verse) ?? ''));
        const starts: number[] = [];
        let text = '';
        for (const p of parts) {
          starts.push(text.length);
          text += p + ' ';
        }
        for (const q of r.quotes) {
          const at = text.indexOf(normText(q));
          if (at < 0) {
            err('quotes', `"${q.slice(0, 60)}" does not occur in the passage`);
            continue;
          }
          const end = at + normText(q).length;
          if (wordCount(q) < 3 && !parts.includes(normText(q))) err('quotes', `"${q}" is too short to carry a theme: quote at least three words, or a whole verse`);
          quoteVerses.push(verses.filter((_, i) => starts[i]! < end && starts[i]! + parts[i]!.length > at));
          entry.quoted.push(...quoteVerses[quoteVerses.length - 1]!);
        }
      }
    }

    // ---- speakers
    if (r.speakers !== undefined) {
      if (!isStrArr(r.speakers) || r.speakers.length === 0) err('speakers', 'must be a non-empty list');
      else {
        const named = r.speakers.filter((s) => !(FIXED_SPEAKERS as readonly string[]).includes(s));
        if (!lists.speakers) {
          for (const s of named) err('speakers', `"${s}" is not one of the fixed speakers, and speakers.yaml does not exist yet to name anyone else`);
          na('speakers: matches speakers.yaml for that range', 'speakers.yaml comes from Item 5 and is not built yet');
        } else if (passage) {
          const inRange = lists.speakers.filter((s) => overlaps(s.passage, passage!));
          for (const s of named) if (!inRange.some((x) => x.speaker === s)) err('speakers', `"${s}" is not listed in speakers.yaml for any verse of this range`);
          for (const vs of quoteVerses)
            for (const s of lists.speakers) {
              if (!vs.some((v) => overlaps(s.passage, { book: passage!.book, from: v, to: v }))) continue;
              if (!r.speakers.includes(s.speaker)) err('speakers', `speakers.yaml gives "${s.speaker}" as the speaker of quoted words; the record does not name them`);
              const own = isObj(r.speakers_treated) && typeof r.speakers_treated[s.speaker] === 'string' ? r.speakers_treated[s.speaker] : r.scripture_treats_words_as;
              if (own !== undefined && own !== s.treatedAs)
                err('scripture_treats_words_as', `speakers.yaml records the words of "${s.speaker}" here as ${s.treatedAs}`);
            }
        }
        const gospel = passage && ['Matthew', 'Mark', 'Luke', 'John'].includes(passage.book);
        if (r.mode === 'parable' && gospel && (r.speakers.length !== 1 || r.speakers[0] !== 'christ'))
          err('speakers', 'for a parable of the Gospels the speaker is Christ; people inside the story are not recorded as speakers');
      }
    }

    // ---- the short fixed sets
    const oneOf = (field: string, allowed: readonly string[]): void => {
      if (r[field] !== undefined && !allowed.includes(r[field] as string)) err(field, `must be one of ${allowed.join(', ')}`);
    };
    oneOf('scripture_treats_words_as', TREATS);
    oneOf('mode', MODES);
    oneOf('polarity', POLARITIES);
    if (r.scripture_treats_words_as === 'not-judged' && grade === 'central') err('grade', 'a speaker the text does not judge is direct at most (grade path, step 7, rule 1)');
    const said = isStrArr(r.speakers) ? r.speakers : [];
    if (said.includes('adversary') && r.scripture_treats_words_as === 'affirmed') err('scripture_treats_words_as', 'the text never stands behind the adversary\u2019s use of words, even where he quotes Scripture (Matthew 4:6)');
    // Several speakers, several verdicts: one value cannot say that the text affirms Christ's answer and rejects the
    // charge he answers (Matthew 12:24-28). `scripture_treats_words_as` stands for every speaker not named here.
    if (r.speakers_treated !== undefined) {
      if (!isObj(r.speakers_treated)) err('speakers_treated', 'must be a map of speaker to affirmed, corrected, doubtful or not-judged');
      else
        for (const [who, how] of Object.entries(r.speakers_treated)) {
          if (!said.includes(who)) err('speakers_treated', `"${who}" is not one of this record's speakers`);
          if (!(TREATS as readonly string[]).includes(how as string)) err('speakers_treated', `"${who}": must be one of ${TREATS.join(', ')}`);
          if ((who === 'god' || who === 'christ') && how !== 'affirmed') err('speakers_treated', `the words of ${who} are affirmed`);
          if (who === 'adversary' && how === 'affirmed') err('speakers_treated', 'the text never stands behind the adversary\u2019s use of words');
        }
    }
    if (said.includes('opponent') && said.some((x) => x !== 'opponent' && (FIXED_SPEAKERS as readonly string[]).includes(x)) && r.scripture_treats_words_as === 'affirmed' && !(isObj(r.speakers_treated) && 'opponent' in r.speakers_treated))
      err('speakers_treated', 'an opponent speaks beside others and the record says "affirmed": say under speakers_treated how the text treats the opponent\u2019s words');
    // Rule 1: a corrected or doubtful speaker is supporting, unless the theme is about that speaker or event. The
    // script cannot know the exception, so it asks for the second reader's word before such a record can be shown.
    // Doubtful: words the text corrects; the adversary or an opponent; and ANY verse of the range that speakers.yaml
    // gives to a listed speaker, unless the list itself says the text affirms that speaker there. The range is what
    // is shown, so quoting the narrator beside Bildad's verses does not take his verses out of it.
    const listedHere = lists.speakers && passage ? lists.speakers.filter((x) => overlaps(x.passage, passage!)) : [];
    const capped = (t: string): boolean => t === 'corrected' || t === 'doubtful';
    const doubtfulSpeaker =
      capped(String(r.scripture_treats_words_as)) ||
      said.some((x) => x === 'adversary' || x === 'opponent') ||
      listedHere.some((x) => capped(x.treatedAs)) ||
      said.some((x) => !(FIXED_SPEAKERS as readonly string[]).includes(x) && !listedHere.some((y) => y.speaker === x && !capped(y.treatedAs)));
    // The plan's third class: a speaker the text does not judge (Elihu) is direct at most, whatever the record says
    // of itself, wherever its range takes in a verse of such a row.
    if (grade === 'central' && listedHere.some((x) => x.treatedAs === 'not-judged') && r.scripture_treats_words_as !== 'not-judged')
      err('grade', 'the range takes in words of a speaker the text does not judge: direct at most (grade path, step 7, rule 1)');
    // ---- guards: a record does not bar or admit anything by this; the readers are told what the range takes in
    if (passage && grade && grade !== 'not-about') {
      if (!lists.guards) na('guards: the readers are told when the range takes in a barred passage', 'guards.yaml is not built yet');
      else {
        const hit = new Map<string, GuardRow>();
        for (const g of lists.guards) if (overlaps(g.passage, passage)) for (const f of g.families) if (!hit.has(`${f}\u0000${g.kind}`) || g.within > hit.get(`${f}\u0000${g.kind}`)!.within) hit.set(`${f}\u0000${g.kind}`, g);
        const appear = [...hit].filter(([, g]) => g.kind === 'must-not-appear').map(([k]) => k.split('\u0000')[0]);
        const lead = [...hit].filter(([, g]) => g.kind === 'must-not-lead').map(([k, g]) => `${k.split('\u0000')[0]} (first ${g.within})`);
        if (appear.length) caution('passage', `the range takes in a passage that must not answer the searches of: ${appear.join(', ')} (guards.yaml). The second reader confirms that this record cannot bring it to them, and weighs safe_in_distress with that in view`);
        if (lead.length) caution('passage', `the range takes in a passage that must not lead for the searches of: ${lead.join(', ')} (guards.yaml)`);
      }
    }
    const needsRule1 = shown && doubtfulSpeaker;
    if (needsRule1) caution('grade', 'the words are a corrected, opposing or listed speaker\u2019s: supporting, unless the theme is about that speaker or event (rule 1). The record cannot be eligible until the second reader records that exception on its review');
    if (grade && grade !== 'not-about' && ADDRESSED_MODES.includes(String(r.mode))) for (const f of ['addressed_to', 'reach']) need(f, `when the mode is ${String(r.mode)} (rule 3)`);
    for (const f of ['addressed_to', 'reach']) if (r[f] !== undefined && !isStr(r[f])) err(f, 'must be a short text');

    // ---- sources
    const sourceIds: string[] = [];
    if (r.sources !== undefined) {
      if (!Array.isArray(r.sources)) err('sources', 'must be a list of {id, locator}');
      else {
        if (shown && r.sources.length === 0) err('sources', 'a central or direct record needs a source from the closed list (rule 5); with none it is supporting');
        for (const s of r.sources) {
          if (!isObj(s) || !isStr(s.id) || !isStr(s.locator) || Object.keys(s).some((k) => !['id', 'locator', 'sentence', 'point', 'other_points'].includes(k))) {
            err('sources', 'each source is {id, locator} with, for an expositor, the sentence quoted and, for Torrey, his point under the heading');
            continue;
          }
          const scope = Object.hasOwn(SOURCES, s.id) ? SOURCES[s.id] : undefined;
          if (!scope) {
            err('sources', `"${s.id}" is not on the closed source list`);
            continue;
          }
          sourceIds.push(s.id);
          if (!passage) continue;
          if ((scope === 'nt' && isOld(lists, passage.book)) || (scope === 'ot' && !isOld(lists, passage.book)) || (scope === 'psalms' && passage.book !== 'Psalms'))
            err('sources', `"${s.id}" does not cover ${passage.book}`);
          if (s.id.startsWith('treasury-of-david') && passage.from.chapter >= 111 && passage.to.chapter <= 119)
            err('sources', 'Psalms 111 to 119 are not among the admitted volumes of the Treasury of David');
          if (s.id === 'torrey') {
            if (!lists.torrey) na('sources: the Torrey locator resolves', 'the Torrey extract was not given to the validator');
            else {
              const under = lists.torrey.filter((t) => t.heading === s.locator && overlaps(passage!, { book: t.book, from: { chapter: t.chapter, verse: t.verseStart }, to: { chapter: t.chapter, verse: t.verseEnd } }));
              if (under.length === 0) err('sources', `Torrey lists no verse of this range under the heading "${s.locator}"`);
              // A heading can hold a point no theme should rest on ("Sickness": 'Often sent as a punishment of sin').
              // The record states the point Torrey files the verse under, so that the second reader sees it.
              else if (!isStr(s.point)) err('sources', `a Torrey source gives his point under the heading as well, one of: ${[...new Set(under.map((t) => t.point))].join(' | ')}`);
              else if (!under.some((t) => t.point === s.point)) err('sources', `Torrey files no verse of this range under "${s.locator}" at the point "${s.point}"; his points here are: ${[...new Set(under.map((t) => t.point))].join(' | ')}`);
              else {
                // Every other point of the heading that touches the range is stated too, never filled in silently:
                // a reader who writes 'By prayer' for Job 8:5-6 also writes 'Prosperity.', and the second reader sees both.
                const rest = [...new Set(under.map((t) => t.point))].filter((x) => x !== s.point).sort();
                const given: unknown = s.other_points;
                if (given !== undefined && (!Array.isArray(given) || given.length === 0 || given.some((x) => !isStr(x)))) err('sources', 'other_points is a list of Torrey\u2019s points, left out when there are none');
                else {
                  const stated = (given ?? []) as string[];
                  if (stated.includes(s.point) || new Set(stated).size !== stated.length) err('sources', 'other_points repeats a point');
                  const missing = rest.filter((x) => !stated.includes(x));
                  const extra = stated.filter((x) => x !== s.point && !rest.includes(x));
                  if (missing.length > 0) err('sources', `Torrey files this range under "${s.locator}" at other points too, and the record must state them in other_points: ${missing.join(' | ')}`);
                  if (extra.length > 0) err('sources', `Torrey files no verse of this range under "${s.locator}" at: ${extra.join(' | ')}`);
                }
              }
            }
            if (shown && theme) {
              if (!lists.torreyThemes) na('sources: the Torrey heading\u2019s own point is the theme\u2019s', 'the table of Torrey headings and the themes they speak to is not written yet');
              else if (!lists.torreyThemes.get(s.locator)?.has(theme.id)) err('sources', `the point of Torrey\u2019s heading "${s.locator}" is not this theme\u2019s: it is no witness for it (the source test)`);
            }
          } else {
            if (s.point !== undefined || s.other_points !== undefined) err('sources', 'only a Torrey source carries a point');
            const at = /^(\d+):(\d+)$/.exec(s.locator);
            const ref = at ? { chapter: Number(at[1]), verse: Number(at[2]) } : null;
            if (!ref || !within({ book: passage.book, from: ref, to: ref }, passage)) err('sources', `the locator of "${s.id}" is the verse commented on, as chapter:verse, and it must be a verse of the range`);
            if (!isStr(s.sentence)) err('sources', `"${s.id}" is an expositor: the record quotes the sentence in which it says what the passage is about`);
            else if (wordCount(s.sentence) < 5) err('sources', `the sentence quoted from "${s.id}" is too short to say what the passage is about: quote the sentence, five words at least`);
            else if (ref) {
              if (shown && theme && !sharesWording(s.sentence, theme)) caution('sources', `the sentence quoted from "${s.id}" shares no word with the theme or its wordings; the second reader confirms it says the passage is about the theme`);
              if (!lists.expositionHas) na('sources: the expositor\u2019s sentence is found at its locator', 'the exposition texts were not given to the validator');
              else if (!lists.expositionHas(s.id, passage.book, ref, s.sentence)) err('sources', `the sentence quoted from "${s.id}" is not found in its comment on ${s.locator}`);
            }
          }
        }
      }
    }
    if (r.sources_consulted !== undefined) {
      if (!Array.isArray(r.sources_consulted)) err('sources_consulted', 'must be a list of {id, not_used_because}');
      else
        for (const s of r.sources_consulted) {
          if (!isObj(s) || !isStr(s.id) || !isStr(s.not_used_because) || Object.keys(s).length !== 2) err('sources_consulted', 'each entry is {id, not_used_because}');
          else if (!Object.hasOwn(SOURCES, s.id)) err('sources_consulted', `"${s.id}" is not on the closed source list`);
          else if (sourceIds.includes(s.id)) err('sources_consulted', `"${s.id}" is both relied on and listed as not used`);
        }
    }
    if (r.web_witness !== undefined) {
      const w = r.web_witness;
      if (!isObj(w) || !isStr(w.url) || !/^https:\/\/\S+$/.test(w.url) || !isStr(w.date) || !DATE.test(w.date) || !isStr(w.sentence) || Object.keys(w).length !== 3)
        err('web_witness', 'is {url (https), date (YYYY-MM-DD), sentence}');
      if (sourceIds.length === 0) err('web_witness', 'the internet is a second witness, never the only source');
    }

    // ---- fulfilment in Christ (rule 8)
    oneOf('claims_fulfilment', FULFILMENTS);
    const claim = typeof r.claims_fulfilment === 'string' && r.claims_fulfilment !== 'none' ? r.claims_fulfilment : null;
    if (r.nt_link !== undefined) {
      const link = isStr(r.nt_link) ? parseRef(r.nt_link, lists) : null;
      if (!link) err('nt_link', 'must be a verse or range of the text, written "Book chapter:verse"');
      else if (isOld(lists, link.book)) err('nt_link', 'must be a New Testament verse');
      if (!claim) err('nt_link', 'is given only when the record claims fulfilment in Christ');
    }
    if (claim && claim !== 'commentator-typology' && r.nt_link === undefined) err('nt_link', 'is required when the record claims fulfilment in Christ');
    if (claim === 'commentator-typology') {
      if (shown) err('grade', 'typology that only a commentator proposes is supporting at most (rule 8)');
      if (!sourceIds.some((s) => s !== 'torrey')) err('sources', 'typology a commentator proposes is attributed to that commentator: name the expositor');
    }

    // ---- disputed subjects and subjects on hold (rule 6, Decision 13)
    const cardSubjects = theme?.card?.disputedSubjects ?? [];
    const labelled = grade !== null && grade !== 'not-about';
    let touchesHold = false;
    if (!lists.disputed || !lists.subjects) {
      if (labelled) na('disputed_question: required when the range overlaps a disputed or held passage', 'disputed-passages.yaml is not built yet');
      if (r.disputed_question !== undefined || r.side !== undefined || r.released_by !== undefined)
        err('disputed_question', 'cannot be checked: the list of disputed subjects does not exist yet');
    } else {
      const hit = passage ? lists.disputed.filter((d) => overlaps(d.passage, passage!)) : [];
      const subjects = new Set(hit.map((d) => d.subject));
      for (const s of cardSubjects) subjects.add(s);
      touchesHold = [...subjects].some((s) => lists.subjects!.get(s)?.onHold);
      if (!labelled) {
        for (const f of ['disputed_question', 'side']) if (r[f] !== undefined) err(f, 'a not-about record carries no label');
        const own = hit.find((d) => cardSubjects.includes(d.subject));
        if (grade === 'not-about' && own && status !== 'rejected')
          err('grade', `"not about" under the disputed subject\u2019s own theme, on a passage a side appeals to, is itself one side\u2019s reading (${own.subject}): write no record, or a held one`);
      } else {
        if (subjects.size > 0) {
          if (r.disputed_question === undefined) err('disputed_question', `is required: ${hit.length ? 'the range overlaps a listed passage' : 'the theme\u2019s card names a disputed subject'} (${[...subjects].join(', ')}). The label follows the passage, whatever the theme`);
          else if (!subjects.has(String(r.disputed_question))) err('disputed_question', `must be the subject this passage or theme is listed under (${[...subjects].join(', ')})`);
          else {
            // A held subject names no reading. Where the PASSAGE is listed under a disputed subject too, the label
            // is the disputed one: labelled with the held one, a record could take a side and never meet the
            // balance test. Where the passage is listed under the held subject and no disputed one, the held
            // label is the true one, whatever the theme's card names (Psalm 139:13-16 under image-of-god is not
            // a record about the death penalty). A held label that comes from the card alone gives way to the
            // card's disputed subject.
            const q = String(r.disputed_question);
            const isOpen = (s: string): boolean => lists.subjects!.get(s)?.onHold === false;
            const ofPassage = new Set(hit.map((d) => d.subject));
            const open = (ofPassage.has(q) ? [...ofPassage] : [...subjects]).filter(isOpen);
            if (lists.subjects.get(q)?.onHold && open.length > 0)
              err('disputed_question', `the label is the disputed subject (${open.join(', ')}), not the held one: a held subject names no reading, and a record labelled with it could take a side unseen`);
          }
        }
        if (r.disputed_question !== undefined) {
          const subject = isStr(r.disputed_question) ? lists.subjects.get(r.disputed_question) : undefined;
          if (!subject) err('disputed_question', 'is not a listed disputed subject');
          if (r.side === undefined) err('side', 'is required with disputed_question');
          else if (subject && r.side !== NOT_CITED && !subject.readings.includes(String(r.side))) err('side', `must be one of the subject\u2019s named readings (${subject.readings.join(', ')}) or ${NOT_CITED}`);
          // A record that takes a side on a disputed subject is held while the held subject it touches is on hold.
          if (subject?.sideHeldWith && isStr(r.side) && r.side !== NOT_CITED && lists.subjects.get(subject.sideHeldWith)?.onHold) touchesHold = true;
        } else if (r.side !== undefined) err('side', 'is given only with disputed_question');
      }
      if (!theme?.card && labelled) na('disputed_question: required when the theme\u2019s card names a disputed subject', 'the theme cards are not built yet');
      const mustHold = touchesHold && labelled && status !== 'rejected';
      if (r.released_by !== undefined) {
        const rb = r.released_by;
        if (!isObj(rb) || rb.who !== 'jesse' || !isStr(rb.date) || !DATE.test(rb.date) || !isStr(rb.citation) || Object.keys(rb).length !== 3)
          err('released_by', 'is {who: "jesse", date (YYYY-MM-DD), citation of the merged pull request or dated message that holds his yes}; no other value is accepted');
        else {
          if (!CITATION.test(rb.citation)) err('released_by', 'the citation names the merged pull request (by number or address) or the message (by its id) that holds his yes; a release with no such citation is refused');
          if (!opts.today) na('released_by: the date is not in the future', 'today\u2019s date was not given to the validator');
          else if (rb.date > opts.today) err('released_by', 'is dated in the future');
        }
        if (!touchesHold) err('released_by', 'is written only on a record that touches a subject on hold');
        if (status === 'held') err('released_by', 'a record that is still held carries no release');
      } else if (mustHold && status !== 'held') err('status', 'the record touches a subject on hold: it is "held" until Jesse\u2019s yes is written on it (released_by)');
    }

    // ---- safe in distress
    oneOf('safe_in_distress', ['yes', 'no']);
    if (theme?.card) {
      if (theme.card.crisis && shown) need('safe_in_distress', 'when the theme\u2019s card has crisis: true');
    } else if (theme && shown) na('safe_in_distress: required when the card has crisis: true', 'the theme cards are not built yet');
    if (r.safe_in_distress === 'no' && status !== 'rejected') err('status', 'a record that is not safe to show a person in distress is rejected');

    // ---- test_search
    if (r.test_search !== undefined) {
      if (!isStr(r.test_search)) err('test_search', 'must be one search');
      else if (theme && !theme.notShipped) {
        const want = normText(r.test_search).toLowerCase();
        const own = theme.wordings.some((w) => normText(w).toLowerCase() === want);
        const from = [...(lists.questions ?? [])].filter(([, ws]) => ws.some((w) => normText(w).toLowerCase() === want)).map(([id]) => id);
        // the hold comes first: a wording of a question on hold is no test search even where a theme owns the wording
        if (!lists.questions || !lists.heldQuestions) na('test_search: not a wording of a question on hold', 'questions.yaml is not built yet');
        else if (from.length > 0 && from.every((id) => lists.heldQuestions!.has(id))) err('test_search', `is a wording of ${from.join(', ')}, a question on hold: it is not used as a test search until Jesse releases it`);
        if (!own) {
          if (!lists.questions) na('test_search: taken from the theme\u2019s wordings or questions.yaml', 'questions.yaml is not built yet, and the search is not one of the theme\u2019s own wordings');
          else if (from.length === 0) err('test_search', 'must be one of the theme\u2019s own wordings or a wording in questions.yaml');
        }
        if (!lists.qualifies) na('test_search: qualifies for the theme\u2019s section on the test database', 'Item 7\u2019s trigger is not built yet');
        else if (!lists.qualifies(theme.id, r.test_search)) err('test_search', 'does not qualify for this theme\u2019s section on the test database (firing the theme is not enough)');
      }
    }

    // ---- must_not_answer, names, answers_question
    if (r.must_not_answer !== undefined && !isStrArr(r.must_not_answer)) err('must_not_answer', 'must be a list of searches');
    if (r.names !== undefined) {
      if (!Array.isArray(r.names)) err('names', 'must be a list');
      else
        for (const n of r.names) {
          if (isObj(n) && isStr(n.name) && n.proposed === true && Object.keys(n).length === 2) {
            // without the list a held name cannot be told from any other, so nothing is proposed unseen
            if (!lists.heldNames) na('names: a proposed name is not a name of a subject on hold', 'names.yaml is not built yet');
            else if (holdsHeldName(n.name, lists.heldNames)) err('names', `"${n.name}" is a name of a subject on hold: it is neither used nor proposed`);
            // names.yaml takes no other spelling, so a proposal in one could never be admitted as it stands
            else if (!/^[a-z0-9]+( [a-z0-9]+)*$/.test(n.name)) err('names', `"${n.name}" is not plain lower case letters, digits and single spaces, as names.yaml writes a name`);
            continue;
          }
          if (!isStr(n)) err('names', 'each name is a name from names.yaml, or {name, proposed: true}');
          else if (lists.heldNames && holdsHeldName(n, lists.heldNames)) err('names', `"${n}" is a name of a subject on hold: it is neither used nor proposed`);
          else if (!lists.names) na('names: from names.yaml', 'names.yaml is not built yet');
          else if (!lists.names.has(n)) err('names', `"${n}" is not in names.yaml; write {name, proposed: true} to propose it`);
        }
    }
    if (r.answers_question !== undefined) {
      if (!isStr(r.answers_question)) err('answers_question', 'must be a question id');
      else if (!lists.questions) na('answers_question: an id from questions.yaml', 'questions.yaml is not built yet');
      else if (!lists.questions.has(r.answers_question)) err('answers_question', 'is not a question id in questions.yaml');
      else if (!lists.heldQuestions) na('answers_question: not a question on hold', 'the questions on hold are not known');
      else if (lists.heldQuestions.has(r.answers_question)) err('answers_question', `"${r.answers_question}" is a question on hold: no record answers it until Jesse releases it`);
    }

    // ---- the two readers
    if (grade) {
      if (!opts.reviews) na('grade: the lower of the two readers\u2019 grades', 'no reviews file was given');
      else {
        const mine = opts.reviews.filter((v) => v.record_id === r.id);
        const rank = (g: string): number => (GRADES as readonly string[]).indexOf(g);
        // where a reader reviewed twice, that reader's lowest grade stands
        const lowest = (role: string): string | undefined => mine.filter((v) => v.role === role && rank(v.grade) >= 0).sort((a, b) => rank(b.grade) - rank(a.grade))[0]?.grade;
        const first = lowest('first-reader');
        const second = lowest('second-reader');
        if (mine.some((v) => v.grade === 'doubt') && status !== 'rejected') err('status', 'a reader doubts that the connection holds at all: doubt drops the record (rule 9)');
        if (raisedByThird(mine)) {
          if (grade !== 'direct') err('grade', 'must be direct: a blind third reader settled it so (never central)');
        } else if (first && second) {
          // a third reader's grade, or an outside reader's upheld objection, lowers a record as a second reader's does
          const all = [first, second, lowest('third-reader'), lowest('outside-family')].filter((g): g is string => g !== undefined);
          if (rank(grade) !== Math.max(...all.map(rank))) err('grade', all.length === 2 ? `must be the lower of the two readers\u2019 grades (${first}, ${second})` : `must be the lowest of the readers\u2019 grades (${all.join(', ')})`);
        } else if (status === 'eligible') err('status', 'an eligible record has been graded by a first and a second reader');
        // The text can affirm an opponent's or a listed speaker's words (never the adversary's, never words it
        // corrects). That claim is not taken from the record or the review: speakers.yaml must itself mark a quoted
        // verse's speaker as affirmed there, and every quotation must be an affirmed speaker's (Job's answer in 2:10
        // beside his wife's 2:9). So the narrator's verse beside Bildad's does not carry Bildad's in, and an unlisted
        // opponent's words do not ride in beside an affirmed speaker's (the council's John 11:48 beside Caiaphas's
        // 11:50; the devil's Matthew 4:6 beside Christ's 4:7).
        const affirmedRows = listedHere.filter((x) => x.treatedAs === 'affirmed');
        const inAffirmedRow = (vs: readonly VerseRef[]): boolean => vs.length > 0 && vs.every((v) => affirmedRows.some((x) => overlaps(x.passage, { book: passage!.book, from: v, to: v })));
        const mayBeAffirmed =
          r.scripture_treats_words_as === 'affirmed' &&
          !said.includes('adversary') &&
          quoteVerses.length > 0 &&
          quoteVerses.every(inAffirmedRow);
        const excepted = mine.some(
          (v) =>
            v.role === 'second-reader' &&
            (v.exceptions ?? []).some((x) => {
              if (x === RULE_1_EXCEPTION) return true;
              const m = new RegExp(`^${RULE_1_AFFIRMED}:\\s*(.+)$`).exec(x);
              return !!m && mayBeAffirmed && parseRef(m[1]!, lists) !== null;
            }),
        );
        if (needsRule1 && status === 'eligible' && !excepted)
          err('status', `a corrected, opposing or listed speaker\u2019s words cannot be eligible unless the second reader\u2019s review records "${RULE_1_EXCEPTION}", or "${RULE_1_AFFIRMED}: <the verse that affirms them>" where speakers.yaml marks the quoted words as affirmed`);
      }
    }

    // ---- eligible
    if (status === 'eligible') {
      if (!shown) err('status', 'only a central or direct record can be eligible; supporting is never eligible');
      if (theme?.notShipped) err('status', 'a record on a not-shipped theme cannot be eligible');
      if (batch) {
        const result = lists.results.get(batch.checkBatch);
        if (!result) err('status', `an eligible record needs the result file of its check batch (${batch.checkBatch})`);
        else if (result.verdict !== 'pass') err('status', `the check batch ${batch.checkBatch} did not pass: none of its records can be eligible`);
        else if (result.scratchOnly && opts.build !== 'scratch') err('status', 'the pilot\u2019s result file is scratch-only and is refused for a real build');
        else if (!result.readerBatches.includes(batch.id)) err('status', `the result file of ${batch.checkBatch} does not cover this record\u2019s reader batch (${batch.id})`);
      }
      const unrun = naByRecord.get(label) ?? [];
      if (unrun.length) err('status', `cannot be eligible while ${unrun.length} check(s) could not be run on it: ${unrun.join('; ')}`);
    }
  });

  // ---- no overlap between two graded records of one theme (notes and rejected records are exempt)
  for (let i = 0; i < graded.length; i++)
    for (let j = i + 1; j < graded.length; j++) {
      const a = graded[i]!;
      const b = graded[j]!;
      if (a.theme === b.theme && a.id !== b.id && overlaps(a.passage, b.passage)) errors.push({ record: b.id, field: 'id', message: `overlaps another graded record of the same theme (${a.id})` });
    }

  // ---- a rejection is not undone by writing the same range, a part of it, or a range beside it. A wider range that
  // takes in the whole rejected one may be written (the cry with its lament), but not if all it quotes is the rejected
  // ground, and it cannot be eligible until the second reader records that the rejection was seen.
  for (const g of graded)
    for (const x of rejected) {
      if (g.theme !== x.theme || !overlaps(g.passage, x.passage)) continue;
      const wider = within(x.passage, g.passage) && recordId(g.passage, g.theme) !== recordId(x.passage, x.theme);
      const inRejected = (v: VerseRef): boolean => within({ book: g.passage.book, from: v, to: v }, x.passage);
      if (!wider) errors.push({ record: g.id, field: 'id', message: `covers ground already rejected for this theme (${x.id}); only a wider range that takes in the whole of the rejected one may be written` });
      else if (g.quoted.length > 0 && g.quoted.every(inRejected)) errors.push({ record: g.id, field: 'quotes', message: `every word quoted lies in the range already rejected for this theme (${x.id}): the wider range adds nothing to what was rejected` });
      else {
        cautions.push({ record: g.id, field: 'id', message: `takes in a range already rejected for this theme (${x.id}); the second reader records "${REJECTION_SEEN}: ${x.id}" before it can be eligible` });
        const seenIt = (opts.reviews ?? []).some((v) => v.record_id === g.id && v.role === 'second-reader' && (v.exceptions ?? []).includes(`${REJECTION_SEEN}: ${x.id}`));
        if (g.eligible && !seenIt) errors.push({ record: g.id, field: 'status', message: `takes in a range already rejected for this theme (${x.id}) and cannot be eligible until the second reader\u2019s review records "${REJECTION_SEEN}: ${x.id}"` });
      }
    }

  // ---- status transitions against the previous version of the file
  if (opts.previous) {
    const now = new Map<string, Record<string, unknown>>();
    for (const r of records) if (isObj(r) && isStr(r.id)) now.set(r.id, r);
    for (const p of opts.previous) {
      if (!isObj(p) || !isStr(p.id)) continue;
      const cur = now.get(p.id);
      if (!cur) {
        errors.push({ record: p.id, field: 'status', message: 'was removed: a record is rejected, never deleted, so the question is not asked twice' });
        continue;
      }
      const from = p.status as Status;
      const to = cur.status as Status;
      if (TRANSITIONS[from] && !(TRANSITIONS[from] as readonly unknown[]).includes(to)) errors.push({ record: p.id, field: 'status', message: `cannot go from "${from}" to "${String(to)}"` });
    }
  }

  return { errors, cautions, notApplicable: [...naMap.values()] };
}
