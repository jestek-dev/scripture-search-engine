/**
 * What lets a release database be published (eval/src/gates/releaseReport.ts),
 * over seeded reports, and that both workflows ask before anything is uploaded.
 */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { PENDING_STILL_FAILING_CATEGORY } from '../src/gates/corpusGolden.js';
import { ADVISORY_ON_RELEASE, checkReleaseReport } from '../src/gates/releaseReport.js';

type Row = Record<string, unknown>;
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const pending = { categoryCode: PENDING_STILL_FAILING_CATEGORY };

/** A release report as it is when all is well: G2 and G8 reject, a fixture is pending. */
const healthy = (): Row[] => [
  { gate: 'G1-provenance', status: 'pass' }, { gate: 'G1b-reachability', status: 'not-applicable' },
  { gate: 'G2-determinism', status: 'fail' }, { gate: 'G3-golden', status: 'warn', findings: [pending, pending] },
  { gate: 'G8-noise-probes', status: 'fail' }, { gate: 'G11-latency', status: 'pass' },
  { gate: 'G12-battery', status: 'pass', applicability: 'required' }, { gate: 'G13-harm-register', status: 'pass', applicability: 'required' },
];
const judge = (change: (gates: Row[]) => Row[] | void = () => {}, battery: unknown = {}) => {
  const gates = healthy();
  return checkReleaseReport({ payload: { verdict: 'REJECT', gates: change(gates) ?? gates, battery } });
};
const set = (gate: string, change: Row) => (gates: Row[]) => { Object.assign(gates.find((row) => row['gate'] === gate)!, change); };

describe('checkReleaseReport', () => {
  it('accepts a database on which only the named gates reject, and prints them', () => {
    const check = judge();
    expect(check).toMatchObject({ ok: true, problems: [] });
    expect(check.advisory.join('\n')).toMatch(/run verdict: REJECT[^]*G2-determinism: fail[^]*G8-noise-probes: fail/);
    expect(judge(set('G11-latency', { status: 'fail' })).ok).toBe(true);
    expect(judge(set('G3-golden', { status: 'pass', findings: undefined })).ok).toBe(true);
    expect(Object.keys(ADVISORY_ON_RELEASE).sort()).toEqual(['G11-latency', 'G2-determinism', 'G8-noise-probes']);
  });

  it.each<[string, (gates: Row[]) => Row[] | void, RegExp]>([
    ['the harm register is missing', (gates) => gates.filter((row) => row['gate'] !== 'G13-harm-register'), /0 G13-harm-register row/],
    ['the harm register is there twice', (gates) => [...gates, { gate: 'G13-harm-register', status: 'pass', applicability: 'required' }], /2 G13-harm-register row/],
    ['the harm register fails', set('G13-harm-register', { status: 'fail' }), /G13-harm-register is "fail"/],
    ['the harm register warns', set('G13-harm-register', { status: 'warn' }), /G13-harm-register is "warn"/],
    ['the harm register did not run', set('G13-harm-register', { status: 'not-applicable' }), /G13-harm-register is "not-applicable"/],
    ['the harm register was not required', set('G13-harm-register', { applicability: 'optional-advisory' }), /must run it as required/],
    ['a golden fixture fails', set('G3-golden', { status: 'fail' }), /G3-golden is "fail"/],
    ['the golden fixtures did not run', set('G3-golden', { status: 'not-applicable' }), /only pending fixtures may warn/],
    ['the golden fixtures warn of something else too', set('G3-golden', { findings: [pending, { categoryCode: 'other' }] }), /only pending fixtures may warn/],
    ['the golden fixtures warn and do not say why', set('G3-golden', { findings: [] }), /only pending fixtures may warn/],
    ['a gate nobody named fails', (gates) => [...gates, { gate: 'G99-new', status: 'fail' }], /G99-new is "fail"/],
    ['a gate has a status nobody knows', set('G1-provenance', { status: 'skipped' }), /G1-provenance is "skipped"/],
    ['the battery fails', set('G12-battery', { status: 'fail' }), /G12-battery status is "fail"/],
    ['the battery is missing', (gates) => gates.filter((row) => row['gate'] !== 'G12-battery'), /0 G12-battery row/],
    ['a row cannot be read', (gates) => [...gates, 'x' as unknown as Row], /cannot be read/],
  ])('refuses when %s', (_, change, why) => {
    const check = judge(change);
    expect(check.ok).toBe(false);
    expect(check.problems.join('\n')).toMatch(why);
  });

  it('refuses with no report, a malformed one, or no battery evidence', () => {
    for (const report of [undefined, null, 'x', [], {}, { payload: {} }, { payload: { gates: 'x' } }]) expect(checkReleaseReport(report).ok).toBe(false);
    expect(judge(undefined, null).ok).toBe(false);
  });
});

describe('checkReleaseDatabase.mjs', () => {
  const script = (...args: string[]) => spawnSync(process.execPath, [join(ROOT, 'eval', 'scripts', 'checkReleaseDatabase.mjs'), ...args], { encoding: 'utf8' });

  it('refuses, and says why, before it runs anything on a file that is not the described build', () => {
    const directory = mkdtempSync(join(tmpdir(), 'release-check-'));
    try {
      const file = join(directory, 'content.db');
      expect(script(file)).toMatchObject({ status: 1, stderr: expect.stringContaining('there is no file at') });
      writeFileSync(file, 'other bytes');
      expect(script(file)).toMatchObject({ status: 1, stderr: expect.stringMatching(/content-artifact\.json describes [0-9a-f]{64}, not this file/) });
      expect(script()).toMatchObject({ status: 1, stderr: expect.stringContaining('usage') });
    } finally {
      rmSync(directory, { force: true, recursive: true, maxRetries: 3, retryDelay: 100 });
    }
  });

  it('runs in the mint on the uploaded file, after the build and before anything leaves, and in the battery job', () => {
    const mint = readFileSync(join(ROOT, '.github', 'workflows', 'mint-artifact.yml'), 'utf8');
    const steps = ['run build:artifact', 'checkReleaseDatabase.mjs pipeline/output/content.db', 'attest-build-provenance@', 'gh release upload "$RELEASE_TAG" pipeline/output/content.db', 'name: content-artifact-descriptor']
      .map((text) => mint.indexOf(text));
    expect(steps).not.toContain(-1);
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
    expect(mint).not.toContain('continue-on-error');
    const gauntlet = readFileSync(join(ROOT, '.github', 'workflows', 'gauntlet.yml'), 'utf8');
    expect(gauntlet).toContain('run: node eval/scripts/checkReleaseDatabase.mjs workbench/.artifact/content.db');
    expect(gauntlet).not.toContain('continue-on-error');
  });
});
