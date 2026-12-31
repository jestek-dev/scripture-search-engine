/**
 * Fetches every pinned source into pipeline/sources/, verifying checksums.
 *
 * This is what makes the artifact REPRODUCIBLE by someone who is not me. Until
 * now the full build ran only on a machine where the corpora happened to
 * already be sitting on disk, which is indistinguishable from not being
 * reproducible at all — and is exactly the failure the WEB manifest had, where
 * a checksum pointed at a file nobody could re-obtain.
 *
 * Every download is verified against its manifest BEFORE it is unpacked, and a
 * mismatch stops the run. A source whose bytes differ from its rights record
 * is not the source that record describes, and re-admitting it is a reviewed
 * decision rather than something a build script gets to make.
 *
 * One kind of source does not stop the run: one whose manifest records that
 * upstream removed it, and that the build does not read. It is still tried, and
 * reported when it is not there.
 *
 * Usage:
 *   npx tsx scripts/fetchSources.ts           # fetch what is missing
 *   npx tsx scripts/fetchSources.ts --force   # re-fetch everything
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildReads } from '../src/buildInputs.js';
import { EXPOSITION_SOURCES } from '../src/expositionSources.js';
import { fingerprintDirectory } from '../src/provenance/contentFingerprint.js';
import { retrievalUrls, type SourceManifest } from '../src/provenance/manifest.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const SOURCES = join(ROOT, 'sources');

/**
 * How each archive is unpacked, keyed by manifest id.
 *
 * Written out rather than inferred from the archive's contents. Inference
 * would be one surprising zip away from silently putting a file where nothing
 * looks for it, and the build's error would then be "source missing" pointing
 * at the wrong cause.
 */
type Unpack =
  | { kind: 'plain' }
  | { kind: 'zip-flat'; into?: string }
  | { kind: 'sword-module'; into: string };

const UNPACK: Readonly<Record<string, Unpack>> = {
  web: { kind: 'zip-flat', into: 'vpl' },
  'openbible-topics': { kind: 'zip-flat' },
  'openbible-xrefs': { kind: 'zip-flat' },
  // A bare .txt — no archive to unpack (P5.6/CO-3 pericope capability).
  'openbible-sections': { kind: 'plain' },
  // TSK phrase re-mining (P6.3/B3): a SWORD zcom module like the expositor
  // archives, but registered here explicitly because it is not an
  // exposition source — its payload is reference structure, not prose.
  'tsk-text': { kind: 'sword-module', into: 'tsk' },
  // TVTMS versification witness (P6.4/B5 S1): a bare tab-separated .txt.
  // Fetched only to (re)generate the committed distillate
  // (src/versification/tvtms.ts) — builds never read the raw file.
  'stepbible-tvtms': { kind: 'plain' },
  ...Object.fromEntries(
    EXPOSITION_SOURCES.filter((spec) => spec.strategy === 'sword-zcom').map((spec) => [
      spec.id,
      { kind: 'sword-module', into: spec.file } as Unpack,
    ]),
  ),
};

export const SWORD_ARCHIVE_GLOB = 'modules/comments/*/*/*';

/**
 * Filename to save the download as.
 *
 * The REGISTRY's filename wins over the URL's last segment wherever a source
 * declares one, because that is the name the build looks for. Gutenberg serves
 * Maclaren as `pg7925.txt` and the Archive serves Treasury volumes with a
 * `_djvu` suffix; saving under those names left the build unable to find
 * sources it had just successfully downloaded — and it failed by silently
 * producing 20,000 fewer terms rather than by complaining, because a missing
 * optional source is indistinguishable from one that was never registered.
 */
function fileNameFor(manifest: SourceManifest): string {
  const spec = EXPOSITION_SOURCES.find((candidate) => candidate.id === manifest.id);
  if (spec) {
    // SWORD archives are saved as `<registry file>.zip`, which is what
    // buildArtifact checksums. The URL's own basename is capitalised
    // (`Clarke.zip`) while the registry entry is not (`clarke`), and on a
    // case-insensitive filesystem those are the same file — so this worked on
    // macOS and failed on Linux CI with "missing source clarke.zip" while
    // Clarke.zip sat right there.
    return spec.strategy === 'sword-zcom' ? `${spec.file}.zip` : spec.file;
  }
  // TVTMS's upstream basename is a 130-character percent-encoded sentence;
  // saved under the manifest id so generateTvtmsDistillate.ts (and a human)
  // can find it.
  if (manifest.id === 'stepbible-tvtms') return 'stepbible-tvtms.txt';
  const last = manifest.sourceUrl.split('/').pop() ?? manifest.id;
  return last.includes('.') ? last : `${manifest.id}.bin`;
}

/**
 * Unpacks an archive where the build reads it. A directory that belongs to one
 * source is emptied first: a file left by an earlier archive would otherwise
 * stay in the source as if the pinned archive held it.
 */
function unpack(manifest: SourceManifest, archivePath: string, sources: string): void {
  const rule = UNPACK[manifest.id] ?? { kind: 'plain' };
  if (rule.kind === 'plain') return;

  const target = rule.into ? join(sources, rule.into) : sources;
  if (rule.into) rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });

  if (rule.kind === 'zip-flat') {
    execFileSync('unzip', ['-o', '-q', archivePath, '-d', target]);
    return;
  }

  // SWORD modules nest their data under modules/comments/<driver>/<name>/.
  // Flattened with -j so the loader finds ot.* and nt.* directly, which keeps
  // the loader ignorant of a layout that varies between modules.
  execFileSync('unzip', [
    '-o',
    '-q',
    '-j',
    archivePath,
    SWORD_ARCHIVE_GLOB,
    '-d',
    target,
  ]);
}

/**
 * Unpacks a downloaded archive into a throwaway directory and fingerprints
 * its CONTENT, by the same unpack rules. The fetch and the drift check
 * (checkSourceDrift.ts) both judge an archive with it, so they can never
 * disagree about what a source's payload is, and an archive that is refused
 * leaves nothing behind for the next one's fingerprint.
 *
 * This is what lets a repack-without-change report `repacked` instead of
 * `DRIFTED`: CrossWire regenerates zips whose files are byte-identical, and a
 * sentinel that fires on a repack teaches people to update checksums without
 * reading them — worse than no sentinel at all.
 */
export function fingerprintArchiveBytes(manifest: SourceManifest, bytes: Buffer): string | null {
  const rule = UNPACK[manifest.id];
  if (!rule || rule.kind === 'plain') return null;

  // Canonicalized at creation (team memory: windows-ci-tmpdir-gotcha) so any
  // downstream realpath comparison sees the same path we created.
  const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'source-drift-')));
  try {
    const archivePath = join(scratch, 'archive.zip');
    writeFileSync(archivePath, bytes);
    const content = join(scratch, 'content');
    mkdirSync(content);
    if (rule.kind === 'zip-flat') {
      execFileSync('unzip', ['-o', '-q', archivePath, '-d', content]);
    } else {
      execFileSync('unzip', ['-o', '-q', '-j', archivePath, SWORD_ARCHIVE_GLOB, '-d', content]);
    }
    return fingerprintDirectory(content);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

export interface CandidateSelection {
  /** Bytes matching the manifest, or null when no candidate produced them. */
  readonly bytes: Buffer | null;
  readonly sha256: string;
  /** True when the authoritative URL failed and a later candidate succeeded. */
  readonly usedFallback: boolean;
  /** One line per candidate tried, in order, naming exactly what went wrong. */
  readonly attempts: readonly string[];
}

/**
 * Picks the first retrieval candidate that produces the manifest's bytes.
 *
 * Split out from main() and given an injectable fetcher because this is the
 * only branching logic in the script and it is where the interesting failures
 * live — a candidate loop that silently accepts wrong bytes is exactly the
 * class of bug that makes a checksum decorative.
 *
 * A source declaring `contentSha256` is judged on its unpacked CONTENT, because
 * publishers repack archives without changing the payload; for those, byte
 * equality is not the admission test. `contentOf` reads that content. It is
 * asked of every candidate in turn, so an address that serves another edition
 * does not end the search while the archive holds the pinned one. Without it
 * (a caller that judges the content itself) the first HTTP success is returned.
 */
export async function selectCandidate(
  manifest: SourceManifest,
  fetcher: typeof fetch = fetch,
  contentOf?: (manifest: SourceManifest, bytes: Buffer) => string | null,
): Promise<CandidateSelection> {
  const attempts: string[] = [];
  const urls = retrievalUrls(manifest);

  for (const [index, url] of urls.entries()) {
    let candidate: Buffer;
    try {
      const response = await fetcher(url, { redirect: 'follow' });
      if (!response.ok) {
        attempts.push(`${url}: HTTP ${response.status}`);
        continue;
      }
      // Inside the try: a connection can also break off midway through the bytes.
      candidate = Buffer.from(await response.arrayBuffer());
    } catch (error) {
      attempts.push(
        `${url}: unreachable (${error instanceof Error ? error.message : 'network error'})`,
      );
      continue;
    }
    const candidateSha = createHash('sha256').update(candidate).digest('hex');
    if (candidateSha !== manifest.sha256 && !manifest.contentSha256) {
      // Both halves of the comparison, so the operator can act without
      // opening the manifest.
      attempts.push(
        `${url}: checksum mismatch — expected ${manifest.sha256}, got ${candidateSha}`,
      );
      continue;
    }
    if (manifest.contentSha256 && contentOf) {
      let content: string;
      try {
        content = contentOf(manifest, candidate) ?? 'nothing that unpacks';
      } catch (error) {
        // An error page served with status 200, half a download, or no `unzip` on this machine.
        content = `nothing that unpacks (${error instanceof Error ? error.message.split('\n')[0] : 'unknown error'})`;
      }
      if (content !== manifest.contentSha256) {
        attempts.push(`${url}: content mismatch: expected ${manifest.contentSha256}, got ${content}`);
        continue;
      }
    }
    attempts.push(`${url}: ok`);
    return { bytes: candidate, sha256: candidateSha, usedFallback: index > 0, attempts };
  }

  return { bytes: null, sha256: '', usedFallback: false, attempts };
}

/**
 * Whether an on-disk copy is the manifest's source, so the fetch can be
 * skipped.
 *
 * A byte-identical file always is. A content-pinned source gets one more
 * chance — publishers repack archives without changing the payload — but the
 * payload must actually be fingerprinted and match. The earlier version of
 * this check took `contentSha256`'s mere PRESENCE as a pass, so a cached file
 * of any bytes at all reported `cached`: exactly how the drifted 2026-08
 * downloads replaced the pinned July snapshots on disk without a word.
 *
 * The fingerprint is a thunk because computing it means unpacking the
 * archive; it runs only when the byte identity has already failed.
 */
export function cachedCopyIsCurrent(
  manifest: SourceManifest,
  sha256: string,
  contentFingerprint: () => string,
): boolean {
  if (sha256 === manifest.sha256) return true;
  if (!manifest.contentSha256) return false;
  return contentFingerprint() === manifest.contentSha256;
}

export interface FetchReport {
  readonly fetched: number;
  readonly cached: number;
  /** One entry per source nothing could supply, naming every address tried. */
  readonly failures: readonly string[];
  /**
   * Sources whose authoritative URL stopped serving the pinned bytes but whose
   * archive supplied them. Not a failure, but never silent: an unrecorded
   * fallback turns a loud break into a slow drift nobody notices.
   */
  readonly drift: readonly string[];
  /** Sources recorded as removed upstream, still not found, that the build does not read. */
  readonly lost: readonly string[];
}

/**
 * A fetcher that asks again when the connection fails or breaks off midway.
 * An answer is never asked for twice: a status or other bytes are the host's
 * word, and only a reviewed change settles those. One dropped connection among
 * eighteen downloads used to end a whole CI run or mint.
 */
export function askingAgain(fetcher: typeof fetch, pauses: readonly number[] = [2_000, 5_000]): typeof fetch {
  return async (input, init) => {
    for (let tries = 0; ; tries += 1) {
      try {
        const response = await fetcher(input, init);
        // Read here, so that a break midway through the bytes counts as one.
        return response.ok ? new Response(await response.arrayBuffer(), { status: response.status }) : response;
      } catch (error) {
        const pause = pauses[tries];
        if (pause === undefined) throw error;
        await new Promise((resolve) => setTimeout(resolve, pause));
      }
    }
  };
}

/** Puts every pinned source into `sources`, from the first address that serves what its manifest pins. */
export async function fetchAll(
  manifests: readonly SourceManifest[],
  { sources, force = false, fetcher = fetch, say = () => undefined }: {
    readonly sources: string;
    readonly force?: boolean;
    readonly fetcher?: typeof fetch;
    readonly say?: (text: string) => void;
  },
): Promise<FetchReport> {
  mkdirSync(sources, { recursive: true });
  let fetched = 0;
  let cached = 0;
  const failures: string[] = [];
  const drift: string[] = [];
  const lost: string[] = [];

  for (const manifest of manifests) {
    const path = join(sources, fileNameFor(manifest));

    if (!force && existsSync(path)) {
      const bytes = readFileSync(path);
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      const current = cachedCopyIsCurrent(manifest, sha256, () => {
        try {
          return fingerprintArchiveBytes(manifest, bytes) ?? '';
        } catch {
          return ''; // Half a download on disk is fetched again, not a crash.
        }
      });
      if (current) {
        unpack(manifest, path, sources);
        cached += 1;
        say(
          `  ${manifest.id.padEnd(24)} cached` +
            `${sha256 === manifest.sha256 ? '' : ' (archive repacked upstream, content identical)'}\n`,
        );
        continue;
      }
      say(`  ${manifest.id.padEnd(24)} on-disk copy differs, re-fetching\n`);
    }

    say(`  ${manifest.id.padEnd(24)} fetching…`);

    const selection = await selectCandidate(manifest, fetcher, fingerprintArchiveBytes);
    if (!selection.bytes) {
      if (manifest.upstreamRemoved && !buildReads(manifest.id)) {
        say(' not found (recorded as removed upstream; the build does not read it)\n');
        lost.push(
          `${manifest.id}: last checked ${manifest.upstreamRemoved.lastChecked}. ${manifest.upstreamRemoved.record}\n` +
            selection.attempts.map((line) => `      ${line}`).join('\n'),
        );
        continue;
      }
      say(' FAILED\n');
      failures.push(
        `${manifest.id}: no retrieval candidate produced the pinned bytes.\n` +
          selection.attempts.map((line) => `      ${line}`).join('\n') +
          '\n      If the source legitimately changed, re-admit it as a reviewed change ' +
          '(new checksum + a note in the manifest saying what moved).',
      );
      continue;
    }
    const { bytes, sha256 } = selection;
    // A fallback that WORKED still means the authoritative URL no longer
    // serves the pinned bytes. Recorded rather than shrugged off: this is the
    // slow failure G1b exists to catch, and swallowing it would trade a loud
    // break for a silent drift.
    if (selection.usedFallback) {
      say(' (from archive)');
      drift.push(
        `${manifest.id}: authoritative URL no longer serves the pinned bytes; the archive did. ` +
          selection.attempts.join('; '),
      );
    }

    // No check after this: selectCandidate only returns what already matched
    // the manifest, by its bytes or by its content, so one here could never
    // fire and would read as protection.
    writeFileSync(path, bytes);
    unpack(manifest, path, sources);
    fetched += 1;
    say(
      ` ok (${(bytes.length / 1048576).toFixed(1)} MiB)` +
        `${sha256 === manifest.sha256 ? '' : ' — archive repacked upstream, content identical'}\n`,
    );
  }
  return { fetched, cached, failures, drift, lost };
}

async function main(): Promise<void> {
  const manifests = readdirSync(join(ROOT, 'manifests'))
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => JSON.parse(readFileSync(join(ROOT, 'manifests', name), 'utf8')) as SourceManifest)
    // A manifest with no checksum pins no bytes — it exists so other sources
    // can declare lineage against it (G7).
    .filter((manifest) => manifest.sha256 && manifest.sourceUrl);

  const { fetched, cached, failures, drift, lost } = await fetchAll(manifests, {
    sources: SOURCES,
    force: process.argv.includes('--force'),
    fetcher: askingAgain(fetch),
    say: (text) => void process.stdout.write(text),
  });

  process.stdout.write(`\n${fetched} fetched, ${cached} already present\n`);

  if (drift.length > 0) {
    process.stdout.write(
      `\n${drift.length} source(s) came from their ARCHIVE, not their authoritative URL:\n  ` +
        `${drift.join('\n  ')}\n` +
        'The build is reproducible, but upstream has moved. Re-admitting the current ' +
        'upstream file is a reviewed decision worth making deliberately.\n',
    );
  }

  if (lost.length > 0) {
    process.stdout.write(
      `\n${lost.length} source(s) are recorded as removed upstream and were not found. ` +
        `The build does not read them:\n  ${lost.join('\n  ')}\n`,
    );
  }

  if (failures.length > 0) {
    process.stderr.write(
      `\n${failures.length} source(s) failed:\n  ${failures.join('\n  ')}\n` +
        '"unreachable" is the network, after three tries: run this again. It is not a reason to re-pin.\n',
    );
    process.exitCode = 1;
  }
}

// Only run when invoked as a script. Tests import UNPACK to check it stays in
// step with the source registry, and importing must not start downloading.
if (process.argv[1] && process.argv[1].endsWith('fetchSources.ts')) {
  void main();
}

export { UNPACK, fileNameFor };

/** Exported for the test that keeps UNPACK and the registry in step. */
export function unpackRuleIds(): readonly string[] {
  return Object.keys(UNPACK);
}

