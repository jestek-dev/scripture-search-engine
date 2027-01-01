import { readFileSync } from 'node:fs';
import { createEngine } from '@jestek-dev/scripture-engine';
import { openCorpus } from '../eval/src/nodeSqlitePort.js';
const raw = JSON.parse(readFileSync('eval/battery/queries.json','utf8')) as any;
const queries: string[] = raw.queries.filter((q:any)=>q.status==='active').map((q:any)=>q.query);
const words: string[] = JSON.parse(readFileSync('measure/wordlist.json','utf8'));
const engine = await createEngine(openCorpus('pipeline/output/fixture.db'), { rankOptions: { limit: 25 } } as any);
async function time(list: string[], label: string) {
  for (const q of list.slice(0,5)) await engine.research(q); // warm
  const ms: number[] = [];
  for (const q of list) { const t=process.hrtime.bigint(); await engine.research(q); ms.push(Number(process.hrtime.bigint()-t)/1e6); }
  ms.sort((a,b)=>a-b);
  const p=(x:number)=>ms[Math.min(ms.length-1,Math.floor(ms.length*x))]!.toFixed(1);
  console.log(`${label}: n=${ms.length} median ${p(0.5)} ms, p90 ${p(0.9)} ms, max ${ms[ms.length-1]!.toFixed(1)} ms`);
}
await time(queries, 'battery (84 real queries)');
await time(words, 'single words (207)');
await time(['lord','god','love','man','king','israel'], 'the commonest words');
