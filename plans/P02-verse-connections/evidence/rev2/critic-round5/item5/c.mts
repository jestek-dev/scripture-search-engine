import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
for(const p of ['/home/user/scripture-search-engine/pipeline/output/fixture.db','/tmp/perf/content.db']){const db=new DatabaseSync(p,{readOnly:true});
const e=await createEngine({async execute(q:string,a:readonly any[]=[]){return{rows:db.prepare(q).all(...(a as never[])) as any[]}},async close(){}} as any,{});
for(const q of ['diagnosed with cancer','death of a loved one','can i lose my salvation','once saved always saved','is baptism necessary for salvation','infant baptism','baptism','justified by works','i lost my husband']){const r:any=await e.research(q);console.log(p.slice(-10),q,'['+(await e.themes(q)).map((t:any)=>t.conceptId)+']',r.results.slice(0,8).map((x:any)=>x.reference).join('; '),'| P/P',r.results.map((x:any,i:number)=>[i+1,x.reference,x.reasons[0].label]).filter((x:any)=>/Psalms 116:15|Philippians 1:2/.test(x[1])).join(' / '));}}
