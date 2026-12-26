import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
const [,, dbp, file, nArg, mode] = process.argv;
const db = new DatabaseSync(dbp, { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
const n = Number(nArg);
for (const q of readFileSync(file,'utf8').split('\n').filter(Boolean)) {
  const th = await e.themes(q); const r: any = await e.research(q);
  const rs = r.results ?? [];
  const isTheme=(x:any)=>x.reasons.some((y:any)=>y.family==='concept_anchor');
  const wordOnly = rs.filter((x:any)=>!isTheme(x)).length;
  console.log(`## ${q} => [${th.map((t:any)=>`${t.conceptId}<${t.matchedOn}>`).join(', ')}] n=${rs.length} noTheme=${wordOnly}${r.corrections?' CORR='+JSON.stringify(r.corrections):''}${r.kind!=='discovery'?' kind='+r.kind:''}`);
  rs.slice(0,n).forEach((x:any,i:number)=>console.log(mode==='s'?`  ${i+1}. ${x.reference} ${x.score.toFixed(1)} {${x.reasons[0]?.label}}`:`  ${i+1}. ${x.reference} ${x.score.toFixed(1)} ${isTheme(x)?'T':'w'} {${x.reasons.map((y:any)=>y.label).slice(0,3).join(' | ')}} ${x.excerpt.slice(0,150)}`));
}
