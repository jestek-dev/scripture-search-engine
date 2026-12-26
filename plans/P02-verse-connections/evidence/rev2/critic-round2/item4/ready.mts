import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords } from '/home/user/scripture-search-engine/engine/dist/internal.js';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync, copyFileSync, rmSync } from 'node:fs';
const D='/tmp/critic-item4/',R='/home/user/scripture-search-engine/',G=R+'eval/golden/';
const T:Record<string,string>={'easter':'resurrection','christmas':'incarnation','crucifixion':'the-cross','murder':'the-ten-commandments','greed':'covetousness','thankfulness':'thanksgiving','unforgiveness':'forgiving-others','orphans':'care-for-widows','music':'praise','singing':'praise','retirement':'aging-and-old-age','missions':'sharing-your-faith','reading the bible':'studying-the-word','decision making':'guidance','hard times':'refuge-in-trouble','strength in hard times':'strength-in-weakness','gods plan':'providence','gods promises':'gods-faithfulness','waiting on god':'remembered-wait-for-the-lord','endurance':'do-not-lose-heart'};
const mk=async(db:any)=>createEngine({async execute(q:string,p:any=[]){return{rows:db.prepare(q).all(...p) as any[]}},async close(){}} as any,{});
const base=new DatabaseSync(D+'fixture.db',{readOnly:true});const e0=await mk(base);
const ids=new Set((base.prepare('select id from concepts').all() as any[]).map(x=>x.id));
const qs=new Set<string>();const gold=new Set<string>();
for(const r of base.prepare('select phrase from concept_lexicon').all() as any[])qs.add(r.phrase);
for(const f of readdirSync(G))if(f.endsWith('.json')){const j=JSON.parse(readFileSync(G+f,'utf8'));for(const q of [j.query,...(j.additionalQueries??[])])if(q){qs.add(q);gold.add(q)}}
for(const f of [R+'plans/P02-verse-connections/evidence/rev2/real-searches.txt',D+'b.txt',D+'c.txt'])for(const q of readFileSync(f,'utf8').split('\n'))if(q)qs.add(q);
`my father was murdered|my son was murdered|my daughter was murdered|i murdered someone|will god forgive a murderer|i was murdered inside|i am an orphan|orphaned|i had a hard time forgiving|i am having a hard time|time is hard|hard hearted in the last times|what time is it hard|god has no plan for me|does god have a plan for my suffering|gods plan failed me|why did god plan this|make a decision to end my life|decision to die|making a decision for christ|decision to divorce|waiting for god to heal me|wait god|is it a sin to read the bible in bed|bible reading plan|read my bible|sing|songs|song of songs|singing at a funeral|music at a funeral|is secular music a sin|mission|missionary|retire|christmas alone|first christmas without my mom|christmas after death|easter bunny|easter eggs|crucify|greedy|god promised me|god broke his promises|gods promises to israel|promise god|god promise|i cant endure anymore|cant endure the pain|endure|thankful|unforgiven|unforgivable|murder suicide|suicide is murder|is suicide murder|is abortion murder|abortion is murder|is killing murder|the plan of god|god planned my death|strength hard time`.split('|').forEach(q=>qs.add(q));
const tok=new Map([...qs].map(q=>[q,new Set(significantWords(q))] as const));
const run=async(e:any,q:string)=>((await e.research(q)).results??[]).slice(0,5).map((x:any)=>x.reference);
for(const [w,c] of Object.entries(T)){
 const n=significantWords(w);const norm=n.join(' ');
 const f=D+'r.db';rmSync(f,{force:true});copyFileSync(D+'fixture.db',f);const db=new DatabaseSync(f);
 db.prepare('insert into concept_lexicon values (?,?,?,?)').run(c,w,norm,n.length);
 for(const t of n)db.prepare("insert or ignore into spelling_terms values (?,0,'lexicon')").run(t);
 const e=await mk(db);let hit=0;const out:string[]=[];
 for(const q of qs){const s=tok.get(q)!;if(!n.every(t=>s.has(t)))continue;hit++;const o=await run(e0,q),r=await run(e,q);if(o.join()!==r.join())out.push(`   ${gold.has(q)?'[G] ':''}${q}: ${o.slice(0,2).join('; ')||'(nothing)'} -> ${r.slice(0,3).join('; ')}`)}
 console.log(`## ${w} -> ${c}${ids.has(c)?'':' (NO SUCH ID)'} key=[${norm}] containing=${hit} changed=${out.length}`);out.forEach(x=>console.log(x));db.close();
}
rmSync(D+'r.db',{force:true});
