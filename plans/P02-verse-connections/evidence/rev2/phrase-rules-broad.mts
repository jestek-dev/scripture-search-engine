// Second pass: rules P2 (two-key-word fragment is a word match) and P3 (no quotation across a sentence end).
// Usage: tsx fragsim2.mts <repoRoot> <dbPath> <outJson>
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [repo, dbPath, outPath] = process.argv.slice(2);
const { createEngine } = await import(process.env.SCRATCH_ENGINE!); // built by make-scratch-engines.py
const { corpusGoldenGate } = await import(join(repo!, 'eval/src/gates/corpusGolden.ts'));
const db = new DatabaseSync(dbPath!, { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const engine = await createEngine(port as any, {});
const presence = await createEngine(port as any, { rankOptions: { limit: 50 } });

const words = (t: string) => [...t.toLowerCase().matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({ w: m[0], s: m.index!, e: m.index! + m[0].length }));
// true when the phrase occurs in the text at least once without a sentence end (. ? !) between its words
function withinOneSentence(phrase: string, text: string): boolean {
  const pw = words(phrase).map((x) => x.w);
  const tw = words(text);
  let found = false;
  for (let i = 0; i + pw.length <= tw.length; i += 1) {
    let ok = true;
    for (let j = 0; j < pw.length; j += 1) if (tw[i + j]!.w !== pw[j]) { ok = false; break; }
    if (!ok) continue;
    found = true;
    let crosses = false;
    for (let j = 0; j + 1 < pw.length; j += 1) if (/[.?!]/.test(text.slice(tw[i + j]!.e, tw[i + j + 1]!.s))) { crosses = true; break; }
    if (!crosses) return true;
  }
  return !found; // if our tokenisation cannot locate it, do not filter
}

type A = { fragment: string; fragSig: number; querySig: number; fragRaw: number; queryRaw: number; useSignificant: boolean; phraseEvidence: (f: string, a: number, b: number) => any; query: string };
const base = (a: A) => a.phraseEvidence(a.fragment, a.useSignificant ? a.fragSig : a.fragRaw, a.useSignificant ? a.querySig : a.queryRaw);
const isFault = (a: A) => a.useSignificant && a.fragSig >= a.querySig && a.fragRaw < a.queryRaw;
const p1 = (a: A) => { const ev = base(a); return isFault(a) ? { ...ev, label: `Contains "${a.fragment}"` } : ev; };
const p2 = (a: A) => {
  if (!isFault(a)) return base(a);
  if (a.fragSig >= 3) return { ...base(a), label: `Contains "${a.fragment}"` };
  return { family: 'token_overlap', label: `Contains "${a.fragment}"`, strength: a.fragRaw / a.queryRaw };
};
const rules: Record<string, { hook: (a: A) => any; filter: boolean }> = {
  V0: { hook: base, filter: false },
  P1: { hook: p1, filter: false },
  P2: { hook: p2, filter: false },
  P3: { hook: p1, filter: true },
  P2P3: { hook: p2, filter: true },
};
let cur = 'V0'; let fired: any = null; let filtered = 0;
(globalThis as any).__fragHook = (a: A) => { fired = { frag: a.fragment, fault: isFault(a), fragSig: a.fragSig }; return rules[cur]!.hook(a); };
(globalThis as any).__matchFilter = (phrase: string, text: string) => {
  if (!rules[cur]!.filter) return true;
  const ok = withinOneSentence(phrase, text);
  if (!ok) filtered += 1;
  return ok;
};
async function run(q: string, v: string) {
  cur = v; fired = null; filtered = 0;
  const r: any = await engine.research(q);
  const rows = (r.results ?? []).slice(0, 10).map((x: any) => ({ ref: x.reference, score: Math.round(x.score * 10) / 10, why: (x.reasons ?? []).slice(0, 2).map((y: any) => `${y.family}:${y.label}`).join(' | ') }));
  return { rows, fired, filtered };
}

const lex = (db.prepare('SELECT DISTINCT phrase FROM concept_lexicon ORDER BY phrase').all() as any[]).map((r) => r.phrase as string);
const frames = ['what does the bible say about ', 'bible verses about ', 'what is ', 'how to '];
const unframed = new Map<string, string>();
const add = (q: string, tag: string) => { if (q.trim() && !unframed.has(q.trim())) unframed.set(q.trim(), tag); };
for (const p of lex) add(p, 'wording');
const fixtures: any[] = [];
for (const name of readdirSync(join(repo!, 'eval/golden')).filter((n) => n.endsWith('.json')).sort()) {
  const f = JSON.parse(readFileSync(join(repo!, 'eval/golden', name), 'utf8')); fixtures.push(f);
  if (typeof f.query === 'string') add(f.query, 'golden');
  for (const q of f.additionalQueries ?? []) if (typeof q === 'string') add(q, 'golden');
}
for (const q of JSON.parse(readFileSync(join(repo!, 'eval/battery/queries.json'), 'utf8')).queries) add(q.query, 'battery');
const named = ['ready to give up', 'how to seek god', 'the wicked get away with it', 'want to give up', 'god will deliver you',
  'be doers of the word not hearers only', 'i desire mercy and not sacrifice', 'the stone the builders rejected', 'the stone which the builders rejected',
  'give us this day our daily bread', 'i am the light of the world', 'confess with your mouth that jesus is lord', 'god is not a man that he should lie',
  'for god so loved the world that he gave his son', 'the lord is my shepherd i shall not want', 'i can do all things through christ',
  'trust in the lord with all your heart', 'be still and know that i am god', 'for i know the plans i have for you', 'love is patient love is kind',
  'the truth will set you free', 'my god my god why have you forsaken me', 'what is eternal life', 'what God has joined together', 'give to caesar what is caesars'];
for (const q of named) add(q, 'named');

const out: any = { rules: {} };
const t0 = Date.now();
const baseU = new Map<string, any>();
for (const [q] of unframed) baseU.set(q, await run(q, 'V0'));
const baseF = new Map<string, any>();
for (const p of lex) for (const f of frames) baseF.set(f + p, await run(f + p, 'V0'));
const agree = (m: Map<string, any>) => { const c: any = {}; for (const f of frames) { let n = 0; for (const p of lex) if ((m.get(f + p).rows[0]?.ref ?? '') === (baseU.get(p).rows[0]?.ref ?? '')) n += 1; c[f.trim()] = n; } return c; };
out.wordings = lex.length;
out.framedLeadEqualsBare = { V0: agree(baseF) };
cur = 'V0';
const g0 = await corpusGoldenGate(engine, fixtures, { presenceEngine: presence });
const gkey = (g: any) => new Set((g.findings ?? []).map((f: any) => f.message));
out.golden = { V0: { status: g0.status, findings: (g0.findings ?? []).length, metrics: g0.metrics } };
console.error('baseline', (Date.now() - t0) / 1000, out.framedLeadEqualsBare, out.golden.V0);

for (const v of ['P1', 'P2', 'P3', 'P2P3']) {
  const res: any = { unframed: { lead: 0, top5: 0, rows: [] as any[] }, framed: { lead: 0, top5: 0 }, filteredMatches: 0, queriesWithFiltered: 0 };
  for (const [q, tag] of unframed) {
    const b = baseU.get(q); const n = await run(q, v);
    if (n.filtered > 0) { res.filteredMatches += n.filtered; res.queriesWithFiltered += 1; }
    const b5 = b.rows.slice(0, 5).map((x: any) => x.ref).join(';'); const n5 = n.rows.slice(0, 5).map((x: any) => x.ref).join(';');
    if (b5 === n5) continue;
    const lead = b.rows[0]?.ref !== n.rows[0]?.ref;
    res.unframed.top5 += 1; if (lead) res.unframed.lead += 1;
    res.unframed.rows.push({ q, tag, frag: b.fired?.frag ?? null, lead, before: b.rows.slice(0, 5), after: n.rows.slice(0, 5) });
  }
  const newF = new Map<string, any>();
  for (const p of lex) for (const f of frames) {
    const q = f + p; const b = baseF.get(q); const n = await run(q, v); newF.set(q, n);
    if (b.rows.slice(0, 5).map((x: any) => x.ref).join(';') !== n.rows.slice(0, 5).map((x: any) => x.ref).join(';')) res.framed.top5 += 1;
    if (b.rows[0]?.ref !== n.rows[0]?.ref) res.framed.lead += 1;
  }
  out.framedLeadEqualsBare[v] = agree(newF);
  cur = v;
  const g = await corpusGoldenGate(engine, fixtures, { presenceEngine: presence });
  const before = gkey(g0); const after = gkey(g);
  out.golden[v] = { status: g.status, findings: (g.findings ?? []).length, newFailures: [...after].filter((m) => !before.has(m)), fixed: [...before].filter((m) => !after.has(m)) };
  res.named = {}; for (const q of named) { const n = await run(q, v); res.named[q] = { before: baseU.get(q).rows.slice(0, 3).map((x: any) => `${x.ref} ${x.score}`), after: n.rows.slice(0, 3).map((x: any) => `${x.ref} ${x.score}`) }; }
  out.rules[v] = res;
  console.error(v, (Date.now() - t0) / 1000, 'unframed lead/top5', res.unframed.lead, res.unframed.top5, 'framed lead/top5', res.framed.lead, res.framed.top5, 'golden new', out.golden[v].newFailures.length, 'fixed', out.golden[v].fixed.length, 'filtered', res.filteredMatches, res.queriesWithFiltered, out.framedLeadEqualsBare[v]);
}
writeFileSync(outPath!, JSON.stringify(out, null, 1));
