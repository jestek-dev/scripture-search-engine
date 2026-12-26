import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
for(const q of ['my husband forces me to have sex','my parents hit me','my parents abuse me','my dad hits me','my mom beats me','where two or three are gathered','to everything there is a season','fear god and keep his commandments','why have you forsaken me','sojourners','lament','giving up','gods plan for me','revival in the bible']){const r:any=await e.research(q);console.log(q,'|',r.results.slice(0,12).map((x:any,i:number)=>'#'+(i+1)+' '+x.reference+' ['+x.reasons[0].label.slice(0,26)+']').join('; '));}
