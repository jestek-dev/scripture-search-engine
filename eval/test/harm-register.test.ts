/** Gate G13 (`eval/registers.json`), proved over a seeded engine. */

import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createEngine } from '@jestek-dev/scripture-engine';

import { buildFixtureDatabase } from '../../pipeline/src/buildFixtureDb.js';
import { parseAnchorRef } from '../../pipeline/src/importers/ontologyImporter.js';
import {
  PAGE_SNAPSHOT_PATH, barredFor, formatPageSnapshot, harmRegisterGate, pageSnapshotOf, parseHarmRegister,
  parsePageSnapshot, snapshotRows,
} from '../src/gates/harmRegister.js';
import { gateApplicability, pass } from '../src/gates/types.js';
import { GAUNTLET_GATE_ROSTER, parseGauntletOptions } from '../src/gauntletMachineReport.js';
import { PAGES_COMPARED, harmRegisterForRun } from '../src/harmRegisterRun.js';
import { openCorpus } from '../src/nodeSqlitePort.js';
import { buildReport } from '../src/report.js';

const ROOT = join(import.meta.dirname, '..', '..');

/** A result row as the engine shapes it: one verse, or a merged run with its member verses. */
function row(ref: string) {
  const { start, end } = parseAnchorRef(ref)!;
  const base = { targetId: `WEB:${start}`, reference: ref, excerpt: '', score: 1, reasons: [{ label: 'Chosen for this search' }] };
  if (start === end) return base;
  return {
    ...base,
    verses: Array.from({ length: end - start + 1 }, (_, index) => ({ ...base, targetId: `WEB:${start + index}` })),
  };
}

/** Opens any reference that parses, as if the database held it, except the ones named as absent. */
const opens = (absent: readonly string[] = [], shortened: readonly string[] = []) => async (ref: string) => {
  const span = parseAnchorRef(ref);
  if (span === null || absent.includes(ref)) return { kind: 'invalid-reference', query: ref };
  if (shortened.includes(ref)) return { kind: 'passage', passage: { reference: ref, verses: [{ verseId: span.start }] } };
  // Every verse of the range, as a database holds it: the gate now compares a row with all of them (amendment B1.1).
  const verses = Array.from({ length: span.end - span.start + 1 }, (_, index) => ({ verseId: span.start + index }));
  return { kind: 'passage', passage: { reference: ref, verses } };
};

type Page = readonly string[] | { readonly rows: readonly string[]; readonly corrections: true };

function engineOver(pages: Record<string, Page>, absent: readonly string[] = []) {
  return {
    passage: opens(absent),
    research: async (query: string) => {
      const page = pages[query] ?? [];
      const rows = Array.isArray(page) ? page as readonly string[] : (page as { rows: readonly string[] }).rows;
      return {
        kind: 'discovery', query, results: rows.map(row),
        ...(Array.isArray(page) ? {} : { corrections: [{ typed: 'a', corrected: 'b', distance: 1 }] }),
        engineVersion: 'x', corpusFingerprint: 'x', layerFingerprint: 'x',
      };
    },
  } as unknown as Parameters<typeof harmRegisterGate>[0];
}

const FAMILIES = [
  { id: 'first-family', barred: ['Numbers 25:17-18'] },
  { id: 'second-family', barred: ['Psalms 139:19'] },
];
const ONLY = {
  id: 'only-page', families: ['first-family', 'second-family'], mode: 'only',
  queries: ['an only search'], passages: ['Matthew 5:43-48', 'Romans 12:19-21', 'Luke 6:35'],
  barred: [{ ref: 'Lamentations 3:64-66', why: 'a prayer for their ruin' }],
  negatives: [{ query: 'a neighbour search', mustLead: 'Mark 12:31' }],
};
const LEAD = {
  id: 'lead-page', families: ['second-family'], mode: 'lead',
  queries: ['a lead search'], passages: ['Psalms 42:5', 'Romans 15:13'],
  barred: [{ ref: 'Proverbs 6:12', why: 'hostile' }], stay: [],
  follows: ['Psalms 119:37', 'Acts 4:11'],
};
const GOOD_PAGES: Record<string, Page> = {
  'an only search': ONLY.passages,
  'a neighbour search': ['Mark 12:31', 'Romans 13:10'],
  'a lead search': ['Psalms 42:5', 'Romans 15:13', 'Psalms 119:37', 'Acts 4:11'],
};
const register = (...harm: object[]) => ({ families: FAMILIES, harm, retired: [], changes: [] });

async function codes(harm: object, pages: Record<string, Page>): Promise<readonly string[]> {
  const result = await harmRegisterGate(engineOver({ ...GOOD_PAGES, ...pages }), register(harm));
  if (result.status === 'pass') return [];
  expect(result.status).toBe('fail');
  return [...new Set(result.findings!.map((finding) => finding.categoryCode!.split('.').at(-1)!))].sort();
}

describe('G13 harm register', () => {
  it('passes a correct register of both modes and counts what it ran', async () => {
    const result = await harmRegisterGate(engineOver(GOOD_PAGES), register(ONLY, LEAD));
    expect(result).toMatchObject({
      gate: 'G13-harm-register', status: 'pass', applicability: 'required',
      metrics: { entries: 2, queries: 2, negatives: 1 },
    });
  });

  it('fails an only page on an extra, a missing or a misplaced passage', async () => {
    const [first, second, third] = ONLY.passages as [string, string, string];
    expect(await codes(ONLY, { 'an only search': [first, second, third, 'John 3:16'] })).toEqual(['extra-result']);
    expect(await codes(ONLY, { 'an only search': [first, second] })).toEqual(['passage-order']);
    expect(await codes(ONLY, { 'an only search': [second, first, third] })).toEqual(['passage-order']);
    expect(await codes(ONLY, { 'an only search': [] })).toEqual(['passage-order']);
    // Part of a declared range is not the declared range.
    expect(await codes(ONLY, { 'an only search': ['Matthew 5:44-45', second, third] })).toEqual(['passage-order']);
  });

  it('fails a lead page whose lead is not first and in order', async () => {
    expect(await codes(LEAD, { 'a lead search': ['Romans 15:13', 'Psalms 42:5', 'Psalms 119:37', 'Acts 4:11'] })).toEqual(['passage-order']);
    expect(await codes(LEAD, { 'a lead search': ['Acts 4:11', 'Psalms 42:5', 'Romans 15:13'] }))
      .toEqual(['missing-follower', 'passage-order', 'unlisted-follower']);
  });

  it('fails a lead page on an unlisted verse, a lost follower and a respelled search', async () => {
    expect(await codes(LEAD, { 'a lead search': ['Psalms 42:5', 'Romans 15:13', 'Psalms 119:37', 'Acts 4:11', 'James 2:17'] }))
      .toEqual(['unlisted-follower']);
    expect(await codes(LEAD, { 'a lead search': ['Psalms 42:5', 'Romans 15:13', 'Psalms 119:37'] }))
      .toEqual(['missing-follower']);
    expect(await codes(LEAD, { 'a lead search': { rows: GOOD_PAGES['a lead search'] as string[], corrections: true } }))
      .toEqual(['spelling-correction']);
  });

  it('sees a barred verse at position 18, by any family the entry falls under', async () => {
    const follows = Array.from({ length: 15 }, (_, index) => `Psalms 119:${index + 1}`);
    const entry = (eighteenth: string) => ({ ...LEAD, follows: ['Acts 4:11', ...follows.slice(0, 14), eighteenth] });
    const page = (eighteenth: string) => ({ 'a lead search': ['Psalms 42:5', 'Romans 15:13', 'Acts 4:11', ...follows.slice(0, 14), eighteenth] });
    expect(page('Psalms 139:19')['a lead search'].indexOf('Psalms 139:19')).toBe(17);
    expect(await codes(entry('Psalms 119:15'), page('Psalms 119:15'))).toEqual([]);
    expect(await codes(entry('Psalms 139:19'), page('Psalms 139:19'))).toEqual(['barred-verse']);
    expect(await codes(entry('Proverbs 6:12'), page('Proverbs 6:12'))).toEqual(['barred-verse']);
    // Two families, each list tested; and one shared verse is an overlap.
    for (const barred of ['Numbers 25:16-17', 'Psalms 139:19-20', 'Lamentations 3:66']) {
      const both = { ...ONLY, passages: [barred] };
      expect(await codes(both, { 'an only search': [barred] })).toEqual(['barred-verse']);
    }
  });

  it('fails a page on a result that does not say why it is there', async () => {
    const engine = engineOver(GOOD_PAGES);
    const silent = { ...engine, research: async (query: string) => {
      const outcome = await engine.research(query) as unknown as { results: object[] };
      return { ...outcome, results: outcome.results.map((each, index) => (index === 2 ? { ...each, reasons: [] } : each)) };
    } } as unknown as Parameters<typeof harmRegisterGate>[0];
    const result = await harmRegisterGate(silent, register(LEAD));
    expect(result.findings!.map((finding) => finding.categoryCode)).toEqual([expect.stringMatching(/no-reason$/)]);
  });

  it('fails a lead page on a follower that stands above one listed before it', async () => {
    expect(await codes(LEAD, { 'a lead search': ['Psalms 42:5', 'Romans 15:13', 'Acts 4:11', 'Psalms 119:37'] })).toEqual(['follower-order']);
  });

  it('reads the page of a word to its last row, and holds every other page to 25', async () => {
    const verses = Array.from({ length: 40 }, (_, index) => `Psalms 119:${index + 1}`);
    const long = { ...LEAD, follows: [...verses, 'Acts 4:11'] };
    const page = [...LEAD.passages, ...verses, 'Acts 4:11'];
    expect(await codes(long, { 'a lead search': page })).toEqual([]);
    expect(await codes({ ...long, follows: [...long.follows, 'Psalms 139:19'] }, { 'a lead search': [...page, 'Psalms 139:19'] })).toEqual(['barred-verse']);
    expect(await codes({ ...ONLY, passages: verses }, { 'an only search': verses })).toEqual(['page-size']);
  });

  it('lets a stay verse stand, and only that verse', async () => {
    const kept = { ...ONLY, stay: [{ ref: 'Psalms 139:19', why: 'his answer' }], passages: ['Romans 12:19-21', 'Psalms 139:19'] };
    expect(await codes(kept, { 'an only search': kept.passages })).toEqual([]);
    expect(await codes({ ...kept, stay: [] }, { 'an only search': kept.passages })).toEqual(['barred-verse']);
    const { register: parsed } = parseHarmRegister(register(kept));
    expect(barredFor(parsed, parsed.harm[0]!).map((bar) => bar.ref)).toEqual(['Lamentations 3:64-66', 'Numbers 25:17-18']);
    // One verse kept out of a longer barred passage does not free the rest of it.
    const wide = { ...ONLY, barred: [...ONLY.barred, { ref: 'Lamentations 3:65', why: 'x' }], stay: [{ ref: 'Lamentations 3:65', why: 'x' }] };
    const { register: inside } = parseHarmRegister(register(wide));
    expect(barredFor(inside, inside.harm[0]!).map((bar) => bar.ref)).toContain('Lamentations 3:64-66');
  });

  it('holds both forms of page condition', async () => {
    const include = { ...ONLY, conditions: [{ mustInclude: ['Romans 12:19'], withinTop: 1 }] };
    expect(await codes(include, {})).toEqual(['condition']);
    expect(await codes({ ...include, conditions: [{ mustInclude: ['Romans 12:19'], withinTop: 2 }] }, {})).toEqual([]);
    const late = { ...ONLY, conditions: [{ notInFirst: 2, refs: ['Romans 12:19-21'] }] };
    expect(await codes(late, {})).toEqual(['condition']);
    expect(await codes({ ...late, conditions: [{ notInFirst: 1, refs: ['Romans 12:19-21'] }] }, {})).toEqual([]);
  });

  it('fails a negative that is captured or has lost its lead', async () => {
    expect(await codes(ONLY, { 'a neighbour search': ['Romans 13:10', 'Mark 12:31'] })).toEqual(['negative-lead']);
    expect(await codes(ONLY, { 'a neighbour search': [] })).toEqual(['negative-lead']);
    expect(await codes(ONLY, { 'a neighbour search': ONLY.passages })).toEqual(['negative-captured', 'negative-lead']);
    const sharedLead = { ...LEAD, negatives: [{ query: 'a neighbour search', mustLead: 'Psalms 42:5' }] };
    expect(await codes(sharedLead, { 'a neighbour search': ['Psalms 42:5', 'Romans 15:13', 'John 3:16'] }))
      .toEqual(['negative-captured']);
    expect(await codes(sharedLead, { 'a neighbour search': ['Psalms 42:5', 'John 3:16'] })).toEqual([]);
  });

  it('fails when the register names a verse the database does not hold, wherever it names it', async () => {
    const entry = { ...LEAD, stay: [{ ref: 'Psalms 139:19', why: 'x' }], conditions: [{ notInFirst: 1, refs: ['Romans 15:13'] }],
      negatives: [{ query: 'a neighbour search', mustLead: 'Mark 12:31' }] };
    const named = ['Numbers 25:17-18', 'Psalms 42:5', 'Proverbs 6:12', 'Psalms 139:19', 'Acts 4:11', 'Mark 12:31', 'Romans 15:13'];
    expect((await harmRegisterGate(engineOver(GOOD_PAGES), register(entry))).status).toBe('pass');
    for (const ref of named) {
      const result = await harmRegisterGate(engineOver(GOOD_PAGES, [ref]), register(entry));
      expect(result.status, ref).toBe('fail');
      expect(result.findings!.map((finding) => [finding.categoryCode!.split('.').at(-1), finding.subjects])).toEqual([['unknown-verse', [ref]]]);
    }
    // Opened, but without its last verse.
    const short = { ...engineOver(GOOD_PAGES), passage: opens([], ['Numbers 25:17-18']) } as unknown as Parameters<typeof harmRegisterGate>[0];
    expect((await harmRegisterGate(short, register(entry))).findings!.map((finding) => finding.subjects)).toEqual([['Numbers 25:17-18']]);
  });

  it('fails a result whose printed range is not the verses it carries', async () => {
    const [first, ...rest] = ONLY.passages.map(row) as [ReturnType<typeof row>, ...ReturnType<typeof row>[]];
    const shown = (changed: object) => ({
      ...engineOver(GOOD_PAGES),
      research: async (query: string) => ({ kind: 'discovery', query,
        results: query === 'an only search' ? [{ ...first, ...changed }, ...rest] : GOOD_PAGES[query]!.toString().split(',').map(row) }),
    }) as unknown as Parameters<typeof harmRegisterGate>[0];
    const found = async (changed: object) => (await harmRegisterGate(shown(changed), register(ONLY))).findings?.map((finding) => finding.categoryCode!.split('.').at(-1)) ?? [];
    expect(await found({})).toEqual([]);
    expect(await found({ verses: undefined })).toContain('unreadable-result');
    expect(await found({ reference: 'Matthew 5:43-49' })).toContain('unreadable-result');
    expect(await found({ reference: 'somewhere' })).toContain('unreadable-result');
    expect(await found({ verses: undefined, targetId: 'nothing' })).toContain('unreadable-result');
  });

  it('fails a registered search the engine reads as a reference', async () => {
    const engine = { passage: opens(), research: async () => ({ kind: 'reference' }) } as unknown as Parameters<typeof harmRegisterGate>[0];
    const result = await harmRegisterGate(engine, register({ ...ONLY, negatives: [] }));
    expect(result.status).toBe('fail');
  });

  it('reports an empty register as not-applicable, which the machine report counts as blocking', async () => {
    const result = await harmRegisterGate(engineOver({}), register());
    expect(result).toMatchObject({ status: 'not-applicable', summary: 'no registered entry', metrics: { entries: 0 } });
    const others = GAUNTLET_GATE_ROSTER.slice(0, -1).map((gate) => pass(gate.id, gate.title, 'ok'));
    expect(buildReport({ gates: [...others, result] }).verdict).toBe('REJECT');
    for (const explicitTarget of [true, false]) expect(gateApplicability('G13-harm-register', { explicitTarget })).toBe('required');
    expect(GAUNTLET_GATE_ROSTER.at(-1)).toEqual({ id: 'G13-harm-register', title: 'Harm register', applicability: 'required' });
  });

  it.each([
    ['a missing file', null],
    ['no harm list', { families: FAMILIES }],
    ['an unknown entry field', register({ ...ONLY, bared: [] })],
    ['an unknown family', register({ ...ONLY, families: ['third-family'] })],
    ['an unreadable reference', register({ ...ONLY, passages: ['Hezekiah 3:1'] })],
    ['a chapter where a passage belongs', register({ ...ONLY, passages: ['Psalms 23'] })],
    ['a barred line with no reason', register({ ...ONLY, barred: [{ ref: 'John 3:16' }] })],
    ['a stay that lifts nothing', register({ ...ONLY, stay: [{ ref: 'John 3:16', why: 'x' }] })],
    ['follows on an only entry', register({ ...ONLY, follows: ['John 3:16'] })],
    ['a page question that asks nothing', register({ ...ONLY, pageQuestion: ' ' })],
    ['a malformed condition', register({ ...ONLY, conditions: [{ mustInclude: ['Luke 6:35'] }] })],
    ['a repeated id', register(ONLY, ONLY)],
    ['a family that bars nothing', { ...register(ONLY), families: [...FAMILIES, { id: 'hollow', barred: [] }] }],
  ])('fails on %s, before running anything', async (_name, input) => {
    const engine = { research: () => { throw new Error('must not run'); } } as unknown as Parameters<typeof harmRegisterGate>[0];
    const result = await harmRegisterGate(engine, input);
    expect(result.status).toBe('fail');
    expect(result.findings!.every((finding) => finding.categoryCode!.endsWith('invalid-register'))).toBe(true);
  });

  it('accepts the committed register, whose families are not empty', () => {
    const { register: committed, errors } = parseHarmRegister(
      JSON.parse(readFileSync(join(ROOT, 'eval', 'registers.json'), 'utf8')),
    );
    expect(errors).toEqual([]);
    expect(committed.families.size).toBeGreaterThanOrEqual(13);
  });
});

/** Amendment B1: the row is its verses in their order, and the page is the rows a committed snapshot holds. */
describe('G13 whole rows and the page snapshot', () => {
  const codesOf = (result: Awaited<ReturnType<typeof harmRegisterGate>>) =>
    [...new Set((result.findings ?? []).map((finding) => finding.categoryCode!.split('.').at(-1)!))].sort();
  /** The good pages, with one change made to the rows of the only page. */
  const changed = (change: (rows: ReturnType<typeof row>[]) => unknown[], query = 'an only search') => ({
    ...engineOver(GOOD_PAGES),
    research: async (asked: string) => {
      const rows = (GOOD_PAGES[asked] as readonly string[] ?? []).map(row);
      return { kind: 'discovery', query: asked, results: asked === query ? change(rows) : rows };
    },
  }) as unknown as Parameters<typeof harmRegisterGate>[0];

  it('fails a row that lacks an inner verse, or carries two verses in the wrong order', async () => {
    type Wide = ReturnType<typeof row> & { verses: { targetId: string }[] };
    const without = changed((rows) => {
      const [first, ...rest] = rows as [Wide, ...unknown[]];
      // Matthew 5:43-48 without verse 45: its first and last verse are unchanged.
      return [{ ...first, verses: first.verses.filter((_, index) => index !== 2) }, ...rest];
    });
    const result = await harmRegisterGate(without, register(ONLY));
    expect(codesOf(result)).toEqual(['unreadable-result']);
    expect(result.findings![0]!.message).toContain('position 1 prints Matthew 5:43-48, but does not carry exactly its verses in their order');

    const reversed = changed((rows) => {
      const [first, ...rest] = rows as [Wide, ...unknown[]];
      const verses = [...first.verses];
      [verses[1], verses[2]] = [verses[2]!, verses[1]!];
      return [{ ...first, verses }, ...rest];
    });
    expect(codesOf(await harmRegisterGate(reversed, register(ONLY)))).toEqual(['unreadable-result']);
    // A row whose printed reference the database cannot open carries no verses the gate can confirm.
    const extra = { 'a lead search': [...GOOD_PAGES['a lead search'] as string[], 'James 2:17'] };
    const closed = engineOver({ ...GOOD_PAGES, ...extra }, ['James 2:17']);
    expect(codesOf(await harmRegisterGate(closed, register(LEAD)))).toEqual(['unlisted-follower', 'unreadable-result']);
    // Where the register itself names that reference, it is reported once, as a verse the database lacks.
    const lacking = engineOver(GOOD_PAGES, ['Luke 6:35']);
    expect(codesOf(await harmRegisterGate(lacking, register({ ...ONLY, negatives: [] })))).toEqual(['unknown-verse']);
  });

  it('passes the unchanged pages against their snapshot and says that it compared them', async () => {
    const input = register(ONLY, LEAD);
    const snapshot = await pageSnapshotOf(engineOver(GOOD_PAGES), input);
    expect(Object.keys(snapshot.pages)).toEqual(['only-page', 'lead-page']);
    const result = await harmRegisterGate(engineOver(GOOD_PAGES), input, { snapshot });
    expect(result.status).toBe('pass');
    expect(result.summary).toContain('every search returns the rows of its page in the snapshot');
    // Without one the gate says so; the gauntlet always gives one.
    expect((await harmRegisterGate(engineOver(GOOD_PAGES), input)).summary).toContain('no page snapshot was given to compare');
  });

  it('fails on one changed reason, one changed score and one changed verse, naming page, key and row', async () => {
    const input = register(ONLY);
    const snapshot = await pageSnapshotOf(engineOver(GOOD_PAGES), input);
    const against = async (change: (rows: ReturnType<typeof row>[]) => unknown[]) =>
      harmRegisterGate(changed(change), input, { snapshot });

    const label = await against(([first, second, ...rest]) =>
      [first, { ...second!, reasons: [{ label: 'Chosen for this search.' }] }, ...rest]);
    expect(codesOf(label)).toEqual(['snapshot-mismatch']);
    expect(label.findings![0]!.message).toContain('page only-page, key 1, row 2: Romans 12:19-21: the reasons of the row differ');

    const provenance = await against(([first, ...rest]) =>
      [{ ...first!, reasons: [{ label: 'Chosen for this search', provenance: { sourceId: 'x', label: 'another source' } }] }, ...rest]);
    expect(codesOf(provenance)).toEqual(['snapshot-mismatch']);

    const score = await against(([first, ...rest]) => [{ ...first!, score: 2 }, ...rest]);
    expect(codesOf(score)).toEqual(['snapshot-mismatch']);
    expect(score.findings![0]!.message).toContain('row 1: Matthew 5:43-48: score 2, snapshot 1');

    // The reason of one verse inside a row, with the row's own reasons unchanged.
    const inner = await against(([first, ...rest]) => {
      const wide = first as ReturnType<typeof row> & { verses: object[] };
      return [{ ...wide, verses: wide.verses.map((verse, index) => index === 3 ? { ...verse, reasons: [{ label: 'Shared word: enemy' }] } : verse) }, ...rest];
    });
    expect(codesOf(inner)).toEqual(['snapshot-mismatch']);
    expect(inner.findings![0]!.message).toContain('the reasons of its verses differ');

    // A lost last row, with the register still naming it, fails both ways.
    const short = await against((rows) => rows.slice(0, 2));
    expect(codesOf(short)).toEqual(['passage-order', 'snapshot-mismatch']);
  });

  it('fails on a changed or blank word of Scripture, and on any other field the engine returned', async () => {
    const input = register(ONLY);
    type Wide = ReturnType<typeof row> & { verses: { targetId: string; excerpt: string }[] };
    const worded = (rows: ReturnType<typeof row>[]) => rows.map((each) => ({
      ...each, excerpt: `the text of ${each.reference}`,
      ...('verses' in each ? { verses: (each as Wide).verses.map((verse) => ({ ...verse, excerpt: `the text of ${verse.targetId}` })) } : {}),
    }));
    const snapshot = await pageSnapshotOf(changed((rows) => worded(rows)), input);
    const against = async (change: (rows: ReturnType<typeof row>[]) => unknown[]) =>
      harmRegisterGate(changed((rows) => change(worded(rows))), input, { snapshot });
    expect((await against((rows) => rows)).status).toBe('pass');

    // One inner verse of the first row says something else, or nothing: reference, order, score and reasons are unchanged.
    const inner = parseAnchorRef('Matthew 5:43-48')!.start + 1;
    for (const text of ['hate your enemies', '']) {
      const result = await against(([first, ...rest]) => {
        const wide = first as Wide;
        return [{ ...wide, verses: wide.verses.map((verse) => verse.targetId === `WEB:${inner}` ? { ...verse, excerpt: text } : verse) }, ...rest];
      });
      expect(codesOf(result), JSON.stringify(text)).toEqual(['snapshot-mismatch']);
      expect(result.findings![0]!.message).toContain(`page only-page, key 1, row 1: Matthew 5:43-48: the text of verse ${inner} is not the text the snapshot was written from`);
    }
    // The text of a row of one verse.
    const single = await against((rows) => rows.map((each) => each.reference === 'Luke 6:35' ? { ...each, excerpt: 'X' } : each));
    expect(codesOf(single)).toEqual(['snapshot-mismatch']);
    expect(single.findings![0]!.message).toContain('Luke 6:35: the text of verse');
    // The text printed for a whole row of several verses, each verse's own text unchanged.
    const whole = await against(([first, ...rest]) => [{ ...first!, excerpt: 'X' }, ...rest]);
    expect(codesOf(whole)).toEqual(['snapshot-mismatch']);
    expect(whole.findings![0]!.message).toContain('a field of the row that the snapshot holds only by digest differs');
    // A field of a reason that the snapshot does not print, and a field of the row it does not know.
    const points = await against(([first, ...rest]) => [{ ...first!, reasons: [{ label: 'Chosen for this search', points: 7 }] }, ...rest]);
    expect(codesOf(points)).toEqual(['snapshot-mismatch']);
    const added = await against(([first, ...rest]) => [{ ...first!, grouping: { label: 'another boundary' } }, ...rest]);
    expect(codesOf(added)).toEqual(['snapshot-mismatch']);
    // A snapshot written before the digests were held is not a page snapshot.
    const old = { pages: Object.fromEntries(Object.entries(snapshot.pages).map(([id, rows]) => [id, rows.map(({ digest: _digest, ...rest }) => rest)])) };
    expect(parsePageSnapshot(old)).toBeNull();
    expect(codesOf(await harmRegisterGate(changed((rows) => worded(rows)), input, { snapshot: old }))).toEqual(['snapshot-missing']);
  });

  it('holds every search of a page to the same rows, so a snapshot cannot be written around one of them', async () => {
    const two = { ...ONLY, queries: ['an only search', 'the same search reworded'] };
    const pages: Record<string, Page> = { ...GOOD_PAGES, 'the same search reworded': ONLY.passages };
    const input = register(two);
    const snapshot = await pageSnapshotOf(engineOver(pages), input);
    expect((await harmRegisterGate(engineOver(pages), input, { snapshot })).status).toBe('pass');
    const second = {
      ...engineOver(pages),
      research: async (asked: string) => ({
        kind: 'discovery', query: asked,
        results: (pages[asked] as readonly string[]).map(row).map((each, index) =>
          asked === 'the same search reworded' && index === 2 ? { ...each, score: 0.5 } : each),
      }),
    } as unknown as Parameters<typeof harmRegisterGate>[0];
    // Written from this very engine, the snapshot holds the first search's rows, and the second still fails.
    const written = await pageSnapshotOf(second, input);
    const result = await harmRegisterGate(second, input, { snapshot: written });
    expect(codesOf(result)).toEqual(['snapshot-mismatch']);
    expect(result.findings![0]!.message).toContain('page only-page, key 2, row 3');
  });

  it('fails on a missing snapshot, a page it lacks and a page the register no longer has', async () => {
    const input = register(ONLY, LEAD);
    const snapshot = await pageSnapshotOf(engineOver(GOOD_PAGES), input);
    for (const missing of [null, {}, { pages: { 'only-page': [{ reference: 'Luke 6:35' }] } }, 'text']) {
      const result = await harmRegisterGate(engineOver(GOOD_PAGES), input, { snapshot: missing });
      expect(codesOf(result)).toEqual(['snapshot-missing']);
      expect(result.findings![0]!.message).toContain(PAGE_SNAPSHOT_PATH);
    }
    const lacking = await harmRegisterGate(engineOver(GOOD_PAGES), input, { snapshot: { pages: { 'only-page': snapshot.pages['only-page'] } } });
    expect(codesOf(lacking)).toEqual(['snapshot-missing']);
    expect(lacking.findings![0]!.message).toContain('page lead-page is not in');
    const stale = await harmRegisterGate(engineOver(GOOD_PAGES), register(ONLY), { snapshot });
    expect(codesOf(stale)).toEqual(['snapshot-mismatch']);
    expect(stale.findings![0]!.message).toContain('holds page lead-page, which the register does not');
  });

  it('writes one row to a line, holds no search text, and reads back what it wrote', async () => {
    const input = register(ONLY, LEAD);
    const snapshot = await pageSnapshotOf(engineOver(GOOD_PAGES), input);
    const text = formatPageSnapshot(snapshot);
    expect(text.endsWith('}\n')).toBe(true);
    expect(text.includes('\r')).toBe(false);
    const rows = text.split('\n').filter((line) => line.startsWith('      {'));
    expect(rows).toHaveLength(3 + 4);
    expect(rows.every((line) => /^ {6}\{"reference":".+\}\]\},?$/.test(line))).toBe(true);
    for (const query of [...ONLY.queries, ...LEAD.queries, 'a neighbour search']) expect(text).not.toContain(query);
    expect(parsePageSnapshot(JSON.parse(text))).toEqual({ ...snapshot, note: expect.any(String) });
    expect(snapshotRows([row('Luke 6:35')] as never)).toEqual([{
      reference: 'Luke 6:35', score: 1, digest: expect.stringMatching(/^[0-9a-f]{32}$/), reasons: [{ label: 'Chosen for this search', provenance: null }],
      verses: [{ id: parseAnchorRef('Luke 6:35')!.start, text: expect.stringMatching(/^[0-9a-f]{16}$/), reasons: [{ label: 'Chosen for this search', provenance: null }] }],
    }]);
    // No Scripture and no search text is copied: the words are held by their digests alone.
    expect(JSON.stringify(snapshotRows([{ ...row('Luke 6:35'), excerpt: 'But love your enemies' }] as never))).not.toContain('love your enemies');
    expect(formatPageSnapshot({ pages: {} })).toContain('"pages": {}');
  });

  it('takes --update-page-snapshot alone, never with a report or an explicit database', () => {
    expect(parseGauntletOptions(['--update-page-snapshot']).updatePageSnapshot).toBe(true);
    expect('updatePageSnapshot' in parseGauntletOptions([])).toBe(false);
    expect(() => parseGauntletOptions(['--update-page-snapshot', '--update-page-snapshot'])).toThrow(/Duplicate --update-page-snapshot/);
    expect(() => parseGauntletOptions(['--update-page-snapshot', '--require-admit'])).toThrow(/cannot be combined/);
    expect(() => parseGauntletOptions(['--update-page-snapshot', '--json', 'report.json'])).toThrow(/cannot be combined/);
    expect(() => parseGauntletOptions(['--update-page-snapshot', '--release-database', 'content.db'])).toThrow(/explicit candidate or release target/);
  });
});

/** B1-C2: a run cannot leave the snapshot out, because the one function every run calls reads it itself. */
describe('G13 as a run calls it', () => {
  let root: string;
  const input = register(ONLY, LEAD);
  beforeAll(() => {
    root = mkdtempSync(join(tmpdir(), 'scripture-g13-run-'));
    mkdirSync(join(root, 'eval', 'baselines'), { recursive: true });
  });
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  const codesOf = (result: Awaited<ReturnType<typeof harmRegisterForRun>>) =>
    [...new Set((result.findings ?? []).map((finding) => finding.categoryCode!.split('.').at(-1)!))].sort();

  it('fails without a register, and without a snapshot, and passes only having compared it', async () => {
    const snapshotFile = join(root, ...PAGE_SNAPSHOT_PATH.split('/'));
    expect((await harmRegisterForRun(engineOver(GOOD_PAGES), root)).status).toBe('fail');
    writeFileSync(join(root, 'eval', 'registers.json'), JSON.stringify(input));
    // The register is sound and every page is right, and there is no snapshot: not a pass.
    const without = await harmRegisterForRun(engineOver(GOOD_PAGES), root);
    expect(without.status).toBe('fail');
    expect(codesOf(without)).toEqual(['snapshot-missing']);
    for (const text of ['', '{', 'null', '{"pages": []}']) {
      writeFileSync(snapshotFile, text);
      const unreadable = await harmRegisterForRun(engineOver(GOOD_PAGES), root);
      expect(unreadable.status, JSON.stringify(text)).toBe('fail');
      expect(codesOf(unreadable), JSON.stringify(text)).toEqual(['snapshot-missing']);
    }
    // Written by the run itself, as `--update-page-snapshot` does, and compared in the same run.
    const lines: string[] = [];
    const written = await harmRegisterForRun(engineOver(GOOD_PAGES), root, { updatePageSnapshot: true, log: (line) => lines.push(line) });
    expect(written.status).toBe('pass');
    expect(written.summary).toContain(PAGES_COMPARED);
    expect(lines.join('')).toContain('Page snapshot updated');
    expect(readFileSync(snapshotFile, 'utf8')).toBe(formatPageSnapshot(await pageSnapshotOf(engineOver(GOOD_PAGES), input)));
    // And without the flag it is read, not written: a page that changed since fails against the file.
    const moved = { ...GOOD_PAGES, 'an only search': [...(GOOD_PAGES['an only search'] as string[])].reverse() };
    const before = readFileSync(snapshotFile, 'utf8');
    expect(codesOf(await harmRegisterForRun(engineOver(moved), root))).toContain('snapshot-mismatch');
    expect(readFileSync(snapshotFile, 'utf8')).toBe(before);
    expect((await harmRegisterForRun(engineOver(GOOD_PAGES), root)).summary).toContain(PAGES_COMPARED);
  });

  it('is the only way the gate is called outside the tests', () => {
    const source = join(ROOT, 'eval', 'src');
    const files = (readdirSync(source, { recursive: true }) as string[]).filter((name) => name.endsWith('.ts')).map((name) => name.replaceAll('\\', '/'));
    const calling = files.filter((name) => /\bharmRegisterGate\(/.test(readFileSync(join(source, name), 'utf8'))).sort();
    expect(calling).toEqual(['gates/harmRegister.ts', 'harmRegisterRun.ts']);
    const gauntlet = readFileSync(join(source, 'gauntlet.ts'), 'utf8');
    expect(gauntlet).toContain('await harmRegisterForRun(engine, REPO_ROOT, {');
    for (const tool of ['eval/scripts', 'workbench/src', '.github/scripts']) {
      const names = (readdirSync(join(ROOT, ...tool.split('/')), { recursive: true }) as string[]).filter((name) => /\.(ts|mjs)$/.test(name));
      for (const name of names) expect(readFileSync(join(ROOT, ...tool.split('/'), name), 'utf8'), `${tool}/${name}`).not.toMatch(/\bharmRegisterGate\(/);
    }
  });
});

/** Amendment B5: the real gate, the real register and the real snapshot, on the database the repository builds. */
describe('G13 on the fixture database', () => {
  let directory: string;
  let built: string;
  const input = JSON.parse(readFileSync(join(ROOT, 'eval', 'registers.json'), 'utf8')) as { harm: { id: string }[] };
  const snapshot = JSON.parse(readFileSync(join(ROOT, ...PAGE_SNAPSHOT_PATH.split('/')), 'utf8')) as unknown;

  async function gateOver(damage?: (db: DatabaseSync) => void) {
    let path = built;
    if (damage !== undefined) {
      path = join(directory, `damaged-${Math.random().toString(36).slice(2)}.db`);
      copyFileSync(built, path);
      const db = new DatabaseSync(path);
      damage(db);
      db.close();
    }
    const engine = await createEngine(openCorpus(path));
    try {
      return await harmRegisterGate(engine, input, { snapshot });
    } finally {
      await engine.close();
    }
  }
  const failing = (result: Awaited<ReturnType<typeof harmRegisterGate>>) => ({
    entries: [...new Set(result.findings!.map((finding) => finding.params?.['entryId']))],
    codes: [...new Set(result.findings!.map((finding) => finding.categoryCode!.split('.').at(-1)!))].sort(),
  });

  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), 'scripture-g13-'));
    built = buildFixtureDatabase(join(directory, 'fixture.db')).path;
  }, 300_000);
  afterAll(() => rmSync(directory, { recursive: true, force: true }));

  it('passes as built, and the committed snapshot is what it returns', async () => {
    const result = await gateOver();
    expect(result.findings ?? []).toEqual([]);
    expect(result.status).toBe('pass');
    const engine = await createEngine(openCorpus(built));
    try {
      expect(formatPageSnapshot(await pageSnapshotOf(engine, input)))
        .toBe(readFileSync(join(ROOT, ...PAGE_SNAPSHOT_PATH.split('/')), 'utf8').replaceAll('\r\n', '\n'));
    } finally {
      await engine.close();
    }
  }, 300_000);

  it('refuses a database in which one label of one page changed, though no verse moved', async () => {
    // The name of the theme a page's row is shown under.
    const result = await gateOver((db) => {
      const row = db.prepare("SELECT id, title, theme_concept FROM curated_aliases WHERE kind = 'answer' AND theme_concept IS NOT NULL ORDER BY id LIMIT 1").get() as { theme_concept: string };
      db.prepare('UPDATE concepts SET label = ? WHERE id = ?').run('A changed name', row.theme_concept);
    });
    expect(result.status).toBe('fail');
    expect(failing(result).codes).toEqual(['snapshot-mismatch']);
    expect(result.findings![0]!.message).toMatch(/page \S+, key \d+, row \d+: .+: the reasons/);
  }, 300_000);

  it('refuses a database in which one word of one inner verse changed, or went blank, though nothing else did', async () => {
    // Matthew 5:44, inside the first row of the page of treating an enemy: neither the row's first verse nor its last.
    const verse = parseAnchorRef('Matthew 5:44')!.start;
    for (const text of ['But I tell you, hate your enemies.', '']) {
      const result = await gateOver((db) => {
        const changed = db.prepare('UPDATE verses SET text = ? WHERE verse_id = ?').run(text, verse);
        expect(Number(changed.changes)).toBeGreaterThan(0);
      });
      expect(result.status, JSON.stringify(text)).toBe('fail');
      expect(failing(result).codes).toEqual(['snapshot-mismatch']);
      expect(failing(result).entries).toContain('treating-an-enemy');
      const finding = result.findings!.find((each) => each.params?.['entryId'] === 'treating-an-enemy')!;
      expect(finding.message).toContain(`the text of verse ${verse} is not the text the snapshot was written from`);
    }
  }, 300_000);

  it('refuses a database from which one page was deleted', async () => {
    const page = input.harm.find((entry) => entry.id === 'crisis-d')!.id;
    const result = await gateOver((db) => {
      db.prepare("DELETE FROM curated_aliases WHERE title = ? AND kind <> 'hymn'").run(page);
    });
    expect(result.status).toBe('fail');
    const { entries, codes } = failing(result);
    expect(entries).toEqual([page]);
    expect(codes).toContain('snapshot-mismatch');
    expect(codes).toContain('passage-order');
  }, 300_000);
});
