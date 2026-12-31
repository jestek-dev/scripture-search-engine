/**
 * P02 Item 6a, "Done when" 4, 6 and 8: the validators of the reading's
 * record files, tested against the plan's own tables.
 *
 *  - the five worked records of the plan validate (the Psalm 73 notes and
 *    the wider record together included);
 *  - a good and a bad example of every field;
 *  - one record of each kind with each required field removed in turn;
 *  - Matthew 28:18-20 and Romans 9:14-18 with no label are rejected,
 *    whatever their theme; a Torrey heading with no theme is a coverage-log
 *    line and never a record;
 *  - a check that cannot run is reported as not applicable WITH A REASON,
 *    and an eligible record fails while one is outstanding;
 *  - the batch result file: a record with a registered batch and no result
 *    file validates while proposed, fails when eligible; the pilot's file
 *    is refused for a real build.
 *
 * The Bible text, the theme ids, the hand links and Torrey's references are
 * the real ones (read by `loadLists`). The lists that do not exist yet
 * (cards, speakers, disputed passages, questions, names) are stated here,
 * small, so each test says what it relies on.
 */

import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { CHECK_BATCHES, validateBatchResult, validateCoverage, validateReaderBatches, type CoverageContext } from '../src/readingList/coverage.js';
import { loadLists } from '../src/readingList/load.js';
import { FIELDS, recordId, validateRecords, type Lists, type Passage, type Review, type ThemeEntry } from '../src/readingList/records.js';

const REPO = fileURLToPath(new URL('../..', import.meta.url));
const real = loadLists(REPO);

const p = (book: string, c1: number, v1: number, v2: number, c2 = c1): Passage => ({ book, from: { chapter: c1, verse: v1 }, to: { chapter: c2, verse: v2 } });

/** the real lists, with the not-yet-built ones stated for the tests */
function lists(over: Partial<Lists> = {}): Lists {
  const themes = new Map<string, ThemeEntry>();
  for (const [id, t] of real.themes) {
    themes.set(id, {
      ...t,
      card: {
        acceptsConnections: !id.startsWith('remembered-'),
        crisis: id === 'god-of-all-comfort',
        ...(id === 'election-and-predestination' ? { disputedSubject: 'election-and-free-will' } : {}),
        ...(id === 'baptism' ? { disputedSubject: 'baptism' } : {}),
      },
    });
  }
  return {
    ...real,
    themes,
    subjects: new Map([
      ['election-and-free-will', { id: 'election-and-free-will', onHold: true, readings: ['unconditional-election', 'conditional-election'] }],
      ['baptism', { id: 'baptism', onHold: false, readings: ['believers-baptism', 'infant-baptism'] }],
    ]),
    disputed: [
      { subject: 'election-and-free-will', passage: p('Romans', 9, 6, 24), side: 'both' },
      { subject: 'baptism', passage: p('Matthew', 28, 19, 19), side: 'both' },
    ],
    speakers: [{ speaker: 'bildad', passage: p('Job', 8, 1, 22) }],
    questions: new Map([['how-do-i-repent', ['how do i repent']]]),
    names: new Set(['prodigal son', 'lost son']),
    readerBatches: new Map([
      ['rb-gospels-03', { id: 'rb-gospels-03', checkBatch: 'matthew-to-john' }],
      ['rb-wisdom-01', { id: 'rb-wisdom-01', checkBatch: 'job-proverbs-ecclesiastes-song' }],
      ['rb-psalms-07', { id: 'rb-psalms-07', checkBatch: 'psalms' }],
      ['rb-letters-02', { id: 'rb-letters-02', checkBatch: 'acts-to-revelation' }],
      ['rb-prophets-04', { id: 'rb-prophets-04', checkBatch: 'isaiah-to-daniel' }],
      ['rb-pilot-01', { id: 'rb-pilot-01', checkBatch: 'pilot' }],
    ]),
    results: new Map(),
    qualifies: () => true,
    expositionHas: () => true,
    ...over,
  };
}

type Rec = Record<string, unknown>;
const rec = (passage: Passage, theme: string, rest: Rec): Rec => ({ id: recordId(passage, theme), passage, theme, ...rest });
const errorsOf = (records: Rec[], l: Lists = lists(), opts = {}): string[] => validateRecords(records, l, opts).errors.map((e) => `${e.field}: ${e.message}`);
const fieldsOf = (records: Rec[], l: Lists = lists(), opts = {}): string[] => validateRecords(records, l, opts).errors.map((e) => e.field);
const without = (r: Rec, field: string): Rec => Object.fromEntries(Object.entries(r).filter(([k]) => k !== field));

// ------------------------------------------------ the plan's worked records

const LUKE15 = p('Luke', 15, 11, 32);
/** Luke 15:11-32, `family-reconciliation`: the theme hand-links this range, so the record is a note */
const lukeNote = rec(LUKE15, 'family-reconciliation', { batch: 'rb-gospels-03', origins: ['shortlist'], status: 'note', already_hand_linked: true });
/** Luke 15:11-32, `repentance`: central. It also carries every optional field that can stand on one record. */
const lukeCentral = rec(LUKE15, 'repentance', {
  batch: 'rb-gospels-03',
  grade: 'central',
  quotes: ['Father, I have sinned against heaven and in your sight.', 'ran, fell on his neck, and kissed him'],
  why: 'Christ tells of a son who comes to himself, returns and confesses, and a father who runs to him.',
  speakers: ['christ'],
  scripture_treats_words_as: 'affirmed',
  mode: 'parable',
  addressed_to: 'Pharisees and scribes who murmured that he receives sinners',
  reach: 'the lesson is drawn by Christ himself in 15:7 and 15:10',
  polarity: 'supports',
  sources: [{ id: 'torrey', locator: 'Repentance' }],
  sources_consulted: [{ id: 'mhc', not_used_because: 'agrees; Torrey already places the passage under the theme' }],
  web_witness: { url: 'https://example.org/luke-15', date: '2027-01-04', sentence: 'The parable is of repentance and the Father\u2019s welcome.' },
  claims_fulfilment: 'none',
  safe_in_distress: 'yes',
  test_search: 'repentance',
  must_not_answer: ['my child has walked away from god'],
  names: ['prodigal son', 'lost son', { name: 'the two sons', proposed: true }],
  answers_question: 'how-do-i-repent',
  already_hand_linked: false,
  origins: ['torrey', 'shortlist'],
  status: 'proposed',
});
/** Job 8:5-6, `seeking-god`: Bildad speaks, and Job 42:7 corrects him: supporting, never "not-about" */
const job8 = rec(p('Job', 8, 5, 6), 'seeking-god', {
  batch: 'rb-wisdom-01',
  grade: 'supporting',
  quotes: ['If you want to seek God diligently, make your supplication to the Almighty.'],
  why: 'The verses are about seeking God, but Bildad says them and the text corrects him.',
  speakers: ['bildad'],
  scripture_treats_words_as: 'corrected',
  mode: 'wisdom-saying',
  polarity: 'supports',
  sources: [{ id: 'torrey', locator: 'Seeking God' }],
  must_not_answer: ['my child died'],
  origins: ['torrey'],
  status: 'proposed',
});
const PS137 = p('Psalms', 137, 1, 9);
/** Psalm 137 whole, `lament`: supporting when no listed source is cited */
const ps137Lament = rec(PS137, 'lament', {
  batch: 'rb-psalms-07',
  grade: 'supporting',
  quotes: ['By the rivers of Babylon, there we sat down. Yes, we wept, when we remembered Zion.'],
  why: 'The psalm enacts lament as its own purpose; no listed source is cited, so it is supporting.',
  speakers: ['faithful-person'],
  scripture_treats_words_as: 'not-judged',
  mode: 'lament',
  polarity: 'laments',
  must_not_answer: ['revenge', 'harming children'],
  origins: ['reading'],
  status: 'proposed',
});
/** Psalm 137:4, `sojourners-and-strangers`: the hand link is verse 4 alone, so that link gets a note */
const ps137Note = rec(p('Psalms', 137, 4, 4), 'sojourners-and-strangers', { batch: 'rb-psalms-07', origins: ['shortlist'], status: 'note', already_hand_linked: true });
/** Psalm 137, `vengeance`: not-about (the sufferer's cry, never a model) */
const ps137Vengeance = rec(PS137, 'vengeance', { batch: 'rb-psalms-07', grade: 'not-about', why: 'The sufferer\u2019s cry to God, never a model for revenge.', origins: ['shortlist'], status: 'proposed' });
/** Romans 9:6-24, `election-and-predestination`: labelled, and held because the subject is on hold */
const ROM9 = p('Romans', 9, 6, 24);
const rom9 = rec(ROM9, 'election-and-predestination', {
  batch: 'rb-letters-02',
  grade: 'direct',
  quotes: ['So then it is not of him who wills, nor of him who runs, but of God who has mercy.'],
  why: 'Paul argues that God\u2019s purpose in election stands by his mercy, not by works.',
  speakers: ['prophet-or-apostle-teaching'],
  scripture_treats_words_as: 'affirmed',
  mode: 'teaching',
  polarity: 'supports',
  sources: [{ id: 'torrey', locator: 'Election' }],
  sources_consulted: [],
  test_search: 'election',
  disputed_question: 'election-and-free-will',
  side: 'unconditional-election',
  origins: ['torrey'],
  status: 'held',
});
/** Psalm 73: four notes on the hand-linked verses, a wider record on the whole psalm, and one for another theme */
const ps73Notes = [p('Psalms', 73, 3, 3), p('Psalms', 73, 12, 12), p('Psalms', 73, 16, 17), p('Psalms', 73, 26, 26)].map((x) =>
  rec(x, 'prosperity-of-the-wicked', { batch: 'rb-psalms-07', origins: ['shortlist'], status: 'note', already_hand_linked: true }),
);
const ps73Whole = rec(p('Psalms', 73, 1, 28), 'prosperity-of-the-wicked', {
  batch: 'rb-psalms-07',
  grade: 'supporting',
  quotes: ['until I entered God\u2019s sanctuary, and considered their latter end.'],
  why: 'The whole psalm moves from envy of the wicked to their end seen in the sanctuary.',
  speakers: ['faithful-person'],
  scripture_treats_words_as: 'affirmed',
  mode: 'prayer-or-praise',
  polarity: 'supports',
  origins: ['reading'],
  status: 'proposed',
});
const ps73Hunger = rec(p('Psalms', 73, 23, 28), 'hunger-for-god', {
  batch: 'rb-psalms-07',
  grade: 'supporting',
  quotes: ['There is no one on earth whom I desire besides you.'],
  why: 'The psalmist desires God above everything in heaven or on earth.',
  speakers: ['faithful-person'],
  scripture_treats_words_as: 'affirmed',
  mode: 'prayer-or-praise',
  polarity: 'supports',
  origins: ['reading'],
  status: 'proposed',
});
const WORKED = [lukeNote, lukeCentral, job8, ps137Lament, ps137Note, ps137Vengeance, rom9, ...ps73Notes, ps73Whole, ps73Hunger];

/** an Old Testament promise the New Testament applies: carries addressed_to, reach, claims_fulfilment, nt_link */
const jer31 = rec(p('Jeremiah', 31, 31, 34), 'forgiveness-of-sins', {
  batch: 'rb-prophets-04',
  grade: 'direct',
  quotes: ['for I will forgive their iniquity, and I will remember their sin no more.'],
  why: 'The new covenant promises that God forgives iniquity and remembers sin no more.',
  speakers: ['god'],
  scripture_treats_words_as: 'affirmed',
  mode: 'promise',
  addressed_to: 'the house of Israel and the house of Judah',
  reach: 'Hebrews 8:8-12 applies the promise to believers',
  polarity: 'supports',
  sources: [{ id: 'torrey', locator: 'Pardon' }, { id: 'kd', locator: '31:34', sentence: 'The forgiveness of sins is the foundation of the new covenant.' }],
  sources_consulted: [],
  claims_fulfilment: 'nt-cites',
  nt_link: 'Hebrews 8:8-12',
  test_search: 'forgiveness of sins',
  origins: ['torrey'],
  status: 'proposed',
});
/** a record on a crisis theme: carries safe_in_distress */
const john14 = rec(p('John', 14, 1, 3), 'god-of-all-comfort', {
  batch: 'rb-gospels-03',
  grade: 'direct',
  quotes: ['Don\u2019t let your heart be troubled. Believe in God. Believe also in me.'],
  why: 'Christ comforts troubled disciples with his Father\u2019s house and his own return for them.',
  speakers: ['christ'],
  scripture_treats_words_as: 'affirmed',
  mode: 'teaching',
  polarity: 'supports',
  sources: [{ id: 'torrey', locator: 'Affliction, Consolation Under' }],
  sources_consulted: [],
  safe_in_distress: 'yes',
  test_search: 'comfort',
  origins: ['torrey'],
  status: 'proposed',
});
/** a record on a held range that Jesse has released */
const rom9Mercy = rec(p('Romans', 9, 14, 18), 'mercy', {
  batch: 'rb-letters-02',
  grade: 'direct',
  quotes: ['I will have mercy on whom I have mercy'],
  why: 'God\u2019s mercy is his own to give and rests on nothing in the one who receives it.',
  speakers: ['prophet-or-apostle-teaching'],
  scripture_treats_words_as: 'affirmed',
  mode: 'teaching',
  polarity: 'supports',
  sources: [{ id: 'torrey', locator: 'Mercy of God, The' }],
  sources_consulted: [],
  test_search: 'mercy',
  disputed_question: 'election-and-free-will',
  side: 'unconditional-election',
  released_by: { who: 'jesse', date: '2027-02-01', citation: 'pull request 140, merged 2027-02-01' },
  origins: ['torrey'],
  status: 'proposed',
});
const GOOD = [...WORKED, jer31, john14, rom9Mercy];

describe('reading records: the plan\u2019s worked records', () => {
  it('validates the five worked records, the Psalm 73 notes and the wider record together', () => {
    const report = validateRecords(WORKED, lists());
    expect(report.errors).toEqual([]);
  });

  it('cautions, without failing, where a corrected speaker is graded as shown', () => {
    const shown = { ...job8, grade: 'direct', sources_consulted: [], test_search: 'seeking god', addressed_to: 'Job', reach: 'a friend\u2019s counsel, corrected in 42:7' };
    const report = validateRecords([shown], lists());
    expect(report.errors).toEqual([]);
    expect(report.cautions.map((c) => c.field)).toEqual(['grade']);
  });

  it('every good record together is valid, and between them they carry every field', () => {
    expect(validateRecords(GOOD, lists()).errors).toEqual([]);
    const carried = new Set(GOOD.flatMap((r) => Object.keys(r)));
    expect([...FIELDS].filter((f) => !carried.has(f))).toEqual([]);
  });
});

describe('reading records: a bad example of every field', () => {
  // [field the error must name, the record, the change that spoils it]
  const bad: [string, Rec, Rec][] = [
    ['id', lukeCentral, { id: 'luke/15.11-15.32/repentence' }],
    ['batch', lukeCentral, { batch: 'rb-never-registered' }],
    ['passage', lukeCentral, { passage: p('Luke', 15, 11, 33) }],
    ['passage', lukeCentral, { passage: p('Luke', 15, 20, 11) }],
    ['theme', lukeCentral, { theme: 'Music' }],
    ['theme', lukeCentral, { theme: 'remembered-a-way-of-escape' }],
    ['grade', lukeCentral, { grade: 'strong' }],
    ['quotes', lukeCentral, { quotes: ['Father, I have sinned and am sorry.'] }],
    ['why', lukeCentral, { why: Array.from({ length: 41 }, () => 'word').join(' ') }],
    ['speakers', lukeCentral, { speakers: ['the younger son'] }],
    ['speakers', job8, { speakers: ['faithful-person'] }],
    ['scripture_treats_words_as', lukeCentral, { scripture_treats_words_as: 'true' }],
    ['mode', lukeCentral, { mode: 'story' }],
    ['addressed_to', jer31, { addressed_to: '' }],
    ['reach', jer31, { reach: 7 }],
    ['polarity', lukeCentral, { polarity: 'comforts' }],
    ['sources', lukeCentral, { sources: [{ id: 'nave', locator: 'Repentance' }] }],
    ['sources', lukeCentral, { sources: [{ id: 'torrey', locator: 'Music of the Spheres' }] }],
    ['sources', lukeCentral, { sources: [{ id: 'kd', locator: '15:20', sentence: 'x' }] }],
    ['sources', jer31, { sources: [{ id: 'kd', locator: '31:34' }] }],
    ['sources_consulted', lukeCentral, { sources_consulted: [{ id: 'openbible-topics', not_used_because: 'visitor votes' }] }],
    ['web_witness', lukeCentral, { web_witness: { url: 'luke-15', date: 'January', sentence: 's' } }],
    ['claims_fulfilment', jer31, { claims_fulfilment: 'yes' }],
    ['nt_link', jer31, { nt_link: 'Isaiah 53:5' }],
    ['nt_link', lukeCentral, { nt_link: 'Hebrews 8:8-12' }],
    ['disputed_question', rom9, { disputed_question: 'faith-and-works' }],
    ['side', rom9, { side: 'the-right-one' }],
    ['released_by', rom9Mercy, { released_by: { who: 'coordinator', date: '2027-02-01', citation: 'said so' } }],
    ['released_by', rom9Mercy, { released_by: { who: 'jesse', date: '2027-02-01' } }],
    ['released_by', rom9Mercy, { released_by: { who: 'jesse', date: '2027-02-01', citation: '' } }],
    ['released_by', lukeCentral, { released_by: { who: 'jesse', date: '2027-02-01', citation: 'pull request 140' } }],
    ['safe_in_distress', john14, { safe_in_distress: 'probably' }],
    ['test_search', lukeCentral, { test_search: 'a search nobody listed' }],
    ['must_not_answer', lukeCentral, { must_not_answer: 'my child has walked away' }],
    ['names', lukeCentral, { names: ['the wasteful boy'] }],
    ['answers_question', lukeCentral, { answers_question: 'what-is-the-meaning-of-life' }],
    ['already_hand_linked', lukeCentral, { already_hand_linked: 'no' }],
    ['already_hand_linked', ps73Whole, { already_hand_linked: true, status: 'note' }],
    ['origins', lukeCentral, { origins: ['a hunch'] }],
    ['status', lukeCentral, { status: 'approved' }],
  ];
  it.each(bad)('%s is refused', (field, base, change) => {
    expect(fieldsOf([{ ...base, ...change }])).toContain(field);
  });
  it('there is a bad example of every field', () => {
    const covered = new Set(bad.map(([f]) => f));
    expect([...FIELDS].filter((f) => !covered.has(f))).toEqual([]);
  });
  it('a field that is not in the table is refused', () => {
    expect(fieldsOf([{ ...lukeCentral, score: 87 }])).toEqual(['score']);
  });
  it('a note carries nothing but its seven fields', () => {
    expect(fieldsOf([{ ...lukeNote, grade: 'central' }])).toEqual(['grade']);
    expect(fieldsOf([{ ...lukeNote, why: 'the parable itself' }])).toEqual(['why']);
  });
  it('a record inside a hand link must be a note: hand links are never re-graded', () => {
    const graded = rec(p('Luke', 15, 20, 24), 'family-reconciliation', { ...without(without(without(lukeCentral, 'id'), 'passage'), 'theme'), quotes: ['ran, fell on his neck, and kissed him'], test_search: 'family reconciliation' });
    expect(fieldsOf([graded])).toContain('already_hand_linked');
  });
});

describe('reading records: each required field removed in turn', () => {
  const kinds: [string, Rec, string[]][] = [
    ['a note', lukeNote, ['id', 'passage', 'theme', 'batch', 'origins', 'status', 'already_hand_linked']],
    ['not-about', ps137Vengeance, ['id', 'passage', 'theme', 'batch', 'grade', 'why', 'origins', 'status']],
    ['supporting', ps73Hunger, ['id', 'passage', 'theme', 'batch', 'grade', 'why', 'origins', 'status', 'quotes', 'speakers', 'scripture_treats_words_as', 'mode', 'polarity']],
    ['central', lukeCentral, ['id', 'passage', 'theme', 'batch', 'grade', 'why', 'origins', 'status', 'quotes', 'speakers', 'scripture_treats_words_as', 'mode', 'polarity', 'sources', 'sources_consulted', 'test_search']],
    ['direct, a promise that claims fulfilment', jer31, ['addressed_to', 'reach', 'nt_link', 'sources', 'sources_consulted', 'test_search']],
    ['direct, on a crisis theme', john14, ['safe_in_distress']],
    ['direct, on a disputed and held passage', rom9, ['disputed_question', 'side']],
  ];
  for (const [kind, base, required] of kinds)
    it.each(required)(`${kind} without %s fails on that field`, (field) => {
      expect(validateRecords([base], lists()).errors).toEqual([]);
      expect(fieldsOf([without(base, field)])).toContain(field);
    });
  it('a supporting record on a disputed passage needs the label too, so it is not lost if re-graded', () => {
    const supporting = { ...without(without(without(rom9, 'sources_consulted'), 'test_search'), 'disputed_question'), grade: 'supporting' };
    expect(fieldsOf([supporting])).toContain('disputed_question');
  });
});

describe('reading records: disputed subjects and subjects on hold', () => {
  const mt28 = (theme: string, rest: Rec = {}): Rec =>
    rec(p('Matthew', 28, 18, 20), theme, {
      batch: 'rb-gospels-03',
      grade: 'direct',
      quotes: ['baptizing them in the name of the Father and of the Son and of the Holy Spirit'],
      why: 'Christ commands his disciples to make disciples of all nations, baptizing and teaching them.',
      speakers: ['christ'],
      scripture_treats_words_as: 'affirmed',
      mode: 'command',
      addressed_to: 'the eleven disciples',
      reach: 'the command runs to the end of the age (28:20)',
      polarity: 'supports',
      sources: [{ id: 'torrey', locator: 'Baptism' }],
      sources_consulted: [],
      test_search: theme === 'baptism' ? 'baptism' : 'evangelism',
      origins: ['torrey'],
      status: 'proposed',
      ...rest,
    });
  it('Matthew 28:18-20 with no label is rejected, whatever its theme', () => {
    expect(fieldsOf([mt28('baptism')])).toContain('disputed_question');
    expect(fieldsOf([mt28('sharing-your-faith')])).toContain('disputed_question');
  });
  it('Matthew 28:18-20 under baptism validates as not cited for a side', () => {
    expect(errorsOf([mt28('baptism', { disputed_question: 'baptism', side: 'not-cited-for-a-side' })])).toEqual([]);
  });
  it('Romans 9:14-18 with no label is rejected, whatever its theme', () => {
    const bare = without(without(without(rom9Mercy, 'disputed_question'), 'side'), 'released_by');
    expect(fieldsOf([{ ...bare, status: 'held' }])).toContain('disputed_question');
    const other = rec(p('Romans', 9, 14, 18), 'election-and-predestination', { ...without(without(without(bare, 'id'), 'passage'), 'theme'), test_search: 'election', status: 'held' });
    expect(fieldsOf([other])).toContain('disputed_question');
  });
  it('a record on a held range is held, or carries Jesse\u2019s release with its citation', () => {
    expect(errorsOf([{ ...rom9, status: 'proposed' }]).join(' ')).toMatch(/held/);
    expect(errorsOf([{ ...without(rom9Mercy, 'released_by') }]).join(' ')).toMatch(/held/);
    expect(errorsOf([{ ...rom9Mercy, side: 'not-cited-for-a-side', released_by: undefined, status: 'proposed' }]).join(' ')).toMatch(/held/);
    expect(errorsOf([rom9Mercy])).toEqual([]);
    expect(errorsOf([{ ...rom9, released_by: { who: 'jesse', date: '2027-02-01', citation: 'pull request 140' } }]).join(' ')).toMatch(/still held/);
  });
  it('a note and a not-about record on a held range need no label and are not held', () => {
    const no = rec(ROM9, 'mercy', { batch: 'rb-letters-02', grade: 'not-about', why: 'Filed under mercy by a source, but the passage argues election.', origins: ['torrey'], status: 'proposed' });
    expect(errorsOf([no])).toEqual([]);
    expect(fieldsOf([{ ...no, disputed_question: 'election-and-free-will', side: 'not-cited-for-a-side' }])).toEqual(['disputed_question', 'side']);
  });
});

describe('reading records: the grade path\u2019s caps the script can see', () => {
  it('a speaker the text does not judge is direct at most', () => {
    expect(errorsOf([{ ...lukeCentral, scripture_treats_words_as: 'not-judged' }]).join(' ')).toMatch(/direct at most/);
  });
  it('a central or direct record with no listed source is refused', () => {
    expect(errorsOf([{ ...lukeCentral, sources: [], web_witness: undefined }]).join(' ')).toMatch(/closed list/);
  });
  it('the internet is never the only source', () => {
    expect(fieldsOf([{ ...ps73Hunger, web_witness: lukeCentral.web_witness }])).toContain('web_witness');
  });
  it('typology that only a commentator proposes is supporting at most, and names the commentator', () => {
    const typology = { ...jer31, claims_fulfilment: 'commentator-typology', nt_link: undefined };
    expect(errorsOf([typology]).join(' ')).toMatch(/supporting at most/);
    expect(errorsOf([{ ...typology, grade: 'supporting', sources: [{ id: 'torrey', locator: 'Pardon' }] }]).join(' ')).toMatch(/name the expositor/);
    expect(errorsOf([{ ...typology, grade: 'supporting' }])).toEqual([]);
  });
  it('a source is refused outside the books it covers', () => {
    expect(errorsOf([{ ...lukeCentral, sources: [{ id: 'kd', locator: '15:20', sentence: 's' }] }]).join(' ')).toMatch(/does not cover Luke/);
    expect(errorsOf([{ ...jer31, sources: [{ id: 'barnes', locator: '31:34', sentence: 's' }] }]).join(' ')).toMatch(/does not cover Jeremiah/);
  });
  it('an expositor\u2019s sentence must be found where the record says it is', () => {
    expect(errorsOf([jer31], lists({ expositionHas: () => false })).join(' ')).toMatch(/not found in its comment/);
  });
  it('a record that is not safe to show a person in distress is rejected', () => {
    expect(errorsOf([{ ...john14, safe_in_distress: 'no' }]).join(' ')).toMatch(/is rejected/);
    expect(errorsOf([{ ...john14, safe_in_distress: 'no', status: 'rejected' }])).toEqual([]);
  });
  it('a parable of the Gospels has Christ as its speaker', () => {
    expect(fieldsOf([{ ...lukeCentral, speakers: ['christ', 'faithful-person'] }])).toContain('speakers');
  });
  it('a not-about record is written only when something proposed the connection', () => {
    expect(fieldsOf([{ ...ps137Vengeance, origins: ['reading'] }])).toEqual(['origins']);
  });
  it('a test search must qualify for the theme\u2019s section, not merely be listed', () => {
    expect(fieldsOf([lukeCentral], lists({ qualifies: () => false }))).toEqual(['test_search']);
  });
  it('a record on a not-shipped theme is checked for the shape of its search only', () => {
    const youth = rec(p('1 Timothy', 4, 12, 12), 'youth', { ...without(without(without(john14, 'id'), 'passage'), 'theme'), batch: 'rb-letters-02', quotes: ['Let no man despise your youth'], speakers: ['prophet-or-apostle-teaching'], sources: [{ id: 'torrey', locator: 'Ministers' }], test_search: 'verses for teenagers', safe_in_distress: undefined });
    expect(errorsOf([youth], lists({ qualifies: () => false }))).toEqual([]);
    expect(errorsOf([{ ...youth, status: 'eligible' }], lists(), { reviews: [] }).join(' ')).toMatch(/not-shipped/);
  });
});

describe('reading records: a verse this translation leaves out', () => {
  const acts = (v1: number, v2: number): Rec =>
    rec(p('Acts', 8, v1, v2), 'baptism', { batch: 'rb-letters-02', grade: 'not-about', why: 'Filed by a source; the account tells of one baptism and teaches none.', origins: ['torrey'], status: 'proposed' });
  it('the text holds no Acts 8:37', () => {
    expect(real.verseText('Acts', 8, 37)).toBeUndefined();
    expect(real.lastVerse('Acts', 8)).toBe(40);
  });
  it('a range may pass over it, and may not begin or end on it', () => {
    expect(errorsOf([acts(36, 38)])).toEqual([]);
    expect(fieldsOf([acts(37, 38)])).toContain('passage');
    expect(fieldsOf([acts(36, 37)])).toContain('passage');
  });
});

describe('reading records: across the file', () => {
  it('an id is unique', () => {
    expect(fieldsOf([lukeCentral, lukeCentral])).toContain('id');
  });
  it('two graded records of one theme may not overlap; a note is exempt', () => {
    const inside = rec(p('Psalms', 73, 21, 28), 'prosperity-of-the-wicked', { ...without(without(without(ps73Hunger, 'id'), 'passage'), 'theme') });
    expect(errorsOf([ps73Whole, inside]).join(' ')).toMatch(/overlaps another graded record/);
    expect(errorsOf([ps73Whole, ...ps73Notes])).toEqual([]);
    // a rejected range does not block the right one: the cry alone is rejected, the whole psalm is written
    const cry = rec(p('Psalms', 137, 8, 9), 'lament', { ...without(without(without(ps137Lament, 'id'), 'passage'), 'theme'), quotes: ['he will be happy who repays you'], status: 'rejected' });
    expect(errorsOf([cry, ps137Lament])).toEqual([]);
    expect(errorsOf([{ ...cry, status: 'proposed' }, ps137Lament]).join(' ')).toMatch(/overlaps another graded record/);
  });
  it('status changes follow the allowed transitions, and a record is never deleted', () => {
    const was = (status: string): Rec[] => [{ ...lukeCentral, status }];
    expect(errorsOf([{ ...lukeCentral, status: 'challenged' }], lists(), { previous: was('proposed') })).toEqual([]);
    expect(errorsOf([lukeCentral], lists(), { previous: was('rejected') }).join(' ')).toMatch(/cannot go from "rejected" to "proposed"/);
    expect(errorsOf([lukeNote], lists(), { previous: [{ ...lukeNote, status: 'proposed' }] }).join(' ')).toMatch(/cannot go from "proposed" to "note"/);
    expect(errorsOf([], lists(), { previous: was('proposed') }).join(' ')).toMatch(/never deleted/);
  });
});

describe('reading records: eligibility and the batch result file', () => {
  const reviews: Review[] = [
    { record_id: String(lukeCentral.id), role: 'first-reader', grade: 'central' },
    { record_id: String(lukeCentral.id), role: 'second-reader', grade: 'central' },
  ];
  const eligible = { ...lukeCentral, status: 'eligible' };
  const pass = new Map([['matthew-to-john', { checkBatch: 'matthew-to-john', verdict: 'pass' as const, scratchOnly: false }]]);

  it('a record with a registered batch and no result file validates while proposed or challenged', () => {
    expect(errorsOf([lukeCentral], lists(), { reviews })).toEqual([]);
    expect(errorsOf([{ ...lukeCentral, status: 'challenged' }], lists(), { reviews })).toEqual([]);
  });
  it('and fails if marked eligible', () => {
    expect(errorsOf([eligible], lists(), { reviews }).join(' ')).toMatch(/needs the result file of its check batch/);
  });
  it('is eligible once its check batch has passed and both readers have graded it', () => {
    expect(errorsOf([eligible], lists({ results: pass }), { reviews })).toEqual([]);
  });
  it('no record of a failed check batch can be eligible', () => {
    const failed = new Map([['matthew-to-john', { checkBatch: 'matthew-to-john', verdict: 'fail' as const, scratchOnly: false }]]);
    expect(errorsOf([eligible], lists({ results: failed }), { reviews }).join(' ')).toMatch(/did not pass/);
  });
  it('the pilot\u2019s result file is refused for a real build and accepted for a scratch one', () => {
    const pilot = new Map([['pilot', { checkBatch: 'pilot', verdict: 'pass' as const, scratchOnly: true }]]);
    const rec2 = { ...eligible, batch: 'rb-pilot-01' };
    expect(errorsOf([rec2], lists({ results: pilot }), { reviews, build: 'scratch' })).toEqual([]);
    expect(errorsOf([rec2], lists({ results: pilot }), { reviews, build: 'real' }).join(' ')).toMatch(/scratch-only/);
  });
  it('the grade is the lower of the two readers\u2019 grades, and doubt drops the record', () => {
    const lower: Review[] = [reviews[0]!, { ...reviews[1]!, grade: 'direct' }];
    expect(errorsOf([lukeCentral], lists(), { reviews: lower }).join(' ')).toMatch(/lower of the two readers/);
    expect(errorsOf([{ ...lukeCentral, grade: 'direct' }], lists(), { reviews: lower })).toEqual([]);
    const doubt: Review[] = [reviews[0]!, { ...reviews[1]!, grade: 'doubt' }];
    expect(errorsOf([lukeCentral], lists(), { reviews: doubt }).join(' ')).toMatch(/doubt drops the record/);
  });
  it('supporting is never eligible', () => {
    expect(errorsOf([{ ...ps73Hunger, status: 'eligible' }], lists({ results: new Map([['psalms', { checkBatch: 'psalms', verdict: 'pass' as const, scratchOnly: false }]]) }), { reviews: [] }).join(' ')).toMatch(/supporting is never eligible/);
  });
});

describe('reading records: a check that cannot run says so, and never passes', () => {
  // the real lists as they stand today: no cards, no speakers, no disputed passages, no questions, no names
  const today: Lists = { ...real, readerBatches: lists().readerBatches };
  const plain = { ...without(without(without(without(lukeCentral, 'names'), 'answers_question'), 'safe_in_distress'), 'web_witness') };

  it('reports each unrun check with its reason', () => {
    const report = validateRecords([plain], today);
    expect(report.errors).toEqual([]);
    const checks = report.notApplicable.map((n) => n.check);
    expect(checks).toEqual(
      expect.arrayContaining([
        'theme: the card accepts connections',
        'speakers: matches speakers.yaml for that range',
        'disputed_question: required when the range overlaps a disputed or held passage',
        'safe_in_distress: required when the card has crisis: true',
        'test_search: qualifies for the theme\u2019s section on the test database',
        'grade: the lower of the two readers\u2019 grades',
        'status: allowed transitions',
      ]),
    );
    for (const n of report.notApplicable) expect(n.reason.length).toBeGreaterThan(10);
  });
  it('an eligible record fails while any check on it could not be run', () => {
    const pass = new Map([['matthew-to-john', { checkBatch: 'matthew-to-john', verdict: 'pass' as const, scratchOnly: false }]]);
    expect(errorsOf([{ ...plain, status: 'eligible' }], { ...today, results: pass }).join(' ')).toMatch(/cannot be eligible while \d+ check\(s\) could not be run/);
  });
  it('a named speaker cannot be accepted before speakers.yaml exists', () => {
    expect(fieldsOf([job8], today)).toContain('speakers');
  });
  it('a label cannot be accepted before the list of disputed subjects exists', () => {
    expect(fieldsOf([rom9], today)).toContain('disputed_question');
  });
});

describe('coverage log', () => {
  const ids = new Set([String(lukeNote.id), String(lukeCentral.id)]);
  const ctx = (over: Partial<CoverageContext> = {}): CoverageContext => ({
    chapterCount: 1,
    verseCount: (c) => (c === 15 ? 32 : undefined),
    lastVerse: (c) => (c === 15 ? 32 : undefined),
    shortlist: () => ({ themes: ['family-reconciliation', 'repentance', 'mercy'], torrey: [{ heading: 'Music', verseStart: 25 }, { heading: 'Repentance', verseStart: 17 }] }),
    themeIds: new Set(real.themes.keys()),
    recordIds: ids,
    ...over,
  });
  const line = {
    book: 'Luke',
    chapter: 15,
    verse_count: 32,
    units: [
      { from: 1, to: 10, about: 'The lost sheep and the lost coin, told against the murmuring of 15:2.' },
      { from: 11, to: 32, about: 'The two sons and the father who runs; answers the complaint of 15:2.' },
    ],
    records: [...ids],
    rulings: [
      { candidate: { kind: 'theme', theme: 'family-reconciliation' }, ruling: 'record', record: lukeNote.id },
      { candidate: { kind: 'theme', theme: 'repentance' }, ruling: 'record', record: lukeCentral.id },
      { candidate: { kind: 'theme', theme: 'mercy' }, ruling: 'not-about', reason: 'The father\u2019s welcome is shown, not taught as mercy.' },
      { candidate: { kind: 'torrey', heading: 'Music', verse: 25 }, ruling: 'no-fitting-theme', reason: 'Music at the feast is no theme on the list.' },
      { candidate: { kind: 'torrey', heading: 'Repentance', verse: 17 }, ruling: 'record', record: lukeCentral.id },
    ],
  };
  // the chapter is 15, so the book is stated as having that one chapter for the test
  const check = (l: unknown, c = ctx()): string[] => validateCoverage('Luke', [l], { ...c, chapterCount: 0 }).map((e) => `${e.field}: ${e.message}`);

  it('accepts a full line; a Torrey heading with no theme is a line here', () => {
    expect(check(line)).toEqual([]);
  });
  it('and the same heading is rejected as a record', () => {
    expect(fieldsOf([{ ...lukeCentral, theme: 'Music' }])).toContain('theme');
    expect(fieldsOf([without(lukeCentral, 'theme')])).toContain('theme');
  });
  it('fails if a chapter is missing', () => {
    expect(validateCoverage('Luke', [line], ctx({ chapterCount: 2 })).map((e) => e.record)).toContain('Luke 1');
  });
  it('fails if the units do not cover every verse exactly once, in order', () => {
    expect(check({ ...line, units: [line.units[0], { ...line.units[1], from: 12 }] }).join(' ')).toMatch(/does not begin where the last ended/);
    expect(check({ ...line, units: [line.units[0], { ...line.units[1], to: 31 }] }).join(' ')).toMatch(/the units end at verse 31/);
    expect(check({ ...line, units: [line.units[1], line.units[0]] }).join(' ')).toMatch(/does not begin where the last ended/);
  });
  it('fails if a unit has no description, or a long unit no reason', () => {
    expect(check({ ...line, units: [line.units[0], { from: 11, to: 32 }] }).join(' ')).toMatch(/no line saying what it is about/);
    expect(check({ ...line, units: [{ from: 1, to: 32, about: 'One chapter of three parables.' }] }).join(' ')).toMatch(/longer than 30 verses/);
    expect(check({ ...line, units: [{ from: 1, to: 32, about: 'One chapter of three parables.', reason: 'one answer to one complaint' }] })).toEqual([]);
  });
  it('fails if a shortlist candidate has no ruling, or a "no" has no reason', () => {
    expect(check({ ...line, rulings: line.rulings.slice(1) }).join(' ')).toMatch(/"family-reconciliation" has no ruling/);
    expect(check({ ...line, rulings: line.rulings.slice(0, 4) }).join(' ')).toMatch(/Torrey "Repentance" at verse 17 has no ruling/);
    expect(check({ ...line, rulings: line.rulings.map((g) => (g.ruling === 'not-about' ? { ...g, reason: undefined } : g)) }).join(' ')).toMatch(/a "no" carries a reason/);
  });
  it('fails if the verse count is not the text\u2019s, or a record is not on any line', () => {
    expect(check({ ...line, verse_count: 31 }).join(' ')).toMatch(/the text has 32/);
    expect(check({ ...line, records: [lukeNote.id] }).join(' ')).toMatch(/on no chapter/);
  });
});

describe('reader batches and the result file', () => {
  /** verses the text holds: the WEB leaves a few out (Acts 8:37), so this is not the last verse's number */
  const held = (b: string, c: number): number | undefined => {
    const last = real.lastVerse(b, c);
    if (last === undefined) return undefined;
    let n = 0;
    for (let v = 1; v <= last; v++) if (real.verseText(b, c, v) !== undefined) n++;
    return n;
  };
  const ctx = { verseCount: held, chapterCount: (b: string) => { let c = 0; while (real.lastVerse(b, c + 1) !== undefined) c++; return c || undefined; } };

  it('the nine check batches hold every book once, with the plan\u2019s verse and chapter counts', () => {
    const all = Object.values(CHECK_BATCHES).flat();
    expect([...all].sort()).toEqual([...real.books].sort());
    const count = (books: readonly string[]): [number, number] => {
      let verses = 0;
      let chapters = 0;
      for (const b of books) for (let c = 1; held(b, c) !== undefined; c++) { verses += held(b, c)!; chapters++; }
      return [verses, chapters];
    };
    expect(Object.fromEntries(Object.entries(CHECK_BATCHES).map(([k, v]) => [k, count(v)]))).toEqual({
      'genesis-to-deuteronomy': [5852, 187],
      'joshua-to-2-samuel': [2866, 104],
      '1-kings-to-esther': [4152, 145],
      'job-proverbs-ecclesiastes-song': [2324, 93],
      psalms: [2461, 150],
      'isaiah-to-daniel': [4440, 183],
      'hosea-to-malachi': [1050, 67],
      'matthew-to-john': [3778, 89],
      'acts-to-revelation': [4175, 171],
    });
  });

  it('a reader batch is at most 1,500 verses, of books of its check batch', () => {
    const ok = { id: 'rb-gospels-03', check_batch: 'matthew-to-john', spans: [{ book: 'Luke', from_chapter: 1, to_chapter: 24 }] };
    expect(validateReaderBatches([ok], ctx)).toEqual([]);
    expect(validateReaderBatches([{ ...ok, spans: [{ book: 'Psalms', from_chapter: 1, to_chapter: 150 }] }], ctx).map((e) => e.message).join(' ')).toMatch(/not a book of matthew-to-john.*1500 at most/);
    expect(validateReaderBatches([ok, ok], ctx).map((e) => e.field)).toEqual(['id']);
    expect(validateReaderBatches([{ ...ok, check_batch: 'the-good-bits' }], ctx).map((e) => e.field)).toContain('check_batch');
  });

  const registered = new Map([['rb-gospels-03', 'matthew-to-john'], ['rb-pilot-01', 'pilot']]);
  const passage = (i: number, over: Rec = {}): Rec => ({ id: `cal-${i}`, kind: ['grade', 'speakers', 'polarity', 'promise-terms'][i % 4], known_good: i < 20, highest_allowed: i < 20 ? 'central' : 'supporting', first: i < 20 ? 'direct' : 'supporting', second: i < 20 ? 'direct' : 'not-about', ...over });
  const result = (over: Rec = {}): Rec => ({
    check_batch: 'matthew-to-john',
    reader_batches: ['rb-gospels-03'],
    calibration: { seed: 'cal-2027-03', passages: Array.from({ length: 40 }, (_, i) => passage(i)) },
    miss_check: { seed: 'miss-2027-03', chapters: ['Matthew 5', 'Matthew 13', 'Mark 4', 'Mark 10', 'Luke 6', 'Luke 15', 'John 3', 'John 14'], upheld: 24, missed: 3 },
    outside_family: { seed: 'out-2027-03', model_family: 'another-family', records: Array.from({ length: 300 }, (_, i) => `r${i}`), available: 1200, confirmed_misuse: 0, other_confirmed_errors: 2, objections: [{ record: 'r4', ruled_by: 'a fresh critic of a third family', upheld: true }, { record: 'r9', ruled_by: 'a fresh critic of a third family', upheld: true }, { record: 'r11', ruled_by: 'a fresh critic of a third family', upheld: false }] },
    verdict: 'pass',
    date: '2027-03-01',
    ...over,
  });
  const check = (r: Rec, opts = {}): string[] => validateBatchResult(r, registered, ctx, opts).errors.map((e) => `${e.field}: ${e.message}`);

  it('accepts a passing result file whose counts pass', () => {
    expect(check(result())).toEqual([]);
    expect(validateBatchResult(result(), registered, ctx).computed).toBe('pass');
  });
  it('refuses "pass" written over counts that fail', () => {
    const misuse = result({ outside_family: { ...(result().outside_family as Rec), confirmed_misuse: 1, other_confirmed_errors: 1 } });
    expect(check(misuse).join(' ')).toMatch(/says "pass"; the counts say "fail"/);
    expect(check({ ...misuse, verdict: 'fail' })).toEqual([]);
    const missed = result({ miss_check: { ...(result().miss_check as Rec), missed: 5 } });
    expect(check(missed).join(' ')).toMatch(/the counts say "fail"/);
    const errors7 = result({ outside_family: { ...(result().outside_family as Rec), other_confirmed_errors: 7, objections: Array.from({ length: 7 }, (_, i) => ({ record: `r${i}`, ruled_by: 'critic', upheld: true })) } });
    expect(check(errors7).join(' ')).toMatch(/the counts say "fail"/);
  });
  it('calibration fails when both readers grade a passage above its highest allowed grade', () => {
    const above = result({ calibration: { seed: 's', passages: Array.from({ length: 40 }, (_, i) => passage(i, i === 30 ? { first: 'direct', second: 'central' } : {})) } });
    expect(check(above).join(' ')).toMatch(/the counts say "fail"/);
    const oneReader = result({ calibration: { seed: 's', passages: Array.from({ length: 40 }, (_, i) => passage(i, i === 30 ? { first: 'direct' } : {})) } });
    expect(check(oneReader)).toEqual([]);
  });
  it('calibration fails when more than a quarter of the known-good passages are rejected', () => {
    const six = result({ calibration: { seed: 's', passages: Array.from({ length: 40 }, (_, i) => passage(i, i < 6 ? { second: 'not-about' } : {})) } });
    expect(check(six).join(' ')).toMatch(/the counts say "fail"/);
    const five = result({ calibration: { seed: 's', passages: Array.from({ length: 40 }, (_, i) => passage(i, i < 5 ? { second: 'not-about' } : {})) } });
    expect(check(five)).toEqual([]);
  });
  it('the samples have their stated sizes', () => {
    expect(check(result({ calibration: { seed: 's', passages: Array.from({ length: 39 }, (_, i) => passage(i)) } })).join(' ')).toMatch(/40 are required/);
    expect(check(result({ miss_check: { ...(result().miss_check as Rec), chapters: ['Luke 15'] } })).join(' ')).toMatch(/at least 8/);
    expect(check(result({ miss_check: { ...(result().miss_check as Rec), upheld: 12, missed: 1 } })).join(' ')).toMatch(/at least 20/);
    expect(check(result({ outside_family: { ...(result().outside_family as Rec), records: ['r1'] } })).join(' ')).toMatch(/300, or all of them/);
  });
  it('a reader batch of another check batch, or an unregistered one, is refused', () => {
    expect(check(result({ reader_batches: ['rb-pilot-01'] })).join(' ')).toMatch(/not registered to this check batch/);
  });
  it('the pilot\u2019s file is scratch-only and refused for a real build', () => {
    const pilot = result({ check_batch: 'pilot', reader_batches: ['rb-pilot-01'], chapters: 60, scratch_only: true });
    expect(check(pilot, { build: 'scratch' })).toEqual([]);
    expect(check(pilot, { build: 'real' }).join(' ')).toMatch(/refused for a real build/);
    expect(check({ ...pilot, scratch_only: undefined }).join(' ')).toMatch(/scratch_only: true/);
    expect(check(result({ scratch_only: true })).join(' ')).toMatch(/only the pilot/);
  });
});
