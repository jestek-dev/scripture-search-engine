import { DatabaseSync } from 'node:sqlite';
import { corpusGoldenGate } from '/home/user/scripture-search-engine/eval/src/gates/corpusGolden.ts';
import { readFileSync } from 'node:fs';
const R='/home/user/scripture-search-engine/';
const base=JSON.parse(readFileSync(R+'eval/golden/governing-authorities.json','utf8'));
const W=new Set(['how to seek god']);
(globalThis as any).__matchFilter=()=>true;
(globalThis as any).__fragHook=(a:any)=>{const b=a.phraseEvidence(a.fragment,a.useSignificant?a.fragSig:a.fragRaw,a.useSignificant?a.querySig:a.queryRaw);
 if(!(a.useSignificant&&a.fragSig>=a.querySig&&a.fragRaw<a.queryRaw))return b;const label=`Contains "${a.fragment}"`;return W.has(a.query)?{family:'token_overlap',label,strength:a.fragRaw/a.queryRaw}:{...b,label};};
const {createEngine}=await import('/tmp/critic-item2/scratch/hooked/index.js');
const mk=(id:string,query:string,reference:string,n:number)=>({id,query,status:'active',note:['critic'],expectedTop:[{reference}],expectedWithinTop:n});
for(const p of [R+'pipeline/output/fixture.db','/tmp/perf/content.db']){const db=new DatabaseSync(p,{readOnly:true});
 const port={async execute(q:string,a:any[]=[]){return{rows:db.prepare(q).all(...a) as any[]}},async close(){}};
 const e=await createEngine(port as any,{}),pe=await createEngine(port as any,{rankOptions:{limit:50}});
 for(const f of [mk('a','god will help you','Psalms 46:5',1),mk('b','how to seek god','Jeremiah 29:12-13',1),mk('c','god will help you','Psalms 46:5',3),mk('d','how to seek god','Jeremiah 29:12-13',3)]){
  const g:any=await corpusGoldenGate(e,[f] as any,{presenceEngine:pe});console.log(p.split('/').pop(),f.query,'top',f.expectedWithinTop,g.status,(g.findings??[]).map((x:any)=>x.message.slice(0,170)));}}
