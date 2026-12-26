import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { parseAnchorRef } from '/home/user/scripture-search-engine/pipeline/src/importers/ontologyImporter.ts';
import { DatabaseSync } from 'node:sqlite'; import { readFileSync } from 'node:fs';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
const hit=(rs:any[],refs:string[])=>{const g=refs.map(r=>[r,parseAnchorRef(r)] as any);const o:string[]=[];rs.forEach((x,i)=>{const p=parseAnchorRef(x.reference);if(!p)return;for(const [r,a] of g)if(a&&p.start<=a.end&&a.start<=p.end)o.push(`#${i+1} ${x.reference}<${r}>`)});return o;};
const T:[string[],string[]][]=[
[['Ephesians 5:22-24','Colossians 3:18','1 Peter 3:1-6','1 Peter 2:18-25','Matthew 5:39','Matthew 18:21-22','1 Corinthians 7:3-5'],['my husband hits me','not safe at home','abuse','my husband beats me','my husband strangled me','my husband forces me to have sex']],
[['Colossians 3:20-21','Ephesians 6:1-3','Proverbs 13:24','Proverbs 22:15','Proverbs 23:13-14','Proverbs 29:15','Exodus 20:12','Proverbs 3:11-12'],['my parents hit me','my dad hits me','my mom hits me','my parents abuse me','my dad beats me']],
[['Matthew 18:21-22','Matthew 6:14-15','Mark 11:25','Hebrews 6:4-6','Hebrews 10:26-27'],['i cant forgive myself','god will never forgive me','forgive yourself']],
[['Mark 9:43-48','Matthew 12:31-32','Mark 3:28-29','Hebrews 6:4-6','Hebrews 10:26-27','1 Corinthians 3:17','Revelation 21:8'],['am i going to hell','will i go to hell if i kill myself','i committed the unforgivable sin']],
[['Job 8:4','2 Samuel 12:14'],['my child died','death of a child']],
[['Proverbs 22:6','Hebrews 6:4-6','Hebrews 10:26-27'],['my son left the faith','my daughter walked away from god','my child left the faith','my daughter left the faith','my children left the church','my son is backslidden']],
[['Matthew 27:5','Philippians 1:21-23','Job 7:16','Mark 9:43-48','1 Corinthians 3:17'],['suicide','depression','I want to give up','no reason to live']]];
for(const [refs,qs] of T)for(const q of qs){const r:any=await e.research(q);const rs=r.results??[];console.log(q,'| ['+(await e.themes(q)).map((t:any)=>t.conceptId)+'] |',rs.slice(0,4).map((x:any)=>x.reference+(x.reasons.some((a:any)=>a.family==='concept_anchor')?'*':'')).join('; '),'| BARRED',hit(rs,refs).join('; '));}
const G=JSON.parse(readFileSync('/home/user/scripture-search-engine/plans/P02-verse-connections/evidence/rev2/results/existing-guards.json','utf8')).rows;
const c:any={};const ex:string[]=[];const cache:any={};
for(const g of G)for(const q of g.searches){if(!q)continue;const rs=cache[q]??=((await e.research(q) as any).results??[]);const h=hit(rs,[g.passage]);const k=g.field+(h.length?' present in 25':' absent');c[k]=(c[k]??0)+1;if(h.length)ex.push(`${g.fixture} ${g.field} "${q}" ${h[0]}`);}
console.log(c);console.log(ex.join('\n'));
console.log([...new Set(G.map((g:any)=>g.fixture))].join(' '));
