// Item 4(c): what teaching one everyday word to an existing theme would change.
// For each "word=theme-id" pair, the word is added ALONE as a wording of that theme on a scratch
// copy of the database. Every search in the pool that holds all of the word's key words is run
// before and after, and the golden fixtures are run after. Nothing in the repository changes.
//   tsx teach-word.mts <repo> <database> <scratch copy path> <out.json> "word=theme-id" ...
//   EXTRA=file,file adds search lists (one per line) to the pool.
import { DatabaseSync } from 'node:sqlite';
import { copyFileSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [repo, dbPath, scratch, outPath, ...pairs] = process.argv.slice(2);
const { createEngine } = await import(join(repo!, 'engine/dist/index.js'));
const { significantWords } = await import(join(repo!, 'engine/dist/internal.js'));
const { corpusGoldenGate } = await import(join(repo!, 'eval/src/gates/corpusGolden.ts'));
const mk = async (db: DatabaseSync, opts: any = {}) => createEngine({ async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} } as any, opts);
const base = new DatabaseSync(dbPath!, { readOnly: true }); const e0 = await mk(base); const p0 = await mk(base, { rankOptions: { limit: 50 } });
const ids = new Set((base.prepare('SELECT id FROM concepts').all() as any[]).map((x) => x.id as string));
const pool = new Set<string>(); const fixtures: any[] = [];
for (const r of base.prepare('SELECT phrase FROM concept_lexicon').all() as any[]) pool.add(r.phrase);
for (const name of readdirSync(join(repo!, 'eval/golden')).filter((n) => n.endsWith('.json')).sort()) { const f = JSON.parse(readFileSync(join(repo!, 'eval/golden', name), 'utf8')); fixtures.push(f);
  for (const q of [f.query, ...(f.additionalQueries ?? [])]) if (typeof q === 'string') pool.add(q); }
for (const file of (process.env.EXTRA ?? '').split(',').filter(Boolean)) for (const line of readFileSync(file, 'utf8').split('\n')) if (line.trim()) pool.add(line.trim());
const keys = new Map([...pool].map((q) => [q, new Set<string>(significantWords(q))] as const));
const top = async (e: any, q: string) => ((await e.research(q)).results ?? []).slice(0, 5).map((x: any) => `${x.reference} [${(x.reasons ?? [])[0]?.label ?? ''}]`);
const msgs = (g: any) => new Set<string>((g.findings ?? []).map((f: any) => f.message));
const g0 = msgs(await corpusGoldenGate(e0, fixtures, { presenceEngine: p0 }));
const out: any[] = [];
for (const pair of pairs) { const [word, theme] = pair.split('=') as [string, string];
  if (!ids.has(theme)) throw new Error(`no theme with id ${theme}`);
  const n: string[] = significantWords(word); rmSync(scratch!, { force: true }); copyFileSync(dbPath!, scratch!);
  const db = new DatabaseSync(scratch!); db.prepare('INSERT INTO concept_lexicon VALUES (?,?,?,?)').run(theme, word, n.join(' '), n.length);
  for (const t of n) db.prepare("INSERT OR IGNORE INTO spelling_terms VALUES (?,0,'lexicon')").run(t);
  const e = await mk(db); const p = await mk(db, { rankOptions: { limit: 50 } }); const changed: any[] = []; let holding = 0;
  for (const q of pool) { if (!n.every((t) => keys.get(q)!.has(t))) continue; holding += 1; const b = await top(e0, q); const a = await top(e, q);
    if (b.join('|') !== a.join('|')) changed.push({ q, before: b.slice(0, 3), after: a.slice(0, 3) }); }
  const g1 = msgs(await corpusGoldenGate(e, fixtures, { presenceEngine: p }));
  const row = { word, theme, keyWords: n, searchesHoldingThem: holding, changed, goldenNewFailures: [...g1].filter((m) => !g0.has(m)) };
  out.push(row); db.close(); console.error(word, '->', theme, { key: n.join(' '), holding, changed: changed.length, goldenNew: row.goldenNewFailures.length }); }
rmSync(scratch!, { force: true }); writeFileSync(outPath!, JSON.stringify(out, null, 1));
