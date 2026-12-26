import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
for (const q of ['suicide and death','want to give up','clean and unclean','remember what comes before marriage']) { const r:any=await e.research(q);
 console.log('##',q, r.results.length); r.results.forEach((x:any,i:number)=>console.log(i+1,x.reference,Math.round(x.score*10)/10,x.reasons.map((y:any)=>y.family+':'+y.label).slice(0,2).join(' | '))); }
