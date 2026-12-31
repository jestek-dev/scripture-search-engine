/**
 * The whole fetch, with real zip archives and stubbed addresses: which address
 * a source comes from, and what is on disk afterwards (P01 rev 5, line 6.1).
 */

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32 } from 'node:zlib';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { askingAgain, fetchAll, fingerprintArchiveBytes } from '../scripts/fetchSources.js';
import { readVerified } from '../src/buildArtifact.js';
import { buildReads } from '../src/buildInputs.js';
import { EXPOSITION_SOURCES } from '../src/expositionSources.js';
import type { SourceManifest } from '../src/provenance/manifest.js';

const LIVE = 'https://example.invalid/engwebp_vpl.zip';
const ARCHIVE = 'https://example.invalid/pinned.zip';
const sha = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex');

let scratch: string;
let sources: string;
beforeEach(() => { scratch = mkdtempSync(join(tmpdir(), 'fetch-')); sources = join(scratch, 'sources'); });
afterEach(() => rmSync(scratch, { recursive: true, force: true }));

/**
 * A real archive holding these files, stored and not compressed, built here because our Windows
 * job has `unzip` but no `zip` (APPNOTE.TXT 4.3). `packed` is a date in it: the same files,
 * other bytes, as when a publisher packs them anew.
 */
function zip(files: Record<string, string>, packed = 0): Buffer {
  const locals: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  for (const [path, text] of Object.entries(files)) {
    const [name, data] = [Buffer.from(path), Buffer.from(text)];
    const shared = Buffer.alloc(26);
    shared.writeUInt16LE(20, 0);
    shared.writeUInt16LE(packed, 6);
    shared.writeUInt16LE(0x21, 8);
    shared.writeUInt32LE(crc32(data) >>> 0, 10);
    shared.writeUInt32LE(data.length, 14);
    shared.writeUInt32LE(data.length, 18);
    shared.writeUInt16LE(name.length, 22);
    const local = Buffer.concat([Buffer.from('PK\x03\x04'), shared, name, data]);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(offset, 10);
    directory.push(Buffer.concat([Buffer.from('PK\x01\x02'), Buffer.from([20, 0]), shared, tail, name]));
    locals.push(local);
    offset += local.length;
  }
  const central = Buffer.concat(directory);
  const end = Buffer.alloc(18);
  end.writeUInt16LE(directory.length, 4);
  end.writeUInt16LE(directory.length, 6);
  end.writeUInt32LE(central.length, 8);
  end.writeUInt32LE(offset, 12);
  return Buffer.concat([...locals, central, Buffer.from('PK\x05\x06'), end]);
}
/** Bytes, a status, or 'broken': an answer that stops midway. An address not named refuses the connection. */
const served = (script: Record<string, Buffer | number | 'broken'>): typeof fetch => (async (input: string | URL | Request) => {
  const answer = script[String(input)];
  if (answer === undefined) throw new Error('ECONNREFUSED');
  if (answer === 'broken') return new Response(new ReadableStream({ start: (stream) => stream.error(new TypeError('terminated')) }));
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

describe('fetching a source pinned by its content', () => {
  it('takes the archive when the first address serves another edition, and keeps nothing of that edition', async () => {
    const pinned = zip({ 'web.txt': TEXT });
    const later = zip({ 'web.txt': `${TEXT} revised`, 'extra.txt': 'a file the pinned archive does not hold' });
    const report = await fetchAll([pinnedAs(pinned)], { sources, fetcher: served({ [LIVE]: later, [ARCHIVE]: pinned }) });
    expect(report).toMatchObject({ fetched: 1, cached: 0, failures: [] });
    expect(report.drift.join()).toContain(`${LIVE}: content mismatch`);
    expect(onDisk()).toEqual(['web.txt']);
    expect(readFileSync(join(sources, 'vpl', 'web.txt'), 'utf8')).toBe(TEXT);
    expect(sha(readFileSync(join(sources, 'engwebp_vpl.zip')))).toBe(sha(pinned));
  });

  it('takes the archive when the first address answers with a page and not an archive', async () => {
    const pinned = zip({ 'web.txt': TEXT });
    const report = await fetchAll([pinnedAs(pinned)], { sources, fetcher: served({ [LIVE]: Buffer.from('<html>moved</html>'), [ARCHIVE]: pinned }) });
    expect(report.failures).toEqual([]);
    expect(report.drift.join()).toContain('nothing that unpacks');
    expect(onDisk()).toEqual(['web.txt']);
  });

  it('takes the archive when the first address breaks off midway', async () => {
    const pinned = zip({ 'web.txt': TEXT });
    const manifest = pinnedAs(pinned);
    const report = await fetchAll([manifest], { sources, fetcher: served({ [LIVE]: 'broken', [ARCHIVE]: pinned }) });
    expect(report).toMatchObject({ fetched: 1, failures: [] });
    expect(report.drift.join()).toContain(`${LIVE}: unreachable (terminated)`);
    const nothing = await fetchAll([manifest], { sources, force: true, fetcher: served({ [LIVE]: 'broken', [ARCHIVE]: 'broken' }) });
    expect(nothing.failures[0]).toContain(`${ARCHIVE}: unreachable (terminated)`);
  });

  it('takes the first address when it only packed the same files anew', async () => {
    const pinned = zip({ 'web.txt': TEXT });
    const repacked = zip({ 'web.txt': TEXT }, 77);
    expect(sha(repacked)).not.toBe(sha(pinned));
    const said: string[] = [];
    const report = await fetchAll([pinnedAs(pinned)], { sources, fetcher: served({ [LIVE]: repacked, [ARCHIVE]: 500 }), say: (text) => said.push(text) });
    expect(report).toEqual({ fetched: 1, cached: 0, failures: [], lost: [], drift: [] });
    expect(said.join('')).toContain('repacked upstream');
  });

  it('fails when no address has the pinned content, names each, and leaves a sound copy on disk as it was', async () => {
    const pinned = zip({ 'web.txt': TEXT });
    const manifest = pinnedAs(pinned);
    await fetchAll([manifest], { sources, fetcher: served({ [LIVE]: pinned }) });
    const later = zip({ 'web.txt': 'revised', 'extra.txt': 'more' });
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
    const pinned = zip({ 'web.txt': TEXT });
    const manifest = pinnedAs(pinned);
    await fetchAll([manifest], { sources, fetcher: served({ [LIVE]: pinned }) });
    writeFileSync(join(sources, 'vpl', 'left-over.txt'), 'from an archive that was refused');
    expect(await fetchAll([manifest], { sources, fetcher: served({}) })).toMatchObject({ fetched: 0, cached: 1, failures: [] });
    expect(onDisk()).toEqual(['web.txt']);
  });

  it('fetches again when the copy on disk is half a download', async () => {
    const pinned = zip({ 'web.txt': TEXT });
    mkdirSync(sources, { recursive: true });
    writeFileSync(join(sources, 'engwebp_vpl.zip'), pinned.subarray(0, 40));
    expect(await fetchAll([pinnedAs(pinned)], { sources, fetcher: served({ [LIVE]: pinned }) })).toMatchObject({ fetched: 1, failures: [] });
    expect(onDisk()).toEqual(['web.txt']);
  });
});

it('keeps of a SWORD module its data files alone, whatever else its archive holds', async () => {
  const [ot, nt] = ['modules/comments/zcom/clarke/ot.bzs', 'modules/comments/zcom/clarke/nt.bzs'];
  const bytes = zip({ 'mods.d/clarke.conf': '[Clarke]', [ot]: 'old', [nt]: 'new' });
  const manifest = {
    id: 'clarke', label: 'x', rightsClass: 'public_domain', licenseRecord: 'x', sourceUrl: LIVE, sha256: sha(bytes), bytes: bytes.length, maxTier: 'public_distribution',
  } as const;
  const contentSha256 = fingerprintArchiveBytes(manifest, bytes)!;
  // The configuration file is not part of the source, so an archive that changed only that is the same one.
  const repacked = zip({ 'mods.d/clarke.conf': '[Clarke] revised', [ot]: 'old', [nt]: 'new' });
  expect(await fetchAll([{ ...manifest, contentSha256 }], { sources, fetcher: served({ [LIVE]: repacked }) })).toMatchObject({ fetched: 1, failures: [] });
  expect(readdirSync(join(sources, 'clarke')).sort()).toEqual(['nt.bzs', 'ot.bzs']);
});

it('leaves the other sources where they are when an archive unpacks among them', async () => {
  const bytes = zip({ 'topic-votes.txt': 'votes' });
  mkdirSync(join(sources, 'vpl'), { recursive: true });
  writeFileSync(join(sources, 'vpl', 'web.txt'), TEXT);
  const report = await fetchAll([{
    id: 'openbible-topics', label: 'x', rightsClass: 'cc_by', licenseRecord: 'x', sourceUrl: 'https://example.invalid/topic-votes.zip', sha256: sha(bytes), bytes: bytes.length, maxTier: 'public_distribution',
  }], { sources, fetcher: served({ 'https://example.invalid/topic-votes.zip': bytes }) });
  expect(report.failures).toEqual([]);
  expect(readFileSync(join(sources, 'topic-votes.txt'), 'utf8')).toBe('votes');
  expect(readFileSync(join(sources, 'vpl', 'web.txt'), 'utf8')).toBe(TEXT);
});

it('ends the command with an error, naming the source, when one is missing, and without one when all are there', () => {
  // The command itself, in a small tree of its own whose only address is a closed port.
  const pipeline = fileURLToPath(new URL('..', import.meta.url));
  for (const part of ['scripts/fetchSources.ts', 'src']) cpSync(join(pipeline, part), join(scratch, part), { recursive: true });
  writeFileSync(join(scratch, 'package.json'), '{"type":"module"}');
  mkdirSync(join(scratch, 'manifests'));
  const text = Buffer.from('plain text');
  writeFileSync(join(scratch, 'manifests', 'here.json'), JSON.stringify({ id: 'here', sourceUrl: 'http://127.0.0.1:1/here.txt', sha256: sha(text) }));
  symlinkSync(fileURLToPath(new URL('../../node_modules', import.meta.url)), join(scratch, 'node_modules'), 'junction');
  const run = () => spawnSync('node', ['--import', 'tsx', 'scripts/fetchSources.ts'], { cwd: scratch, encoding: 'utf8' });
  const missing = run();
  expect(missing.stderr).toContain('1 source(s) failed:\n  here: no retrieval candidate');
  expect(missing.stderr).toContain('http://127.0.0.1:1/here.txt: unreachable');
  expect(missing.status).toBe(1);
  mkdirSync(sources, { recursive: true });
  writeFileSync(join(sources, 'here.txt'), text);
  const present = run();
  expect(present.stdout).toContain('0 fetched, 1 already present');
  expect(present.status).toBe(0);
}, 30_000); // It asks the closed port three times.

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

describe('a source its manifest records as removed upstream', () => {
  const GONE = 'https://example.invalid/gone.txt';
  const text = Buffer.from('plain text');
  const removed = { lastChecked: '2026-12-29', record: 'The repository is gone.' };
  const source = (over: Partial<SourceManifest> = {}): SourceManifest => ({
    id: 'gone', label: 'gone', rightsClass: 'public_domain', licenseRecord: 'x', sourceUrl: GONE,
    sha256: sha(text), bytes: text.length, maxTier: 'public_distribution', upstreamRemoved: removed, ...over,
  });

  it('is reported and does not fail the fetch when the build does not read it', async () => {
    const report = await fetchAll([source()], { sources, fetcher: served({ [GONE]: 404 }) });
    expect(report.failures).toEqual([]);
    expect(report.lost).toHaveLength(1);
    for (const part of ['gone', '2026-12-29', 'The repository is gone.', `${GONE}: HTTP 404`]) expect(report.lost[0]).toContain(part);
    expect(existsSync(join(sources, 'gone.txt'))).toBe(false);
  });

  it('still fails the fetch when the build reads it', async () => {
    const report = await fetchAll([source({ id: 'openbible-sections' })], { sources, fetcher: served({ [GONE]: 404 }) });
    expect(report.lost).toEqual([]);
    expect(report.failures).toHaveLength(1);
  });

  it('is taken when it is there again, and only as the bytes that were pinned', async () => {
    const other = await fetchAll([source()], { sources, fetcher: served({ [GONE]: Buffer.from('other text') }) });
    expect(other).toMatchObject({ fetched: 0, failures: [] });
    expect(other.lost).toHaveLength(1);
    expect(existsSync(join(sources, 'gone.txt'))).toBe(false);
    const back = await fetchAll([source()], { sources, fetcher: served({ [GONE]: text }) });
    expect(back).toMatchObject({ fetched: 1, failures: [], lost: [] });
  });

  it('is Torrey alone today, and the build reads no such source', () => {
    const directory = fileURLToPath(new URL('../manifests/', import.meta.url));
    const marked = readdirSync(directory).filter((name) => name.endsWith('.json'))
      .map((name) => JSON.parse(readFileSync(join(directory, name), 'utf8')) as SourceManifest)
      .filter((manifest) => manifest.upstreamRemoved);
    expect(marked.map((manifest) => manifest.id)).toEqual(['torrey']);
    expect(marked.filter((manifest) => buildReads(manifest.id))).toEqual([]);
  });
  it('cannot be a source the build opens: each of those is listed as a build input, and an unlisted one is refused', () => {
    const build = readFileSync(fileURLToPath(new URL('../src/buildArtifact.ts', import.meta.url)), 'utf8');
    const opened = [...build.matchAll(/readVerified\(manifests, (?:'([^']+)'|(spec\.id))/g)];
    // Every call is one of the two forms, or this test no longer sees them all.
    expect(opened).toHaveLength(build.match(/readVerified\(/g)!.length - 1);
    expect(opened.filter((call) => call[2])).toHaveLength(1);
    const ids = [...opened.flatMap((call) => call[1] ?? []), ...EXPOSITION_SOURCES.map((spec) => spec.id)];
    expect(ids).toEqual(expect.arrayContaining(['web', 'tsk-text']));
    expect(ids.filter((id) => !buildReads(id))).toEqual([]);
    expect(() => readVerified({ sources: [source({ id: 'torrey' })] }, 'torrey', 'topics.jsonl')).toThrow('not listed in buildInputs.ts');
  });
});

describe('asking again', () => {
  const URL_ = 'https://example.invalid/a.txt';
  const asks = (...answers: (Buffer | number | 'broken' | 'refused')[]) => {
    const seen = { count: 0 };
    const fetcher = ((input: string | URL | Request) => {
      const answer = answers[seen.count++]!;
      return served(answer === 'refused' ? {} : { [String(input)]: answer })(input);
    }) as typeof fetch;
    return { seen, fetcher: askingAgain(fetcher, [0, 0]) };
  };

  it('gets the file after a refused connection and one that breaks off midway', async () => {
    const { seen, fetcher } = asks('refused', 'broken', Buffer.from('text'));
    expect(await (await fetcher(URL_)).text()).toBe('text');
    expect(seen.count).toBe(3);
  });

  it('gives up after three tries, with the last reason', async () => {
    const { seen, fetcher } = asks('refused', 'refused', 'refused', Buffer.from('text'));
    await expect(fetcher(URL_)).rejects.toThrow('ECONNREFUSED');
    expect(seen.count).toBe(3);
  });

  it('takes an answer at its word: a status, or bytes that are not the pinned ones', async () => {
    const status = asks(404, Buffer.from('text'));
    expect((await status.fetcher(URL_)).status).toBe(404);
    expect(status.seen.count).toBe(1);
    const other = asks(Buffer.from('other'), Buffer.from('text'));
    const pinned = { id: 'a', label: 'a', rightsClass: 'public_domain', licenseRecord: 'x', sourceUrl: URL_, sha256: sha(Buffer.from('text')), bytes: 4, maxTier: 'public_distribution' } as const;
    expect((await fetchAll([pinned], { sources, fetcher: other.fetcher })).failures).toHaveLength(1);
    expect(other.seen.count).toBe(1);
  });
});
