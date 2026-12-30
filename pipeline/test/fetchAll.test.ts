/**
 * The whole fetch, with real zip archives and stubbed addresses: which address
 * a source comes from, and what is on disk afterwards (P01 rev 5, line 6.1).
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { fetchAll, fingerprintArchiveBytes } from '../scripts/fetchSources.js';
import type { SourceManifest } from '../src/provenance/manifest.js';

const LIVE = 'https://example.invalid/engwebp_vpl.zip';
const ARCHIVE = 'https://example.invalid/pinned.zip';
const sha = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex');

let scratch: string;
let sources: string;
beforeEach(() => { scratch = mkdtempSync(join(tmpdir(), 'fetch-')); sources = join(scratch, 'sources'); });
afterEach(() => rmSync(scratch, { recursive: true, force: true }));

/** A real archive holding these files; another `name` packs the same files as other bytes. */
function zip(name: string, files: Record<string, string>, level = '-6'): Buffer {
  const from = join(scratch, name);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(from, path)), { recursive: true });
    writeFileSync(join(from, path), text);
  }
  execFileSync('zip', ['-q', '-r', level, join(scratch, `${name}.zip`), '.'], { cwd: from });
  return readFileSync(join(scratch, `${name}.zip`));
}
const served = (script: Record<string, Buffer | number>): typeof fetch => (async (input: string | URL | Request) => {
  const answer = script[String(input)];
  if (answer === undefined) throw new Error('ECONNREFUSED');
  return typeof answer === 'number' ? new Response(null, { status: answer }) : new Response(new Uint8Array(answer));
}) as typeof fetch;

const TEXT = 'In the beginning '.repeat(50);
function pinnedAs(bytes: Buffer): SourceManifest {
  const manifest = {
    id: 'web', label: 'x', rightsClass: 'public_domain', licenseRecord: 'x', sourceUrl: LIVE, archiveUrl: ARCHIVE,
    sha256: sha(bytes), bytes: bytes.length, maxTier: 'public_distribution',
  } as const;
  return { ...manifest, contentSha256: fingerprintArchiveBytes(manifest, bytes)! };
}
const onDisk = () => readdirSync(join(sources, 'vpl')).sort();

// The fetch runs on Linux (the workflows) and macOS (the maintainer); a Windows runner has no `zip` to make these archives with.
describe.skipIf(process.platform === 'win32')('fetching a source pinned by its content', () => {
  it('takes the archive when the first address serves another edition, and keeps nothing of that edition', async () => {
    const pinned = zip('pinned', { 'web.txt': TEXT });
    const later = zip('later', { 'web.txt': `${TEXT} revised`, 'extra.txt': 'a file the pinned archive does not hold' });
    const report = await fetchAll([pinnedAs(pinned)], { sources, fetcher: served({ [LIVE]: later, [ARCHIVE]: pinned }) });
    expect(report).toMatchObject({ fetched: 1, cached: 0, failures: [] });
    expect(report.drift.join()).toContain(`${LIVE}: content mismatch`);
    expect(onDisk()).toEqual(['web.txt']);
    expect(readFileSync(join(sources, 'vpl', 'web.txt'), 'utf8')).toBe(TEXT);
    expect(sha(readFileSync(join(sources, 'engwebp_vpl.zip')))).toBe(sha(pinned));
  });

  it('takes the archive when the first address answers with a page and not an archive', async () => {
    const pinned = zip('pinned', { 'web.txt': TEXT });
    const report = await fetchAll([pinnedAs(pinned)], { sources, fetcher: served({ [LIVE]: Buffer.from('<html>moved</html>'), [ARCHIVE]: pinned }) });
    expect(report.failures).toEqual([]);
    expect(report.drift.join()).toContain('nothing that unpacks');
    expect(onDisk()).toEqual(['web.txt']);
  });

  it('takes the first address when it only packed the same files anew', async () => {
    const pinned = zip('pinned', { 'web.txt': TEXT });
    const repacked = zip('repacked', { 'web.txt': TEXT }, '-0');
    expect(sha(repacked)).not.toBe(sha(pinned));
    const said: string[] = [];
    const report = await fetchAll([pinnedAs(pinned)], { sources, fetcher: served({ [LIVE]: repacked, [ARCHIVE]: 500 }), say: (text) => said.push(text) });
    expect(report).toEqual({ fetched: 1, cached: 0, failures: [], drift: [] });
    expect(said.join('')).toContain('repacked upstream');
  });

  it('fails when no address has the pinned content, names each, and leaves a sound copy on disk as it was', async () => {
    const pinned = zip('pinned', { 'web.txt': TEXT });
    const manifest = pinnedAs(pinned);
    await fetchAll([manifest], { sources, fetcher: served({ [LIVE]: pinned }) });
    const later = zip('later', { 'web.txt': 'revised', 'extra.txt': 'more' });
    for (const [answers, first, second] of [
      [{ [LIVE]: later, [ARCHIVE]: later }, 'content mismatch', 'content mismatch'],
      [{ [LIVE]: later, [ARCHIVE]: 404 }, 'content mismatch', 'HTTP 404'],
      [{ [LIVE]: 503 }, 'HTTP 503', 'unreachable'],
    ] as const) {
      const report = await fetchAll([manifest], { sources, force: true, fetcher: served(answers) });
      expect(report).toMatchObject({ fetched: 0, drift: [] });
      expect(report.failures).toHaveLength(1);
      expect(report.failures[0]).toContain('web: no retrieval candidate');
      expect(report.failures[0]).toContain(`${LIVE}: ${first}`);
      expect(report.failures[0]).toContain(`${ARCHIVE}: ${second}`);
      expect(onDisk()).toEqual(['web.txt']);
      expect(readFileSync(join(sources, 'vpl', 'web.txt'), 'utf8')).toBe(TEXT);
    }
  });

  it('uses the copy on disk without asking an address, clearing files that are not in it', async () => {
    const pinned = zip('pinned', { 'web.txt': TEXT });
    const manifest = pinnedAs(pinned);
    await fetchAll([manifest], { sources, fetcher: served({ [LIVE]: pinned }) });
    writeFileSync(join(sources, 'vpl', 'left-over.txt'), 'from an archive that was refused');
    expect(await fetchAll([manifest], { sources, fetcher: served({}) })).toMatchObject({ fetched: 0, cached: 1, failures: [] });
    expect(onDisk()).toEqual(['web.txt']);
  });

  it('fetches again when the copy on disk is half a download', async () => {
    const pinned = zip('pinned', { 'web.txt': TEXT });
    mkdirSync(sources, { recursive: true });
    writeFileSync(join(sources, 'engwebp_vpl.zip'), pinned.subarray(0, 40));
    expect(await fetchAll([pinnedAs(pinned)], { sources, fetcher: served({ [LIVE]: pinned }) })).toMatchObject({ fetched: 1, failures: [] });
    expect(onDisk()).toEqual(['web.txt']);
  });
});

it('goes on to the next source after one that nothing can supply', async () => {
  const text = Buffer.from('plain text');
  const plain = (id: string, sourceUrl: string): SourceManifest => ({
    id, label: id, rightsClass: 'public_domain', licenseRecord: 'x', sourceUrl, sha256: sha(text), bytes: text.length, maxTier: 'public_distribution',
  });
  const report = await fetchAll([plain('gone', 'https://example.invalid/gone.txt'), plain('here', 'https://example.invalid/here.txt')], {
    sources, fetcher: served({ 'https://example.invalid/gone.txt': 404, 'https://example.invalid/here.txt': text }),
  });
  expect(report.fetched).toBe(1);
  expect(report.failures).toHaveLength(1);
  expect(existsSync(join(sources, 'gone.txt'))).toBe(false);
  expect(readFileSync(join(sources, 'here.txt'), 'utf8')).toBe('plain text');
});
