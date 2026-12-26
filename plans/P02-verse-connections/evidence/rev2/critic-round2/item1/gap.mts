import {createEngine} from '/home/user/scripture-search-engine/engine/dist/index.js';import {DatabaseSync} from 'node:sqlite';
const db=new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db',{readOnly:true});const e=await createEngine({async execute(q:string,p:any[]=[]){return{rows:db.prepare(q).all(...p)as any[]}},async close(){}}as any,{});
const r:any=await e.research('clean and unclean');console.log(r.results[0].reference,r.results[0].verses.map((v:any)=>v.reference.split(':')[1]).join(','));
for(const q of ['does god hear me','my husband beats me','suicide and death'])console.log(q,(await e.themes(q)).map((t:any)=>[t.conceptId,t.label,t.matchedOn]));
