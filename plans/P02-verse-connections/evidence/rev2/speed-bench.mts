// Times searches on the real engine against a database. Usage: tsx bench.mts <db> <queriesJson> <label>
const { createEngine } = await import(process.env.ENGINE_DIST!); // <repo>/engine/dist/index.js
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
const [dbPath, qFile, label] = process.argv.slice(2);
const db = new DatabaseSync(dbPath!, { readOnly: true });
let lexMs = 0; let sqlMs = 0;
const cache = new Map<string, any>();
const port = { async execute(q: string, p: readonly any[] = []) {
  const t = performance.now();
  let st = cache.get(q); if (!st) { st = db.prepare(q); cache.set(q, st); }
  const rows = st.all(...(p as never[])) as any[];
  const dt = performance.now() - t; sqlMs += dt; if (q.includes('FROM concept_lexicon cl')) lexMs += dt;
  return { rows };
}, async close() {} };
const e = await createEngine(port as any, {});
const qs: string[] = JSON.parse(readFileSync(qFile!, 'utf8'));
for (const q of qs.slice(0, 30)) await e.research(q); // warm-up
const times: number[] = []; lexMs = 0; sqlMs = 0;
const themed: number[] = [];
for (const q of qs) { const t = performance.now(); const r: any = await e.research(q); const dt = performance.now() - t; times.push(dt);
  if ((r.results?.[0]?.reasons ?? []).some((x: any) => x.family === 'concept_anchor')) themed.push(dt); }
const pct = (a: number[], p: number) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]!; };
const r1 = (x: number) => Math.round(x * 10) / 10;
console.log(JSON.stringify({ label, searches: qs.length, medianMs: r1(pct(times, 0.5)), p95Ms: r1(pct(times, 0.95)), maxMs: r1(Math.max(...times)), meanMs: r1(times.reduce((a, b) => a + b, 0) / times.length),
  themedSearches: themed.length, themedMedianMs: r1(pct(themed, 0.5)), themedP95Ms: r1(pct(themed, 0.95)), meanLexiconScanMs: r1(lexMs / qs.length), meanSqlMs: r1(sqlMs / qs.length) }));
