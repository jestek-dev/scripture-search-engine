// Prints the first six results of each search given on the command line, on both databases (round 7).
//   node --experimental-strip-types first-results.mts "search one" "search two" ...
import { DatabaseSync } from 'node:sqlite';
const repo='/home/user/scripture-search-engine';const { createEngine } = await import(repo+'/engine/dist/index.js');
const mk=(db:any)=>createEngine({async execute(q:string,p:any=[]){return{rows:db.prepare(q).all(...p) as any[]}},async close(){}} as any);
for(const DB of [repo+'/pipeline/output/fixture.db','/tmp/perf/content.db']){const e=await mk(new DatabaseSync(DB,{readOnly:true}));console.log('##',DB);
for(const q of process.argv.slice(2)){const r=((await e.research(q)).results??[]).slice(0,6);console.log(q.padEnd(36),'|',r.map((x:any)=>`${x.reference} [${String(x.reasons?.[0]?.label??'').replace('Theme: ','T:').slice(0,22)}]`).join(' ; '))}}
