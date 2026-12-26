import { DatabaseSync } from 'node:sqlite'; import { copyFileSync, readFileSync } from 'node:fs';
const R='/home/user/scripture-search-engine/';
const { createEngine } = await import(R+'engine/dist/index.js'); const { significantWords } = await import(R+'engine/dist/internal.js');
const T:any=JSON.parse(process.argv[3]);
const src=process.argv[2],dst='/tmp/critic-themes/ship5.db'; copyFileSync(src,dst);
const w=new DatabaseSync(dst); for(const [q,t] of Object.entries<string>(T)){const n=significantWords(q); if(!w.prepare('select 1 from concepts where id=?').get(t))console.log('NOTHEME',t); w.prepare('insert into concept_lexicon values(?,?,?,?)').run(t,q,n.join(' '),n.length); for(const x of n) w.prepare("insert or ignore into spelling_terms values(?,0,'lexicon')").run(x);} w.close();
const mk=(p:string)=>{const db=new DatabaseSync(p,{readOnly:true});return createEngine({async execute(q:string,a:any=[]){return{rows:db.prepare(q).all(...a) as any[]}},async close(){}} as any,{})};
const A=await mk(src),B=await mk(dst); const top=async(e:any,q:string)=>((await e.research(q)).results??[]).slice(0,3).map((x:any)=>x.reference).join('; ')||'-';


const full=async(e:any,q:string)=>((await e.research(q)).results??[]).map((x:any)=>({r:x.reference,t:(x.reasons?.[0]?.label??'')}));
for(const q of process.argv[4].split('|')){const a=await full(A,q),b=await full(B,q);
 console.log(q,'\n   top5 now  :',a.slice(0,5).map((x:any)=>x.r).join('; '),'\n   top5 after:',b.slice(0,5).map((x:any)=>x.r).join('; '),'\n   where today\'s first 3 land:',a.slice(0,3).map((x:any)=>x.r+' ['+x.t+'] -> '+((b.findIndex((y:any)=>y.r===x.r)+1)||'gone')).join('; '));}
