import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite'; import { readFileSync } from 'node:fs';
const db=new DatabaseSync(process.argv[2]!,{readOnly:true});const e=await createEngine({async execute(q:string,p:any=[]){return{rows:db.prepare(q).all(...p) as any[]}},async close(){}} as any,{});
for(const q of readFileSync(process.argv[3]!,'utf8').split('\n').filter(Boolean)){const r=((await e.research(q)) as any).results??[];console.log('== '+q+' '+r.length);r.forEach((x:any,i:number)=>{if(!x.reasons.some((y:any)=>y.family==='concept_anchor'))console.log('  #'+(i+1),x.reference,x.excerpt.slice(0,85))})}
