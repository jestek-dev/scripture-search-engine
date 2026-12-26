// Lists every spelling correction the engine makes over a list of searches, so each
// can be read: is the "corrected" word what the person meant?
// Run from the repository root:
//   node_modules/.bin/tsx plans/P02-verse-connections/evidence/rev2/spelling-census.mts <searches.txt> <out.json>
// Env: ENGINE_DIST (default engine/dist), DB (default pipeline/output/fixture.db).
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.cwd();
const { createEngine } = await import(pathToFileURL(resolve(root, process.env.ENGINE_DIST ?? 'engine/dist', 'index.js')).href);
const db = new DatabaseSync(resolve(root, process.env.DB ?? 'pipeline/output/fixture.db'), { readOnly: true });
const port = { async execute(q: string, p: readonly unknown[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as unknown[] }; }, async close() {} };
const engine = await createEngine(port as never, {});
const searches = [...new Set(readFileSync(process.argv[2]!, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean))];
const rows: unknown[] = [];
const pairs = new Map<string, { typed: string; corrected: string; distance: number; searches: string[]; firstResult: string }>();
for (const q of searches) {
  const r: any = await engine.research(q);
  const cs = r.corrections ?? r.spellingCorrections ?? [];
  if (!cs.length) continue;
  const first = r.results?.[0];
  rows.push({ q, corrections: cs, first: first ? `${first.reference} (${first.reasons?.[0]?.label ?? ''})` : null });
  for (const c of cs) {
    const k = `${c.typed}>${c.corrected}`;
    const e = pairs.get(k) ?? { typed: c.typed, corrected: c.corrected, distance: c.distance, searches: [], firstResult: first ? first.reference : '' };
    e.searches.push(q); pairs.set(k, e);
  }
}
const out = { searches: searches.length, corrected: rows.length, distinctPairs: pairs.size, pairs: [...pairs.values()].sort((a, b) => a.typed.localeCompare(b.typed)), rows };
writeFileSync(process.argv[3]!, JSON.stringify(out, null, 1));
console.log('searches', out.searches, 'with a correction', out.corrected, 'distinct typed>corrected pairs', out.distinctPairs);
