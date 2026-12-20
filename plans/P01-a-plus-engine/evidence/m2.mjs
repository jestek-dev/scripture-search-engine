import { readFileSync } from 'node:fs';
import { open } from './lib.mjs';
const R='/home/user/scripture-search-engine';
const { db, engine } = await open('/home/user/release/content.db', R+'/engine/dist/index.js');
const pr=await engine.passage('John 3:16'); console.log(JSON.stringify(pr).slice(0,400));
const th=await engine.themes('anxiety'); console.log(JSON.stringify(th).slice(0,300));
const anchors = db.prepare("select concept_id c, start_verse_id s, end_verse_id e, source_id src from concept_anchors").all();
const V = JSON.parse(readFileSync('/home/user/scripture-reps/Scripture Memory/topics.json','utf8'));
const idsOf=(p)=>(p.passage?.verses||[]).map(v=>v.verseId);
let vp=0, ok=0, bad=[], inAny=0, tp=0, to=0, fired=0, uniq=new Set(), uniqIn=0;
for(const t of V){ const th=await engine.themes(t.name); const cids=(Array.isArray(th)?th:(th.concepts||[])).map(x=>x.conceptId); if(cids.length) fired++;
 for(const p of t.suggestedPassages){ vp++; const pr=await engine.passage(p.reference); const vs=idsOf(pr); if(!vs.length){bad.push(p.reference); continue;} ok++; const s=Math.min(...vs), e=Math.max(...vs); const any=anchors.some(a=>a.s<=e&&a.e>=s); if(any) inAny++; if(!uniq.has(p.reference)){uniq.add(p.reference); if(any) uniqIn++;} if(cids.length){ tp++; if(anchors.some(a=>cids.includes(a.c)&&a.s<=e&&a.e>=s)) to++; } } }
console.log(`versed passages ${vp}, parsed ${ok}, unparsed ${bad.length} e.g. ${bad.slice(0,5)}; distinct refs ${uniq.size}, overlapping any anchor ${uniqIn}; topic fires ${fired}/38; passages under firing topic ${tp}, overlapping that concept's anchors ${to}`);
