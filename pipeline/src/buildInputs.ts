/**
 * The pinned sources `buildArtifact` reads, by manifest id.
 *
 * The fetch may go on without a source that upstream removed only if no build
 * step reads it, so that question needs one answer in one place. The list
 * cannot fall behind the build: `readVerified`, the only way the build opens a
 * pinned source, refuses an id that is not here.
 */

import { EXPOSITION_SOURCES } from './expositionSources.js';

const BUILD_INPUTS: ReadonlySet<string> = new Set([
  'web',
  'openbible-topics',
  'openbible-xrefs',
  'openbible-sections',
  'tsk-text',
  ...EXPOSITION_SOURCES.map((spec) => spec.id),
]);

export function buildReads(id: string): boolean {
  return BUILD_INPUTS.has(id);
}
