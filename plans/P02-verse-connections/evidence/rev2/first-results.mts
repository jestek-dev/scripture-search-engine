import { DatabaseSync } from 'node:sqlite';
const repo = process.argv[2]!;
const { createEngine } = await import(repo + '/engine/dist/index.js');
const db = new DatabaseSync(repo + '/pipeline/output/fixture.db', { readOnly: true });
const e = await createEngine({ async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} });
for (const q of process.argv.slice(3)) {
  const r = (await e.research(q)).results ?? [];
  console.log(q.padEnd(34), '=>', r.slice(0, 4).map((x: any) => `${x.reference} [${(x.reasons ?? [])[0]?.label ?? ''}] ${x.score?.toFixed?.(0) ?? ''}`).join(' ; ') || '(nothing)');
}
