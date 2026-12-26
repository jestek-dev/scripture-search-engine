import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('/tmp/critic-themes/db/f.db', { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
for (const q of process.argv.slice(2).join(' ').split('|')) {
  const th = await e.themes(q); const r: any = await e.research(q);
  console.log(`${q} => themes [${th.map((t: any) => t.conceptId).join(', ')}] | ${(r.results ?? []).slice(0, 3).map((x: any) => `${x.reference} (${(x.reasons[0]?.label ?? '').slice(0, 28)} ${Math.round(x.score)})`).join(' ; ')}${r.kind !== 'discovery' ? ' kind=' + r.kind : ''}`);
}
