// Measures which real searches reach a hand-built theme on the engine.
// Usage: ENGINE_DIST=... OUT=reach.json tsx theme-reach.mts <dbPath> <obTopicFile> <headJson> <extraQueriesTxt...>
const { createEngine } = await import(process.env.ENGINE_DIST!); // <repo>/engine/dist/index.js
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync } from 'node:fs';
const [dbPath, obFile, headFile, ...extra] = process.argv.slice(2);
const db = new DatabaseSync(dbPath!, { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
const OSIS = 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split(' ');
const vid = (o: string) => { const [b, c, v] = o.split('.'); const i = OSIS.indexOf(b!); return i < 0 ? null : (i + 1) * 1000000 + Number(c) * 1000 + Number(v); };
const ob = new Map<string, [number, number][]>();
for (const line of readFileSync(obFile!, 'utf8').split('\n').slice(1)) {
  const [topic, osis] = line.split('\t'); if (!topic || !osis) continue;
  const [a, b] = osis.split('-'); const s = vid(a!); const t = b ? vid(b) : s; if (s == null || t == null) continue;
  const k = topic.trim(); if (!ob.has(k)) ob.set(k, []); ob.get(k)!.push([s, t]);
}
const head = JSON.parse(readFileSync(headFile!, 'utf8'));
const sets: [string, string[]][] = [['openbible', [...ob.keys()]]];
for (const k of Object.keys(head)) sets.push([k, head[k]]);
for (const f of extra) sets.push([f.split('/').pop()!, readFileSync(f, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))]);
const out: any[] = [];
const t0 = Date.now();
for (const [set, qs] of sets) for (const q of qs) {
  const th = await e.themes(q);
  const r: any = await e.research(q);
  const rows = (r.results ?? []).slice(0, 10);
  const members = (x: any) => (x.verses?.length ? x.verses : [x]).map((m: any) => Number(String(m.targetId).split(':')[1]));
  const lead = rows[0];
  const fam = (x: any) => { const f = (x?.reasons ?? []).map((y: any) => y.family); return f.includes('reference') ? 'reference' : f.includes('concept_anchor') ? 'theme' : f.includes('exact_phrase') ? 'phrase' : f.length ? 'words' : 'none'; };
  let hit5: number | null = null; let obN: number | null = null;
  if (set === 'openbible') { const ranges = ob.get(q)!; obN = ranges.length; hit5 = rows.slice(0, 5).filter((x: any) => members(x).some((v: number) => ranges.some(([s, t]) => v >= s && v <= t))).length; }
  out.push({ set, q, kind: r.kind, themes: th.map((t: any) => `${t.conceptId}<${t.matchedOn}>`), n: (r.results ?? []).length, leadFam: r.kind === 'reference' ? 'reference' : fam(lead), leadScore: lead ? Math.round(lead.score * 10) / 10 : 0,
    top: rows.slice(0, 5).map((x: any) => `${x.reference} [${fam(x)[0]}${Math.round(x.score)}]`), themeRowsTop5: rows.slice(0, 5).filter((x: any) => fam(x) === 'theme').length, hit5, obN });
}
writeFileSync(process.env.OUT ?? 'reach.json', JSON.stringify(out));
console.error('done', out.length, (Date.now() - t0) / 1000);
