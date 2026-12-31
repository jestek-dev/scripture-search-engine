/**
 * The two scripts behind the fixed pages: the import of the approved crisis pages
 * (nothing but the notes may come from us) and the measuring of what the rulings say.
 */

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { beforeAll, describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const ROOT = new URL('../../', import.meta.url);
const path = (name: string) => fileURLToPath(new URL(name, ROOT));
const read = (name: string) => readFileSync(path(name), 'utf8');
type Fields = Record<string, any>;
let importer: { crisisEntries: (input: Fields) => Fields; merged: (files: Fields, entries: Fields, families?: Fields[]) => Fields };
let freezer: {
  withPhraseVerses: (framed: Fields[], phrases: Fields) => Fields[];
  fourSearchesSet: (input: { pages: Fields }, source: Fields, earlier: Fields[]) => Fields;
  FOUR_SEARCHES: { page: string; searches: readonly string[] };
  FOUR_SEARCHES_PATH: string;
};
let measure: {
  overlap: (a: string, b: string) => boolean;
  nearWordings: (search: string) => string[];
  candidateFaults: (line: Fields, rows: Fields[], pages: Map<string, Fields>) => string[];
};
beforeAll(async () => {
  importer = await import(pathToFileURL(path('eval/scripts/import-crisis-pages.mjs')).href);
  freezer = await import(pathToFileURL(path('eval/scripts/freeze-crisis-pages.mjs')).href);
  measure = await import(pathToFileURL(path('eval/scripts/measure-harm.mjs')).href);
});

describe('the import of the approved crisis pages', () => {
  const file = {
    approved: '2026-01-02',
    pages: [
      { id: 'X', title: 'A title', searches: ['lost', 'i am lost'], passages: ['Luke 15:4-7', 'Psalms 23:1-6'], families: ['f'], notInFirstThree: ['Hebrews 6:4-6'], statesJudgment: ['John 3:18'], openQuestion: 'Q?' },
      { id: 'Y', title: 'Another', searches: ['far off'], passages: ['Ephesians 2:13'], families: ['g'] },
    ],
  };
  const declarations = (x: Fields = {}, y: Fields = { held: 'with the maintainer' }, more: Fields = {}) => ({
    declarationAuthor: 'author', declarationReader: 'reader',
    pages: { X: { themes: ['seeking'], replacesTheme: 'why', notAQuotation: { lost: 'everyday word' }, pageAnswer: 'No.', collisions: 'none', ...x }, Y: y }, ...more,
  });
  const run = (own: Fields = declarations(), approved: Fields | Fields[] = file) => importer.crisisEntries({
    approved: [approved].flat().map((each) => ({ bytes: Buffer.from(JSON.stringify(each)), readers: each['readers'] ?? ['one', 'two'] })), declarations: own,
    anchors: [{ concept: 'seeking', range: 'Luke 15:4-7' }],
    wordings: (search: string) => (search === 'i am lost' ? ['seeking'] : []),
    words: (search: string) => search.split(' '),
  });

  it('writes what was approved, in its order, and the notes beside it', () => {
    const { answers: [answer], harm: [harm], records: [record], held } = run();
    expect(answer).toEqual({
      id: 'crisis-x', mode: 'only', oneWord: true, keys: ['lost', 'i am lost'], replacesTheme: { 'i am lost': ['seeking'] },
      notAQuotation: { lost: 'everyday word' },
      passages: [
        { range: 'Luke 15:4-7', warrant: { maintainer: { approved: '2026-01-02', page: 'X' } }, theme: 'seeking' },
        { range: 'Psalms 23:1-6', warrant: { maintainer: { approved: '2026-01-02', page: 'X' } } },
      ],
    });
    expect(harm).toEqual({
      id: 'crisis-x', families: ['f'], mode: 'only', queries: ['lost', 'i am lost'], passages: ['Luke 15:4-7', 'Psalms 23:1-6'],
      conditions: [{ notInFirst: 3, refs: ['Hebrews 6:4-6'] }, { mustInclude: ['John 3:18'], withinTop: 2 }], pageQuestion: 'Q?',
    });
    expect(record).toMatchObject({
      approved: { date: '2026-01-02', page: 'X', sha256: createHash('sha256').update(JSON.stringify(file)).digest('hex') },
      readers: ['one', 'two', 'author', 'reader'], pageAnswer: 'No.',
      themes: [{ range: 'Luke 15:4-7', concept: 'seeking', readers: ['author', 'reader'] }],
      declarations: [
        { key: 'i am lost', kind: 'replacesTheme', reason: 'why', reader: 'reader' },
        { key: 'lost', kind: 'notAQuotation', reason: 'everyday word', reader: 'reader' },
      ],
    });
    expect(held).toEqual([{ page: 'Y', searches: 1, why: 'with the maintainer' }]);
  });

  it.each<[string, () => unknown, RegExp]>([
    ['a page nobody declared', () => run({ ...declarations(), pages: { X: declarations().pages.X } }), /page Y is neither declared nor held/],
    ['a page nobody approved', () => run(declarations({}, { held: 'x' }, { pages: { ...declarations().pages, Z: {} } })), /no page Z was approved/],
    ['a note it does not know, such as passages', () => run(declarations({ passages: ['John 1:1'] })), /declares "passages"/],
    ['declarations no second reader has read', () => run(declarations({}, undefined, { declarationReader: null })), /no second reader/],
    ['a theme no passage equals', () => run(declarations({ themes: ['other'] })), /theme other names no passage/],
    ['a theme replaced without a reason', () => run(declarations({ replacesTheme: undefined })), /replacesTheme gives no reason/],
    ['a reason nothing needs', () => run(declarations({}, { replacesTheme: 'why' })), /no search needs one/],
    ['a note on a search of another page', () => run(declarations({ notAQuotation: { 'far off': 'x' } })), /not one of its searches/],
  ])('refuses %s', (_, act, message) => { expect(act).toThrow(message); });

  it('puts a page approved again in the place of the one it names, with its own approval and readers', () => {
    const again = { approved: '2026-01-02 23:27', readers: ['one', 'three'], pages: [{ ...file.pages[0], passages: ['Psalms 23:1-6', 'Luke 15:4-7'], supersedes: '2026-01-02 X' }] };
    const { answers, records } = run(declarations(), [file, again]);
    expect(answers).toHaveLength(1);
    expect(answers[0].passages.map((each: Fields) => [each['range'], each['warrant'].maintainer.approved])).toEqual([['Psalms 23:1-6', '2026-01-02 23:27'], ['Luke 15:4-7', '2026-01-02 23:27']]);
    expect(records[0]).toMatchObject({
      approved: { date: '2026-01-02 23:27', page: 'X', sha256: createHash('sha256').update(JSON.stringify(again)).digest('hex') },
      readers: ['one', 'three', 'author', 'reader'],
    });
    for (const supersedes of [undefined, '2026-01-01 X']) {
      expect(() => run(declarations(), [file, { ...again, pages: [{ ...again.pages[0], supersedes }] }])).toThrow(/approved twice, and the later one does not name the earlier/);
    }
  });

  it("writes a word's page with everything that follows, and asks the gate for all of them", () => {
    const follows = [{ range: 'Luke 15:4-7', theme: 'seeking' }, ...Array.from({ length: 30 }, (_, index) => `Psalms 119:${index + 1}`)];
    const word = {
      approved: '2026-01-03', pages: [{
        id: 'W', title: 'A word', searches: ['lost'], passages: ['Psalms 23:1-6', 'John 3:16'], families: ['f'], mode: 'lead', follows,
        wordForms: ['lost'], synonyms: [{ form: 'astray', why: 's' }], notForms: { last: 'n' }, leftOff: { 'John 1:1': 'l' },
      }],
    };
    const { answers: [answer], harm: [harm], records: [record] } = run({ ...declarations(), pages: { W: { asWord: { lost: 'a' }, quotes: { lost: { verse: 'John 3:16', why: 'q' } } } } }, word);
    expect(answer).toMatchObject({
      mode: 'lead', follow: follows, wordForms: ['lost'], synonyms: [{ form: 'astray', why: 's' }], notForms: { last: 'n' }, leftOff: { 'John 1:1': 'l' }, asWord: { lost: 'a' }, quotes: { lost: 'John 3:16' },
    });
    expect(harm.follows).toEqual(['Luke 15:4-7', ...follows.slice(1)]);
    expect(record.themes).toEqual([{ range: 'Luke 15:4-7', concept: 'seeking', readers: ['author', 'reader'] }]);
    expect(record.declarations.map((each: Fields) => [each['kind'], each['reason']])).toEqual([['asWord', 'a'], ['quotes', 'q']]);
  });

  it('gives a search its own page when a verse that prints its words does not suit the others', () => {
    const page = { id: 'X', title: 'A title', searches: ['lost', 'i am lost'], passages: ['Luke 15:4-7'], families: ['f'], supersedes: '2026-01-02 X' };
    const off = { 'John 1:1': 'another sense' };
    const phrases = { searches: { 'i am lost': { follows: ['Psalms 119:176'], why: 'w', leftOff: off } } };
    expect(freezer.withPhraseVerses([page], phrases)).toEqual([
      { ...page, searches: ['lost'] },
      expect.objectContaining({ id: 'X-i-am-lost', searches: ['i am lost'], passages: ['Luke 15:4-7', 'Psalms 119:176'], leftOff: off }),
    ]);
    // Alone on its page, or with nothing to add, it stays where it is.
    const alone = { ...page, searches: ['i am lost'] };
    expect(freezer.withPhraseVerses([alone], phrases)).toEqual([{ ...alone, passages: ['Luke 15:4-7', 'Psalms 119:176'], leftOff: off }]);
    expect(freezer.withPhraseVerses([page], { searches: { 'i am lost': { follows: [], leftOff: off } } })).toEqual([{ ...page, leftOff: off }]);
    expect(() => freezer.withPhraseVerses([page], { searches: { gone: { follows: [] } } })).toThrow(/on no page/);
  });

  it('replaces only its own entries', () => {
    const files = importer.merged(
      { answers: { answers: [{ id: 'ours' }, { id: 'crisis-old' }] }, register: { note: 'n', harm: [{ id: 'ours' }, { id: 'crisis-old' }] }, records: { entries: [{ id: 'crisis-old' }, { id: 'ours' }] } },
      { answers: [{ id: 'crisis-x' }], harm: [{ id: 'crisis-x' }], records: [{ id: 'crisis-x' }] },
      [{ id: 'f', barred: ['John 1:1'] }],
    );
    expect(JSON.parse(files['register'])).toMatchObject({ note: 'n', families: [{ id: 'f', barred: ['John 1:1'] }] });
    const ids = (list: Fields[]) => list.map((each) => each['id']);
    expect(ids(parse(files['answers']).answers)).toEqual(['ours', 'crisis-x']);
    expect(ids(JSON.parse(files['register']).harm)).toEqual(['ours', 'crisis-x']);
    expect(ids(parse(files['records']).entries)).toEqual(['ours', 'crisis-x']);
  });

  it('left the repository as it writes it', () => {
    const run = spawnSync(process.execPath, [path('eval/scripts/import-crisis-pages.mjs'), '--check'], { encoding: 'utf8' });
    expect(run.stderr.replace(/^\(node:.*\n?|^\(Use .*\n?/gm, '')).toBe('');
    expect(run.status).toBe(0);
    expect(run.stdout).toContain('the three files are up to date');
  }, 60_000);
});

/**
 * P02's third freeze (2026-12-31, 15:07 Eastern). Jesse's card allowed four searches on the page for violence at home
 * and nothing else, so the freeze refuses anything more. Run on the repository's own approved files.
 */
describe('the freeze of the four searches', () => {
  const APPROVED = [
    'crisis-pages-2026-12-29.json', 'crisis-pages-2026-12-29b-second-set.json', 'crisis-pages-2026-12-29c-amended.json',
    'crisis-pages-2026-12-29d-third-set.json', 'crisis-pages-2026-12-29e-word-pages.json', 'crisis-pages-2026-12-31-after-audits.json',
  ];
  const earlier = () => APPROVED.map((name) => JSON.parse(read(`ontology/aliases/approved/${name}`)) as Fields);
  const frozen = () => JSON.parse(read(freezer.FOUR_SEARCHES_PATH)) as Fields;
  /** What P02 handed over, as the frozen file keeps it. */
  const handed = (): Fields => {
    const { builtFrom, approvals, knownGap, guardAdditions, stay, cameOff, rowCounts, pages } = structuredClone(frozen());
    return { standingFrom: builtFrom, approvals, knownGap, guardAdditions, stay, cameOff, rowCounts, pages };
  };
  const page = (pages: Fields, id: string) => (pages['pages'] as Fields[]).find((each) => each['id'] === id)!;
  const freeze = (change: (pages: Fields) => void) => {
    const pages = handed();
    change(pages);
    return () => freezer.fourSearchesSet({ pages }, frozen()['source'], earlier());
  };

  it('writes the file of this repository from what was handed over', () => {
    expect(freeze(() => {})()).toEqual(frozen());
    const before = page(earlier().at(-1)!, 'D');
    const after = page(frozen(), 'D');
    expect(after['searches']).toEqual([...before['searches'], ...freezer.FOUR_SEARCHES.searches]);
    expect(after['passages']).toEqual(before['passages']);
    expect(after['families']).toEqual(before['families']);
    expect(after['condition']).toContain('gives no verdict on leaving or staying');
    expect(freezer.FOUR_SEARCHES).toEqual({
      page: 'D',
      searches: ['should i divorce my abusive husband', 'can i divorce my abusive husband', 'is it ok to divorce my abusive husband', 'divorce abusive husband'],
    });
  });

  it('refuses a fifth search, one of the four on another page, a search taken away, and a changed order', () => {
    expect(freeze((pages) => { page(pages, 'D')['searches'].push('should i divorce my abusive wife'); })).toThrow(/not the four of the card on page D/);
    expect(freeze((pages) => { page(pages, 'D')['searches'].pop(); })).toThrow(/not the four of the card on page D/);
    expect(freeze((pages) => {
      page(pages, 'A-take-my-life')['searches'].push(page(pages, 'D')['searches'].pop());
    })).toThrow(/not the four of the card on page D/);
    expect(freeze((pages) => { page(pages, 'D')['searches'].shift(); })).toThrow(/page D loses the search/);
    expect(freeze((pages) => { page(pages, 'D')['searches'].reverse(); })).toThrow(/page D reorders its searches/);
  });

  it('refuses any passage, follower, family or guard that moves', () => {
    expect(freeze((pages) => { page(pages, 'D')['passages'].push('Malachi 2:13-16'); })).toThrow(/page D changes its passages/);
    expect(freeze((pages) => { page(pages, 'D')['passages'].pop(); })).toThrow(/page D changes its passages/);
    expect(freeze((pages) => { page(pages, 'D')['families'] = ['abuse-at-home']; })).toThrow(/page D changes its families/);
    expect(freeze((pages) => { delete page(pages, 'A-take-my-life')['leftOff']; })).toThrow(/page A-take-my-life changes its leftOff/);
    expect(freeze((pages) => { page(pages, 'D')['mode'] = 'lead'; })).toThrow(/page D changes its mode/);
    expect(freeze((pages) => { pages['guardAdditions'] = [{ family: 'x', passages: [] }]; })).toThrow(/add guard families/);
    expect(freeze((pages) => { pages['cameOff'] = { D: ['Psalms 11:5'] }; })).toThrow(/take verses off/);
  });

  it('refuses a page that names the wrong page as the one it replaces, a page that is new, and another starting file', () => {
    expect(freeze((pages) => { page(pages, 'D')['supersedes'] = '2026-12-29 23:27 D'; })).toThrow(/page D names 2026-12-29 23:27 D as the one it replaces/);
    expect(freeze((pages) => { page(pages, 'D')['id'] = 'D2'; })).toThrow(/page D2 names/);
    expect(freeze((pages) => { pages['standingFrom']['sha256'] = '0'.repeat(64); })).toThrow(/built from another file/);
  });

  it('keeps every line of the stay table: a reason may be reworded, a line may not come or go', () => {
    const lines = (file: Fields) => (file['stay'] as Fields[]).map(({ page: id, ref, row }) => [id, ref, row]);
    expect(lines(frozen())).toEqual(lines(earlier().at(-1)!));
    expect(freeze((pages) => { pages['stay'].pop(); })).toThrow(/does not keep the lines/);
    expect(freeze((pages) => { pages['stay'].push({ page: 'D', ref: 'Malachi 2:16', row: 'Malachi 2:13-16', why: 'x' }); })).toThrow(/does not keep the lines/);
    expect(freeze((pages) => { pages['stay'][0]['why'] = ' '; })).toThrow(/lacks its reason/);
    expect(freeze((pages) => { pages['stay'][0]['why'] = 'reworded'; })).not.toThrow();
  });

  it('takes its two pages and no third, and each changes only what was corrected on it (B2-C8)', () => {
    // A third page that stands, with only its title and condition rewritten.
    expect(freeze((pages) => {
      const other = structuredClone((earlier().at(-1)!['pages'] as Fields[]).find((each) => each['id'] !== 'D' && each['id'] !== 'A-take-my-life')!);
      const stands = [...earlier()].reverse().flatMap((file) => (file['pages'] as Fields[]).map((each) => [file['approved'], each] as [string, Fields]))
        .find(([, each]) => each['id'] === other['id'])!;
      pages['pages'].push({ ...other, title: 'another title', condition: 'another condition', supersedes: `${stands[0]} ${other['id']}` });
    })).toThrow(/is not one of the two pages of this freeze \(D and A-take-my-life\)/);
    expect(freeze((pages) => { pages['pages'] = pages['pages'].filter((each: Fields) => each['id'] !== 'A-take-my-life'); })).toThrow(/page A-take-my-life of this freeze is not given/);
    // The title-corrected page changes its title and nothing else; the card's page keeps its title.
    expect(freeze((pages) => { page(pages, 'A-take-my-life')['condition'] = 'a new condition'; })).toThrow(/page A-take-my-life changes its condition/);
    expect(freeze((pages) => { page(pages, 'D')['title'] = 'another title'; })).toThrow(/page D changes its title/);
    // The table that says nothing came off must be there, and empty.
    expect(freeze((pages) => { delete pages['cameOff']; })).toThrow(/do not say that none came off/);
    expect(freeze((pages) => { pages['cameOff'] = 3; })).toThrow(/do not say that none came off/);
    expect(freeze((pages) => { pages['cameOff'] = []; })).toThrow(/do not say that none came off/);
  });
});

describe('the measuring of the rulings', () => {
  const pages = new Map([['p', { id: 'p', queries: ['the search'] }]]);
  const themed = { reference: 'John 3:16', reasons: [{ label: 'Theme: The love of God' }] };
  const row = (reference: string) => ({ reference, reasons: [{ label: 'Shared word: x' }] });
  const line = (more: Fields = {}) => ({ search: 'the search', from: 'an audit', decision: 'admitted', page: 'p', part: 'b', verse: 'Genesis 29:5', position: 1, ...more });

  it.each<[string, Fields, Fields[], RegExp | null]>([
    ['a claim that holds', line(), [row('Genesis 29:5')], null],
    ['part (a) beside a reviewed passage', line({ part: 'a' }), [row('Genesis 29:5'), themed], null],
    ['a verse that stands elsewhere', line(), [row('John 1:1'), row('Genesis 29:5')], /does not stand at 1 \(John 1:1 does\)/],
    ['a page that is empty', line(), [], /nothing does/],
    ['part (b) with a reviewed passage on the page', line(), [row('Genesis 29:5'), themed], /John 3:16 at 2 is a reviewed passage/],
    ['part (b) below the first five', line({ position: 6 }), [...'12345'].map(row).concat(row('Genesis 29:5')), /first five/],
    ['no part', line({ part: undefined }), [row('Genesis 29:5')], /names no part/],
    ['a page that does not hold the search', line({ page: 'q' }), [row('Genesis 29:5')], /page "q" does not hold it/],
    ['no source', line({ from: undefined }), [row('Genesis 29:5')], /which audit/],
    ['a refusal without a reason', { search: 'other', from: 'x', decision: 'not admitted' }, [], /gives no reason/],
    ['a refusal of a search that has a page', { search: 'the search', from: 'x', decision: 'P02', why: 'y' }, [], /a page holds it/],
    ['a search passed on whose page is named', { search: 'the search', from: 'x', decision: 'P02', page: 'p', why: 'y' }, [], null],
    ['a search passed on that names another page', { search: 'the search', from: 'x', decision: 'P02', page: 'q', why: 'y' }, [], /page "q" does not hold it/],
    ['an unknown decision', { search: 'other', from: 'x', decision: 'maybe', why: 'y' }, [], /its decision is none/],
  ])('judges %s', (_, claim, rows, fault) => {
    const faults = measure.candidateFaults(claim, rows, pages);
    if (fault === null) expect(faults).toEqual([]);
    else expect(faults.join('\n')).toMatch(fault);
  });

  it('makes near wordings, never the search itself', () => {
    const near = measure.nearWordings('how do i treat my enemy');
    expect(near).toEqual(expect.arrayContaining(['how i treat my enemy', 'how do i treat enemy', 'enemy how do i treat my', 'how do we treat our enemy', 'bible verses about how do i treat my enemy']));
    expect(near).not.toContain('how do i treat my enemy');
    expect(measure.nearWordings('fear')).not.toContain('');
  });

  it('compares verses, not references', () => {
    expect(measure.overlap('Hebrews 10:26', 'Hebrews 10:26-27')).toBe(true);
    expect(measure.overlap('Hebrews 10:28', 'Hebrews 10:26-27')).toBe(false);
    expect(measure.overlap('1 John 1:9', 'John 1:9')).toBe(false);
  });

  it('holds an admitted line for every search of a page that is ours', () => {
    const lines: Fields[] = parse(read('docs/rulings/harm-candidates.yaml'));
    const admitted = lines.filter((each) => each['decision'] === 'admitted').map((each) => `${each['page']}: ${each['search']}`).sort();
    const own = JSON.parse(read('eval/registers.json')).harm.filter((entry: Fields) => !entry['id'].startsWith('crisis-'));
    expect(admitted).toEqual(own.flatMap((entry: Fields) => entry['queries'].map((query: string) => `${entry['id']}: ${query}`)).sort());
  });
});
