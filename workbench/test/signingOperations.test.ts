/**
 * "Sign the baselines" (J39) — the signing flow's covenants, proven:
 *
 *  - every digest matches eval's own functions (imported here and compared),
 *  - the ordering approval is exact-keys v2 WITHOUT reviewPacketSha256 while
 *    the probe approval carries it,
 *  - priorProvenance is derived from git history via the committed approval's
 *    own digest binding — never a hardcoded commit,
 *  - reviewer prose is never prefilled, defaulted, or augmented,
 *  - review records with absolute local paths are refused BEFORE writing
 *    (the committed docs-governance guard would fail them after), and
 *  - writes are confined to the two approval paths plus docs/reviews/.
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { canonicalJsonSha256, validateProbeBaselineApproval } from '../../eval/src/gates/probes.js';
import { probeListsSha256, validateOrderingSnapshotApproval } from '../../eval/src/gates/orderingSnapshot.js';
import { renderBaselineReviewPacket, reviewPacketSha256 } from '../../eval/src/baselineReviewPacket.js';
import {
  ORDERING_APPROVAL_PATH,
  ORDERING_SNAPSHOT_PATH,
  PROBES_APPROVAL_PATH,
  PROBES_BASELINE_PATH,
  SigningOperations,
  SigningOperationsError,
  absoluteLocalPathFindings,
  guardedRepositoryWriteTarget,
  parseShownOrderingSnapshot,
  parseShownPacket,
  parseSigningForm,
  type SigningForm,
  type SigningIdentity,
} from '../src/signingOperations.js';

const temporaryDirectories: string[] = [];

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

const IDENTITY_A: SigningIdentity = {
  engineVersion: '0.1.0',
  corpusFingerprint: 'a'.repeat(64),
  layerFingerprint: 'b'.repeat(64),
};
const IDENTITY_B: SigningIdentity = {
  engineVersion: '0.2.0',
  corpusFingerprint: 'c'.repeat(64),
  layerFingerprint: 'd'.repeat(64),
};

function baselineFor(identity: SigningIdentity, top: readonly string[]) {
  return {
    corpusFingerprint: identity.corpusFingerprint,
    layerFingerprint: identity.layerFingerprint,
    engineVersion: identity.engineVersion,
    observations: [
      { id: 'probe-one', top: [...top], resultCount: top.length, weakReasonShare: 0.1, meanTopScore: 4.5 },
    ],
  };
}

function snapshotFor(identity: SigningIdentity, targetId: string) {
  return {
    engineVersion: identity.engineVersion,
    corpusFingerprint: identity.corpusFingerprint,
    layerFingerprint: identity.layerFingerprint,
    probes: [{ id: 'probe-one', results: [{ targetId, score: 4.5 }] }],
  };
}

function git(root: string, args: readonly string[]): string {
  return execFileSync('git', [...args], { cwd: root }).toString().trim();
}

function writeRepoFile(root: string, relativePath: string, value: unknown): void {
  const target = path.join(root, ...relativePath.split('/'));
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

/**
 * A tiny two-generation repository: generation A committed with approvals
 * binding it, then generation B baselines committed WITHOUT new approvals —
 * exactly the state the signing flow exists to close.
 */
function scaffoldSigningRepo(): string {
  const root = mkdtempSync(path.join(os.tmpdir(), 'sse-signing-test-'));
  temporaryDirectories.push(root);
  git(root, ['init', '--quiet']);
  git(root, ['config', 'user.email', 'signing-test@example.invalid']);
  git(root, ['config', 'user.name', 'Signing Test']);

  const priorBaseline = baselineFor(IDENTITY_A, ['X:1']);
  const priorSnapshot = snapshotFor(IDENTITY_A, 'X:1');
  const probeFile = { probes: [{ id: 'probe-one', query: 'a test query', kind: 'broad' }] };
  writeRepoFile(root, PROBES_BASELINE_PATH, priorBaseline);
  writeRepoFile(root, ORDERING_SNAPSHOT_PATH, priorSnapshot);
  writeRepoFile(root, 'eval/probes/probes.json', probeFile);
  writeRepoFile(root, 'eval/budgets.json', {
    noise: { maxTop10ChurnRatio: 0.4, maxWeakReasonShareIncrease: 0.15 },
  });
  writeRepoFile(root, PROBES_APPROVAL_PATH, {
    schema: 'scripture-search-engine/probe-baseline-approval/v1',
    baselineSha256: canonicalJsonSha256(priorBaseline),
    probesSha256: canonicalJsonSha256(probeFile),
    engine: IDENTITY_A,
    reviewer: 'prior reviewer',
    reviewedAt: '2026-08-01',
    rationale: 'prior approval',
    priorProvenance: null,
  });
  writeRepoFile(root, ORDERING_APPROVAL_PATH, {
    schema: 'scripture-search-engine/ordering-snapshot-approval/v1',
    snapshotSha256: canonicalJsonSha256(priorSnapshot),
    probeListsSha256: probeListsSha256(priorSnapshot.probes as never),
    engine: IDENTITY_A,
    reviewer: 'prior reviewer',
    reviewedAt: '2026-08-01',
    rationale: 'prior approval',
    priorProvenance: null,
  });
  git(root, ['add', '-A']);
  git(root, ['commit', '--quiet', '-m', 'generation A: baselines and approvals']);

  writeRepoFile(root, PROBES_BASELINE_PATH, baselineFor(IDENTITY_B, ['X:2', 'X:1']));
  writeRepoFile(root, ORDERING_SNAPSHOT_PATH, snapshotFor(IDENTITY_B, 'X:2'));
  git(root, ['add', '-A']);
  git(root, ['commit', '--quiet', '-m', 'generation B: regenerated baselines, approvals not yet signed']);
  return root;
}

function operationsFor(root: string, identity: SigningIdentity = IDENTITY_B): SigningOperations {
  return new SigningOperations({ repoRoot: root, deriveIdentity: async () => identity });
}

const FORM: SigningForm = {
  reviewerName: 'A Real Reviewer',
  reviewerContact: 'reviewer@example.invalid',
  independence: 'I did not author the generation-B change: not the data, not the code, not the proposal.',
  rationaleProbes: 'The probe movement adds one anchor at rank 1 and keeps the prior anchor; acceptable.',
  rationaleOrdering: 'The full-page reordering follows from the same reviewed movement; acceptable.',
  reviewNotes: '# J39 signing test record\n\nReviewed eval/.runs/signing-review-packet.md against eval/baselines/probes.json.',
  reviewedAt: '2026-08-27',
};

async function expectSigningError(promise: Promise<unknown>, code: string): Promise<SigningOperationsError> {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(SigningOperationsError);
    expect((error as SigningOperationsError).code).toBe(code);
    return error as SigningOperationsError;
  }
  throw new Error(`Expected SigningOperationsError ${code}, but the operation succeeded.`);
}

describe('signing status', () => {
  it('reports stale approvals with a plain verdict line naming both versions', async () => {
    const status = await operationsFor(scaffoldSigningRepo()).status();
    expect(status.verdict).toBe('stale');
    expect(status.verdictLine).toContain('bind engine 0.1.0');
    expect(status.verdictLine).toContain('signing will bind 0.2.0');
    expect(status.git?.dirty).toBe(false);
    expect(status.git?.head).toBeTruthy();
  });

  it('reports current approvals and refuses the packet when there is nothing to sign', async () => {
    const root = scaffoldSigningRepo();
    // Reset to generation A, where the approvals bind the committed baselines.
    git(root, ['checkout', '--quiet', 'HEAD~1', '--', PROBES_BASELINE_PATH, ORDERING_SNAPSHOT_PATH]);
    const operations = operationsFor(root, IDENTITY_A);
    const status = await operations.status();
    expect(status.verdict).toBe('current');
    await expectSigningError(operations.reviewPacket(), 'approvals_current');
  });

  it('refuses to sign when the committed baselines lag the derived identity', async () => {
    const operations = operationsFor(scaffoldSigningRepo(), {
      engineVersion: '0.3.0',
      corpusFingerprint: 'e'.repeat(64),
      layerFingerprint: 'f'.repeat(64),
    });
    const status = await operations.status();
    expect(status.verdict).toBe('baselines-behind');
    expect(status.verdictLine).toContain('regenerate them first');
    await expectSigningError(operations.preview(FORM), 'not_signable');
  });
});

describe('review packet and prior derivation', () => {
  it('derives the prior blobs from git via the committed approvals, and the packet digest matches eval', async () => {
    const root = scaffoldSigningRepo();
    const packet = await operationsFor(root).reviewPacket();
    expect(packet.prior.probes.blobSha1).toBe(git(root, ['rev-parse', `HEAD~1:${PROBES_BASELINE_PATH}`]));
    expect(packet.prior.ordering.blobSha1).toBe(git(root, ['rev-parse', `HEAD~1:${ORDERING_SNAPSHOT_PATH}`]));
    expect(packet.packetSha256).toBe(reviewPacketSha256(packet.packetMarkdown));
    // Byte parity with `sha256sum` on the saved packet, the reviewer's own re-check.
    const savedPacket = readFileSync(path.join(root, ...packet.packetPath.split('/')));
    expect(createHash('sha256').update(savedPacket).digest('hex')).toBe(packet.packetSha256);
    expect(packet.orderingDiff.probes).toEqual([
      { id: 'probe-one', changed: true, beforeTop: ['X:1@4.5'], afterTop: ['X:2@4.5'] },
    ]);
    expect(packet.orderingDiff.identityBefore.engineVersion).toBe('0.1.0');
    expect(packet.orderingDiff.identityAfter.engineVersion).toBe('0.2.0');
  });

  it('fails closed when no historical blob reproduces the digest the approval binds', async () => {
    const root = scaffoldSigningRepo();
    const approvalPath = path.join(root, ...PROBES_APPROVAL_PATH.split('/'));
    const approval = JSON.parse(readFileSync(approvalPath, 'utf8')) as Record<string, unknown>;
    approval['baselineSha256'] = '9'.repeat(64);
    writeFileSync(approvalPath, `${JSON.stringify(approval, null, 2)}\n`, 'utf8');
    await expectSigningError(operationsFor(root).reviewPacket(), 'prior_not_found');
  });
});

describe('preview and write', () => {
  it('computes every digest with eval\'s own functions and passes eval\'s own validators', async () => {
    const root = scaffoldSigningRepo();
    const operations = operationsFor(root);
    const preview = await operations.preview(FORM);

    const baseline = JSON.parse(readFileSync(path.join(root, ...PROBES_BASELINE_PATH.split('/')), 'utf8')) as never;
    const snapshot = JSON.parse(readFileSync(path.join(root, ...ORDERING_SNAPSHOT_PATH.split('/')), 'utf8')) as { probes: never };
    const probeFile = JSON.parse(readFileSync(path.join(root, 'eval', 'probes', 'probes.json'), 'utf8')) as never;
    expect(preview.digests.baselineSha256).toBe(canonicalJsonSha256(baseline));
    expect(preview.digests.probesSha256).toBe(canonicalJsonSha256(probeFile));
    expect(preview.digests.snapshotSha256).toBe(canonicalJsonSha256(snapshot));
    expect(preview.digests.probeListsSha256).toBe(probeListsSha256(snapshot.probes));

    await operations.write(FORM, preview.confirmDigest);

    const probesApproval = JSON.parse(readFileSync(path.join(root, ...PROBES_APPROVAL_PATH.split('/')), 'utf8')) as Record<string, unknown>;
    const orderingApproval = JSON.parse(readFileSync(path.join(root, ...ORDERING_APPROVAL_PATH.split('/')), 'utf8')) as Record<string, unknown>;
    const evidencePath = `docs/reviews/${FORM.reviewedAt}-j39-baseline-signing.md`;
    const evidenceBytes = readFileSync(path.join(root, ...evidencePath.split('/')));
    const evidenceSha256 = createHash('sha256').update(evidenceBytes).digest('hex');

    // The review record is the reviewer's text byte-for-byte plus one
    // trailing newline — nothing prefilled, nothing appended.
    expect(evidenceBytes.toString('utf8')).toBe(`${FORM.reviewNotes}\n`);

    // The gauntlet's own validators accept the written documents.
    const engine = IDENTITY_B;
    expect(validateProbeBaselineApproval({
      baseline,
      approval: probesApproval,
      baselineSha256: canonicalJsonSha256(baseline),
      probesSha256: canonicalJsonSha256(probeFile),
      engine,
      evidenceSha256,
    })).toEqual([]);
    expect(validateOrderingSnapshotApproval({
      snapshot: snapshot as never,
      approval: orderingApproval,
      snapshotSha256: canonicalJsonSha256(snapshot),
      probeListsSha256: probeListsSha256(snapshot.probes),
      engine,
      evidenceSha256,
    })).toEqual([]);

    // Probe approval binds the packet digest; the ordering approval is
    // exact-keys v2 and must NOT carry reviewPacketSha256.
    expect(typeof probesApproval['reviewPacketSha256']).toBe('string');
    expect(Object.keys(orderingApproval).sort()).toEqual([
      'engine', 'evidence', 'independence', 'priorProvenance', 'probeListsSha256',
      'rationale', 'reviewedAt', 'reviewerContact', 'reviewerName', 'schema', 'snapshotSha256',
    ]);
    expect(orderingApproval['schema']).toBe('scripture-search-engine/ordering-snapshot-approval/v2');

    // priorProvenance chains the derived git blobs and the prior identity.
    expect(probesApproval['priorProvenance']).toEqual({
      baselineGitBlobSha1: git(root, ['rev-parse', `HEAD~1:${PROBES_BASELINE_PATH}`]),
      engine: IDENTITY_A,
    });
    expect(orderingApproval['priorProvenance']).toEqual({
      snapshotGitBlobSha1: git(root, ['rev-parse', `HEAD~1:${ORDERING_SNAPSHOT_PATH}`]),
      probeListsSha256: probeListsSha256(snapshotFor(IDENTITY_A, 'X:1').probes as never),
      engine: IDENTITY_A,
    });
  });

  it('refuses a write whose confirm digest no longer matches the repository', async () => {
    const operations = operationsFor(scaffoldSigningRepo());
    await operations.preview(FORM);
    await expectSigningError(operations.write(FORM, 'a'.repeat(64)), 'stale_preview');
  });
});

describe('reviewer prose is never machine-authored', () => {
  it('refuses every empty or whitespace prose field', () => {
    for (const field of ['reviewerName', 'reviewerContact', 'independence', 'rationaleProbes', 'rationaleOrdering', 'reviewNotes'] as const) {
      for (const value of ['', '   \n ']) {
        expect(() => parseSigningForm({ ...FORM, [field]: value })).toThrowError(/never fills prose in/);
      }
    }
  });

  it('refuses a malformed review date and unknown fields', () => {
    expect(() => parseSigningForm({ ...FORM, reviewedAt: '2026-02-30' })).toThrowError(/YYYY-MM-DD/);
    expect(() => parseSigningForm({ ...FORM, reviewedAt: 'today' })).toThrowError(/YYYY-MM-DD/);
    expect(() => parseSigningForm({ ...FORM, surprise: 'x' })).toThrowError(/unsupported field/);
  });

  it('refuses review notes carrying absolute local paths, matching the docs-governance guard', () => {
    const machineLocal = [
      'see C:\\Users\\someone\\repo\\eval\\baselines\\probes.json',
      'see /home/someone/repo/eval/baselines/probes.json',
      'see /Users/someone/repo/eval/baselines/probes.json',
      'see /tmp/scratch/probes.json',
      'see file:///anywhere/at/all',
    ];
    for (const line of machineLocal) {
      expect(absoluteLocalPathFindings(line)).toHaveLength(1);
      expect(() => parseSigningForm({ ...FORM, reviewNotes: line })).toThrowError(/absolute local paths/);
    }
    expect(absoluteLocalPathFindings('see eval/.runs/signing-review-packet.md')).toHaveLength(0);
  });
});

describe('write-path guard', () => {
  it('permits exactly the two approval paths and docs/reviews records', async () => {
    const root = scaffoldSigningRepo();
    await expect(guardedRepositoryWriteTarget(root, PROBES_APPROVAL_PATH)).resolves.toContain('probes.approval.json');
    await expect(guardedRepositoryWriteTarget(root, ORDERING_APPROVAL_PATH)).resolves.toContain('ordering.snapshot.approval.json');
    await expect(guardedRepositoryWriteTarget(root, 'docs/reviews/2026-08-27-j39-baseline-signing.md')).resolves.toContain('j39-baseline-signing.md');
    for (const refused of [
      'eval/baselines/probes.json',
      'docs/reviews/../../engine/src/index.ts',
      'docs/reviews/nested/record.md',
      '/etc/passwd',
      'docs/reviews/.hidden.md',
      'CLAUDE.md',
    ]) {
      await expectSigningError(guardedRepositoryWriteTarget(root, refused), 'unsafe_path');
    }
  });

  it('refuses a docs/reviews that is a symlink out of the repository', async () => {
    const root = mkdtempSync(path.join(os.tmpdir(), 'sse-signing-symlink-'));
    temporaryDirectories.push(root);
    const outside = mkdtempSync(path.join(os.tmpdir(), 'sse-signing-outside-'));
    temporaryDirectories.push(outside);
    mkdirSync(path.join(root, 'docs'), { recursive: true });
    try {
      symlinkSync(outside, path.join(root, 'docs', 'reviews'), 'dir');
    } catch {
      // Platforms refusing symlink creation (e.g. Windows without the
      // privilege) cannot express this attack; nothing to prove there.
      return;
    }
    await expectSigningError(
      guardedRepositoryWriteTarget(root, 'docs/reviews/2026-08-27-j39-baseline-signing.md'),
      'unsafe_path',
    );
  });
});

/**
 * P01 amendment B6. The earlier baseline is decided for each of the two files
 * by itself, from the merge base with origin/main, and the packet and both
 * records use that one decision.
 */
describe('the earlier baseline is the one this change replaces (merge base with origin/main)', () => {
  const IDENTITY_M: SigningIdentity = {
    engineVersion: '0.1.5',
    corpusFingerprint: 'e'.repeat(64),
    layerFingerprint: 'f'.repeat(64),
  };
  const PROBE_FILE = { probes: [{ id: 'probe-one', query: 'a test query', kind: 'broad' }] };
  const NOISE = { maxTop10ChurnRatio: 0.4, maxWeakReasonShareIncrease: 0.15 };
  const at = (root: string, commit: string, relativePath: string) =>
    JSON.parse(git(root, ['show', `${commit}:${relativePath}`])) as never;
  /** Gives the repository a remote and says where its main is. */
  function originMainAt(root: string, commit: string): void {
    if (!git(root, ['remote']).split('\n').includes('origin')) git(root, ['remote', 'add', 'origin', 'https://example.invalid/repository.git']);
    git(root, ['update-ref', 'refs/remotes/origin/main', commit]);
  }
  /** What CI's provenance job requires of an approval, for the file it names (`.github/workflows/gauntlet.yml`). */
  function expectCiAccepts(root: string, mergeBase: string): void {
    const probes = JSON.parse(readFileSync(path.join(root, ...PROBES_APPROVAL_PATH.split('/')), 'utf8')) as { priorProvenance: Record<string, unknown> };
    const ordering = JSON.parse(readFileSync(path.join(root, ...ORDERING_APPROVAL_PATH.split('/')), 'utf8')) as { priorProvenance: Record<string, unknown> };
    const baseSnapshot = at(root, mergeBase, ORDERING_SNAPSHOT_PATH) as SigningIdentity & { probes: never };
    const baseBaseline = at(root, mergeBase, PROBES_BASELINE_PATH) as SigningIdentity;
    const triple = (value: SigningIdentity) => ({
      engineVersion: value.engineVersion, corpusFingerprint: value.corpusFingerprint, layerFingerprint: value.layerFingerprint,
    });
    expect(ordering.priorProvenance).toEqual({
      snapshotGitBlobSha1: git(root, ['rev-parse', `${mergeBase}:${ORDERING_SNAPSHOT_PATH}`]),
      probeListsSha256: probeListsSha256(baseSnapshot.probes),
      engine: triple(baseSnapshot),
    });
    expect(probes.priorProvenance).toEqual({
      baselineGitBlobSha1: git(root, ['rev-parse', `${mergeBase}:${PROBES_BASELINE_PATH}`]),
      engine: triple(baseBaseline),
    });
  }
  /** A signed, then main regenerated without a signature (M), then this change (B) on top. */
  function scaffoldUnsignedMain(onMain: readonly ('probes' | 'ordering')[] = ['probes', 'ordering']): { root: string; main: string } {
    const root = scaffoldSigningRepo();
    git(root, ['reset', '--quiet', '--hard', 'HEAD~1']);
    if (onMain.includes('probes')) writeRepoFile(root, PROBES_BASELINE_PATH, baselineFor(IDENTITY_M, ['X:3', 'X:1']));
    if (onMain.includes('ordering')) writeRepoFile(root, ORDERING_SNAPSHOT_PATH, snapshotFor(IDENTITY_M, 'X:3'));
    git(root, ['add', '-A']);
    git(root, ['commit', '--quiet', '-m', 'main: baselines regenerated, nobody signed']);
    const main = git(root, ['rev-parse', 'HEAD']);
    originMainAt(root, main);
    writeRepoFile(root, PROBES_BASELINE_PATH, baselineFor(IDENTITY_B, ['X:2', 'X:1']));
    writeRepoFile(root, ORDERING_SNAPSHOT_PATH, snapshotFor(IDENTITY_B, 'X:2'));
    git(root, ['add', '-A']);
    git(root, ['commit', '--quiet', '-m', 'this change: generation B']);
    return { root, main };
  }

  it('case 1, the usual train: main already holds these baselines, so the earlier one is the last signed', async () => {
    const root = scaffoldSigningRepo();
    const head = git(root, ['rev-parse', 'HEAD']);
    originMainAt(root, head);
    const operations = operationsFor(root);
    const packet = await operations.reviewPacket();
    expect(packet.cases).toEqual({ probes: 1, ordering: 1 });
    expect(packet.mergeBase).toMatchObject({ commit: head, originMain: head });
    expect(packet.unsignedMovement).toEqual({ probes: null, ordering: null });
    expect(packet.prior.probes.blobSha1).toBe(git(root, ['rev-parse', `HEAD~1:${PROBES_BASELINE_PATH}`]));
    const preview = await operations.preview(FORM);
    await operations.write(FORM, preview.confirmDigest);
    // Exactly what the same repository gives with no remote at all, which is what every test above runs.
    const bare = scaffoldSigningRepo();
    const without = await operationsFor(bare).preview(FORM);
    expect(preview.files).toEqual(without.files);
    expect((await operationsFor(bare).reviewPacket()).mergeBase).toMatchObject({ commit: null, originMain: null });
  });

  it('case 2: main holds a signed baseline that differs, and it is the earlier one for the packet and both records', async () => {
    const root = scaffoldSigningRepo();
    const mergeBase = git(root, ['rev-parse', 'HEAD~1']);
    originMainAt(root, mergeBase);
    const operations = operationsFor(root);
    const packet = await operations.reviewPacket();
    expect(packet.cases).toEqual({ probes: 2, ordering: 2 });
    expect(packet.mergeBase.commit).toBe(mergeBase);
    expect(packet.unsignedMovement).toEqual({ probes: null, ordering: null });
    const independent = reviewPacketSha256(renderBaselineReviewPacket({
      before: at(root, mergeBase, PROBES_BASELINE_PATH), after: at(root, 'HEAD', PROBES_BASELINE_PATH), probeFile: PROBE_FILE as never, noise: NOISE,
    }));
    expect(packet.packetSha256).toBe(independent);
    const preview = await operations.preview(FORM);
    expect(preview.digests.reviewPacketSha256).toBe(independent);
    await operations.write(FORM, preview.confirmDigest);
    expectCiAccepts(root, mergeBase);
  });

  it('case 3: main holds a baseline nobody signed; the packet starts from it, and the unsigned movement is shown and must be named', async () => {
    const { root, main } = scaffoldUnsignedMain();
    const operations = operationsFor(root);
    const packet = await operations.reviewPacket();
    expect(packet.cases).toEqual({ probes: 3, ordering: 3 });
    expect(packet.mergeBase).toMatchObject({ commit: main, originMain: main });
    // The packet the record names runs from main's baseline to this one.
    const independent = reviewPacketSha256(renderBaselineReviewPacket({
      before: at(root, main, PROBES_BASELINE_PATH), after: at(root, 'HEAD', PROBES_BASELINE_PATH), probeFile: PROBE_FILE as never, noise: NOISE,
    }));
    expect(packet.packetSha256).toBe(independent);
    expect(packet.prior.probes).toEqual({ blobSha1: git(root, ['rev-parse', `${main}:${PROBES_BASELINE_PATH}`]), engine: IDENTITY_M });
    expect(packet.orderingDiff.identityBefore.engineVersion).toBe('0.1.5');
    // What nobody signed: from the last signed baseline (A) to main's.
    const signed = git(root, ['rev-parse', `${main}~1`]);
    const unsigned = reviewPacketSha256(renderBaselineReviewPacket({
      before: at(root, signed, PROBES_BASELINE_PATH), after: at(root, main, PROBES_BASELINE_PATH), probeFile: PROBE_FILE as never, noise: NOISE,
    }));
    expect(packet.unsignedMovement.probes).toMatchObject({
      packetSha256: unsigned,
      lastSignedBlobSha1: git(root, ['rev-parse', `${signed}:${PROBES_BASELINE_PATH}`]),
      mergeBaseBlobSha1: git(root, ['rev-parse', `${main}:${PROBES_BASELINE_PATH}`]),
    });
    expect(unsigned).not.toBe(independent);
    const saved = readFileSync(path.join(root, ...packet.unsignedMovement.probes!.packetPath.split('/')));
    expect(createHash('sha256').update(saved).digest('hex')).toBe(unsigned);
    expect(packet.unsignedMovement.ordering).toMatchObject({
      probes: [{ id: 'probe-one', changed: true, beforeTop: ['X:1@4.5'], afterTop: ['X:3@4.5'] }],
      lastSignedBlobSha1: git(root, ['rev-parse', `${signed}:${ORDERING_SNAPSHOT_PATH}`]),
    });
    expect(packet.unsignedMovement.ordering!.identityBefore.engineVersion).toBe('0.1.0');
    expect(packet.unsignedMovement.ordering!.identityAfter.engineVersion).toBe('0.1.5');

    // A statement that does not name the unsigned movement is refused, and nothing is written.
    const refused = await expectSigningError(operations.preview(FORM), 'unsigned_movement_unnamed');
    expect(refused.message).toContain(unsigned);
    const named = { ...FORM, reviewNotes: `${FORM.reviewNotes}\n\nI also read the movement nobody signed, packet ${unsigned}.` };
    const preview = await operations.preview(named);
    expect(preview.digests.reviewPacketSha256).toBe(independent);
    await operations.write(named, preview.confirmDigest);
    expectCiAccepts(root, main);
    const approval = JSON.parse(readFileSync(path.join(root, ...PROBES_APPROVAL_PATH.split('/')), 'utf8')) as Record<string, unknown>;
    expect(approval['reviewPacketSha256']).toBe(independent);
    expect((approval['priorProvenance'] as { engine: unknown }).engine).toEqual(IDENTITY_M);
  });

  it('decides each file by itself: main moved one baseline without a signature and left the other signed', async () => {
    const { root, main } = scaffoldUnsignedMain(['probes']);
    const packet = await operationsFor(root).reviewPacket();
    expect(packet.cases).toEqual({ probes: 3, ordering: 2 });
    expect(packet.unsignedMovement.probes).not.toBeNull();
    expect(packet.unsignedMovement.ordering).toBeNull();
    expect(packet.prior.ordering.blobSha1).toBe(git(root, ['rev-parse', `${main}:${ORDERING_SNAPSHOT_PATH}`]));
    expect(packet.prior.ordering.engine).toEqual(IDENTITY_A);
  });

  it('refuses when the checkout has a remote and does not know its main', async () => {
    const root = scaffoldSigningRepo();
    git(root, ['remote', 'add', 'origin', 'https://example.invalid/repository.git']);
    const error = await expectSigningError(operationsFor(root).reviewPacket(), 'merge_base_unavailable');
    expect(error.message).toContain('git fetch origin main');
    await expectSigningError(operationsFor(root).preview(FORM), 'merge_base_unavailable');
  });
  /** B6-C1: what is signed is the packet that was shown, or nothing is. */
  describe('holds the preview and the write to the packet that was shown', () => {
    it('refuses both when origin/main moved after the packet was shown, and takes them when nothing moved', async () => {
      const { root, main } = scaffoldUnsignedMain();
      // As a fetch of the work branch alone leaves it: origin/main still at the last signed commit.
      originMainAt(root, `${main}~1`);
      const operations = operationsFor(root);
      const packet = await operations.reviewPacket();
      expect(packet.cases).toEqual({ probes: 2, ordering: 2 });
      expect(packet.shown).toEqual({
        packetSha256: packet.packetSha256, unsignedPacketSha256: null,
        priorProbesBlobSha1: packet.prior.probes.blobSha1, priorOrderingBlobSha1: packet.prior.ordering.blobSha1,
        lastSignedProbesBlobSha1: null, lastSignedOrderingBlobSha1: null,
      });
      const preview = await operations.preview(FORM, packet.shown);
      expect(preview.digests.reviewPacketSha256).toBe(packet.packetSha256);

      // `git fetch origin main`, with no reload of the page: the earlier baseline is now main's, which nobody signed.
      originMainAt(root, main);
      const refused = await expectSigningError(operations.preview(FORM, packet.shown), 'packet_changed');
      expect(refused.message).toContain('packetSha256');
      expect(refused.message).toContain('Generate the review packet again');
      // Naming the unsigned packet's digest, which this page never showed, does not get past it.
      const now = await operations.reviewPacket();
      expect(now.cases).toEqual({ probes: 3, ordering: 3 });
      const named = { ...FORM, reviewNotes: `${FORM.reviewNotes}\n\nPacket ${now.shown.unsignedPacketSha256}.` };
      await expectSigningError(operations.preview(named, packet.shown), 'packet_changed');
      // Nor does a write that confirms the earlier preview.
      await expectSigningError(operations.write(FORM, preview.confirmDigest, packet.shown), 'packet_changed');
      expect(git(root, ['status', '--porcelain', '--', 'docs', PROBES_APPROVAL_PATH, ORDERING_APPROVAL_PATH])).toBe('');
      // With the packet generated again and read, the same reviewer signs what is shown now.
      const again = await operations.preview(named, now.shown);
      expect(again.digests.reviewPacketSha256).toBe(now.packetSha256);
      await operations.write(named, again.confirmDigest, now.shown);
      expectCiAccepts(root, main);
    });

    it('catches a change in the ordering snapshot alone, which no packet digest shows', async () => {
      const { root, main } = scaffoldUnsignedMain(['ordering']);
      originMainAt(root, `${main}~1`);
      const operations = operationsFor(root);
      const packet = await operations.reviewPacket();
      originMainAt(root, main);
      const refused = await expectSigningError(operations.preview(FORM, packet.shown), 'packet_changed');
      // The probe baseline on main is the signed one still, so the packet's own digest did not move.
      expect((await operations.reviewPacket()).packetSha256).toBe(packet.packetSha256);
      expect(refused.message).toContain('priorOrderingBlobSha1');
      expect(refused.message).not.toContain('packetSha256');
    });

    it('reads what was shown strictly: every digest present and well formed', () => {
      const shown = {
        packetSha256: 'a'.repeat(64), unsignedPacketSha256: null, priorProbesBlobSha1: 'b'.repeat(40), priorOrderingBlobSha1: 'c'.repeat(40),
        lastSignedProbesBlobSha1: null, lastSignedOrderingBlobSha1: 'd'.repeat(40),
      };
      expect(parseShownPacket(shown)).toEqual(shown);
      const { lastSignedOrderingBlobSha1: _dropped, ...without } = shown;
      for (const bad of [undefined, null, 'x', {}, without, { ...shown, packetSha256: null }, { ...shown, packetSha256: 'A'.repeat(64) },
        { ...shown, priorProbesBlobSha1: 'b'.repeat(64) }, { ...shown, unsignedPacketSha256: '' }, { ...shown, extra: 'x' }]) {
        try {
          parseShownPacket(bad);
          throw new Error(`accepted ${JSON.stringify(bad)}`);
        } catch (error) {
          expect(error, JSON.stringify(bad)).toBeInstanceOf(SigningOperationsError);
          expect((error as SigningOperationsError).code).toBe('packet_not_shown');
        }
      }
      // The form itself carries it beside the reviewer's fields, as it carries confirmDigest.
      expect(() => parseSigningForm({ ...FORM, shown, confirmDigest: 'x' })).not.toThrow();
    });

    it('catches an ordering snapshot edited after the packet was shown, its identity untouched (B6-C8)', async () => {
      const { root } = scaffoldUnsignedMain();
      const operations = operationsFor(root);
      const packet = await operations.reviewPacket();
      // Case 3: the notes name the packet of what nobody signed.
      const FORM_NAMING = (shownNow: typeof packet): SigningForm => ({ ...FORM, reviewNotes: `${FORM.reviewNotes}\n\nPacket ${shownNow.shown.unsignedPacketSha256}.` });
      expect(packet.shownOrderingSnapshotSha256).toBe(canonicalJsonSha256(at(root, 'HEAD', ORDERING_SNAPSHOT_PATH)));
      const preview = await operations.preview(FORM_NAMING(packet), packet.shown, packet.shownOrderingSnapshotSha256);
      // The same engine identity, another order: the packet and every earlier blob are as they were shown.
      writeRepoFile(root, ORDERING_SNAPSHOT_PATH, snapshotFor(IDENTITY_B, 'X:1'));
      expect((await operations.reviewPacket()).shown).toEqual(packet.shown);
      const refused = await expectSigningError(operations.preview(FORM_NAMING(packet), packet.shown, packet.shownOrderingSnapshotSha256), 'packet_changed');
      expect(refused.message).toContain('(orderingSnapshotSha256)');
      await expectSigningError(operations.write(FORM_NAMING(packet), preview.confirmDigest, packet.shown, packet.shownOrderingSnapshotSha256), 'packet_changed');
      // Generated again and read, it is what is shown now.
      const now = await operations.reviewPacket();
      expect(now.shownOrderingSnapshotSha256).not.toBe(packet.shownOrderingSnapshotSha256);
      await operations.preview(FORM_NAMING(now), now.shown, now.shownOrderingSnapshotSha256);
    });

    it('reads the shown ordering digest strictly, and the form carries it', () => {
      expect(parseShownOrderingSnapshot('a'.repeat(64))).toBe('a'.repeat(64));
      for (const bad of [undefined, null, '', 'A'.repeat(64), 'a'.repeat(40), 7, {}]) {
        try {
          parseShownOrderingSnapshot(bad);
          throw new Error(`accepted ${JSON.stringify(bad)}`);
        } catch (error) {
          expect(error, JSON.stringify(bad)).toBeInstanceOf(SigningOperationsError);
          expect((error as SigningOperationsError).code).toBe('packet_not_shown');
        }
      }
      expect(() => parseSigningForm({ ...FORM, shownOrderingSnapshotSha256: 'a'.repeat(64) })).not.toThrow();
    });

    it('is passed by both routes: the preview and the write read both and hand both on (B6-C9)', () => {
      // `shown` is optional in preview() and write() so that the operations can be tested alone; the page's
      // protection is the two routes passing it. A route that stopped doing so would sign unseen and no other test
      // here would notice, so the routes are held to it as they are written.
      const server = readFileSync(path.join(import.meta.dirname, '..', 'src', 'server.ts'), 'utf8');
      const reads = "const shown = parseShownPacket(isPlainObject(body) ? body['shown'] : undefined);";
      const readsOrdering = "const shownOrdering = parseShownOrderingSnapshot(isPlainObject(body) ? body['shownOrderingSnapshotSha256'] : undefined);";
      expect(server.split(reads)).toHaveLength(3);
      expect(server.split(readsOrdering)).toHaveLength(3);
      expect(server.match(/signingOperations\.preview\(([^)]*)\)/g)).toEqual(['signingOperations.preview(form, shown, shownOrdering)']);
      expect(server.match(/signingOperations\.write\(([^)]*)\)/g)).toEqual(['signingOperations.write(form, confirmDigest, shown, shownOrdering)']);
    });
  });

  /** B6-C2, C3, C5: where main's file cannot be established the page refuses; it never falls back to the last signed baseline. */
  describe('never guesses what main holds', () => {
    it('says so only of a checkout with no remote at all', async () => {
      const packet = await operationsFor(scaffoldSigningRepo()).reviewPacket();
      expect(packet.mergeBase).toMatchObject({ commit: null, originMain: null });
      expect(packet.mergeBase.note).toContain('no remote at all');
      expect(packet.cases).toEqual({ probes: 1, ordering: 1 });
    });

    it('refuses a checkout whose remote is not named origin, though main there holds an unsigned baseline', async () => {
      const { root, main } = scaffoldUnsignedMain();
      git(root, ['remote', 'rename', 'origin', 'github']);
      git(root, ['update-ref', 'refs/remotes/github/main', main]);
      const error = await expectSigningError(operationsFor(root).reviewPacket(), 'merge_base_unavailable');
      expect(error.message).toContain('(github) but none named origin');
      await expectSigningError(operationsFor(root).preview(FORM), 'merge_base_unavailable');
    });

    it('refuses when origin/main shares no commit with this checkout, as in a shallow clone, and says how to deepen it', async () => {
      const root = scaffoldSigningRepo();
      const unrelated = git(root, ['commit-tree', git(root, ['rev-parse', 'HEAD^{tree}']), '-m', 'a history this checkout does not reach']);
      originMainAt(root, unrelated);
      const error = await expectSigningError(operationsFor(root).reviewPacket(), 'merge_base_unavailable');
      expect(error.message).toContain('git fetch --unshallow origin');
      expect(error.message).not.toContain('is not known');
    });

    it('refuses when the baseline at the merge base cannot be read, instead of taking the last signed one', async () => {
      const { root, main } = scaffoldUnsignedMain();
      // The object is gone, as in a partial clone: the commit lists the file and git cannot hand it over.
      const blob = git(root, ['rev-parse', `${main}:${PROBES_BASELINE_PATH}`]);
      rmSync(path.join(root, '.git', 'objects', blob.slice(0, 2), blob.slice(2)));
      const error = await expectSigningError(operationsFor(root).reviewPacket(), 'merge_base_unreadable');
      expect(error.message).toContain(PROBES_BASELINE_PATH);
      await expectSigningError(operationsFor(root).preview(FORM), 'merge_base_unreadable');
    });

    it('refuses when the baseline at the merge base is not JSON', async () => {
      const root = scaffoldSigningRepo();
      git(root, ['reset', '--quiet', '--hard', 'HEAD~1']);
      writeFileSync(path.join(root, ...ORDERING_SNAPSHOT_PATH.split('/')), '{ not json');
      git(root, ['add', '-A']);
      git(root, ['commit', '--quiet', '-m', 'main: a broken snapshot']);
      originMainAt(root, git(root, ['rev-parse', 'HEAD']));
      writeRepoFile(root, PROBES_BASELINE_PATH, baselineFor(IDENTITY_B, ['X:2', 'X:1']));
      writeRepoFile(root, ORDERING_SNAPSHOT_PATH, snapshotFor(IDENTITY_B, 'X:2'));
      git(root, ['add', '-A']);
      git(root, ['commit', '--quiet', '-m', 'this change: generation B']);
      const error = await expectSigningError(operationsFor(root).reviewPacket(), 'merge_base_unreadable');
      expect(error.message).toContain(ORDERING_SNAPSHOT_PATH);
    });

    it('refuses a first baseline: the merge base holds none, and this page does not sign a bootstrap', async () => {
      const root = scaffoldSigningRepo();
      git(root, ['reset', '--quiet', '--hard', 'HEAD~1']);
      git(root, ['rm', '--quiet', PROBES_BASELINE_PATH]);
      git(root, ['commit', '--quiet', '-m', 'main: no probe baseline']);
      originMainAt(root, git(root, ['rev-parse', 'HEAD']));
      writeRepoFile(root, PROBES_BASELINE_PATH, baselineFor(IDENTITY_B, ['X:2', 'X:1']));
      writeRepoFile(root, ORDERING_SNAPSHOT_PATH, snapshotFor(IDENTITY_B, 'X:2'));
      git(root, ['add', '-A']);
      git(root, ['commit', '--quiet', '-m', 'this change: generation B']);
      const error = await expectSigningError(operationsFor(root).reviewPacket(), 'bootstrap_unsupported');
      expect(error.message).toContain(PROBES_BASELINE_PATH);
    });

    it('refuses when the approval on main binds main\'s own file for another engine, so that no unsigned movement could be shown', async () => {
      const root = scaffoldSigningRepo();
      git(root, ['reset', '--quiet', '--hard', 'HEAD~1']);
      const onMain = baselineFor(IDENTITY_M, ['X:3', 'X:1']);
      writeRepoFile(root, PROBES_BASELINE_PATH, onMain);
      const approval = JSON.parse(readFileSync(path.join(root, ...PROBES_APPROVAL_PATH.split('/')), 'utf8')) as Record<string, unknown>;
      // The digest of main's file, and the identity of the one before it.
      writeRepoFile(root, PROBES_APPROVAL_PATH, { ...approval, baselineSha256: canonicalJsonSha256(onMain) });
      git(root, ['add', '-A']);
      git(root, ['commit', '--quiet', '-m', 'main: regenerated, with an approval that names the wrong engine']);
      originMainAt(root, git(root, ['rev-parse', 'HEAD']));
      writeRepoFile(root, PROBES_BASELINE_PATH, baselineFor(IDENTITY_B, ['X:2', 'X:1']));
      writeRepoFile(root, ORDERING_SNAPSHOT_PATH, snapshotFor(IDENTITY_B, 'X:2'));
      git(root, ['add', '-A']);
      git(root, ['commit', '--quiet', '-m', 'this change: generation B']);
      const error = await expectSigningError(operationsFor(root).reviewPacket(), 'prior_not_found');
      expect(error.message).toContain('another engine identity');
    });
  });

  it('signs through an unsigned movement of the ordering snapshot alone: it is shown, and there is no packet digest to name (B6-C7)', async () => {
    const { root, main } = scaffoldUnsignedMain(['ordering']);
    const operations = operationsFor(root);
    const packet = await operations.reviewPacket();
    expect(packet.cases).toEqual({ probes: 2, ordering: 3 });
    expect(packet.unsignedMovement.probes).toBeNull();
    expect(packet.unsignedMovement.ordering).toMatchObject({
      probes: [{ id: 'probe-one', changed: true, beforeTop: ['X:1@4.5'], afterTop: ['X:3@4.5'] }],
      mergeBaseBlobSha1: git(root, ['rev-parse', `${main}:${ORDERING_SNAPSHOT_PATH}`]),
    });
    expect(packet.shown.unsignedPacketSha256).toBeNull();
    expect(packet.shown.lastSignedOrderingBlobSha1).toBe(git(root, ['rev-parse', `${main}~1:${ORDERING_SNAPSHOT_PATH}`]));
    // Plain notes are taken: the amendment gives only the probe packet a digest.
    const preview = await operations.preview(FORM, packet.shown);
    await operations.write(FORM, preview.confirmDigest, packet.shown);
    expectCiAccepts(root, main);
  });
});
