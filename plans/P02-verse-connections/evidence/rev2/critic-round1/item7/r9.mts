// rule 9 census: hand rows whose displayed verses are fewer than the reviewed span
import { DatabaseSync } from 'node:sqlite'; import {writeFileSync} from 'node:fs';
const { createEngine } = await import('/tmp/critic-item7/eng/index.js');
const db=new DatabaseSync('/tmp/critic-item7/shelf.db',{readOnly:true}); const cache=new Map<string,any>();
const port={async execute(q:string,p:readonly any[]=[]){let st=cache.get(q);if(!st){st=db.prepare(q);cache.set(q,st);}return {rows:st.all(...(p as never[])) as any[]};},async close(){}};
const vs=(db.prepare('select verse_id v from verses').all() as any[]).map(r=>r.v); const cnt=(a:number,b:number)=>vs.filter(v=>v>=a&&v<=b).length; const memo=new Map<string,number>(); const c=(a:number,b:number)=>{const k=a+'-'+b; if(!memo.has(k)) memo.set(k,cnt(a,b)); return memo.get(k)!;};
const e=await createEngine(port as any,{}); const qs=(db.prepare('SELECT DISTINCT phrase FROM concept_lexicon ORDER BY phrase').all() as any[]).map(r=>r.phrase as string);
let gapQ=0,partialQ=0,top5=0; const gaps:any[]=[],partials:any[]=[];
for(const q of qs){const r:any=await e.research(q); let g=false,p=false,t=false; (r.results??[]).forEach((row:any,i:number)=>{ if(!row.reasons.some((x:any)=>x.label.startsWith('Theme: '))) return;
  const ids=(row.verses??[row]).map((x:any)=>Number(x.targetId.split(':')[1])); const shownRange=c(Math.min(...ids),Math.max(...ids));
  if(shownRange>ids.length){g=true; gaps.push([q,i+1,row.reference,ids.length,shownRange]);}
  let span=row.grouping?c(row.grouping.section.startVerseId,row.grouping.section.endVerseId):null;
  if(span===null){ const id=ids[0]; const s=db.prepare("select start_verse_id s,end_verse_id e,concept_id,label from concept_anchors a join concepts k on k.id=a.concept_id where s<=? and e>=?").all(id,id) as any[]; const mine=s.filter(x=>row.reasons.some((y:any)=>y.label==='Theme: '+x.label)); span=Math.min(...mine.map(x=>c(x.s,x.e))); }
  if(span>ids.length){p=true; if(i<5)t=true; partials.push([q,i+1,row.reference,ids.length,span]);} }); if(g)gapQ++; if(p)partialQ++; if(t)top5++; }
console.log({searches:qs.length,searchesWithGappedRange:gapQ,gappedRows:gaps.length,distinctGapped:[...new Set(gaps.map(x=>x[2]+' '+x[3]+'/'+x[4]))].slice(0,40),searchesShowingPartOfAHandPassage:partialQ,inTop5:top5,partialRows:partials.length,sample:partials.filter(x=>x[1]<=5).slice(0,25)}); writeFileSync('r9.json',JSON.stringify({gaps,partials}));
