import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
const mk=async(f:string)=>{const db=new DatabaseSync(f,{readOnly:true});const st=new Map<string,any>();return {db,e:await createEngine({async execute(q:string,p:any[]=[]){let s=st.get(q);if(!s){s=db.prepare(q);st.set(q,s)}return{rows:s.all(...p)as any[]}},async close(){}}as any,{})}};
const A=await mk('/home/user/scripture-search-engine/pipeline/output/fixture.db'),B=await mk('/tmp/perf/content.db');
const ph=(A.db.prepare('select distinct phrase from concept_lexicon order by phrase').all()as any[]).map(x=>x.phrase).filter((_:any,i:number)=>true);
let n=0,lead=0,five=0,big=0;const ex:any[]=[];const d:number[]=[];
for(const q of ['ready to give up','hope','want to give up',...ph]){const a=((await A.e.research(q))as any).results,b=((await B.e.research(q))as any).results;n++;
 const o=(r:any,k:number)=>r.slice(0,k).map((x:any)=>x.reference).join('|');
 if(n<4)console.log(q,'same25',o(a,25)===o(b,25),'same10',o(a,10)===o(b,10),'\n A',o(a,10),'\n B',o(b,10));
 if(o(a,1)!==o(b,1)){lead++;if(ex.length<0)ex.push([q,a[0]?.reference,a[0]?.score.toFixed(1),b[0]?.reference,b[0]?.score.toFixed(1),b[0]?.reasons.map((s:any)=>s.label+' '+s.points.toFixed(1)).join('; ')])} if(o(a,5)!==o(b,5))five++;
 const m=new Map(b.map((x:any)=>[x.reference,x.score]));let mx=0;for(const x of a.slice(0,5))if(m.has(x.reference))mx=Math.max(mx,Math.abs(x.score-(m.get(x.reference)as number)));d.push(mx);if(mx>2.5)big++;}
d.sort((x,y)=>x-y);console.log({n,lead,five,big,med:d[d.length>>1],p90:d[Math.floor(d.length*.9)],max:d.at(-1)});for(const x of ex)console.log(x.join(' / ').slice(0,260));
