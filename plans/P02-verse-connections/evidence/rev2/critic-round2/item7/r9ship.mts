import { DatabaseSync } from 'node:sqlite'; import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
const R='/home/user/scripture-search-engine'; const { createEngine } = await import('/tmp/critic-item7/eng2/index.js'); const { corpusGoldenGate } = await import(join(R,'eval/src/gates/corpusGolden.ts')); const { parseAnchorRef } = await import(join(R,'pipeline/src/importers/ontologyImporter.ts'));
const db=new DatabaseSync('/tmp/critic-item7/big.db',{readOnly:true}); const cache=new Map<string,any>(); const port={async execute(q:string,p:readonly any[]=[]){let st=cache.get(q);if(!st){st=db.prepare(q);cache.set(q,st);}return {rows:st.all(...(p as never[])) as any[]};},async close(){}};
const G:any=globalThis; G.__shelf='off'; const e=await createEngine(port as any,{}), pe=await createEngine(port as any,{rankOptions:{limit:50}});
const fx=readdirSync(join(R,'eval/golden')).filter(n=>n.endsWith('.json')).sort().map(n=>JSON.parse(readFileSync(join(R,'eval/golden',n),'utf8')));
const lex=(db.prepare('SELECT DISTINCT phrase FROM concept_lexicon ORDER BY phrase').all() as any[]).map(r=>r.phrase as string); const gold=fx.flatMap(f=>[f.query,...(f.additionalQueries??[])]).filter(Boolean); const qs=[...new Set([...lex,...gold])];
const s:any={searches:qs.length,filled:0,seqChanged:0,rowDroppedOnPage:0,handDropped:0,quoteDropped:0,dupAbove:0,partial:0,leadLabel:0}; const ex:any={hand:[],quote:[],above:[],partial:[],seq:[],filled:[]};
for(const q of qs){G.__r9=false;const b:any=(await e.research(q));G.__r9=true;G.__r9log=null;const a:any=(await e.research(q));G.__r9=false; const L=G.__r9log; if(!L) continue;
 if(L.filled.length){s.filled++; ex.filled.push([q,...L.filled]);} const B=b.results.map((r:any)=>r.targetId),A=a.results.map((r:any)=>r.targetId); if(B.join()!==A.join()){s.seqChanged++; ex.seq.push([q,b.results.filter((r:any)=>!A.includes(r.targetId)).map((r:any)=>r.reference),a.results.filter((r:any)=>!B.includes(r.targetId)).map((r:any)=>r.reference)]);}
 if(L.droppedBelow.length)s.rowDroppedOnPage++; const h=L.droppedBelow.filter((x:any)=>x[4]==='hand'),k=L.droppedBelow.filter((x:any)=>x[4]==='quote'); if(h.length){s.handDropped++;ex.hand.push([q,...h]);} if(k.length){s.quoteDropped++;ex.quote.push([q,...k]);} if(L.dupAbove.length){s.dupAbove++;ex.above.push([q,...L.dupAbove]);} if(L.partial.length){s.partial++;ex.partial.push([q,...L.partial]);} }
s.goldenNew="not run";

const hid:any[]=[];
console.log(JSON.stringify(s)); for(const k of Object.keys(ex)) console.log(k,ex[k].length,JSON.stringify(ex[k].slice(0,8)).slice(0,1300)); console.log(JSON.stringify(hid.slice(0,8))); writeFileSync('r9sim-shipped.json',JSON.stringify({s,ex,hid},null,1));
