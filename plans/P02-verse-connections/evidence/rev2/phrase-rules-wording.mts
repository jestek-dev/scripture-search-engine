// Fourth pass, after critic round 1 (Item 2 D1, D2): the sentence rule is dropped, and a
// partial match is demoted only when the whole typed text is itself a reviewed theme wording.
//   W, W0 : fault case + the typed text has the same key words as a theme wording (W exempts
//            partial matches of 3+ key words). Rejected: "what is X" has the same key words as X.
//   X, X0 : fault case + the typed text IS a theme wording, letter for letter after lower-casing
//            and removing punctuation (X exempts partial matches of 3+ key words).
//   L  : label only ("Contains ...")
// Pool: every theme wording, every golden search, the recorded fault cases, and any extra
// search lists given as EXTRA=file1,file2 (one search per line).
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [repo, dbPath, outPath] = process.argv.slice(2);
const { createEngine } = await import(process.env.SCRATCH_ENGINE!);
const { significantWords } = await import(process.env.SCRATCH_ENGINE!.replace(/index\.js$/, 'internal.js'));
const { corpusGoldenGate } = await import(join(repo!, 'eval/src/gates/corpusGolden.ts'));
const db = new DatabaseSync(dbPath!, { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const engine = await createEngine(port as any, {});
const presence = await createEngine(port as any, { rankOptions: { limit: 50 } });
const lex = (db.prepare('SELECT DISTINCT phrase FROM concept_lexicon ORDER BY phrase').all() as any[]).map((r) => r.phrase as string);
const keyOf = (t: string) => [...significantWords(t)].sort().join(' ');
const wordingKeys = new Set(lex.map(keyOf).filter((k) => k.includes(' ')));
const plain = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
const wordingTexts = new Set(lex.map(plain));
type A = { fragment: string; fragSig: number; querySig: number; fragRaw: number; queryRaw: number; useSignificant: boolean; phraseEvidence: (f: string, a: number, b: number) => any; query: string };
const base = (a: A) => a.phraseEvidence(a.fragment, a.useSignificant ? a.fragSig : a.fragRaw, a.useSignificant ? a.querySig : a.queryRaw);
const isFault = (a: A) => a.useSignificant && a.fragSig >= a.querySig && a.fragRaw < a.queryRaw;
const mk = (exempt3: boolean, exact = false) => (a: A) => {
  if (!isFault(a)) return base(a);
  const label = `Contains "${a.fragment}"`;
  if (!(exact ? wordingTexts.has(plain(a.query)) : wordingKeys.has(keyOf(a.query)))) return { ...base(a), label };
  if (exempt3 && a.fragSig >= 3) return { ...base(a), label };
  return { family: 'token_overlap', label, strength: a.fragRaw / a.queryRaw };
};
const rules: Record<string, (a: A) => any> = { V0: base, L: (a) => (isFault(a) ? { ...base(a), label: `Contains "${a.fragment}"` } : base(a)), W: mk(true), W0: mk(false), X: mk(true, true), X0: mk(false, true) };
let cur = 'V0';
(globalThis as any).__fragHook = (a: A) => rules[cur]!(a);
(globalThis as any).__matchFilter = () => true;
async function run(q: string, v: string) { cur = v; const r: any = await engine.research(q);
  return (r.results ?? []).slice(0, 10).map((x: any) => ({ ref: x.reference, score: Math.round(x.score * 10) / 10, why: (x.reasons ?? [])[0]?.label ?? '' })); }
const pool: { q: string; src: string }[] = []; const seen = new Set<string>();
const add = (q: string, src: string) => { const k = q.trim(); if (k && !seen.has(k)) { seen.add(k); pool.push({ q: k, src }); } };
if (process.env.FAULT_JSON) for (const f of JSON.parse(readFileSync(process.env.FAULT_JSON, 'utf8')).faultQueries) add(f.q, f.src);
const fixtures: any[] = [];
for (const name of readdirSync(join(repo!, 'eval/golden')).filter((n) => n.endsWith('.json')).sort()) { const f = JSON.parse(readFileSync(join(repo!, 'eval/golden', name), 'utf8')); fixtures.push(f);
  for (const q of [f.query, ...(f.additionalQueries ?? [])]) if (typeof q === 'string') add(q, 'golden'); }
for (const p of lex) add(p, 'wording');
for (const file of (process.env.EXTRA ?? '').split(',').filter(Boolean)) for (const line of readFileSync(file, 'utf8').split('\n')) add(line, 'extra:' + file.split('/').pop());
const out: any = { pool: pool.length, rules: {}, golden: {} };
const b = new Map<string, any>(); for (const p of pool) b.set(p.q, await run(p.q, 'V0'));
cur = 'V0'; const g0 = await corpusGoldenGate(engine, fixtures, { presenceEngine: presence });
const key = (g: any) => new Set((g.findings ?? []).map((f: any) => f.message));
for (const v of (process.env.RULES ?? 'L,W,W0,X,X0').split(',')) {
  const res: any = { lead: 0, top5: 0, bySrc: {} as Record<string, number>, rows: [] as any[] };
  for (const p of pool) { const n = await run(p.q, v); const bb = b.get(p.q);
    const b5 = bb.slice(0, 5).map((x: any) => x.ref).join(';'); const n5 = n.slice(0, 5).map((x: any) => x.ref).join(';'); if (b5 === n5) continue;
    const lead = bb[0]?.ref !== n[0]?.ref; res.top5 += 1; if (lead) res.lead += 1; const s = p.src.split(':')[0]!; res.bySrc[s] = (res.bySrc[s] ?? 0) + 1;
    res.rows.push({ q: p.q, src: p.src, lead, before: bb.slice(0, 5), after: n.slice(0, 5) }); }
  cur = v; const g = await corpusGoldenGate(engine, fixtures, { presenceEngine: presence });
  out.golden[v] = { newFailures: [...key(g)].filter((m) => !key(g0).has(m)), fixed: [...key(g0)].filter((m) => !key(g).has(m)) };
  out.rules[v] = res; console.error(v, { lead: res.lead, top5: res.top5, bySrc: res.bySrc, goldenNew: out.golden[v].newFailures.length });
}
writeFileSync(outPath!, JSON.stringify(out, null, 1));
