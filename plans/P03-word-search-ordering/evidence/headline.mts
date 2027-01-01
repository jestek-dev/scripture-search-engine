import { createEngine } from '@jestek-dev/scripture-engine';
import { openCorpus } from '../eval/src/nodeSqlitePort.js';
const engine = await createEngine(openCorpus('pipeline/output/fixture.db'), { rankOptions: { limit: 500 } } as any);
for (const q of process.argv.slice(2)) {
  const r: any = await engine.research(q);
  const res = r.kind === 'discovery' ? r.results : [];
  console.log(`\n## ${q}  (kind ${r.kind}, ${res.length} results)`);
  for (const [i,x] of res.slice(0,8).entries())
    console.log(`${String(i+1).padStart(2)}. ${x.reference.padEnd(22)} ${x.score.toFixed(2).padStart(6)}  ${(x.reasons??[]).map((p:any)=>p.label).join(' / ')}`);
}
