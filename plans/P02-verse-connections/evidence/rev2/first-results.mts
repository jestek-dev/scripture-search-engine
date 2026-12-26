// Prints the first results of each search given on the command line, with the first reason of each.
//   tsx first-results.mts <repo> "search one" "search two" ...
// Env: ROWS (default 4) how many results to print; DB (default <repo>/pipeline/output/fixture.db);
//      FIND="Book 1:2,Book 3:4" prints instead the position (1-25) of each named reference, or "-".
import { DatabaseSync } from 'node:sqlite';
const repo = process.argv[2]!;
const { createEngine } = await import(repo + '/engine/dist/index.js');
const db = new DatabaseSync(process.env.DB ?? repo + '/pipeline/output/fixture.db', { readOnly: true });
const e = await createEngine({ async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} });
const rows = Number(process.env.ROWS ?? '4');
const find = (process.env.FIND ?? '').split(',').map((s) => s.trim()).filter(Boolean);
for (const q of process.argv.slice(3)) {
  const r = (await e.research(q)).results ?? [];
  if (find.length) {
    console.log(q.padEnd(34), '=>', find.map((f) => { const i = r.findIndex((x: any) => String(x.reference).startsWith(f)); return `${f}: ${i < 0 ? '-' : i + 1}`; }).join(' ; '), '| first:', r[0] ? `${r[0].reference} [${(r[0].reasons ?? [])[0]?.label ?? ''}]` : '(nothing)');
  } else {
    console.log(q.padEnd(34), '=>', r.slice(0, rows).map((x: any) => `${x.reference} [${(x.reasons ?? [])[0]?.label ?? ''}] ${x.score?.toFixed?.(0) ?? ''}`).join(' ; ') || '(nothing)');
  }
}
