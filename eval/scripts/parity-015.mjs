/**
 * Line 3.3 of P01 rev 5: engine 0.15.0 answers every call as 0.14.0 did, on a
 * database with no page rows. Two built engines, two databases (which may be
 * the same file), one list of searches; every difference is printed and any one
 * of them fails the run. The number of statements is compared too (line 3.5).
 *
 *   node eval/scripts/parity-015.mjs --old <engine dist> --old-db <file> \
 *     --new <engine dist> --new-db <file> --queries <file> [--part i/n]
 */
import { DatabaseSync } from 'node:sqlite';

import { auditSearches, open, readArgs, same } from './two-engines.mjs';

const { args, need } = readArgs('--old', '--old-db', '--new', '--new-db', '--queries', '--part');
const [part, parts] = (args.get('--part') ?? '1/1').split('/').map(Number);
const old = await open(need('--old'), need('--old-db'));
const now = await open(need('--new'), need('--new-db'));
const queries = auditSearches(need('--queries'));
const names = new DatabaseSync(need('--new-db'), { readOnly: true });
const total = names.prepare('SELECT COUNT(*) AS n FROM verses').get().n;
const references = names.prepare(`SELECT b.name || ' ' || (v.verse_id / 1000 % 1000) || ':' || (v.verse_id % 1000) AS ref
  FROM (SELECT verse_id, ROW_NUMBER() OVER (ORDER BY verse_id) AS place FROM verses) v JOIN books b ON b.id = v.verse_id / 1000000
  WHERE v.place % ? = 1 ORDER BY v.verse_id LIMIT 300`).all(Math.floor(total / 300)).map((row) => row.ref);
names.close();

const calls = [
  ...queries.flatMap((query) => [
    ['research', query, (engine) => engine.research(query)], ['themes', query, (engine) => engine.themes(query)],
    ['forSong', query, (engine) => engine.forSong({ title: query })], ['passage', query, (engine) => engine.passage(query)],
  ]),
  // References, and near misses of them, never reach the alias step in either engine.
  ...[...references, 'Romans 99', 'john 3:99', 'phillipians 4 13', 'habbakuk', '3 16', 'psalm 23 comfort'].flatMap((ref) => [
    ['related', ref, (engine) => engine.related(ref)], ['research', ref, (engine) => engine.research(ref)],
    ['passage', ref, (engine) => engine.passage(ref)], ['themes', ref, (engine) => engine.themes(ref)],
  ]),
].filter((_, index) => Math.floor(index / 4) % parts === part - 1);

const made = {};
const differ = {};
let statements = 0;
for (const [method, input, call] of calls) {
  const run = async ({ engine, database }) => {
    const before = database.count;
    const output = same(await call(engine));
    return [output, database.count - before];
  };
  const [before, after] = [await run(old), await run(now)];
  made[method] = (made[method] ?? 0) + 1;
  if (before[0] !== after[0]) { differ[method] = (differ[method] ?? 0) + 1; console.log(`DIFFERS ${method}: ${input}`); }
  if (before[1] !== after[1]) { statements += 1; console.log(`STATEMENTS ${method}: ${input}: ${before[1]} then ${after[1]}`); }
}
console.log(JSON.stringify({
  part: `${part}/${parts}`, old: old.engine.engineVersion, oldLayer: old.engine.layerFingerprint, new: now.engine.engineVersion, newLayer: now.engine.layerFingerprint,
  searches: queries.length, references: references.length, calls: made, differences: differ, statementCountsThatDiffer: statements,
  openingStatements: [old.opening, now.opening],
}));
await old.engine.close(); await now.engine.close();
process.exit(Object.keys(differ).length > 0 || statements > 0 || now.opening > old.opening + 1 ? 1 : 0);
