// Prints the first results of each search with every reason and its points, so the
// worked examples in DESIGN.md can be checked line by line.
// Run from the repository root:
//   node_modules/.bin/tsx plans/P02-verse-connections/evidence/rev2/show-reasons.mts "want to give up|hope" [rows]
// Env: ENGINE_DIST (default engine/dist), DB (default pipeline/output/fixture.db).
import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.cwd();
const { createEngine } = await import(pathToFileURL(resolve(root, process.env.ENGINE_DIST ?? 'engine/dist', 'index.js')).href);
const db = new DatabaseSync(resolve(root, process.env.DB ?? 'pipeline/output/fixture.db'), { readOnly: true });
const port = { async execute(q: string, p: readonly unknown[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as unknown[] }; }, async close() {} };
const engine = await createEngine(port as never, {});
const rows = Number(process.argv[3] ?? 3);
for (const q of (process.argv[2] ?? '').split('|')) {
  const r: any = await engine.research(q);
  console.log(`\n${q}  (kind ${r.kind}, ${r.results?.length ?? 0} rows)`);
  for (const x of (r.results ?? []).slice(0, rows)) {
    console.log(`  ${x.reference}  ${x.score.toFixed(1)}`);
    for (const z of x.reasons) console.log(`      ${z.points.toFixed(1)}  ${z.family}  ${z.label}`);
  }
}
