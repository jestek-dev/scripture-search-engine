import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords } from '/home/user/scripture-search-engine/engine/dist/internal.js';
import { DatabaseSync } from 'node:sqlite'; import { readFileSync, copyFileSync, rmSync } from 'node:fs';
const D='/tmp/critic-item4/',B='/home/user/scripture-search-engine/plans/P02-verse-connections/evidence/rev2/results/';
const rd=JSON.parse(readFileSync(B+'spelling-census-read.json','utf8'));const c=JSON.parse(readFileSync(B+'spelling-census.json','utf8'));
const p=new Map<string,any>(c.pairs.map((x:any)=>[x.typed,x]));
const word=(x:any)=>typeof x==='string'?x.split('>')[0]!.trim():x.typed;const wrong=rd.wrong.map(word),right=rd.right.map(word);
const mk=(db:any)=>createEngine({async execute(q:string,a:any=[]){return{rows:db.prepare(q).all(...a) as any[]}},async close(){}} as any,{});
const e0=await mk(new DatabaseSync(D+'fixture.db',{readOnly:true}));copyFileSync(D+'fixture.db',D+'s3.db');const db=new DatabaseSync(D+'s3.db');
const toks=new Map<string,string>();for(const w of wrong)for(const t of significantWords(w)){toks.set(t,w);db.prepare("insert or ignore into spelling_terms values (?,0,'english')").run(t)}
for(const w of right)for(const t of significantWords(w))if(toks.has(t))console.log('STEM COLLISION right',w,'~ wrong',toks.get(t));
const e=await mk(db);const sm=async(e:any,q:string)=>{const o=await e.research(q);const r=o.results??[];return{l:r.slice(0,2).map((x:any)=>x.reference+' {'+x.reasons[0].label.slice(0,40)+'} '+x.excerpt.slice(0,60)).join(' ; '),f:r[0]?.reference,n:r.length,t:/^Theme:/.test(r[0]?.reasons[0].label??''),c:JSON.stringify(o.corrections??[])}};
for(const [nm,L] of [['wrong',wrong],['right',right]] as any){let n=0,chg=0,emp=0,th=0,still=0;for(const w of L)for(const q of (p.get(w)?.searches??[])){n++;const a=await sm(e0,q),b=await sm(e,q);if(a.c!==b.c&&nm==='right')console.log('RIGHT CHANGED',w,q);if(a.c===b.c&&nm==='wrong'&&b.c!=='[]')still++;if(a.f!==b.f){chg++;if(!b.n)emp++;if(a.t&&!b.t){th++;console.log('LOSES THEME',q,'|',a.l,'=>',b.l||'(nothing)')}else if(b.n)console.log('CHG',q,'|',a.l.slice(0,150),'=>',b.l.slice(0,230))}}console.log('##',nm,L.length,'searches',n,'firstchanged',chg,'emptied',emp,'losesTheme',th,'still',still)}
rmSync(D+'s3.db');
