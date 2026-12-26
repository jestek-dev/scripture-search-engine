import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords } from '/home/user/scripture-search-engine/engine/dist/internal.js';
import { DatabaseSync } from 'node:sqlite'; import { copyFileSync, rmSync } from 'node:fs';
const S='/tmp/critic-item4/neg.db';
const X:any={'reading the bible=studying-the-word':['reading the bible when depressed','praying and reading the bible'],'gods promises=gods-faithfulness':['gods promises for the lonely','gods promises of wealth','gods promises for healing'],'decision making=guidance':['making the decision to end my life']};
for(const D of ['/home/user/scripture-search-engine/pipeline/output/fixture.db','/tmp/perf/content.db']){console.log('##',D);copyFileSync(D,S);const db=new DatabaseSync(S);
const mk=()=>createEngine({async execute(q:string,a:any=[]){return{rows:db.prepare(q).all(...a) as any[]}},async close(){}} as any,{});
const t=async(e:any,q:string)=>((await e.research(q)).results??[]).slice(0,6).map((x:any)=>x.reference+' {'+x.reasons[0].label.slice(7,28)+'}').join('; ');
for(const k of Object.keys(X)){const [w,th]=k.split('=') as any;const e0=await mk();const B=[];for(const q of X[k])B.push(await t(e0,q));const n=significantWords(w);db.prepare('INSERT INTO concept_lexicon VALUES (?,?,?,?)').run(th,w,n.join(' '),n.length);for(const s of n)db.prepare("INSERT OR IGNORE INTO spelling_terms VALUES (?,0,'lexicon')").run(s);const e=await mk();let i=0;for(const q of X[k])console.log(q,'\n   before',B[i++],'\n   after ',await t(e,q));db.prepare('DELETE FROM concept_lexicon WHERE concept_id=? AND phrase=?').run(th,w)}db.close();rmSync(S)}
