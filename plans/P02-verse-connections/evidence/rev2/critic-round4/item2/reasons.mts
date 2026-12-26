import { DatabaseSync } from 'node:sqlite';
const db=new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db',{readOnly:true});
const port={async execute(q:string,a:any[]=[]){return{rows:db.prepare(q).all(...a) as any[]}},async close(){}};
const e=await(await import('/home/user/scripture-search-engine/engine/dist/index.js')).createEngine(port as any,{});
for(const q of ['what God has joined together','no god besides me','god is testing me','god will help you']){const r:any=await e.research(q);console.log(q,r.results[0].reference,r.results[0].reasons.map((x:any)=>x.family+':'+x.label+' '+x.points).join(' | '));}
