// Item 2's repair for the Caesar wording: add Mark 12:13-17 and Luke 20:20-26 as hand links in
// "Governing authorities" at WEIGHT (default 0.85), on a scratch copy of the database, and show
// what the two links change. Both sides run the chosen quotation rule (X0), so the difference is
// the links alone. A third column gives today's engine (no rule, no links) for the theme's own
// wordings.
//   SCRATCH_ENGINE=<hooked engine index.js> [WEIGHT=0.85] [EXTRA=file,file] \
//     tsx caesar-repair.mts <repo> <database> <scratch copy path> <out.json>
import { DatabaseSync } from 'node:sqlite';
import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [repo, dbPath, scratchPath, outPath] = process.argv.slice(2);
const weight = Number(process.env.WEIGHT ?? '0.85');
const { createEngine } = await import(process.env.SCRATCH_ENGINE!);
const { corpusGoldenGate } = await import(join(repo!, 'eval/src/gates/corpusGolden.ts'));
copyFileSync(dbPath!, scratchPath!);
const w = new DatabaseSync(scratchPath!);
const ins = w.prepare('INSERT INTO concept_anchors (concept_id, start_verse_id, end_verse_id, source_id, weight, locator) VALUES (?,?,?,?,?,?)');
ins.run('governing-authorities', 41012013, 41012017, 'editorial', weight, 'Mark 12:13-17');
ins.run('governing-authorities', 42020020, 42020026, 'editorial', weight, 'Luke 20:20-26');
w.close();
const open = async (path: string) => { const db = new DatabaseSync(path, { readOnly: true });
  const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
  return { db, engine: await createEngine(port as any, {}), presence: await createEngine(port as any, { rankOptions: { limit: 50 } }) }; };
const A = await open(dbPath!); const B = await open(scratchPath!);
const lex = (A.db.prepare('SELECT DISTINCT phrase FROM concept_lexicon ORDER BY phrase').all() as any[]).map((r) => r.phrase as string);
const plain = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
const wordingTexts = new Set(lex.map(plain));
type H = { fragment: string; fragSig: number; querySig: number; fragRaw: number; queryRaw: number; useSignificant: boolean; phraseEvidence: (f: string, a: number, b: number) => any; query: string };
const base = (a: H) => a.phraseEvidence(a.fragment, a.useSignificant ? a.fragSig : a.fragRaw, a.useSignificant ? a.querySig : a.queryRaw);
const x0 = (a: H) => { if (!(a.useSignificant && a.fragSig >= a.querySig && a.fragRaw < a.queryRaw)) return base(a);
  const label = `Contains "${a.fragment}"`; if (!wordingTexts.has(plain(a.query))) return { ...base(a), label };
  return { family: 'token_overlap', label, strength: a.fragRaw / a.queryRaw }; };
let rule: (a: H) => any = x0;
(globalThis as any).__fragHook = (a: H) => rule(a);
(globalThis as any).__matchFilter = () => true;
const top = async (e: any, q: string, n = 6) => ((await e.research(q)).results ?? []).slice(0, n).map((x: any) => `${x.reference} ${Math.round(x.score * 10) / 10}`);
const pool: string[] = []; const seen = new Set<string>(); const add = (q: string) => { const k = q.trim(); if (k && !seen.has(k)) { seen.add(k); pool.push(k); } };
const fixtures: any[] = [];
for (const name of readdirSync(join(repo!, 'eval/golden')).filter((n) => n.endsWith('.json')).sort()) { const f = JSON.parse(readFileSync(join(repo!, 'eval/golden', name), 'utf8')); fixtures.push(f);
  for (const q of [f.query, ...(f.additionalQueries ?? [])]) if (typeof q === 'string') add(q); }
for (const p of lex) add(p);
for (const file of (process.env.EXTRA ?? '').split(',').filter(Boolean)) for (const line of readFileSync(file, 'utf8').split('\n')) add(line);
const own = (A.db.prepare("SELECT phrase FROM concept_lexicon WHERE concept_id='governing-authorities'").all() as any[]).map((r) => r.phrase as string);
const out: any = { weight, pool: pool.length, ownWordings: [], changed: [], golden: {} };
for (const q of own) { rule = base; const today = await top(A.engine, q); rule = x0; out.ownWordings.push({ q, today, ruleOnly: await top(A.engine, q), ruleAndLinks: await top(B.engine, q) }); }
rule = x0;
for (const q of pool) { const a = await top(A.engine, q, 5); const b = await top(B.engine, q, 5);
  const ra = a.map((x) => x.replace(/ [\d.]+$/, '')).join(';'); const rb = b.map((x) => x.replace(/ [\d.]+$/, '')).join(';');
  if (ra !== rb) out.changed.push({ q, lead: a[0]?.replace(/ [\d.]+$/, '') !== b[0]?.replace(/ [\d.]+$/, ''), before: a, after: b }); }
const key = (g: any) => new Set((g.findings ?? []).map((f: any) => f.message));
const g0 = await corpusGoldenGate(A.engine, fixtures, { presenceEngine: A.presence }); const g1 = await corpusGoldenGate(B.engine, fixtures, { presenceEngine: B.presence });
out.golden = { newFailures: [...key(g1)].filter((m) => !key(g0).has(m)), fixed: [...key(g0)].filter((m) => !key(g1).has(m)) };
writeFileSync(outPath!, JSON.stringify(out, null, 1));
console.error({ weight, pool: pool.length, changedTop5: out.changed.length, changedLead: out.changed.filter((r: any) => r.lead).length, goldenNew: out.golden.newFailures.length });
