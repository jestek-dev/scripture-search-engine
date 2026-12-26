import { DatabaseSync } from 'node:sqlite'; import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
const R='/home/user/scripture-search-engine';
const { createEngine } = await import('/tmp/critic-item7/eng/index.js'); const { corpusGoldenGate } = await import(join(R,'eval/src/gates/corpusGolden.ts'));
const db=new DatabaseSync('/tmp/critic-item7/shelf.db',{readOnly:true}); const cache=new Map<string,any>();
const port={async execute(q:string,p:readonly any[]=[]){let st=cache.get(q);if(!st){st=db.prepare(q);cache.set(q,st);}return {rows:st.all(...(p as never[])) as any[]};},async close(){}};
const e=await createEngine(port as any,{}); const pe=await createEngine(port as any,{rankOptions:{limit:50}});
const G:any=globalThis; const qs=(db.prepare('SELECT DISTINCT phrase FROM concept_lexicon ORDER BY phrase').all() as any[]).map(r=>r.phrase as string);
const run=async(q:string,v:string)=>{G.__shelf=v;G.__field=0;const r:any=await e.research(q);return {kind:r.kind,rows:(r.results??[]) as any[],field:G.__field};};
const isHand=(r:any)=>r.reasons.some((x:any)=>x.label.startsWith('Theme: ')); const isQ=(r:any)=>r.reasons.some((x:any)=>x.family==='exact_phrase'); const isX=(r:any)=>r.reasons.some((x:any)=>x.family==='cross_reference'||x.label.startsWith('Related theme'));
const isS=(r:any)=>r.reasons.some((x:any)=>x.label.startsWith('Shelf: '));
const fixtures=readdirSync(join(R,'eval/golden')).filter(n=>n.endsWith('.json')).sort().map(n=>JSON.parse(readFileSync(join(R,'eval/golden',n),'utf8')));
const base=new Map<string,any>(); for(const q of qs) base.set(q,await run(q,'off'));
let themed=0,full=0,room=0,qBelow=0,multi=0; for(const b of base.values()){ if(!b.rows.some(isHand)) continue; themed++; if(b.rows.length>=25) full++; else room++; const last=b.rows.findLastIndex(isHand); if(b.rows.slice(1).some((r:any,i:number)=>isQ(r)&&!isHand(r)&&b.rows.slice(0,i+1).some(isHand))) qBelow++; if(new Set(b.rows.flatMap((r:any)=>r.reasons.filter((x:any)=>x.label.startsWith('Theme: ')).map((x:any)=>x.label))).size>1) multi++; }
const out:any={searches:qs.length,themed,pageFull:full,pageHasRoom:room,quotationBelowAHandPassage:qBelow,twoOrMoreThemes:multi,variants:{}}; console.log(JSON.stringify(out));
G.__shelf='off'; const key=(g:any)=>new Set((g.findings??[]).map((f:any)=>f.message)); const g0=key(await corpusGoldenGate(e,fixtures,{presenceEngine:pe} as any)); console.log('baseline findings',g0.size);
for(const v of process.argv.slice(2)){ const s:any={changedPage:0,handLeft:0,handMoved:0,handSplit:0,quoteLeft:0,quoteMoved:0,xrefLeftOrMoved:0,shelfVisible:0,shelfVisibleTop10:0,shelfAboveAnyHand:0,shelfAboveOwnHand:0,fieldRows:0,leadChanged:0}; const ex:any={};
 const note=(k:string,q:string,m:string)=>{(ex[k]??=[]).push(`${q}: ${m}`)};
 for(const q of qs){const b=base.get(q),a=await run(q,v); s.fieldRows+=a.field>0?1:0; const ref=(r:any)=>r.reference; const at=new Map(a.rows.map((r:any,i:number)=>[r.targetId,i])); 
  if(JSON.stringify(b.rows)!==JSON.stringify(a.rows)) s.changedPage++; if(b.rows[0]&&a.rows[0]?.targetId!==b.rows[0].targetId){s.leadChanged++;note('lead',q,`${ref(b.rows[0])} -> ${ref(a.rows[0])}`);}
  const f:any={}; b.rows.forEach((r:any,i:number)=>{ let j=at.get(r.targetId) as number|undefined; if(j===undefined){const k=a.rows.findIndex((x:any)=>(x.verses??[]).some((y:any)=>y.targetId===r.targetId)); if(k>=0) j=k;}
   const m=`${ref(r)} #${i+1} -> ${j===undefined?'gone':'#'+(j+1)}`;
   if(isHand(r)){ if(j===undefined) f.handLeft=m; else {if(j!==i) f.handMoved??=m; if(ref(a.rows[j])!==ref(r)) f.handSplit??=`${ref(r)} -> ${ref(a.rows[j])}`;}}
   if(isQ(r)){ if(j===undefined) f.quoteLeft=m; else if(j!==i) f.quoteMoved??=m;}
   if(isX(r)&&!isHand(r)&&(j===undefined||j!==i)) f.xrefLeftOrMoved??=m; });
  const si=a.rows.findIndex(isS); if(si>=0){f.shelfVisible=ref(a.rows[si]); if(si<10) f.shelfVisibleTop10='1'; if(a.rows.slice(si+1).some((r:any)=>isHand(r)&&!isS(r))) f.shelfAboveAnyHand=ref(a.rows[si]);
   a.rows.forEach((r:any,i:number)=>{for(const x of r.reasons) if(x.label.startsWith('Shelf: ')&&!isHand(r)&&a.rows.slice(i+1).some((z:any)=>z.reasons.some((y:any)=>y.label==='Theme: '+x.label.slice(7)))) f.shelfAboveOwnHand??=`${ref(r)} #${i+1}`;});}
  for(const k of Object.keys(f)){s[k]++;note(k,q,f[k]);} }
 G.__shelf=v; const g=key(await corpusGoldenGate(e,fixtures,{presenceEngine:pe} as any)); s.goldenNew=[...g].filter(m=>!g0.has(m)).length; ex.goldenNew=[...g].filter(m=>!g0.has(m));
 out.variants[v]={s,ex}; console.log(v,JSON.stringify(s)); writeFileSync('/tmp/critic-item7/sim-'+process.argv.slice(2).join('_')+'.json',JSON.stringify(out,null,1)); }
