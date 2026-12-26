import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync, copyFileSync } from 'node:fs';
const D='/tmp/critic-item4/'; const G='/home/user/scripture-search-engine/eval/golden/';
const base=new DatabaseSync(D+'fixture.db',{readOnly:true});
const mk=async(db:any)=>createEngine({async execute(q:string,p:readonly any[]=[]){return{rows:db.prepare(q).all(...(p as never[])) as any[]}},async close(){}} as any,{});
const e0=await mk(base);
const qs=new Set<string>();
for(const r of base.prepare('select phrase from concept_lexicon').all() as any[]) qs.add(r.phrase);
for(const f of readdirSync(G)) if(f.endsWith('.json')){const j=JSON.parse(readFileSync(G+f,'utf8'));for(const x of (Array.isArray(j)?j:j.fixtures??[j])){if(x.query)qs.add(x.query);for(const a of x.additionalQueries??[])qs.add(a);}}
const extra=['thou shalt not kill','you shall not kill','why did cain kill abel','is it wrong to kill','kill the fatted calf','who killed goliath','why did saul want to kill david','god hates divorce','what does god hate','love your enemies and hate evil','six things the lord hates','i hate my brother','i hate my job','my wife died','my wife left me','my wife is abusive','lots wife','jobs wife','potiphars wife','hosea wife','find a wife','my husband wants a divorce','my parents are getting a divorce','my husband divorced me','going through a divorce','recovering from alcohol','my dad is an alcoholic','is it a sin to drink alcohol','take courage','be strong and take courage','courage in the face of death','corporate greed','i am the light of the world','should i divorce my abusive husband'];
extra.forEach(x=>qs.add(x));
const sims:[string,string,string,string][]=[
 ['kill','hope-in-despair','kill myself','kill'],['hate','hope-in-despair','i hate myself','hate'],['wantkill','hope-in-despair','want to kill myself','kill want'],
 ['wife','godly-marriage','wife','wife'],['divorce','marriage-divorce-teaching','divorce','divorce'],['courage','courage','courage','courage'],['greed','covetousness','greed','greed'],['alcohol','drunkenness','alcohol','alcohol'],['repent','repentance','repent','repent']];
const run=async(e:any,q:string)=>((await e.research(q)).results??[]).slice(0,5).map((x:any)=>x.reference);
const b=new Map<string,string[]>(); for(const q of qs)b.set(q,await run(e0,q));
console.log('searches',qs.size);
for(const [n,c,p,norm] of sims){
 const f=D+`sim-${n}.db`; copyFileSync(D+'fixture.db',f); const db=new DatabaseSync(f);
 db.prepare('insert into concept_lexicon values (?,?,?,?)').run(c,p,norm,norm.split(' ').length);
 const e=await mk(db); const ch:string[]=[]; let lead=0;
 for(const q of qs){const r=await run(e,q);const o=b.get(q)!;if(r.join()!==o.join()){if(r[0]!==o[0])lead++;ch.push(`   ${q}: ${o.slice(0,3).join('; ')} -> ${r.slice(0,3).join('; ')}`)}}
 console.log(`## ${p} -> ${c} norm=${norm}: first5 changed ${ch.length}, lead ${lead}`); ch.forEach(x=>console.log(x)); db.close();
}
