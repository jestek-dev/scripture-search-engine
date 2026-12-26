import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords } from '/home/user/scripture-search-engine/engine/dist/internal.js';
import { DatabaseSync } from 'node:sqlite';
import { writeFileSync } from 'node:fs';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const st=new Map<string,any>();
const port = { async execute(q: string, p: readonly any[] = []) { let s=st.get(q); if(!s){s=db.prepare(q);st.set(q,s);} return { rows: s.all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
const rows=db.prepare('select distinct phrase from concept_lexicon').all() as any[];
const LEX=new Set(['token_overlap','proximity','passage_terms','translation_variant']);
let n=0,inv=0,invLex=0,invFirst=0,quoteQ=0,quoteLose=0,weakAbove=0,minority=0,kinds:any={}; const out:any={inv:[],quote:[],weak:[]};
for(const {phrase} of rows){
  const r:any=await e.research(phrase); kinds[r.kind]=(kinds[r.kind]??0)+1; if(r.kind!=='discovery')continue; n++;
  const res=r.results; const sig=significantWords(phrase).length;
  // rule 2
  const has=(x:any)=>(x.verses??[x]).some((v:any)=>v.reasons.some((s:any)=>s.family==='exact_phrase'&&s.points>59.9)) ;
  const hasFull=await (async()=>{ if(sig<3)return false; const f=db.prepare('select count(*) n from verses_fts where verses_fts match ?').get('"'+phrase.replaceAll('"','""')+'"') as any; return f.n>0;})();
  if(hasFull){quoteQ++; if(!has(res[0])){quoteLose++; out.quote.push([phrase,res[0].reference,res[0].score,res.findIndex(has)+1,res.find(has)?.reference]);}}
  // rule 6: per theme, use verse-level evidence
  const vs=res.map((x:any)=>{const m:any={};let lex=0;for(const v of (x.verses??[x]))for(const s of v.reasons){if(s.family==='concept_anchor')m[s.label]=Math.max(m[s.label]??0,s.points);} const best=(x.verses??[x]).reduce((a:any,b:any)=>b.score>a.score?b:a); for(const s of best.reasons)if(LEX.has(s.family))lex+=s.points; return {ref:x.reference,score:x.score,m,lex,noLex:x.score-lex,phrase:best.reasons.some((s:any)=>s.family==='exact_phrase')}});
  let found=false,lexc=false,first=false;
  for(let i=0;i<vs.length;i++)for(let j=i+1;j<vs.length;j++)for(const t in vs[i].m)if(t in vs[j].m&&vs[i].m[t]<vs[j].m[t]-1e-6){found=true; if(!vs[i].phrase&&vs[i].noLex<vs[j].noLex-1e-6){lexc=true; if(i===0&&!first){first=true; out.inv.push([phrase,vs[i].ref,vs[i].m[t],vs[j].ref,vs[j].m[t]]);}}}
  if(found)inv++; if(lexc)invLex++; if(first)invFirst++;
  // weak-only above a theme row
  const wi=vs.findIndex((v:any,i:number)=>Object.keys(v.m).length===0&&!res[i].reasons.some((s:any)=>s.family==='exact_phrase'));
  const ti=vs.findLastIndex((v:any)=>Object.keys(v.m).length>0);
  if(wi>=0&&ti>wi){weakAbove++; out.weak.push([phrase,vs[wi].ref,vs[wi].score,vs[ti].ref,vs[ti].score]);}
}
console.log({n,kinds,inv,invLex,invFirst,quoteQ,quoteLose,weakAbove});
writeFileSync('/tmp/critic-item1/rules.json',JSON.stringify(out,null,0).replaceAll('],[','],\n['));
for(const k in out)console.log(k,out[k].slice(0,14).map((x:any)=>x.map((y:any)=>typeof y==='number'?Math.round(y*10)/10:y).join(' / ')).join('\n'));
