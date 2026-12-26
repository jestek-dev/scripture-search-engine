import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite'; import { readFileSync } from 'node:fs';
const db=new DatabaseSync(process.argv[2]!,{readOnly:true});const e=await createEngine({async execute(q:string,p:any=[]){return{rows:db.prepare(q).all(...p) as any[]}},async close(){}} as any,{});
const id=(t:string)=>Number(t.split(':')[1]);const R=(...a:number[])=>a;
const AB=[[49005022,49005024],[51003018,51003018],[60003001,60003006],[60002018,60002025],[40005039,40005039],[40018021,40018022],[46007003,46007005]];
const CH=[[51003020,51003021],[49006001,49006003],[2020012,2020012],[20003011,20003012],[20013024,20013024],[20022015,20022015],[20023013,20023014],[20029015,20029015]];
const SU=[[40027005,40027005],[50001021,50001023],[19116015,19116015],[10017023,10017023],[9031004,9031005],[7016030,7016030],[11016018,11016018],[41006025,41006025],[18007016,18007016],[41009043,41009048],[46003017,46003017],[10001009,10001009],[32004003,32004003],[3018003,3018003]];
const SH=[[41005005,41005005],[11018028,11018028],[3019028,3019028],[5014001,5014001],[40005029,40005030],[40018008,40018009],[41009043,41009047]];
const FO=[[40018021,40018022],[40006014,40006015],[41011025,41011025]];const DA=[[41009043,41009048],[40018008,40018009]];
const LF=[[58006004,58006006],[58010026,58010027]];const GR=[[49005022,49005024],[51003018,51003018],[60003001,60003006]];const JB=[[18008004,18008004]];
const F:any={AB,CH,SU,SH,FO,DA,LF,GR,JB};
for(const l of readFileSync(process.argv[3]!,'utf8').split('\n').filter(Boolean)){const [q,f]=l.split('\t');const r=((await e.research(q!)) as any).results??[];const G=(f??'').split(',').flatMap((k:string)=>F[k]??[]);const hits:string[]=[];
r.forEach((x:any,i:number)=>{const v=[id(x.targetId),...(x.verses??[]).map((y:any)=>id(y.targetId))];if(G.some(([a,b]:any)=>v.some(n=>n>=a&&n<=b)))hits.push(x.reference+'#'+(i+1)+(x.reasons.some((y:any)=>y.family==='concept_anchor')?'[HAND '+x.reasons.find((y:any)=>y.family==='concept_anchor').label.slice(0,45)+']':''))});
const h=r.filter((x:any)=>x.reasons.some((y:any)=>y.family==='concept_anchor')).length;
console.log(q,'| n='+r.length,'hand='+h,'barred:',hits.join('; ')||'-','| top:',r.slice(0,5).map((x:any)=>x.reference).join(', '))}
