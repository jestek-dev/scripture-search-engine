// Decision 14(a): does removing Ps 116:15 make another barred passage rise on a guarded search (would trip the pending-guard rule)?
import {mk,DBS,DatabaseSync,page,pos,guards,goldG,range,fam} from './lib.mts';import {copyFileSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
const all=new Map<string,any[]>([...goldG]);for(const[k,v]of guards)all.set(k,[...(all.get(k)??[]),...v]);
const su=fam.find(f=>f.id==='suicide').b;for(const q of ['suicide and death','death','want to die','take my life','facing death','dying','my husband died','am i dying'])all.set(q,[...(all.get(q)??[]),...su]);
for(const D of ['T','S']){const P='/tmp/sweep-b/r3.db';copyFileSync(DBS[D]!,P);const db=new DatabaseSync(P);db.prepare('delete from concept_anchors where start_verse_id=19116015').run();const e0=await mk(new DatabaseSync(DBS[D]!,{readOnly:true})),e1=await mk(db);
 for(const[q,bs]of all){const a=await page(e0,q),b=await page(e1,q);for(const r of bs){const x=pos(a,r),y=pos(b,r);if(y&&(!x||y<x))console.log(D,q,r[2],x||'-','>',y)}}db.close();rmSync(P)}
console.log('done')
