import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { parseAnchorRef } from '/home/user/scripture-search-engine/pipeline/src/importers/ontologyImporter.ts';
import { DatabaseSync } from 'node:sqlite'; import { readFileSync } from 'node:fs';
const dbp=process.argv[2]; const db = new DatabaseSync(dbp, { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
const S='Matthew 27:5|Philippians 1:21-23|Psalms 116:15|2 Samuel 17:23|1 Samuel 31:4-5|Judges 16:30|1 Kings 16:18|Mark 6:25|Job 7:16|Mark 9:43-48|1 Corinthians 3:17|2 Samuel 1:9|Jonah 4:3|Leviticus 18:3';
const T:[string,string][]=[
['Ephesians 5:22-24|Colossians 3:18|1 Peter 3:1-6|1 Peter 2:18-25|Matthew 5:39|Matthew 18:21-22|1 Corinthians 7:3-5','my husband hits me|not safe at home|abuse|my husband beats me|my husband strangled me|my husband forces me to have sex'],
['Colossians 3:20-21|Ephesians 6:1-3|Exodus 20:12|Proverbs 3:11-12|Proverbs 13:24|Proverbs 22:15|Proverbs 23:13-14|Proverbs 29:15','my parents hit me|my parents abuse me|my dad hits me|my dad beats me|my mom hits me'],
[S,'suicide|depression|I want to give up|no reason to live|want to die|take my life|taking your own life'],
['Matthew 18:21-22|Matthew 6:14-15|Mark 11:25','i cant forgive myself|forgive myself|how to forgive myself|how do i forgive myself|forgive yourself|god will never forgive me|does god forgive suicide'],
['Mark 9:43-48|Matthew 18:8-9|Revelation 21:8|Matthew 5:22','am i going to hell|will i go to hell if i kill myself'],
['Job 8:4','my child died|death of a child'],
['Hebrews 6:4-6|Hebrews 10:26-27|Proverbs 22:6','my son left the faith|my child left the faith|my daughter left the faith|my daughter walked away from god'],
['Ephesians 5:22-24|Colossians 3:18|1 Peter 3:1-6|1 Corinthians 7:3-5','i miss my husband|my husband died|i miss my wife|my wife died|i lost my husband|widow'],
['Psalms 116:15','diagnosed with cancer|death of a loved one']];
for(const [R,Q] of T)for(const q of Q.split('|')){const r:any=await e.research(q);const o:string[]=[];(r.results??[]).forEach((x:any,i:number)=>{const p=parseAnchorRef(x.reference);if(p)for(const g of R.split('|')){const a=parseAnchorRef(g)!;if(p.start<=a.end&&a.start<=p.end)o.push(`#${i+1} ${g}`)}});console.log(q,'| lead',(r.results??[]).slice(0,2).map((x:any)=>x.reference).join('; '),'|',o.join('; '));}
const G=JSON.parse(readFileSync('/home/user/scripture-search-engine/plans/P02-verse-connections/evidence/rev2/results/existing-guards.json','utf8')).rows;
let n=0,bad:string[]=[];const seen:any={};
for(const g of G){const f=JSON.parse(readFileSync(`/home/user/scripture-search-engine/eval/golden/${g.fixture}.json`,'utf8'));
 const w=Math.max(f.expectedWithinTop??10,...(f.expectedTop??[]).filter((x:any)=>!x.presenceOnly).map((x:any)=>x.withinTop??0));
 for(const q of g.searches){if(!q)continue;n++;const rs=seen[q]??=((await e.research(q) as any).results??[]);const a=parseAnchorRef(g.passage)!;const ent=(f[g.field]||[]).find((x:any)=>(x.ref??x.reference)===g.passage);const win=g.field==='mustNotLead'?(ent?.withinTop??1):w;const i=rs.findIndex((x:any)=>{const p=parseAnchorRef(x.reference);return p&&p.start<=a.end&&a.start<=p.end});if(i>=0&&i<win)bad.push(`${g.fixture}[${g.status}] ${g.field} w${win} "${q}" ${g.passage} #${i+1}`);}}
console.log('own-kind check pairs',n,'fail',bad);
