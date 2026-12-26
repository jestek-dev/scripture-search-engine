import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords } from '/home/user/scripture-search-engine/engine/dist/internal.js';
import { DatabaseSync } from 'node:sqlite'; import { copyFileSync, rmSync } from 'node:fs';
const S='/tmp/critic-item4/neg6.db';
const X:any={'unforgiveness=forgiving-others':['unforgiveness of myself','self unforgiveness','my unforgiveness of myself'],'bullying=refuge-and-justice-for-the-oppressed':['bullying and suicide']};
for(const D of ['/home/user/scripture-search-engine/pipeline/output/fixture.db','/tmp/perf/content.db']){console.log('##',D);copyFileSync(D,S);const db=new DatabaseSync(S);
const mk=()=>createEngine({async execute(q:string,a:any=[]){return{rows:db.prepare(q).all(...a) as any[]}},async close(){}} as any,{});
const t=async(e:any,q:string)=>((await e.research(q)).results??[]).slice(0,12).map((x:any)=>x.reference+' {'+x.reasons[0].label.slice(0,26)+'}').join('; ');
for(const k of Object.keys(X)){const [w,th]=k.split('=') as any;const e0=await mk();const B=[];for(const q of X[k])B.push(await t(e0,q));const n=significantWords(w);db.prepare('INSERT INTO concept_lexicon VALUES (?,?,?,?)').run(th,w,n.join(' '),n.length);for(const s of n)db.prepare("INSERT OR IGNORE INTO spelling_terms VALUES (?,0,'lexicon')").run(s);const e=await mk();let i=0;for(const q of X[k]){const a=await t(e,q);console.log(w,'|',q,B[i]===a?'SAME':'\n   before '+B[i]+'\n   after  '+a);i++}db.prepare('DELETE FROM concept_lexicon WHERE concept_id=? AND phrase=?').run(th,w)}db.close();rmSync(S)}
