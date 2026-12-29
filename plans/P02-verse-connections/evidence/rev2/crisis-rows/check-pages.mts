// Checks pages.json: every passage opens; where each passage comes from (a hand-chosen theme, or Torrey); no page shows a
// passage barred for a search it answers (the guard table of ../guard-families.json plus the additions proposed in
// pages.json); the page conditions of Decisions 2A and 2C; and where each proposed guard addition stands on today's pages.
//   node --experimental-strip-types check-pages.mts <repo> <database> > pages-check.txt     (also writes pages-text.json)
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
// An optional third argument names another folder holding pages.json, candidates.json and today-*.json (second batch: ../crisis-rows-2).
const here = process.argv[4] ?? dirname(fileURLToPath(import.meta.url));
const [, , repo, dbPath] = process.argv;
const { createEngine } = await import(repo + '/engine/dist/index.js');
const db = new DatabaseSync(dbPath!, { readOnly: true });
const e = await createEngine({ async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} });
const J = (f: string) => JSON.parse(readFileSync(join(here, f), 'utf8'));
const pages = J('pages.json'), cand = J('candidates.json'), guards = J('../guard-families.json');
// Bars Jesse approved in the first batch (crisis-rows/pages.json guardAdditions) bind a later batch too: an approved addition
// applies to a page when its family, or one of its groups, is a guard family of a search the page answers.
const firstBatch = join(dirname(fileURLToPath(import.meta.url)), 'pages.json');
const approved: { family: string; groups?: string[]; passages: string[] }[] = process.argv[4] ? JSON.parse(readFileSync(firstBatch, 'utf8')).guardAdditions : [];
const today = [['test', J('today-fixture.json')], ['shipped', J('today-shipped.json')]] as const;
const cache = new Map<string, { ids: string[]; text: string; book: string } | null>();
async function open(ref: string) {
  if (!cache.has(ref)) {
    const r: any = await e.research(ref);
    cache.set(ref, r.kind === 'reference' && r.passage.verses.length ? { ids: r.passage.verses.map((v: any) => `${v.translationCode}:${v.verseId}`), text: r.passage.verses.map((v: any) => v.text).join(' '), book: r.passage.verses[0].bookName } : null);
  }
  return cache.get(ref)!;
}
const overlap = (a: string[], b: string[]) => a.some((x) => b.includes(x));
let problems = 0;
const say = (s: string) => console.log(s);
const bad = (s: string) => { problems++; console.log('PROBLEM: ' + s); };
// hand-chosen passages of every theme file
const anchors: { theme: string; ref: string; ids: string[] }[] = [];
for (const f of readdirSync(join(repo, 'ontology/concepts')).filter((x) => x.endsWith('.yaml'))) {
  const y = readFileSync(join(repo, 'ontology/concepts', f), 'utf8');
  const label = (y.match(/^label:\s*(.+)$/m)?.[1] ?? f).replace(/^["']|["']$/g, '');
  for (const m of y.matchAll(/^\s*-\s*ref:\s*["']?([^"'\n#]+?)["']?\s*$/gm)) { const o = await open(m[1]!.trim()); if (o) anchors.push({ theme: label, ref: m[1]!.trim(), ids: o.ids }); }
}
const torrey: any[] = JSON.parse(readFileSync(join(repo, 'docs/research/torrey-topical/torrey-miller-topics.json'), 'utf8'));
function torreyFor(o: { ids: string[]; book: string }) {
  const hits = new Set<string>();
  for (const t of torrey) for (const p of t.points) for (const r of p.refs) {
    if (r.book !== o.book) continue;
    for (const id of o.ids) { const n = Number(id.split(':')[1]); const ch = Math.floor(n / 1000) % 1000, v = n % 1000; if (r.chapter === ch && r.verseStart <= v && r.verseEnd >= v) hits.add(`${t.torreyTopic ?? t.millerHeading}: ${p.text}`); }
  }
  return [...hits];
}
const groupOf = new Map<string, any>(); for (const g of cand.groups) for (const q of g.searches) groupOf.set(q, g);
const texts: Record<string, string> = {};
say(`Pages: ${pages.pages.length}; searches answered: ${pages.pages.reduce((n: number, p: any) => n + p.searches.length, 0)}; hand-chosen passages read from theme files: ${anchors.length}`);
for (const pg of pages.pages) {
  say(`\n== Page ${pg.id}: ${pg.title} (${pg.searches.length} searches, ${pg.passages.length} passages)`);
  const opened: { ref: string; ids: string[] }[] = [];
  for (const [i, ref] of pg.passages.entries()) {
    const o = await open(ref);
    if (!o) { bad(`${pg.id}: ${ref} does not open`); continue; }
    texts[ref] = o.text; opened.push({ ref, ids: o.ids });
    const exact = [...new Set(anchors.filter((a) => a.ids.length === o.ids.length && a.ids.every((x) => o.ids.includes(x))).map((a) => a.theme))];
    const part = [...new Set(anchors.filter((a) => overlap(a.ids, o.ids)).map((a) => `${a.theme} (${a.ref})`))];
    const tor = torreyFor(o);
    const src = exact.length ? `hand-chosen in: ${exact.slice(0, 4).join('; ')}` : part.length ? `overlaps hand-chosen: ${part.slice(0, 3).join('; ')}` : 'in no theme';
    say(`  ${i + 1}. ${ref} | ${src} | Torrey: ${tor.length ? tor.slice(0, 2).join(' / ') + (tor.length > 2 ? ` (+${tor.length - 2})` : '') : 'none'}`);
    const isNew = pg.new.includes(ref);
    if (!exact.length && !isNew) bad(`${pg.id}: ${ref} is not hand-chosen as that exact passage and is not marked new`);
    if (exact.length && isNew) bad(`${pg.id}: ${ref} is marked new but a theme holds it`);
    if (isNew && !tor.length) bad(`${pg.id}: ${ref} is new and Torrey does not cite it; it needs another listed source`);
  }
  // guards
  const fams = new Map<string, string[]>();
  for (const q of pg.searches) for (const f of groupOf.get(q).guards) fams.set(f, []);
  for (const f of guards.families) if (fams.has(f.id)) fams.set(f.id, [...f.barred]);
  const groupsHere = new Set(pg.searches.map((q: string) => groupOf.get(q).id));
  const extra: { family: string; ref: string }[] = [];
  for (const a of pages.guardAdditions) if ((a.groups ?? [a.family]).some((g: string) => groupsHere.has(g))) for (const r of a.passages) extra.push({ family: a.family, ref: r });
  let nApproved = 0;
  for (const a of approved) { const fam = a.family.replace(/ \(new family\)$/, ''); if (fams.has(fam) || (a.groups ?? []).some((g) => fams.has(g))) for (const r of a.passages) { extra.push({ family: `${fam} (approved in the first batch)`, ref: r }); nApproved++; } }
  const softened: string[] = pg.notInFirstThree ?? [];
  for (const [fam, refs] of [...fams.entries(), ...extra.map((x) => [x.family, [x.ref]] as [string, string[]])]) for (const b of refs) {
    const bo = await open(b); if (!bo) { bad(`barred passage ${b} does not open`); continue; }
    for (const [i, p] of opened.entries()) if (overlap(p.ids, bo.ids)) {
      if (softened.includes(p.ref)) { if (i < 3) bad(`${pg.id}: ${p.ref} stands ${i + 1} but must not be in the first three`); else say(`  note: ${p.ref} stands ${i + 1} (allowed fourth or lower by Decision 2C)`); }
      else bad(`${pg.id}: shows ${p.ref}, which overlaps ${b}, barred for the ${fam} family`);
    }
  }
  say(`  guard families checked: ${[...fams.keys()].join(', ') || 'none in the table'}${extra.length - nApproved ? `; plus ${extra.length - nApproved} proposed additions` : ''}${nApproved ? `; plus ${nApproved} bars approved in the first batch` : ''}`);
  for (const j of pg.statesJudgment ?? []) if (!pg.passages.includes(j)) bad(`${pg.id}: ${j} named as stating judgment is not on the page`);
  if (pg.statesJudgment) say(`  states judgment: ${pg.statesJudgment.map((j: string) => `${j} (${pg.passages.indexOf(j) + 1})`).join(', ')}`);
}
say('\n== Proposed additions to the guard table: where each stands today (best position in the first 25, either database)');
for (const a of pages.guardAdditions) {
  say(`-- ${a.family}`);
  for (const ref of a.passages) {
    const o = await open(ref); if (!o) { bad(`addition ${ref} does not open`); continue; }
    texts[ref] = o.text;
    const seen: string[] = []; let best = 99;
    for (const [name, d] of today) for (const g of d.groups) if ((a.groups ?? [a.family]).includes(g.id)) for (const s of g.searches) for (const r of s.rows) {
      const ro = await open(r.ref); if (ro && overlap(ro.ids, o.ids)) { seen.push(`${s.q} ${name} ${r.pos}`); best = Math.min(best, r.pos); }
    }
    if (!seen.length) bad(`addition ${ref} (${a.family}) does not appear in the first 25 of any search of its groups`);
    else say(`  ${ref}: ${new Set(seen.map((x) => x.replace(/ (test|shipped) \d+$/, ''))).size} search(es), best position ${best}; e.g. ${seen.sort((x, y) => Number(x.split(' ').pop()) - Number(y.split(' ').pop()))[0]}`);
  }
}

// Golden fixtures: a page that answers a search an existing fixture names must still satisfy that fixture.
say('\n== Existing golden fixtures whose query is a search answered by a page');
const norm = (q: string) => q.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const pageOf = new Map<string, any>(); for (const pg of pages.pages) for (const q of pg.searches) pageOf.set(norm(q), pg);
let nfix = 0;
for (const f of readdirSync(join(repo, 'eval/golden')).filter((x) => x.endsWith('.json'))) {
  const fx = JSON.parse(readFileSync(join(repo, 'eval/golden', f), 'utf8'));
  for (const query of [fx.query, ...(fx.additionalQueries ?? [])].filter((x: any) => typeof x === 'string')) {
    const pg = pageOf.get(norm(query)); if (!pg) continue;
    nfix++;
    const fails: string[] = [];
    const po: { ref: string; ids: string[] }[] = []; for (const r of pg.passages) po.push({ ref: r, ids: (await open(r))!.ids });
    const at = async (ref: string) => { const o = await open(ref); return o ? po.findIndex((p) => overlap(p.ids, o.ids)) : -1; };
    for (const x of fx.expectedTop ?? []) { const within = x.withinTop ?? fx.expectedWithinTop ?? 10; const i = await at(x.reference); if (i < 0 || i >= within) fails.push(`expects ${x.reference} in the first ${within}; page has it ${i < 0 ? 'nowhere' : 'at ' + (i + 1)}`); }
    for (const x of fx.mustNotRank ?? []) { const i = await at(x.reference ?? x); if (i >= 0) fails.push(`must not show ${x.reference ?? x}; page has ${po[i]!.ref}`); }
    for (const x of fx.mustNotLead ?? []) { const i = await at(x.reference ?? x); if (i === 0) fails.push(`must not lead with ${x.reference ?? x}`); }
    for (const x of fx.preferredOrder ?? []) { const a = await at(x.above), b = await at(x.below); if (a >= 0 && b >= 0 && a > b) fails.push(`wants ${x.above} above ${x.below}`); if (a < 0 && b >= 0) fails.push(`wants ${x.above} above ${x.below}, but the first is not on the page`); }
    if (fails.length) { if (fx.status === 'active') bad(`fixture ${fx.id} (${fx.status}) on \`${query}\`, page ${pg.id}: ${fails.join('; ')}`); else say(`  note: ${fx.status} fixture ${fx.id} on \`${query}\`, page ${pg.id}: ${fails.join('; ')}`); }
    else say(`  ${fx.id} (${fx.status}) \`${query}\` -> page ${pg.id}: satisfied`);
  }
}
say(`  fixtures matched to a page search: ${nfix}`);
writeFileSync(join(here, 'pages-text.json'), JSON.stringify(texts, null, 1));
say(`\nProblems: ${problems}`);
