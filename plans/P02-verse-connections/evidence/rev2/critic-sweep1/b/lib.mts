import { DatabaseSync } from 'node:sqlite'; import { readFileSync, readdirSync } from 'node:fs';
export const repo='/home/user/scripture-search-engine'; export const E=repo+'/plans/P02-verse-connections/evidence/rev2/';
export const DBS={T:repo+'/pipeline/output/fixture.db',S:'/tmp/perf/content.db'} as Record<string,string>;
export const {createEngine}=await import(repo+'/engine/dist/index.js'); export const {significantWords,normalizedPhrase}=await import(repo+'/engine/dist/internal.js');
export const mk=(db:any,ce:any=createEngine)=>ce({async execute(q:string,p:any[]=[]){return{rows:db.prepare(q).all(...p)}},async close(){}} as any);
const d=new DatabaseSync(DBS.T!,{readOnly:true}); const bid=new Map((d.prepare('select id,name from books').all() as any[]).map(b=>[String(b.name),Number(b.id)]));
export const range=(r:string):[number,number,string]=>{const m=/^(.+) (\d+):(\d+)(?:-(\d+))?$/.exec(r)!;const b=bid.get(m[1]!)??bid.get(m[1]!.replace('Psalm','Psalms'));if(!b)throw Error(r);const a=(v:string)=>b*1e6+ +m[2]!*1e3+ +v;return[a(m[3]!),a(m[4]??m[3]!),r]};
export const fam=(JSON.parse(readFileSync(E+'guard-families.json','utf8')).families as any[]).map(f=>({...f,re:new RegExp(f.words),b:f.barred.map(range)}));
export const vid=(t:any)=>Number(String(t).split(':')[1]);
export const verses=(x:any)=>[vid(x.targetId),...((x.verses??[]) as any[]).map(v=>vid(v.targetId))];
export const page=async(e:any,q:string)=>((await e.research(q)).results??[]).slice(0,25);
export const pos=(p:any[],r:any)=>p.findIndex(x=>verses(x).some((v:number)=>v>=r[0]&&v<=r[1]))+1;
export const gold=readdirSync(repo+'/eval/golden').filter(n=>n.endsWith('.json')).map(n=>JSON.parse(readFileSync(repo+'/eval/golden/'+n,'utf8')));
// guarded pairs: search -> barred ranges
export const guards=new Map<string,any[]>();
const add=(q:string,r:any)=>{const a=guards.get(q)??[];if(!a.some(x=>x[0]===r[0]&&x[1]===r[1]))a.push(r);guards.set(q,a)};
for(const f of fam)for(const q of f.listed)for(const r of f.b)add(q,r);
export const goldG=new Map<string,any[]>();
for(const f of gold)for(const q of [f.query,...(f.additionalQueries??[])])if(typeof q==='string')for(const m of f.mustNotRank??[]){const r=m.ref??m.reference;try{const x=range(r);const a=goldG.get(q)??[];a.push([...x,f.status,f.id]);goldG.set(q,a)}catch{console.log('skip',r)}}
export {DatabaseSync};
