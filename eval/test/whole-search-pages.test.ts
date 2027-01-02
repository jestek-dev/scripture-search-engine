/**
 * Whole-search pages (engine 0.15.0, schema 10): what research() returns when
 * the whole search is a page's key, and that no other call can reach a page.
 * Runs on the fixture database, the whole World English Bible, with page rows
 * of its own.
 */

import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { parse } from 'yaml';

import {
  createEngine, DEFAULT_BUDGETS, type ContentQueryPort, type DiscoveryResult, type ScriptureEngine,
} from '@jestek-dev/scripture-engine/internal';

import { buildFixtureDatabase } from '../../pipeline/src/buildFixtureDb.js';
import { parseAnchorRef } from '../../pipeline/src/importers/ontologyImporter.js';
import { openCorpus } from '../src/nodeSqlitePort.js';

const ONLY = "how should i treat my neighbor's dog";
const MIXED = 'a page of the other cases';
const WORD = 'worthless';
const NUMBER = 'no hope at 45';
const OPPOSITE = 'a page with opposite words';
const THEMES = 'a page of two themes';
const LONG = 'a page longer than the limit';
/** An ordinary search with more results than the default of 25. */
const RANKED = 'love';
/** More rows than one statement reads. */
const LONGEST = 'a page of two statements';
const CURATED = 'Project curation under the connection standard';

// The last verses stand first, so the order of the page is not the order of the Bible.
const LONGEST_ROWS = [...Array.from({ length: 35 }, (_, index) => `Proverbs 3:${35 - index}`), ...Array.from({ length: 175 }, (_, index) => `Psalms 119:${index + 1}`), 'Psalms 119:2-3'];

let directory: string;
let engine: ScriptureEngine;
let pagesPath: string;
let hymnsPath: string;

type Row = Record<string, string | number | null>;
const at = (ref: string) => { const { start, end } = parseAnchorRef(ref)!; return { start_verse_id: start, end_verse_id: end }; };
const anchor = (concept: string, range: string, more: Row = {}): Row => ({
  warrant: 'anchor', warrant_concept: concept, warrant_start_verse_id: at(range).start_verse_id, warrant_end_verse_id: at(range).end_verse_id,
  warrant_source: 'editorial', warrant_locator: range, ...more,
});
const torrey = (topic: string, range: string): Row => ({
  warrant: 'torrey', warrant_start_verse_id: at(range).start_verse_id, warrant_end_verse_id: at(range).end_verse_id,
  warrant_source: 'torrey', warrant_locator: topic,
});
const maintainer = (more: Row = {}): Row => ({
  warrant: 'maintainer', warrant_source: 'standard-curation', warrant_locator: 'approved 2026-12-29, page A', ...more,
});

function writePage(db: DatabaseSync, key: string, mode: 'only' | 'lead', answers: [string, Row][], follows: [string, Row][] = []): void {
  // Written last row first: the order of a page is what its rows state, not how they lie in the file.
  const rows = [...answers.map((row, index) => ({ kind: 'answer', index, row })), ...follows.map((row, index) => ({ kind: 'follow', index, row }))];
  for (const { kind, index, row: [ref, more] } of rows.reverse()) {
    const row: Row = {
      title: 'a-page', normalized_raw: key.replaceAll("'", ''), ...at(ref), source_id: 'standard-curation', weight: 1,
      kind, answer_mode: mode, ordinal: index + 1, ...more,
    };
    db.prepare(`INSERT INTO curated_aliases(${Object.keys(row).join()}) VALUES (${Object.keys(row).map(() => '?').join()})`).run(...Object.values(row));
  }
}

beforeAll(async () => {
  directory = mkdtempSync(join(tmpdir(), 'scripture-pages-'));
  hymnsPath = buildFixtureDatabase(join(directory, 'hymns.db')).path;
  // The repository's own pages are left out, so that the pages here are the only ones.
  const hymns = new DatabaseSync(hymnsPath);
  hymns.exec("DELETE FROM curated_aliases WHERE kind <> 'hymn'");
  hymns.close();
  pagesPath = join(directory, 'pages.db');
  copyFileSync(hymnsPath, pagesPath);
  const db = new DatabaseSync(pagesPath);
  // An anchor of full weight, held by a second source too.
  const comfort = at('2 Corinthians 1:3-4');
  db.exec(`DELETE FROM concept_anchors WHERE concept_id = 'god-of-all-comfort' AND start_verse_id = ${comfort.start_verse_id} AND source_id = 'openbible-topics'`);
  db.prepare("INSERT INTO concept_anchors(concept_id, start_verse_id, end_verse_id, source_id, weight, locator) VALUES ('god-of-all-comfort', ?, ?, 'openbible-topics', 0.08, NULL)")
    .run(comfort.start_verse_id, comfort.end_verse_id);
  writePage(db, ONLY, 'only', [
    ['Matthew 5:43-48', anchor('loving-others', 'Matthew 5:44-45', { same_subject: 1 })],
    ['2 Corinthians 1:3-4', anchor('god-of-all-comfort', '2 Corinthians 1:3-4', { theme_concept: 'god-of-all-comfort', same_subject: 1 })],
    ['Luke 6:27-28', torrey('Enemies', 'Luke 6:27')],
  ]);
  writePage(db, MIXED, 'only', [
    ['Romans 12:19-21', maintainer({ theme_concept: 'vengeance' })],
    ['Psalms 34:18', maintainer()],
    ['Romans 12:17-21', anchor('vengeance', 'Romans 12:19-21')],
  ]);
  writePage(db, WORD, 'lead', [
    ['Psalms 139:13-14', maintainer()], ['Romans 12:19-21', anchor('vengeance', 'Romans 12:19-21', { theme_concept: 'vengeance' })], ['Luke 12:6-7', maintainer()],
  ], [
    ['Acts 4:11', { locator: 'worthless', similar_words: 'stone' }],
    ['Psalms 34:18', { theme_concept: 'god-of-all-comfort' }],
    ['Psalms 119:36-37', { locator: 'worthless' }],
    ['Psalms 22:6', { similar_words: 'despised, scorned' }],
  ]);
  writePage(db, NUMBER, 'only', [['Psalms 34:18', maintainer()]]);
  // Words of the opposite meaning stand in similar_words behind '!'.
  writePage(db, OPPOSITE, 'lead', [['Psalms 34:18', maintainer()]], [
    ['Daniel 3:25', { similar_words: '!unharmed' }],
    ['Psalms 22:6', { similar_words: 'despised, !worm' }],
    ['Acts 4:11', { locator: 'worthless', similar_words: 'stone, !builders' }],
    ['Psalms 119:36-37', { similar_words: '!gain, !revive me, !absent' }],
    // The opposite form holds a similar word inside it ("stone" in "the stone which").
    ['Psalms 118:22', { similar_words: 'stone, rejected, !the stone which' }],
    // Wider than the theme's own passage, Romans 12:19-21.
    ['Romans 12:17-21', { theme_concept: 'vengeance' }],
  ]);
  // Two themes named on one page, and the first passage held by both of them.
  writePage(db, THEMES, 'only', [
    ['2 Corinthians 1:3-4', maintainer({ theme_concept: 'god-of-all-comfort' })],
    ['Romans 12:19-21', maintainer({ theme_concept: 'vengeance' })],
    // Wider than the theme's own passage, so the theme does not vouch for it.
    ['Romans 12:17-21', maintainer({ theme_concept: 'vengeance' })],
  ]);
  db.prepare("INSERT INTO concept_anchors(concept_id, start_verse_id, end_verse_id, source_id, weight, locator) VALUES ('vengeance', ?, ?, 'editorial', 1, NULL)")
    .run(comfort.start_verse_id, comfort.end_verse_id);
  writePage(db, LONG, 'only', Array.from({ length: 30 }, (_, index): [string, Row] => [`Psalms 119:${index * 2 + 1}`, maintainer()]));
  writePage(db, LONGEST, 'only', LONGEST_ROWS.map((ref): [string, Row] => [ref, maintainer()]));
  const { start_verse_id: s, end_verse_id: e } = at('Psalms 34:18');
  db.exec("DELETE FROM concept_anchors WHERE concept_id = 'god-of-all-comfort' AND start_verse_id = " + s);
  db.prepare("INSERT INTO concept_anchors(concept_id, start_verse_id, end_verse_id, source_id, weight, locator) VALUES ('god-of-all-comfort', ?, ?, 'editorial', 0.5, NULL)").run(s, e);
  db.close();
  engine = await createEngine(openCorpus(pagesPath));
}, 120_000);

afterAll(async () => {
  await engine?.close();
  rmSync(directory, { force: true, recursive: true, maxRetries: 3, retryDelay: 100 });
});

async function search(query: string, on: ScriptureEngine = engine) {
  const outcome = await on.research(query);
  if (outcome.kind !== 'discovery') throw new Error(`expected discovery, got ${outcome.kind}`);
  return outcome;
}
const order = (results: readonly DiscoveryResult[]) => results.map((row) => [row.reference, row.score]);
const said = (row: DiscoveryResult) => row.reasons.map((reason) => [reason.label, reason.points, reason.provenance?.label ?? null]);
const showsPage = (value: unknown) => /Chosen for this search|standard-curation/.test(JSON.stringify(value));

describe('a page of chosen passages', () => {
  it.each([ONLY, ONLY.toUpperCase(), `  ${ONLY}  `, `"${ONLY}?!"`, ONLY.replace("'", '’'), ONLY.replaceAll(' ', '  ')])('answers %s', async (query) => {
    const outcome = await search(query);
    expect(order(outcome.results)).toEqual([['Matthew 5:43-48', 3], ['2 Corinthians 1:3-4', 2], ['Luke 6:27-28', 1]]);
    expect(outcome.query).toBe(query.trim());
    expect(Object.keys(outcome).sort()).toEqual(['corpusFingerprint', 'engineVersion', 'kind', 'layerFingerprint', 'query', 'results']);
  });

  it('says for each passage what it rests on, the theme first', async () => {
    const { results } = await search(ONLY);
    expect(said(results[0]!)).toEqual([['Chosen for this search', 40, `${CURATED}; includes Matthew 5:44-45 from the theme: Loving one another`]]);
    // An anchor of weight 1 speaks at full weight; one that two sources hold is one reason.
    expect(said(results[1]!)).toEqual([
      ['Theme: God of all comfort', 40, expect.stringMatching(/\+|,|and/)],
      ['Chosen for this search', 40, CURATED],
    ]);
    expect(results[1]!.reasons[0]!.provenance!.sourceId).toBe('openbible-topics+torrey');
    expect(said(results[2]!)).toEqual([['Chosen for this search', 40, `${CURATED}; includes Luke 6:27, named in Torrey's topical textbook under: Enemies`]]);
    const mixed = (await search(MIXED)).results;
    expect(said(mixed[0]!).map(([label, , source]) => [label, source])).toEqual([['Theme: Vengeance', expect.any(String)], ['Chosen for this search', CURATED]]);
    expect(said(mixed[1]!)).toEqual([['Chosen for this search', 40, CURATED]]);
    // Nobody confirmed that this theme is the search's subject, so it is not named.
    expect(said(mixed[2]!)).toEqual([['Chosen for this search', 40, CURATED]]);
    // What an app prints never carries the record's own bookkeeping.
    expect(JSON.stringify([results, mixed])).not.toMatch(/approved 2026|page A"/);
  });

  it("credits Torrey, on the repository's own pages, only with the verses he cites", () => {
    interface Said { readonly reasons: readonly { readonly provenance: string | null }[] }
    interface SnapshotRow extends Said { readonly reference: string; readonly verses: readonly Said[] }
    const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
    const entries = (parse(read('ontology/aliases/answers.yaml')) as {
      answers: { id: string; passages: { range: string; warrant: { torrey?: { topic: string; range: string } } }[] }[];
    }).answers;
    const shown = (JSON.parse(read('eval/baselines/pages.snapshot.json')) as { pages: Record<string, SnapshotRow[]> }).pages;
    const wider: string[] = [];
    let equal = 0;
    for (const { id, passages } of entries) {
      for (const { range, warrant: { torrey: cited } } of passages) {
        if (!cited) continue;
        if (cited.range === range) equal += 1;
        else wider.push(`${id}: ${range} includes ${cited.range}`);
        const source = `${CURATED}; ${cited.range === range ? '' : `includes ${cited.range}, `}named in Torrey's topical textbook under: ${cited.topic}`;
        const row = shown[id]!.find((candidate) => candidate.reference === range)!;
        for (const part of [row, ...row.verses]) expect(part.reasons.map((reason) => reason.provenance)).toContain(source);
      }
    }
    expect(wider).toEqual([
      'good-samaritan: Luke 10:29-37 includes Luke 10:30-37', 'the-fall: Genesis 3:8-19 includes Genesis 3:19',
      'i-keep-sinning: Romans 6:1-2 includes Romans 6:1', 'give-me-strength: Philippians 4:11-13 includes Philippians 4:13',
    ]);
    expect(equal).toBe(5);
  });

  it('shows a passage as one row, with each verse and why they stand together', async () => {
    const [row] = (await search(ONLY)).results;
    expect(row!.verses!.map((verse) => verse.reference)).toEqual([43, 44, 45, 46, 47, 48].map((verse) => `Matthew 5:${verse}`));
    expect(row!.grouping).toMatchObject({ section: { reference: 'Matthew 5:43-48' }, provenance: { sourceId: 'standard-curation' } });
    expect(row!.excerpt).toContain('love your enemies');
  });

  it('keeps every reason within its family, on every page', async () => {
    for (const query of [ONLY, MIXED, WORD]) {
      for (const row of (await search(query)).results) {
        for (const reason of [...row.reasons, ...(row.verses ?? []).flatMap((verse) => verse.reasons)]) {
          expect(reason.points).toBeGreaterThan(0);
          expect(reason.points).toBeLessThanOrEqual(DEFAULT_BUDGETS.families[reason.family].maxPoints);
        }
      }
    }
  });

  it('answers a key that ends in a number, which is no reference', async () => {
    expect(order((await search(NUMBER)).results)).toEqual([['Psalms 34:18', 1]]);
  });

  it('names for a passage only the theme named with it, and only for that very passage', async () => {
    const labels = (await search(THEMES)).results.map((row) => row.reasons.map((reason) => reason.label));
    expect(labels).toEqual([
      ['Theme: God of all comfort', 'Chosen for this search'], ['Theme: Vengeance', 'Chosen for this search'], ['Chosen for this search'],
    ]);
  });

  it('is kept to the budgets the app set', async () => {
    const { families } = DEFAULT_BUDGETS;
    const low = await createEngine(openCorpus(pagesPath), {
      rankOptions: { budgets: { ...DEFAULT_BUDGETS, families: { ...families, concept_anchor: { ...families.concept_anchor, maxPoints: 7 } } } },
    });
    expect((await search(NUMBER, low)).results.map((row) => row.reasons.map((reason) => reason.points))).toEqual([[7]]);
    await low.close();
  });

  it('shows every row unless the app sets a limit, and its first score says how long it is', async () => {
    const { results } = await search(LONG);
    expect(order(results)).toEqual(Array.from({ length: 30 }, (_, index) => [`Psalms 119:${index * 2 + 1}`, 30 - index]));
  });

  it('shows a page of more rows than one statement reads, each in its place', async () => {
    const { results } = await search(LONGEST);
    expect(results.map((row) => row.reference)).toEqual(LONGEST_ROWS);
    expect(results.at(-1)!.verses).toHaveLength(2);
  });

  it('takes a limit of null, which a plain JavaScript app can send, for no limit', async () => {
    const loose = await createEngine(openCorpus(pagesPath), { rankOptions: { limit: null as unknown as number } });
    expect(order((await search(ONLY, loose)).results)).toHaveLength(3);
    await loose.close();
  });

  it('refuses a limit that is not a whole number of zero or more, before it reads anything', async () => {
    const unread = { query: () => { throw new Error('the artifact was read'); }, close: async () => {} } as unknown as Parameters<typeof createEngine>[0];
    for (const bad of [-1, 2.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, '5', true, {}]) {
      await expect(createEngine(unread, { rankOptions: { limit: bad as number } }), String(bad)).rejects.toThrow(RangeError);
    }
    await expect(createEngine(unread, { rankOptions: { limit: '5' as unknown as number } })).rejects.toThrow('rankOptions.limit must be a whole number of zero or more, or left out; got "5"');
    await expect(createEngine(unread, { rankOptions: { limit: -1 } })).rejects.toThrow('got -1');
    // B3-C2, C3: a value that is no number or string is named by its kind, never printed as if it were 5.
    for (const [bad, named] of [[5n, 'got a bigint (5n)'], [[5], 'got an array'], [new Number(5), 'got an object'], [[], 'got an array'],
      [Object.create(null), 'got an object'], [true, 'got the boolean true'], [() => 5, 'got a function']] as const) {
      const refused = createEngine(unread, { rankOptions: { limit: bad as unknown as number } });
      await expect(refused, named).rejects.toThrow(RangeError);
      await expect(refused, named).rejects.toThrow(named);
    }
  });

  it('gives an ordinary search 25 results for a limit left out, undefined, null or 25 (B3-C3)', async () => {
    const wide = await createEngine(openCorpus(pagesPath), { rankOptions: { limit: 200 } });
    const whole = order((await search(RANKED, wide)).results);
    await wide.close();
    expect(whole.length).toBeGreaterThan(25);
    expect(order((await search(RANKED)).results)).toEqual(whole.slice(0, 25));
    for (const limit of [undefined, null, 25]) {
      const made = await createEngine(openCorpus(pagesPath), { rankOptions: { limit: limit as number } });
      expect(order((await search(RANKED, made)).results), String(limit)).toEqual(whole.slice(0, 25));
      await made.close();
    }
    const bare = await createEngine(openCorpus(pagesPath), { rankOptions: {} });
    expect(order((await search(RANKED, bare)).results)).toEqual(whole.slice(0, 25));
    await bare.close();
  });

  it('keeps the limit it checked: an app that writes to its options afterwards changes nothing (B3-C1)', async () => {
    const held = { rankOptions: { limit: 5 } as { limit: number } };
    const made = await createEngine(openCorpus(pagesPath), held);
    const relatedRows = async (): Promise<string[]> => {
      const outcome = await made.related('Matthew 5:44');
      if (outcome.kind !== 'related') throw new Error('Matthew 5:44 did not resolve');
      return outcome.results.map((row) => row.reference);
    };
    const before = {
      page: order((await search(LONG, made)).results),
      ranked: order((await search(RANKED, made)).results),
      related: await relatedRows(),
    };
    expect(before.page).toHaveLength(5);
    expect(before.ranked).toHaveLength(5);
    expect(before.related.length).toBeGreaterThan(0);
    for (const written of [-1, 2, Number.NaN, '3' as unknown as number, 100]) {
      held.rankOptions.limit = written;
      expect(order((await search(LONG, made)).results), `page, ${String(written)}`).toEqual(before.page);
      expect(order((await search(RANKED, made)).results), `ranked, ${String(written)}`).toEqual(before.ranked);
      expect(await relatedRows(), `related, ${String(written)}`).toEqual(before.related);
    }
    await made.close();
  });

  it('takes a limit left out, undefined or 25 as before, and returns nothing for zero', async () => {
    const whole = (await search(LONG)).results;
    for (const [limit, rows] of [[undefined, 30], [25, 25], [0, 0]] as const) {
      const engine = await createEngine(openCorpus(pagesPath), { rankOptions: { limit } });
      expect(order((await search(LONG, engine)).results), String(limit)).toEqual(order(whole).slice(0, rows));
      await engine.close();
    }
    const none = await createEngine(openCorpus(pagesPath), { rankOptions: { limit: 0 } });
    expect((await search('forgiveness', none)).results).toEqual([]);
    await none.close();
  });

  it('is cut to the limit from the end', async () => {
    const two = await createEngine(openCorpus(pagesPath), { rankOptions: { limit: 2 } });
    expect(order((await search(ONLY, two)).results)).toEqual([['Matthew 5:43-48', 3], ['2 Corinthians 1:3-4', 2]]);
    expect(order((await search(WORD, two)).results)).toEqual([['Psalms 139:13-14', 7], ['Romans 12:19-21', 6]]);
    await two.close();
  });
});

describe("a word's page", () => {
  it('shows the chosen passages, then what follows, in the order it states', async () => {
    const outcome = await search(WORD);
    expect(order(outcome.results)).toEqual([
      ['Psalms 139:13-14', 7], ['Romans 12:19-21', 6], ['Luke 12:6-7', 5], ['Acts 4:11', 4], ['Psalms 34:18', 3], ['Psalms 119:36-37', 2],
      ['Psalms 22:6', 1],
    ]);
    expect(outcome).not.toHaveProperty('corrections');
    const follows = outcome.results.slice(3);
    expect(said(follows[0]!)).toEqual([['Shared word: worthless', 10, null]]);
    expect(said(follows[1]!)).toEqual([['Theme: God of all comfort', 20, expect.any(String)]]);
    expect(said(follows[2]!)).toEqual([['Shared word: worthless', 10, null]]);
    // The verse shown only so that the other is read rightly claims nothing.
    expect(follows[2]!.verses!.map((verse) => [verse.reference, verse.reasons.length])).toEqual([['Psalms 119:36', 0], ['Psalms 119:37', 1]]);
    // A synonym is never called shared: nobody typed it. It is named only where the word itself is missing, and only if the verse holds it.
    expect(said(follows[3]!)).toEqual([['Similar word: despised', 10, null]]);
  });

  it('calls a word of the opposite meaning opposite, and only where neither the word nor a synonym stands', async () => {
    const follows = (await search(OPPOSITE)).results.slice(1);
    expect(follows.map((row) => row.reference)).toEqual(['Daniel 3:25', 'Psalms 22:6', 'Acts 4:11', 'Psalms 119:36-37', 'Psalms 118:22', 'Romans 12:17-21']);
    expect(said(follows[0]!)).toEqual([['Opposite word: unharmed', 10, null]]);
    expect(said(follows[1]!)).toEqual([['Similar word: despised', 10, null]]);
    expect(said(follows[2]!)).toEqual([['Shared word: worthless', 10, null]]);
    // Each verse says only what it holds; a listed word no verse of the row holds is not named.
    expect(follows[3]!.verses!.map((verse) => verse.reasons.map((reason) => reason.label))).toEqual([['Opposite word: gain'], ['Opposite words: revive me']]);
    // A word that stands only inside an opposite form is not there in its own sense; another similar word still speaks.
    expect(said(follows[4]!)).toEqual([['Similar word: rejected', 10, null]]);
    expect(JSON.stringify(follows)).not.toContain('!');
  });

  it('says of a follower wider than its theme\'s own passage that it includes that passage, on every verse', async () => {
    const wider = (await search(OPPOSITE)).results[6]!;
    const chosen = ['Chosen for this search', 40, `${CURATED}; includes Romans 12:19-21 from the theme: Vengeance`];
    expect(said(wider)).toEqual([chosen]);
    expect(wider.verses!.map((verse) => [verse.reference, ...verse.reasons.map((reason) => [reason.label, reason.provenance?.label])])).toEqual(
      [17, 18, 19, 20, 21].map((verse) => [`Romans 12:${verse}`, [chosen[0], chosen[2]]]),
    );
    // Where the two are equal the theme itself is named, as before.
    expect(said((await search(WORD)).results[4]!).map(([label]) => label)).toEqual(['Theme: God of all comfort']);
  });

  it('never shows a verse the page does not name, though the search alone would lead with it', async () => {
    const hymns = await createEngine(openCorpus(hymnsPath));
    const today = (await search(WORD, hymns)).results.map((row) => row.reference);
    await hymns.close();
    const shown = (await search(WORD)).results.map((row) => row.reference);
    expect(today.length).toBeGreaterThan(5);
    expect(shown).not.toContain(today[0]);
  });
});

describe('nothing else reaches a page', () => {
  it.each([`${ONLY} today`, `lord ${ONLY}`, ONLY.replace('treat', 'treaat'), 'worthles', `${WORD} idols`, `${WORD} ${WORD}`])('not the search "%s"', async (query) => {
    const hymns = await createEngine(openCorpus(hymnsPath));
    const { results } = await search(query);
    expect(showsPage(results)).toBe(false);
    // The page file differs from the other only by its pages and three theme anchors.
    if (query !== `lord ${ONLY}` && query !== `${ONLY} today` && !query.includes('treaat')) expect(results).toEqual((await search(query, hymns)).results);
    await hymns.close();
  });

  it('not a song, whichever field holds the key, and no word match is lost', async () => {
    const hymns = await createEngine(openCorpus(hymnsPath));
    for (const key of [ONLY, WORD]) {
      for (const song of [{ title: key }, { themes: [key] }, { lyrics: key }, { title: key, themes: [key], lyrics: key }]) {
        const outcome = await engine.forSong(song);
        expect(showsPage(outcome)).toBe(false);
        expect(outcome.kind === 'discovery' && outcome.results.length).toBeGreaterThan(0);
      }
    }
    expect((await engine.forSong({ title: WORD }) as { results: unknown }).results).toEqual((await hymns.forSong({ title: WORD }) as { results: unknown }).results);
    await hymns.close();
  });

  it('not themes(), nor a reference', async () => {
    const hymns = await createEngine(openCorpus(hymnsPath));
    for (const key of [ONLY, WORD]) expect(await engine.themes(key)).toEqual(await hymns.themes(key));
    await hymns.close();
    const db = new DatabaseSync(join(directory, 'reference.db').replace(/^/, (copyFileSync(pagesPath, join(directory, 'reference.db')), '')));
    writePage(db, 'john 3 16', 'only', [['Psalms 34:18', maintainer()]]);
    db.close();
    const other = await createEngine(openCorpus(join(directory, 'reference.db')));
    expect((await other.research('john 3 16')).kind).toBe('reference');
    await other.close();
  });

  it('is not broken by a hymn of the same key', async () => {
    const path = join(directory, 'both.db');
    copyFileSync(pagesPath, path);
    const db = new DatabaseSync(path);
    db.exec(`INSERT INTO curated_aliases(title, normalized_raw, concept_id, start_verse_id, end_verse_id, source_id, weight, locator)
      SELECT title, '${NUMBER}', concept_id, start_verse_id, end_verse_id, source_id, weight, locator FROM curated_aliases WHERE kind = 'hymn' LIMIT 1`);
    db.close();
    const both = await createEngine(openCorpus(path));
    expect((await search(NUMBER, both)).results).toEqual((await search(NUMBER)).results);
    await both.close();
  });

  it('leaves a hymn beside the pages as it was', async () => {
    const hymns = await createEngine(openCorpus(hymnsPath));
    const line = 'it is well with my soul';
    expect((await search(line)).results).toEqual((await search(line, hymns)).results);
    expect(JSON.stringify((await search(line)).results)).toContain('Hymn: ');
    await hymns.close();
  });
});

describe('the database underneath', () => {
  const counted = (path: string): { port: ContentQueryPort; seen: string[] } => {
    const inner = openCorpus(path);
    const seen: string[] = [];
    return { seen, port: { execute: (query, params) => { seen.push(query); return inner.execute(query, params); }, close: () => inner.close() } };
  };

  it('is asked for alias rows once for a search, twice at opening, and never for a reference', async () => {
    // At 0.14.0: the same two at opening and the same one for a search. The
    // whole count is compared with 0.14.0 itself by eval/scripts/parity-015.mjs.
    const { port, seen } = counted(pagesPath);
    const other = await createEngine(port);
    const aliases = () => { const count = seen.filter((query) => query.includes('curated_aliases')).length; seen.length = 0; return count; };
    expect(aliases()).toBe(2);
    for (const [query, count] of [['hearing and doing', 1], ['zzzz', 1], [ONLY, 1], ['John 3:16', 0], ['Romans 99', 0], ['john 3:99', 0]] as const) {
      await other.research(query);
      expect([query, aliases()]).toEqual([query, count]);
    }
    await other.close();
  });

  it('may be of schema 9, whose rows are all hymns', async () => {
    const path = join(directory, 'nine.db');
    copyFileSync(hymnsPath, path);
    const db = new DatabaseSync(path);
    db.exec(`CREATE TABLE nine AS SELECT id, title, normalized_raw, concept_id, start_verse_id, end_verse_id, source_id, weight, locator FROM curated_aliases;
      DROP TABLE curated_aliases; ALTER TABLE nine RENAME TO curated_aliases; UPDATE meta SET value = '9' WHERE key = 'schema_version'`);
    db.close();
    const [nine, ten] = [await createEngine(openCorpus(path)), await createEngine(openCorpus(hymnsPath))];
    const line = 'it is well with my soul';
    expect((await search(line, nine)).results).toEqual((await search(line, ten)).results);
    await nine.close(); await ten.close();
  });

  it.each(['answer_mode', 'similar_words'])('is refused when it states schema 10 and its alias table has no %s', async (column) => {
    const path = join(directory, 'damaged.db');
    copyFileSync(pagesPath, path);
    const db = new DatabaseSync(path);
    db.exec(`ALTER TABLE curated_aliases RENAME COLUMN ${column} TO other`);
    db.close();
    const port = openCorpus(path);
    await expect(createEngine(port)).rejects.toThrow(/cannot hold them\. Rebuild/);
    await port.close();
  });

  it.each([/FROM curated_aliases/, /name = 'curated_aliases'/])('is refused, not half used, when %s cannot be read at opening', async (statement) => {
    const inner = openCorpus(pagesPath);
    const broken: ContentQueryPort = {
      execute: async (query, params) => {
        if (statement.test(query)) throw new Error('disk I/O error');
        return inner.execute(query, params);
      },
      close: () => inner.close(),
    };
    await expect(createEngine(broken)).rejects.toThrow(/disk I\/O error/);
    await broken.close();
  });
});
