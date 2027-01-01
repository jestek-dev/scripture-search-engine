import { readFileSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createEngine } from '@jestek-dev/scripture-engine';
import { openCorpus } from '../eval/src/nodeSqlitePort.js';

const DB = '/home/user/scripture-search-engine/pipeline/output/fixture.db';
const raw = JSON.parse(readFileSync('/home/user/scripture-search-engine/eval/battery/queries.json','utf8')) as any;
const battery: string[] = raw.queries.filter((q:any)=>q.status==='active' && q.query.split(/\s+/).length===1).map((q:any)=>q.query);
const extra = process.argv[2] ? JSON.parse(readFileSync(process.argv[2],'utf8')) as string[] : [];
const words = [...new Set([...battery, ...extra])];

const db = new DatabaseSync(DB, { readOnly: true });
const engine = await createEngine(openCorpus(DB), { rankOptions: { limit: 500 } } as any);

// tokenizer: use engine's significantWords via a probe? use verse_tokens table counts by stem.
const out: any[] = [];
for (const w of words) {
  const r: any = await engine.research(w);
  const results = r.kind === 'discovery' ? r.results : [];
  // stems actually searched: take the first result's evidence? instead query tokens table directly
  out.push({ word: w, kind: r.kind, n: results.length, top5: results.slice(0,5).map((x:any)=>x.reference) });
}
writeFileSync('/home/user/scripture-search-engine/measure/baseline.json', JSON.stringify(out, null, 1));
console.log(out.map(o=>`${o.word}\t${o.n}\t${o.top5.join(' | ')}`).join('\n'));
