import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { open } from './lib.mjs';
import YAML from '/home/user/scripture-search-engine/node_modules/yaml/dist/index.js';
const R='/home/user/scripture-search-engine';
const int = await import(R+'/engine/dist/internal.js');
const tokset = (s) => [...new Set(int.significantWords(s))].sort().join(' ');
const { db, engine } = await open('/home/user/release/content.db', R+'/engine/dist/index.js');
const books = new Map(db.prepare('select id,name from books').all().map(r => [r.name, r.id]));
// concepts from release DB
const lex = db.prepare('select concept_id c, normalized n from concept_lexicon').all();
const key2c = new Map(); for (const r of lex) { const k=[...new Set(r.n.split(' '))].sort().join(' '); if(!key2c.has(k)) key2c.set(k,new Set()); key2c.get(k).add(r.c); }
const anchors = db.prepare("select concept_id c, start_verse_id s, end_verse_id e, source_id src, weight w from concept_anchors").all();
const aBy = new Map(); for (const a of anchors){ if(!aBy.has(a.c)) aBy.set(a.c,[]); aBy.get(a.c).push(a); }
console.log('concepts', db.prepare('select count(*) n from concepts').get().n, 'anchor rows', anchors.length, 'by source', JSON.stringify(db.prepare('select source_id, count(*) n from concept_anchors group by 1').all()));
const inAnch=(c,id)=> (aBy.get(c)||[]).some(a=>id>=a.s&&id<=a.e);
// M1 Torrey
const T = JSON.parse(readFileSync(R+'/docs/research/torrey-topical/torrey-miller-topics.json','utf8'));
let mapped=0, mc=new Set(), corro=0, anchTot=0, cand=0, cand2=0; const perC=[];
for (const t of T){ const names=[t.torreyTopic,t.millerHeading].filter(Boolean).map(n=>n.replace(/,\s*THE$/i,'')); let cs=null; for(const n of names){ const k=tokset(n); if(k&&key2c.has(k)){cs=key2c.get(k);break;} } if(!cs) continue; mapped++;
  const cnt=new Map(); for(const p of t.points) for(const r of p.refs){ const b=books.get(r.book); if(!b) continue; for(let v=r.verseStart; v<=(r.verseEnd??r.verseStart); v++){ const id=b*1e6+r.chapter*1e3+v; cnt.set(id,(cnt.get(id)??0)+1);} }
  for(const c of cs){ mc.add(c); const as=(aBy.get(c)||[]).filter(a=>a.src!=='openbible-topics'); const co=as.filter(a=>{for(let id=a.s;id<=a.e;id++) if(cnt.has(id)) return true; return false;}).length; corro+=co; anchTot+=as.length; let n=0,n2=0; for(const [id,k] of cnt){ if(!inAnch(c,id)){n++; if(k>=2)n2++;} } cand+=n; cand2+=n2; perC.push([c,t.torreyTopic,as.length,co,cnt.size]); } }
console.log(`M1 torrey topics ${T.length}; heading equals a lexicon token-set: ${mapped}; concepts touched ${mc.size}; editorial+torrey anchors in those concepts ${anchTot}, corroborated by the Torrey topic ${corro}; Torrey verses not under any anchor of the mapped concept ${cand} (named under >=2 points: ${cand2})`);
console.log(perC.slice(0,12).map(x=>x.join('|')).join('\n'));
// M2 Versed
const V = JSON.parse(readFileSync('/home/user/scripture-reps/Scripture Memory/topics.json','utf8'));
const fam = (r)=> r?.reasons?.[0] ? r.reasons.map(x=>x.family) : [];
const cls = (out)=>{ if(out.kind!=='discovery') return out.kind; const r=out.results?.[0]; if(!r) return 'empty'; const f=new Set(r.reasons.map(x=>x.family)); if(f.has('concept_anchor')) return 'reviewed'; if(f.has('exact_phrase')||f.has('reference')) return 'exact'; return 'wordmatch'; };
let vp=0, vInAny=0, vTopicFired=0, vTopicOverlap=0, vTopicPass=0; const themes=new Set();
const anyAnch=(s,e)=>anchors.some(a=>a.s<=e&&a.e>=s);
for(const t of V){ const th=await engine.themes(t.name); const cids=(th.concepts||th.matches||th||[]).map?.(x=>x.conceptId)||[]; if(cids.length) vTopicFired++;
  for(const p of t.suggestedPassages){ vp++; (p.themes||[]).forEach(x=>themes.add(x.trim().toLowerCase())); const pr=await engine.passage(p.reference); const vs=(pr.verses||[]).map(v=>+String(v.targetId).split(':')[1]); if(!vs.length) continue; const s=Math.min(...vs), e=Math.max(...vs); if(anyAnch(s,e)) vInAny++; if(cids.length){ vTopicPass++; if(cids.some(c=>(aBy.get(c)||[]).some(a=>a.s<=e&&a.e>=s))) vTopicOverlap++; } } }
console.log(`M2 versed topics ${V.length} passages ${vp}; topic name fires a concept: ${vTopicFired}; passages overlapping ANY anchor ${vInAny}; of ${vTopicPass} passages under a firing topic, ${vTopicOverlap} overlap an anchor of that concept; distinct theme strings ${themes.size}`);
const dist={}; const ex={}; for(const q of themes){ const o=await engine.research(q); const c=cls(o); dist[c]=(dist[c]||0)+1; (ex[c] ||= []).length<8 && ex[c].push(q+' -> '+(o.results?.[0]?.reference||'')); }
console.log('M2 theme-string lead class', JSON.stringify(dist)); console.log(JSON.stringify(ex,null,0));
writeFileSync('/tmp/versed-theme-strings.out.txt',[...themes].join('\n'));
// M3/M4 battery
const S = JSON.parse(readFileSync(R+'/pipeline/telemetry/sensitive-categories.json','utf8'));
const norm=(q)=>q.toLowerCase().replace(/['’]/g,'').replace(/\s+/g,' ').trim();
const sens=(q)=>{ const n=norm(q), w=new Set(int.significantWords(q)); for(const c of S.categories) for(const e of c.entries){ if(e.phrase&&n.includes(e.phrase)) return c.id; if(e.tokens&&e.tokens.every(t=>w.has(t))) return c.id; } return null; };
const Q = readFileSync(''+new URL('./queries-all.txt', import.meta.url).pathname+'','utf8').split('\n').filter(Boolean);
const d4={}, d3={}; let sN=0, sAny=0; const sEx=[];
for(const q of [...Q, ...themes]){ const o=await engine.research(q); const c=cls(o); if(Q.includes(q)) d4[c]=(d4[c]||0)+1; const s=sens(q); if(s){ sN++; d3[c]=(d3[c]||0)+1; const any=(o.results||[]).slice(0,10).some(r=>r.reasons.some(x=>x.family==='concept_anchor')); if(any) sAny++; if(c!=='reviewed'&&sEx.length<25) sEx.push(`[${s}] ${c} any10=${any} top=${o.results?.[0]?.reference}`); } }
console.log('M4 battery lead class', JSON.stringify(d4)); console.log(`M3 sensitive queries ${sN}, lead class ${JSON.stringify(d3)}, with a reviewed result in top 10: ${sAny}`); console.log(sEx.join('\n'));
