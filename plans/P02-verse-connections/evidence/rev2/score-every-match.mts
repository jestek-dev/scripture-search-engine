// Compares today's word search (first 200 matches in Bible order) with scoring every match.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [repo, dbPath] = process.argv.slice(2);
const A = await import(process.env.ENGINE_DIST!);
const B = await import(process.env.ALL_MATCHES_ENGINE!); // built by make-scratch-engines.py
const { corpusGoldenGate } = await import(join(repo!, 'eval/src/gates/corpusGolden.ts'));
const db = new DatabaseSync(dbPath!, { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const a = await A.createEngine(port as any, {}); const b = await B.createEngine(port as any, {});
const ap = await A.createEngine(port as any, { rankOptions: { limit: 50 } }); const bp = await B.createEngine(port as any, { rankOptions: { limit: 50 } });
const fixtures: any[] = []; const qs = new Map<string, string>();
for (const name of readdirSync(join(repo!, 'eval/golden')).filter((n) => n.endsWith('.json')).sort()) { const f = JSON.parse(readFileSync(join(repo!, 'eval/golden', name), 'utf8')); fixtures.push(f);
  for (const q of [f.query, ...(f.additionalQueries ?? [])]) if (typeof q === 'string') qs.set(q, 'golden'); }
for (const r of db.prepare('SELECT DISTINCT phrase FROM concept_lexicon').all() as any[]) if (!qs.has(r.phrase)) qs.set(r.phrase, 'wording');
const head = JSON.parse(readFileSync(process.env.HEAD_JSON!, 'utf8')); for (const k of Object.keys(head)) for (const q of head[k]) if (!qs.has(q)) qs.set(q, 'head');
for (const q of JSON.parse(readFileSync(process.env.ONEWORD_JSON!, 'utf8'))) if (!qs.has(q)) qs.set(q, 'oneword');
const fam = (x: any) => { const f = (x?.reasons ?? []).map((y: any) => y.family); return f.includes('concept_anchor') ? 'theme' : f.includes('exact_phrase') ? 'phrase' : 'words'; };
const res: any = { n: qs.size, lead: 0, top5: 0, bySrc: {}, themedLeadChanged: 0, rows: [] as any[] };
for (const [q, src] of qs) {
  const ra: any = await a.research(q); const rb: any = await b.research(q);
  const t = (r: any) => (r.results ?? []).slice(0, 5).map((x: any) => x.reference);
  const ta = t(ra); const tb = t(rb); if (ta.join(';') === tb.join(';')) continue;
  const lead = ta[0] !== tb[0]; res.top5 += 1; if (lead) res.lead += 1;
  res.bySrc[src] = res.bySrc[src] ?? { lead: 0, top5: 0 }; res.bySrc[src].top5 += 1; if (lead) res.bySrc[src].lead += 1;
  if (lead && fam(ra.results?.[0]) === 'theme') res.themedLeadChanged += 1;
  res.rows.push({ q, src, lead, leadWas: fam(ra.results?.[0]), before: ta, after: tb });
}
const key = (g: any) => new Set((g.findings ?? []).map((f: any) => f.message));
const g0 = await corpusGoldenGate(a, fixtures, { presenceEngine: ap }); const g1 = await corpusGoldenGate(b, fixtures, { presenceEngine: bp });
res.golden = { before: (g0.findings ?? []).length, after: (g1.findings ?? []).length, newFailures: [...key(g1)].filter((m) => !key(g0).has(m)), fixed: [...key(g0)].filter((m) => !key(g1).has(m)) };
writeFileSync(process.env.OUT ?? 'score-every-match.json', JSON.stringify(res, null, 1));
console.error(JSON.stringify({ n: res.n, lead: res.lead, top5: res.top5, bySrc: res.bySrc, themedLeadChanged: res.themedLeadChanged, goldenNew: res.golden.newFailures.length, goldenFixed: res.golden.fixed.length }));
