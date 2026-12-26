import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords } from '/home/user/scripture-search-engine/engine/dist/internal.js';
import { DatabaseSync } from 'node:sqlite'; import { copyFileSync, rmSync } from 'node:fs';
const S='/tmp/critic-item4/ship-s.db';copyFileSync('/tmp/perf/content.db',S);const db=new DatabaseSync(S);
const P:any={easter:'resurrection',greed:'covetousness',thankfulness:'thanksgiving',unforgiveness:'forgiving-others',orphans:'care-for-widows',retirement:'aging-and-old-age','reading the bible':'studying-the-word','decision making':'guidance','strength in hard times':'strength-in-weakness','gods promises':'gods-faithfulness','bad company':'friendship',bullying:'refuge-and-justice-for-the-oppressed'};
const X:any={bullying:['i was bullied','my dad bullies me','my boss is a bully'],'gods promises':['gods promises for healing','gods promises to israel'],greed:['overcoming greed'],'reading the bible':['i dont understand reading the bible'],orphans:['adopting orphans']};
for(const w of Object.keys(P)){const n=significantWords(w);db.prepare('INSERT INTO concept_lexicon VALUES (?,?,?,?)').run(P[w],w,n.join(' '),n.length);for(const t of n)db.prepare("INSERT OR IGNORE INTO spelling_terms VALUES (?,0,'lexicon')").run(t);
const e=await createEngine({async execute(q:string,a:any=[]){return{rows:db.prepare(q).all(...a) as any[]}},async close(){}} as any,{});
for(const q of [w,...(X[w]??[])])console.log(q,'=>',((await e.research(q)).results??[]).slice(0,4).map((x:any)=>x.reference+' {'+x.reasons[0].label.slice(0,28)+'}').join('; '));
db.prepare('DELETE FROM concept_lexicon WHERE concept_id=? AND phrase=?').run(P[w],w)}
db.close();rmSync(S);
