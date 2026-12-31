/**
 * Whole-search pages (schema 10, DOCTRINAL-BASIS 6.2c): what the importer
 * refuses, what it writes, and that every value it writes is in the identity.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { stringify } from 'yaml';

import { describe, expect, it, vi } from 'vitest';

import { normalizedPhrase, resolveReferenceAttempt, significantWords } from '@jestek-dev/scripture-engine/internal';

import { bookAliasRows, BOOKS } from '../src/books.js';
import { aliasLayerFingerprint, buildAliasLayer, readCuratedAliasRows } from '../src/buildAliasLayer.js';
import type { SqliteReadWriteDatabase } from '../src/buildSpellingIndex.js';
import {
  compareAliasRows, compileAnswerPages, isHymnPackName, plainBases, readsAsReference, type AnswerPageInputs, type CompiledAliasRow,
} from '../src/importers/aliasImporter.js';
import { parseAnchorRef } from '../src/importers/ontologyImporter.js';
import { loadAnswerPages, pageReport } from '../src/loadAnswerPages.js';
import type { ManifestSet } from '../src/provenance/manifest.js';
import { SCHEMA_SQL } from '../src/schema.js';

type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- seeded documents are edited freely

const TEXT: Record<string, string> = {
  'Romans 12:17': "Repay no one evil for evil. Respect what is honorable in the sight of all men.",
  'Psalms 139:19': 'If only you, God, would kill the wicked!',
  'Psalms 42:5': 'Why are you hopeless, my soul?',
  'Acts 4:11': 'the stone they called hopeless',
  'Romans 12:12': 'no hopelessness here',
  'Isaiah 41:29': 'hopeless works, and hopelessness',
  'Luke 15:20': 'his father ran to meet him',
  'Luke 6:45': 'another who ran to meet him',
  'Luke 6:46': 'the lost, abandoned',
};
/** A corpus of whole chapters, each verse saying where it stands unless TEXT gives its words. */
const verses = [
  ['Romans', 12, 21], ['Matthew', 5, 48], ['Matthew', 6, 34], ['Luke', 15, 32], ['Luke', 6, 49], ['Psalms', 42, 11], ['Psalms', 139, 24],
  ['Acts', 4, 37], ['Isaiah', 41, 29], ['John', 3, 36],
].flatMap(([book, chapter, last]) => Array.from({ length: last as number }, (_, index) => {
  const ref = `${book} ${chapter}:${index + 1}`;
  return { verseId: parseAnchorRef(ref)!.start, text: TEXT[ref] ?? 'words of a verse' };
}));
const lexicon = (conceptId: string, phrase: string) => ({ conceptId, phrase, normalized: significantWords(phrase).join(' ') });
const anchor = (concept: string, range: string) => ({ concept, range, source: 'editorial', locator: range });

function inputs(answers: Json[], change: Partial<AnswerPageInputs> = {}): AnswerPageInputs {
  const queries = answers.flatMap((answer) => answer.keys ?? []);
  return {
    contents: stringify({ sourceId: 'standard-curation', answers }),
    hymnKeys: new Set(['it is well with my soul']),
    knownConceptIds: new Set(['vengeance', 'loving-others', 'hope-in-despair', 'prodigal']),
    lexicon: [
      lexicon('vengeance', 'repay evil for evil'), lexicon('loving-others', 'an evil repay'), lexicon('hope-in-despair', 'hopeless'),
    ],
    verses,
    baseAnchors: [
      anchor('vengeance', 'Romans 12:19-21'), anchor('loving-others', 'Matthew 5:44-45'), anchor('prodigal', 'Luke 15:11-32'),
      anchor('hope-in-despair', 'Psalms 42:5'), anchor('hope-in-despair', 'Psalms 42:11'), anchor('gone', 'John 3:16'),
    ],
    torrey: {
      topics: [{ torreyTopic: 'Enemies', points: [
        { text: 'Should be loved', refs: [{ book: 'Matthew', chapter: 5, verseStart: 44, verseEnd: 44 }] },
        { text: 'In part', refs: [{ book: 'Matthew', chapter: 5, verseStart: 45, verseEnd: 46 }] },
        { text: 'In doubt', refs: [{ book: 'Luke', chapter: 6, verseStart: 27, verseEnd: 28 }] },
      ] }],
      // The second line doubts another topic's point of the same name as a sound one here.
      doubted: [{ topic: 'Enemies', point: 'In doubt' }, { topic: 'Friends', point: 'Should be loved' }],
    },
    approved: [{ approved: '2026-12-29', pages: [{ id: 'A2', searches: ['I am giving up'], passages: ['Psalms 42:5', 'Isaiah 41:10'] }] }],
    register: {
      families: [{ id: 'enemies', barred: ['Psalms 139:19-22'] }],
      harm: [{ queries, families: ['enemies'], barred: [{ ref: 'Romans 12:17' }] }],
    },
    ...change,
  };
}

const ROMANS = { range: 'Romans 12:19-21', warrant: { anchor: { concept: 'vengeance', range: 'Romans 12:19-21' } } };
const MATTHEW = { range: 'Matthew 5:43-48', warrant: { anchor: { concept: 'loving-others', range: 'Matthew 5:44-45' } } };
const PSALM = { range: 'Psalms 42:5', warrant: { anchor: { concept: 'hope-in-despair', range: 'Psalms 42:5' } } };
const only = (change: object = {}) => ({ id: 'a-page', mode: 'only', keys: ['how to treat my enemy'], passages: [MATTHEW, ROMANS], ...change });
const lead = (change: object = {}) => ({
  id: 'lead-page', mode: 'lead', oneWord: true, keys: ['hopeless'], replacesTheme: { hopeless: ['hope-in-despair'] },
  passages: [{ ...PSALM, theme: 'hope-in-despair' }], follow: ['Acts 4:11', 'Romans 12:12', { range: 'Psalms 42:11', theme: 'hope-in-despair' }],
  wordForms: ['hopeless', { form: 'Hopelessness', why: 'the state of it' }], leftOff: { 'Isaiah 41:29': 'why' }, ...change,
});
/** A phrase people search as a word; the text prints it another way. */
const phrase = (change: object = {}) => lead({
  id: 'phrase-page', oneWord: undefined, keys: ['being wicked'], replacesTheme: undefined, asWord: { 'being wicked': 'the name of a state' },
  follow: ['Psalms 139:19'], wordForms: ['being wicked', { form: 'wicked', why: 'the state itself' }], leftOff: {}, ...change,
});
/** A search that two verses print: the page holds one and says why the other is left off. */
const printed = (change: object = {}) => only({
  keys: ['ran to meet him'], quotes: { 'ran to meet him': 'Luke 15:20' }, leftOff: { 'Luke 6:45': 'why' },
  passages: [{ range: 'Luke 15:11-32', warrant: { anchor: { concept: 'prodigal', range: 'Luke 15:11-32' } } }], ...change,
});
/** A key the text prints only in another plain form. */
const respects = (change: object = {}) => lead({
  keys: ['respects'], replacesTheme: undefined, wordForms: ['respects', 'respect'], follow: ['Romans 12:17'], leftOff: {}, ...change,
});
const refused = (answer: object, change: Partial<AnswerPageInputs> = {}): string => {
  const { rows, errors } = compileAnswerPages(inputs([answer], change));
  if (errors.length > 0) expect(rows).toEqual([]);
  return errors.join('\n');
};

describe('compileAnswerPages', () => {
  it('writes one row for each passage of each key, in order, with its warrant', () => {
    const three = only({
      keys: ['how to treat my enemy', "my enemy's needs"],
      passages: [
        { ...MATTHEW, sameSubject: true },
        { ...ROMANS, theme: 'vengeance' },
        { range: 'Luke 15:11-32', warrant: { anchor: { concept: 'prodigal', range: 'Luke 15:11-32' } } },
      ],
    });
    const { rows, errors, citedSourceIds } = compileAnswerPages(inputs([three]));
    expect(errors).toEqual([]);
    expect(citedSourceIds).toEqual(['editorial', 'standard-curation']);
    expect(rows.map((row) => [row.normalizedRaw, row.page!.kind, row.page!.ordinal, row.startVerseId, row.endVerseId])).toEqual(
      ['how to treat my enemy', 'my enemys needs'].flatMap((key) => [
        [key, 'answer', 1, 40005043, 40005048], [key, 'answer', 2, 45012019, 45012021], [key, 'answer', 3, 42015011, 42015032],
      ]),
    );
    expect(rows[0]).toEqual({
      normalizedRaw: 'how to treat my enemy', title: 'a-page', conceptId: null, startVerseId: 40005043, endVerseId: 40005048,
      sourceId: 'standard-curation', weight: 1, locator: '',
      page: {
        kind: 'answer', mode: 'only', ordinal: 1, warrant: 'anchor', warrantConcept: 'loving-others',
        warrantStartVerseId: 40005044, warrantEndVerseId: 40005045, warrantSource: 'editorial', warrantLocator: 'Matthew 5:44-45',
        sameSubject: true, themeConcept: null, similarWords: null,
      },
    });
    expect(rows[1]!.page).toMatchObject({ sameSubject: false, themeConcept: 'vengeance' });
  });

  it("takes a page whose search other verses print too, once each is left off for a reason or none is meant", () => {
    expect(refused(printed())).toBe('');
    expect(refused(printed({ quotes: undefined, leftOff: undefined, notAQuotation: { 'ran to meet him': 'why neither is meant' } }))).toBe('');
  });

  it('stores a word of the opposite meaning behind its mark, after the synonyms, and accounts for its verses', () => {
    const { rows, errors, wordPages, excused } = compileAnswerPages(inputs([lead({
      synonyms: [{ form: 'abandoned', why: 'left without hope' }], oppositeWords: [{ form: 'works', why: 'what the hopeless lack' }],
      follow: ['Acts 4:11', 'Romans 12:12', 'Luke 6:46', 'Isaiah 41:29'], leftOff: {},
    })]));
    expect(errors).toEqual([]);
    expect(rows.slice(1).map((row) => [row.startVerseId, row.locator, row.page!.similarWords])).toEqual([
      [44004011, 'hopeless', null], [45012012, 'hopelessness', null], [42006046, '', 'abandoned'], [23041029, 'hopeless, hopelessness', '!works'],
    ]);
    expect(wordPages[0]).toMatchObject({ synonyms: ['abandoned'], opposites: ['works'], holding: 5, holdingWord: 4, shown: 5, leftOff: 0 });
    expect(pageReport({ wordPages, excused })).toEqual([
      'word page: lead-page: 4 verses hold the word (hopeless, hopelessness), 1 more hold a similar word (abandoned) or an opposite one (works); 5 shown, 0 left off',
    ]);
  });

  it("says apart which of the word's forms a follower holds and which synonyms", () => {
    const { rows, errors, wordPages, excused } = compileAnswerPages(inputs([lead({
      synonyms: [{ form: 'abandoned', why: 'left without hope' }, { form: 'works', why: 'stands in for one' }], follow: ['Acts 4:11', 'Romans 12:12', 'Luke 6:46', 'Isaiah 41:29'], leftOff: {},
    })]));
    expect(errors).toEqual([]);
    expect(rows.slice(1).map((row) => [row.startVerseId, row.locator, row.page!.similarWords])).toEqual([
      [44004011, 'hopeless', null], [45012012, 'hopelessness', null], [42006046, '', 'abandoned'], [23041029, 'hopeless, hopelessness', 'works'],
    ]);
    expect(wordPages[0]).toMatchObject({ synonyms: ['abandoned', 'works'], holding: 5, holdingWord: 4, shown: 5, leftOff: 0 });
    expect(pageReport({ wordPages, excused })).toEqual([
      'word page: lead-page: 4 verses hold the word (hopeless, hopelessness), 1 more hold a similar word (abandoned, works); 5 shown, 0 left off',
    ]);
  });

  it('says how many verses one reason speaks for', () => {
    const over = (page: Json) => { const { errors, excused } = compileAnswerPages(inputs([page])); expect(errors).toEqual([]); return excused; };
    expect(over(printed({ quotes: undefined, leftOff: undefined, notAQuotation: { 'ran to meet him': 'why neither is meant' } })))
      .toEqual([{ id: 'a-page', search: 'ran to meet him', by: 'notAQuotation', verses: 1 }]);
    const sentence = (key: string, change: Json = {}) => over(only({ keys: [key], oneWord: true, asSentence: { [key]: 'x' }, replacesTheme: undefined, ...change }));
    const theme = { replacesTheme: { hopeless: ['hope-in-despair'] } };
    expect(sentence('hopeless', theme)).toEqual([{ id: 'a-page', search: 'hopeless', by: 'asSentence', verses: 3 }]);
    // A verse the page names for itself is not one the reason speaks for.
    expect(sentence('hopeless', { ...theme, leftOff: { 'Acts 4:11': 'y' } })).toEqual([{ id: 'a-page', search: 'hopeless', by: 'asSentence', verses: 2 }]);
    // Only "works" is printed: a word's other plain forms count as the word.
    expect(sentence('work')).toEqual([{ id: 'a-page', search: 'work', by: 'asSentence', verses: 1 }]);
    expect(pageReport({ wordPages: [], excused: [{ id: 'a-page', search: 'made', by: 'asSentence', verses: 2 }] })).toEqual(['one reason for 2 verses: a-page: asSentence "made"']);
  });

  it('prints the report in the build', () => {
    const given = inputs([printed({ quotes: undefined, leftOff: undefined, notAQuotation: { 'ran to meet him': 'why neither is meant' } })]);
    const root = mkdtempSync(join(tmpdir(), 'pages-'));
    const file = (path: string, contents: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), contents); };
    file('ontology/aliases/answers.yaml', given.contents);
    file('ontology/aliases/anchors-base.json', JSON.stringify(given.baseAnchors));
    file('ontology/aliases/approved/one.json', JSON.stringify(given.approved[0]));
    file('docs/research/torrey-topical/torrey-miller-topics.json', JSON.stringify(given.torrey.topics));
    file('docs/research/torrey-topical/discrepancies.json', JSON.stringify(given.torrey.doubted));
    file('docs/research/torrey-topical/review-queue.json', '[]');
    file('eval/registers.json', JSON.stringify(given.register));
    const said: string[] = [];
    const write = vi.spyOn(process.stdout, 'write').mockImplementation((line) => { said.push(String(line)); return true; });
    try {
      const ontology = { concepts: [...given.knownConceptIds].map((id) => ({ id })), lexicon: given.lexicon } as Json;
      expect(loadAnswerPages({ ontology, hymnRows: [], verses: given.verses, root }).length).toBeGreaterThan(0);
    } finally {
      write.mockRestore();
      rmSync(root, { recursive: true });
    }
    expect(said).toEqual(['one reason for 1 verses: a-page: notAQuotation "ran to meet him"\n']);
  });

  it('writes the other two warrants, and a lead page with what may follow it', () => {
    const torrey = only({ passages: [{ range: 'Matthew 5:43-45', warrant: { torrey: { topic: 'Enemies', point: 'Should be loved', range: 'Matthew 5:44' } } }] });
    expect(compileAnswerPages(inputs([torrey])).rows[0]!.page).toMatchObject({
      warrant: 'torrey', warrantConcept: null, warrantStartVerseId: 40005044, warrantEndVerseId: 40005044, warrantSource: 'torrey', warrantLocator: 'Enemies',
    });
    const approved = only({ keys: ['i am giving up'], passages: [{ range: 'Isaiah 41:10', warrant: { maintainer: { approved: '2026-12-29', page: 'A2' } } }] });
    expect(compileAnswerPages(inputs([approved])).rows[0]!.page).toMatchObject({
      warrant: 'maintainer', warrantConcept: null, warrantStartVerseId: null, warrantSource: 'standard-curation', warrantLocator: 'approved 2026-12-29, page A2',
    });
    const { rows, errors } = compileAnswerPages(inputs([lead()]));
    expect(errors).toEqual([]);
    expect(rows.map((row) => [row.page!.kind, row.page!.mode, row.page!.ordinal, row.startVerseId, row.page!.warrant])).toEqual([
      ['answer', 'lead', 1, 19042005, 'anchor'], ['follow', 'lead', 1, 44004011, null], ['follow', 'lead', 2, 45012012, null],
      ['follow', 'lead', 3, 19042011, null],
    ]);
    // A follower says which form of the word it holds, or whose passage it is.
    expect(rows.map((row) => [row.locator, row.page!.themeConcept])).toEqual([['', 'hope-in-despair'], ['hopeless', null], ['hopelessness', null], ['', 'hope-in-despair']]);
    expect(refused(lead({ follow: ['Acts 4:11', 'Romans 12:12', 'Isaiah 41:28-29'], leftOff: {} }))).toBe('');
  });

  it('lets a follower be wider than its theme\'s own passage where it names that passage', () => {
    const wider = (follower: object, change: Partial<AnswerPageInputs> = {}) =>
      compileAnswerPages(inputs([lead({ follow: ['Acts 4:11', 'Romans 12:12', follower] })], change));
    const { rows, errors } = wider({ range: 'Psalms 42:10-11', theme: 'hope-in-despair', themeRange: 'Psalms 42:11' });
    expect(errors).toEqual([]);
    expect([rows.at(-1)!.startVerseId, rows.at(-1)!.endVerseId, rows.at(-1)!.page!.themeConcept]).toEqual([19042010, 19042011, 'hope-in-despair']);
    for (const [follower, why, change] of [
      [{ range: 'Psalms 42:10-11', theme: 'hope-in-despair', themeRange: 'Psalms 42:10' }, /with Psalms 42:10 of theme 'hope-in-despair', which holds no base anchor equal to it/],
      [{ range: 'Psalms 42:11', theme: 'hope-in-despair', themeRange: 'Psalms 42:11' }, /must lie inside it and be shorter/],
      [{ range: 'Psalms 42:9-10', theme: 'hope-in-despair', themeRange: 'Psalms 42:11' }, /must lie inside it and be shorter/],
      [{ range: 'Psalms 42:10-11', theme: 'vengeance', themeRange: 'Psalms 42:11' }, /which holds no base anchor equal to it/],
      [{ range: 'Psalms 42:10-11', theme: 'hope-in-despair', themeRange: 'Psalms 42:11' }, /holds another passage of that theme as well/,
        { baseAnchors: [...inputs([]).baseAnchors, anchor('hope-in-despair', 'Psalms 42:10')] }],
    ] as const) {
      expect(wider(follower, change).errors.join('\n')).toMatch(why);
    }
  });

  it('gives a phrase searched as a word its page, and counts where the verses of a word went', () => {
    const allowed = (answer: object) => {
      const base = inputs([answer]);
      return { ...base, register: { ...base.register, harm: [{ ...base.register.harm[0]!, families: [] }] } };
    };
    const { errors, wordPages, rows } = compileAnswerPages(allowed(phrase()));
    expect(errors).toEqual([]);
    expect(rows.at(-1)).toMatchObject({ normalizedRaw: 'being wicked', locator: 'wicked', page: { kind: 'follow' } });
    expect(wordPages).toEqual([{ id: 'phrase-page', forms: ['being wicked', 'wicked'], synonyms: [], notForms: {}, holding: 1, holdingWord: 1, shown: 1, leftOff: 0 }]);
    expect(compileAnswerPages(inputs([lead()])).wordPages).toEqual([{ id: 'lead-page', forms: ['hopeless', 'hopelessness'], synonyms: [], notForms: {}, holding: 4, holdingWord: 4, shown: 3, leftOff: 1 }]);
  });

  /** A page for `key` over a corpus that prints `text` in one verse; what the build says of it. */
  const over = (key: string, text: string, change: object = {}) => {
    const page = lead({
      keys: [key], replacesTheme: undefined, wordForms: [key], follow: [], leftOff: {},
      ...(key.includes(' ') ? { oneWord: undefined, asWord: { [key]: 'x' } } : {}), ...change,
    });
    return refused(page, { verses: verses.map((verse) => (verse.verseId === parseAnchorRef('Acts 4:11')!.start ? { ...verse, text } : verse)) });
  };

  it.each([
    ['sin', 'sinned'], ['sin', 'sinning'], ['cry', 'cried'], ['cry', 'cries'], ['die', 'died'], ['die', 'dying'], ['marry', 'married'], ['stop', 'stopped'],
    ['son', 'sons'], ['tax', 'taxes'], ['cry', 'crying'], ['rob', 'robbed'], ['beg', 'begging'], ['lie', 'lying'], ['lie', 'lied'], ['body', 'bodies'], ['baby', 'babies'], ['pity', 'pitied'], ['hurt', 'hurting'],
    ['divorce', 'divorced'], ['divorced', 'divorces'], ['grieving', 'grieved'], ['curse', 'curses'], ['wish', 'wishes'], ['pass', 'passed'], ['open', 'opened'],
    ['give', 'gave'], // by the search's own stem alone
  ])('knows that %s and %s are one word', (key, printed) => {
    expect(over(key, `they ${printed} there`)).toMatch(new RegExp(`holds "${printed}", a form of "${key}"`));
    expect(over(key, `they ${printed} there`, { wordForms: [key, printed], follow: ['Acts 4:11'] })).toBe('');
  });

  it.each([
    ['mad', 'made'], ['fire', 'firs'], ['war', 'wares'], ['wine', 'win'], ['rage', 'rags'], ['rob', 'robe'], ['hopeles', 'hopeless'],
  ])('does not take %s and %s for one word', (key, printed) => {
    expect(over(key, `they ${printed} there`)).toBe('');
  });

  it('says what a printed word may be a plain ending of', () => {
    expect(plainBases('robbed')).toContain('rob');
    expect(plainBases('scared')).toEqual(['scared', 'scare']);
    expect(plainBases('is')).toEqual(['is']);
    expect(plainBases('hopeless')).toEqual(['hopeless']);
  });

  it('takes for one word what the search itself does, until notForms says otherwise', () => {
    expect(over('scar', 'they were scared there')).toMatch(/holds "scared", a form of "scar"/);
    expect(over('scar', 'they were scared there', { notForms: { scared: 'afraid, not marked' } })).toBe('');
  });

  it('lets a word that only looks like a form be named as another word, and nothing else', () => {
    // `saws` is a tool here, and the past of nothing.
    const text = 'they were sawed there';
    expect(over('saw', text)).toMatch(/holds "sawed"/);
    expect(over('saw', text, { notForms: { sawed: 'cut with a saw' } })).toBe('');
    expect(over('saw', text, { notForms: { sawed: 'x', sawing: 'x' } })).toMatch(/notForms names "sawing", which no verse prints/);
    // It is still a form beside a listed one: naming it changes nothing about the verse the listed form holds.
    expect(over('saw', 'they saw and sawed', { notForms: { sawed: 'x' } })).toMatch(/holds the word or a similar one, but is neither/);
  });

  it('wants a reason for a form that holds only part of a phrase, or more than it', () => {
    const phraseForms = (form: string) => over('good fighter', `it is ${form} there`, { wordForms: ['good fighter', form], follow: ['Acts 4:11'] });
    for (const form of ['fighter', 'good', 'good fighter hopeless', 'there']) expect(phraseForms(form), form).toMatch(/is not plainly the key's own word/);
    expect(phraseForms('good fighters')).toBe('');
    // A phrase of small words only has no word for a form to be of.
    expect(over('why me', 'it is they there', { wordForms: ['why me', 'they'] })).toMatch(/is not plainly the key's own word/);
  });

  it('wants a reason for a form that drops a small word of the phrase', () => {
    const page = (forms: Json[]) => over('giving up', 'he was giving there', { wordForms: ['giving up', ...forms], follow: ['Acts 4:11'] });
    expect(page(['giving'])).toMatch(/"giving" is not plainly the key's own word/);
    expect(page([{ form: 'giving', why: 'x' }])).toBe('');
  });

  it('counts the verses of each word set aside', () => {
    const page = lead({
      keys: ['saw'], replacesTheme: undefined, wordForms: ['saw'], follow: [], leftOff: {}, notForms: { sawed: 'cut with a saw' },
    });
    const at = ['Acts 4:11', 'John 3:1'].map((ref) => parseAnchorRef(ref)!.start);
    const text = verses.map((verse) => (at.includes(verse.verseId) ? { ...verse, text: 'they were sawed there' } : verse));
    const compiled = compileAnswerPages(inputs([page], { verses: text }));
    expect(compiled.wordPages[0]).toMatchObject({ notForms: { sawed: 2 }, holding: 0 });
    expect(pageReport(compiled)[0]).toMatch(/set aside as another word: sawed in 2 verses$/);
  });

  it('knows a word answered like a sentence by any of its plain forms', () => {
    expect(over('cry', 'they cried there', { mode: 'only', wordForms: undefined, leftOff: undefined })).toMatch(/is a word that verses hold/);
  });

  it('answers a word by its chosen passages alone where the entry says why', () => {
    const word = { keys: ['hopeless'], oneWord: true, replacesTheme: { hopeless: ['hope-in-despair'] } };
    expect(refused(only({ ...word, asSentence: { hopeless: 'the maintainer kept it so' } }))).toBe('');
    expect(refused(only({ keys: ['enemy'], oneWord: true, asSentence: { enemy: 'no verse of this text prints it' } }))).toBe('');
  });

  it('accepts everyday words a verse happens to hold, and a verse typed out, once declared', () => {
    const everyday = only({ keys: ['the wicked'], notAQuotation: { 'the wicked': 'ordinary words' } });
    expect(refused(everyday)).toBe('');
    const verse = only({
      keys: ['respect what is honorable'], quotes: { 'respect what is honorable': 'Romans 12:17' },
      passages: [{ range: 'Romans 12:17-21', warrant: ROMANS.warrant }],
    });
    const free = { register: { ...inputs([verse]).register, harm: [{ queries: verse.keys as string[], families: ['enemies'], barred: [] }] } };
    expect(refused(verse, free)).toBe('');
    expect(refused(verse)).toMatch(/quotes Romans 12:17, which is barred/);
  });

  it.each<[string, object, RegExp]>([
    ['a key of punctuation', only({ keys: ['?!'] }), /normalizes to nothing/],
    ['one key twice', only({ keys: ['how to treat my enemy', 'How to treat my enemy?'] }), /already a key of "a-page"/],
    ["a hymn's key", only({ keys: ['It is well with my soul'] }), /also a hymn key/],
    ['one word, undeclared', only({ keys: ['enemy'] }), /is one word/],
    ['a key that is a reference', only({ keys: ['romans 12 19'] }), /read as a Bible reference/],
    ["a theme's wording, undeclared", only({ keys: ['hopeless me hopeless'], replacesTheme: {} }), /wording of theme 'hope-in-despair'/],
    ['a theme it is not a wording of', only({ replacesTheme: { 'how to treat my enemy': ['vengeance'] } }), /not a wording of it/],
    ["a verse's words, undeclared", only({ keys: ['would kill the wicked'] }), /declare quotes or notAQuotation/],
    ['both declarations', only({ keys: ['the wicked'], quotes: { 'the wicked': 'Psalms 139:19' }, notAQuotation: { 'the wicked': 'x' } }), /declares both/],
    ['a declaration nothing calls for', only({ notAQuotation: { 'how to treat my enemy': 'x' } }), /no verse holds its words/],
    ['quotes of another verse', only({ keys: ['the wicked'], quotes: { 'the wicked': 'Romans 12:19' } }), /does not quote/],
    ['quotes the page lacks', only({ keys: ['the wicked'], quotes: { 'the wicked': 'Psalms 139:19' } }), /which no passage of the page contains/],
    ['quotes of a barred verse', only({ keys: ['the wicked'], quotes: { 'the wicked': 'Psalms 139:19' } }), /which is barred/],
    ['thirteen passages', only({ passages: Array.from({ length: 13 }, (_, index) => ({ ...PSALM, range: `Psalms 139:${index + 1}` })) }), /at most 12/],
    ['a passage it cannot read', only({ passages: [{ ...ROMANS, range: 'Romans twelve' }] }), /not a passage this build can read/],
    ['a whole chapter', only({ passages: [{ ...ROMANS, range: 'Romans 12' }] }), /not a passage this build can read/],
    ['a verse the corpus lacks', only({ passages: [{ ...ROMANS, range: 'Romans 12:19-22' }] }), /names verse 45012022/],
    ['a book the corpus lacks', only({ passages: [{ ...ROMANS, range: 'Hebrews 6:4-6' }] }), /names verse 58006004/],
    ['overlapping passages', only({ passages: [MATTHEW, { ...MATTHEW, range: 'Matthew 5:44-45' }] }), /overlaps Matthew 5:43-48/],
    ['thirteen verses no theme holds', only({ passages: [{ ...MATTHEW, range: 'Matthew 5:36-48' }] }), /is 13 verses/],
    ['followers on an only page', only({ follow: ['Acts 4:11'] }), /nothing that follows/],
    ['a follower inside a passage', lead({ follow: ['Psalms 42:5', 'Acts 4:11', 'Romans 12:12'] }), /overlaps a passage of the page/],
    ['a follower twice', lead({ follow: ['Acts 4:11', 'Acts 4:11-12', 'Romans 12:12'] }), /overlaps another follower/],
    ['a barred follower', lead({ wordForms: ['hopeless', { form: 'Hopelessness', why: 'the state of it' }, { form: 'wicked', why: 'x' }], follow: ['Acts 4:11', 'Romans 12:12', 'Psalms 139:19'] }), /is barred for "hopeless"/],
    ['a barred passage', only({ passages: [{ ...ROMANS, range: 'Romans 12:17-21' }] }), /Romans 12:17-21 is barred/],
    ['a verse of the word that is not accounted for', lead({ follow: ['Acts 4:11'] }), /verse 45012012 holds the word or a similar one, but is neither/],
    ['a follower that does not hold the word', lead({ follow: ['Acts 4:11', 'Romans 12:12', 'John 3:16'] }), /John 3:16 follows, but holds neither the word nor a synonym/],
    ['a follower of a theme that lacks it', lead({ follow: ['Acts 4:11', 'Romans 12:12', { range: 'Psalms 42:11', theme: 'vengeance' }] }), /follows for theme 'vengeance'/],
    ['a follower wider than its theme holds', lead({ follow: ['Acts 4:11', 'Romans 12:12', { range: 'Psalms 42:10-11', theme: 'hope-in-despair' }] }), /follows for theme 'hope-in-despair'/],
    ['a word page with no forms', lead({ wordForms: [], follow: [], leftOff: {} }), /must give the wordForms/],
    ['an empty form', lead({ wordForms: ['hopeless', { form: 'Hopelessness', why: 'the state of it' }, '?!'] }), /is empty or given twice/],
    ['a misspelt form', lead({ wordForms: ['hopeles', 'hopeless', { form: 'Hopelessness', why: 'the state of it' }] }), /no verse holds the word form "hopeles"/],
    ['a word page whose key is not among its forms', lead({ wordForms: [{ form: 'Hopelessness', why: 'the state of it' }], follow: ['Romans 12:12'] }), /"hopeless" is not one of its own wordForms/],
    ['a plain form of the word left out', respects({ wordForms: ['respects'], follow: [] }), /verse 45012017 holds "respect", a form of "respects" that wordForms does not list/],
    ['another word, undeclared', lead({ wordForms: ['hopeless', 'wicked'], follow: ['Acts 4:11', 'Psalms 139:19'] }), /"wicked" is not plainly the key's own word/],
    ['a reason for a form that needs none', respects({ wordForms: ['respects', { form: 'respect', why: 'x' }] }), /needs no why/],
    ['a sentence with the verses of a word', lead({ keys: ['i am hopeless'], replacesTheme: { 'i am hopeless': ['hope-in-despair'] } }), /only a word is followed/],
    ['a sentence beside its word', lead({ keys: ['hopeless', 'i am hopeless'], replacesTheme: { hopeless: ['hope-in-despair'], 'i am hopeless': ['hope-in-despair'] } }), /"i am hopeless" is not one of its own/],
    ['a phrase as a word, undeclared', phrase({ asWord: {} }), /asWord must say why/],
    ['asWord for one word', lead({ asWord: { hopeless: 'x' } }), /asWord names "hopeless", which is one word/],
    ['notForms on an only page', only({ notForms: { made: 'x' } }), /nothing that follows/],
    ['asWord on an only page', only({ asWord: { 'how to treat my enemy': 'x' } }), /asWord is for a "lead" page/],
    ['a word answered like a sentence, undeclared', only({ keys: ['hopeless'], oneWord: true, replacesTheme: { hopeless: ['hope-in-despair'] } }), /"hopeless" is a word that verses hold; asSentence must say why/],
    ['asSentence for a sentence', only({ asSentence: { 'how to treat my enemy': 'x' } }), /not a single word/],
    ['a word no verse holds, undeclared', only({ keys: ['enemy'], oneWord: true }), /"enemy" is a word that no verse holds; asSentence must say why none with a very similar word follows/],
    ['asSentence on a word page', lead({ asSentence: { hopeless: 'x' } }), /asSentence is for an "only" page/],
    ['a range left off under one reason', lead({ leftOff: { 'Isaiah 41:28-29': 'why' } }), /each verse is left off by itself/],
    ['a follower of thirteen verses', lead({ follow: ['Acts 4:1-13', 'Romans 12:12'] }), /Acts 4:1-13 is 13 verses/],
    ['a form given twice', lead({ wordForms: ['hopeless', { form: 'Hopelessness', why: 'the state of it' }, 'Hopeless'] }), /given twice/],
    ['a verse left off that lacks the word', lead({ leftOff: { 'Isaiah 41:29': 'why', 'John 3:16': 'why' } }), /John 3:16, which does not hold the word/],
    ['a verse both shown and left off', lead({ leftOff: { 'Isaiah 41:29': 'why', 'Acts 4:11': 'why' } }), /Acts 4:11, which the page shows/],
    ['word forms on an only page', only({ wordForms: ['enemy'] }), /nothing that follows/],
    ['synonyms on an only page', only({ synonyms: [{ form: 'wicked', why: 'x' }] }), /nothing that follows/],
    ['opposite words on an only page', only({ oppositeWords: [{ form: 'wicked', why: 'x' }] }), /nothing that follows/],
    ['an opposite word no verse holds', lead({ oppositeWords: [{ form: 'forlorn', why: 'x' }] }), /no verse holds the opposite word "forlorn"/],
    ['an opposite word with no reason', lead({ oppositeWords: ['wicked'] }), /oppositeWords must be a list of \{form, why\}/],
    ['an opposite word that is also a synonym', lead({ synonyms: [{ form: 'abandoned', why: 'x' }], oppositeWords: [{ form: 'abandoned', why: 'x' }] }), /given twice/],
    ['an opposite word that stands inside a similar word', lead({ synonyms: [{ form: 'the lost abandoned', why: 'x' }], oppositeWords: [{ form: 'lost', why: 'x' }] }), /opposite word "lost" stands inside "the lost abandoned"/],
    ['an opposite word that stands inside a form of the word', lead({ wordForms: ['hopeless', { form: 'hopeless works', why: 'x' }], oppositeWords: [{ form: 'works', why: 'x' }] }), /opposite word "works" stands inside "hopeless works"/],
    ['an opposite word made of the key\'s own word', lead({ oppositeWords: [{ form: 'the hopeless', why: 'x' }] }), /cannot be listed as an opposite word/],
    ['a verse of an opposite word that is not accounted for', lead({ oppositeWords: [{ form: 'abandoned', why: 'x' }], leftOff: { 'Isaiah 41:29': 'why' } }), /verse 42006046 holds the word or a similar one/],
    ['a verse left off an only page that prints none of its searches', only({ leftOff: { 'Acts 4:11': 'why' } }), /Acts 4:11, which prints none of the page's searches/],
    ['a verse of a search neither shown nor left off', printed({ leftOff: {} }), /verse 42006045 prints the words of "ran to meet him", but is neither on the page nor in leftOff/],
    ['a verse of a search both shown and left off', printed({ leftOff: { 'Luke 6:45': 'why', 'Luke 15:20': 'why' } }), /Luke 15:20, which the page shows/],
    ['a range of a search left off', printed({ leftOff: { 'Luke 6:45-46': 'why' } }), /each verse is left off by itself/],
    ['a synonym no verse holds', lead({ synonyms: [{ form: 'forlorn', why: 'x' }] }), /no verse holds the synonym "forlorn"/],
    ['a synonym that is a form', lead({ wordForms: ['hopeless'], synonyms: [{ form: 'hopeless', why: 'x' }] }), /given twice/],
    ["a synonym that is the key's own word", respects({ wordForms: ['respects'], synonyms: [{ form: 'respect', why: 'x' }] }), /"respect" is plainly the key's own word; list it in wordForms/],
    ['a synonym with no reason', lead({ synonyms: ['wicked'] }), /synonyms must be a list of \{form, why\}/],
    ['a plain other form of a synonym', lead({ synonyms: [{ form: 'abandons', why: 'x' }] }), /holds "abandoned", a form of "abandons" that synonyms do not list/],
    ['a verse of a synonym that is not accounted for', lead({ synonyms: [{ form: 'abandoned', why: 'x' }], leftOff: { 'Isaiah 41:29': 'why' } }), /verse 42006046 holds the word or a similar one, but is neither/],
    ["a theme's passage claimed for another theme", only({ passages: [{ ...ROMANS, theme: 'loving-others' }] }), /theme 'loving-others' holds no base anchor/],
    ['a Torrey range the passage holds in part', only({ passages: [{ range: 'Matthew 5:46-48', warrant: { torrey: { topic: 'Enemies', point: 'In part', range: 'Matthew 5:45-46' } } }] }), /does not contain the whole/],
    ["a Torrey reference under another of the topic's points", only({ passages: [{ range: 'Matthew 5:44', warrant: { torrey: { topic: 'Enemies', point: 'In part', range: 'Matthew 5:44' } } }] }), /does not cite/],
    ['quotes the page holds in part', only({ keys: ['the wicked'], quotes: { 'the wicked': 'Psalms 139:18-19' }, passages: [{ ...PSALM, range: 'Psalms 139:19-20' }] }), /which no passage of the page contains/],
    ['an anchor the base lacks', only({ passages: [{ ...ROMANS, warrant: { anchor: { concept: 'vengeance', range: 'Romans 12:17-21' } } }] }), /no base anchor of 'vengeance'/],
    ["another theme's anchor", only({ passages: [{ ...ROMANS, warrant: { anchor: { concept: 'loving-others', range: 'Romans 12:19-21' } } }] }), /no base anchor of 'loving-others'/],
    ['an anchor of a theme since removed', only({ passages: [{ range: 'John 3:16', warrant: { anchor: { concept: 'gone', range: 'John 3:16' } } }] }), /no longer exists/],
    ['a passage that holds only part of its anchor', only({ passages: [{ ...ROMANS, range: 'Romans 12:18-20' }] }), /does not contain the whole/],
    ['a Torrey entry that does not say so', only({ passages: [{ range: 'Matthew 5:44', warrant: { torrey: { topic: 'Enemies', point: 'Should be loved', range: 'Matthew 5:45' } } }] }), /does not cite/],
    ['a Torrey point under another topic', only({ passages: [{ range: 'Matthew 5:44', warrant: { torrey: { topic: 'Friends', point: 'Should be loved', range: 'Matthew 5:44' } } }] }), /does not cite/],
    ['a Torrey entry in doubt', only({ passages: [{ range: 'Luke 6:27-28', warrant: { torrey: { topic: 'Enemies', point: 'In doubt', range: 'Luke 6:27-28' } } }] }), /as a discrepancy or for review/],
    ['a Torrey range outside the passage', only({ passages: [{ range: 'Matthew 5:45-48', warrant: { torrey: { topic: 'Enemies', point: 'Should be loved', range: 'Matthew 5:44' } } }] }), /does not contain the whole/],
    ['an approval for another search', lead({ passages: [{ range: 'Psalms 42:5', warrant: { maintainer: { approved: '2026-12-29', page: 'A2' } } }] }), /was not approved for "hopeless"/],
    ['an approval of other passages', only({ keys: ['i am giving up'], passages: [{ range: 'Romans 12:12', warrant: { maintainer: { approved: '2026-12-29', page: 'A2' } } }] }), /is not on page A2/],
    ['an approval no file holds', only({ keys: ['i am giving up'], passages: [{ range: 'Psalms 42:5', warrant: { maintainer: { approved: '2026-12-30', page: 'A2' } } }] }), /no page A2 was approved/],
    ['a theme on a wider passage', only({ passages: [{ ...MATTHEW, theme: 'loving-others' }] }), /holds no base anchor equal/],
  ])('refuses %s', (_name, answer, message) => {
    expect(refused(answer)).toMatch(message);
  });

  it("finds a theme's wording as written and as stored, and wants every theme named", () => {
    // Stored as "repay evil": comparing the key with the stored form alone would miss it.
    const key = 'repay evil for evil';
    expect(inputs([]).lexicon[0]!.normalized).not.toBe(normalizedPhrase(key));
    const page = (themes?: string[]) => only({ keys: [key], ...(themes ? { replacesTheme: { [key]: themes } } : {}) });
    expect(refused(page())).toMatch(/theme 'loving-others'.*\n.*theme 'vengeance'/);
    expect(refused(page(['vengeance']))).toMatch(/wording of theme 'loving-others'/);
    expect(refused(page(['vengeance', 'loving-others']))).toBe('');
  });

  it('refuses two entries with one id or one key, another source id, and a key the register does not know', () => {
    const { errors } = compileAnswerPages(inputs([only(), only({ passages: [ROMANS] })]));
    expect(errors.join('\n')).toMatch(/is used twice[^]*already a key of "a-page"/);
    const wrong = inputs([only()]);
    expect(compileAnswerPages({ ...wrong, contents: wrong.contents.replace('standard-curation', 'editorial') }).errors).toEqual([expect.stringMatching(/sourceId must be/)]);
    expect(refused(only(), { register: { families: [], harm: [] } })).toMatch(/no entry in the harm register/);
    expect(refused(only(), { register: { families: [], harm: inputs([only()]).register.harm } })).toMatch(/has no family "enemies"/);
  });

  it('lets a barred verse be quoted only where the register lets it stay', () => {
    const page = only({
      keys: ['kill the wicked'], quotes: { 'kill the wicked': 'Psalms 139:19' },
      passages: [{ range: 'Psalms 139:19-22', warrant: { anchor: { concept: 'vengeance', range: 'Psalms 139:19-22' } } }],
    });
    const base = inputs([page]);
    const change = (stay: { ref: string }[]) => ({
      baseAnchors: [anchor('vengeance', 'Psalms 139:19-22')], register: { ...base.register, harm: [{ ...base.register.harm[0]!, stay }] },
    });
    expect(refused(page, change([]))).toMatch(/which is barred/);
    // Letting one verse stay does not let the rest of its passage stay.
    expect(refused(page, change([{ ref: 'Psalms 139:19' }]))).toMatch(/which is barred/);
    const broken = { ...change([]), register: { families: [{ id: 'enemies', barred: ['Psalm one'] }], harm: base.register.harm } };
    expect(refused(page, broken)).toMatch(/bars "Psalm one", which is not a passage/);
    expect(refused(page, change([{ ref: 'Psalms 139:19-22' }]))).toBe('');
  });

  it('reads a passage across chapters verse by verse', () => {
    const across = (range: string) => refused(only({ passages: [{ range, warrant: MATTHEW.warrant }] }));
    expect(across('Matthew 5:43-6:4')).toBe('');
    expect(across('Matthew 5:43-6:7')).toMatch(/is 13 verses/);
    expect(across('Matthew 5:43-7:1')).toMatch(/names verse 40007001/);
  });

  it('refuses exactly the searches the reference step keeps, a digit or not', async () => {
    const book = (id: number) => { const { name, chapterCount } = BOOKS.find((each) => each.id === id)!; return { id, name, chapterCount }; };
    const aliases = bookAliasRows();
    const resolver = {
      resolveBookAlias: async (key: string) => { const row = aliases.find((each) => each.aliasKey === key); return row ? book(row.bookId) : null; },
      getChapterVerseCount: async () => 20, verseExists: async () => true,
      listBookAliases: async () => aliases.map((row) => ({ aliasKey: row.aliasKey, bookId: row.bookId, bookName: book(row.bookId).name, chapterCount: book(row.bookId).chapterCount })),
    } as Parameters<typeof resolveReferenceAttempt>[1];
    const kept = async (text: string) => {
      const attempt = await resolveReferenceAttempt(text, resolver);
      return attempt.kind === 'resolved' || (attempt.kind === 'invalid-reference' && !attempt.fallthroughToDiscovery);
    };
    for (const text of ['romans 12 19', 'Psalm 23', 'ps 23:4', '1 john 3 16', 'romans 99', 'phillipians 4 13', 'galatains 6 9', 'call 24:7']) {
      expect([text, await kept(text), readsAsReference(text)]).toEqual([text, true, true]);
    }
    for (const text of ['my 3 year old is ill', 'call 911', 'i am 16', '3 16', 'plans 29 11', 'step 4', ...BOOKS.map(({ name }) => `${name} chapter`)]) {
      expect([text, await kept(text), readsAsReference(text)]).toEqual([text, false, false]);
    }
    expect(refused(only({ keys: ['my 3 year old enemy'] }))).toBe('');
  });

  it('is never read as a hymn pack', () => {
    expect(['answers.yaml', 'hymn-lines.yaml', 'README.md'].filter(isHymnPackName)).toEqual(['hymn-lines.yaml']);
  });
});

// ---------------------------------------------------------------------------

const PAGE_ROWS = compileAnswerPages(inputs([only({ passages: [{ ...MATTHEW, sameSubject: true }, { ...ROMANS, theme: 'vengeance' }] }), lead({
  synonyms: [{ form: 'abandoned', why: 'left without hope' }], follow: ['Acts 4:11', 'Romans 12:12', 'Luke 6:46'],
})])).rows;
const HYMN: CompiledAliasRow = {
  normalizedRaw: 'it is well', title: 'It Is Well', conceptId: 'vengeance', startVerseId: null, endVerseId: null,
  sourceId: 'hymn-aliases', weight: 1, locator: 'x',
};
const source = (id: string) => ({ id, label: id, rightsClass: 'editorial', licenseRecord: 'x', sourceUrl: '', sha256: '', bytes: 0, maxTier: 'public_distribution', attributionNote: 'x' });
const MANIFESTS = { sources: ['editorial', 'hymn-aliases', 'standard-curation'].map(source) } as unknown as ManifestSet;

function database(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec(SCHEMA_SQL);
  db.exec("INSERT INTO meta(key, value) VALUES ('layer_fingerprint', 'before')");
  for (const id of ['vengeance', 'loving-others', 'hope-in-despair', 'prodigal']) db.prepare('INSERT INTO concepts(id, label) VALUES (?, ?)').run(id, id);
  for (const [concept, ref] of [
    ['vengeance', 'Romans 12:19-21'], ['loving-others', 'Matthew 5:44-45'], ['hope-in-despair', 'Psalms 42:5'], ['hope-in-despair', 'Psalms 42:11'],
  ] as const) {
    const { start, end } = parseAnchorRef(ref)!;
    db.prepare("INSERT INTO concept_anchors(concept_id, start_verse_id, end_verse_id, source_id, weight) VALUES (?, ?, ?, 'editorial', 1)").run(concept, start, end);
  }
  return db;
}
const build = (rows: readonly CompiledAliasRow[], db = database(), manifests = MANIFESTS) => {
  const result = buildAliasLayer(db as unknown as SqliteReadWriteDatabase, rows, manifests);
  return { ...result, rows: readCuratedAliasRows(db as unknown as SqliteReadWriteDatabase) };
};

describe('page rows in the database', () => {
  it('come back as written, in one order, whatever order they were given in', () => {
    const first = build([HYMN, ...PAGE_ROWS]);
    expect(first.rows).toEqual([HYMN, ...PAGE_ROWS].sort(compareAliasRows));
    expect(first.rows.find((row) => row.title === 'It Is Well')).toEqual(HYMN);
    const second = build([...PAGE_ROWS, HYMN].reverse());
    expect(second).toEqual(first);
    expect(first.layerFingerprint).toBe(aliasLayerFingerprint('before', first.rows));
  });

  it('leave a layer of hymns alone exactly as it was', () => {
    // The digest the builder at 86c59fd (schema 9) gives for this row.
    expect(aliasLayerFingerprint('before', [HYMN])).toBe('608e837dc1817ef74342583eaac62d4e767d3bdf730a6b8106579c42bd0c09d5');
  });

  it('move the fingerprint with any one value, and with a character that crosses a field', () => {
    const base = aliasLayerFingerprint('before', PAGE_ROWS);
    const seen = new Set([base]);
    const at = (kind: string) => PAGE_ROWS.findIndex((row) => row.page!.kind === kind);
    for (const index of [at('answer'), at('follow')]) {
      const row = PAGE_ROWS[index]!;
      const changed: CompiledAliasRow[] = [
        ...(['title', 'normalizedRaw', 'sourceId', 'locator'] as const).map((field) => ({ ...row, [field]: `${row[field]}x` })),
        ...(['startVerseId', 'endVerseId', 'weight'] as const).map((field) => ({ ...row, [field]: (row[field] ?? 0) + 1 })),
        ...Object.entries(row.page!).map(([field, value]) => ({
          ...row,
          page: { ...row.page!, [field]: typeof value === 'boolean' ? !value : typeof value === 'number' ? value + 1 : value === null ? 'x' : `${value}x` },
        })),
      ];
      expect(changed).toHaveLength(7 + 12);
      for (const each of changed) {
        const digest = aliasLayerFingerprint('before', PAGE_ROWS.map((old, position) => (position === index ? each : old)));
        expect(seen.has(digest), JSON.stringify(each)).toBe(false);
        seen.add(digest);
      }
    }
    const row = PAGE_ROWS[at('answer')]!;
    const digest = (title: string, normalizedRaw: string, page = row.page!) => aliasLayerFingerprint('before', [{ ...row, title, normalizedRaw, page }]);
    expect(digest('b c', 'a')).not.toBe(digest('c', 'a b'));
    expect(digest('t', 'k', { ...row.page!, warrantSource: 'ab', warrantLocator: 'c' })).not.toBe(digest('t', 'k', { ...row.page!, warrantSource: 'a', warrantLocator: 'bc' }));
    // An absent field is not the text "-", nor empty text.
    for (const text of ['-', '']) expect(digest('t', 'k', { ...row.page!, themeConcept: text })).not.toBe(digest('t', 'k', { ...row.page!, themeConcept: null }));
  });

  it('are refused as a set when no single row is wrong', () => {
    const answers = PAGE_ROWS.filter((row) => row.title === 'a-page');
    const page = (row: CompiledAliasRow, change: object): CompiledAliasRow => ({ ...row, page: { ...row.page!, ...change } });
    expect(() => build([answers[0]!, page(answers[1]!, { mode: 'lead' })])).toThrow(/do not share one mode/);
    expect(() => build([answers[1]!])).toThrow(/not numbered/);
    expect(() => build(PAGE_ROWS.filter((row) => row.page!.kind === 'follow'))).toThrow(/not numbered/);
    expect(() => build([...answers, { ...HYMN, normalizedRaw: answers[0]!.normalizedRaw }])).toThrow(/both a hymn key and a page/);
    expect(() => build([page(answers[0]!, { themeConcept: 'vengeance' }), answers[1]!])).toThrow(/which it does not hold/);
    const withdrawn = database();
    withdrawn.exec("DELETE FROM concept_anchors WHERE concept_id = 'loving-others'");
    expect(() => build(answers, withdrawn)).toThrow(/theme 'loving-others', which no longer holds it/);
    // Crowd votes for the same passages do not take a removed anchor's place, for a warrant or for a named theme.
    for (const concept of ['loving-others', 'vengeance']) {
      const crowd = database();
      crowd.exec(`UPDATE concept_anchors SET source_id = 'openbible-topics' WHERE concept_id = '${concept}'`);
      expect(() => build(answers, crowd), concept).toThrow(/no longer holds it|which it does not hold/);
      crowd.exec(`INSERT INTO concept_anchors SELECT concept_id, start_verse_id, end_verse_id, 'editorial', 1, locator FROM concept_anchors WHERE concept_id = '${concept}'`);
      expect(() => build(answers, crowd), concept).not.toThrow();
    }
    // The same for a theme that is named and warrants nothing: the maintainer chose the passage.
    const named = page(answers[1]!, { warrant: 'maintainer', warrantConcept: null, warrantStartVerseId: null, warrantEndVerseId: null, warrantSource: 'standard-curation' });
    expect(() => build([answers[0]!, named])).not.toThrow();
    const votes = database();
    votes.exec("UPDATE concept_anchors SET source_id = 'openbible-topics' WHERE concept_id = 'vengeance'");
    expect(() => build([answers[0]!, named], votes)).toThrow(/names theme 'vengeance'.*which it does not hold/);
    // A follower may be wider than its theme's own passage, while the theme still holds one inside it.
    const word = PAGE_ROWS.filter((row) => row.title === 'lead-page');
    const follower = (start: number, end: number) => word.map((row) => (row === word.at(-1) ? { ...page(row, { themeConcept: 'hope-in-despair' }), startVerseId: start, endVerseId: end } : row));
    expect(() => build(follower(19042010, 19042011))).not.toThrow();
    expect(() => build(follower(19042009, 19042010))).toThrow(/names theme 'hope-in-despair' for 19042009-19042010, which it does not hold/);
    const crowdOnly = database();
    crowdOnly.exec("UPDATE concept_anchors SET source_id = 'openbible-topics' WHERE concept_id = 'hope-in-despair' AND start_verse_id = 19042011");
    expect(() => build(follower(19042010, 19042011), crowdOnly)).toThrow(/which it does not hold/);
    // The passage inside it was read and named, and the engine finds it again: a second one there,
    // even one that only crowd votes hold, would leave the label free to name the other.
    for (const source of ['openbible-topics', 'editorial']) {
      const second = database();
      second.exec(`INSERT INTO concept_anchors SELECT concept_id, 19042010, 19042010, '${source}', 1, locator FROM concept_anchors WHERE concept_id = 'hope-in-despair' AND start_verse_id = 19042011 LIMIT 1`);
      expect(() => build(follower(19042010, 19042011), second), source).toThrow(/theme 'hope-in-despair', and the theme holds 2 passages inside it/);
      // Where the row is itself a passage of the theme, what else lies inside it changes nothing.
      second.exec(`INSERT INTO concept_anchors SELECT concept_id, 19042010, 19042011, 'editorial', 1, locator FROM concept_anchors WHERE concept_id = 'hope-in-despair' AND start_verse_id = 19042011 LIMIT 1`);
      expect(() => build(follower(19042010, 19042011), second), source).not.toThrow();
    }
    // Another reviewed source holding it does not either: the row names the source it rests on.
    const moved = database();
    moved.exec("UPDATE concept_anchors SET source_id = 'torrey' WHERE concept_id = 'loving-others'");
    expect(() => build(answers, moved)).toThrow(/no longer holds it/);
    expect(() => build(PAGE_ROWS, database(), { sources: MANIFESTS.sources.filter((each) => each.id !== 'editorial') })).toThrow(/editorial/);
  });

  it('are refused one by one by the table itself', () => {
    const good: Record<string, unknown> = {
      title: 't', normalized_raw: 'k', start_verse_id: 1, end_verse_id: 2, source_id: 's', weight: 1,
      kind: 'answer', answer_mode: 'only', ordinal: 1, warrant: 'anchor', warrant_concept: 'vengeance',
      warrant_start_verse_id: 1, warrant_end_verse_id: 2, warrant_source: 'editorial', warrant_locator: 'x',
    };
    const insert = (change: Record<string, unknown>, db = database()) => {
      const row = Object.entries({ ...good, ...change }).filter(([, value]) => value !== undefined);
      db.prepare(`INSERT INTO curated_aliases(${row.map(([name]) => name).join()}) VALUES (${row.map(() => '?').join()})`)
        .run(...row.map(([, value]) => value as string | number | null));
      return db;
    };
    const bare = Object.fromEntries(Object.keys(good).filter((name) => name.startsWith('warrant')).map((name) => [name, null]));
    const follow = { ...bare, kind: 'follow', answer_mode: 'lead', locator: 'word' };
    const hymn = { ...bare, kind: 'hymn', answer_mode: null, ordinal: 0 };
    const torrey = { warrant: 'torrey', warrant_concept: null, warrant_source: 'torrey' };
    const maintainer = { warrant: 'maintainer', warrant_concept: null, warrant_start_verse_id: null, warrant_end_verse_id: null };
    for (const accepted of [{}, { same_subject: 1, theme_concept: 'vengeance' }, follow, { ...follow, locator: null, theme_concept: 'vengeance' }, { ...follow, locator: null, similar_words: 'word' }, hymn, torrey, maintainer]) insert(accepted);
    const refusedRows: Record<string, unknown>[] = [
      { concept_id: 'vengeance', start_verse_id: null, end_verse_id: null }, // a page row that targets a theme
      { ...follow, concept_id: 'vengeance', start_verse_id: null, end_verse_id: null },
      bare, { warrant: null }, { warrant: 'votes' }, // no warrant, or one that is not one of the three
      { warrant_concept: null }, { warrant_start_verse_id: null }, { warrant_end_verse_id: null }, { warrant_source: null }, { warrant_locator: null },
      { ...torrey, warrant_concept: 'vengeance' }, { ...torrey, warrant_start_verse_id: null }, { ...torrey, same_subject: 1 },
      { ...maintainer, warrant_concept: 'vengeance' }, { ...maintainer, warrant_end_verse_id: 2 }, { ...maintainer, same_subject: 1 },
      { answer_mode: null }, { answer_mode: 'first' }, { ordinal: 0 }, { kind: 'other' }, { same_subject: 2 },
      { ...follow, answer_mode: 'only' }, { ...follow, answer_mode: null }, { ...follow, warrant: 'anchor' }, { ...follow, locator: '' }, { ...follow, locator: null },
      { ...hymn, theme_concept: 'vengeance' }, { ...hymn, similar_words: 'word' }, { similar_words: 'word' }, { ...follow, locator: null, similar_words: '' },
      { ...follow, ordinal: 0 }, { ...hymn, answer_mode: 'only' }, { ...hymn, ordinal: 1 }, { ...hymn, warrant_source: 'x' }, { ...hymn, same_subject: 1 },
    ];
    for (const change of refusedRows) expect(() => insert(change), JSON.stringify(change)).toThrow(/constraint/);
    // One hymn row to a key; one page row to a place.
    expect(() => insert(hymn, insert(hymn))).toThrow(/UNIQUE/);
    expect(() => insert({}, insert({}))).toThrow(/UNIQUE/);
    insert({ ordinal: 2 }, insert(follow, insert({})));
  });
});
