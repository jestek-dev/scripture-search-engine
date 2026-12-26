import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords } from '/home/user/scripture-search-engine/engine/dist/internal.js';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(process.argv[2]!, { readOnly: true });
const st=new Map<string,any>();
const port = { async execute(q: string, p: readonly any[] = []) { let s=st.get(q); if(!s){s=db.prepare(q);st.set(q,s);} return { rows: s.all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
const vs=db.prepare("select verse_id id, text from verses order by (verse_id*7919)%100003").all() as any[];
let n=0,bad=0,kind=0;const t0=Date.now();
for(const v of vs){ if(Date.now()-t0>90000)break;
 const c=[...v.text.split(/[.;:?!“”]/), v.text.split(/\s+/).slice(0,9).join(' '), v.text];
 for(const q0 of c){ const q=q0.trim(); if(q.split(/\s+/).length<3||significantWords(q).length<3||q.length>480)continue;
  const r:any=await e.research(q); n++; if(r.kind!=='discovery'){kind++;if(kind<5)console.log('KIND',r.kind,q);continue;}
  const has=(x:any)=>(x?.verses??[x]).some((m:any)=>m?.reasons.some((s:any)=>s.label.startsWith('Exact phrase')&&s.points>59.9));
  if(!has(r.results[0])){bad++; if(bad<15)console.log(q.slice(0,90),'=>',r.results[0]?.reference,r.results[0]?.score.toFixed(1),r.results[0]?.reasons.slice(0,3).map((s:any)=>s.label+' '+s.points.toFixed(0)).join('; '),'| at',r.results.findIndex(has)+1);} } }
console.log({n,bad,kind});
