/** The structure of `ontology/aliases/answers.yaml`: a malformed page is an error, never a page with less in it. */

import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { stringify } from 'yaml';

import { parseAnswersFile } from '../src/importers/aliasImporter.js';

const passage = { range: 'Romans 12:19-21', warrant: { anchor: { concept: 'vengeance', range: 'Romans 12:17-21' } }, theme: 'vengeance' };
const page = { id: 'a-page', mode: 'only', keys: ['a key', 'another key'], passages: [passage] };
const parse = (answers: unknown, rest: object = {}) => parseAnswersFile(stringify({ sourceId: 'standard-curation', answers, ...rest }));

describe('parseAnswersFile', () => {
  it('reads a page and fills in what it leaves out', () => {
    expect(parse([page])).toEqual({
      sourceId: 'standard-curation', errors: [],
      entries: [{ ...page, follow: [], wordForms: [], synonyms: [], leftOff: {}, oneWord: false, replacesTheme: {}, quotes: {}, notAQuotation: {}, asWord: {}, asSentence: {}, notForms: {} }],
    });
    const full = {
      ...page, id: 'full', mode: 'lead', keys: ['word'], oneWord: true, follow: ['Acts 4:11', { range: 'Isaiah 25:8', theme: 'grief' }], wordForms: ['word', 'words'], leftOff: { 'Job 3:11': 'why' },
      replacesTheme: { word: ['hope'] }, quotes: { word: 'Acts 4:11' }, notAQuotation: { word: 'why' },
      passages: [
        { range: 'John 3:16', warrant: { torrey: { topic: 'Love', point: 'p', range: 'John 3:16' } } },
        { range: 'John 3:17', warrant: { maintainer: { approved: '2026-12-29', page: 'A' } } },
      ],
    };
    expect(parse([full])).toMatchObject({
      errors: [], entries: [{ ...full, wordForms: [{ form: 'word' }, { form: 'words' }], follow: [{ range: 'Acts 4:11' }, { range: 'Isaiah 25:8', theme: 'grief' }] }],
    });
  });

  it.each<[string, unknown, RegExp]>([
    ['no id', { ...page, id: undefined }, /entry with an id/],
    ['an unknown field', { ...page, passage: [] }, /unknown field "passage"/],
    ['an unknown mode', { ...page, mode: 'first' }, /only or lead/],
    ['no keys', { ...page, keys: [] }, /has no keys/],
    ['a blank key', { ...page, keys: [' '] }, /list of text/],
    ['oneWord: false', { ...page, oneWord: false }, /only be true/],
    ['no passages', { ...page, passages: [] }, /has no passages/],
    ['a passage with no range', { ...page, passages: [{ warrant: passage.warrant }] }, /must have a range/],
    ['an unknown passage field', { ...page, passages: [{ ...passage, note: 'x' }] }, /unknown field "note"/],
    ['no warrant', { ...page, passages: [{ range: 'John 3:16' }] }, /exactly one warrant/],
    ['two warrants', { ...page, passages: [{ ...passage, warrant: { ...passage.warrant, maintainer: { approved: 'x', page: 'y' } } }] }, /exactly one warrant/],
    ['an unknown warrant', { ...page, passages: [{ ...passage, warrant: { crowd: { votes: '9' } } }] }, /exactly one warrant/],
    ['half a warrant', { ...page, passages: [{ ...passage, warrant: { anchor: { concept: 'vengeance' } } }] }, /exactly one warrant/],
    ['a follower with no range', { ...page, follow: [{ theme: 'grief' }] }, /follow must be a list/],
    ['followers that are not a list', { ...page, follow: 'Acts 4:11' }, /follow must be a list/],
    ['a follower with a field nobody knows', { ...page, follow: [{ range: 'Acts 4:11', theme: 'grief', themeRange: 'Acts 4:11', more: 1 }] }, /follow must be a list/],
    ['a follower with its theme\'s passage and no theme', { ...page, follow: [{ range: 'Acts 4:11', themeRange: 'Acts 4:11' }] }, /follow must be a list/],
    ['a word that is no form, for no reason', { ...page, notForms: { made: '' } }, /notForms must map/],
    ['a word form with no word', { ...page, wordForms: [''] }, /wordForms must be a list/],
    ['a word form with an empty reason', { ...page, wordForms: [{ form: 'grieve', why: '' }] }, /wordForms must be a list/],
    ['a word form with a stray field', { ...page, wordForms: [{ form: 'grieve', why: 'x', by: 'y' }] }, /wordForms must be a list/],
    ['asWord for a key it does not have', { ...page, asWord: { other: 'x' } }, /asWord names "other"/],
    ['asWord with no reason', { ...page, asWord: { [page.keys[0]!]: '' } }, /asWord for .* is malformed/],
    ['a verse left off for no reason', { ...page, leftOff: { 'Acts 4:11': '' } }, /leftOff must map/],
    ['sameSubject beside a warrant with no theme', { ...page, passages: [{ range: 'John 3:16', sameSubject: true, warrant: { maintainer: { approved: 'x', page: 'y' } } }] }, /only beside an anchor/],
    ['a theme that is no id', { ...page, passages: [{ ...passage, theme: 3 }] }, /must be a concept id/],
    ['declarations that are not a map', { ...page, quotes: ['John 3:16'] }, /must map a key/],
    ['a declaration for a key it lacks', { ...page, quotes: { 'third key': 'John 3:16' } }, /not one of its keys/],
    ['a declaration of nothing', { ...page, replacesTheme: { 'a key': [] } }, /is malformed/],
  ])('refuses %s', (_name, broken, message) => {
    const { entries, errors } = parse([page, broken]);
    expect(errors.join('\n')).toMatch(message);
    expect(entries.map((entry) => entry.id)).toEqual(['a-page']);
  });

  it('refuses a file that is not YAML, or lacks its lists', () => {
    expect(parseAnswersFile('a: [').errors).toHaveLength(1);
    expect(parseAnswersFile('').errors).toHaveLength(1);
    expect(parse({}).errors).toHaveLength(1);
    expect(parse([page], { hymns: [] }).errors.join()).toMatch(/unknown field "hymns"/);
  });
});

describe('the pages file of this repository', () => {
  const real = parseAnswersFile(readFileSync(new URL('../../ontology/aliases/answers.yaml', import.meta.url), 'utf8'));

  it('reads Psalm 73 through on the page it was split for: nothing stands between the two rows', () => {
    // The critic of the passages asked for Psalms 73:12-26. A row holds at most twelve verses, so it is two rows,
    // and the critic found the split sound on one condition: 73:21-26 ("For my soul was grieved") follows 73:12-20 directly.
    expect(real.errors).toEqual([]);
    const ranges = real.entries.find((entry) => entry.id === 'the-wicked-get-away')!.passages.map((each) => each.range);
    const first = ranges.indexOf('Psalms 73:12-20');
    expect(first).toBeGreaterThanOrEqual(0);
    expect(ranges[first + 1]).toBe('Psalms 73:21-26');
  });
});
