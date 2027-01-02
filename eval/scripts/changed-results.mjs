/**
 * The changed-results report: every search whose first page of 25 differs
 * between two databases, each read by its own engine, in its rows, their order,
 * their text or their reasons. Over the audit set, every golden search, every
 * registered search and negative, and every search the new database has a page
 * for. It goes in the packet the maintainer signs.
 *
 *   node eval/scripts/changed-results.mjs --old <engine dist> --old-db <file> \
 *     --new <engine dist> --new-db <file> --queries <file> [--expect registered]
 *
 * `--expect registered` fails unless the searches that changed are exactly those
 * whose key is in eval/registers.json: none more, and none of them unchanged. It
 * also fails when nothing is registered or a page of the new database is not.
 */
import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { auditSearches, open, readArgs, same } from './two-engines.mjs';

const text = (value) => value.replaceAll('|', '\\|');
const names = (rows) => rows.slice(0, 3).map((row) => row.reference).join('; ') || 'nothing';

/** What differs between two answers to one search, or null. */
export function describeChange(before, after) {
  if (same(before) === same(after)) return null;
  const [left, right] = [before.results ?? [], after.results ?? []];
  const list = (rows) => rows.map((row) => row.reference);
  const what = [];
  if (before.kind !== after.kind) what.push(`${before.kind} became ${after.kind}`);
  if (same(list(left)) !== same(list(right))) what.push(same(list(left).sort()) === same(list(right).sort()) ? 'order' : 'passages');
  else if (same(left) !== same(right)) what.push(same(left.map((row) => row.reasons)) === same(right.map((row) => row.reasons)) ? 'details of a row' : 'reasons');
  if (same(before.corrections ?? []) !== same(after.corrections ?? [])) what.push('spelling correction');
  let place = 0;
  while (place < Math.max(left.length, right.length) && same(left[place]) === same(right[place])) place += 1;
  const rowsDiffer = same(left) !== same(right);
  return { what: what.join(', ') || 'other fields', place: rowsDiffer ? place + 1 : null, left, right };
}

/** What stops a release, given which searches changed and which keys are registered and have a page. */
export function notAsExpected({ changed, unchanged, registered, pages }) {
  return [
    ...(registered.size === 0 ? ['nothing is registered, so there is nothing to compare with'] : []),
    ...changed.filter(({ key }) => !registered.has(key)).map(({ search }) => `changed, but not registered: ${search}`),
    ...unchanged.filter(({ key }) => registered.has(key)).map(({ search }) => `registered, but its page did not change: ${search}`),
    ...pages.filter((key) => !registered.has(key)).map((key) => `the new database has a page for it, but it is not registered: ${key}`),
    ...[...registered].filter((key) => !pages.includes(key)).map((key) => `registered, but the new database has no page for it: ${key}`),
  ];
}

/** The keys of the database's whole-search pages; a database before schema 10 has none. */
function pageKeys(path) {
  const database = new DatabaseSync(path, { readOnly: true });
  try {
    const columns = database.prepare('PRAGMA table_info(curated_aliases)').all().map((column) => column.name);
    return columns.includes('answer_mode')
      ? database.prepare('SELECT DISTINCT normalized_raw AS key FROM curated_aliases WHERE answer_mode IS NOT NULL ORDER BY key').all().map((row) => row.key)
      : [];
  } finally {
    database.close();
  }
}

async function main() {
  const { args, need } = readArgs('--old', '--old-db', '--new', '--new-db', '--queries', '--expect');
  const expected = args.get('--expect');
  if (expected !== undefined && expected !== 'registered') throw new Error(`--expect ${expected} is not known`);
  const { normalizedPhrase } = await import(pathToFileURL(resolve(need('--new'), 'internal.js')).href);
  const old = await open(need('--old'), need('--old-db'));
  const now = await open(need('--new'), need('--new-db'));

  const { harm } = JSON.parse(readFileSync(new URL('../registers.json', import.meta.url), 'utf8'));
  const registered = new Set(harm.flatMap((entry) => entry.queries).map(normalizedPhrase));
  const pages = pageKeys(need('--new-db'));
  const searches = new Set([
    ...auditSearches(need('--queries')), ...harm.flatMap((entry) => [...entry.queries, ...(entry.negatives ?? []).map((each) => each.query)]), ...pages,
  ]);

  const [changed, unchanged, lines] = [[], [], []];
  for (const search of searches) {
    const change = describeChange(await old.engine.research(search), await now.engine.research(search));
    const key = normalizedPhrase(search);
    (change === null ? unchanged : changed).push({ search, key });
    if (change === null) continue;
    const { what, place, left, right } = change;
    lines.push(`| ${text(search)} | ${registered.has(key) ? 'yes' : 'no'} | ${what} | ${place ?? '-'} | ${left.length} to ${right.length} | ${names(left)} | ${names(right)} |`);
  }
  const about = ({ engine }) => `engine ${engine.engineVersion}, layer ${engine.layerFingerprint.slice(0, 8)}`;
  console.log(`# Changed results\n\nBefore: ${about(old)}. After: ${about(now)}. ${searches.size} searches compared, ${lines.length} changed; ${registered.size} keys registered, ${pages.length} with a page in the new database. The audit set: ${need('--queries')}, ${readFileSync(need('--queries'), 'utf8').split('\n').filter((line) => line.trim() !== '').length} lines.\n`);
  if (lines.length > 0) {
    console.log('| Search | Registered | What changed | First row that changed | Rows | First three before | First three after |\n|---|---|---|---|---|---|---|');
    console.log(lines.join('\n'));
  }
  if (expected !== undefined) {
    const wrong = notAsExpected({ changed, unchanged, registered, pages });
    console.log(wrong.length === 0 ? '\nExactly the registered searches changed.' : `\nSTOP. ${wrong.length} not as expected:\n${wrong.map((each) => `- ${each}`).join('\n')}`);
    process.exitCode = wrong.length === 0 ? 0 : 1;
  }
  await old.engine.close(); await now.engine.close();
}

if (process.argv[1] !== undefined && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) await main();
