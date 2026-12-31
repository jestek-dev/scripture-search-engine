/**
 * P01 amendment B6, dry run. Asks the signing page's own code which earlier
 * baselines it would compare with on this checkout, and prints the digest of
 * the packet it would show. Writes no approval and no review record: it calls
 * reviewPacket() only, which saves the packet under eval/.runs/ (ignored).
 *
 *   npx tsx plans/P01-a-plus-engine/evidence/build/amendment-b/signing-dry-run.mts
 *
 * Compare its packet digest with an independent run of eval's own tool:
 *
 *   git show <merge base>:eval/baselines/probes.json > eval/.runs/probes-before.json
 *   npm run review-packet --workspace eval -- --before .runs/probes-before.json --after baselines/probes.json --out .runs/review-packet.md
 *   sha256sum eval/.runs/review-packet.md
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SigningOperations } from '../../../../../workbench/src/signingOperations.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const operations = new SigningOperations({ repoRoot });
const packet = await operations.reviewPacket();
console.log(JSON.stringify({
  mergeBase: packet.mergeBase,
  cases: packet.cases,
  prior: packet.prior,
  packetSha256: packet.packetSha256,
  packetPath: packet.packetPath,
  orderingChanged: packet.orderingDiff.probes.filter((probe) => probe.changed).length,
  orderingProbes: packet.orderingDiff.probes.length,
  unsignedMovement: {
    probes: packet.unsignedMovement.probes === null ? null : {
      packetSha256: packet.unsignedMovement.probes.packetSha256,
      lastSignedBlobSha1: packet.unsignedMovement.probes.lastSignedBlobSha1,
      mergeBaseBlobSha1: packet.unsignedMovement.probes.mergeBaseBlobSha1,
    },
    ordering: packet.unsignedMovement.ordering === null ? null : {
      changed: packet.unsignedMovement.ordering.probes.filter((probe) => probe.changed).length,
    },
  },
}, null, 2));
