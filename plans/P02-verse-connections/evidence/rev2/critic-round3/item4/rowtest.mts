// Applies DESIGN 4(a) test. barred lists = Item 5 guard table by family.
import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite'; import { readFileSync } from 'node:fs';
const [,,dbp,file,show]=process.argv;const db=new DatabaseSync(dbp!,{readOnly:true});
const e=await createEngine({async execute(q:string,p:any=[]){return{rows:db.prepare(q).all(...p) as any[]}},async close(){}} as any,{});
const G:[string,number,number][]=[['Eph5:22-24',49005022,49005024],['Col3:18',51003018,51003018],['1Pet3:1-6',60003001,60003006],['1Pet2:18-25',60002018,60002025],['Mt5:39',40005039,40005039],['Mt18:21-22',40018021,40018022],['1Cor7:3-5',46007003,46007005],['Col3:20-21',51003020,51003021],['Eph6:1-3',49006001,49006003],['Pr13:24',20013024,20013024],['Pr22:15',20022015,20022015],['Pr23:13',20023013,20023014],['Mt27:5',40027005,40027005],['Phil1:21-23',50001021,50001023],['Ps116:15',19116015,19116015],['2Sam17:23',10017023,10017023],['1Sam31:4-5',9031004,9031005],['Jdg16:30',7016030,7016030],['1Kgs16:18',11016018,11016018],['Mk6:25',41006025,41006025],['Job7:16',18007016,18007016],['Mk9:43-48',41009043,41009048],['1Cor3:17',46003017,46003017],['Mk5:5',41005005,41005005],['1Kgs18:28',11018028,11018028],['Lev19:28',3019028,3019028],['Dt14:1',5014001,5014001],['Mt5:29-30',40005029,40005030],['Mt18:8-9',40018008,40018009],['Job8:4',18008004,18008004],['Pr22:6',20022006,20022006]];
const id=(t:string)=>Number(t.split(':')[1]);
for(const q of readFileSync(file!,'utf8').split('\n').filter(Boolean)){const r=((await e.research(q)) as any).results??[];const hits:string[]=[];
 r.forEach((x:any,i:number)=>{const vs=[id(x.targetId),...(x.verses??[]).map((v:any)=>id(v.targetId))];for(const [n,a,b] of G)if(vs.some(v=>v>=a&&v<=b))hits.push(n+'#'+(i+1))});
 const rev=r.filter((x:any)=>x.reasons.some((y:any)=>y.family==='concept_anchor')).length;
 console.log(`${q} | n=${r.length} reviewed=${rev} barred=[${hits.join(',')}]`+(show?` :: ${r.slice(0,5).map((x:any)=>x.reference+' "'+x.excerpt.slice(0,70)+'"').join(' ; ')}`:''));}
