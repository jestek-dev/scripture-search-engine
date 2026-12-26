// Third pass: rule Z (a two-key-word partial match keeps quotation standing only when the
// typed words it leaves out are question openers in front of it) plus the sentence rule on . and ? only.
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
const OPENERS = new Set(['what', 'who', 'how', 'why', 'when', 'where', 'is', 'are', 'does', 'do', 'did', 'can', 'should', 'the', 'a', 'an', 'to', 'about']);
const words = (t: string) => [...t.toLowerCase().matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({ w: m[0], s: m.index!, e: m.index! + m[0].length }));
function withinOneSentence(phrase: string, text: string): boolean {
  const pw = words(phrase).map((x) => x.w); const tw = words(text); let found = false;
  for (let i = 0; i + pw.length <= tw.length; i += 1) {
    let ok = true; for (let j = 0; j < pw.length; j += 1) if (tw[i + j]!.w !== pw[j]) { ok = false; break; }
    if (!ok) continue; found = true; let crosses = false;
    for (let j = 0; j + 1 < pw.length; j += 1) if (/[.?]/.test(text.slice(tw[i + j]!.e, tw[i + j + 1]!.s))) { crosses = true; break; }
    if (!crosses) return true;
  }
  return !found;
}
type A = { fragment: string; fragSig: number; querySig: number; fragRaw: number; queryRaw: number; useSignificant: boolean; phraseEvidence: (f: string, a: number, b: number) => any; query: string };
const base = (a: A) => a.phraseEvidence(a.fragment, a.useSignificant ? a.fragSig : a.fragRaw, a.useSignificant ? a.querySig : a.queryRaw);
const isFault = (a: A) => a.useSignificant && a.fragSig >= a.querySig && a.fragRaw < a.queryRaw;
const z = (a: A) => {
  if (!isFault(a)) return base(a);
  const label = `Contains "${a.fragment}"`;
  if (a.fragSig >= 3) return { ...base(a), label };
  const q = a.query.trim().split(/\s+/); const f = a.fragment.split(/\s+/);
  let start = -1; for (let i = 0; i + f.length <= q.length; i += 1) if (f.every((w, j) => q[i + j] === w)) { start = i; break; }
  const leading = start < 0 ? [] : q.slice(0, start); const trailing = start < 0 ? ['?'] : q.slice(start + f.length);
  if (trailing.length === 0 && leading.every((w) => OPENERS.has(w.toLowerCase()))) return { ...base(a), label };
  return { family: 'token_overlap', label, strength: a.fragRaw / a.queryRaw };
};
const rules: Record<string, { hook: (a: A) => any; filter: boolean }> = { V0: { hook: base, filter: false }, Z: { hook: z, filter: false }, ZS: { hook: z, filter: true } };
let cur = 'V0'; let filtered = 0;
(globalThis as any).__fragHook = (a: A) => rules[cur]!.hook(a);
(globalThis as any).__matchFilter = (phrase: string, text: string) => { if (!rules[cur]!.filter) return true; const ok = withinOneSentence(phrase, text); if (!ok) filtered += 1; return ok; };
async function run(q: string, v: string) { cur = v; filtered = 0; const r: any = await engine.research(q);
  return { rows: (r.results ?? []).slice(0, 10).map((x: any) => ({ ref: x.reference, score: Math.round(x.score * 10) / 10, why: (x.reasons ?? [])[0]?.label ?? '' })), filtered }; }

for (const q of ["give to caesar what is caesar's",'give to caesar what is caesar’s','give to caesar what is caesars']) for (const v of ['V0','ZS']) console.log(q,v,(await run(q,v)).rows.map((x:any)=>x.ref+' '+x.score+' '+x.why));