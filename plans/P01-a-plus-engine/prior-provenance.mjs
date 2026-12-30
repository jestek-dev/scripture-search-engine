/**
 * Release step 3 of HANDOFF.md, after the two approvals are written and before
 * they are committed: names what the two regenerated baselines replace, which is
 * what main holds. The sign page names the baselines that were last SIGNED. These
 * differ now, because the virgin-birth pack regenerated main's baselines without a
 * signature, and CI refuses an approval that does not name main's own.
 *
 *   node plans/P01-a-plus-engine/prior-provenance.mjs [base, default origin/main]
 *
 * It changes the field `priorProvenance` and nothing else: no name, no reason and
 * no digest of what was reviewed. It stops when an approval is not for the
 * baseline beside it.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const canonical = (value) => value === null || typeof value !== 'object' ? JSON.stringify(value)
  : Array.isArray(value) ? `[${value.map(canonical).join(',')}]`
    : `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
const identity = ({ engineVersion, corpusFingerprint, layerFingerprint }) => ({ engineVersion, corpusFingerprint, layerFingerprint });

process.chdir(git('rev-parse', '--show-toplevel'));
const base = git('merge-base', process.argv[2] ?? 'origin/main', 'HEAD');
const written = ['probes', 'ordering.snapshot'].map((name) => {
  const path = `eval/baselines/${name}.json`;
  const approvalPath = `eval/baselines/${name}.approval.json`;
  const approval = JSON.parse(readFileSync(approvalPath, 'utf8'));
  if (canonical(approval.engine) !== canonical(identity(JSON.parse(readFileSync(path, 'utf8'))))) {
    throw new Error(`${approvalPath} is not an approval of the baseline beside it. Sign first.`);
  }
  const before = JSON.parse(git('show', `${base}:${path}`));
  const blob = git('rev-parse', `${base}:${path}`);
  approval.priorProvenance = name === 'probes'
    ? { baselineGitBlobSha1: blob, engine: identity(before) }
    : { snapshotGitBlobSha1: blob, probeListsSha256: createHash('sha256').update(canonical(before.probes)).digest('hex'), engine: identity(before) };
  return { approvalPath, text: `${JSON.stringify(approval, null, 2)}\n`, blob };
});
for (const { approvalPath, text, blob } of written) {
  writeFileSync(approvalPath, text);
  console.log(`${approvalPath}: replaces ${blob.slice(0, 8)}, as ${base.slice(0, 7)} holds it`);
}
