import { DatabaseSync } from 'node:sqlite'; import { readFileSync, writeFileSync } from 'node:fs';
import { significantWords } from '/home/user/scripture-search-engine/engine/dist/tokenizer/index.js';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const S='/tmp/critic-item2/scratch/';
const E1 = await (await import(S+'hooked/index.js')).createEngine(port as any, {});
const E2 = await (await import(S+'inner/index.js')).createEngine(port as any, {});
const OPEN = new Set(['what','who','how','why','when','where','is','are','does','do','did','can','should','the','a','an','to','about']);
const words=(t:string)=>[...t.toLowerCase().matchAll(/[\p{L}\p{N}]+/gu)].map(m=>({w:m[0],s:m.index!,e:m.index!+m[0].length}));
function within(phrase:string,text:string){const pw=words(phrase).map(x=>x.w),tw=words(text);let found=false;for(let i=0;i+pw.length<=tw.length;i++){if(!pw.every((w,j)=>tw[i+j]!.w===w))continue;found=true;let c=false;for(let j=0;j+1<pw.length;j++)if(/[.?]/.test(text.slice(tw[i+j]!.e,tw[i+j+1]!.s)))c=true;if(!c)return true;}return !found;}
let info:any=null, mode='V0', filt:string[]=[];
const base=(a:any)=>a.phraseEvidence(a.fragment,a.useSignificant?a.fragSig:a.fragRaw,a.useSignificant?a.querySig:a.queryRaw);
const rule=(a:any,literal:boolean)=>{const fault=a.useSignificant&&a.fragSig>=a.querySig&&a.fragRaw<a.queryRaw; const label=`Contains "${a.fragment}"`;
 if(!literal&&!fault)return base(a); if(a.fragSig>=3)return{...base(a),label};
 const q=a.query.trim().split(/\s+/),f=a.fragment.split(/\s+/);let st=-1;for(let i=0;i+f.length<=q.length;i++)if(f.every((w:string,j:number)=>q[i+j]===w)){st=i;break;}
 const lead=st<0?[]:q.slice(0,st),tr=st<0?['?']:q.slice(st+f.length);
 if(tr.length===0&&lead.every((w:string)=>OPEN.has(w.toLowerCase())))return{...base(a),label};
 return{family:'token_overlap',label,strength:a.fragRaw/a.queryRaw};};
(globalThis as any).__fragHook=(a:any)=>{if(mode==='V0')info={f:a.fragment,fs:a.fragSig,qs:a.querySig,fault:a.useSignificant&&a.fragSig>=a.querySig&&a.fragRaw<a.queryRaw};return mode==='V0'?base(a):rule(a,mode==='LIT')};
(globalThis as any).__matchFilter=(p:string,t:string)=>{if(mode==='V0')return true;const ok=within(p,t);if(!ok)filt.push(p);return ok;};
const run=async(q:string,m:string)=>{mode=m;filt=[];const r:any=await(m==='INNER'?E2:E1).research(q);return{rows:(r.results??[]).slice(0,5).map((x:any)=>`${x.reference} [${Math.round(x.score)} ${(x.reasons[0]?.label??'').slice(0,45)}]`),filt:[...new Set(filt)]};};
const qs=readFileSync(process.argv[2]!,'utf8').split('\n').map(s=>s.trim()).filter(Boolean); const out:any[]=[];
const refs=(r:any)=>r.rows.map((x:string)=>x.split(' [')[0]).join(';'); const n:any={};
for(const q of qs){info=null;const v0=await run(q,'V0');const i=info;const o:any={q,info:i,V0:v0};
 let line=`\n# ${q}  ${i?`run="${i.f}" ${i.fs}/${i.qs}${i.fault?' FAULT':''}`:'-'}\n  V0  ${v0.rows.slice(0,4).join(' ; ')}`;
 for(const m of ['ZS','INNER','LIT']){const r=await run(q,m);o[m]=r;const c=refs(r)!==refs(v0),l=r.rows[0]?.split(' [')[0]!==v0.rows[0]?.split(' [')[0];n[m]??={five:0,lead:0};if(c)n[m].five++;if(l)n[m].lead++;
  if(r.rows.join()!==v0.rows.join())line+=`\n  ${m}${l?'*LEAD':''} ${r.rows.slice(0,4).join(' ; ')}${r.filt.length?' filt:'+r.filt.join('/'):''}`;}
 out.push(o);console.log(line);}
console.log(JSON.stringify({total:qs.length,n}));writeFileSync(process.argv[3]!,JSON.stringify(out,null,1));
