const {createEngine}=await import('/home/user/scripture-search-engine/engine/dist/index.js'); import {DatabaseSync} from 'node:sqlite';
const db=new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db',{readOnly:true});
const e=await createEngine({async execute(q:string,p:any=[]){return{rows:db.prepare(q).all(...p) as any}},async close(){}} as any,{});
for(const q of ['ox','might','father']){const r:any=await e.research(q);console.log(q,JSON.stringify({...r,results:r.results?.length}))}
const r:any=await e.research("give to caesar the things that are caesar's");console.log(r.results.slice(0,4).map((x:any)=>x.reference+' '+x.score+' '+x.reasons[0].label));
const s:any=await e.research("give to caesar what is caesar's");console.log(JSON.stringify(s.results.slice(0,2).map((x:any)=>[x.reference,x.reasons])));
const {createEngine:H}=await import('/tmp/critic-item3/scratch/hooked/index.js');
