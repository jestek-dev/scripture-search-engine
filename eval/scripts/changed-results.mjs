/**
 * The changed-results report: every search whose first page of 25 differs
 * between two databases, each read by its own engine, in its rows, their order
 * or their reasons. Over the audit set, every golden search, and every
 * registered search and negative. It goes in the packet the maintainer signs.
 *
 *   node eval/scripts/changed-results.mjs --old <engine dist> --old-db <file> \
 *     --new <engine dist> --new-db <file> --queries <file> [--expect registered]
 *
 * `--expect registered` fails unless the searches that changed are exactly those
 * whose key is in eval/registers.json: none more, and none of them unchanged.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { auditSearches, open, readArgs, same } from './two-engines.mjs';

const { args, need } = readArgs();
const expected = args.get('--expect');
if (expected !== undefined && expected !== 'registered') throw new Error(`--expect ${expected} is not known`);
const { normalizedPhrase } = await import(pathToFileURL(resolve(need('--new'), 'internal.js')).href);
const old = await open(need('--old'), need('--old-db'));
const now = await open(need('--new'), need('--new-db'));

const { harm } = JSON.parse(readFileSync(new URL('../registers.json', import.meta.url), 'utf8'));
const keys = new Set(harm.flatMap((entry) => entry.queries).map(normalizedPhrase));
const searches = new Set([
  ...auditSearches(need('--queries')), ...harm.flatMap((entry) => [...entry.queries, ...(entry.negatives ?? []).map((each) => each.query)]),
]);

const names = (rows) => rows.slice(0, 3).map((row) => row.reference).join('; ') || 'nothing';
const lines = [];
const unexpected = [];
for (const search of searches) {
  const [before, after] = [await old.engine.research(search), await now.engine.research(search)];
  const registered = keys.has(normalizedPhrase(search));
  if (same(before) === same(after)) {
    if (registered) unexpected.push(`registered, but its page did not change: ${search}`);
    continue;
  }
  const [left, right] = [before.results ?? [], after.results ?? []];
  let place = 0;
  while (place < Math.max(left.length, right.length) && same(left[place]) === same(right[place])) place += 1;
  const kind = before.kind === after.kind ? '' : ` (${before.kind} became ${after.kind})`;
  lines.push(`| ${search} | ${registered ? 'yes' : '**no**'} | ${place + 1}${kind} | ${left.length} to ${right.length} | ${names(left)} | ${names(right)} |`);
  if (!registered) unexpected.push(`changed, but not registered: ${search}`);
}
const about = ({ engine }) => `engine ${engine.engineVersion}, layer ${engine.layerFingerprint.slice(0, 8)}`;
console.log(`# Changed results\n\nBefore: ${about(old)}. After: ${about(now)}. ${searches.size} searches compared, ${lines.length} changed, ${keys.size} keys registered.\n`);
if (lines.length > 0) {
  console.log('| Search | Registered | First place that changed | Rows | First three before | First three after |\n|---|---|---|---|---|---|');
  console.log(lines.join('\n'));
}
if (expected !== undefined) {
  console.log(unexpected.length === 0 ? '\nExactly the registered searches changed.' : `\nSTOP. ${unexpected.length} not as expected:\n${unexpected.map((each) => `- ${each}`).join('\n')}`);
}
await old.engine.close(); await now.engine.close();
process.exitCode = expected !== undefined && unexpected.length > 0 ? 1 : 0;
