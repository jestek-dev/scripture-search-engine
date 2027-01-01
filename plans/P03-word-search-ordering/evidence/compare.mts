import { readFileSync, writeFileSync } from 'node:fs';
import { createEngine } from '@jestek-dev/scripture-engine';
import { openCorpus } from '../eval/src/nodeSqlitePort.js';

const DB = 'pipeline/output/fixture.db';
const before = JSON.parse(readFileSync('measure/baseline.json','utf8')) as
  { word: string; kind: string; n: number; top5: string[] }[];
const engine = await createEngine(openCorpus(DB), { rankOptions: { limit: 500 } } as any);

const rows: any[] = [];
for (const b of before) {
  const r: any = await engine.research(b.word);
  const results = r.kind === 'discovery' ? r.results : (r.rows ?? r.results ?? []);
  rows.push({
    word: b.word, kind: r.kind,
    beforeKind: b.kind, beforeN: b.n, afterN: results.length,
    before: b.top5,
    after: results.slice(0,5).map((x:any)=>x.reference),
    newFamilies: [...new Set(results.slice(0,25).flatMap((x:any)=>(x.reasons??[]).map((q:any)=>q.family)))],
  });
}
const changed = rows.filter(r=>r.before.join('|')!==r.after.join('|'));
const pages = rows.filter(r=>r.kind!=='discovery');
writeFileSync('measure/compare.json', JSON.stringify(rows, null, 1));
console.log(`words: ${rows.length}; whole-search pages (untouched by these changes): ${pages.length}`);
console.log(`top-5 changed: ${changed.filter(r=>r.kind==='discovery').length} of ${rows.filter(r=>r.kind==='discovery').length} ranked searches`);
console.log(`pages whose top 5 changed: ${pages.filter(r=>r.before.join('|')!==r.after.join('|')).length}`);
for (const r of changed.filter(x=>x.kind==='discovery').slice(0,40)) {
  console.log(`\n### ${r.word}  (${r.beforeN} -> ${r.afterN} results)`);
  console.log(`before: ${r.before.join(' | ')}`);
  console.log(`after : ${r.after.join(' | ')}`);
}
