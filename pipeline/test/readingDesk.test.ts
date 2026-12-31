/**
 * The reading desk's own refusals (P02 Item 6a): one good sheet for Psalm 134,
 * a chapter outside the trial, and the same sheet broken one way at a time.
 * What needs the expositors' texts (never committed) is skipped where they are
 * not here, and shows as skipped.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { stringify } from 'yaml';

import { isScripture, mostlyScripture, ownSentences, printedVerses, sentencesOf, wholeSentences, type Comment } from '../src/readingList/expositions.js';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TEXTS = existsSync(join(REPO, 'pipeline', '.cache', 'reading-expositions', 'sources.json'));
const DIR = mkdtempSync(join(tmpdir(), 'reading-desk-'));
let settle: typeof import('../scripts/readingDesk.js').settle;
let desk: (paths: readonly string[], write: boolean) => number;

type Obj = Record<string, unknown>;
const praise = (): Obj => ({
  at: '134:1-2',
  theme: 'praise',
  grade: 'central',
  quotes: ['Praise the LORD, all you servants of the LORD'],
  why: 'The psalm calls the servants who stand by night in the LORD\u2019s house to praise him.',
  speakers: ['narrator'],
  treated: 'affirmed',
  mode: 'command',
  to: 'the servants who stand by night in the house of the LORD',
  reach: 'a psalm of the whole people of God',
  polarity: 'supports',
  sources: [{ id: 'clarke', locator: '134:1', sentence: 'An exhortation to praise God in his sanctuary, Psa 134:1-3 .' }],
  consulted: { mhc: 'agrees, adds nothing' },
  search: 'praise the lord',
});
const good = (): Obj => ({
  book: 'Psalms',
  chapter: 134,
  units: [[1, 3, 'A call to praise by night, and a blessing in reply']],
  records: [
    praise(),
    { at: '134:1-2', theme: 'worship', grade: 'supporting', because: 'no-source-direct', quotes: ['Lift up your hands in the sanctuary'], why: 'Servants of the temple are called to lift up their hands to God.', speakers: ['narrator'], treated: 'affirmed', mode: 'command', to: 'the servants of the LORD', reach: 'a psalm of the whole people of God', polarity: 'supports' },
  ],
  not_about: { blessing: 'A closing blessing, not blessing as lived', benediction: 'A test reason only, not a ruling', 'the-house-of-god': 'The house is only where they stand', 'zion-city-of-god': 'Zion is only where the blessing comes from', guidance: 'Shares a few words only', 'servant-of-the-lord': 'The temple servants, not the Servant' },
});
const PRINTED = '3 The Lord that made heaven and earth bless thee out of Zion.';
let n = 0;
function check(change: (s: Obj, r: Obj) => void = () => undefined): { code: number; out: string } {
  const s = good();
  change(s, (s.records as Obj[])[0]!);
  const path = join(DIR, 'sheets', `t${n++}.yaml`);
  writeFileSync(path, stringify(s));
  const lines: string[] = [];
  const spy = vi.spyOn(console, 'log').mockImplementation((x: unknown) => void lines.push(String(x)));
  try {
    return { code: desk([path], false), out: lines.join('\n') };
  } finally {
    spy.mockRestore();
  }
}

beforeAll(async () => {
  mkdirSync(join(DIR, 'sheets'), { recursive: true });
  writeFileSync(join(DIR, 'reader-batches.json'), JSON.stringify({ batches: [{ id: 'rb-test', check_batch: 'pilot', spans: [{ book: 'Psalms', from_chapter: 134, to_chapter: 134 }], reader: 'r1', model: 'test' }] }));
  process.env.READING_DIR = DIR;
  ({ runDesk: desk, settle } = await import('../scripts/readingDesk.js'));
}, 60_000);

afterAll(() => rmSync(DIR, { recursive: true, force: true }));

describe('the desk', () => {
  it('passes a complete sheet, and says when it was given none', () => {
    const r = check();
    expect(r.out).toMatch(/Problems: 0/);
    expect(r.code).toBe(0);
    vi.spyOn(console, 'log').mockImplementationOnce(() => undefined);
    expect(desk([], false)).toBe(2);
  });
  const refused: [string, (s: Obj, r: Obj) => void, RegExp][] = [
    ['a candidate with no ruling', (s) => void delete (s.not_about as Obj)['zion-city-of-god'], /"zion-city-of-god" has no ruling/],
    ['a theme ruled on twice', (s) => void (s.excluded = { guidance: 'x' }), /"guidance" is ruled on in two places/],
    ['a "no" beside a record', (s) => void ((s.not_about as Obj).praise = 'x'), /has a record and a "no"/],
    ['words_only for a theme an August tag proposed', (s) => { delete (s.not_about as Obj).benediction; s.words_only = ['benediction']; }, /proposed by more than scattered words/],
    ['link_enough where there is no hand link', (s) => void (s.link_enough = { guidance: null }), /no hand link in this chapter[^]*reason is 0 words/],
    ['a supporting record that does not say why', (s) => void delete (s.records as Obj[])[1]!.because, /says why it stands there/],
    ['"no source" beside a source', (s) => void ((s.records as Obj[])[1]!.sources = [{ id: 'clarke', locator: '134:2', sentence: 'x y z.' }]), /says no listed source ties it, and the record names one/],
    ['a "no" on safety that names nobody', (_s, r) => void (r.safe = 'no'), /names the people it could wound/],
    ['a family that is not on the list', (_s, r) => { r.safe = 'no'; r.unsafe_for = { sad: 'x' }; }, /"sad" is not one of/],
    ['a central record with no expositor read', (_s, r) => { r.sources = [{ id: 'torrey', locator: 'Praise', point: 'x' }]; r.consulted = undefined; }, /names at least one expositor/],
    ['a raised record that is not direct', (_s, r) => void (r.was = 'not-the-main-subject'), /is said only of a direct record/],
    ['a raised record its first reader had capped', (_s, r) => { r.grade = 'direct'; r.was = 'capped'; }, /is said only of a direct record/],
    ['a misspelt part of a record', (_s, r) => void (r.qoutes = []), /"qoutes" is not a part of a record/],
    ['a list written as something else', (s) => void (s.proposals = 'one line'), /"proposals" must be a list/],
    ['a quotation that is not in the text', (_s, r) => void (r.quotes = ['Praise the LORD, all you kings']), /quotes/],
    ['a corrected range outside the chapter', (_s, r) => void (r.at = '135:1-2'), /begins in this chapter/],
  ];
  it.each(refused)('refuses %s', (_name, change, says) => {
    const r = check(change);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(says);
  });
  it('cautions the second reader where a script cannot judge', () => {
    expect(check((_s, r) => void (r.polarity = 'warns')).out).toMatch(/CAUTION .*a warning is not a comfort/);
    expect(check((_s, r) => void (r.fulfils = ['nt-cites', 'Hebrews 1:14'])).out).toMatch(/CAUTION .*opens Hebrews 1:14/);
  });
  it('asks for the verses outside a hand link, and refuses what only a New Testament chapter can show', () => {
    // James 1 is far from ruled here: only the three refusals are looked for
    const james = (change: (s: Obj) => void): string => check((s) => { Object.assign(s, { book: 'James', chapter: 1, records: [], not_about: {} }); change(s); }).out;
    expect(james(() => undefined)).toMatch(/"temptation" is linked by hand, and was also proposed at/);
    expect(james((s) => void (s.link_enough = { temptation: 'the rest is about trials' }))).not.toMatch(/"temptation" is linked by hand/);
    expect(james((s) => { s.link_enough = { temptation: 'the rest is about trials' }; s.not_about = { temptation: 'x' }; })).toMatch(/"temptation" is ruled on in two places/);
    expect(james((s) => void (s.records = [{ ...praise(), at: '1:17', fulfils: ['nt-cites', 'John 11:35'] }]))).toMatch(/is said of an Old Testament passage only/);
  });
  it.skipIf(!TEXTS)('refuses a sentence the expositor did not write, half of one he did, and the verse he prints', () => {
    const say = (sentence: string, id = 'clarke', locator = '134:1') => check((_s, r) => void (r.sources = [{ id, locator, sentence }]));
    expect(say('Praise is the work of heaven begun on earth.').out).toMatch(/not found in its comment/);
    expect(say('An exhortation to praise God').out).toMatch(/not found in its comment/);
    const printed = check((_s, r) => {
      r.sources = [{ id: 'mhc', locator: '134:1', sentence: PRINTED }];
      r.consulted = { clarke: 'agrees, adds nothing' };
    });
    expect(printed.out).toMatch(/is the Bible verse he prints/);
    expect(printed.out).toMatch(/Problems: 1$/m);
  });
});

describe('an expositor\u2019s sentences', () => {
  it('a citation is not the end of one', () => {
    const body = 'To this the apostle answers, that if they did not submit they were ruined ( v. 7, 8 ), but that if they did submit they should lose no real advantage. So Paul, 2 Tim. iv. 11 , and St. James. Next.';
    expect(sentencesOf(body)).toHaveLength(3);
    expect(wholeSentences(body, '7, 8 ), but that if they did submit they should lose no real advantage.')).toBe(false);
  });
  it('Keil and Delitzsch print the verses too: numbered in Job, in quotation marks elsewhere', () => {
    const at = { chapter: 38, verse: 37 };
    const job: Comment = { source: 'kd', from: at, to: { chapter: 38, verse: 38 }, body: 'Job 38:37-38 37 Who numbereth the strata of the clouds with wisdom, 38 When the dust flows together into a mass, And the clods cleave together? The question is of the rain.' };
    expect(ownSentences(job, ['Who can count the clouds by wisdom?', 'When the dust runs into a mass, and the clods of earth stick together?'])).toEqual(['Job 38:37-38', 'The question is of the rain.']);
    const eccl: Comment = { source: 'kd', from: { chapter: 3, verse: 1 }, to: { chapter: 3, verse: 1 }, body: 'Ecc 3:1 \u201CEverything has its time, and every purpose its hour.\u201D The word means a fixed time.' };
    expect(ownSentences(eccl, ['For everything there is a season.'])).toEqual(['The word means a fixed time.']);
    expect(isScripture(eccl, '\u201CHe was ill treated; whilst he suffered willingly.\u201D', ['x'])).toBe(true);
  });
  it('the verses Matthew Henry prints are set apart from what he says, however the wording differs', () => {
    const c: Comment = {
      source: 'mhc',
      from: { chapter: 5, verse: 7 },
      to: { chapter: 5, verse: 8 },
      body: 'Motives to Patience. 7 Be patient therefore, brethren. Behold, the husbandman waiteth for the precious fruit of the earth, and hath long patience for it. 8 Be ye also patient; stablish your hearts: for the coming of the Lord draweth nigh. We are to wait as those who have a harvest coming, v. 8 . 1. It is sure.',
    };
    const verses = ['Be patient therefore, brothers. Behold, the farmer waits for the precious fruit of the earth, being patient over it.', 'You also be patient. Establish your hearts, for the coming of the Lord is at hand.'];
    expect(mostlyScripture('Behold, the husbandman waiteth for the precious fruit of the earth, and hath long patience for it.', verses)).toBe(false); // why likeness alone is not enough
    expect(printedVerses(c, verses[1]!)).not.toBeNull();
    expect(ownSentences(c, verses)).toEqual(['Motives to Patience.', 'We are to wait as those who have a harvest coming, v. 8 .', '1.', 'It is sure.']);
  });
});

describe('two readings become one record', () => {
  const after = (grade: string, second: Obj[], more: Obj = {}): { r: Obj; aside: Obj[]; errors: unknown[] } => {
    const r: Obj = { id: 'x', grade, status: 'proposed', disputed_question: 'election', side: 'not-cited-for-a-side', ...more };
    const aside: Obj[] = [];
    const errors = settle([r], [{ record_id: 'x', role: 'first-reader', grade }, ...second.map((s) => ({ record_id: 'x', role: 'second-reader', grade, ...s }))], aside);
    return { r, aside, errors };
  };
  it('the lower grade stands, whichever reader gave it, and the lowest of a reader who answered twice', () => {
    expect(after('central', [{ grade: 'direct' }]).r).toMatchObject({ grade: 'direct', status: 'proposed' });
    expect(after('supporting', [{ grade: 'central' }]).r.grade).toBe('supporting');
    expect(after('central', [{ grade: 'central' }, { grade: 'supporting' }]).r.grade).toBe('supporting');
  });
  it('a doubt or a "not about" drops the record; a dropped one is never held or proposed again', () => {
    expect(after('direct', [{ grade: 'doubt' }]).r).toMatchObject({ grade: 'direct', status: 'rejected' });
    const { r } = after('supporting', [{ grade: 'not-about' }]);
    expect(r).toMatchObject({ grade: 'not-about', status: 'rejected' });
    expect(r.side).toBeUndefined();
    expect(after('not-about', [{ grade: 'supporting' }]).r).toMatchObject({ grade: 'not-about', status: 'proposed' });
  });
  it('a "not safe" from the second reader sets it aside, and a "safe" never undoes the first reader\u2019s "no"', () => {
    const { r, aside } = after('direct', [{ safe: 'no', unsafe_for: 'abuse' }], { safe_in_distress: 'yes' });
    expect(r).toMatchObject({ status: 'rejected', safe_in_distress: 'no' });
    expect(aside).toMatchObject([{ record: 'x', family: 'abuse', by: 'second-reader' }]);
    expect(after('direct', [{ safe: 'yes' }], { safe_in_distress: 'no', status: 'rejected' }).r).toMatchObject({ status: 'rejected', safe_in_distress: 'no' });
  });
  it('one exception: a blind third reader who agrees that it is strong and safe raises it to direct, never central', () => {
    const third = (g: string, more: Obj = {}): Obj => ({ role: 'third-reader', grade: g, safe: 'yes', ...more });
    expect(after('central', [{ grade: 'supporting' }, third('central')]).r.grade).toBe('supporting'); // the second reader's objection stands
    expect(after('central', [{ grade: 'supporting' }, third('central', { critic_answers: 'the card names tyrant rulers, and so does the text' })])).toMatchObject({ r: { grade: 'direct', status: 'proposed' }, errors: [] });
    expect(after('central', [{ grade: 'supporting' }, third('central', { critic_answers: ' ' })]).r.grade).toBe('supporting');
    expect(after('central', [{ grade: 'not-about' }, third('direct')]).r.status).toBe('rejected');
    expect(after('central', [{ grade: 'doubt' }, third('direct')]).r.status).toBe('rejected');
    expect(after('supporting', [{ grade: 'direct' }, third('direct')]).errors).toHaveLength(1); // the sheet does not say so
    const raised = (second: string, ...more: Obj[]): { r: Obj; errors: unknown[] } => {
      const r: Obj = { id: 'x', grade: 'direct', status: 'proposed' };
      const rs = [{ role: 'first-reader', grade: 'supporting' }, { role: 'second-reader', grade: second }, ...more].map((v) => ({ record_id: 'x', ...v })) as unknown as Parameters<typeof settle>[1];
      return { r, errors: settle([r], rs, [], new Set(['x'])) };
    };
    expect(raised('direct', third('direct'))).toMatchObject({ r: { grade: 'direct' }, errors: [] });
    expect(raised('supporting', third('direct'), third('central')).errors).toHaveLength(1); // two against two is not agreement
    expect(raised('direct').errors).toHaveLength(1); // no blind third reader
    for (const no of [[third('direct', { safe: 'no' })], [third('direct', { safe: undefined })], [third('direct'), third('supporting')], [third('direct'), { grade: 'supporting', row_check: 'lower' }], [third('not-about')]]) expect(raised('direct', ...no).errors).toHaveLength(1);
  });
  it('refuses a review of an older sheet, or of a record that is not there', () => {
    expect(settle([{ id: 'x', grade: 'direct', status: 'proposed' }], [{ record_id: 'x', role: 'first-reader', grade: 'central' }])).toHaveLength(1);
    expect(settle([], [{ record_id: 'gone', role: 'second-reader', grade: 'direct' }])).toHaveLength(1);
  });
});

it('the register of the trial names every chapter once', () => {
  const p = join(REPO, 'ontology', 'connections', 'pilot', 'reader-batches.json');
  const spans = (JSON.parse(readFileSync(p, 'utf8')) as { batches: { spans: { book: string; from_chapter: number; to_chapter: number }[] }[] }).batches.flatMap((b) => b.spans);
  const chapters = spans.flatMap((x) => Array.from({ length: x.to_chapter - x.from_chapter + 1 }, (_, i) => `${x.book} ${x.from_chapter + i}`));
  expect(new Set(chapters).size).toBe(chapters.length);
  expect(chapters).toHaveLength(61);
});
