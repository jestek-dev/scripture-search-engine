/**
 * Builds the FULL release artifact — the whole Bible, all layers — and the
 * reviewed descriptor that identifies it.
 *
 * This is the counterpart to buildFixtureDb.ts, and the difference between
 * them is the point of both. The fixture build is hermetic: it reads only
 * committed subsets, so CI measures the same thing on every machine. This
 * build reads the real sources from `pipeline/sources/`, which are gitignored,
 * checksum-verified, and far too large to commit. One of them tells you
 * whether the code is correct; the other tells you what you would actually
 * ship. Neither can answer the other's question.
 *
 * Every source is verified against its manifest checksum BEFORE it is parsed.
 * A source whose bytes do not match its rights record is not the source that
 * record describes, so the build fails rather than shipping rows whose
 * provenance claim is fiction.
 *
 * Usage:
 *   npx tsx src/buildArtifact.ts [--out <path>] [--no-layer-b]
 *   npx tsx src/buildArtifact.ts --built-at <iso8601>
 *   npx tsx src/buildArtifact.ts --release-tag <tag>
 *
 * REPRODUCIBILITY. The build stamps `built_at` into the database's meta table,
 * so it lands in the bytes and therefore in databaseSha256 — meaning two runs
 * over identical sources produce different checksums, and "rebuild it and
 * compare" cannot verify anything.
 *
 * `--built-at` fixes that: pass the value from a reviewed descriptor and the
 * rebuild reproduces that artifact exactly. The claim is then precise and
 * checkable — given the same sources and the same declared build time, the
 * bytes are identical. The fixture build has always done this for the same
 * reason.
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

import { buildAliasLayer } from './buildAliasLayer.js';
import { buildConceptLayer, type ConceptLayerInput } from './buildConceptLayer.js';
import { buildCorpus, type SqliteDatabase } from './buildCorpus.js';
import { buildSpellingIndex, type SqliteReadWriteDatabase } from './buildSpellingIndex.js';
import { buildReads } from './buildInputs.js';
import { EXPOSITION_SOURCES } from './expositionSources.js';
import { compileHymnAliases, isHymnPackName } from './importers/aliasImporter.js';
import { loadAnswerPages } from './loadAnswerPages.js';
import { compileOntology } from './importers/ontologyImporter.js';
import { loadExposition, readTestament } from './loadExpositions.js';
import { fingerprintDirectory } from './provenance/contentFingerprint.js';
import { manifestFingerprint } from './provenance/manifest.js';
import { deriveVersePopularity } from './buildVersePopularity.js';
import {
  importCrossReferences,
  importSectionCounts,
  importTopicScores,
} from './importers/openbibleImporter.js';
import { derivePericopes } from './buildPericopes.js';
import { importTskText } from './importers/tskImporter.js';
import { importVpl } from './importers/vplImporter.js';
import { buildTermProfiles, type ExpositionDocument } from './stats/passageTerms.js';
import { declaredNullLine, runVersificationGuard } from './versificationGuard.js';
import { TVTMS_ENGLISH_LOCI } from './versification/tvtms.js';
import type { DistributionTier, ManifestSet, SourceManifest } from './provenance/manifest.js';
import type { TranslationImport } from './importers/types.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const SOURCES = join(ROOT, 'sources');
const MANIFEST_DIR = join(ROOT, 'manifests');
const ONTOLOGY_DIR = join(ROOT, '..', 'ontology', 'concepts');
const ALIASES_DIR = join(ROOT, '..', 'ontology', 'aliases');
const ARTIFACT_DIR = join(ROOT, '..', 'artifacts');

function loadManifests(): ManifestSet {
  const sources = readdirSync(MANIFEST_DIR)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => JSON.parse(readFileSync(join(MANIFEST_DIR, name), 'utf8')) as SourceManifest);
  return { sources };
}

function manifestFor(manifests: ManifestSet, id: string): SourceManifest {
  const found = manifests.sources.find((source) => source.id === id);
  if (!found) throw new Error(`buildArtifact: no manifest for source "${id}"`);
  return found;
}

/**
 * Reads a source file and refuses it unless its bytes match the manifest.
 *
 * This is G1 enforced at the only moment it can actually be enforced. Once
 * parsed rows are in the database, nothing downstream can tell whether they
 * came from the file the licence record describes.
 */
export function readVerified(manifests: ManifestSet, id: string, fileName: string): Buffer {
  if (!buildReads(id)) {
    throw new Error(`buildArtifact: "${id}" is read here but is not listed in buildInputs.ts`);
  }
  const manifest = manifestFor(manifests, id);
  const path = join(SOURCES, fileName);
  if (!existsSync(path)) {
    throw new Error(
      `buildArtifact: missing source ${fileName} for "${id}".\n` +
        `  Expected at: ${path}\n` +
        `  Fetch from : ${manifest.sourceUrl}`,
    );
  }
  const buffer = readFileSync(path);
  const sha256 = createHash('sha256').update(buffer).digest('hex');

  // Where the manifest pins CONTENT, that is the identity that matters: some
  // publishers repack their archives, and a build that refused an unchanged
  // source because its zip was rebuilt would be enforcing packaging, not
  // provenance. See src/provenance/contentFingerprint.ts.
  if (manifest.contentSha256) {
    const directory = join(SOURCES, contentDirectoryFor(id));
    if (!existsSync(directory)) {
      throw new Error(
        `buildArtifact: ${id} declares a content fingerprint but ${directory} is missing. ` +
          'Run `npm run fetch:sources --workspace pipeline`.',
      );
    }
    const content = fingerprintDirectory(directory);
    if (content !== manifest.contentSha256) {
      throw new Error(
        `buildArtifact: content mismatch for "${id}".\n` +
          `  manifest: ${manifest.contentSha256}\n` +
          `  on disk : ${content}\n` +
          '  The payload changed, not merely its packaging. Re-admit as a reviewed change.',
      );
    }
    return buffer;
  }

  if (manifest.sha256 && sha256 !== manifest.sha256) {
    throw new Error(
      `buildArtifact: checksum mismatch for "${id}".\n` +
        `  manifest: ${manifest.sha256}\n` +
        `  on disk : ${sha256}\n` +
        '  This file is not the one the rights record describes. Re-admit it as a ' +
        'reviewed change, or restore the original.',
    );
  }
  return buffer;
}

/**
 * Where a content-fingerprinted source's payload lives, relative to sources/.
 * SWORD modules use their registry `file`; WEB unpacks to `vpl`.
 */
function contentDirectoryFor(id: string): string {
  if (id === 'web') return 'vpl';
  const spec = EXPOSITION_SOURCES.find((candidate) => candidate.id === id);
  if (!spec) throw new Error(`buildArtifact: no content directory known for "${id}"`);
  return spec.file;
}

/** Both OpenBible downloads are zips wrapping a single text file. */
function unzipSingleTextEntry(zip: Buffer): string {
  const dir = mkdtempSync(join(tmpdir(), 'sse-'));
  try {
    const zipPath = join(dir, 'source.zip');
    writeFileSync(zipPath, zip);
    execFileSync('unzip', ['-o', '-q', zipPath, '-d', dir]);
    const entry = readdirSync(dir).find((name) => name.endsWith('.txt'));
    if (!entry) throw new Error('buildArtifact: no .txt entry inside zip');
    return readFileSync(join(dir, entry), 'utf8');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Minimal read surface for the size measurement. */
interface SqliteReadable {
  prepare(sql: string): { all(...params: unknown[]): unknown[] };
}

/**
 * Bytes per table via SQLite's `dbstat`, with each index attributed to the
 * table it serves. Measured from the built file rather than estimated from
 * row counts, because the question a budget answers is "what will a device
 * have to store", and only the pages know that.
 */
function measurePerTableBytes(database: SqliteReadable): Record<string, number> {
  const owner = new Map<string, string>();
  for (const row of database
    .prepare("SELECT name, tbl_name FROM sqlite_master WHERE type IN ('index','table')")
    .all() as { name: string; tbl_name: string }[]) {
    owner.set(row.name, row.tbl_name);
  }
  const totals: Record<string, number> = {};
  for (const row of database
    .prepare('SELECT name, SUM(pgsize) AS bytes FROM dbstat GROUP BY name')
    .all() as { name: string; bytes: number }[]) {
    const table = owner.get(row.name) ?? row.name;
    totals[table] = (totals[table] ?? 0) + Number(row.bytes);
  }
  // Sorted so the descriptor is byte-stable for the same database.
  return Object.fromEntries(Object.entries(totals).sort(([a], [b]) => (a < b ? -1 : 1)));
}

function readEngineVersion(): string {
  const source = readFileSync(
    join(ROOT, '..', 'engine', 'src', 'config', 'engineVersion.ts'),
    'utf8',
  );
  const match = /ENGINE_VERSION = '([^']+)'/.exec(source);
  if (!match) throw new Error('buildArtifact: could not read ENGINE_VERSION');
  return match[1] as string;
}

/**
 * Re-runs the Layer B distillation over the full sources, through the same
 * code path the committed subset generator uses — so the artifact's profiles
 * and CI's profiles are produced by identical rules, differing only in corpus
 * scope. `minSources: 2` is the corroboration rule that separates theology
 * from a single author's idiolect; it is not tunable per-build.
 */
function distilLayerB(manifests: ManifestSet): ConceptLayerInput['verseTerms'] {
  const budgets = JSON.parse(readFileSync(join(ROOT, '..', 'eval', 'budgets.json'), 'utf8')) as {
    distinctiveness: { minPmi: number; maxTermsPerVerse: number };
  };

  const documents: ExpositionDocument[] = [];
  for (const spec of EXPOSITION_SOURCES) {
    // Checksum-verify before parsing. For directory-shaped sources the zip
    // beside the extract is what carries the rights record.
    readVerified(manifests, spec.id, spec.strategy === 'sword-zcom' ? `${spec.file}.zip` : spec.file);
    const loaded = loadExposition(spec, SOURCES);
    if (!loaded) throw new Error(`buildArtifact: source ${spec.id} not found under ${SOURCES}`);
    process.stdout.write(
      `  ${spec.id.padEnd(22)} ${String(loaded.parsed).padStart(6)} expositions` +
        `${loaded.rejected > 0 ? ` (${loaded.rejected} rejected)` : ''}\n`,
    );
    for (const note of loaded.notes) process.stdout.write(`      note: ${note}\n`);
    documents.push(...loaded.documents);
  }

  // Corroboration floor. With a single expositor there is nothing to
  // corroborate against, so the floor drops to 1 rather than silently
  // emptying the layer — matching the subset generator exactly, because CI's
  // profiles and the artifact's profiles must come from the same rules.
  const distinctAuthors = new Set(documents.map((document) => document.authorId)).size;
  const result = buildTermProfiles(documents, {
    minPmi: budgets.distinctiveness.minPmi,
    maxTermsPerVerse: budgets.distinctiveness.maxTermsPerVerse,
    minCount: 2,
    minSources: distinctAuthors > 1 ? 2 : 1,
  });
  process.stdout.write(
    `  ${String(result.documentsProcessed).padStart(6)} documents, ` +
      `${result.termsConsidered} candidate terms, ${result.termsAdmitted} admitted ` +
      `(${((1 - result.termsAdmitted / Math.max(1, result.termsConsidered)) * 100).toFixed(1)}% rejected)\n`,
  );
  return result.terms;
}

/**
 * The one shape a release tag may take. Deliberately narrow: the tag lands in
 * a GitHub Release URL and in `gh` invocations, so anything outside this set
 * is refused before it can become a path or an argument.
 */
export const RELEASE_TAG_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;

export function assertValidReleaseTag(tag: string): void {
  if (!RELEASE_TAG_PATTERN.test(tag)) {
    throw new Error(
      `buildArtifact: release tag "${tag}" is invalid — it must start with a letter or ` +
        'digit and contain only letters, digits, ".", "_", "/" and "-".',
    );
  }
}

export interface ArtifactDescriptor {
  /**
   * Shape version of THIS FILE, distinct from the database's schemaVersion.
   *
   * A consumer must be able to tell "I do not understand this descriptor" from
   * "I do not support that database", because the remedies differ: the first
   * needs a newer consumer, the second a different artifact.
   */
  readonly formatVersion: 1;
  /**
   * The GitHub Release tag whose assets carry these exact bytes.
   *
   * Decouples artifact identity from engineVersion: an artifact-only refresh
   * ships at its own tag (e.g. `artifact/2026-08-14`) with no engine bump.
   * Absent on descriptors minted before the field existed — consumers fall
   * back to `v{engineVersion}`, which is where every older artifact lives.
   * Additive and optional, so formatVersion stays 1.
   */
  readonly release?: { readonly tag: string };
  /**
   * Ceiling of the most restrictive source admitted. A consumer refuses an
   * artifact whose tier exceeds what it is entitled to ship, which is how the
   * rights position travels with the bytes instead of living in a document
   * someone has to remember to read.
   */
  readonly distributionTier: DistributionTier;
  readonly schemaVersion: string;
  readonly tokenizerVersion: string;
  readonly engineVersion: string;
  readonly corpusFingerprint: string;
  readonly layerFingerprint: string | null;
  /** Which SOURCES were admitted. See provenance/manifest.ts. */
  readonly manifestFingerprint: string;
  readonly databaseSha256: string;
  readonly databaseBytes: number;
  /**
   * Bytes per table, INCLUDING each table's indexes.
   *
   * An index ships with its table and grows with it: verse_terms is 46 MiB of
   * rows and 31 MiB of index, so budgeting the rows alone would miss two
   * thirds of what admitting a commentator actually costs. G10 checks these,
   * which is what makes a per-table budget a guardrail rather than a note.
   */
  readonly perTableBytes: Readonly<Record<string, number>>;
  readonly builtAt: string;
  readonly translations: readonly {
    code: string;
    name: string;
    /** Checksum of the source text this translation was imported from. */
    sourceSha256: string;
    verseCount: number;
  }[];
  /**
   * Row counts a consumer can check the database against before trusting it.
   * Cheap to verify on open and catches a truncated download that still
   * hashes... it cannot, of course — but it catches a database built from a
   * partial import, which a hash cannot distinguish from a correct one.
   */
  readonly rowCounts: {
    readonly books: number;
    readonly bookAliases: number;
    readonly translations: number;
    readonly verses: number;
    readonly indexedVerses: number;
  };
  readonly counts: Readonly<Record<string, number>>;
  readonly sources: readonly {
    id: string;
    sha256: string;
    rightsClass: string;
    maxTier: string;
  }[];
}

export interface BuildArtifactOptions {
  readonly outPath?: string;
  readonly includeLayerB?: boolean;
  readonly builtAt?: string;
  readonly releaseTag?: string;
}

export function buildArtifact(options: BuildArtifactOptions = {}): ArtifactDescriptor {
  const outPath = options.outPath ?? join(ROOT, 'output', 'content.db');
  const includeLayerB = options.includeLayerB ?? true;
  const builtAt = options.builtAt ?? new Date().toISOString();
  const releaseTag = options.releaseTag;
  if (releaseTag !== undefined) assertValidReleaseTag(releaseTag);

  const manifests = loadManifests();

  // ---- Scripture text ----
  // The zip is what carries the checksum and therefore the rights record; the
  // extracted .txt beside it is what we parse. Verifying the zip first means
  // an edited extract cannot slip in unnoticed.
  const zip = readVerified(manifests, 'web', 'engwebp_vpl.zip');
  const vplPath = join(SOURCES, 'vpl', 'engwebp_vpl.txt');
  if (!existsSync(vplPath)) {
    throw new Error(`buildArtifact: extract engwebp_vpl.zip into ${dirname(vplPath)} first`);
  }
  const { verses, skippedLines, omittedVerses } = importVpl(readFileSync(vplPath, 'utf8'));
  process.stdout.write(
    `scripture: ${verses.length} verses (${skippedLines} non-verse lines skipped), ` +
      `source zip verified ${zip.length} bytes\n` +
      `           ${omittedVerses.length} numbered but textless (WEB footnotes them as absent ` +
      `from the critical text): ${omittedVerses.join(', ')}\n`,
  );

  const webManifest = manifestFor(manifests, 'web');
  const translation: TranslationImport = {
    code: 'WEB',
    name: webManifest.label,
    sourceId: 'web',
    attributionText: `${webManifest.licenseRecord}${
      webManifest.attributionNote ? ` ${webManifest.attributionNote}` : ''
    }`,
    sha256: webManifest.sha256,
    verses,
  };

  mkdirSync(dirname(outPath), { recursive: true });
  rmSync(outPath, { force: true });

  const database = new DatabaseSync(outPath);
  let descriptor: ArtifactDescriptor;
  try {
    database.exec('PRAGMA journal_mode = MEMORY');
    const corpus = buildCorpus(database as unknown as SqliteDatabase, [translation], { builtAt });
    process.stdout.write(
      `corpus   : ${corpus.verseCount} verses, ${corpus.distinctTokenCount} distinct tokens, ` +
        `${corpus.tokenPostingCount} postings\n`,
    );

    // ---- Layer A ----
    const ontologyFiles = readdirSync(ONTOLOGY_DIR)
      .filter((name) => name.endsWith('.yaml'))
      .sort()
      .map((name) => ({ name, contents: readFileSync(join(ONTOLOGY_DIR, name), 'utf8') }));
    const { ontology, errors } = compileOntology(ontologyFiles);
    if (errors.length > 0) {
      throw new Error(`buildArtifact: ontology errors:\n  ${errors.join('\n  ')}`);
    }

    const topics = importTopicScores(
      unzipSingleTextEntry(readVerified(manifests, 'openbible-topics', 'topic-scores.zip')),
    );
    const xrefs = importCrossReferences(
      unzipSingleTextEntry(readVerified(manifests, 'openbible-xrefs', 'cross-references.zip')),
    );
    // Pericope tiling (schema v8, CO-3 PR 1): checksum-verified full source,
    // derived over this artifact's present verses. Same re-verify-at-read
    // posture as the other two OpenBible sources — the URL rolls, so the
    // pinned bytes are the admitted source, not whatever the URL serves now.
    const sections = importSectionCounts(
      readVerified(manifests, 'openbible-sections', 'bible-section-counts.txt').toString('utf8'),
    );
    // TSK phrase re-mining (schema v9, P6.3/B3 Phase A): archive verified
    // against the manifest, module read from its unpack directory. Phase A
    // discipline: these rows feed ONLY cross_reference_phrases; none may
    // reach cross_references before the Phase B bump (J26/J55).
    readVerified(manifests, 'tsk-text', 'TSK.zip');
    const tskDirectory = join(SOURCES, 'tsk');
    const tsk = importTskText({
      ot: readTestament(tskDirectory, 'ot'),
      nt: readTestament(tskDirectory, 'nt'),
    });
    process.stdout.write(
      `tsk-text : ${tsk.rows.length} phrase triples mined ` +
        `(${tsk.rejected.length} fragments rejected-and-reported)\n`,
    );
    process.stdout.write(
      `layer A  : ${ontology.concepts.length} concepts, ${topics.rows.length} topic rows, ` +
        `${xrefs.rows.length} cross-references, ${sections.rows.length} section spans\n`,
    );

    // ---- Layer B ----
    let verseTerms: ConceptLayerInput['verseTerms'] = [];
    if (includeLayerB) {
      process.stdout.write('layer B  :\n');
      verseTerms = distilLayerB(manifests);
    } else {
      process.stdout.write('layer B  : skipped (--no-layer-b)\n');
    }

    // Cross-translation vocabulary. Committed as a derived index, so the
    // licensed prose it came from is needed once, on one machine, ever.
    const translationTokens = new Map<number, readonly string[]>();
    const tokensPath = join(ROOT, 'fixtures', 'translation-tokens.json');
    if (existsSync(tokensPath)) {
      const file = JSON.parse(readFileSync(tokensPath, 'utf8')) as {
        tokens: Record<string, string>;
      };
      for (const [verseId, tokens] of Object.entries(file.tokens)) {
        translationTokens.set(Number(verseId), tokens.split(' ').filter(Boolean));
      }
      process.stdout.write(`cross-tr : ${translationTokens.size} verses carry alternate wording\n`);
    }

    const presentVerseIds = new Set(verses.map((verse) => verse.verseId));

    // Versification guard (P6.4/B5 S1): TVTMS as an independent witness that
    // the corpus's verse-ID shape matches a recognized English-tradition
    // stanza at every locus where versifications are known to differ. A
    // failure here is the "concept anchored to the WRONG passage" class that
    // no other gate can see. ZERO SHIPPED BYTES — the declared-null line
    // below is the Admission Report's mandated disclosure.
    const versification = runVersificationGuard(TVTMS_ENGLISH_LOCI, presentVerseIds, 'full');
    if (versification.mismatches.length > 0) {
      throw new Error(
        `buildArtifact: versification guard failed:\n  ${versification.mismatches.join('\n  ')}`,
      );
    }
    process.stdout.write(`${declaredNullLine(versification)}\n`);

    // Verse popularity (schema v11): derived HERE from the checksum-verified
    // full vote files rather than read from the committed fixture, so the
    // released artifact's ordering data traces to the pinned sources
    // themselves. The fixture copy exists only so the hermetic fixture build
    // does not need the downloads; both go through deriveVersePopularity.
    const versePopularity = deriveVersePopularity({
      topicRows: topics.rows,
      crossReferences: xrefs.rows,
      presentVerseIds,
    });
    process.stdout.write(
      `popular  : ${versePopularity.length} verses carry a vote total\n`,
    );

    const layer = buildConceptLayer(database as unknown as SqliteDatabase, {
      ontology,
      topicRows: topics.rows,
      crossReferences: xrefs.rows,
      versePopularity,
      pericopes: derivePericopes(sections.rows, presentVerseIds),
      crossReferencePhrases: tsk.rows,
      manifests,
      presentVerseIds,
      verseTerms,
      translationTokens,
    });
    process.stdout.write(
      `layer    : ${layer.concepts} concepts, ${layer.editorialAnchors} editorial anchors, ` +
        `${layer.topicAnchors} topic anchors, ${layer.crossReferences} xrefs, ` +
        `${layer.pericopes} pericopes, ${layer.crossReferencePhrases} tsk phrase triples, ` +
        `${layer.verseTerms} verse terms, ${layer.versePopularity} popularity ranks ` +
        `(${layer.droppedOutOfCorpus} dropped out of corpus)\n`,
    );

    // Spelling index next-to-last (schema v7, QR-5): derived from rows
    // already in this database; chains the layer fingerprint per-record.
    const spelling = buildSpellingIndex(database as unknown as SqliteReadWriteDatabase);
    process.stdout.write(
      `spelling : ${spelling.termCount} vocabulary terms, ` +
        `${spelling.deleteRowCount} delete rows\n`,
    );

    // Curated aliases LAST (QR-6, 0.13.0 — no schema bump): reviewed pack
    // rows compiled against the ontology, chained onto the spelling
    // fingerprint per-record. An empty pack set is a byte-level no-op.
    const aliasFiles = existsSync(ALIASES_DIR)
      ? readdirSync(ALIASES_DIR)
          .filter(isHymnPackName)
          .sort()
          .map((name) => ({ name, contents: readFileSync(join(ALIASES_DIR, name), 'utf8') }))
      : [];
    const compiledAliases = compileHymnAliases(
      aliasFiles,
      new Set(ontology.concepts.map((concept) => concept.id)),
      // The double-chip guard needs the compiled lexicon: an alias phrase
      // reaching full lexicon parity with its own target concept is refused.
      ontology.lexicon,
    );
    if (compiledAliases.errors.length > 0) {
      throw new Error(`buildArtifact: alias pack errors:\n  ${compiledAliases.errors.join('\n  ')}`);
    }
    const pages = loadAnswerPages({ ontology, hymnRows: compiledAliases.rows, verses });
    const aliases = buildAliasLayer(
      database as unknown as SqliteReadWriteDatabase,
      [...compiledAliases.rows, ...pages],
      manifests,
    );
    process.stdout.write(`aliases  : ${compiledAliases.rows.length} curated phrase/hymn aliases, ` +
      `${pages.length} page rows for ${new Set(pages.map((row) => row.normalizedRaw)).size} searches\n`);

    database.exec('VACUUM');
    const perTableBytes = measurePerTableBytes(database as unknown as SqliteReadable);
    database.close();

    const databaseBytes = statSync(outPath).size;
    const databaseSha256 = createHash('sha256').update(readFileSync(outPath)).digest('hex');

    // The artifact may be shipped no more widely than its most restricted
    // source allows. Computed rather than declared, so adding a restricted
    // source cannot silently leave a permissive claim in place.
    const TIER_ORDER: readonly DistributionTier[] = [
      'public_distribution',
      'private_local',
      'dev_fixture',
    ];
    const tier = manifests.sources
      .filter((source) => source.sha256)
      .reduce<DistributionTier>(
        (worst, source) =>
          TIER_ORDER.indexOf(source.maxTier) > TIER_ORDER.indexOf(worst) ? source.maxTier : worst,
        'public_distribution',
      );

    const rowCount = (table: string): number => {
      const reopened = new DatabaseSync(outPath, { readOnly: true });
      try {
        const row = reopened.prepare(`SELECT COUNT(*) AS n FROM "${table}"`).get() as { n: number };
        return Number(row.n);
      } finally {
        reopened.close();
      }
    };

    descriptor = {
      formatVersion: 1,
      ...(releaseTag === undefined ? {} : { release: { tag: releaseTag } }),
      distributionTier: tier,
      schemaVersion: corpus.schemaVersion,
      tokenizerVersion: corpus.tokenizerVersion,
      engineVersion: readEngineVersion(),
      corpusFingerprint: corpus.corpusFingerprint,
      // The FINAL layer identity: concept layer → spelling index → curated
      // aliases, each chaining on the last (QR-6; the alias link is a no-op
      // when no rows ship, so pre-QR-6 identities are preserved exactly).
      layerFingerprint: aliases.layerFingerprint,
      manifestFingerprint: manifestFingerprint(manifests),
      databaseSha256,
      databaseBytes,
      perTableBytes,
      builtAt,
      translations: corpus.translations.map((entry) => ({
        code: entry.code,
        name: webManifest.label,
        sourceSha256: webManifest.contentSha256 ?? webManifest.sha256,
        verseCount: entry.verseCount,
      })),
      rowCounts: {
        books: rowCount('books'),
        bookAliases: rowCount('book_aliases'),
        translations: rowCount('translations'),
        verses: rowCount('verses'),
        indexedVerses: rowCount('verses_fts'),
      },
      counts: {
        verses: corpus.verseCount,
        distinctTokens: corpus.distinctTokenCount,
        concepts: layer.concepts,
        lexiconEntries: layer.lexiconEntries,
        editorialAnchors: layer.editorialAnchors,
        topicAnchors: layer.topicAnchors,
        crossReferences: layer.crossReferences,
        pericopes: layer.pericopes,
        crossReferencePhrases: layer.crossReferencePhrases,
        verseTerms: layer.verseTerms,
        translationTokens: layer.translationTokens,
        spellingTerms: spelling.termCount,
        spellingDeletes: spelling.deleteRowCount,
        curatedAliases: aliases.aliasCount,
      },
      sources: manifests.sources
        .filter((source) => source.sha256)
        .map((source) => ({
          id: source.id,
          sha256: source.sha256,
          rightsClass: source.rightsClass,
          maxTier: source.maxTier,
        })),
    };
  } catch (error) {
    try {
      database.close();
    } catch {
      /* already closed by the happy path */
    }
    throw error;
  }

  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const descriptorPath = join(ARTIFACT_DIR, 'content-artifact.json');
  writeFileSync(descriptorPath, `${JSON.stringify(descriptor, null, 2)}\n`);
  process.stdout.write(
    `\nartifact : ${outPath}\n` +
      `           ${(descriptor.databaseBytes / 1048576).toFixed(2)} MiB\n` +
      `           sha256 ${descriptor.databaseSha256}\n` +
      `descriptor: ${descriptorPath}\n`,
  );

  return descriptor;
}

/**
 * Parses the CLI's argv (everything after the script path) into build options.
 * Exported so the mint workflow's contract — which flags exist and what they
 * refuse — is testable without running a build.
 */
export function parseBuildArtifactArgv(argv: readonly string[]): BuildArtifactOptions {
  const valueOf = (flag: string): string | undefined => {
    const index = argv.indexOf(flag);
    if (index === -1) return undefined;
    const value = argv[index + 1];
    // A flag whose value was swallowed (missing, or another flag) must fail
    // loudly: `--built-at` silently defaulting to "now" would mint an
    // artifact nobody asked for.
    if (value === undefined || value.startsWith('--')) {
      throw new Error(`buildArtifact: ${flag} requires a value`);
    }
    return value;
  };

  const releaseTag = valueOf('--release-tag');
  if (releaseTag !== undefined) assertValidReleaseTag(releaseTag);

  return {
    outPath: valueOf('--out'),
    includeLayerB: !argv.includes('--no-layer-b'),
    builtAt: valueOf('--built-at'),
    releaseTag,
  };
}

if (process.argv[1] && process.argv[1].endsWith('buildArtifact.ts')) {
  buildArtifact(parseBuildArtifactArgv(process.argv.slice(2)));
}
