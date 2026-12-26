import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords } from '/home/user/scripture-search-engine/engine/dist/internal.js';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const st=new Map<string,any>();
const port = { async execute(q: string, p: readonly any[] = []) { let s=st.get(q); if(!s){s=db.prepare(q);st.set(q,s);} return { rows: s.all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
const vs=db.prepare("select distinct v.verse_id id, v.text text from verses v join concept_anchors a on v.verse_id between a.start_verse_id and a.end_verse_id").all() as any[];
let n=0,bad=0;const t0=Date.now();
for(const v of vs){ if(Date.now()-t0>150000)break;
 for(const clause of v.text.split(/[.,;:?!“”]/)){ const q=clause.trim(); const w=q.split(/\s+/).length; if(w<4||w>10||significantWords(q).length<3)continue;
  const r:any=await e.research(q); if(r.kind!=='discovery'){console.log('KIND',q,r.kind);continue;} n++;
  const has=(x:any)=>(x.verses??[x]).some((m:any)=>m.reasons.some((s:any)=>s.label==='Exact phrase'&&s.points>59.9));
  if(!has(r.results[0])){bad++; if(bad<25)console.log(q,'=>',r.results[0].reference,r.results[0].score.toFixed(1),r.results[0].reasons.slice(0,3).map((s:any)=>s.label).join('; '),'| quoted:',r.results.findIndex(has)+1,r.results.find(has)?.reference);} } }
console.log({verses:vs.length,n,bad});
