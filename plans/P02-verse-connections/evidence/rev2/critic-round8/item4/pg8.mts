import { DatabaseSync } from 'node:sqlite'; import { copyFileSync } from 'node:fs';
const repo='/home/user/scripture-search-engine'; const {createEngine}=await import(repo+'/engine/dist/index.js'); const {significantWords}=await import(repo+'/engine/dist/internal.js');
const mk=(db:any)=>createEngine({async execute(q:string,p:any=[]){return{rows:db.prepare(q).all(...p)}},async close(){}} as any);
const s='/tmp/critic-item4/pg8.db'; copyFileSync('/tmp/perf/content.db',s); const db=new DatabaseSync(s); const e0=await mk(new DatabaseSync('/tmp/perf/content.db',{readOnly:true}));
const k=significantWords('orphans'); db.prepare('INSERT INTO concept_lexicon VALUES (?,?,?,?)').run('care-for-widows','orphans',k.join(' '),k.length); for(const w of k) db.prepare("INSERT OR IGNORE INTO spelling_terms VALUES (?,0,'lexicon')").run(w);
const e1=await mk(db);
for(const q of process.argv.slice(2)) for(const [n,e] of [['before',e0],['after',e1]] as any){const r=(await e.research(q)).results; console.log('##',q,n,r.length); r.slice(0,40).forEach((x:any,i:number)=>console.log(i+1,x.reference,'|',x.reasons?.[0]?.label,'|',x.score))}
