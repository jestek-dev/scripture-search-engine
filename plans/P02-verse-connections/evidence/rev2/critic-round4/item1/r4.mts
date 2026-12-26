// rule 4 as published vs X0: for every wording, does a run exist holding all key words but fewer words? list; compare to Item 2's rows
import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords } from '/home/user/scripture-search-engine/engine/dist/internal.js';
import { DatabaseSync } from 'node:sqlite';
const db=new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db',{readOnly:true});const st=new Map<string,any>();
const e=await createEngine({async execute(q:string,p:any[]=[]){let s=st.get(q);if(!s){s=db.prepare(q);st.set(q,s)}return{rows:s.all(...p)as any[]}},async close(){}}as any,{});
const f=db.prepare('select count(*) n from verses_fts where verses_fts match ?');const has=(p:string)=>(f.get('"'+p.replaceAll('"','""')+'"')as any).n>0;
let applies=0,lead:any[]=[];
for(const {phrase:q} of db.prepare('select distinct phrase from concept_lexicon').all()as any[]){const w=q.trim().split(/\s+/);if(w.length<3||w.length>14||has(q))continue;let run='';o:for(let s=w.length-1;s>=3;s--)for(let i=0;i+s<=w.length;i++){const p=w.slice(i,i+s).join(' ');if(has(p)){run=p;break o}}
 if(!run)continue;const k=significantWords(q),r=significantWords(run);if(r.length<2||r.length<k.length)continue;applies++;const x=((await e.research(q))as any).results[0];if(x.reasons.some((s:any)=>s.family==='exact_phrase'))lead.push(q+' => '+x.reference);}
console.log(applies,lead.length,lead.join('\n'));
