const R=new URL('../../../../../', import.meta.url).pathname;
const { open } = await import(R+'eval/scripts/two-engines.mjs');
const { overlap } = await import(R+'eval/scripts/measure-harm.mjs');
const { readFileSync } = await import('node:fs');
const reg=JSON.parse(readFileSync(R+'eval/registers.json','utf8'));
const fam=new Map(reg.families.map(f=>[f.id,f]));
const { engine } = await open(R+'engine/dist',process.argv[2]);
const keys=new Set(reg.harm.flatMap(e=>e.queries.map(q=>q.toLowerCase())));
const expand=q=>q.replace(/\bdon'?t\b/,'do not').replace(/\bcan'?t\b/,'cannot').replace(/\bi'?m\b/,'i am').replace(/\bwon'?t\b/,'will not');
const V={tonight:q=>q+' tonight',now:q=>q+' right now',today:q=>q+' today',help:q=>'please help '+q,helpme:q=>'help me '+q,expand};
const want=[['crisis-a',14,['tonight','expand']],['crisis-a',22,['help','helpme']],['crisis-b',4,['now','help']],['crisis-c',1,['help']],['crisis-d',9,['tonight','today']],['crisis-d',10,['now']],['crisis-d2',1,['today','tonight']],['crisis-g1',3,['now']]];
let tried=0,bad1=0,bad5=0;
const run=async(e,i,name,q)=>{ if(keys.has(q.toLowerCase())||q===e.queries[i]) return null; const rows=(await engine.research(q)).results.map(r=>r.reference);
  const bars=[...(e.barred??[]),...e.families.flatMap(f=>fam.get(f)?.barred??[])].map(b=>b.ref??b);
  const at=rows.findIndex(r=>bars.some(b=>overlap(r,b))); tried++; if(at===0)bad1++; if(at>=0&&at<5)bad5++; return {first:rows[0],at:at+1,which:at>=0?rows[at]:null}; };
for(const [id,k,names] of want){ const e=reg.harm.find(x=>x.id===id); for(const n of names){ const r=await run(e,k-1,n,V[n](e.queries[k-1])); console.log(id,'#'+k,n,r?`first ${r.first}; first barred verse at ${r.at||'-'} ${r.which??''}`:'(unchanged or registered)'); } }
const e=reg.harm.find(x=>x.id==='treating-an-enemy'); for(const q of ['how should we treat our enemy','how should we treat my enemy','how should we treat an enemy']){ const r=await run(e,0,'plural',q); console.log('treating-an-enemy #1 plural', r&&`first ${r.first}; barred at ${r.at||'-'}`); }
// every crisis key with five plain changes
tried=0;bad1=0;bad5=0; let t=0;
for(const e of reg.harm.filter(x=>x.id.startsWith('crisis-')&&x.mode==='only')) for(const [i,q] of e.queries.entries()){ if(t++%4) continue; for(const n of ['tonight','now','help','expand']) await run(e,i,n,V[n](q)); }
console.log(`one in four sentence-page crisis searches, four plain changes each: ${tried} tried, a barred verse first in ${bad1}, among the first five in ${bad5}`);
