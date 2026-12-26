// Decision 14(a): golden gate before/after removing the Ps 116:15 link, both DBs. Plus rows shown for single everyday words today.
import {mk,DBS,DatabaseSync,gold,createEngine,page,repo} from './lib.mts';import {copyFileSync,rmSync} from 'node:fs';
const {corpusGoldenGate}=await import(repo+'/eval/src/gates/corpusGolden.ts');
for(const D of ['T','S']){const P=`/tmp/sweep-b/p-${D}.db`;copyFileSync(DBS[D]!,P);const db=new DatabaseSync(P);
 const run=async()=>{const pt={async execute(q:string,p:any[]=[]){return{rows:db.prepare(q).all(...p)}},async close(){}} as any;const g=await corpusGoldenGate(await createEngine(pt),gold,{presenceEngine:await createEngine(pt,{rankOptions:{limit:50}})});const l=Array.isArray(g)?g:[g];return new Set(l.flatMap((x:any)=>(x.findings??[]).map((f:any)=>f.message)))};
 const a=await run();const n=db.prepare("delete from concept_anchors where start_verse_id=19116015").run();const b=await run();
 console.log(D,'deleted',n.changes,'before',a.size,'after',b.size,'new',[...b].filter(x=>!a.has(x)));db.close();rmSync(P);
 const e=await mk(new DatabaseSync(DBS[D]!,{readOnly:true}));for(const q of ['greed','orphans','orphan','thankfulness','retirement','easter','funeral','lust','gospel','bullying','unforgiveness','decision making','hard times']){const p=await page(e,q);console.log('  ',q,p.length,'rows; first',p[0]?.reference,p[0]?.reasons?.[0]?.label)}}
