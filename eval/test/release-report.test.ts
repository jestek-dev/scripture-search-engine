/**
 * What lets a release database be published (eval/src/gates/releaseReport.ts),
 * over seeded reports, and that both workflows ask before anything is uploaded.
 */

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { parse as parseYaml } from 'yaml';

import { PENDING_STILL_FAILING_CATEGORY } from '../src/gates/corpusGolden.js';
import { GAUNTLET_GATE_ROSTER } from '../src/gauntletMachineReport.js';
import { ADVISORY_ON_RELEASE, checkReleaseReport } from '../src/gates/releaseReport.js';

type Row = Record<string, unknown>;
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const pending = { categoryCode: PENDING_STILL_FAILING_CATEGORY };

/** A release report as it is when all is well: G2 and G8 reject, a fixture is pending. */
const healthy = (): Row[] => [
  { gate: 'G1-provenance', status: 'pass' }, { gate: 'G1b-reachability', status: 'not-applicable', applicability: 'optional-advisory' },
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
    ['the golden fixtures did not run', set('G3-golden', { status: 'not-applicable' }), /G3-golden is "not-applicable"/],
    ['the harm register is optional and did not run', set('G13-harm-register', { status: 'not-applicable', applicability: 'optional-advisory' }), /G13-harm-register is "not-applicable"/],
    ['a required gate did not run', set('G1-provenance', { status: 'not-applicable', applicability: 'required' }), /G1-provenance is "not-applicable"/],
    ['a new gate did not run', (gates) => [...gates, { gate: 'G99-new', status: 'not-applicable' }], /G99-new is "not-applicable"/],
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

describe('checkReleaseReport with a roster', () => {
  it('refuses a report that lacks a gate, an advisory one too', () => {
    const report = { payload: { verdict: 'REJECT', gates: healthy(), battery: {} } };
    expect(checkReleaseReport(report, healthy().map((row) => String(row['gate']))).ok).toBe(true);
    expect(checkReleaseReport(report, ['G3-golden', 'G7-correlation']).problems).toEqual(['report holds no G7-correlation row']);
  });
});

describe('batteryJobCheck.ts release, the command that decides a mint', () => {
  const every = (): Row[] => {
    const known = new Map(healthy().map((row) => [row['gate'], row]));
    return GAUNTLET_GATE_ROSTER.map(({ id }) => known.get(id) ?? { gate: id, status: 'pass', applicability: 'required' });
  };
  it.each<[string, (gates: Row[]) => Row[] | void, number, RegExp]>([
    ['every gate is there and well', () => {}, 0, /checker green/],
    ['the harm register fails', set('G13-harm-register', { status: 'fail' }), 1, /G13-harm-register is "fail"/],
    ['a gate of the roster has no row', (gates) => gates.filter((row) => row['gate'] !== 'G7-correlation'), 1, /report holds no G7-correlation row/],
  ])('when %s', (_, change, status, says) => {
    const folder = mkdtempSync(join(tmpdir(), 'release-command-'));
    try {
      const gates = every();
      writeFileSync(join(folder, 'report.json'), JSON.stringify({ payload: { verdict: 'REJECT', gates: change(gates) ?? gates, battery: {} } }));
      const run = spawnSync(process.execPath, [join(ROOT, 'node_modules/tsx/dist/cli.mjs'), 'src/batteryJobCheck.ts', 'release', join(folder, 'report.json')], { cwd: join(ROOT, 'eval'), encoding: 'utf8' });
      expect(run.stdout + run.stderr).toMatch(says);
      expect(run.status).toBe(status);
    } finally {
      rmSync(folder, { force: true, recursive: true, maxRetries: 3, retryDelay: 100 });
    }
  });
});

describe('checkReleaseDatabase.mjs', () => {
  const DB = 'content.db';
  const TARGET = join('workbench', '.artifact', 'content.db');
  const REPORT = join('eval', '.runs', 'battery-report.json');
  const sha256 = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');
  let root: string;
  let checkReleaseDatabase: (path: string | undefined, root: string, run: (...args: string[]) => object) => string;
  beforeAll(async () => { ({ checkReleaseDatabase } = await import(pathToFileURL(join(ROOT, 'eval', 'scripts', 'checkReleaseDatabase.mjs')).href)); });
  beforeEach(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), 'release-check-')));
    for (const name of ['artifacts', join('eval', '.runs')]) mkdirSync(join(root, name), { recursive: true });
    writeFileSync(join(root, DB), 'the bytes of a release');
    writeFileSync(join(root, 'artifacts', 'content-artifact.json'), JSON.stringify({ databaseSha256: sha256(join(root, DB)) }));
  });
  afterEach(() => { rmSync(root, { force: true, recursive: true, maxRetries: 3, retryDelay: 100 }); });

  /** The script with a stand-in gauntlet that writes `report` and the real rules of the checker. */
  const judged = (change: { gates?: (gates: Row[]) => Row[] | void; target?: object; report?: boolean; gauntlet?: object; meanwhile?: () => void } = {}) => {
    const calls: string[][] = [];
    const accepted = checkReleaseDatabase(join(root, DB), root, (...args) => {
      calls.push(args);
      if (args[0] === 'src/gauntlet.ts') {
        const gates = healthy();
        const target = { kind: 'release', database: { sha256: sha256(join(root, TARGET)) }, ...change.target };
        if (change.report !== false) {
          writeFileSync(join(root, REPORT), JSON.stringify({ identity: { target }, payload: { verdict: 'REJECT', gates: change.gates?.(gates) ?? gates, battery: {} } }));
        }
        change.meanwhile?.();
        return { status: 1, signal: null, ...change.gauntlet };
      }
      const report = existsSync(join(root, REPORT)) ? JSON.parse(readFileSync(join(root, REPORT), 'utf8')) : undefined;
      return { status: checkReleaseReport(report).ok ? 0 : 1, signal: null };
    });
    return { accepted, calls };
  };

  it('accepts a good database although the gauntlet exits 1, and asks for the whole roster', () => {
    const { accepted, calls } = judged();
    expect(accepted).toBe(sha256(join(root, DB)));
    expect(calls).toEqual([
      ['src/gauntlet.ts', '--json', 'eval/.runs/battery-report.json', '--release-database', 'workbench/.artifact/content.db'],
      ['src/batteryJobCheck.ts', 'release', 'eval/.runs/battery-report.json'],
    ]);
    expect(readFileSync(join(root, TARGET), 'utf8')).toBe('the bytes of a release');
  });

  it.each<[string, Parameters<typeof judged>[0], RegExp]>([
    ['the harm register fails', { gates: set('G13-harm-register', { status: 'fail' }) }, /checker is red/],
    ['the gauntlet was killed', { gauntlet: { status: null, signal: 'SIGKILL' } }, /did not finish: SIGKILL/],
    ['the gauntlet could not start', { gauntlet: { error: new Error('ENOENT') } }, /did not finish: .*ENOENT/],
    ['the report is about another kind of target', { target: { kind: 'fixture' } }, /not about a release database/],
    ['the report judged other bytes', { target: { database: { sha256: 'f'.repeat(64) } } }, /the report judged ffff/],
    ['the file changed while it was judged', { meanwhile: () => writeFileSync(join(root, DB), 'others') }, /and the file is now/],
  ])('refuses when %s', (_, change, why) => {
    expect(() => judged(change)).toThrow(why);
  });

  it('never goes by an older report', () => {
    judged();
    expect(existsSync(join(root, REPORT))).toBe(true);
    expect(() => judged({ report: false })).toThrow(/checker is red/);
  });

  it('replaces a link at the accepted place, and leaves the file behind it alone', () => {
    const other = join(root, 'other.db');
    writeFileSync(other, 'somebody else');
    mkdirSync(join(root, 'workbench', '.artifact'), { recursive: true });
    try { symlinkSync(other, join(root, TARGET)); } catch { return; } // Windows without the right to make links
    judged();
    expect(readFileSync(other, 'utf8')).toBe('somebody else');
    // The file named by its link is judged as itself.
    rmSync(join(root, TARGET)); symlinkSync(join(root, DB), join(root, TARGET));
    expect(() => checkReleaseDatabase(join(root, TARGET), root, () => ({ status: 1, signal: null }))).toThrow(/checker is red/);
    expect(lstatSync(join(root, TARGET)).isSymbolicLink()).toBe(false);
    expect(readFileSync(join(root, DB), 'utf8')).toBe('the bytes of a release');
  });

  it('as a command, exits 1 and says why', () => {
    const script = (...args: string[]) => spawnSync(process.execPath, [join(ROOT, 'eval', 'scripts', 'checkReleaseDatabase.mjs'), ...args], { encoding: 'utf8' });
    expect(script(join(root, 'none.db'))).toMatchObject({ status: 1, stderr: expect.stringContaining('::error::release database refused: there is no file at') });
    expect(script(join(root, DB))).toMatchObject({ status: 1, stderr: expect.stringMatching(/content-artifact\.json describes [0-9a-f]{64}, not this file/) });
    expect(script()).toMatchObject({ status: 1, stderr: expect.stringContaining('usage') });
  });
});

describe('the workflows', () => {
  type Step = Record<string, unknown>;
  /** The steps of a job that nothing on the job itself can skip or excuse. */
  const steps = (file: string, name: string): Step[] => {
    const job = parseYaml(readFileSync(join(ROOT, '.github', 'workflows', file), 'utf8')).jobs[name];
    for (const key of ['if', 'continue-on-error']) expect(Object.keys(job)).not.toContain(key);
    return job.steps;
  };

  it('mint: judges the very file it uploads, after the build and before anything leaves', () => {
    const mint = steps('mint-artifact.yml', 'mint');
    const place = (test: (step: Step) => boolean) => { const found = mint.findIndex(test); expect(found).toBeGreaterThan(-1); return found; };
    const check = place((step) => step['run'] === 'node eval/scripts/checkReleaseDatabase.mjs pipeline/output/content.db');
    // Nothing on the step can skip it or let it fail: no `if`, no `continue-on-error`.
    expect(Object.keys(mint[check]!).sort()).toEqual(['name', 'run']);
    expect(check).toBe(place((step) => String(step['run']).includes('npm run build:artifact')) + 1);
    const leaves = mint.flatMap((step, index) => (/attest-build-provenance|upload-artifact|gh release/.test(`${step['uses']} ${step['run']}`) ? [index] : []));
    expect(leaves.length).toBe(3);
    expect(Math.min(...leaves)).toBeGreaterThan(check);
    for (const step of mint.slice(check)) expect(Object.keys(step)).not.toContain('if');
    expect(mint[leaves[1]!]!['run']).toContain('gh release upload "$RELEASE_TAG" pipeline/output/content.db');
  });

  it('battery job: the same script on the downloaded build', () => {
    const [check, ...more] = steps('gauntlet.yml', 'battery').filter((step) => String(step['run']).includes('checkReleaseDatabase'));
    expect(more).toEqual([]);
    expect(check).toEqual({ name: expect.any(String), run: 'node eval/scripts/checkReleaseDatabase.mjs workbench/.artifact/content.db' });
  });
});
