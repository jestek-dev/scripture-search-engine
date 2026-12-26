// Joins the everyday topic words that fire no theme (results/topic-words.json and the
// author's sorting in results/topic-words-classified.json) to the recorded wording
// decisions in ontology/lexicon-inventory.yaml, and prints the first hand-chosen
// passages of each candidate theme so the "fitting theme" reading can be checked.
// Run from the repository root:
//   node_modules/.bin/tsx plans/P02-verse-connections/evidence/rev2/inventory-join.mts
// Env: ENGINE_DIST (default engine/dist), OUT (default results/inventory-join.json).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../..');
const dist = resolve(root, process.env.ENGINE_DIST ?? 'engine/dist');
const { significantWords } = await import(pathToFileURL(resolve(dist, 'internal.js')).href);

const inv = parse(readFileSync(resolve(root, 'ontology/lexicon-inventory.yaml'), 'utf8'));
// The inventory writes some tokens unstemmed ("trials"); compare on the engine's own key word.
const norm = (t: string): string => significantWords(String(t))[0] ?? String(t);
const skipped = new Map<string, { concept: string; reason: string }[]>();
const admitted = new Map<string, string[]>();
for (const c of inv.concepts ?? []) {
  for (const t0 of c.admitted ?? []) { const t = norm(t0); admitted.set(t, [...(admitted.get(t) ?? []), c.id]); }
  for (const s of c.skipped ?? []) {
    const r = String(s.reason ?? '').replace(/\s+/g, ' ').trim();
    const t = norm(s.token);
    skipped.set(t, [...(skipped.get(t) ?? []), { concept: c.id, reason: r }]);
  }
}
for (const c of inv.collapses ?? []) { const t = norm(c.token); admitted.set(t, [...(admitted.get(t) ?? []), `${c.conceptId} (collapse of "${c.phrase}")`]); }

// A theme is known by its `id:` and by its file name; 14 files are named `pastoral-<id>.yaml`.
// The first version of this script keyed on `id:` only and silently dropped every candidate
// the author had written by file name (critic round 2, theme note R2-D4).
const themes = new Map<string, any>();
for (const f of readdirSync(resolve(root, 'ontology/concepts'))) {
  if (!f.endsWith('.yaml')) continue;
  const y = parse(readFileSync(resolve(root, 'ontology/concepts', f), 'utf8'));
  themes.set(y.id, y);
  themes.set(f.replace(/\.yaml$/, ''), y);
}

const classified = JSON.parse(readFileSync(resolve(here, 'results/topic-words-classified.json'), 'utf8')).classes;
const rows = [];
for (const [word, c] of Object.entries<any>(classified)) {
  const toks: string[] = significantWords(word);
  const refusals = toks.flatMap((t) => (skipped.get(t) ?? []).map((s) => ({ token: t, ...s })));
  const admits = toks.flatMap((t) => (admitted.get(t) ?? []).map((id) => ({ token: t, concept: id })));
  const named = String(c.detail ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const isWordingClass = c.class === 'existing theme fits, needs wordings';
  const unknown = named.filter((s) => !themes.has(s));
  // For the class that claims "an existing theme fits", a candidate that names no theme is an error.
  if (isWordingClass && unknown.length) throw new Error(`"${word}": candidate theme(s) not found: ${unknown.join(', ')}`);
  const candidates = named.filter((s) => themes.has(s));
  rows.push({
    word, tokens: toks, authorClass: c.class,
    refusedIn: refusals, admittedIn: admits,
    candidates: candidates.map((id) => {
      const t = themes.get(id);
      const a = [...(t.anchors ?? [])].sort((x: any, y: any) => (y.weight ?? 0) - (x.weight ?? 0));
      return { id: t.id, label: t.label, links: a.length, first: a.map((x: any) => `${x.ref} (${x.weight})`) };
    }),
  });
}
const out = resolve(here, process.env.OUT ?? 'results/inventory-join.json');
writeFileSync(out, JSON.stringify({ note: 'tokens are the engine key words; refusedIn/admittedIn are records in ontology/lexicon-inventory.yaml whose token equals one of them', rows }, null, 1));
const withRefusal = rows.filter((r) => r.refusedIn.length);
const single = rows.filter((r) => r.tokens.length === 1);
console.log('one-key-word words', single.length, 'of which refused somewhere', single.filter((r) => r.refusedIn.length).length, ':', single.filter((r) => r.refusedIn.length).map((r) => r.word).join(', '));
console.log('one-key-word words admitted somewhere:', single.filter((r) => r.admittedIn.length).map((r) => `${r.word} -> ${r.admittedIn.map((x: any) => x.concept).join('/')}`).join('; '));
console.log('words', rows.length, 'with a recorded refusal on a token', withRefusal.length, 'with a recorded admission', rows.filter((r) => r.admittedIn.length).length);
for (const r of rows) {
  if (r.authorClass !== 'existing theme fits, needs wordings') continue;
  console.log(`\n${r.word} [${r.tokens}]` + (r.refusedIn.length ? `  REFUSED in: ${r.refusedIn.map((x: any) => `${x.concept}`).join(', ')}` : '') + (r.admittedIn.length ? `  ADMITTED in: ${r.admittedIn.map((x: any) => x.concept).join(', ')}` : ''));
  for (const c of r.candidates) console.log(`   ${c.id} (${c.links}): ${c.first.join('; ')}`);
}
