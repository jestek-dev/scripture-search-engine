// Runs a list of everyday topic words and records: theme fired, lead, spelling correction.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync } from 'node:fs';
const { createEngine } = await import(process.env.ENGINE_DIST + '/index.js');
const db = new DatabaseSync(process.env.DB!, { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
const words: string[] = JSON.parse(readFileSync(process.env.WORDS!, 'utf8'));
const out: any[] = [];
for (const q of words) {
  const th = await e.themes(q); const r: any = await e.research(q);
  const res = r.results ?? [];
  const corrected = res.some((x: any) => x.reasons.some((y: any) => /corrected/.test(y.label ?? '')));
  out.push({ q, themes: th.map((t: any) => t.conceptId), kind: r.kind, n: res.length, corrected,
    lead: res[0] ? { ref: res[0].reference, label: res[0].reasons[0]?.label, score: Math.round(res[0].score) } : null,
    top3: res.slice(0, 3).map((x: any) => x.reference) });
}
writeFileSync(process.env.OUT!, JSON.stringify(out, null, 1));
const fired = out.filter((o) => o.themes.length > 0).length;
console.log({ total: out.length, fired, none: out.length - fired, noResults: out.filter((o) => o.n === 0).length, corrected: out.filter((o) => o.corrected).map((o) => `${o.q} -> ${o.lead?.label}`) });
