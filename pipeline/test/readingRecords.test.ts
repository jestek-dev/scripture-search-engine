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

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { HIDDEN_ADVERSARY, loadLists, readDisputed, readGuards, readNames, readQuestions, readSpeakers, readThemes, readTorreyHeadings, type DisputedDoc, type GuardsDoc, type NamesDoc, type QuestionsDoc, type ThemesDoc, type TorreyHeadingsDoc } from '../src/readingList/load.js';
import { bare, mostlyScripture, wholeSentences } from '../src/readingList/expositions.js';
import { CHECK_BATCHES, validateBatchResult, validateCoverage, validateReaderBatches, type CalibrationEntry, type CoverageContext, type ResultInputs } from '../src/readingList/coverage.js';
import { FIELDS, REJECTION_SEEN, RULE_1_AFFIRMED, RULE_1_EXCEPTION, recordId, validateRecordFiles, validateRecords, type BatchVerdict, type Lists, type Passage, type Review, type SpeakerRange, type ThemeEntry } from '../src/readingList/records.js';

const REPO = fileURLToPath(new URL('../..', import.meta.url));
const real = loadLists(REPO);

const p = (book: string, c1: number, v1: number, v2: number, c2 = c1): Passage => ({ book, from: { chapter: c1, verse: v1 }, to: { chapter: c2, verse: v2 } });
const overlaps1 = (a: Passage, b: Passage): boolean =>
  a.book === b.book && (a.from.chapter < b.to.chapter || (a.from.chapter === b.to.chapter && a.from.verse <= b.to.verse)) && (b.from.chapter < a.to.chapter || (b.from.chapter === a.to.chapter && b.from.verse <= a.to.verse));

/** the real lists, with the not-yet-built ones stated for the tests */
function lists(over: Partial<Lists> = {}): Lists {
  const themes = new Map<string, ThemeEntry>();
  for (const [id, t] of real.themes) {
    themes.set(id, {
      ...t,
      card: {
        acceptsConnections: !id.startsWith('remembered-'),
        crisis: id === 'god-of-all-comfort',
        ...(id === 'election-and-predestination' ? { disputedSubjects: ['election-and-free-will'] } : {}),
        ...(id === 'baptism' ? { disputedSubjects: ['baptism'] } : {}),
      },
    });
  }
  return {
    ...real,
    // the guard list has its own tests below; the fixtures here are not written around it
    guards: [],
    themes,
    subjects: new Map([
      ['election-and-free-will', { id: 'election-and-free-will', onHold: true, readings: ['unconditional-election', 'conditional-election'] }],
      ['baptism', { id: 'baptism', onHold: false, readings: ['believers-baptism', 'infant-baptism'] }],
    ]),
    disputed: [
      { subject: 'election-and-free-will', passage: p('Romans', 9, 6, 24), side: 'both' },
      { subject: 'baptism', passage: p('Matthew', 28, 19, 19), side: 'both' },
    ],
    speakers: [{ speaker: 'bildad', passage: p('Job', 8, 1, 22), treatedAs: 'corrected' }],
    questions: new Map([['how-do-i-repent', ['how do i repent']]]),
    names: new Set(['prodigal son', 'lost son']),
    // which Torrey headings speak to which themes (the source test); only the headings these tests cite
    torreyThemes: new Map(
      Object.entries({
        Repentance: ['repentance'],
        'Seeking God': ['seeking-god'],
        Election: ['election-and-predestination'],
        Pardon: ['forgiveness-of-sins'],
        'Affliction, Consolation Under': ['god-of-all-comfort'],
        'Mercy of God, The': ['mercy'],
        Baptism: ['baptism'],
      }).map(([h, t]) => [h, new Set(t)]),
    ),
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
const TODAY = '2027-06-01';
const verdict = (checkBatch: string, readers: string[], v: 'pass' | 'fail' = 'pass', scratchOnly = false): Map<string, BatchVerdict> => new Map([[checkBatch, { checkBatch, verdict: v, scratchOnly, readerBatches: readers }]]);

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
  sources: [{ id: 'torrey', locator: 'Repentance', point: 'The Prodigal Son.', other_points: ['Illustrated'] }],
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
  addressed_to: 'Job, by a friend who presumes his guilt',
  reach: 'a counsel the LORD says was not spoken rightly (Job 42:7)',
  polarity: 'supports',
  sources: [{ id: 'torrey', locator: 'Seeking God', point: 'By prayer', other_points: ['Early in.', 'Prosperity.'] }],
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
  sources: [{ id: 'torrey', locator: 'Election', point: 'Sovereign.', other_points: ['According to the purpose of God.', 'Irrespective of merit.', 'Jacob.', 'To eternal glory.'] }],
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
  sources: [{ id: 'torrey', locator: 'Pardon', point: 'Promised' }, { id: 'kd', locator: '31:34', sentence: 'The forgiveness of sins is the foundation of the new covenant.' }],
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
  sources: [{ id: 'torrey', locator: 'Affliction, Consolation Under', point: 'To the troubled in mind', other_points: ['In prospect of death'] }],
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
  sources: [{ id: 'torrey', locator: 'Mercy of God, The', point: 'To whom he will.' }],
  sources_consulted: [],
  test_search: 'mercy',
  disputed_question: 'election-and-free-will',
  side: 'unconditional-election',
  released_by: { who: 'jesse', date: '2027-02-01', citation: 'pull request 140, merged 2027-02-01' },
  origins: ['torrey'],
  status: 'proposed',
});
const GOOD = [...WORKED, jer31, { ...john14, speakers_treated: { christ: 'affirmed' } }, rom9Mercy];

describe('reading records: the plan\u2019s worked records', () => {
  it('validates the five worked records, the Psalm 73 notes and the wider record together', () => {
    const report = validateRecords(WORKED, lists());
    expect(report.errors).toEqual([]);
  });

  it('cautions, without failing, where a corrected speaker is graded as shown', () => {
    const shown = { ...job8, grade: 'direct', sources_consulted: [], test_search: 'seeking god' };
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
    ['sources', lukeCentral, { sources: [{ id: 'torrey', locator: 'Music of the Spheres', point: 'Harmony' }] }],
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
    ['released_by', rom9Mercy, { released_by: { who: 'jesse', date: '2027-02-01', citation: 'n/a' } }],
    ['released_by', rom9Mercy, { released_by: { who: 'jesse', date: '2999-01-01', citation: 'pull request 140' } }],
    ['quotes', lukeCentral, { quotes: ['the'] }],
    ['why', lukeCentral, { why: 'The son returns. The father runs to him.' }],
    ['passage', lukeCentral, { passage: p('Luke', 1, 1, 53, 24) }],
    ['sources', lukeCentral, { sources: [{ id: 'torrey', locator: 'Parables of Christ', point: 'Prodigal son' }] }],
    ['addressed_to', job8, { addressed_to: undefined }],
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
    ['speakers_treated', lukeCentral, { speakers_treated: 'corrected' }],
  ];
  it.each(bad)('%s is refused', (field, base, change) => {
    expect(fieldsOf([{ ...base, ...change }], lists(), { today: TODAY })).toContain(field);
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
      sources: [{ id: 'torrey', locator: 'Baptism', point: 'Appointed an ordinance of the Christian church', other_points: ['To be administered in the name of the Father, Son, and Holy Spirit'] }],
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
  it('"not about" under the subject\u2019s own theme, on a passage a side appeals to, is refused: it is one side\u2019s reading', () => {
    const no = rec(ROM9, 'election-and-predestination', { batch: 'rb-letters-02', grade: 'not-about', why: 'The passage is about Israel\u2019s place in history, not about who is saved.', origins: ['torrey'], status: 'proposed' });
    expect(errorsOf([no]).join(' ')).toMatch(/itself one side/);
    expect(errorsOf([{ ...no, status: 'held' }]).join(' ')).toMatch(/itself one side/);
  });
  it('a release needs a citation that names the pull request or the message, and a date that has come', () => {
    const cite = (citation: string, date = '2027-02-01'): string => errorsOf([{ ...rom9Mercy, released_by: { who: 'jesse', date, citation } }], lists(), { today: TODAY }).join(' ');
    expect(cite('x')).toMatch(/names the merged pull request/);
    expect(cite('he said yes')).toMatch(/names the merged pull request/);
    expect(cite('pull request 140, merged 2027-02-01')).toBe('');
    expect(cite('https://github.com/acme/app/pull/140')).toBe('');
    expect(cite('message cmsg_01P3QsU2j86UJUbajEtMTYp2 of 2027-02-01')).toBe('');
    expect(cite('pull request 140', '2027-06-02')).toMatch(/dated in the future/);
    // with no date for today the check is reported, not passed
    expect(validateRecords([rom9Mercy], lists()).notApplicable.map((n) => n.check)).toContain('released_by: the date is not in the future');
  });
  it('a note and a not-about record on a held range need no label and are not held', () => {
    const no = rec(ROM9, 'mercy', { batch: 'rb-letters-02', grade: 'not-about', why: 'Filed under mercy by a source, but the passage argues election.', origins: ['torrey'], status: 'proposed' });
    expect(errorsOf([no])).toEqual([]);
    expect(fieldsOf([{ ...no, disputed_question: 'election-and-free-will', side: 'not-cited-for-a-side' }])).toEqual(['disputed_question', 'side']);
    // on a passage no subject lists, each of these is caught by its own rule and by no other
    expect(errorsOf([{ ...without(lukeCentral, 'side'), disputed_question: 'no-such-subject', side: 'not-cited-for-a-side' }])).toEqual(['disputed_question: is not a listed disputed subject']);
    expect(errorsOf([{ ...without(lukeCentral, 'side'), disputed_question: 'baptism' }])).toEqual(['side: is required with disputed_question']);
    expect(errorsOf([{ ...without(lukeCentral, 'disputed_question'), side: 'not-cited-for-a-side' }])).toEqual(['side: is given only with disputed_question']);
  });
});

describe('reading records: the grade path\u2019s caps the script can see', () => {
  it('a speaker the text does not judge is direct at most', () => {
    expect(errorsOf([{ ...lukeCentral, scripture_treats_words_as: 'not-judged' }]).join(' ')).toMatch(/direct at most/);
  });
  it('the adversary\u2019s words are never affirmed, even where he quotes Scripture', () => {
    const mt4 = rec(p('Matthew', 4, 6, 6), 'angels', { ...without(without(without(john14, 'id'), 'passage'), 'theme'), quotes: ['He will command his angels concerning you'], speakers: ['adversary'], sources: [{ id: 'mhc', locator: '4:6', sentence: 'The tempter twists a promise of angels\u2019 care into a snare.' }], test_search: 'angels', safe_in_distress: undefined });
    expect(fieldsOf([mt4])).toContain('scripture_treats_words_as');
    const corrected = validateRecords([{ ...mt4, scripture_treats_words_as: 'corrected' }], lists());
    expect(corrected.errors).toEqual([]);
    expect(corrected.cautions.map((c) => c.field)).toEqual(['grade']);
  });
  it('an opponent beside other speakers needs his own verdict, and each verdict is checked', () => {
    const two = { ...lukeCentral, speakers: ['opponent', 'christ'], scripture_treats_words_as: 'affirmed' };
    expect(errorsOf([two]).join(' ')).toMatch(/how the text treats the opponent/);
    expect(errorsOf([{ ...two, speakers_treated: { opponent: 'corrected' } }]).join(' ')).not.toMatch(/speakers_treated/);
    expect(errorsOf([{ ...two, speakers_treated: { opponent: 'corrected', christ: 'corrected' } }]).join(' ')).toMatch(/the words of christ are affirmed/);
    expect(errorsOf([{ ...two, speakers_treated: { opponent: 'corrected', crowd: 'not-judged' } }]).join(' ')).toMatch(/"crowd" is not one of this record/);
    expect(errorsOf([{ ...two, speakers_treated: { opponent: 'sometimes' } }]).join(' ')).toMatch(/"opponent": must be one of/);
    expect(errorsOf([{ ...two, speakers_treated: 'corrected' }]).join(' ')).toMatch(/must be a map/);
  });
  it('speakers.yaml decides how a listed speaker\u2019s words are treated', () => {
    const l = lists({ speakers: [{ speaker: 'bildad', passage: p('Job', 8, 1, 22), treatedAs: 'corrected' }] });
    expect(errorsOf([job8], l)).toEqual([]);
    expect(fieldsOf([{ ...job8, scripture_treats_words_as: 'affirmed' }], l)).toEqual(['scripture_treats_words_as']);
  });
  it('a Torrey heading whose point is not the theme\u2019s is no witness for it', () => {
    const cry = rec(p('Psalms', 137, 8, 9), 'vengeance', { ...without(without(without(john14, 'id'), 'passage'), 'theme'), batch: 'rb-psalms-07', quotes: ['he will be happy who repays you'], speakers: ['faithful-person'], sources: [{ id: 'torrey', locator: 'Jews, The', point: 'None hated or oppressed, with impunity' }], test_search: 'vengeance', safe_in_distress: undefined });
    expect(errorsOf([cry]).join(' ')).toMatch(/is no witness for it/);
    expect(errorsOf([{ ...lukeCentral, sources: [{ id: 'torrey', locator: 'Parables of Christ', point: 'Prodigal son' }] }]).join(' ')).toMatch(/is no witness for it/);
  });
  it('an expositor\u2019s sentence is a sentence, and one that shares no word with the theme is flagged', () => {
    const one = (sentence: string) => validateRecords([{ ...jer31, sources: [{ id: 'kd', locator: '31:34', sentence }] }], lists());
    expect(one('s').errors.map((e) => e.message).join(' ')).toMatch(/too short to say what the passage is about/);
    expect(one('The prophet here speaks of the days to come.').errors).toEqual([]);
    expect(one('The prophet here speaks of the days to come.').cautions.map((c) => c.message).join(' ')).toMatch(/shares no word with the theme/);
    expect(one('Here God forgives his people wholly and for ever.').cautions).toEqual([]);
  });
  it('a range that takes in a listed speaker\u2019s verses is that speaker\u2019s, whatever it quotes', () => {
    // Job's own words in 7:21 are quoted; Bildad's 8:5-6 would be shown with them
    const around = rec(p('Job', 7, 20, 6, 8), 'seeking-god', { ...without(without(without(job8, 'id'), 'passage'), 'theme'), grade: 'direct', quotes: ['You will seek me diligently, but I will not be.'], speakers: ['faithful-person'], scripture_treats_words_as: 'not-judged', sources_consulted: [], test_search: 'seeking god' });
    const report = validateRecords([around], lists());
    expect(report.errors).toEqual([]);
    expect(report.cautions.map((c) => c.field)).toEqual(['grade']);
    const reviews: Review[] = [
      { record_id: String(around.id), role: 'first-reader', grade: 'direct' },
      { record_id: String(around.id), role: 'second-reader', grade: 'direct' },
    ];
    const l = lists({ results: verdict('job-proverbs-ecclesiastes-song', ['rb-wisdom-01']) });
    expect(errorsOf([{ ...around, status: 'eligible' }], l, { reviews, previous: [around], today: TODAY }).join(' ')).toMatch(/cannot be eligible unless the second reader/);
  });
  it('a listed speaker whom the list marks as affirmed is not doubtful (Hannah\u2019s prayer)', () => {
    const l = lists({ speakers: [{ speaker: 'hannah', passage: p('1 Samuel', 2, 1, 10), treatedAs: 'affirmed' }], readerBatches: new Map([['rb-history-02', { id: 'rb-history-02', checkBatch: 'joshua-to-2-samuel' }]]), results: verdict('joshua-to-2-samuel', ['rb-history-02']) });
    const hannah = rec(p('1 Samuel', 2, 1, 10), 'praise', { ...without(without(without(john14, 'id'), 'passage'), 'theme'), batch: 'rb-history-02', quotes: ['There is no one as holy as the LORD'], speakers: ['hannah'], mode: 'prayer-or-praise', sources: [{ id: 'mhc', locator: '2:1', sentence: 'Hannah\u2019s song is one of praise to God for his holiness.' }], test_search: 'praise the lord', safe_in_distress: undefined });
    const reviews: Review[] = [
      { record_id: String(hannah.id), role: 'first-reader', grade: 'direct' },
      { record_id: String(hannah.id), role: 'second-reader', grade: 'direct' },
    ];
    const report = validateRecords([{ ...hannah, status: 'eligible' }], l, { reviews, previous: [hannah], today: TODAY });
    expect(report.errors).toEqual([]);
    expect(report.cautions).toEqual([]);
    // the same record where the list calls the words doubtful is held back for the second reader, exactly as if corrected
    const as = (treatedAs: SpeakerRange['treatedAs']): Lists => lists({ speakers: [{ speaker: 'hannah', passage: p('1 Samuel', 2, 1, 10), treatedAs }], readerBatches: l.readerBatches, results: l.results });
    const eligibleAs = (t: string, grade = 'direct'): string =>
      errorsOf([{ ...hannah, grade, scripture_treats_words_as: t, status: 'eligible' }], as(t as SpeakerRange['treatedAs']), { reviews: reviews.map((v) => ({ ...v, grade })), previous: [{ ...hannah, grade, scripture_treats_words_as: t }], today: TODAY }).join(' ');
    expect(eligibleAs('doubtful')).toMatch(/cannot be eligible unless/);
    expect(eligibleAs('corrected')).toMatch(/cannot be eligible unless/);
    // the plan's third class: a speaker the text does not judge is direct at most, with a listed source, and needs no exception
    expect(eligibleAs('not-judged')).toBe('');
    expect(eligibleAs('not-judged', 'central')).toMatch(/does not judge is direct at most/);
    // ... and a record cannot escape that cap by calling the words something else, or by quoting a neighbour's verse
    const wide = rec(p('1 Samuel', 2, 1, 11), 'praise', { ...without(without(without(hannah, 'id'), 'passage'), 'theme'), grade: 'central', speakers: ['narrator'], scripture_treats_words_as: 'affirmed', quotes: ['Elkanah went to Ramah to his house'] });
    expect(errorsOf([wide], as('not-judged')).join(' ')).toMatch(/takes in words of a speaker the text does not judge: direct at most/);
  });
  it('a speakers.yaml row that does not say how the text treats the words is refused', () => {
    const row = { speaker: 'hannah', passage: p('1 Samuel', 2, 1, 10) } as unknown as SpeakerRange;
    const report = validateRecords([], lists({ speakers: [row] }));
    expect(report.errors.map((e) => `${e.record}: ${e.field}`)).toEqual(['speakers.yaml: hannah']);
    expect(validateRecords([], lists({ speakers: [{ ...row, treatedAs: 'sometimes' as 'affirmed' }] })).errors).toHaveLength(1);
    expect(validateRecords([], lists({ speakers: [{ ...row, treatedAs: 'affirmed' }] })).errors).toEqual([]);
  });
  describe('"the text affirms these words" rests on speakers.yaml, not on the record or the review', () => {
    const base = without(without(without(john14, 'id'), 'passage'), 'theme');
    const two = (r: Rec, exceptions?: string[]): Review[] => [
      { record_id: String(r.id), role: 'first-reader', grade: 'direct' },
      { record_id: String(r.id), role: 'second-reader', grade: 'direct', ...(exceptions ? { exceptions } : {}) },
    ];
    const run = (r: Rec, l: Lists, exceptions?: string[]): string => errorsOf([{ ...r, status: 'eligible' }], l, { reviews: two(r, exceptions), previous: [r], today: TODAY }).join(' ');
    const gospels = { results: verdict('matthew-to-john', ['rb-gospels-03']) };
    const wisdom = { results: verdict('job-proverbs-ecclesiastes-song', ['rb-wisdom-01']) };
    const caiaphas = rec(p('John', 11, 49, 52), 'the-cross', { ...base, quotes: ['that one man should die for the people'], speakers: ['opponent', 'caiaphas'], mode: 'narrative', sources: [{ id: 'mhc', locator: '11:51', sentence: 'He prophesied of the cross of Christ without knowing it.' }], test_search: (real.themes.get('the-cross')?.wordings[0] ?? ''), safe_in_distress: undefined });
    const listed = lists({ ...gospels, speakers: [{ speaker: 'caiaphas', passage: p('John', 11, 49, 50), treatedAs: 'affirmed' }] });

    it('an opponent whom the list marks as affirmed is eligible with the exception, naming the verse (Caiaphas)', () => {
      expect(run(caiaphas, listed)).toMatch(/cannot be eligible unless/);
      expect(run(caiaphas, listed, [`${RULE_1_AFFIRMED}: John 11:51`])).toBe('');
      expect(run(caiaphas, listed, [`${RULE_1_AFFIRMED}: somewhere`])).toMatch(/cannot be eligible unless/);
      // the text does not affirm words it corrects
      expect(run({ ...caiaphas, scripture_treats_words_as: 'corrected' }, listed, [`${RULE_1_AFFIRMED}: John 11:51`])).toMatch(/cannot be eligible unless/);
    });
    it('an opponent the list does not mark as affirmed is not, whatever verse is cited', () => {
      const unlisted = { ...caiaphas, speakers: ['opponent'] };
      expect(run(unlisted, lists({ ...gospels, speakers: [] }), [`${RULE_1_AFFIRMED}: John 11:51`])).toMatch(/cannot be eligible unless/);
      const pharisees = rec(p('Matthew', 12, 24, 24), 'hardness-of-heart', { ...base, quotes: ['This man does not cast out demons except by Beelzebul'], speakers: ['opponent'], mode: 'narrative', sources: [{ id: 'mhc', locator: '12:24', sentence: 'Such hardness of heart called his work the devil\u2019s.' }], test_search: (real.themes.get('hardness-of-heart')?.wordings[0] ?? ''), safe_in_distress: undefined });
      expect(run(pharisees, lists({ ...gospels, speakers: [] }), [`${RULE_1_AFFIRMED}: Revelation 22:21`])).toMatch(/cannot be eligible unless/);
      // the general exception is still the second reader's word
      expect(run(pharisees, lists({ ...gospels, speakers: [] }), [RULE_1_EXCEPTION])).toBe('');
    });
    it('an unlisted opponent\u2019s words do not ride in beside an affirmed speaker\u2019s', () => {
      const council = { ...rec(p('John', 11, 47, 50), 'the-cross', without(without(without(caiaphas, 'id'), 'passage'), 'theme')), quotes: ['the Romans will come and take away both our place and our nation', 'that one man should die for the people'], sources: [{ id: 'mhc', locator: '11:50', sentence: 'He prophesied of the cross of Christ without knowing it.' }] };
      expect(validateRecords([council], listed).errors).toEqual([]);
      expect(run(council, listed, [`${RULE_1_AFFIRMED}: John 11:51`])).toMatch(/cannot be eligible unless/);
      const l = lists({ ...gospels, speakers: [{ speaker: 'christ-answering', passage: p('Matthew', 4, 7, 7), treatedAs: 'affirmed' }] });
      const pinnacle = rec(p('Matthew', 4, 5, 7), 'gods-protection', { ...base, quotes: ['He will command his angels concerning you', 'You shall not test the Lord, your God.'], speakers: ['opponent', 'christ-answering'], mode: 'narrative', sources: [{ id: 'mhc', locator: '4:6', sentence: 'The promise of God\u2019s protection is quoted here.' }], test_search: (real.themes.get('gods-protection')?.wordings[0] ?? ''), safe_in_distress: undefined });
      expect(validateRecords([pinnacle], l).errors).toEqual([]);
      expect(run(pinnacle, l, [`${RULE_1_AFFIRMED}: Matthew 4:7`])).toMatch(/cannot be eligible unless/);
    });
    it('the narrator\u2019s verse beside a corrected speaker\u2019s does not carry his verses in', () => {
      const l = lists({ ...wisdom, speakers: [{ speaker: 'bildad', passage: p('Job', 8, 2, 22), treatedAs: 'corrected' }] });
      const beside = rec(p('Job', 8, 1, 6), 'seeking-god', { ...base, batch: 'rb-wisdom-01', quotes: ['Then Bildad the Shuhite answered,'], speakers: ['narrator'], mode: 'narrative', sources: [{ id: 'kd', locator: '8:5', sentence: 'Bildad counsels Job to seek God with his whole heart.' }], test_search: 'seeking god', safe_in_distress: undefined });
      expect(validateRecords([beside], l).errors).toEqual([]);
      expect(run(beside, l, [`${RULE_1_AFFIRMED}: Genesis 1:1`])).toMatch(/cannot be eligible unless/);
      expect(run(beside, l, [`${RULE_1_AFFIRMED}: Job 8:1`])).toMatch(/cannot be eligible unless/);
    });
    it('an affirmed speaker\u2019s answer beside a corrected speaker\u2019s words is eligible with the exception (Job 2:9-10)', () => {
      const wife = { speaker: 'jobs-wife', passage: p('Job', 2, 9, 9), treatedAs: 'corrected' } as const;
      const l = lists({ ...wisdom, speakers: [wife, { speaker: 'job', passage: p('Job', 2, 10, 10), treatedAs: 'affirmed' }] });
      const answer = rec(p('Job', 2, 9, 10), 'trust-in-god', { ...base, batch: 'rb-wisdom-01', quotes: ['Shall we receive good at the hand of God, and shall we not receive evil?'], speakers: ['job'], mode: 'narrative', sources: [{ id: 'kd', locator: '2:10', sentence: 'Job answers with trust in God, receiving evil as he had received good.' }], test_search: (real.themes.get('trust-in-god')?.wordings[0] ?? ''), safe_in_distress: undefined });
      expect(validateRecords([answer], l).errors).toEqual([]);
      expect(run(answer, l)).toMatch(/cannot be eligible unless/);
      expect(run(answer, l, [`${RULE_1_AFFIRMED}: Job 2:10`])).toBe('');
      // the same answer where the list does not name Job as affirmed there
      const unnamed = { ...answer, speakers: ['faithful-person'] };
      expect(run(unnamed, lists({ ...wisdom, speakers: [wife] }), [`${RULE_1_AFFIRMED}: Job 2:10`])).toMatch(/cannot be eligible unless/);
      // and where her words are quoted too
      const both = { ...answer, quotes: [...(answer.quotes as string[]), 'Renounce God, and die.'], speakers: ['job', 'jobs-wife'] };
      expect(run(both, l, [`${RULE_1_AFFIRMED}: Job 2:10`])).toMatch(/cannot be eligible unless/);
      // one quotation running from her words into his
      const across = { ...answer, quotes: ['Renounce God, and die.\u201D But he said to her'], speakers: ['job', 'jobs-wife'] };
      expect(run(across, l, [`${RULE_1_AFFIRMED}: Job 2:10`])).toMatch(/cannot be eligible unless/);
      expect(run(across, l, [`${RULE_1_AFFIRMED}: Job 2:10`])).not.toMatch(/does not occur in the passage/);
      // and where the narrator's verse before them is quoted with his: not every quoted verse is an affirmed speaker's
      const wider = { ...rec(p('Job', 2, 8, 10), 'trust-in-god', without(without(without(answer, 'id'), 'passage'), 'theme')), quotes: [...(answer.quotes as string[]), 'He took for himself a potsherd to scrape himself with'] };
      expect(validateRecords([wider], l).errors).toEqual([]);
      expect(run(wider, l, [`${RULE_1_AFFIRMED}: Job 2:10`])).toMatch(/cannot be eligible unless/);
    });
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
    expect(errorsOf([{ ...typology, grade: 'supporting', sources: [{ id: 'torrey', locator: 'Pardon', point: 'Promised' }] }]).join(' ')).toMatch(/name the expositor/);
    expect(errorsOf([{ ...typology, grade: 'supporting' }])).toEqual([]);
  });
  it('a source is refused outside the books it covers', () => {
    expect(errorsOf([{ ...lukeCentral, sources: [{ id: 'kd', locator: '15:20', sentence: 's' }] }]).join(' ')).toMatch(/does not cover Luke/);
    expect(errorsOf([{ ...jer31, sources: [{ id: 'barnes', locator: '31:34', sentence: 's' }] }]).join(' ')).toMatch(/does not cover Jeremiah/);
  });
  it('an expositor\u2019s sentence must be found where the record says it is', () => {
    expect(errorsOf([jer31], lists({ expositionHas: () => false })).join(' ')).toMatch(/not found in its comment/);
    // the lookup is never skipped, least of all for a sentence that shares no word with the theme (it used to be)
    const invented = { ...jer31, sources: [{ id: 'mhc', locator: '31:31', sentence: 'The moon is made of green cheese and nobody minds.' }] };
    expect(errorsOf([invented], lists({ expositionHas: () => false })).join(' ')).toMatch(/not found in its comment/);
    expect(validateRecords([invented], lists(), {}).cautions.map((c) => c.message).join(' ')).toMatch(/shares no word/);
    expect(validateRecords([invented], lists({ expositionHas: null }), {}).notApplicable.map((n) => n.check).join(' ')).toMatch(/expositor/);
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
    const youth = rec(p('1 Timothy', 4, 12, 12), 'youth', { ...without(without(without(john14, 'id'), 'passage'), 'theme'), batch: 'rb-letters-02', quotes: ['Let no man despise your youth'], speakers: ['prophet-or-apostle-teaching'], sources: [{ id: 'mhc', locator: '4:12', sentence: 'Those who are young must take care that their youth be not despised.' }], test_search: 'verses for teenagers', safe_in_distress: undefined });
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
    // and a rejection is not undone by writing the same ground again, or a part of it
    const one = rec(p('Psalms', 137, 9, 9), 'lament', { ...without(without(without(ps137Lament, 'id'), 'passage'), 'theme'), quotes: ['Happy shall he be, who takes and dashes your little ones against the rock.'] });
    expect(errorsOf([cry, one]).join(' ')).toMatch(/already rejected for this theme/);
    // a wider range may be written, but not one that quotes only the rejected ground
    const wider = rec(p('Psalms', 137, 7, 9), 'lament', { ...without(without(without(ps137Lament, 'id'), 'passage'), 'theme'), quotes: ['Happy shall he be, who takes and dashes your little ones against the rock.'] });
    expect(errorsOf([cry, wider]).join(' ')).toMatch(/every word quoted lies in the range already rejected/);
    const whole = validateRecords([cry, ps137Lament], lists());
    expect(whole.cautions.map((c) => c.message).join(' ')).toMatch(/takes in a range already rejected/);
    const beside = rec(p('Psalms', 137, 7, 8), 'lament', { ...without(without(without(ps137Lament, 'id'), 'passage'), 'theme'), quotes: ['he will be happy who repays you'] });
    expect(errorsOf([cry, beside]).join(' ')).toMatch(/already rejected for this theme/);
  });
  it('a wider record over rejected ground is eligible only when the second reader records that the rejection was seen', () => {
    const rejectedPart = rec(p('Luke', 15, 20, 24), 'repentance', { ...without(without(without(lukeCentral, 'id'), 'passage'), 'theme'), quotes: ['ran, fell on his neck, and kissed him'], sources: [{ id: 'torrey', locator: 'Repentance', point: 'Illustrated' }], status: 'rejected' });
    const two = (exceptions?: string[]): Review[] => [
      { record_id: String(lukeCentral.id), role: 'first-reader', grade: 'central' },
      { record_id: String(lukeCentral.id), role: 'second-reader', grade: 'central', ...(exceptions ? { exceptions } : {}) },
    ];
    const l = lists({ results: verdict('matthew-to-john', ['rb-gospels-03']) });
    const run = (exceptions?: string[]): string => errorsOf([rejectedPart, { ...lukeCentral, status: 'eligible' }], l, { reviews: two(exceptions), previous: [rejectedPart, lukeCentral], today: TODAY }).join(' ');
    expect(run()).toMatch(/cannot be eligible until the second reader/);
    expect(run([`${REJECTION_SEEN}: ${String(rejectedPart.id)}`])).toBe('');
  });
  it('the files are one set: a range rejected in one file cannot be written again in another, and each file holds its own book', () => {
    const cry = rec(p('Psalms', 137, 8, 9), 'vengeance', { ...without(without(without(ps137Lament, 'id'), 'passage'), 'theme'), quotes: ['he will be happy who repays you'], status: 'rejected' });
    const again = rec(p('Psalms', 137, 9, 9), 'vengeance', { ...without(without(without(ps137Lament, 'id'), 'passage'), 'theme'), quotes: ['Happy shall he be, who takes and dashes your little ones against the rock.'] });
    const files = new Map<string, Rec[]>([['psalms.jsonl', [cry]], ['psalms-more.jsonl', [again]]]);
    const messages = validateRecordFiles(files, lists()).errors.map((e) => e.message).join(' ');
    expect(messages).toMatch(/already rejected for this theme/);
    expect(messages).toMatch(/is in psalms-more.jsonl; a record is filed in its own book/);
    expect(validateRecordFiles(new Map([['psalms.jsonl', [ps137Lament, ps73Hunger]], ['luke.jsonl', [lukeCentral]], ['pilot/job.jsonl', [job8]]]), lists()).errors).toEqual([]);
    expect(validateRecordFiles(new Map([['luke.jsonl', [ps73Hunger]]]), lists()).errors.map((e) => e.field)).toEqual(['passage']);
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
  const pass = verdict('matthew-to-john', ['rb-gospels-03']);
  // the file as it stood before: the record was proposed, so "eligible" is an allowed change
  const base = { reviews, previous: [lukeCentral], today: TODAY };

  it('a record with a registered batch and no result file validates while proposed or challenged', () => {
    expect(errorsOf([lukeCentral], lists(), base)).toEqual([]);
    expect(errorsOf([{ ...lukeCentral, status: 'challenged' }], lists(), base)).toEqual([]);
  });
  it('and fails if marked eligible', () => {
    expect(errorsOf([eligible], lists(), base).join(' ')).toMatch(/needs the result file of its check batch/);
  });
  it('is eligible once its check batch has passed and both readers have graded it', () => {
    expect(errorsOf([eligible], lists({ results: pass }), base)).toEqual([]);
  });
  it('no record of a failed check batch can be eligible', () => {
    expect(errorsOf([eligible], lists({ results: verdict('matthew-to-john', ['rb-gospels-03'], 'fail') }), base).join(' ')).toMatch(/did not pass/);
  });
  it('a record whose reader batch the result file does not cover cannot be eligible', () => {
    expect(errorsOf([eligible], lists({ results: verdict('matthew-to-john', ['rb-gospels-01']) }), base).join(' ')).toMatch(/does not cover this record\u2019s reader batch/);
  });
  it('the pilot\u2019s result file is refused unless the build is a scratch one', () => {
    const pilot = verdict('pilot', ['rb-pilot-01'], 'pass', true);
    const rec2 = { ...eligible, batch: 'rb-pilot-01' };
    const was = { ...base, previous: [{ ...lukeCentral, batch: 'rb-pilot-01' }] };
    expect(errorsOf([rec2], lists({ results: pilot }), { ...was, build: 'scratch' })).toEqual([]);
    expect(errorsOf([rec2], lists({ results: pilot }), { ...was, build: 'real' }).join(' ')).toMatch(/scratch-only/);
    expect(errorsOf([rec2], lists({ results: pilot }), was).join(' ')).toMatch(/scratch-only/);
  });
  it('the grade is the lower of the two readers\u2019 grades, and doubt drops the record', () => {
    const lower: Review[] = [reviews[0]!, { ...reviews[1]!, grade: 'direct' }];
    expect(errorsOf([lukeCentral], lists(), { ...base, reviews: lower }).join(' ')).toMatch(/lower of the two readers/);
    expect(errorsOf([{ ...lukeCentral, grade: 'direct' }], lists(), { ...base, reviews: lower })).toEqual([]);
    const doubt: Review[] = [reviews[0]!, { ...reviews[1]!, grade: 'doubt' }];
    expect(errorsOf([lukeCentral], lists(), { ...base, reviews: doubt }).join(' ')).toMatch(/doubt drops the record/);
  });
  it('a review grade that is not a grade is an error, never a skipped check', () => {
    for (const g of ['n/a', 'excellent', '']) {
      const odd: Review[] = [{ ...reviews[0]!, grade: 'supporting' }, { ...reviews[1]!, grade: g }];
      expect(fieldsOf([eligible], lists({ results: pass }), { ...base, reviews: odd })).toContain('review');
    }
    expect(fieldsOf([lukeCentral], lists(), { ...base, reviews: [{ ...reviews[0]!, role: 'a friend' }] })).toContain('review');
  });
  it('an outside reader\u2019s upheld objection lowers the record as a second reader\u2019s grade does', () => {
    const outside: Review[] = [...reviews, { ...reviews[1]!, role: 'outside-family', grade: 'supporting' }];
    expect(errorsOf([lukeCentral], lists(), { ...base, reviews: outside }).join('\n')).toMatch(/lowest of the readers/);
  });
  it('a reader who reviewed twice is taken at the lower grade', () => {
    const twice: Review[] = [...reviews, { ...reviews[1]!, grade: 'supporting' }];
    expect(errorsOf([lukeCentral], lists(), { ...base, reviews: twice }).join(' ')).toMatch(/lower of the two readers/);
  });
  it('no record is eligible without the previous version of the file: a rejected record could otherwise return', () => {
    expect(errorsOf([eligible], lists({ results: pass }), { reviews, today: TODAY }).join(' ')).toMatch(/could not be run on it: .*status: allowed transitions/);
    expect(errorsOf([eligible], lists({ results: pass }), { ...base, previous: [{ ...lukeCentral, status: 'rejected' }] }).join(' ')).toMatch(/cannot go from "rejected" to "eligible"/);
  });
  it('a corrected or listed speaker\u2019s words are eligible only with the second reader\u2019s recorded exception', () => {
    const shown = { ...job8, grade: 'direct', sources_consulted: [], test_search: 'seeking god', status: 'eligible' };
    const two = (exceptions?: string[]): Review[] => [
      { record_id: String(job8.id), role: 'first-reader', grade: 'direct' },
      { record_id: String(job8.id), role: 'second-reader', grade: 'direct', ...(exceptions ? { exceptions } : {}) },
    ];
    const l = lists({ results: verdict('job-proverbs-ecclesiastes-song', ['rb-wisdom-01']) });
    const was = { previous: [{ ...shown, status: 'proposed' }], today: TODAY };
    expect(errorsOf([shown], l, { ...was, reviews: two() }).join(' ')).toMatch(/cannot be eligible unless the second reader/);
    expect(errorsOf([{ ...shown, scripture_treats_words_as: 'affirmed' }], l, { ...was, reviews: two() }).join(' ')).toMatch(/cannot be eligible unless the second reader/);
    expect(errorsOf([shown], l, { ...was, reviews: two([RULE_1_EXCEPTION]) })).toEqual([]);
  });
  it('supporting is never eligible', () => {
    expect(errorsOf([{ ...ps73Hunger, status: 'eligible' }], lists({ results: verdict('psalms', ['rb-psalms-07']) }), { reviews: [], previous: [ps73Hunger] }).join(' ')).toMatch(/supporting is never eligible/);
  });
});

describe('reading records: a check that cannot run says so, and never passes', () => {
  // the lists as they stood before any list file was built: no cards, no speakers, no disputed passages, no questions, no names
  const today: Lists = {
    ...real,
    themes: new Map([...real.themes].map(([id, t]) => [id, { ...t, card: null }])),
    subjects: null,
    disputed: null,
    questions: null,
    heldQuestions: null,
    names: null,
    heldNames: null,
    torreyThemes: null,
    speakers: null,
    guards: null,
    readerBatches: lists().readerBatches,
  };
  const plain = { ...without(without(without(without(lukeCentral, 'names'), 'answers_question'), 'safe_in_distress'), 'web_witness') };

  it('reports each unrun check with its reason', () => {
    const report = validateRecords([plain], today);
    expect(report.errors).toEqual([]);
    const checks = report.notApplicable.map((n) => n.check);
    expect(checks).toEqual(
      expect.arrayContaining([
        'theme: the card accepts connections',
        'speakers: matches speakers.yaml for that range',
        'guards: the readers are told when the range takes in a barred passage',
        'disputed_question: required when the range overlaps a disputed or held passage',
        'safe_in_distress: required when the card has crisis: true',
        'sources: the Torrey heading\u2019s own point is the theme\u2019s',
        'test_search: qualifies for the theme\u2019s section on the test database',
        'grade: the lower of the two readers\u2019 grades',
        'status: allowed transitions',
      ]),
    );
    for (const n of report.notApplicable) expect(n.reason.length).toBeGreaterThan(10);
  });
  it('an eligible record fails while any check on it could not be run', () => {
    expect(errorsOf([{ ...plain, status: 'eligible' }], { ...today, results: verdict('matthew-to-john', ['rb-gospels-03']) }).join(' ')).toMatch(/cannot be eligible while \d+ check\(s\) could not be run/);
  });
  it('a proposed name, a question and a test search cannot be accepted before the lists that hold the holds exist', () => {
    // each of the three could name a subject on hold; with no list it must be reported, never let through (PC-5)
    const run = (change: Rec, l: Lists = today): string[] => validateRecords([{ ...plain, ...change }], l).notApplicable.map((n) => n.check);
    expect(run({ names: [{ name: 'olivet discourse', proposed: true }] })).toContain('names: a proposed name is not a name of a subject on hold');
    expect(run({ answers_question: 'end-times.signs-and-dates' })).toContain('answers_question: an id from questions.yaml');
    expect(run({ answers_question: 'walk.repentance' }, { ...today, questions: new Map([['walk.repentance', ['how do i repent']]]) })).toContain('answers_question: not a question on hold');
    expect(run({})).toContain('test_search: not a wording of a question on hold');
  });
  it('a test search on hold is refused even where the theme owns the wording', () => {
    const own = real.themes.get('repentance')!.wordings[0]!;
    const l = lists({ questions: new Map([['end-times.rapture', [own]], ['walk.repentance', ['how do i repent']]]), heldQuestions: new Set(['end-times.rapture']) });
    const r = { ...lukeCentral, answers_question: 'walk.repentance', test_search: own };
    expect(errorsOf([r], l).join(' ')).toMatch(/a wording of end-times\.rapture, a question on hold/);
    expect(errorsOf([r], { ...l, heldQuestions: new Set() }).join(' ')).not.toMatch(/question on hold/);
  });
  it('a named speaker cannot be accepted before speakers.yaml exists', () => {
    expect(fieldsOf([job8], today)).toContain('speakers');
  });
  it('a label cannot be accepted before the list of disputed subjects exists', () => {
    expect(fieldsOf([rom9], today)).toContain('disputed_question');
  });
});

describe('the real lists: themes.yaml and disputed-passages.yaml', () => {
  const withReal = lists({ themes: real.themes, subjects: real.subjects, disputed: real.disputed });
  const bare = without(without(without(rom9Mercy, 'disputed_question'), 'side'), 'released_by');

  it('every listed theme has its card, and a card may name more than one subject', () => {
    expect(real.themes.size).toBe(295);
    for (const t of real.themes.values()) expect(t.card).not.toBeNull();
    expect(real.themes.get('legalism')?.card?.acceptsConnections).toBe(false);
    expect(real.themes.get('baptism')?.card?.disputedSubjects).toEqual(['baptism-mode-or-subjects', 'baptism-and-salvation']);
    // a theme that IS a held subject carries it; a theme with a held subject only nearby does not (it is held by passage)
    expect(real.themes.get('election-and-predestination')?.card?.disputedSubjects).toEqual(['election', 'held:free-will']);
    expect(real.themes.get('image-of-god')?.card?.disputedSubjects).toEqual(['capital-punishment']);
    expect(real.themes.get('sexual-purity')?.card?.disputedSubjects).toBeUndefined();
  });
  it('there are 25 subjects, five on hold, and a subject on hold names no reading', () => {
    const subjects = [...(real.subjects ?? new Map()).values()];
    expect(subjects.length).toBe(25);
    const held = subjects.filter((s) => s.onHold);
    expect(held.map((s) => s.id).sort()).toEqual(['held:abortion', 'held:end-times', 'held:free-will', 'held:gender-identity', 'held:sexual-ethics']);
    for (const s of held) expect(s.readings).toEqual([]);
    for (const s of subjects.filter((x) => !x.onHold)) expect(s.readings.length).toBeGreaterThanOrEqual(2);
  });
  it('every reading has a range, every held range is hold-only, and a list of sides is one range a side', () => {
    const ranges = real.disputed ?? [];
    for (const s of (real.subjects ?? new Map()).values()) {
      const mine = ranges.filter((d) => d.subject === s.id);
      expect(mine.length).toBeGreaterThan(0);
      if (s.onHold) for (const d of mine) expect(d.side).toBe('hold-only');
      for (const r of s.readings) expect(mine.some((d) => d.side === r || d.side === 'both')).toBe(true);
    }
    const acts2 = ranges.filter((d) => d.subject === 'baptism-mode-or-subjects' && d.passage.book === 'Acts' && d.passage.from.chapter === 2 && d.passage.from.verse === 38);
    expect(acts2.map((d) => d.side).sort()).toEqual(['believers-and-their-children', 'believers-only']);
    expect(ranges.some((d) => d.subject === 'held:gender-identity' && d.passage.book === 'Genesis' && d.passage.from.chapter === 1 && d.passage.from.verse === 27)).toBe(true);
  });
  it('Romans 9:14-18 under mercy needs the label, and is held because the passage is also a held one', () => {
    expect(fieldsOf([{ ...bare, status: 'held' }], withReal)).toContain('disputed_question');
    const labelled = { ...bare, disputed_question: 'election', side: 'unconditional-election' };
    expect(errorsOf([{ ...labelled, status: 'proposed' }], withReal).join(' ')).toMatch(/held/);
    const fields = fieldsOf([{ ...labelled, status: 'held' }], withReal);
    for (const f of ['disputed_question', 'side', 'status']) expect(fields).not.toContain(f);
  });
  it('a side borrowed from another subject is refused, and a held subject takes no side', () => {
    expect(fieldsOf([{ ...bare, disputed_question: 'election', side: 'continuity', status: 'held' }], withReal)).toContain('side');
    expect(fieldsOf([{ ...bare, disputed_question: 'held:free-will', side: 'unconditional-election', status: 'held' }], withReal)).toContain('side');
  });
  const on = (passage: Passage, theme: string, rest: Rec): Rec => ({ ...bare, passage, theme, id: recordId(passage, theme), ...rest });
  const holdErrors = (r: Rec): string => errorsOf([r], withReal).filter((e) => /on hold|held|disputed|label/.test(e)).join(' | ');
  it('where a passage is listed under a disputed subject and a held one, the label is the disputed subject', () => {
    // Romans 9:14-18 is under election (disputed) and held:free-will (held)
    const heldLabel = { ...bare, disputed_question: 'held:free-will', side: 'not-cited-for-a-side', status: 'held' };
    expect(errorsOf([heldLabel], withReal).join(' ')).toMatch(/the label is the disputed subject \(election\)/);
    expect(holdErrors({ ...bare, disputed_question: 'election', side: 'not-cited-for-a-side', status: 'held' })).toBe('');
    // Jeremiah 1:5 is under a held subject only: the held label is the only one there is
    const jer = on(p('Jeremiah', 1, 5, 5), 'mercy', { disputed_question: 'held:abortion', side: 'not-cited-for-a-side', status: 'held' });
    expect(holdErrors(jer)).toBe('');
    expect(holdErrors({ ...jer, status: 'proposed' })).toMatch(/on hold/);
  });
  it('a passage listed under a held subject only keeps the held label, whatever the theme\u2019s card names', () => {
    // the image-of-god card names capital-punishment; Psalm 139:13-16 is listed under held:abortion and nothing else
    expect(real.themes.get('image-of-god')?.card?.disputedSubjects).toEqual(['capital-punishment']);
    const womb = on(p('Psalms', 139, 13, 16), 'image-of-god', { disputed_question: 'held:abortion', side: 'not-cited-for-a-side', status: 'held' });
    expect(holdErrors(womb)).toBe('');
    expect(holdErrors({ ...womb, status: 'proposed' })).toMatch(/on hold/);
    // a held label that comes from the card alone gives way to the card's disputed subject
    const fromCard = on(p('Psalms', 34, 18, 18), 'election-and-predestination', { disputed_question: 'held:free-will', side: 'not-cited-for-a-side', status: 'held' });
    expect(errorsOf([fromCard], withReal).join(' ')).toMatch(/the label is the disputed subject \(election\)/);
    expect(holdErrors({ ...fromCard, disputed_question: 'election' })).toBe('');
  });
  it('a record that takes a side on election is held on any passage; one that takes none is held only on a held passage', () => {
    expect(real.subjects?.get('election')?.sideHeldWith).toBe('held:free-will');
    // 2 Peter 3:9 is an election passage that is NOT on the held list
    const peter = p('2 Peter', 3, 9, 9);
    expect((real.disputed ?? []).some((d) => d.subject === 'held:free-will' && d.passage.book === '2 Peter')).toBe(false);
    for (const side of ['conditional-election', 'unconditional-election']) {
      expect(holdErrors(on(peter, 'mercy', { disputed_question: 'election', side, status: 'proposed' }))).toMatch(/on hold/);
      expect(holdErrors(on(peter, 'mercy', { disputed_question: 'election', side, status: 'held' }))).toBe('');
    }
    expect(holdErrors(on(peter, 'mercy', { disputed_question: 'election', side: 'not-cited-for-a-side', status: 'proposed' }))).toBe('');
    // a release is written only on a record that is held: with a side it may carry one, with none it may not
    const release = { who: 'jesse', date: '2027-01-02', citation: 'pull request 90' };
    expect(errorsOf([on(peter, 'mercy', { disputed_question: 'election', side: 'not-cited-for-a-side', status: 'proposed', released_by: release })], withReal, { today: TODAY }).join(' ')).toMatch(/only on a record that touches a subject on hold/);
    expect(errorsOf([on(peter, 'mercy', { disputed_question: 'election', side: 'conditional-election', status: 'proposed', released_by: release })], withReal, { today: TODAY }).join(' ')).not.toMatch(/only on a record that touches/);
    // the same rule on the other reading's chief text, which is no longer held by passage
    const john = p('John', 6, 37, 37);
    expect((real.disputed ?? []).some((d) => d.subject === 'held:free-will' && d.passage.book === 'John' && d.passage.from.chapter === 6 && d.passage.from.verse === 37)).toBe(false);
    expect(holdErrors(on(john, 'mercy', { disputed_question: 'election', side: 'unconditional-election', status: 'proposed' }))).toMatch(/on hold/);
    expect(holdErrors(on(john, 'mercy', { disputed_question: 'election', side: 'not-cited-for-a-side', status: 'proposed' }))).toBe('');
    expect(holdErrors(on(john, 'mercy', { disputed_question: 'perseverance', side: 'kept-to-the-end', status: 'proposed' }))).toBe('');
    // and a passage that IS on the held list is held even with no side taken
    expect(holdErrors(on(p('John', 6, 44, 44), 'mercy', { disputed_question: 'election', side: 'not-cited-for-a-side', status: 'proposed' }))).toMatch(/on hold/);
  });
  it('a held subject that is only near a theme holds nothing: a parent who has lost a baby is not frozen out', () => {
    expect(real.themes.get('pregnancy-and-child-loss')?.card?.disputedSubjects).toBeUndefined();
    expect(holdErrors(on(p('Psalms', 34, 18, 18), 'pregnancy-and-child-loss', { status: 'proposed' }))).toBe('');
    // the held passage itself is still held, under this theme as under any other
    expect(holdErrors(on(p('Psalms', 139, 13, 16), 'pregnancy-and-child-loss', { status: 'proposed' }))).toMatch(/held:abortion/);
  });
  it('names.yaml: a listed name is accepted, an unlisted one refused, and a held name is neither used nor proposed', () => {
    expect(real.names?.size).toBeGreaterThan(400);
    expect(real.names?.has('prodigal son')).toBe(true);
    expect(real.names?.has('lost son')).toBe(true);
    expect(real.names?.has('olivet discourse')).toBe(false);
    expect(real.heldNames?.has('olivet discourse')).toBe(true);
    expect(real.heldNames?.has('144000')).toBe(true);
    const withNames = lists({ names: real.names, heldNames: real.heldNames });
    for (const name of ['the olivet discourse', 'rapture of the church', 'The Mark of the Beast', '144,000', 'the 144,000', '144 000', 'Mark of the Beast.', 'mark-of-the-beast', '\u201cThe Rapture\u201d', 'rapture?', 'Anti-Christ', 'anti christ', 'the  second\u00a0coming']) expect(errorsOf([{ ...lukeCentral, names: [{ name, proposed: true }] }], withNames).join(' ')).toMatch(/a name of a subject on hold/);
    for (const name of ['the running father', 'enraptured by love', 'the 1000 loaves']) expect(errorsOf([{ ...lukeCentral, names: [{ name, proposed: true }] }], withNames)).toEqual([]);
    for (const name of ['The Running Father', 'the running-father', ' the running father']) expect(errorsOf([{ ...lukeCentral, names: [{ name, proposed: true }] }], withNames).join(' ')).toMatch(/not plain lower case/);
    const named = (names: unknown[]): string => errorsOf([{ ...lukeCentral, names }], withNames).filter((e) => e.startsWith('names')).join(' | ');
    expect(named(['prodigal son', 'lost son'])).toBe('');
    expect(named(['the wasteful boy'])).toMatch(/is not in names.yaml/);
    expect(named([{ name: 'the wasteful boy', proposed: true }])).toBe('');
    expect(named(['olivet discourse'])).toMatch(/a subject on hold/);
    expect(named([{ name: 'mark of the beast', proposed: true }])).toMatch(/a subject on hold/);
    expect(named([{ name: 'Mark of the Beast', proposed: true }])).toMatch(/a subject on hold/);
  });
  it('questions.yaml: a listed wording may test and a listed question may be answered, but never one on hold', () => {
    expect(real.questions?.size).toBeGreaterThan(150);
    expect(real.questions?.get('family.family-life')).toContain('returning home');
    // the added wordings the plan names stand beside the sorted topics
    expect(real.questions?.get('god.assurance')).toContain('once saved always saved');
    expect(real.questions?.get('church.baptism')).toContain('infant baptism');
    // on hold by its own subject, and waiting with its family; the crisis question beside them is not on hold
    expect(real.heldQuestions?.has('sex.same-sex')).toBe(true);
    expect(real.heldQuestions?.has('end-times.signs-and-dates')).toBe(true);
    expect(real.heldQuestions?.has('family.abortion')).toBe(true);
    expect(real.heldQuestions?.has('god.election-and-free-will')).toBe(true);
    expect(real.heldQuestions?.has('sex.adultery')).toBe(true);
    expect(real.heldQuestions?.has('hardship.sexual-violence')).toBe(false);
    expect(real.heldQuestions?.has('death.suicide')).toBe(false);
    const withQuestions = lists({ questions: real.questions, heldQuestions: real.heldQuestions });
    const of = (field: string, over: Rec): string => errorsOf([{ ...lukeCentral, ...over }], withQuestions).filter((e) => e.startsWith(field)).join(' | ');
    expect(of('test_search', { test_search: 'returning home' })).toBe('');
    expect(of('test_search', { test_search: 'Returning  Home' })).toBe('');
    expect(of('test_search', { test_search: 'a search nobody listed' })).toMatch(/own wordings or a wording in questions.yaml/);
    expect(of('test_search', { test_search: 'homosexuality' })).toMatch(/sex\.same-sex, a question on hold/);
    expect(of('test_search', { test_search: 'end times' })).toMatch(/a question on hold/);
    expect(of('test_search', { test_search: 'adultery' })).toMatch(/sex\.adultery, a question on hold/);
    expect(of('answers_question', { answers_question: 'family.family-life' })).toBe('');
    expect(of('answers_question', { answers_question: 'hardship.sexual-violence' })).toBe('');
    expect(of('answers_question', { answers_question: 'family.no-such-question' })).toMatch(/is not a question id/);
    expect(of('answers_question', { answers_question: 'sex.same-sex' })).toMatch(/a question on hold/);
    expect(of('answers_question', { answers_question: 'sex.adultery' })).toMatch(/a question on hold/);
    expect(of('answers_question', { answers_question: 'family.abortion' })).toMatch(/a question on hold/);
    // a theme's own wording is still a test search, whatever the questions list holds
    expect(of('test_search', { test_search: 'repentance' })).toBe('');
  });
  it('questions.yaml is refused when it would mislead: an id twice, no wording, a wording under two questions, a hold that names nothing', () => {
    const subjects = new Map([
      ['held:end-times', { id: 'held:end-times', onHold: true, readings: [] }],
      ['alcohol', { id: 'alcohol', onHold: false, readings: ['a', 'b'] }],
    ]);
    const q = (over: Record<string, unknown> = {}): Record<string, unknown> => ({ id: 'walk.prayer', samples: ['how to pray'], ...over });
    const read = (questions: unknown[]): unknown => readQuestions({ questions } as QuestionsDoc, subjects);
    expect(readQuestions({ questions: [q(), q({ id: 'walk.fasting', samples: ['fasting'], also: [{ wording: 'when to fast', from: 'x' }], held: 'held:end-times' })] } as QuestionsDoc, subjects)).toEqual({
      questions: new Map([['walk.prayer', ['how to pray']], ['walk.fasting', ['fasting', 'when to fast']]]),
      held: new Set(['walk.fasting']),
    });
    expect(readQuestions({ questions: [q({ waits_on: 'held:end-times' })] } as QuestionsDoc, subjects).held.has('walk.prayer')).toBe(true);
    expect(() => read([])).toThrow(/no questions/);
    expect(() => read([q(), q()])).toThrow(/given twice/);
    expect(() => read([q({ id: 'Prayer' })])).toThrow(/not a question id/);
    expect(() => read([q({ samples: [] })])).toThrow(/has no wording/);
    expect(() => read([q({ samples: ['How to pray'] })])).toThrow(/not plain lower case/);
    expect(() => read([q(), q({ id: 'walk.fasting' })])).toThrow(/stands under walk.prayer and walk.fasting/);
    expect(() => read([q({ held: 'alcohol' })])).toThrow(/not a subject on hold/);
    expect(() => read([q({ held: 'held:nothing' })])).toThrow(/not a subject on hold/);
    expect(() => read([q({ waits_on: 'alcohol' })])).toThrow(/not a subject on hold/);
    expect(() => read([q({ held: true })])).toThrow(/must name a subject on hold/);
  });
  it('torrey-headings.yaml: every heading is there, and a heading is a witness only for a theme it speaks to', () => {
    expect(real.torreyThemes?.size).toBe(new Set((real.torrey ?? []).map((t) => t.heading)).size);
    expect(real.torreyThemes?.get('Mercy of God, The')?.has('mercy')).toBe(true);
    // the plan's own example: Torrey files Psalm 137:8 under "Jews, The", and that is no witness for vengeance
    expect(real.torreyThemes?.get('Jews, The')?.has('vengeance')).toBe(false);
    // a list (T2) speaks to no theme, and no closed theme is ever listed (T3)
    expect(real.torreyThemes?.get('Parables of Christ')?.size).toBe(0);
    for (const [, themes] of real.torreyThemes ?? []) for (const t of themes) expect(real.themes.get(t)?.card?.acceptsConnections).toBe(true);
    const withTable = lists({ torreyThemes: real.torreyThemes });
    const witness = (r: Rec): string => errorsOf([r], withTable).filter((e) => /no witness/.test(e)).join(' | ');
    expect(witness(lukeCentral)).toBe('');
    expect(witness({ ...lukeCentral, sources: [{ id: 'torrey', locator: 'Parables of Christ', point: 'Prodigal son' }] })).toMatch(/is no witness for it/);
    // without the table the check is reported as not run, never as passed
    expect(validateRecords([lukeCentral], lists({ torreyThemes: null })).notApplicable.map((n) => n.check).join(' ')).toMatch(/Torrey heading/);
  });
  it('a Torrey source gives his point under the heading, and the point must be one he files the verse under', () => {
    const src = (r: Rec): string => errorsOf([r]).filter((e) => e.startsWith('sources')).join(' | ');
    expect(src(lukeCentral)).toBe('');
    // no point: refused, and the message lists the points Torrey has there, so the reader chooses knowingly
    expect(src({ ...lukeCentral, sources: [{ id: 'torrey', locator: 'Repentance' }] })).toMatch(/gives his point under the heading as well, one of: .*The Prodigal Son\./);
    // a point of the heading that he does not file this passage under
    expect(src({ ...lukeCentral, sources: [{ id: 'torrey', locator: 'Repentance', point: 'Commanded to all by God' }] })).toMatch(/files no verse of this range under "Repentance" at the point/);
    // Job 8:5-6 stands under "Seeking God" at "Prosperity.": the record must say so, and the second reader sees it
    expect((real.torrey ?? []).some((t) => t.heading === 'Seeking God' && t.point === 'Prosperity.' && t.book === 'Job' && t.chapter === 8)).toBe(true);
    // TH-30: every other point of the heading that touches the range is stated, so 'Prosperity.' cannot be left unsaid
    const job = (source: Rec): string => errorsOf([{ ...job8, sources: [{ id: 'torrey', locator: 'Seeking God', ...source }] }]).filter((e) => e.startsWith('sources')).join(' | ');
    expect(job({ point: 'By prayer', other_points: ['Early in.', 'Prosperity.'] })).toBe('');
    expect(job({ point: 'By prayer' })).toMatch(/must state them in other_points: Early in\. \| Prosperity\./);
    expect(job({ point: 'By prayer', other_points: ['Early in.'] })).toMatch(/must state them in other_points: Prosperity\./);
    expect(job({ point: 'By prayer', other_points: ['Early in.', 'Prosperity.', 'Commanded'] })).toMatch(/files no verse of this range under "Seeking God" at: Commanded/);
    expect(job({ point: 'By prayer', other_points: ['By prayer', 'Early in.', 'Prosperity.'] })).toMatch(/repeats a point/);
    expect(job({ point: 'By prayer', other_points: ['Early in.', 'Prosperity.', 'Prosperity.'] })).toMatch(/repeats a point/);
    // where there are none the field is left out, and an empty list is refused
    expect(src({ ...jer31, sources: [{ id: 'torrey', locator: 'Pardon', point: 'Promised', other_points: [] }, { id: 'kd', locator: '31:34', sentence: 'The forgiveness of sins is the foundation of the new covenant.' }] })).toMatch(/left out when there are none/);
    // only Torrey carries a point
    expect(src({ ...jer31, sources: [{ id: 'kd', locator: '31:34', sentence: 'The forgiveness of sins is the foundation of the new covenant.', point: 'Promised' }] })).toMatch(/only a Torrey source carries a point/);
    expect(src({ ...jer31, sources: [{ id: 'torrey', locator: 'Pardon', point: 'Promised' }, { id: 'kd', locator: '31:34', sentence: 'The forgiveness of sins is the foundation of the new covenant.', other_points: ['Promised'] }] })).toMatch(/only a Torrey source carries a point/);
  });
  it('speakers.yaml: a listed speaker is named and treated as the list says, and the answer beside him is affirmed', () => {
    const rows = real.speakers ?? [];
    expect(rows.length).toBeGreaterThan(150);
    const at = (book: string, c: number, v: number): SpeakerRange | undefined => rows.find((x) => overlaps1(x.passage, p(book, c, v, v)));
    expect(at('Job', 8, 5)).toMatchObject({ speaker: 'bildad', treatedAs: 'corrected' });
    expect(at('Job', 5, 13)).toMatchObject({ speaker: 'eliphaz', treatedAs: 'affirmed' });
    expect(at('Job', 34, 10)).toMatchObject({ speaker: 'elihu', treatedAs: 'not-judged' });
    expect(at('Matthew', 4, 6)).toMatchObject({ speaker: 'adversary', treatedAs: 'corrected' });
    expect(at('Matthew', 4, 7)).toMatchObject({ speaker: 'christ', treatedAs: 'affirmed' });
    expect(at('John', 11, 50)).toMatchObject({ speaker: 'caiaphas', treatedAs: 'affirmed' });
    expect(at('John', 11, 49)).toBeUndefined();
    // no verse of the adversary or an unclean spirit is affirmed anywhere, and God and Christ are never anything else
    for (const x of rows) {
      if (x.speaker === 'adversary' || x.speaker === 'unclean-spirit') expect(x.treatedAs).not.toBe('affirmed');
      if (x.speaker === 'god' || x.speaker === 'christ') expect(x.treatedAs).toBe('affirmed');
    }
    const withSpeakers = lists({ speakers: rows });
    const about = (r: Rec, field: string): string => errorsOf([r], withSpeakers).filter((e) => e.startsWith(field)).join(' | ');
    // Bildad, from the real list: named and corrected passes; called a faithful person, or affirmed, is refused
    expect(about(job8, 'speakers')).toBe('');
    expect(about({ ...job8, speakers: ['faithful-person'] }, 'speakers')).toMatch(/gives "bildad" as the speaker of quoted words/);
    expect(about({ ...job8, scripture_treats_words_as: 'affirmed' }, 'scripture_treats_words_as')).toMatch(/records the words of "bildad" here as corrected/);
    // the four treatments in the real list: the unclean spirits and the opponents are capped, and only Elihu and Hosea 6 are not-judged
    expect(at('Mark', 1, 24)).toMatchObject({ speaker: 'unclean-spirit', treatedAs: 'doubtful' });
    expect(at('Matthew', 27, 25)).toMatchObject({ treatedAs: 'doubtful' });
    expect([...new Set(rows.filter((x) => x.treatedAs === 'not-judged').map((x) => x.speaker))].sort()).toEqual(['elihu', 'the-people']);
    // Jephthah's vow, his blame of his daughter and her consent are capped: never a pattern of a good child (the critic's SP-12)
    for (const n of [31, 35, 36]) expect(at('Judges', 11, n)).toMatchObject({ treatedAs: 'doubtful' });
    // Christ's own words beside a capped verse have their affirmed row, and the healed man's good witness is not capped
    expect(at('Mark', 2, 5)).toMatchObject({ speaker: 'christ', treatedAs: 'affirmed' });
    expect(at('John', 10, 30)).toMatchObject({ speaker: 'christ', treatedAs: 'affirmed' });
    expect(at('John', 9, 31)).toMatchObject({ treatedAs: 'doubtful' });
    expect(at('John', 9, 33)).toBeUndefined();
    for (const x of rows) if (['adversary', 'unclean-spirit', 'opponent'].includes(x.speaker)) expect(['corrected', 'doubtful']).toContain(x.treatedAs);
    // a verse wholly the king's boast is not inside an affirmed row (the critic's finding)
    expect(at('2 Kings', 19, 24)).toMatchObject({ speaker: 'sennacherib', treatedAs: 'corrected' });
    expect(at('Luke', 7, 49)).toBeUndefined();
    expect(at('John', 9, 40)).toBeUndefined();
    // "The LORD has forsaken me" (Isaiah 49:14) is Zion's and corrected; a shown record over it is cautioned, and one on the answer alone is not
    const zion = { ...without(without(without(john14, 'id'), 'passage'), 'theme'), batch: 'rb-isaiah-02', sources: [], grade: 'supporting', speakers: ['zion', 'god'], scripture_treats_words_as: 'corrected', quotes: ['The LORD has forsaken me', 'I will not forget you'] };
    const both = rec(p('Isaiah', 49, 14, 16), 'god-of-all-comfort', zion);
    expect(about(both, 'speakers')).toBe('');
    expect(about({ ...both, speakers: ['faithful-person', 'god'] }, 'speakers')).toMatch(/gives "zion" as the speaker of quoted words/);
    const shown = validateRecords([{ ...both, grade: 'direct' }], withSpeakers);
    expect(shown.cautions.map((c) => c.message).join(' ')).toMatch(/corrected, opposing or listed speaker/);
    const answer = rec(p('Isaiah', 49, 15, 16), 'god-of-all-comfort', { ...zion, grade: 'direct', speakers: ['god'], scripture_treats_words_as: 'affirmed', quotes: ['I will not forget you'] });
    expect(validateRecords([answer], withSpeakers).cautions.map((c) => c.message).join(' ')).not.toMatch(/listed speaker/);
  });
  describe('a list that is present and wrong stops the run', () => {
    const subjects = new Map([
      ['alcohol', { id: 'alcohol', onHold: false, readings: ['moderation', 'abstinence'] }],
      ['sabbath', { id: 'sabbath', onHold: false, readings: ['a', 'b', 'c'] }],
      ['held:abortion', { id: 'held:abortion', onHold: true, readings: [] }],
    ]);
    const hasVerse = (book: string, chapter: number, verse: number): boolean => real.verseText(book, chapter, verse) !== undefined;
    const good = (): DisputedDoc => ({
      subjects: [
        { id: 'alcohol', ranges: [{ ref: 'Proverbs 20:1', side: 'abstinence' }, { ref: 'John 2:1-11', side: 'moderation' }] },
        { id: 'sabbath', ranges: [{ ref: 'Genesis 1:31-2:3', side: ['a', 'b'] }, { ref: 'Acts 20:7', side: 'c' }] },
        { id: 'held:abortion', ranges: [{ ref: 'Psalms 139:13-16', side: 'hold-only' }] },
      ],
    });
    const read = (doc: DisputedDoc): unknown => readDisputed(doc, subjects, real.books, hasVerse);
    const change = (f: (d: DisputedDoc) => void): DisputedDoc => {
      const d = good();
      f(d);
      return d;
    };
    it.each([
      ['the adversary affirmed', { range: 'Matthew 4:6', speaker: 'adversary', scripture_treats_words_as: 'affirmed' }, /the words of adversary are never affirmed/],
      ['an unclean spirit affirmed', { range: 'Mark 1:24', speaker: 'unclean-spirit', scripture_treats_words_as: 'affirmed' }, /the words of unclean-spirit are never affirmed/],
      ['an unclean spirit in the class that needs no exception', { range: 'Mark 1:24', speaker: 'unclean-spirit', scripture_treats_words_as: 'not-judged' }, /the words of unclean-spirit are never not-judged/],
      ['an opponent in the class that needs no exception', { range: 'John 10:33', speaker: 'opponent', scripture_treats_words_as: 'not-judged' }, /the words of opponent are never not-judged/],
      ['a treatment that is not one of the four', { range: 'Job 8:1-22', speaker: 'bildad', scripture_treats_words_as: 'wrong' }, /does not say how the text treats these words/],
      ['Christ corrected', { range: 'Matthew 4:7', speaker: 'christ', scripture_treats_words_as: 'corrected' }, /the words of christ are affirmed/],
      ['a row that does not say how the words are treated', { range: 'Job 8:1-22', speaker: 'bildad' }, /does not say how the text treats these words/],
      ['a speaker in capitals', { range: 'Job 8:1-22', speaker: 'Bildad', scripture_treats_words_as: 'corrected' }, /not a lower-case name/],
      ['the narrator as a row', { range: 'Job 8:1', speaker: 'narrator', scripture_treats_words_as: 'affirmed' }, /the narrator needs no row/],
      ['a verse that is not in the text', { range: 'Job 8:1-23', speaker: 'bildad', scripture_treats_words_as: 'corrected' }, /Job 8:23 is not in the text/],
      ['a row with no range', { speaker: 'bildad', scripture_treats_words_as: 'corrected' }, /has no range/],
    ])('speakers.yaml: %s', (_name, row, message) => {
      expect(() => readSpeakers({ speakers: [row] }, real.books, hasVerse, (b, c) => real.lastVerse(b, c) ?? 0)).toThrow(message);
    });
    it('speakers.yaml: a verse cannot stand in two rows, also across a chapter break', () => {
      const two = [{ range: 'Job 36:1-37:24', speaker: 'elihu', scripture_treats_words_as: 'not-judged' }, { range: 'Job 37:5', speaker: 'elihu', scripture_treats_words_as: 'not-judged' }];
      expect(() => readSpeakers({ speakers: two }, real.books, hasVerse, (b, c) => real.lastVerse(b, c) ?? 0)).toThrow(/Job 37:5 is in two rows/);
      expect(readSpeakers({ speakers: [two[0]!] }, real.books, hasVerse, (b, c) => real.lastVerse(b, c) ?? 0).length).toBe(1);
    });
    it('reads a good list, one range for each side of a list, across a chapter break', () => {
      const ranges = readDisputed(good(), subjects, real.books, hasVerse);
      expect(ranges.length).toBe(6);
      expect(ranges.find((d) => d.side === 'a')?.passage).toEqual({ book: 'Genesis', from: { chapter: 1, verse: 31 }, to: { chapter: 2, verse: 3 } });
    });
    it.each([
      ['a side that is not a reading', (d: DisputedDoc) => (d.subjects[0]!.ranges![0]!.side = 'teetotal'), /side teetotal is not allowed/],
      ['both on a subject with three readings', (d: DisputedDoc) => (d.subjects[1]!.ranges![1]!.side = 'both'), /side both is not allowed/],
      ['hold-only on a disputed subject', (d: DisputedDoc) => (d.subjects[0]!.ranges![0]!.side = 'hold-only'), /side hold-only is not allowed/],
      ['a reading on a held subject', (d: DisputedDoc) => (d.subjects[2]!.ranges![0]!.side = 'moderation'), /side moderation is not allowed/],
      ['a reading with no range', (d: DisputedDoc) => d.subjects[0]!.ranges!.pop(), /alcohol: the reading moderation has no range/],
      ['a held subject with no range', (d: DisputedDoc) => (d.subjects[2]!.ranges = []), /held:abortion has no range/],
      ['a subject that is not listed', (d: DisputedDoc) => (d.subjects[0]!.id = 'wine'), /wine is not in themes.yaml/],
      ['a verse that is not in the text', (d: DisputedDoc) => (d.subjects[0]!.ranges![0]!.ref = 'Proverbs 20:99'), /Proverbs 20:99 is not in the text/],
      ['a verse this text leaves out, at the end of a range', (d: DisputedDoc) => (d.subjects[0]!.ranges![0]!.ref = 'Acts 8:36-37'), /Acts 8:37 is not in the text/],
      ['a book that does not exist', (d: DisputedDoc) => (d.subjects[0]!.ranges![0]!.ref = 'Psalm 20:1'), /Psalm is not a book/],
      ['a range that ends before it begins', (d: DisputedDoc) => (d.subjects[0]!.ranges![0]!.ref = 'Proverbs 20:5-1'), /ends before it begins/],
      ['a reference that cannot be read', (d: DisputedDoc) => (d.subjects[0]!.ranges![0]!.ref = 'Proverbs 20'), /cannot read the reference/],
    ])('%s', (_name, f, message) => {
      expect(() => read(change(f))).toThrow(message);
    });
  });
  it('a subject the passage is not listed under is refused', () => {
    expect(fieldsOf([{ ...bare, disputed_question: 'tithing', side: 'free-giving', status: 'held' }], withReal)).toContain('disputed_question');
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
  it('fails if a candidate is ruled on twice, or by a record that is not this chapter\u2019s or does not take in the verse', () => {
    expect(check({ ...line, rulings: [...line.rulings, { candidate: { kind: 'theme', theme: 'mercy' }, ruling: 'excluded', reason: 'the card rules it out' }] }).join(' ')).toMatch(/"mercy" is ruled on twice/);
    const elsewhere = 'luke/3.3-3.14/repentance';
    const c = ctx({ recordIds: new Set([...ids, elsewhere]) });
    expect(check({ ...line, rulings: line.rulings.map((g) => (g.candidate.theme === 'repentance' ? { ...g, record: elsewhere } : g)) }, c).join(' ')).toMatch(/not one of this chapter\u2019s records/);
    expect(check({ ...line, rulings: line.rulings.map((g) => (g.candidate.heading === 'Music' ? { candidate: g.candidate, ruling: 'record', record: 'luke/15.1-15.10/repentance' } : g)), records: [...ids, 'luke/15.1-15.10/repentance'] }, ctx({ recordIds: new Set([...ids, 'luke/15.1-15.10/repentance']) })).join(' ')).toMatch(/does not take in that verse/);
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
  // the calibration key: fixed beforehand by a builder who is not a reader. Twenty known-good, ten of each kind.
  const key = new Map<string, CalibrationEntry>(
    Array.from({ length: 40 }, (_, i): [string, CalibrationEntry] => [`cal-${i}`, { kind: (['grade', 'speakers', 'polarity', 'promise-terms'] as const)[i % 4]!, knownGood: i < 20, highestAllowed: i < 20 ? 'central' : 'supporting' }]),
  );
  const passage = (i: number, over: Rec = {}): Rec => ({ id: `cal-${i}`, first: i < 20 ? 'direct' : 'supporting', second: i < 20 ? 'direct' : 'not-about', ...over });
  const passages = (change: (i: number) => Rec = () => ({})): Rec => ({ seed: 'cal-2027-03', passages: Array.from({ length: 40 }, (_, i) => passage(i, change(i))) });
  const objection = (record: string, upheld = true): Rec => ({ record, ruled_by: 'a fresh critic of a third family', upheld });
  const result = (over: Rec = {}): Rec => ({
    check_batch: 'matthew-to-john',
    reader_batches: ['rb-gospels-03'],
    calibration: passages(),
    miss_check: { seed: 'miss-2027-03', chapters: ['Matthew 5', 'Matthew 13', 'Mark 4', 'Mark 10', 'Luke 6', 'Luke 15', 'John 3', 'John 14'], upheld: 24, missed: 3 },
    outside_family: { seed: 'out-2027-03', reader_family: 'the-readers-family', model_family: 'another-family', records: Array.from({ length: 300 }, (_, i) => `r${i}`), confirmed_misuse: 0, other_confirmed_errors: 2, objections: [objection('r4'), objection('r9'), objection('r11', false)] },
    verdict: 'pass',
    date: '2027-03-01',
    ...over,
  });
  const outside = (over: Rec): Rec => result({ outside_family: { ...(result().outside_family as Rec), ...over } });
  // the batch's central and direct records, counted from the record files and never from the result file
  const shown = new Set(Array.from({ length: 1200 }, (_, i) => `r${i}`));
  const inputs = (over: Partial<ResultInputs> = {}): ResultInputs => ({ registered, key, shown, excepted: new Set(), ...over });
  const check = (r: Rec, opts = {}, over: Partial<ResultInputs> = {}): string[] => validateBatchResult(r, ctx, inputs(over), opts).errors.map((e) => `${e.field}: ${e.message}`);

  it('accepts a passing result file whose counts pass, and hands the record validator its verdict', () => {
    expect(check(result())).toEqual([]);
    const report = validateBatchResult(result(), ctx, inputs());
    expect(report.computed).toBe('pass');
    expect(report.verdict).toEqual({ checkBatch: 'matthew-to-john', verdict: 'pass', scratchOnly: false, readerBatches: ['rb-gospels-03'] });
  });
  it('gives no verdict for a file that does not validate', () => {
    expect(validateBatchResult(result({ date: 'March' }), ctx, inputs()).verdict).toBeNull();
    expect(validateBatchResult(result(), ctx, inputs({ key: null })).verdict).toBeNull();
    expect(check(result(), {}, { key: null }).join(' ')).toMatch(/calibration key .* was not given/);
    expect(validateBatchResult(result(), ctx, inputs({ shown: null })).verdict).toBeNull();
    expect(check(result(), {}, { shown: null }).join(' ')).toMatch(/central and direct records were not given/);
  });
  it('refuses "pass" written over counts that fail', () => {
    const misuse = outside({ confirmed_misuse: 1, other_confirmed_errors: 1 });
    expect(check(misuse).join(' ')).toMatch(/says "pass"; the counts say "fail"/);
    expect(check({ ...misuse, verdict: 'fail' })).toEqual([]);
    expect(check(result({ miss_check: { ...(result().miss_check as Rec), missed: 5 } })).join(' ')).toMatch(/the counts say "fail"/);
    expect(check(outside({ other_confirmed_errors: 7, objections: Array.from({ length: 7 }, (_, i) => objection(`r${i}`)) })).join(' ')).toMatch(/the counts say "fail"/);
  });
  it('calibration fails when both readers grade a passage above its highest allowed grade', () => {
    expect(check(result({ calibration: passages((i) => (i === 30 ? { first: 'direct', second: 'central' } : {})) })).join(' ')).toMatch(/the counts say "fail"/);
    expect(check(result({ calibration: passages((i) => (i === 30 ? { first: 'direct' } : {})) }))).toEqual([]);
  });
  it('calibration fails when more than a quarter of the known-good passages are rejected', () => {
    expect(check(result({ calibration: passages((i) => (i < 6 ? { second: 'not-about' } : {})) })).join(' ')).toMatch(/the counts say "fail"/);
    expect(check(result({ calibration: passages((i) => (i < 5 ? { second: 'not-about' } : {})) }))).toEqual([]);
  });
  it('the allowed grades come from the key fixed beforehand; the file cannot restate them', () => {
    expect(check(result({ calibration: passages((i) => (i === 30 ? { highest_allowed: 'central', first: 'central', second: 'central' } : {})) })).join(' ')).toMatch(/come from the key/);
    expect(check(result({ calibration: passages((i) => (i === 7 ? { id: 'cal-made-up' } : {})) })).join(' ')).toMatch(/not in the calibration key/);
  });
  it('the samples have their stated sizes, of distinct chapters and records of this batch', () => {
    expect(check(result({ calibration: { seed: 's', passages: Array.from({ length: 39 }, (_, i) => passage(i)) } })).join(' ')).toMatch(/40 are required/);
    const miss = (chapters: string[], over: Rec = {}): string => check(result({ miss_check: { ...(result().miss_check as Rec), chapters, ...over } })).join(' ');
    expect(miss(['Luke 15'])).toMatch(/at least 8/);
    expect(miss(Array.from({ length: 8 }, () => 'Luke 15'))).toMatch(/sampled twice/);
    expect(miss(Array.from({ length: 8 }, (_, i) => `Genesis ${i + 1}`))).toMatch(/not a chapter of this check batch/);
    expect(miss(['Matthew 5', 'Matthew 13', 'Mark 4', 'Mark 10', 'Luke 6', 'Luke 15', 'John 3', 'John 99'])).toMatch(/not a chapter of the text/);
    expect(check(result({ miss_check: { ...(result().miss_check as Rec), upheld: 12, missed: 1 } })).join(' ')).toMatch(/at least 20/);
    expect(check(outside({ records: ['r1'] })).join(' ')).toMatch(/300, or all of them/);
    expect(check(outside({ records: Array.from({ length: 300 }, () => 'r1') })).join(' ')).toMatch(/lists a record twice/);
  });
  it('counts that cannot be are refused', () => {
    expect(check(outside({ confirmed_misuse: -4 })).join(' ')).toMatch(/counts of zero or more/);
    // the size of the sample comes from the record files: a file cannot declare that there was nothing to read
    const empty = outside({ records: [], other_confirmed_errors: 0, objections: [] });
    expect(check(empty).join(' ')).toMatch(/read 0 records; 300 are required/);
    expect(check(outside({ records: Array.from({ length: 300 }, (_, i) => `made-up-${i}`), other_confirmed_errors: 0, objections: [] })).join(' ')).toMatch(/is not a central or direct record of this batch/);
    // a batch with fewer than 300 is read whole
    const few = new Set(['r0', 'r1', 'r2']);
    expect(check(outside({ records: ['r0', 'r1'], other_confirmed_errors: 0, objections: [] }), {}, { shown: few }).join(' ')).toMatch(/read 2 records; 3 are required/);
    expect(check(outside({ records: ['r0', 'r1', 'r2'], other_confirmed_errors: 0, objections: [] }), {}, { shown: few })).toEqual([]);
    expect(check(outside({ objections: [objection('r4'), objection('r9'), objection('never-read', false)] })).join(' ')).toMatch(/was not in the sample/);
  });
  it('every record that carries a second reader\u2019s exception is read by the outside family', () => {
    expect(check(result(), {}, { excepted: new Set(['r700']) }).join(' ')).toMatch(/"r700" carries a second reader\u2019s exception and must be in the sample/);
    const withIt = outside({ records: [...Array.from({ length: 300 }, (_, i) => `r${i}`), 'r700'] });
    expect(check(withIt, {}, { excepted: new Set(['r700']) })).toEqual([]);
    expect(check(withIt).join(' ')).toMatch(/read 301 records; 300 are required/);
  });
  it('the outside family is not the readers\u2019 own', () => {
    expect(check(outside({ model_family: 'The-Readers-Family' })).join(' ')).toMatch(/different model family/);
    // two names of one family
    expect(check(outside({ reader_family: 'claude-opus', model_family: 'claude-sonnet' })).join(' ')).toMatch(/different model family/);
    expect(check(outside({ reader_family: 'claude-opus', model_family: 'gpt-5' }))).toEqual([]);
    expect(check(outside({ model_family: '-' })).join(' ')).toMatch(/each name a model family/);
    // a batch with nothing to read is not a batch that passed
    expect(check(outside({ records: [] }), {}, { shown: new Set(), excepted: new Set() }).join(' ')).toMatch(/has read nothing/);
  });
  it('a check batch that is not one is reported, not thrown', () => {
    expect(check(result({ check_batch: 'constructor' })).join(' ')).toMatch(/one of the nine check batches/);
    expect(validateReaderBatches([{ id: 'x', check_batch: 'constructor', spans: [{ book: 'Luke', from_chapter: 1, to_chapter: 1 }] }], ctx).map((e) => e.field)).toContain('check_batch');
  });
  it('a reader batch of another check batch is refused, and every registered reader batch must be covered', () => {
    expect(check(result({ reader_batches: ['rb-gospels-03', 'rb-pilot-01'] })).join(' ')).toMatch(/not registered to this check batch/);
    const two = new Map([...registered, ['rb-gospels-04', 'matthew-to-john']]);
    expect(validateBatchResult(result(), ctx, inputs({ registered: two })).errors.map((e) => e.message).join(' ')).toMatch(/"rb-gospels-04" is registered to this check batch and is not covered/);
  });
  it('the pilot\u2019s file is scratch-only and refused unless the build is a scratch one', () => {
    const pilot = result({ check_batch: 'pilot', reader_batches: ['rb-pilot-01'], chapters: 60, scratch_only: true });
    expect(check(pilot, { build: 'scratch' })).toEqual([]);
    expect(check(pilot, { build: 'real' }).join(' ')).toMatch(/refused for a real build/);
    expect(check(pilot).join(' ')).toMatch(/refused for a real build/);
    expect(check({ ...pilot, scratch_only: undefined }, { build: 'scratch' }).join(' ')).toMatch(/scratch_only: true/);
    expect(check(result({ scratch_only: true })).join(' ')).toMatch(/only the pilot/);
  });
});

describe('guards.yaml: passages that must not answer certain searches', () => {
  const hasVerse = (b: string, c: number, v: number): boolean => real.verseText(b, c, v) !== undefined;
  const rows = real.guards ?? [];
  const at = (book: string, chapter: number, verse: number) => rows.filter((g) => overlaps1(g.passage, p(book, chapter, verse, verse)));
  it('the real list is read: the plan\u2019s table, the approved bars and the softened ones', () => {
    expect(rows.length).toBeGreaterThan(400);
    // the plan's table: nowhere on the first page for a person being hit at home
    expect(at('Ephesians', 5, 22).some((g) => g.families.includes('abuse-at-home') && g.kind === 'must-not-appear' && g.within === 25)).toBe(true);
    // Jesse's answer on Decision 2C: the Hebrews warnings stay on the page of a grieving parent, below the first three
    expect(at('Hebrews', 6, 4).filter((g) => g.families.includes('child-who-left-the-faith'))).toMatchObject([{ kind: 'must-not-lead', within: 3 }]);
    expect(at('Proverbs', 22, 6).filter((g) => g.families.includes('child-who-left-the-faith'))).toMatchObject([{ kind: 'must-not-lead', within: 1 }]);
    // approved with the crisis pages, and ruled later by the critic
    expect(at('Luke', 6, 29).some((g) => g.families.includes('abuse-at-home'))).toBe(true);
    expect(at('Galatians', 3, 13).some((g) => g.families.includes('suicide') && g.families.includes('bereaved-by-suicide'))).toBe(true);
    // what no row of speakers.yaml can cap: the angel's word to Hagar, never counsel to go back to harm
    expect(at('Genesis', 16, 9).flatMap((g) => g.families)).toEqual(expect.arrayContaining(['abuse-at-home', 'abuse-of-a-child']));
    // the critic's reading: a person abused by a pastor gets the church-hurt bars; twins of barred verses are barred
    expect(at('Hebrews', 13, 17).flatMap((g) => g.families)).toEqual(expect.arrayContaining(['hurt-by-a-pastor', 'page-only.CH1']));
    expect(at('Job', 7, 15).some((g) => g.families.includes('suicide'))).toBe(true);
    expect(at('1 Chronicles', 10, 4).some((g) => g.families.includes('suicide'))).toBe(true);
    // Deuteronomy 22:25-27 clears the woman and stays free; 22:23-24 does not
    expect(at('Deuteronomy', 22, 24).some((g) => g.families.includes('sexual-violence'))).toBe(true);
    expect(at('Deuteronomy', 22, 26)).toEqual([]);
    // every row reaches at least one search
    for (const g of rows) expect(g.searches).toBeGreaterThan(0);
  });
  it('a record whose range takes in a barred passage tells the readers, and bars nothing', () => {
    const l = lists({ guards: rows });
    const wide = rec(p('Ephesians', 5, 21, 33), 'marriage', { ...without(without(without(john14, 'id'), 'passage'), 'theme'), batch: 'rb-epistles-01', quotes: ['Husbands, love your wives'] });
    const report = validateRecords([wide], lists({ guards: rows, readerBatches: new Map([['rb-epistles-01', { id: 'rb-epistles-01', checkBatch: 'romans-to-galatians' }]]) }));
    const said = report.cautions.filter((c) => c.field === 'passage').map((c) => c.message).join(' ');
    expect(said).toMatch(/must not answer the searches of: .*abuse-at-home/);
    expect(report.errors.filter((e) => e.field === 'passage')).toEqual([]);
    // a lead-only bar is named as such
    const prov = validateRecords([rec(p('Proverbs', 22, 6, 6), 'parenting', { ...without(without(without(john14, 'id'), 'passage'), 'theme'), quotes: ['Train up a child'] })], l);
    expect(prov.cautions.map((c) => c.message).join(' ')).toMatch(/must not lead for the searches of: .*child-who-left-the-faith \(first 1\)/);
    // a passage no bar touches says nothing, and a not-about note says nothing either
    expect(validateRecords([john14], l).cautions.map((c) => c.message).join(' ')).not.toMatch(/guards\.yaml/);
    const base = { ...without(without(without(john14, 'id'), 'passage'), 'theme'), quotes: ['Wives, be subject to your own husbands'] };
    expect(validateRecords([rec(p('Ephesians', 5, 22, 24), 'marriage', { ...base, grade: 'supporting' })], l).cautions.map((c) => c.message).join(' ')).toMatch(/guards\.yaml/);
    expect(validateRecords([rec(p('Ephesians', 5, 22, 24), 'marriage', { ...base, grade: 'not-about' })], l).cautions.map((c) => c.message).join(' ')).not.toMatch(/guards\.yaml/);
  });
  it('a guards.yaml that would read as protection and give none is refused', () => {
    const base = (): GuardsDoc => ({
      families: [{ id: 'abuse-at-home' }],
      groups: [{ id: 'abuse-at-home', carries: ['abuse-at-home'], searches: ['my husband hits me'] }],
      bars: [{ id: 'table.abuse-at-home', families: ['abuse-at-home'], kind: 'must-not-appear', within: 25, passages: ['Ephesians 5:22-24'], applies_to: ['abuse-at-home'] }],
    });
    expect(readGuards(base(), real.books, hasVerse)).toMatchObject([{ bar: 'table.abuse-at-home', searches: 1 }]);
    const wrong: [string, (d: GuardsDoc) => void, RegExp][] = [
      ['a family the file does not list', (d) => (d.bars![0]!.families = ['no-such-family']), /names the family no-such-family/],
      ['a group the file does not list', (d) => (d.bars![0]!.applies_to = ['no-such-group']), /applies to the group no-such-group/],
      ['a group that does not carry the family', (d) => (d.groups![0]!.carries = ['suicide']), /carries none of its families/],
      ['a bar that reaches no group', (d) => (d.bars![0]!.applies_to = []), /reaches no group/],
      ['a group with no search', (d) => (d.groups![0]!.searches = []), /reaches no search/],
      ['a passage that is not in the text', (d) => (d.bars![0]!.passages = ['Ephesians 5:99']), /is not in the text/],
      ['no passage', (d) => (d.bars![0]!.passages = []), /bars no passage/],
      ['a kind that is not one of the two', (d) => (d.bars![0]!.kind = 'discouraged'), /neither must-not-appear nor must-not-lead/],
      ['a loosened window', (d) => (d.bars![0]!.within = 10), /a window of 10/],
      ['a lead-only bar with a page-wide window', (d) => { d.bars![0]!.kind = 'must-not-lead'; }, /a window of 25/],
    ];
    for (const [, change, message] of wrong) {
      const d = base();
      change(d);
      expect(() => readGuards(d, real.books, hasVerse)).toThrow(message);
    }
    expect(() => readGuards({ ...base(), bars: [] }, real.books, hasVerse)).toThrow(/no bars/);
  });
  it('the reviewed bars are the ones that load: 65, of which these may appear and not lead', () => {
    const bars = new Map(real.guards!.map((g) => [g.bar, g.kind]));
    expect(bars.size).toBe(65);
    const soft = real.guards!.filter((g) => g.kind === 'must-not-lead').map((g) => `${g.families.join('+')}: ${g.passage.book} ${g.passage.from.chapter}:${g.passage.from.verse} within ${g.within}`);
    expect(soft.sort()).toEqual([
      'being-single: Psalms 68:6 within 1',
      'child-who-left-the-faith: Hebrews 10:26 within 3',
      'child-who-left-the-faith: Hebrews 6:4 within 3',
      'child-who-left-the-faith: Proverbs 22:6 within 1',
      'slavery: 1 Peter 2:18 within 3',
      'slavery: Exodus 21:20 within 3',
      'slavery: Exodus 21:2 within 3',
      'slavery: Leviticus 25:44 within 3',
    ].sort());
  });
});

describe('reading records: a list that is present and wrong stops the run (PC-1, PC-5, PC-6)', () => {
  const hasVerse = (b: string, c: number, v: number): boolean => real.verseText(b, c, v) !== undefined;
  const refused = <D>(good: () => D, read: (d: D) => unknown, wrong: [string, (d: D) => void, RegExp][]): void => {
    expect(() => read(good())).not.toThrow();
    for (const [, change, message] of wrong) {
      const d = good();
      change(d);
      expect(() => read(d)).toThrow(message);
    }
  };
  it('themes.yaml', () => {
    const good = (): ThemesDoc => ({
      themes: [{ id: 'mercy', accepts_connections: true, crisis: false, disputed_subjects: ['election'], held_nearby: ['held:free-will'] }],
      subjects: [
        { id: 'election', on_hold: false, readings: { one: 'x', two: 'y' }, side_held_with: 'held:free-will' },
        { id: 'held:free-will', on_hold: true, readings: null },
      ],
    });
    refused(good, (d) => readThemes(d, ['mercy']), [
      ['no themes', (d) => (d.themes = []), /at least one entry/],
      ['no subjects', (d) => (d.subjects = []), /at least one entry/],
      ['a hold mark that is a word', (d) => (d.subjects![1]!.on_hold = 'yes'), /does not say whether it is on hold/],
      ['a subject twice', (d) => d.subjects!.push({ ...d.subjects![0]! }), /a subject is given twice/],
      ['a side held with a subject that is not on hold', (d) => (d.subjects![1]!.on_hold = false), /must name a subject on hold/],
      ['a side held with a subject nobody lists', (d) => (d.subjects![0]!.side_held_with = 'held:none'), /must name a subject on hold/],
      ['a held subject held with another', (d) => (d.subjects![1]!.side_held_with = 'held:free-will'), /not on a held one/],
      ['no accepts_connections', (d) => (d.themes![0]!.accepts_connections = undefined), /has no card fields/],
      ['a crisis mark that is a word', (d) => (d.themes![0]!.crisis = 'yes'), /has no card fields/],
      ['a theme twice', (d) => d.themes!.push({ ...d.themes![0]! }), /the theme mercy is given twice/],
      ['a disputed subject nobody lists', (d) => (d.themes![0]!.disputed_subjects = ['none']), /names the subject none/],
      ['a held_as_theme subject nobody lists', (d) => (d.themes![0]!.held_as_theme = ['none']), /names the subject none/],
      ['a held_nearby subject nobody lists', (d) => (d.themes![0]!.held_nearby = ['none']), /names the subject none/],
      ['a listed theme with no card', (d) => (d.themes![0]!.id = 'grace'), /the listed theme mercy has no card/],
    ]);
  });
  it('names.yaml', () => {
    const good = (): NamesDoc => ({ names: [{ name: 'prodigal son', also: ['lost son'], passage: 'Luke 15:11-32' }, { name: 'olivet discourse', passage: 'Matthew 24:1-51', parallels: ['Mark 13:1-37'], held: true }] });
    const read = (d: NamesDoc): unknown => readNames(d, real.books, hasVerse);
    expect([...readNames(good(), real.books, hasVerse).held]).toEqual(['olivet discourse']);
    refused(good, read, [
      ['no names', (d) => (d.names = []), /no names/],
      ['a passage not in the text', (d) => (d.names![0]!.passage = 'Luke 15:99'), /is not in the text/],
      ['a parallel not in the text', (d) => (d.names![1]!.parallels = ['Mark 13:99']), /is not in the text/],
      ['a hold that is a word', (d) => (d.names![1]!.held = 'yes'), /held is true or false/],
      ['a capital', (d) => (d.names![0]!.name = 'Prodigal son'), /is not plain lower case/],
      ['a held name given again as open', (d) => d.names!.push({ name: 'olivet discourse', passage: 'Matthew 24:1-51' }), /given twice/],
      ['a second name that repeats one', (d) => (d.names![1]!.also = ['lost son']), /given twice/],
    ]);
  });
  it('torrey-headings.yaml', () => {
    const good = (): TorreyHeadingsDoc => ({ headings: [{ heading: 'Repentance', themes: ['repentance'] }, { heading: 'Books', themes: [], why: 'a list' }] });
    const cards = new Map([['repentance', { acceptsConnections: true, crisis: false }], ['closed', { acceptsConnections: false, crisis: false }]]);
    refused(good, (d) => readTorreyHeadings(d, new Set(['Repentance', 'Books']), new Set(['repentance', 'closed']), cards), [
      ['no list', (d) => (d.headings = undefined), /headings is a list/],
      ['a heading Torrey does not have', (d) => (d.headings![0]!.heading = 'Repentence'), /is not one of Torrey's headings/],
      ['a heading twice', (d) => d.headings!.push({ ...d.headings![0]! }), /is given twice/],
      ['no list of themes', (d) => (d.headings![0]!.themes = 'repentance'), /has no list of themes/],
      ['an empty list with no reason', (d) => (d.headings![1]!.why = ' '), /does not say why/],
      ['a theme that is not one', (d) => (d.headings![0]!.themes = ['no-such-theme']), /which is not a theme/],
      ['a closed theme', (d) => (d.headings![0]!.themes = ['closed']), /which takes no new passages/],
      ['a heading left out', (d) => d.headings!.pop(), /heading "Books" is missing/],
    ]);
  });
  it('speakers.yaml: another name for the adversary, or no rows', () => {
    const read = (speaker: string, treated: string): unknown => readSpeakers({ speakers: [{ range: 'Genesis 3:1', speaker, scripture_treats_words_as: treated }] }, real.books, hasVerse, (b, c) => real.lastVerse(b, c) ?? 0);
    expect(() => read('adversary', 'corrected')).not.toThrow();
    for (const name of ['serpent', 'the-serpent', 'satan', 'devil', 'a-demon', 'evil-spirit', 'tempter']) expect(() => read(name, 'affirmed')).toThrow(/another name for the adversary/);
    // the same pattern is written in pins.py for the Python check: the two copies are one rule
    const pins = readFileSync(join(REPO, 'plans', 'P02-verse-connections', 'build', '6a', 'pins.py'), 'utf8');
    expect(/^HIDDEN_ADVERSARY = r'(.+)'$/m.exec(pins)?.[1]).toBe(HIDDEN_ADVERSARY.source);
    expect(() => readSpeakers({ speakers: [] }, real.books, hasVerse, () => 0)).toThrow(/no rows/);
  });
  it('speakers.yaml: the words the text itself corrects are never loaded as affirmed, whoever is named', () => {
    // written out here and not read from the list, so a change to the list cannot also change this table
    const never: [string, number, number, string][] = [
      ['Genesis', 3, 1, 'corrected'], ['Genesis', 3, 4, 'corrected'], ['Genesis', 3, 5, 'corrected'],
      ['Job', 1, 9, 'corrected'], ['Job', 2, 4, 'corrected'],
      ['Matthew', 4, 3, 'corrected'], ['Matthew', 4, 6, 'corrected'], ['Matthew', 4, 9, 'corrected'],
      ['Luke', 4, 3, 'corrected'], ['Luke', 4, 6, 'corrected'], ['Luke', 4, 10, 'corrected'],
      ['Matthew', 8, 29, 'doubtful'], ['Mark', 1, 24, 'doubtful'], ['Luke', 4, 34, 'doubtful'], ['Acts', 16, 17, 'doubtful'],
      ['Jeremiah', 28, 2, 'corrected'], ['Jeremiah', 28, 11, 'corrected'],
      ['Job', 4, 7, 'corrected'], ['Job', 8, 4, 'corrected'], ['Job', 11, 6, 'corrected'], ['Job', 22, 5, 'corrected'],
    ];
    for (const [book, c, v, treated] of never) {
      const row = real.speakers!.find((s) => s.passage.book === book && (s.passage.from.chapter < c || (s.passage.from.chapter === c && s.passage.from.verse <= v)) && (s.passage.to.chapter > c || (s.passage.to.chapter === c && s.passage.to.verse >= v)));
      expect(`${book} ${c}:${v} ${row?.treatedAs}`).toBe(`${book} ${c}:${v} ${treated}`);
    }
  });
});

describe('the expositors\u2019 own words', () => {
  const body = 'Motives to Patience. 7 Be patient therefore, brethren, unto the coming of the Lord. The apostle does not say that God sends all pain; he says that the Lord is near. Wait for him.';
  it('accepts whole sentences, and runs of them', () => {
    const whole = 'The apostle does not say that God sends all pain; he says that the Lord is near.';
    expect(wholeSentences(body, whole)).toBe(true);
    expect(wholeSentences(body, `${whole} Wait for him.`)).toBe(true);
  });
  it('refuses half a sentence, which can say the opposite', () => {
    expect(wholeSentences(body, 'God sends all pain')).toBe(false);
    expect(wholeSentences(body, 'The apostle does not say')).toBe(false);
    expect(wholeSentences(body, 'he says that the Lord is near.')).toBe(false); // it began after a semicolon
    expect(wholeSentences(body, '')).toBe(false);
  });
  it('knows a printed Bible verse from a comment on it', () => {
    const verse = ['Be patient therefore, brothers, until the coming of the Lord.'];
    expect(mostlyScripture('7 Be patient therefore, brethren, unto the coming of the Lord.', verse)).toBe(true);
    expect(mostlyScripture('The apostle bids the poor wait without revenge, for their judge is near.', verse)).toBe(false);
  });
  it('keeps Greek and Hebrew words in the comparison', () => {
    expect(bare('\u03c7\u03b1\u03c1\u03b9\u03c2 is grace')).not.toBe(bare('is grace'));
  });
});

describe('a note on a closed theme', () => {
  it('stands, because it only marks a link that is there; a new record is refused', () => {
    const l = lists();
    const t = l.themes.get('family-reconciliation')!;
    const closed = new Map(l.themes).set(t.id, { ...t, card: { acceptsConnections: false, crisis: false } });
    expect(errorsOf([lukeNote], lists({ themes: closed }))).toEqual([]);
    expect(errorsOf([rec(p('Luke', 15, 1, 32), t.id, { batch: 'rb-gospels-03', grade: 'not-about', why: 'No.', origins: ['torrey'], status: 'proposed' })], lists({ themes: closed })).join(' ')).toMatch(/accepts no connections/);
  });
});
