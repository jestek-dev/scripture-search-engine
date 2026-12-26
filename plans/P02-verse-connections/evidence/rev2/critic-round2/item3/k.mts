const {createEngine}=await import('/home/user/scripture-search-engine/engine/dist/index.js'); import {DatabaseSync} from 'node:sqlite';
const db=new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db',{readOnly:true});
const e=await createEngine({async execute(q:string,p:any=[]){return{rows:db.prepare(q).all(...p) as any}},async close(){}} as any,{});
for(const q of ['ruth','job','mark','acts','judges','numbers','daniel','john 3:16','rightousness','ligth']){const r:any=await e.research(q);console.log(q,r.kind,r.results?.length,JSON.stringify(r.corrections??''))}
