/** The changed-results report (eval/scripts/changed-results.mjs): what counts as a change, and what stops a release. */

import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { beforeAll, describe, expect, it } from 'vitest';

const SCRIPT = fileURLToPath(new URL('../scripts/changed-results.mjs', import.meta.url));
type Row = Record<string, unknown>;
let describeChange: (before: object, after: object) => { what: string; place: number | null } | null;
let notAsExpected: (input: object) => string[];
beforeAll(async () => { ({ describeChange, notAsExpected } = await import(pathToFileURL(SCRIPT).href)); });

const rows = (): Row[] => Array.from({ length: 25 }, (_, index) => ({
  reference: `Psalms 119:${index + 1}`, score: 25 - index, reasons: [{ label: 'Shared word: x', points: 5 }, { label: 'Theme: y', points: 3 }],
  verses: [{ reference: `Psalms 119:${index + 1}`, reasons: [] }],
}));
const answer = (change: (rows: Row[]) => Row[] | void = () => {}, more: object = {}) => {
  const results = rows();
  return { kind: 'discovery', results: change(results) ?? results, engineVersion: '1', layerFingerprint: 'a', ...more };
};

describe('describeChange', () => {
  it('sees no change in identities alone', () => {
    expect(describeChange(answer(), answer(undefined, { engineVersion: '2', layerFingerprint: 'b', corpusFingerprint: 'c' }))).toBeNull();
  });

  it.each<[string, object, string, number | null]>([
    ['another passage in the last place', answer((all) => { all[24]!['reference'] = 'John 3:16'; }), 'passages', 25],
    ['two rows changing places', answer((all) => { [all[23], all[24]] = [all[24]!, all[23]!]; }), 'order', 24],
    ['a shorter page', answer((all) => all.slice(0, 24)), 'passages', 25],
    ['the order of the reasons in one row', answer((all) => { (all[24]!['reasons'] as unknown[]).reverse(); }), 'reasons', 25],
    ['the points of one reason', answer((all) => { (all[17]!['reasons'] as Row[])[0]!['points'] = 4; }), 'reasons', 18],
    ['a verse inside a merged row', answer((all) => { all[4]!['verses'] = []; }), 'details of a row', 5],
    ['a spelling correction alone', answer(undefined, { corrections: [{ from: 'a', to: 'b' }] }), 'spelling correction', null],
    ['an answer of another kind', { kind: 'reference', passage: {} }, 'discovery became reference, passages', 1],
  ])('names %s', (_, after, what, place) => {
    expect(describeChange(answer(), after)).toMatchObject({ what, place });
  });
});

describe('what stops a release', () => {
  const a = { search: 'A', key: 'a' };
  const b = { search: 'B', key: 'b' };
  const right = { changed: [a], unchanged: [b], registered: new Set(['a']), pages: ['a'] };
  it('nothing, when exactly the registered searches changed', () => { expect(notAsExpected(right)).toEqual([]); });
  it.each<[string, object, RegExp]>([
    ['a search nobody registered changed', { changed: [a, b], unchanged: [] }, /^changed, but not registered: B$/],
    ['a registered search did not change', { changed: [], unchanged: [a, b] }, /^registered, but its page did not change: A$/],
    ['a page nobody registered', { pages: ['a', 'c'] }, /has a page for it, but it is not registered: c/],
    ['a registered key with no page', { registered: new Set(['a', 'd']) }, /has no page for it: d/],
    ['an empty register', { changed: [], registered: new Set(), pages: [] }, /nothing is registered/],
  ])('%s', (_, change, why) => {
    const problems = notAsExpected({ ...right, ...change });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(why);
  });
  it('a misspelt option, before anything is compared', () => {
    expect(spawnSync(process.execPath, [SCRIPT, '--expects', 'registered'], { encoding: 'utf8' })).toMatchObject({ status: 1, stderr: expect.stringContaining('--expects is not known') });
  });
});
