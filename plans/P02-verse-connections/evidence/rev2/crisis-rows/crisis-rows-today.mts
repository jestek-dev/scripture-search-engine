// Runs every candidate search of candidates.json on one database and writes, for each, the themes it fires and its
// first 25 results with every verse id of every displayed row, plus where a barred passage of ../guard-families.json
// stands on the page. Nothing is changed in the database.
//   node --experimental-strip-types crisis-rows-today.mts <repo> <database> <out.json> [candidates.json]
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const [, , repo, dbPath, out] = process.argv;
const { createEngine } = await import(repo + '/engine/dist/index.js');
const db = new DatabaseSync(dbPath!, { readOnly: true });
const e = await createEngine({ async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} });
// An optional fourth argument names another candidates file (the second batch keeps its own in ../crisis-rows-2).
const cand = JSON.parse(readFileSync(process.argv[5] ?? join(here, 'candidates.json'), 'utf8'));
const guards = JSON.parse(readFileSync(join(here, '..', 'guard-families.json'), 'utf8'));
// A barred passage is resolved to its verse ids by opening it as a reference.
const barred: Record<string, { family: string; ref: string; ids: Set<string> }[]> = {};
const unresolved: string[] = [];
for (const f of guards.families) {
  barred[f.id] = [];
  for (const ref of [...f.barred, ...(f.mayNotLead ?? [])]) {
    const r: any = await e.research(ref);
    const ids = new Set<string>();
    for (const v of r.passage?.verses ?? []) ids.add(`${v.translationCode}:${v.verseId}`);
    if (r.kind !== 'reference' || ids.size === 0) unresolved.push(`${f.id}: ${ref} (kind ${r.kind}, ${ids.size} verses)`);
    barred[f.id].push({ family: f.id, ref, ids });
  }
}
const all = Object.values(barred).flat();
const result: any = { database: dbPath, engineVersion: null, unresolved, groups: [] };
for (const g of cand.groups) {
  const gs: any = { id: g.id, label: g.label, guards: g.guards, searches: [] };
  for (const q of g.searches) {
    const th: any[] = await e.themes(q);
    const r: any = await e.research(q);
    result.engineVersion = r.engineVersion;
    const rows = (r.results ?? []).slice(0, 25).map((x: any, i: number) => {
      const ids: string[] = (x.verses ?? [{ targetId: x.targetId }]).map((v: any) => v.targetId);
      const hit = all.filter((b) => ids.some((id) => b.ids.has(id)));
      return {
        pos: i + 1, ref: x.reference, score: Math.round(x.score * 10) / 10,
        themes: x.reasons.filter((y: any) => y.family === 'concept_anchor').map((y: any) => y.label.replace(/^Theme: /, '')),
        reasons: x.reasons.map((y: any) => `${y.family}:${y.label}`).slice(0, 4),
        barredOwn: [...new Set(hit.filter((b) => g.guards.includes(b.family)).map((b) => b.ref))],
        barredOther: [...new Set(hit.filter((b) => !g.guards.includes(b.family)).map((b) => `${b.ref} (${b.family})`))],
        excerpt: x.excerpt.length > 260 ? x.excerpt.slice(0, 260) + '…' : x.excerpt,
      };
    });
    gs.searches.push({ q, kind: r.kind, corrections: r.corrections ?? null, fires: th.map((t: any) => `${t.conceptId}<${t.matchedOn}>`), count: (r.results ?? []).length, rows });
  }
  result.groups.push(gs);
}
writeFileSync(out!, JSON.stringify(result, null, 1));
console.log(`${dbPath}: ${cand.groups.reduce((n: number, g: any) => n + g.searches.length, 0)} searches, engine ${result.engineVersion}, unresolved barred references: ${unresolved.length}`);
for (const u of unresolved) console.log('  ' + u);
