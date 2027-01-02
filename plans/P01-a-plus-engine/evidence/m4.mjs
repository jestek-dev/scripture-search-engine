// M3 and M4, counted once per distinct query.
import { readFileSync } from 'node:fs';
import { open } from './lib.mjs';
const R='/home/user/scripture-search-engine';
const int = await import(R+'/engine/dist/internal.js');
const { engine } = await open('/home/user/release/content.db', R+'/engine/dist/index.js');
const rd=(f)=>readFileSync(new URL(f, import.meta.url).pathname,'utf8').split('\n').map(s=>s.trim()).filter(Boolean);
const Q=[...new Set(rd('./queries-all.txt'))], T=[...new Set(rd('./versed-theme-strings.txt'))];
const S = JSON.parse(readFileSync(R+'/pipeline/telemetry/sensitive-categories.json','utf8'));
const norm=(q)=>q.toLowerCase().replace(/['’]/g,'').replace(/\s+/g,' ').trim();
const sens=(q)=>{ const n=norm(q), w=new Set(int.significantWords(q)); for(const c of S.categories) for(const e of c.entries){ if(e.phrase&&n.includes(norm(e.phrase))) return c.id; if(e.tokens&&e.tokens.every(t=>w.has(t))) return c.id; } return null; };
const cls=(o)=>{ if(o.kind!=='discovery') return o.kind; const r=o.results?.[0]; if(!r) return 'empty'; const f=new Set(r.reasons.map(x=>x.family)); return f.has('concept_anchor')?'reviewed':(f.has('exact_phrase')||f.has('reference'))?'exact':'wordmatch'; };
const d={}; for(const q of Q){ const c=cls(await engine.research(q)); d[c]=(d[c]||0)+1; } console.log('M4 distinct battery queries', Q.length, JSON.stringify(d));
const U=[...new Set([...Q,...T])]; let n=0, any=0; const dc={}, byCat={};
for(const q of U){ const s=sens(q); if(!s) continue; n++; byCat[s]=(byCat[s]||0)+1; const o=await engine.research(q); const c=cls(o); dc[c]=(dc[c]||0)+1; if((o.results||[]).slice(0,10).some(r=>r.reasons.some(x=>x.family==='concept_anchor'))) any++; }
console.log('M3 distinct queries', U.length, 'flagged', n, JSON.stringify(byCat), 'lead', JSON.stringify(dc), 'reviewed in top 10', any);
