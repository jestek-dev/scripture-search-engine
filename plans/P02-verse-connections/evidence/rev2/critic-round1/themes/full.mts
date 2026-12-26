import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const e = await createEngine({ async execute(q:string,p:any=[]) {return {rows:db.prepare(q).all(...p) as any[]}}, async close(){} } as any, {});
for (const q of process.argv[2].split('|')) { const r:any=await e.research(q); console.log(q,'=>',r.results.slice(0,12).map((x:any,i:number)=>`${i+1}.${x.reference}(${(x.reasons[0]?.label??'').slice(0,24)} ${Math.round(x.score)})`).join('; ')); }
