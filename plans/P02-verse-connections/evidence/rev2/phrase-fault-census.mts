// Simulates candidate fixes for the "fragment wears Exact phrase" fault on the real engine.
// Usage: tsx fragsim.mts <repoRoot> <dbPath> <outJson>
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [repo, dbPath, outPath] = process.argv.slice(2);
const { createEngine } = await import(process.env.SCRATCH_ENGINE!); // built by make-scratch-engines.py
const db = new DatabaseSync(dbPath, { readOnly: true });
const port = {
  async execute(q: string, p: readonly any[] = []) {
    return { rows: db.prepare(q).all(...(p as never[])) as any[] };
  },
  async close() {},
};
const engine = await createEngine(port as any, {});

type HookArgs = {
  fragment: string; fragSig: number; querySig: number; fragRaw: number; queryRaw: number;
  useSignificant: boolean; phraseEvidence: (f: string, a: number, b: number) => any; query: string;
};
const base = (a: HookArgs) =>
  a.phraseEvidence(a.fragment, a.useSignificant ? a.fragSig : a.fragRaw, a.useSignificant ? a.querySig : a.queryRaw);
const AUTH = 3;
const variants: Record<string, (a: HookArgs) => any> = {
  V0: base,
  // VC: only the fault case changes. A fragment that "covers" every key word but is
  // shorter than the typed words is scored by how much of the typed words it covers.
  VC: (a) => {
    const ev = base(a);
    if (!(a.useSignificant && a.fragSig >= a.querySig && a.fragRaw < a.queryRaw)) return ev;
    const cov = a.fragRaw / a.queryRaw;
    const authority = Math.min(1, a.fragSig / AUTH);
    return { family: cov >= 0.5 ? 'exact_phrase' : 'token_overlap', label: `Contains "${a.fragment}"`, strength: cov * authority };
  },
  // VD: the fault case drops to the weak tier (word-match standing).
  VD: (a) => {
    const ev = base(a);
    if (!(a.useSignificant && a.fragSig >= a.querySig && a.fragRaw < a.queryRaw)) return ev;
    return { family: 'token_overlap', label: `Contains "${a.fragment}"`, strength: a.fragRaw / a.queryRaw };
  },
  // VE: every fragment is weak unless it carries three or more key words.
  VE: (a) => {
    const ev = base(a);
    const label = `Contains "${a.fragment}"`;
    if (a.fragSig >= 3) {
      const sigCov = Math.min(1, a.fragSig / Math.max(1, a.querySig));
      const cov = Math.min(sigCov, a.fragRaw / a.queryRaw);
      return { family: cov >= 0.5 ? 'exact_phrase' : 'token_overlap', label, strength: cov };
    }
    return { family: 'token_overlap', label, strength: Math.min(ev.strength, a.fragRaw / a.queryRaw) };
  },
};

let fired: null | { fragment: string; fragSig: number; querySig: number; fragRaw: number; queryRaw: number; fault: boolean } = null;
let current = 'V0';
(globalThis as any).__fragHook = (a: HookArgs) => {
  fired = {
    fragment: a.fragment, fragSig: a.fragSig, querySig: a.querySig, fragRaw: a.fragRaw, queryRaw: a.queryRaw,
    fault: a.useSignificant && a.fragSig >= a.querySig && a.fragRaw < a.queryRaw,
  };
  return variants[current]!(a);
};

async function run(q: string, v: string) {
  current = v;
  fired = null;
  const r: any = await engine.research(q);
  const rows = (r.results ?? []).slice(0, 10).map((x: any) => ({
    ref: x.reference, score: Math.round(x.score * 10) / 10,
    why: (x.reasons ?? []).slice(0, 2).map((y: any) => `${y.family}:${y.label}`).join(' | '),
  }));
  return { rows, fired };
}

// Query population
const queries = new Map<string, string>(); // query -> source tag
const add = (q: string, tag: string) => { const k = q.trim(); if (k && !queries.has(k)) queries.set(k, tag); };
const lex = db.prepare('SELECT DISTINCT phrase FROM concept_lexicon ORDER BY phrase').all() as any[];
for (const row of lex) add(row.phrase, 'wording');
for (const row of lex) {
  add(`what does the bible say about ${row.phrase}`, 'framed');
  add(`bible verses about ${row.phrase}`, 'framed');
  add(`what is ${row.phrase}`, 'framed');
  add(`how to ${row.phrase}`, 'framed');
}
for (const name of readdirSync(join(repo, 'eval/golden')).filter((n) => n.endsWith('.json')).sort()) {
  const f = JSON.parse(readFileSync(join(repo, 'eval/golden', name), 'utf8'));
  if (typeof f.query === 'string') add(f.query, 'golden');
  for (const q of f.additionalQueries ?? []) if (typeof q === 'string') add(q, 'golden');
}
const battery = JSON.parse(readFileSync(join(repo, 'eval/battery/queries.json'), 'utf8'));
for (const q of battery.queries) add(q.query, 'battery');
for (const q of [
  'ready to give up', 'how to seek god', 'the wicked get away with it', 'want to give up',
  'be doers of the word not hearers only', 'i desire mercy and not sacrifice', 'the stone the builders rejected',
  'give us this day our daily bread', 'i am the light of the world', 'confess with your mouth that jesus is lord',
  'god is not a man that he should lie', 'for god so loved the world that he gave his son',
  'the lord is my shepherd i shall not want', 'i can do all things through christ', 'trust in the lord with all your heart',
  'be still and know that i am god', 'for i know the plans i have for you', 'love is patient love is kind',
  'the truth will set you free', 'my god my god why have you forsaken me', 'what is eternal life',
]) add(q, 'named');

const out: any = { counts: {}, faultQueries: [], changes: {} };
const t0 = Date.now();
const baseRuns = new Map<string, Awaited<ReturnType<typeof run>>>();
for (const [q] of queries) baseRuns.set(q, await run(q, 'V0'));
out.counts.total = queries.size;
out.counts.bySource = {};
for (const [, tag] of queries) out.counts.bySource[tag] = (out.counts.bySource[tag] ?? 0) + 1;
const firedQs = [...queries.keys()].filter((q) => baseRuns.get(q)!.fired);
const faultQs = firedQs.filter((q) => baseRuns.get(q)!.fired!.fault);
out.counts.fragmentFired = firedQs.length;
out.counts.fault = faultQs.length;
out.counts.faultBySource = {};
for (const q of faultQs) { const t = queries.get(q)!; out.counts.faultBySource[t] = (out.counts.faultBySource[t] ?? 0) + 1; }
// Of fault queries: how often is the first result a fragment-labelled "Exact phrase" row?
out.counts.faultLeadIsFragment = faultQs.filter((q) => (baseRuns.get(q)!.rows[0]?.why ?? '').includes('Exact phrase')).length;
console.error('baseline done', (Date.now() - t0) / 1000, 's', out.counts);

for (const v of ['VC', 'VD', 'VE']) {
  const pool = v === 'VE' ? firedQs : faultQs;
  const ch: any[] = [];
  let lead = 0, top5 = 0;
  for (const q of pool) {
    const b = baseRuns.get(q)!;
    const n = await run(q, v);
    const b5 = b.rows.slice(0, 5).map((x) => x.ref).join(';');
    const n5 = n.rows.slice(0, 5).map((x) => x.ref).join(';');
    const leadChanged = (b.rows[0]?.ref ?? '') !== (n.rows[0]?.ref ?? '');
    if (leadChanged) lead += 1;
    if (b5 !== n5) top5 += 1;
    if (b5 !== n5) ch.push({ q, src: queries.get(q), frag: b.fired!.fragment, leadChanged, before: b.rows.slice(0, 5), after: n.rows.slice(0, 5) });
  }
  out.changes[v] = { pool: pool.length, leadChanges: lead, top5Changes: top5, rows: ch };
  console.error(v, 'pool', pool.length, 'lead', lead, 'top5', top5, (Date.now() - t0) / 1000, 's');
}
out.faultQueries = faultQs.map((q) => ({ q, src: queries.get(q), ...baseRuns.get(q)!.fired, lead: baseRuns.get(q)!.rows[0] }));
writeFileSync(outPath, JSON.stringify(out, null, 1));
