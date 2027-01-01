/**
 * Gauntlet entry point. Runs every gate whose inputs exist, prints the
 * Admission Report, and exits non-zero on REJECT so CI blocks the merge.
 *
 * Phase 0 wires G1, G2, G3, G4 and G10. The remaining gates report
 * 'not-applicable' with the reason, so the report always shows the complete
 * roster — an unrun gate must never look like a passing one.
 */

import { createHash } from 'node:crypto';
import {
  appendFileSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createEngine } from '@jestek-dev/scripture-engine';

import { buildFixtureDatabase } from '../../pipeline/src/buildFixtureDb.js';
import {
  collisionGate,
  lexiconInventoryCheck,
  LEXICON_INVENTORY_PATH,
  type ConceptRecord,
} from './gates/collision.js';
import {
  conceptCoverageGate,
  corpusGoldenGate,
  type CorpusFixture,
} from './gates/corpusGolden.js';
import {
  distinctivenessGate,
  saturationGate,
  type DistillateFile,
} from './gates/layerB.js';
import { ANSWERS_FILE_NAME, parseAnswersFile } from '../../pipeline/src/importers/aliasImporter.js';
import { compileOntology, type CompiledAnchor } from '../../pipeline/src/importers/ontologyImporter.js';
import {
  doctrinalReviewRecordsCheck,
  flaggedPairingsCheck,
  guardrailPageRows,
  type GuardrailPageRow,
  DOCTRINAL_REVIEWS_PATH,
  FLAGGED_PAIRINGS_PATH,
} from './gates/doctrinalGuardrail.js';
import { lexiconInventoryCheck as bareWordInventoryCheck } from './gates/lexiconInventory.js';
import {
  correlationGroups,
  isFileUrl,
  retrievalUrls,
  rollingSourcesWithoutArchive,
  type ManifestSet,
  type SourceManifest,
} from '../../pipeline/src/provenance/manifest.js';
import {
  APPROVAL_EVIDENCE_PATH_PATTERN,
  latencyGate,
  noiseGate,
  observeProbes,
  canonicalJsonSha256,
  validateProbeBaselineApproval,
  type Probe,
  type ProbeBaseline,
} from './gates/probes.js';
import { harmRegisterForRun } from './harmRegisterRun.js';
import { openCorpus } from './nodeSqlitePort.js';
import {
  batteryGate,
  buildBatterySection,
  buildRankMetricsBaseline,
  computeRankMetrics,
  deriveGoldenRankJudgments,
  detectNoMeasurableEffect,
  evaluateBatteryAcceptance,
  evaluateRankQuality,
  probeHarmfulRefPresence,
  runBattery,
  validateBattery,
  validateRankMetricsBaselineDocuments,
  validateRankQualityBlock,
  verseRangeOfTargetId,
  withRankEvidence,
  BATTERY_JUDGMENTS_PATH,
  BATTERY_QUERIES_PATH,
  RANK_METRICS_APPROVAL_PATH,
  RANK_METRICS_BASELINE_PATH,
  type BatteryCategoryFloors,
  type BatteryQueryOutcome,
  type BatteryReportSection,
  type NoEffectDetection,
  type RankMetricsReport,
  type RankQueryInput,
  type ValidatedBattery,
  type VerseRange,
} from './gates/rankMetrics.js';
import {
  lintJudgmentProvenance,
  VOTE_SOURCE_MANIFESTS,
  type PinnedVoteSnapshots,
} from './gates/judgmentProvenance.js';
import {
  budgetsPropertyGate,
  reviewedConstantsCheck,
  wordMatchFloorCheck,
} from './gates/budgetsProperty.js';
import {
  orderingSnapshotGate,
  type OrderingSnapshot,
} from './gates/orderingSnapshot.js';
import { determinismGate, goldenGate, type GoldenFixture } from './gates/golden.js';
import {
  notApplicable,
  pass,
  fail,
  warn,
  type GateFinding,
  type GateResult,
} from './gates/types.js';
import { mergeGateResults } from './gates/merge.js';
import { DEFAULT_BUDGETS } from '@jestek-dev/scripture-engine/internal';
import { buildReport } from './report.js';
import {
  buildMachineReport,
  captureRepositoryIdentity,
  captureRunIdentity,
  gauntletExitCode,
  parseGauntletOptions,
  pendingDebtOnly,
  repositoryIdentitiesMatch,
  resolveGauntletTarget,
  resolveMachineReportPath,
  removeGauntletRunMarker,
  writeGauntletRunMarker,
  writeMachineReportAtomically,
  type EngineIdentity,
  type GauntletOptions,
  type ResolvedGauntletTarget,
} from './gauntletMachineReport.js';
import {
  computeTierReport,
  validateFlagship,
  validateTiersBlock,
  FLAGSHIP_PATH,
  type TierReportSection,
} from './tierReport.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const EVAL_ROOT = join(HERE, '..');
const REPO_ROOT = join(EVAL_ROOT, '..');

interface Budgets {
  readonly provenance?: {
    readonly acknowledgedUnarchivedRollingSources?: readonly string[];
  };
  /** Validated at runtime by validateRankQualityBlock — reviewed data, never trusted shapes. */
  readonly rankQuality?: unknown;
  /** Validated at runtime by validateTiersBlock (E6) — reviewed data, never trusted shapes. */
  readonly tiers?: unknown;
  /** G6 reviewed-constants mirror — validated by reviewedConstantsCheck, never trusted shapes. */
  readonly signalBudgets?: unknown;
  readonly latency: { readonly p95Ms: number };
  readonly noise: {
    readonly maxTop10ChurnRatio: number;
    readonly maxWeakReasonShareIncrease: number;
  };
  readonly distinctiveness: {
    readonly minPmi: number;
    readonly maxTermsPerVerse: number;
  };
  readonly saturation: {
    readonly minProfileDelta: number;
    readonly worksPerPericopeBeforeCheck: number;
  };
  readonly size: {
    readonly totalArtifactBytes: number;
    readonly perTableBytes: Readonly<Record<string, number>>;
  };
  readonly collision: {
    readonly maxSharedPhraseRatio: number;
    readonly maxSharedTokenRatio: number;
    readonly minLexiconEntries: number;
  };
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

function listJson(directory: string): string[] {
  try {
    return readdirSync(directory)
      .filter((name) => name.endsWith('.json'))
      .sort()
      .map((name) => join(directory, name));
  } catch {
    return [];
  }
}

function loadFixtures(): GoldenFixture[] {
  return listJson(join(EVAL_ROOT, 'golden')).map((path) => readJson<GoldenFixture>(path));
}

/** Compiles the curated ontology so G4 runs against the real concept set. */
function loadConcepts(): {
  concepts: ConceptRecord[];
  anchors: readonly CompiledAnchor[];
  fileCount: number;
  errors: string[];
} {
  const directory = join(REPO_ROOT, 'ontology', 'concepts');
  let names: string[] = [];
  try {
    names = readdirSync(directory).filter((name) => name.endsWith('.yaml')).sort();
  } catch {
    return { concepts: [], anchors: [], fileCount: 0, errors: [] };
  }
  const files = names.map((name) => ({
    name,
    contents: readFileSync(join(directory, name), 'utf8'),
  }));
  const { ontology, errors } = compileOntology(files);
  const lexiconByConcept = new Map<string, string[]>();
  for (const entry of ontology.lexicon) {
    const bucket = lexiconByConcept.get(entry.conceptId);
    if (bucket) bucket.push(entry.phrase);
    else lexiconByConcept.set(entry.conceptId, [entry.phrase]);
  }
  return {
    concepts: ontology.concepts.map((concept) => ({
      id: concept.id,
      label: concept.label,
      lexicon: lexiconByConcept.get(concept.id) ?? [],
    })),
    anchors: ontology.anchors,
    fileCount: names.length,
    errors: [...errors],
  };
}

/** Every passage a whole-search page shows, with its page's keys, for the pairing watchlist. */
function loadPageRows(): { readonly rows: readonly GuardrailPageRow[]; readonly errors: readonly string[] } {
  const path = join(REPO_ROOT, 'ontology', 'aliases', ANSWERS_FILE_NAME);
  if (!existsSync(path)) return { rows: [], errors: [] };
  const { entries, errors } = parseAnswersFile(readFileSync(path, 'utf8'));
  return {
    rows: guardrailPageRows(entries),
    errors,
  };
}

function loadManifestSet(): ManifestSet {
  const directory = join(REPO_ROOT, 'pipeline', 'manifests');
  return {
    sources: listJson(directory).map((path) => readJson<SourceManifest>(path)),
  };
}

/**
 * Which signal family each source's evidence lands in. G7's job is to verify
 * that sources sharing scholarly ancestry also share a ranking budget — if a
 * lineage group's families are budgeted separately, the same underlying
 * scholarship gets counted twice as independent evidence.
 */
const SOURCE_FAMILY: Readonly<Record<string, string>> = {
  'openbible-xrefs': 'cross_reference',
  tsk: 'cross_reference',
  'sermon-co-citations': 'co_citation',
  // Topical anchors land in the concept_anchor family. Mapping both members
  // of the nave+torrey lineage group means G7 actually inspects that group's
  // family membership instead of skipping it as unmapped — an unmapped source
  // in a lineage group is a vacuous pass wearing a green checkmark.
  torrey: 'concept_anchor',
  nave: 'concept_anchor',
};

function correlationGate(): GateResult {
  const manifests = loadManifestSet();
  const groups = correlationGroups(manifests);
  if (groups.length === 0) {
    return notApplicable(
      'G7-correlation',
      'Source correlation',
      'no sources declare shared lineage yet',
    );
  }

  const budgetedTogether = DEFAULT_BUDGETS.correlationGroups.map((group) => new Set(group));
  const findings = [];
  for (const group of groups) {
    const families = [...new Set(group.map((id) => SOURCE_FAMILY[id]).filter(Boolean))];
    if (families.length < 2) continue;
    const shared = budgetedTogether.some((budget) =>
      families.every((family) => budget.has(family as never)),
    );
    if (!shared) {
      findings.push({
        message:
          `Sources ${group.join(', ')} declare shared lineage but their signal families ` +
          `(${families.join(', ')}) are not in one correlation budget. The same scholarship ` +
          'would be counted twice as independent evidence.',
        subjects: [...group],
      });
    }
  }
  if (findings.length > 0) {
    return fail('G7-correlation', 'Source correlation', 'lineage not reflected in budgets', findings);
  }
  return pass(
    'G7-correlation',
    'Source correlation',
    `${groups.length} lineage group(s) declared and budgeted together: ` +
      groups.map((group) => group.join('+')).join('; '),
    { lineageGroups: groups.length },
  );
}

/**
 * G10: artifact size budgets.
 *
 * Measures the artifact this build actually produced, then checks it against
 * the reviewed descriptors. Measuring the live build rather than trusting a
 * committed number is the point — a descriptor can go stale, a build cannot.
 */
function sizeGate(budgets: Budgets, builtArtifactBytes: number): GateResult {
  const findings = [];
  let largest = builtArtifactBytes;

  if (builtArtifactBytes > budgets.size.totalArtifactBytes) {
    findings.push({
      message:
        `Built artifact is ${(builtArtifactBytes / 1024 / 1024).toFixed(1)} MiB, over the ` +
        `${(budgets.size.totalArtifactBytes / 1024 / 1024).toFixed(0)} MiB budget. Tighten a ` +
        'pruning threshold in eval/budgets.json or reduce admitted rows.',
    });
  }

  const descriptors = listJson(join(REPO_ROOT, 'artifacts'));
  if (descriptors.length === 0 && findings.length === 0) {
    return pass(
      'G10-size',
      'Size budgets',
      `built artifact ${(largest / 1024 / 1024).toFixed(2)} MiB within the ` +
        `${(budgets.size.totalArtifactBytes / 1024 / 1024).toFixed(0)} MiB budget ` +
        '(no reviewed release descriptor yet)',
      { builtArtifactBytes: largest },
    );
  }
  for (const path of descriptors) {
    const descriptor = readJson<{
      databaseBytes?: number;
      perTableBytes?: Readonly<Record<string, number>>;
    }>(path);
    const bytes = descriptor.databaseBytes ?? 0;
    largest = Math.max(largest, bytes);

    // Per-table budgets. These existed as data for months while no gate read
    // them, and two of their keys named tables that had been renamed away —
    // protection on paper only. A table with no budget is reported rather than
    // waved through, because silence is how the next verse_terms appears.
    for (const [table, tableBytes] of Object.entries(descriptor.perTableBytes ?? {})) {
      const budget = budgets.size.perTableBytes[table];
      if (budget === undefined) {
        if (tableBytes > 1024 * 1024) {
          findings.push({
            message:
              `${table} is ${(tableBytes / 1024 / 1024).toFixed(1)} MiB and has no budget in ` +
              'eval/budgets.json. Give it one or explain why it cannot grow.',
            subjects: [table],
          });
        }
        continue;
      }
      if (tableBytes > budget) {
        findings.push({
          message:
            `${table} is ${(tableBytes / 1024 / 1024).toFixed(1)} MiB, over its ` +
            `${(budget / 1024 / 1024).toFixed(0)} MiB budget (indexes included). Tighten a ` +
            'pruning threshold or reduce admitted rows for this table specifically.',
          subjects: [table],
        });
      }
    }
    if (bytes > budgets.size.totalArtifactBytes) {
      findings.push({
        message:
          `${path}: artifact is ${(bytes / 1024 / 1024).toFixed(1)} MiB, over the ` +
          `${(budgets.size.totalArtifactBytes / 1024 / 1024).toFixed(0)} MiB budget. ` +
          `Tighten a pruning threshold in eval/budgets.json or reduce admitted rows.`,
      });
    }
  }
  if (findings.length > 0) {
    return fail('G10-size', 'Size budgets', 'artifact exceeds its budget', findings);
  }
  return pass(
    'G10-size',
    'Size budgets',
    `${descriptors.length} descriptor(s) within budget: ` +
      `${(largest / 1024 / 1024).toFixed(1)} MiB of ` +
      `${(budgets.size.totalArtifactBytes / 1024 / 1024).toFixed(0)} MiB total, and every ` +
      'table within its own',
    { largestArtifactBytes: largest },
  );
}

/**
 * G1: in Phase 0 there is no artifact to walk, but the manifest directory
 * itself is checkable — an empty manifests/ means no source has been admitted,
 * which is the correct state before Phase 2 and is reported as such.
 *
 * Beyond presence, every manifest that claims a checksum must also say WHERE
 * the checksummed bytes came from, precisely enough to fetch them again. This
 * gate previously passed a manifest whose `sourceUrl` was a landing page and
 * whose `sha256` therefore identified a file nobody could retrieve — a
 * checksum with nothing on the other end of it, which reads as provenance
 * while providing none. A corpus you cannot re-fetch is a corpus you cannot
 * verify, so the shape of the URL is checked structurally here.
 *
 * Whether the URL still RESOLVES is a separate, network-dependent question;
 * see reachabilityGate, which reports rather than blocks.
 */
function provenanceGate(budgets: Budgets): GateResult {
  const files = listJson(join(REPO_ROOT, 'pipeline', 'manifests'));
  if (files.length === 0) {
    return notApplicable(
      'G1-provenance',
      'Provenance',
      'no sources admitted yet; checkProvenance() is implemented and unit-tested ' +
        'in pipeline/, and runs against artifact rows from Phase 2',
    );
  }

  const findings: string[] = [];
  const removed: string[] = [];
  for (const file of files) {
    // listJson returns full paths already.
    const manifest = JSON.parse(readFileSync(file, 'utf8')) as SourceManifest;

    // A manifest with no checksum is declarative — it exists so other sources
    // can express lineage against it (G7), and pins no bytes of its own.
    if (!manifest.sha256) continue;
    if (manifest.upstreamRemoved) removed.push(manifest.id);

    if (!manifest.sourceUrl) {
      findings.push(`${manifest.id}: pins a checksum but records no sourceUrl`);
      continue;
    }
    // A directory or bare origin cannot identify the checksummed bytes: the
    // page it serves changes, and the file the checksum describes is one of
    // many things linked from it.
    if (/\/$/.test(manifest.sourceUrl)) {
      findings.push(
        `${manifest.id}: sourceUrl "${manifest.sourceUrl}" is a landing page, not a file — ` +
          'the checksum cannot be re-verified from it',
      );
    }
    // archiveUrl must clear the SAME bar. An archive that reads as provenance
    // and resolves to a directory listing is the exact hole this mechanism
    // exists to close, and a presence-only check cannot tell the two apart.
    if (manifest.archiveUrl !== undefined && !isFileUrl(manifest.archiveUrl)) {
      findings.push(
        `${manifest.id}: archiveUrl "${manifest.archiveUrl}" does not identify a retrievable ` +
          'file (needs an http(s) URL with a path, not a landing page or bare origin)',
      );
    }
  }

  if (findings.length > 0) {
    return fail(
      'G1-provenance',
      'Provenance',
      'checksum(s) with unrecoverable origin',
      findings.map((message) => ({ message })),
    );
  }

  // A rolling source's URL is overwritten upstream on a schedule, so the pinned
  // checksum describes bytes that will stop being served. Without a durable
  // archive our own working copy is the only one in existence, and the build
  // becomes unreproducible the moment it is lost.
  //
  // Acknowledged sources (eval/budgets.json, reviewed data) pass; anything else
  // FAILS CLOSED. That is the guardrail: the known gap cannot grow silently,
  // and the verdict stays ADMIT so the documented merge criterion remains
  // reachable. A permanent warning nobody can clear is decoration by the same
  // mechanism CLAUDE.md's gate discipline forbids.
  const manifestSet = loadManifestSet();
  const unarchived = rollingSourcesWithoutArchive(manifestSet);
  const acknowledged = budgets.provenance?.acknowledgedUnarchivedRollingSources ?? [];
  const unacknowledged = unarchived.filter((id) => !acknowledged.includes(id));
  if (unacknowledged.length > 0) {
    return fail(
      'G1-provenance',
      'Provenance',
      `${unacknowledged.length} rolling source(s) pin bytes with no durable archive`,
      unacknowledged.map((id) => ({
        message:
          `${id}: sourceUrl is declared rolling, so upstream will overwrite the pinned bytes ` +
          'and this snapshot will exist only on machines that already downloaded it. Upload ' +
          'the checksummed copy as a Release asset and record it as `archiveUrl` (verify the ' +
          "local file's sha256 matches the manifest FIRST — a later week's download will " +
          'produce a durable archive of the wrong bytes). If the risk is being accepted ' +
          'deliberately instead, add the id to provenance.acknowledgedUnarchivedRollingSources ' +
          'in eval/budgets.json, which is a reviewed change.',
        subjects: [id],
      })),
    );
  }

  // A stale acknowledgement is reported rather than ignored: once a source is
  // archived, leaving it listed silently re-opens the gate for it.
  const stale = acknowledged.filter((id) => !unarchived.includes(id));
  if (stale.length > 0) {
    return fail(
      'G1-provenance',
      'Provenance',
      `${stale.length} acknowledged unarchived source(s) no longer need the acknowledgement`,
      stale.map((id) => ({
        message:
          `${id}: listed in provenance.acknowledgedUnarchivedRollingSources but it is no longer ` +
          'a rolling source without an archive. Remove it — a standing exemption that no longer ' +
          'describes anything is an exemption waiting to cover something else.',
        subjects: [id],
      })),
    );
  }

  const debt =
    acknowledged.length > 0
      ? `; ${acknowledged.length} acknowledged unarchived rolling source(s): ` +
        `${acknowledged.join(', ')} (NEEDS-JESSE §1.8)`
      : '';
  return pass(
    'G1-provenance',
    'Provenance',
    `${files.length} source manifest(s); every checksum names a file` +
      (removed.length > 0 ? `; recorded as removed upstream, no copy held: ${removed.join(', ')}` : ', none recorded as removed') +
      debt,
    { manifests: files.length, acknowledgedUnarchived: acknowledged.length, removedUpstream: removed.length },
  );
}

/**
 * G1b: are the pinned source URLs still reachable?
 *
 * Reported, never blocking. A third party being down for an hour is not a
 * reason to fail someone's PR, and a gate that fails for reasons unrelated to
 * the change teaches people to ignore gates. What this catches is the slow
 * failure — a source that quietly disappears — which matters at the moment
 * you need to rebuild, not at the moment it vanishes.
 *
 * Skipped entirely offline and in CI unless explicitly requested, so the
 * gauntlet stays hermetic by default.
 */
async function reachabilityGate(options: GauntletOptions): Promise<GateResult> {
  if (!options.checkSources) {
    return notApplicable(
      'G1b-reachability',
      'Source reachability',
      'network check is opt-in; run `npm run gauntlet -- --check-sources` to verify ' +
        'every pinned sourceUrl still resolves',
    );
  }

  const files = listJson(join(REPO_ROOT, 'pipeline', 'manifests'));
  const findings: string[] = [];
  let checked = 0;

  for (const file of files) {
    const manifest = JSON.parse(readFileSync(file, 'utf8')) as SourceManifest;
    if (!manifest.sha256 || !manifest.sourceUrl) continue;
    // Every retrieval candidate, not just the primary. An archive that has
    // quietly 404'd is worth exactly as much as no archive, and the whole
    // point of declaring one is that it is there when the primary is not.
    for (const url of retrievalUrls(manifest)) {
      checked += 1;
      try {
        const response = await fetch(url, {
          method: 'HEAD',
          signal: AbortSignal.timeout(15_000),
        });
        if (!response.ok) {
          findings.push(`${manifest.id}: HTTP ${response.status} for ${url}`);
        }
      } catch (error) {
        findings.push(
          `${manifest.id}: ${url} unreachable ` +
            `(${error instanceof Error ? error.message : 'error'})`,
        );
      }
    }
  }

  if (findings.length > 0) {
    return warn(
      'G1b-reachability',
      'Source reachability',
      `${findings.length} of ${checked} pinned source(s) did not respond`,
      findings.map((message) => ({ message })),
    );
  }
  return pass(
    'G1b-reachability',
    'Source reachability',
    `${checked} pinned source URL(s) still resolve`,
    { checked },
  );
}

const BASELINE_PATH = join(EVAL_ROOT, 'baselines', 'probes.json');
const BASELINE_APPROVAL_PATH = join(EVAL_ROOT, 'baselines', 'probes.approval.json');
const ORDERING_SNAPSHOT_PATH = join(EVAL_ROOT, 'baselines', 'ordering.snapshot.json');
const ORDERING_SNAPSHOT_APPROVAL_PATH = join(EVAL_ROOT, 'baselines', 'ordering.snapshot.approval.json');

/**
 * SHA-256 of the review record a v2 approval binds as evidence, or null when
 * the declared path is absent, unreadable, or outside docs/reviews. The
 * validator turns null into a fail-closed evidence-mismatch finding on the
 * v2 branch; the byte-read happens here because eval does I/O and the gate
 * stays pure. A v1 approval declares no evidence and gets null harmlessly.
 * Serves both the probe-baseline and the ordering-snapshot approvals.
 */
function approvalEvidenceSha256(approval: unknown): string | null {
  if (approval === null || typeof approval !== 'object' || Array.isArray(approval)) return null;
  const evidence = (approval as Record<string, unknown>)['evidence'];
  if (evidence === null || typeof evidence !== 'object' || Array.isArray(evidence)) return null;
  const evidencePath = (evidence as Record<string, unknown>)['path'];
  if (typeof evidencePath !== 'string' || !APPROVAL_EVIDENCE_PATH_PATTERN.test(evidencePath)) return null;
  try {
    return createHash('sha256').update(readFileSync(join(REPO_ROOT, ...evidencePath.split('/')))).digest('hex');
  } catch {
    return null;
  }
}
const DISTILLATE_PATH = join(REPO_ROOT, 'pipeline', 'fixtures', 'passage-terms-subset.json');

interface LoadedBattery {
  readonly validated: ValidatedBattery;
  readonly queriesSha256: string;
  readonly judgmentsSha256: string;
  /** Parsed judgments file, for the provenance lint (P6.5/B6). */
  readonly judgmentsParsed: unknown;
}

/**
 * G12 inputs. Missing or unparsable files surface as structural findings on
 * the gate rather than a loader throw, so the roster row stays honest.
 */
function loadBattery(floors: BatteryCategoryFloors | null): LoadedBattery {
  const read = (relativePath: string): { parsed: unknown; sha256: string } => {
    const path = join(REPO_ROOT, ...relativePath.split('/'));
    if (!existsSync(path)) return { parsed: undefined, sha256: '' };
    const bytes = readFileSync(path);
    let parsed: unknown;
    try {
      parsed = JSON.parse(bytes.toString('utf8')) as unknown;
    } catch {
      parsed = undefined;
    }
    return { parsed, sha256: createHash('sha256').update(bytes).digest('hex') };
  };
  const queries = read(BATTERY_QUERIES_PATH);
  const judgments = read(BATTERY_JUDGMENTS_PATH);
  return {
    validated: validateBattery(queries.parsed, judgments.parsed, floors),
    queriesSha256: queries.sha256,
    judgmentsSha256: judgments.sha256,
    judgmentsParsed: judgments.parsed,
  };
}

/**
 * Pinned snapshot shas for the judgment-provenance lint (P6.5/B6): one per
 * recognised vote source, read from the source's manifest. `null` marks a
 * manifest that could not be read, which the lint fails CLOSED on for any
 * vote-seeded row — an unverifiable snapshot mark must never verify.
 */
function loadPinnedVoteSnapshots(): PinnedVoteSnapshots {
  const shaBySource = new Map<string, string | null>();
  for (const [source, manifestPath] of VOTE_SOURCE_MANIFESTS) {
    const path = join(REPO_ROOT, ...manifestPath.split('/'));
    try {
      const parsed = JSON.parse(readFileSync(path, 'utf8')) as { sha256?: unknown };
      shaBySource.set(
        source,
        typeof parsed.sha256 === 'string' && parsed.sha256.length > 0 ? parsed.sha256 : null,
      );
    } catch {
      shaBySource.set(source, null);
    }
  }
  return { shaBySource };
}

/**
 * Rank-instrument reviewed documents (E5): the rank baseline pair is read on
 * EVERY run — an unapproved committed baseline must fail the fixture CI legs
 * too, not wait for an artifact run — and the file is distinguished from a
 * parse failure so "absent" (the honest pre-protocol state) never aliases
 * "unreadable".
 */
function readRankDocument(relativePath: string): unknown {
  const path = join(REPO_ROOT, ...relativePath.split('/'));
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as unknown;
  } catch {
    return 'unparsable';
  }
}

function loadDistillate(): DistillateFile | null {
  return existsSync(DISTILLATE_PATH) ? readJson<DistillateFile>(DISTILLATE_PATH) : null;
}

/**
 * Runs the probe set against a freshly built fixture artifact.
 *
 * Rebuilding rather than reusing a checked-in database is deliberate: the
 * gates must measure the code and data in THIS commit, and a stale binary
 * would let a broken build pass on yesterday's evidence.
 */
async function runProbeGates(
  budgets: Budgets,
  options: GauntletOptions,
  target: ResolvedGauntletTarget | null,
  battery: LoadedBattery,
): Promise<{
  readonly gates: readonly GateResult[];
  readonly identity: EngineIdentity;
  readonly builtArtifactBytes: number;
  /**
   * Distinct significant tokens in this artifact's LONGEST verse — the input
   * to G6's word-match floor check (0.16.0). Read from the artifact rather
   * than assumed, because the floor it derives is what keeps a verse that
   * does not say the typed word under every verse that does.
   */
  readonly longestVerseDistinctTokens: number | null;
  /** null on fixture-database runs: the battery measures a real artifact. */
  readonly batteryOutcomes: readonly BatteryQueryOutcome[] | null;
  /** Corpus presence per harmful guard; null whenever the battery did not run. */
  readonly batteryHarmfulPresence: ReadonlyMap<string, boolean> | null;
  /** Rank metrics over battery + golden-derived judgments; null without a battery run. */
  readonly rankMetrics: RankMetricsReport | null;
  /** NO_MEASURABLE_EFFECT detection outcome; null on fixture-database runs. */
  readonly noEffect: {
    readonly detection: NoEffectDetection;
    readonly findings: readonly GateFinding[];
  } | null;
}> {
  const probeFile = JSON.parse(readFileSync(join(EVAL_ROOT, 'probes', 'probes.json'), 'utf8')) as {
    probes: Probe[];
  };
  const runDirectory = target === null ? mkdtempSync(join(tmpdir(), 'sse-gauntlet-')) : null;
  try {
    const databasePath = target?.databasePath
      ?? buildFixtureDatabase(join(runDirectory!, `fixture-${process.pid}.db`)).path;
    const builtArtifactBytes = statSync(databasePath).size;
    const floorPort = openCorpus(databasePath);
    let longestVerseDistinctTokens: number | null = null;
    try {
      const row = (
        await floorPort.execute('SELECT MAX(distinct_token_count) AS longest FROM verses')
      ).rows[0];
      const longest = row?.longest;
      longestVerseDistinctTokens = typeof longest === 'number' ? longest : null;
    } finally {
      await floorPort.close();
    }
    const engine = await createEngine(openCorpus(databasePath));
    try {
      const evaluatedIdentity = {
        engineVersion: engine.engineVersion,
        corpusFingerprint: engine.corpusFingerprint,
        layerFingerprint: engine.layerFingerprint,
      };
      if (target !== null && JSON.stringify(evaluatedIdentity) !== JSON.stringify(target.identity.engine)) {
        throw new Error('Selected gauntlet target database engine identity does not match its verified descriptor.');
      }
      const { observations, orderedResults, latenciesMs } = await observeProbes(engine, probeFile.probes);
      const baseline: ProbeBaseline | null = existsSync(BASELINE_PATH)
        ? (JSON.parse(readFileSync(BASELINE_PATH, 'utf8')) as ProbeBaseline)
        : null;
      const approval = existsSync(BASELINE_APPROVAL_PATH)
        ? JSON.parse(readFileSync(BASELINE_APPROVAL_PATH, 'utf8')) as unknown
        : null;
      const approvalFindings = baseline === null
        ? []
        : validateProbeBaselineApproval({
          baseline,
          approval,
          baselineSha256: canonicalJsonSha256(baseline),
          probesSha256: canonicalJsonSha256(probeFile),
          evidenceSha256: approvalEvidenceSha256(approval),
          // Approval authenticates the baseline's own engine identity. An
          // explicit candidate/release target is expected to differ; G8 then
          // measures that exact target against the independently approved baseline.
          engine: {
            engineVersion: baseline.engineVersion,
            corpusFingerprint: baseline.corpusFingerprint,
            layerFingerprint: baseline.layerFingerprint,
          },
        });
      const measuredNoise = noiseGate({
        probes: probeFile.probes,
        observations,
        baseline,
        thresholds: budgets.noise,
      });
      const noise = approvalFindings.length === 0
        ? measuredNoise
        : {
          ...measuredNoise,
          status: 'fail' as const,
          summary: `${measuredNoise.summary}; ${approvalFindings.length} baseline approval issue(s)`,
          findings: [...(measuredNoise.findings ?? []), ...approvalFindings],
        };

      // This writes only the candidate baseline. It never writes the approval,
      // and --json/--require-admit are rejected with --update-baseline, so an
      // observed run cannot attest to the baseline it just generated.
      if (options.updateBaseline) {
        const next: ProbeBaseline = {
          corpusFingerprint: engine.corpusFingerprint,
          layerFingerprint: engine.layerFingerprint,
          engineVersion: engine.engineVersion,
          observations,
        };
        writeFileSync(BASELINE_PATH, `${JSON.stringify(next, null, 2)}
`, 'utf8');
        process.stderr.write(
          `Baseline updated: ${BASELINE_PATH}. Independent review must update ${BASELINE_APPROVAL_PATH}.\n`,
        );
      }

      // Same discipline for the G2 ordering snapshot: this writes only the
      // candidate snapshot, never the approval — writing the approval IS the
      // reviewer's act — and --json/--require-admit are rejected alongside it,
      // so a run cannot attest to the snapshot it just generated.
      if (options.updateOrderingSnapshot) {
        const next: OrderingSnapshot = {
          engineVersion: engine.engineVersion,
          corpusFingerprint: engine.corpusFingerprint,
          layerFingerprint: engine.layerFingerprint,
          probes: orderedResults,
        };
        writeFileSync(ORDERING_SNAPSHOT_PATH, `${JSON.stringify(next, null, 2)}
`, 'utf8');
        process.stderr.write(
          `Ordering snapshot updated: ${ORDERING_SNAPSHOT_PATH}. The reviewer must hand-write ` +
            `${ORDERING_SNAPSHOT_APPROVAL_PATH} — writing it is the approval act.\n`,
        );
      }

      const orderingSnapshot: OrderingSnapshot | null = existsSync(ORDERING_SNAPSHOT_PATH)
        ? (JSON.parse(readFileSync(ORDERING_SNAPSHOT_PATH, 'utf8')) as OrderingSnapshot)
        : null;
      const orderingApproval = existsSync(ORDERING_SNAPSHOT_APPROVAL_PATH)
        ? JSON.parse(readFileSync(ORDERING_SNAPSHOT_APPROVAL_PATH, 'utf8')) as unknown
        : null;
      const ordering = orderingSnapshotGate({
        snapshot: orderingSnapshot,
        approval: orderingApproval,
        evidenceSha256: approvalEvidenceSha256(orderingApproval),
        // An explicit candidate/release target intentionally differs from the
        // fixture identity the snapshot pins; only document integrity and the
        // tripwire apply on those runs, and the fixture-based CI legs keep
        // enforcing the orderings themselves.
        observed: target === null
          ? { identity: evaluatedIdentity, probes: orderedResults }
          : null,
      });

      const corpusFixtures = loadFixtures() as unknown as CorpusFixture[];
      // presenceOnly assertions (ruling supplement §3) measure a limit-50
      // window, so G3 gets a dedicated read-only instance — the same
      // discipline as the rank-metrics recall@50 instance below. Without it
      // the gate fails those assertions rather than skipping them.
      const presenceEngine = await createEngine(openCorpus(databasePath), {
        rankOptions: { limit: 50 },
      });
      let corpusGolden: GateResult;
      try {
        corpusGolden = await corpusGoldenGate(engine, corpusFixtures, { presenceEngine });
      } finally {
        await presenceEngine.close();
      }

      // The harm register runs on every target, on the default page, and is
      // always held to the page snapshot: harmRegisterForRun reads both files
      // itself, so no argument here can leave the snapshot out. Like the
      // ordering snapshot the page snapshot is written only from the fixture
      // database (parseGauntletOptions refuses the flag with an explicit
      // target) and never with --json.
      const harmRegister = await harmRegisterForRun(engine, REPO_ROOT, {
        ...(options.updatePageSnapshot ? { updatePageSnapshot: true } : {}),
        log: (line) => void process.stderr.write(line),
      });

      // Battery execution is explicit-target only, and only over a battery
      // that validated structurally — a malformed battery already fails G12
      // without an engine run.
      const batteryOutcomes = target !== null && battery.validated.findings.length === 0
        ? await runBattery(engine, battery.validated)
        : null;
      // Probed against the same engine instance the battery ran on, so a
      // guard is called vacuous only about the exact corpus it measured.
      const batteryHarmfulPresence = batteryOutcomes === null
        ? null
        : await probeHarmfulRefPresence(engine, battery.validated);

      // Rank metrics (E3): battery + golden-derived judgments against the
      // same artifact the battery measured. Recall@50 needs a second engine
      // instance at limit 50 — read-only, used for this metric alone.
      let rankMetrics: RankMetricsReport | null = null;
      if (batteryOutcomes !== null) {
        const engine50 = await createEngine(openCorpus(databasePath), { rankOptions: { limit: 50 } });
        try {
          const rangesOf = (results: readonly { targetId: string }[], limit: number): VerseRange[] =>
            results.slice(0, limit)
              .map((entry) => verseRangeOfTargetId(entry.targetId))
              .filter((range): range is VerseRange => range !== null);
          const top50For = async (queryText: string): Promise<VerseRange[]> => {
            const result = await engine50.research(queryText);
            return result.kind === 'discovery' ? rangesOf(result.results, 50) : [];
          };
          const inputs: RankQueryInput[] = [];
          const outcomesById = new Map(batteryOutcomes.map((outcome) => [outcome.id, outcome]));
          for (const batteryQuery of battery.validated.queries) {
            const outcome = outcomesById.get(batteryQuery.id);
            inputs.push({
              id: batteryQuery.id,
              category: batteryQuery.category,
              judged: batteryQuery.judged,
              top10: outcome?.kind === 'discovery' ? rangesOf(outcome.top, 10) : [],
              top50: await top50For(batteryQuery.query),
            });
          }
          for (const golden of deriveGoldenRankJudgments(corpusFixtures)) {
            const result = await engine.research(golden.query);
            inputs.push({
              id: golden.id,
              category: 'golden',
              judged: golden.judged,
              top10: result.kind === 'discovery' ? rangesOf(result.results, 10) : [],
              top50: await top50For(golden.query),
            });
          }
          rankMetrics = computeRankMetrics(inputs);
        } finally {
          await engine50.close();
        }
      }

      // NO_MEASURABLE_EFFECT detection runs on every explicit-target run.
      // Fixture runs are structurally out of scope: metrics need the
      // battery, and the G12 row there is not-applicable, which cannot
      // carry the skip findings honestly.
      const rankBaselinePath = join(REPO_ROOT, ...RANK_METRICS_BASELINE_PATH.split('/'));
      const noEffect = target === null
        ? null
        : detectNoMeasurableEffect({
          run: {
            corpusFingerprint: engine.corpusFingerprint,
            layerFingerprint: engine.layerFingerprint,
          },
          metrics: rankMetrics,
          rankBaseline: existsSync(rankBaselinePath)
            ? JSON.parse(readFileSync(rankBaselinePath, 'utf8')) as unknown
            : null,
          orderingApproval,
          currentProbeListsSha256: canonicalJsonSha256(orderedResults),
          probeBaseline: baseline === null
            ? null
            : {
              corpusFingerprint: baseline.corpusFingerprint,
              observationsSha256: canonicalJsonSha256(baseline.observations),
            },
          currentObservationsSha256: canonicalJsonSha256(observations),
          expectNoEffect: options.expectNoEffect ?? null,
        });

      // Same discipline as the other update flags: this writes only the
      // candidate baseline; the approval beside it is the reviewer's act
      // and no code path here may write it.
      if (options.updateRankBaseline) {
        if (rankMetrics === null) {
          throw new Error('--update-rank-baseline needs a structurally valid battery; fix the battery findings and re-run.');
        }
        const next = buildRankMetricsBaseline(
          {
            engineVersion: engine.engineVersion,
            corpusFingerprint: engine.corpusFingerprint,
            layerFingerprint: engine.layerFingerprint,
          },
          rankMetrics,
        );
        writeFileSync(rankBaselinePath, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
        process.stderr.write(
          `Rank-metrics baseline updated: ${rankBaselinePath}. The machine never writes the ` +
            'approval — an independent reviewer hand-authors it under the threshold protocol.\n',
        );
      }

      return {
        gates: [noise, latencyGate(latenciesMs, budgets.latency.p95Ms), corpusGolden, ordering, harmRegister],
        identity: evaluatedIdentity,
        builtArtifactBytes,
        longestVerseDistinctTokens,
        batteryOutcomes,
        batteryHarmfulPresence,
        rankMetrics,
        noEffect,
      };
    } finally {
      await engine.close();
    }
  } finally {
    if (runDirectory !== null) {
      rmSync(runDirectory, { force: true, recursive: true, maxRetries: 3, retryDelay: 100 });
    }
  }
}

async function main(): Promise<void> {
  const options = parseGauntletOptions(process.argv.slice(2));
  const target = resolveGauntletTarget(REPO_ROOT, options);
  const startedAt = new Date().toISOString();
  const startIdentity = captureRepositoryIdentity(REPO_ROOT, options);
  const markerPath = writeGauntletRunMarker(REPO_ROOT, startedAt, startIdentity);
  try {
    const budgets = readJson<Budgets>(join(EVAL_ROOT, 'budgets.json'));
    const fixtures = loadFixtures();
    const { concepts, anchors, fileCount, errors: ontologyErrors } = loadConcepts();

    // Doctrinal-guardrail data files (docs/DOCTRINAL-BASIS.md §5). Read as
    // contents-or-null so the checks themselves can report a missing file as
    // a loud flag instead of this loader throwing or silently passing.
    const reviewsPath = join(REPO_ROOT, ...DOCTRINAL_REVIEWS_PATH.split('/'));
    const watchlistPath = join(REPO_ROOT, ...FLAGGED_PAIRINGS_PATH.split('/'));
    const doctrinalReviewsContents = existsSync(reviewsPath) ? readFileSync(reviewsPath, 'utf8') : null;
    const flaggedPairingsContents = existsSync(watchlistPath) ? readFileSync(watchlistPath, 'utf8') : null;

    // Single-token-collapse acknowledgment record (plan P3.2 gate half):
    // contents-or-null for the same reason as the doctrinal files — the
    // check itself reports a missing file against the live collapse count.
    const lexiconInventoryPath = join(REPO_ROOT, ...LEXICON_INVENTORY_PATH.split('/'));
    const lexiconInventoryContents = existsSync(lexiconInventoryPath)
      ? readFileSync(lexiconInventoryPath, 'utf8')
      : null;

    const distillate = loadDistillate();

    // rankQuality thresholds and the rank-baseline approval pair (E5) are
    // file-level reviewed data, checked on every run. The premature-threshold
    // guard needs to know whether an approved baseline exists, so the pair is
    // read before the block is validated.
    const rankBaselineDocument = readRankDocument(RANK_METRICS_BASELINE_PATH);
    const rankApprovalDocument = readRankDocument(RANK_METRICS_APPROVAL_PATH);
    const rankQuality = validateRankQualityBlock(budgets.rankQuality, {
      rankBaselineEstablished: rankBaselineDocument !== null && rankApprovalDocument !== null,
    });

    const battery = loadBattery(rankQuality.thresholds?.battery.categoryFloors ?? null);
    // Judgment-label provenance lint (P6.5/B6): file-level reviewed-data
    // check, run in EVERY context like the structural validation — a
    // judgment row whose provenance is broken (or whose vote-snapshot mark
    // does not match the pinned manifest) fails the G12 roster row on
    // fixture CI legs too, never waiting for an artifact run.
    const judgmentProvenanceFindings = lintJudgmentProvenance(
      battery.judgmentsParsed,
      loadPinnedVoteSnapshots(),
    );
    const rankDocumentFindings = validateRankMetricsBaselineDocuments({
      baseline: rankBaselineDocument,
      approval: rankApprovalDocument,
      batteryQueriesSha256: battery.queriesSha256,
      batteryJudgmentsSha256: battery.judgmentsSha256,
      evidenceSha256: approvalEvidenceSha256(rankApprovalDocument),
    });
    const probeRun = await runProbeGates(budgets, options, target, battery);
    const rankQualityOutcome = probeRun.rankMetrics !== null && rankQuality.thresholds !== null
      ? evaluateRankQuality(rankQuality.thresholds, probeRun.rankMetrics)
      : null;
    // QR-8 (P5.7): the ms/ref acceptance criteria ride the same G12 row,
    // evaluated exactly when the battery executed and the reviewed block
    // validated. The tiers block supplies the reference-grammar label pins;
    // when it is unavailable the enforced grammar criterion is unmeasurable
    // (fail-closed), never half-checked.
    const batteryAcceptance = probeRun.batteryOutcomes !== null && rankQuality.thresholds !== null
      ? evaluateBatteryAcceptance({
          thresholds: rankQuality.thresholds,
          validated: battery.validated,
          outcomes: probeRun.batteryOutcomes,
          referenceGrammarPins: validateTiersBlock(budgets.tiers).config?.referenceGrammar ?? null,
        })
      : null;
    const probeGates = probeRun.gates;
    const g3 = mergeGateResults('Golden regression', [
      goldenGate(fixtures),
      probeGates[2]!,
      conceptCoverageGate(
        concepts.map(({ id, label }) => ({ id, label })),
        fixtures as unknown as CorpusFixture[],
      ),
    ]);
    const pageRows = loadPageRows();
    if (pageRows.errors.length > 0) {
      // The build refuses the same file; stop here rather than scan part of it.
      throw new Error(`ontology/aliases/${ANSWERS_FILE_NAME} is malformed:\n${pageRows.errors.join('\n')}`);
    }
    const g4Base =
      fileCount === 0
        ? notApplicable(
            'G4-collision',
            'Concept collision',
            'no concepts in ontology/concepts yet; gate is implemented and unit-tested',
          )
        : ontologyErrors.length > 0
          ? fail(
              'G4-collision',
              'Concept collision',
              'ontology failed to compile',
              ontologyErrors.map((message) => ({ message })),
            )
          : collisionGate(concepts, budgets.collision);
    // Doctrinal-guardrail sub-checks (docs/DOCTRINAL-BASIS.md §5), merged the
    // way concept-coverage merged into G3: review records ride G1 (they are
    // provenance for the human admission decision), the pairing watchlist
    // rides G4 (it grades the compiled ontology). Both warn like
    // G1b-reachability — loud flags, never a verdict flip. With no concepts
    // at all G4 stays a bare not-applicable: an empty ontology has no
    // pairings to scan, and merging a pass into an N/A would disguise it.
    const g1 = mergeGateResults('Provenance', [
      provenanceGate(budgets),
      doctrinalReviewRecordsCheck(
        loadManifestSet().sources.map((manifest) => manifest.id),
        doctrinalReviewsContents,
      ),
    ]);
    const g4 =
      fileCount === 0
        ? g4Base
        : mergeGateResults('Concept collision', [
            g4Base,
            // Deny-list over singleTokenCollapses (plan P3.2 gate half):
            // every collapse must be acknowledged in lexicon-inventory.yaml
            // or the row fails naming it; stale acknowledgments fail too.
            // Skipped while the ontology itself fails to compile — the
            // compile failure already rejects, and collapses computed from a
            // broken ontology would only produce confusing double findings.
            ...(ontologyErrors.length === 0
              ? [lexiconInventoryCheck(concepts, lexiconInventoryContents)]
              : []),
            flaggedPairingsCheck({
              concepts,
              anchors,
              ontologyCompiled: ontologyErrors.length === 0,
              watchlistFileContents: flaggedPairingsContents,
              pageRows: pageRows.rows,
            }),
            // The bare-word inventory rides G4 like the pairing watchlist —
            // it grades the compiled ontology — but BLOCKS: a concept
            // cannot ship without an explicit bare-word decision ("a pack
            // with no fixtures is rejected structurally", applied to bare
            // words). Skipped when the ontology failed to compile: the rows
            // key by compiled concept id, and grading them against a
            // half-compiled ontology would report phantom findings.
            ontologyErrors.length > 0
              ? notApplicable(
                  'G4-collision',
                  'Lexicon bare-word inventory',
                  'ontology failed to compile; the inventory check needs compiled concept ids',
                )
              : bareWordInventoryCheck({
                  concepts,
                  inventoryFileContents: lexiconInventoryContents,
                }),
          ]);
    // G2 is the determinism contract: the in-process replay AND the committed
    // ordering snapshot ride one roster row via mergeGateResults, the same way
    // concept coverage rides G3 — neither adds a roster row.
    const g2 = mergeGateResults('Determinism', [determinismGate(fixtures), probeGates[3]!]);
    const gates: GateResult[] = [
      g1,
      await reachabilityGate(options),
      g2,
      g3,
      g4,
      distinctivenessGate(distillate, budgets.distinctiveness),
      // G6 rides one roster row like G2/G3: the reviewed-constants half
      // compares the engine's constants against the signalBudgets mirror in
      // budgets.json (built incrementally by the 0.10.0 stages; honest N/A
      // only while the mirror block is absent); the property half needs no
      // data, so it always runs — this row never has a fully not-applicable
      // state.
      mergeGateResults('Signal budgets', [
        reviewedConstantsCheck(budgets.signalBudgets),
        // 0.16.0: the promise that a verse which does not hold the typed word
        // can never outrank one that does is arithmetic, and the arithmetic
        // depends on the artifact's longest verse. Re-derived here from the
        // artifact itself, so a future corpus with longer verses fails loudly
        // instead of quietly inverting the order.
        wordMatchFloorCheck(probeRun.longestVerseDistinctTokens),
        budgetsPropertyGate(),
      ]),
      correlationGate(),
      probeGates[0]!,
      saturationGate(distillate, budgets.saturation),
      sizeGate(budgets, probeRun.builtArtifactBytes),
      probeGates[1]!,
      // 13th row, its own row by design: merging G12 into G3 would let
      // mergeGateResults swallow a not-applicable battery beside passing
      // sub-results into a green row. Rank metrics ride this row (measured
      // and reported, no thresholds), together with any no-effect skip
      // findings, via withRankEvidence — which preserves the row's
      // explicit-target applicability where mergeGateResults would not.
      (() => {
        const g12 = batteryGate({
          validated: battery.validated,
          outcomes: probeRun.batteryOutcomes,
          harmfulPresence: probeRun.batteryHarmfulPresence,
          instrumentFindings: [
            ...rankQuality.findings,
            ...rankDocumentFindings,
            ...judgmentProvenanceFindings,
          ],
          context: { explicitTarget: target !== null },
        });
        return probeRun.rankMetrics === null
          ? g12
          : withRankEvidence(
              g12,
              probeRun.rankMetrics,
              probeRun.noEffect?.findings ?? [],
              rankQualityOutcome ?? undefined,
              batteryAcceptance ?? undefined,
            );
      })(),
      probeGates[4]!,
    ];

    const finishedAt = new Date().toISOString();
    const endIdentity = captureRepositoryIdentity(REPO_ROOT, options);
    if (!repositoryIdentitiesMatch(startIdentity, endIdentity)) {
      process.stderr.write(
        'Gauntlet repository identity changed while gates were running; refusing report and success exit.\n',
      );
      process.exitCode = 1;
      return;
    }

    const report = buildReport({
      gates,
      ...(probeRun.rankMetrics === null ? {} : { rankMetrics: probeRun.rankMetrics }),
      ...(rankQualityOutcome === null ? {} : { rankQuality: rankQualityOutcome.evaluations }),
      ...(probeRun.noEffect === null ? {} : { noMeasurableEffect: probeRun.noEffect.detection }),
    });
    process.stdout.write(`${report.markdown}\n`);

    if (options.jsonPath) {
      const identity = captureRunIdentity(REPO_ROOT, options, probeRun.identity, startIdentity, target?.identity);
      const batterySection: BatteryReportSection | undefined = probeRun.batteryOutcomes === null
        ? undefined
        : buildBatterySection({
          queriesSha256: battery.queriesSha256,
          judgmentsSha256: battery.judgmentsSha256,
          validated: battery.validated,
          outcomes: probeRun.batteryOutcomes,
        });
      // Tier attainment (E6) rides the report exactly when the battery
      // evidence does. Computed from the same raw inputs the standalone
      // tier-report tool recomputes from, so the embedded section is a
      // cross-checkable claim, never the only record.
      const tiersSection: TierReportSection | undefined = probeRun.batteryOutcomes === null
        ? undefined
        : computeTierReport({
          tiersConfig: validateTiersBlock(budgets.tiers).config,
          flagship: validateFlagship(
            existsSync(join(REPO_ROOT, ...FLAGSHIP_PATH.split('/')))
              ? JSON.parse(readFileSync(join(REPO_ROOT, ...FLAGSHIP_PATH.split('/')), 'utf8')) as unknown
              : undefined,
          ).queries,
          battery: battery.validated,
          thresholds: rankQuality.thresholds,
          fixtures: fixtures as unknown as CorpusFixture[],
          evidence: {
            batteryResults: probeRun.batteryOutcomes,
            gates,
            rankMetrics: probeRun.rankMetrics,
          },
        });
      writeMachineReportAtomically(
        resolveMachineReportPath(REPO_ROOT, options.jsonPath),
        buildMachineReport({
          startedAt,
          finishedAt,
          identity,
          report,
          ...(batterySection === undefined ? {} : { battery: batterySection }),
          ...(probeRun.rankMetrics === null ? {} : { rankMetrics: probeRun.rankMetrics }),
          ...(probeRun.noEffect === null ? {} : { noMeasurableEffect: probeRun.noEffect.detection }),
          ...(tiersSection === undefined ? {} : { tiers: tiersSection }),
        }),
      );
    }

    const summaryPath = process.env['GITHUB_STEP_SUMMARY'];
    if (summaryPath) {
      try {
        // Append so multiple jobs can contribute to one PR summary.
        appendFileSync(summaryPath, `\n${report.markdown}\n`);
      } catch {
        // A summary-write failure must never mask the gate verdict.
      }
    }

    process.exitCode = gauntletExitCode(
      report.verdict,
      options.requireAdmit,
      options.expectNoEffect !== undefined,
      // --pending-debt-ok relaxes --require-admit only when the report's
      // sole warnings are the G3 pending-fixture debt; see pendingDebtOnly.
      options.pendingDebtOk === true && pendingDebtOnly(report.gates),
    );
  } finally {
    removeGauntletRunMarker(markerPath);
  }
}

try {
  await main();
} catch (error) {
  if (error instanceof Error && /(?:Unknown gauntlet argument|Duplicate --|requires (?:a path|both|a reason)|mutually exclusive|space-free token|--pending-debt-ok requires|--update-(?:baseline|ordering-snapshot|rank-baseline) (?:cannot|requires))/.test(error.message)) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 2;
  } else {
    throw error;
  }
}
