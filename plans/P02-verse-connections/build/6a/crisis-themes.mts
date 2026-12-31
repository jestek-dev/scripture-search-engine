// P02 Item 6a, theme cards: which themes a GUARDED search fires today (DESIGN.md "Theme cards": `crisis`).
//   npx tsx plans/P02-verse-connections/build/6a/crisis-themes.mts <repo>
// The guarded searches are every search on an approved crisis or fixed page, and every search joined to one
// (evidence/rev2: crisis-rows, crisis-rows-2, crisis-rows-3, theme-list). Each is run on the built test database
// (pipeline/output/fixture.db, engine 0.14.0); a theme is listed when a result carries its "Theme: <label>" reason.
// Writes ontology/reading-list/extracts/crisis-themes.json. Offline preparation only; the engine build reads none of it.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const R = resolve(process.argv[2]!);   // createRequire and import() need an absolute path
const EV = R + '/plans/P02-verse-connections/evidence/rev2/';
const YAML = createRequire(R + '/pipeline/package.json')('yaml');
const byLabel = new Map<string, string>();
for (const f of readdirSync(R + '/ontology/concepts').filter((x) => x.endsWith('.yaml')).sort()) {
  const t = YAML.parse(readFileSync(R + '/ontology/concepts/' + f, 'utf8'));
  if (byLabel.has(t.label)) throw new Error('two themes share the label ' + t.label);
  byLabel.set(t.label, t.id);
}
const searches = new Map<string, string>(); // search -> where it is guarded
const add = (s: unknown, where: string): void => { if (typeof s === 'string' && s.trim() && !searches.has(s.trim())) searches.set(s.trim(), where); };
for (const [file, where] of [['crisis-rows/pages-amended.json', 'crisis pages 1'], ['crisis-rows-2/pages-amended.json', 'crisis pages 2'], ['crisis-rows-3/pages.json', 'crisis pages 3'], ['theme-list/theme-pages.json', 'fixed pages']] as const) {
  const j = JSON.parse(readFileSync(EV + file, 'utf8'));
  for (const p of j.pages ?? []) for (const s of p.searches ?? []) add(s, `${where}, page ${p.id}`);
  for (const x of j.joins ?? []) add(x.search, `${where}, joined to page ${x.page}`);
}
const { createEngine } = await import(R + '/engine/dist/index.js');
const db = new DatabaseSync(R + '/pipeline/output/fixture.db', { readOnly: true });
const e = await createEngine({ async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} });
const fired = new Map<string, string[]>();
let version = '', none = 0;
for (const q of [...searches.keys()].sort()) {
  const r = await e.research(q);
  version = `${r.engineVersion} ${String(r.layerFingerprint).slice(0, 12)}`;
  const ids = new Set<string>();
  for (const x of r.results ?? []) for (const why of x.reasons ?? []) {
    if (why.family !== 'concept_anchor') continue;
    // a theme reached through a spelling correction carries a note after its label; it is fired all the same
    const id = byLabel.get(String(why.label).replace(/^Theme: /, '').replace(/ \(query corrected from .*\)$/, ''));
    if (!id) throw new Error(`"${why.label}" is no theme's label`);
    ids.add(id);
  }
  if (ids.size === 0) none++;
  for (const id of ids) fired.set(id, [...(fired.get(id) ?? []), q]);
}
const themes = Object.fromEntries([...fired.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([id, qs]) => [id, { searches: qs.length, examples: qs.slice(0, 3) }]));
writeFileSync(R + '/ontology/reading-list/extracts/crisis-themes.json', JSON.stringify({ note: 'Themes a guarded search fires today. Built by plans/P02-verse-connections/build/6a/crisis-themes.mts; do not edit.', engine: version, guardedSearches: searches.size, firingNoTheme: none, themes }, null, 1) + '\n');
console.log(`${searches.size} guarded searches; ${none} fire no theme; ${fired.size} themes fired`);
