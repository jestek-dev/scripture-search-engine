/** Shared by the scripts that compare two built engines over two databases. */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/** `--name value` pairs, only of the names given; `need` throws on a missing one. */
export function readArgs(...known) {
  const args = new Map();
  for (let index = 2; index < process.argv.length; index += 2) {
    const [name, value] = process.argv.slice(index, index + 2);
    if (!known.includes(name) || value === undefined) throw new Error(`${name} is not known, or has no value (known: ${known.join(', ')})`);
    args.set(name, value);
  }
  const need = (name) => { if (!args.has(name)) throw new Error(`missing ${name}`); return args.get(name); };
  return { args, need };
}

/** A read-only database that counts the statements it is asked. */
function port(path) {
  const database = new DatabaseSync(path, { readOnly: true });
  const prepared = new Map();
  return {
    count: 0,
    async execute(query, params = []) {
      this.count += 1;
      if (!prepared.has(query)) prepared.set(query, database.prepare(query));
      return { rows: prepared.get(query).all(...params) };
    },
    async close() { database.close(); },
  };
}

export async function open(dist, path) {
  const { createEngine } = await import(pathToFileURL(resolve(dist, 'index.js')).href);
  const database = port(path);
  const engine = await createEngine(database);
  return { engine, database, opening: database.count };
}

/** An answer as text, without the identities that differ by design. */
export const same = (value) => JSON.stringify(value, (key, each) =>
  (['engineVersion', 'corpusFingerprint', 'layerFingerprint'].includes(key) ? undefined : each));

/** The searches of a file, one a line, and those of every golden fixture. */
export function auditSearches(file) {
  const golden = readdirSync(join(ROOT, 'eval/golden')).filter((name) => name.endsWith('.json')).sort().flatMap((name) => {
    const fixture = JSON.parse(readFileSync(join(ROOT, 'eval/golden', name), 'utf8'));
    return [fixture.query, ...(fixture.additionalQueries ?? []), ...(fixture.referenceExpectations ?? []).map((each) => each.query)];
  }).filter((query) => query !== undefined);
  return [...new Set([...readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean), ...golden])];
}
