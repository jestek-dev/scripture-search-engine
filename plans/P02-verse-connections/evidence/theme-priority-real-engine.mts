import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, { rankOptions: { limit: 25 } });
const cols=db.prepare("PRAGMA table_info(concept_lexicon)").all().map((r:any)=>r.name); console.log(cols.join(','));
const phrases=db.prepare("SELECT DISTINCT phrase AS p FROM concept_lexicon").all().map((r:any)=>r.p);
let n=0, lead=0, inv=0, invQ=0, noAnch=0, anchCounts:number[]=[], ex:string[]=[]; let minAnchor=1e9, maxWeak=0;
for (const q of phrases){ const r:any=await e.research(q); if(r.kind!=='discovery'){continue;} n++;
  const isA=(x:any)=>x.reasons.some((z:any)=>z.family==='concept_anchor');
  const flags=r.results.map(isA); const na=flags.filter(Boolean).length; anchCounts.push(na);
  if(na===0){noAnch++; continue;}
  if(!flags[0]) { lead++; if(ex.length<12) ex.push(`${q} -> ${r.results[0].reference} [${r.results[0].reasons.map((z:any)=>z.family+':'+Math.round(z.points)).join(',')}]`); }
  const last=flags.lastIndexOf(true); const k=flags.slice(0,last).filter((f:boolean)=>!f).length; if(k>0){invQ++; inv+=k;}
  for(const x of r.results){ if(isA(x)) minAnchor=Math.min(minAnchor,x.score); else maxWeak=Math.max(maxWeak,x.score); }
}
anchCounts.sort((a,b)=>a-b);
console.log({phrases:phrases.length,n,noAnch,leadNotTheme:lead,queriesWithWordResultAboveTheme:invQ,suchResults:inv,medianThemeResultsInTop25:anchCounts[anchCounts.length>>1],minAnchor:Math.round(minAnchor*10)/10,maxNonAnchor:Math.round(maxWeak*10)/10});
console.log(ex.join('\n'));
