/** Gate G13 (`eval/registers.json`), proved over a seeded engine. */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { parseAnchorRef } from '../../pipeline/src/importers/ontologyImporter.js';
import { barredFor, harmRegisterGate, parseHarmRegister } from '../src/gates/harmRegister.js';
import { gateApplicability, pass } from '../src/gates/types.js';
import { GAUNTLET_GATE_ROSTER } from '../src/gauntletMachineReport.js';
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
  return { kind: 'passage', passage: { reference: ref, verses: [{ verseId: span.start }, { verseId: span.end }] } };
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
