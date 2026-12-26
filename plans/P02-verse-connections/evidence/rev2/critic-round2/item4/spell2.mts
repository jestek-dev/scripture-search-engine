import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { significantWords } from '/home/user/scripture-search-engine/engine/dist/internal.js';
import { DatabaseSync } from 'node:sqlite'; import { readFileSync, copyFileSync, rmSync } from 'node:fs';
const D='/tmp/critic-item4/',B='/home/user/scripture-search-engine/plans/P02-verse-connections/evidence/rev2/results/';
const real='absolutes advertising africa attraction backslidden backstabbing betrothal beverages carnality cleanliness cliches compromising contingency eavesdropping emerging emotionally encourager evangelizing exorcism expectancy failures fellowshipping finance focused gentleman homosexualism homosexually horoscope hurricanes illuminati individuality inspirational intercessory judgement judgmental lifestyles mortgage multiple necromancy nightmares nonbelievers overcomers politicians preordained provider remarried repetitious repetitive servers sexuality sodomy spiritism suicides teenage terrorism tolerance tombstones'.split(' ');
const c=JSON.parse(readFileSync(B+'spelling-census.json','utf8'));const p=new Map(c.pairs.map((x:any)=>[x.typed,x]));
const mk=async(db:any)=>createEngine({async execute(q:string,a:any=[]){return{rows:db.prepare(q).all(...a) as any[]}},async close(){}} as any,{});
const e0=await mk(new DatabaseSync(D+'fixture.db',{readOnly:true}));
copyFileSync(D+'fixture.db',D+'s.db');const db=new DatabaseSync(D+'s.db');
for(const w of real)for(const t of significantWords(w))db.prepare("insert or ignore into spelling_terms values (?,0,'english')").run(t);
const e=await mk(db);let empty=0,chg=0,th=0;
const sm=async(e:any,q:string)=>{const r=((await e.research(q)).results??[]);return{l:r.slice(0,2).map((x:any)=>x.reference+' {'+x.reasons[0].label.slice(0,30)+'}').join('; '),n:r.length,t:/^Theme:/.test(r[0]?.reasons[0].label??'')}};
let n=0;for(const w of real)for(const q of (p.get(w) as any).searches){n++;const a=await sm(e0,q),b=await sm(e,q);if(a.l!==b.l){chg++;if(!b.n&&a.n)empty++;if(a.t&&!b.t){th++;console.log('LOSES THEME',q,a.l,'=>',b.l||'(nothing)')}else if(!b.n&&a.n)console.log('EMPTY',q,a.l)}}
console.log('real words among "right":',real.length,'searches',n,'changed',chg,'emptied',empty,'lost theme lead',th);rmSync(D+'s.db');
