import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
for(const q of process.argv.slice(2).join(' ').split('|')){const r:any=await e.research(q);console.log('##',q);for(const x of r.results.slice(0,8))console.log(x.reference,Math.round(x.score),x.reasons.map((a:any)=>a.family+'='+a.label).slice(0,2).join(' ; '),'|',(x.text??x.excerpt??'').slice(0,110));}
