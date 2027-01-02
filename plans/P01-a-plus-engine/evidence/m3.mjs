import { readFileSync } from 'node:fs';
import { open } from './lib.mjs';
const R='/home/user/scripture-search-engine';
const { engine } = await open('/home/user/release/content.db', R+'/engine/dist/index.js');
const Q = readFileSync(new URL('./queries-all.txt', import.meta.url).pathname,'utf8').split('\n').filter(Boolean);
const T = readFileSync(new URL('./versed-theme-strings.txt', import.meta.url).pathname,'utf8').split('\n').filter(Boolean);
const tier=(r)=>{ const f=new Set(r.reasons.map(x=>x.family)); if(f.has('concept_anchor')) return 'reviewed'; if(f.has('reference')||f.has('exact_phrase')) return 'exact'; return 'wordmatch'; };
for (const [name,set] of [['battery',Q],['versed-themes',T]]) { let n=0, leadWM=0, leadWMwithRev=0, inv=0, leadExactRev=0; const ex=[];
 for(const q of set){ const o=await engine.research(q); if(o.kind!=='discovery'||!o.results?.length) continue; n++; const ts=o.results.map(tier); const firstRev=ts.indexOf('reviewed'); if(ts[0]==='wordmatch'){ leadWM++; if(firstRev>0){ leadWMwithRev++; if(ex.length<14) ex.push(`${q} | lead ${o.results[0].reference} (${o.results[0].score.toFixed(1)}) | first reviewed #${firstRev+1} ${o.results[firstRev].reference} (${o.results[firstRev].score.toFixed(1)})`);} } if(ts[0]==='exact'&&firstRev>0) leadExactRev++; const top10=ts.slice(0,10); if(firstRev>=0 && top10.slice(0, Math.min(10,firstRev)).includes('wordmatch')) inv++; }
 console.log(`${name}: discovery with results ${n}; word-match lead ${leadWM}, of which a reviewed result sits lower ${leadWMwithRev}; any word-match above first reviewed within top 10: ${inv}; exact lead with reviewed lower ${leadExactRev}`); console.log(ex.join('\n')); }
