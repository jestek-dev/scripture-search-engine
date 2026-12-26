import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords, significantWordsWithSurface } from '/home/user/scripture-search-engine/engine/dist/tokenizer/index.js';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const mk = (limit:number)=>createEngine(port as any, { rankOptions: { limit } });
const e25 = await mk(25), e500 = await mk(500);
const web = JSON.parse(readFileSync('/home/user/scripture-search-engine/pipeline/fixtures/web-subset.json','utf8')).verses;
const df = new Map<string,number>(); const vt:string[][]=[]; const surf:Map<string,string>[]=[];
for (const v of web){ const ws=significantWordsWithSurface(v.text); const t=ws.map(w=>w.token); vt.push(t); surf.push(new Map(ws.map(w=>[w.token,w.surface]))); for(const x of t) df.set(x,(df.get(x)??0)+1); }
console.log('vocab',df.size,'zero',vt.filter(t=>t.length===0).length);
const refOf=(v:any)=>`${v.book_name} ${v.chapter}:${v.verse}`;
async function has(e:any,q:string,ref:string){ const r:any=await e.research(q); if(r.kind!=='discovery') return {kind:r.kind,pos:-1,n:0}; const i=r.results.findIndex((x:any)=>x.reference===ref|| (x.reference.startsWith(ref.split(':')[0]+':') && coversRef(x.reference,ref))); return {kind:r.kind,pos:i,n:r.results.length,top:r.results[0]?.reference}; }
function coversRef(span:string,ref:string){ const m=span.match(/:(\d+)(?:[-–](\d+))?$/); if(!m) return false; const v=+ref.split(':').pop()!; const a=+m[1], b=+(m[2]??m[1]); return v>=a&&v<=b; }
// spot checks
for (const [q,ref] of [['father','John 10:30'],['I and the Father are one','John 10:30'],['who do you say that I am','Matthew 16:15'],['one God and Father of all','Ephesians 4:6'],['mercy','Jude 1:21'],['lord','Revelation 22:21']] as const){
  console.log(q,'->',ref, JSON.stringify(await has(e25,q,ref)), 'limit500', JSON.stringify(await has(e500,q,ref)));
}
const step=+(process.argv[2]??'10'); let n=0, one25=0, one500=0, two25=0, capFail=0, otherFail=0, three25=0; const fails:string[]=[];
const t0=performance.now();
for (let i=0;i<web.length;i+=step){ const toks=[...vt[i]].sort((a,b)=>df.get(a)!-df.get(b)!); if(!toks.length) continue; n++;
  const ref=refOf(web[i]); const w=(k:number)=>surf[i].get(toks[k])!;
  const a=await has(e25,w(0),ref);
  if(a.pos>=0) one25++; else { const b=await has(e500,w(0),ref); if(b.pos>=0) one500++; else { if(df.get(toks[0])!>200) capFail++; else { otherFail++; if(fails.length<30) fails.push(`${ref} [${w(0)} -> ${toks[0]} df=${df.get(toks[0])}] n=${b.n} top=${b.top}`);} } }
  const q2=toks.length>1? w(0)+' '+w(1): w(0); const c=await has(e25,q2,ref); if(c.pos>=0) two25++;
  const q3=toks.slice(0,3).map((_,k)=>w(k)).join(' '); const d=await has(e25,q3,ref); if(d.pos>=0) three25++;
}
console.log({n,one25,one500_extra:one500,capFail,otherFail,two25,three25,ms:Math.round(performance.now()-t0)});
console.log(fails.join('\n'));
