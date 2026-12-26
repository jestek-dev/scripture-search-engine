import { DatabaseSync } from 'node:sqlite'; import { readFileSync, writeFileSync } from 'node:fs';
import { normalizedPhrase } from '/home/user/scripture-search-engine/engine/dist/tokenizer/index.js';
const [list,outp,dbp]=process.argv.slice(2);
const db=new DatabaseSync(dbp??'/home/user/scripture-search-engine/pipeline/output/fixture.db',{readOnly:true});
const port={async execute(q:string,p:any[]=[]){return{rows:db.prepare(q).all(...p) as any[]}},async close(){}};
const e=await(await import('/tmp/critic-item2/scratch/hooked/index.js')).createEngine(port as any,{});
const lex=(db.prepare('SELECT DISTINCT phrase FROM concept_lexicon ORDER BY phrase').all() as any[]).map(r=>r.phrase as string);
const plain=(t:string)=>t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,'').replace(/\s+/g,' ').trim();
const W=new Set(lex.map(plain)),WN=new Set(lex.map(normalizedPhrase));
let m='V0',info:any=null;
const base=(a:any)=>a.phraseEvidence(a.fragment,a.useSignificant?a.fragSig:a.fragRaw,a.useSignificant?a.querySig:a.queryRaw);
(globalThis as any).__matchFilter=()=>true;
(globalThis as any).__fragHook=(a:any)=>{const fault=a.useSignificant&&a.fragSig>=a.querySig&&a.fragRaw<a.queryRaw;info={f:a.fragment,fs:a.fragSig,qs:a.querySig,fr:a.fragRaw,qr:a.queryRaw,fault};
 if(m==='V0')return base(a);const label=`Contains "${a.fragment}"`;const isW=(m==='NP'?WN.has(normalizedPhrase(a.query)):W.has(plain(a.query)));
 if(m!=='LIT'&&!fault)return base(a);if(!isW)return{...base(a),label};if(a.fragRaw>=a.queryRaw)return base(a);
 return{family:'token_overlap',label,strength:a.fragRaw/a.queryRaw};};
const run=async(q:string,mm:string)=>{m=mm;const r:any=await e.research(q);return(r.results??[]).slice(0,25).map((x:any)=>({r:x.reference,s:Math.round(x.score*10)/10,w:x.reasons[0]?.label??''}));};
const qs=list==='LEX'?lex:[...new Set(list!.split(',').flatMap(f=>readFileSync(f,'utf8').split('\n').map(s=>s.trim()).filter(Boolean)))];
const show=(a:any[])=>a.slice(0,5).map(x=>`${x.r}(${x.s} ${x.w.slice(0,34)})`).join('; ');
const n:any={};const out:any[]=[];
for(const q of qs){info=null;const v=await run(q,'V0');const o:any={q,info,V0:v.slice(0,5)};
 for(const mm of (process.env.M??'X0,LIT,NP').split(',')){const r=await run(q,mm);o[mm]=r.slice(0,5);const c5=v.slice(0,5).map(x=>x.r).join()!==r.slice(0,5).map(x=>x.r).join(),c25=v.map(x=>x.r).join()!==r.map(x=>x.r).join(),l=v[0]?.r!==r[0]?.r;n[mm]??={lead:0,five:0,page:0};if(l)n[mm].lead++;if(c5)n[mm].five++;if(c25)n[mm].page++;
  if(c5)console.log(`${mm}${l?'*LEAD':''} ${q} <${info?.f} ${info?.fs}/${info?.qs}>\n   was ${show(v)}\n   now ${show(r)}`);}
 out.push(o);if(process.env.ALL)console.log(`${q} <${info?.f} ${info?.fs}/${info?.qs} fault=${info?.fault}> ${show(v)}`);}
console.log(JSON.stringify({n:qs.length,...n}));writeFileSync(outp!,JSON.stringify(out));
