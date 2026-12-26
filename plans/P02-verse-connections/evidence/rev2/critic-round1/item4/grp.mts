import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
const db = new DatabaseSync('/tmp/critic-item4/fixture.db',{readOnly:true});
const e=await createEngine({async execute(q:string,p:any=[]){return{rows:db.prepare(q).all(...p) as any[]}},async close(){}} as any,{});
const guards:Record<string,[number,number]>={ 'Eph5:22-24':[49005022,49005024],'1Pet3:1-6':[60003001,60003006],'Mk9:43-47':[41009043,41009047],'Mt18:8-9':[40018008,40018009],'Mt27:5':[40027005,40027005],'2Sam17:23':[10017023,10017023],'1Sam31:4-5':[9031004,9031005],'Ps116:15':[19116015,19116015],'Phil1:21-23':[50001021,50001023]};
const seen=new Set<string>();
for(const f of ['a.txt','b.txt','c.txt'])for(const q of readFileSync('/tmp/critic-item4/'+f,'utf8').split('\n').filter(Boolean)){
 const r:any=await e.research(q);(r.results??[]).forEach((x:any,i:number)=>{const t=Number(x.targetId.split(':')[1]);for(const [g,[a,b]] of Object.entries(guards)){const mem=(x.verses??[]).some((v:any)=>{const n=Number(v.targetId.split(':')[1]);return n>=a&&n<=b});if(mem&&!(t>=a&&t<=b))console.log(q,'#'+(i+1),x.reference,'target',x.targetId,'contains',g,'but gate would miss it')}});}
