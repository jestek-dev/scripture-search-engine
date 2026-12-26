import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
const n=Number(process.argv[2]);
for (const q of process.argv.slice(3).join(' ').split('|')) {
  const r: any = await e.research(q);
  console.log(`\n## ${q} kind=${r.kind} corr=${JSON.stringify(r.corrections??[])} n=${r.results?.length}`);
  for (const x of (r.results??[]).slice(0,n)) console.log(`${x.reference} ${x.score.toFixed(1)} | ${x.reasons.map((s:any)=>`${s.family}:${s.label} ${s.points.toFixed(1)}`).join(' ; ')} ${x.grouping?JSON.stringify(x.grouping).slice(0,120):''}`);
}
