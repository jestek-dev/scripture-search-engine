import { DatabaseSync } from 'node:sqlite'; import { readFileSync, readdirSync } from 'node:fs';
import * as R from '/home/user/scripture-search-engine/engine/dist/corpus/repository.js'; import { significantWords as sw } from '/home/user/scripture-search-engine/engine/dist/tokenizer/index.js'; import { isMeaningfulPhraseFragment as ok } from '/home/user/scripture-search-engine/engine/dist/intents/lexical.js';
const db=new DatabaseSync('pipeline/output/fixture.db',{readOnly:true});
const port={async execute(q:string,p:any[]=[]){return{rows:db.prepare(q).all(...p) as any[]}},async close(){}};
const C=Object.values(R).find((x:any)=>typeof x==='function'&&x.prototype?.searchPhrase) as any; const repo=new C(port);
const c=JSON.parse(readFileSync('plans/P02-verse-connections/evidence/rev2/results/phrase-fault-census.json','utf8'));
const qs=new Set<string>(); const lex=(db.prepare('SELECT DISTINCT phrase FROM concept_lexicon').all() as any[]).map(r=>r.phrase);
for(const p of lex)qs.add(p);for(const p of lex)for(const f of ['what does the bible say about ','bible verses about ','what is ','how to '])qs.add(f+p);
let fired=0,fault=0;const names=new Set<string>();
for(const q of qs){if(!q.includes(' '))continue;if((await repo.searchPhrase(q)).length)continue;const f=await (R as any).searchLongestFragment(repo,q);if(!f||!ok(f.fragment,q))continue;fired++;const a=sw(q).length,b=sw(f.fragment).length;if(a>0&&b>=a&&f.fragmentWords<f.queryWords){fault++;names.add(q);}}
const rec=new Set(c.faultQueries.filter((x:any)=>x.src!=='golden').map((x:any)=>x.q));
console.log({searches:qs.size,fired,fault,recordedNonGolden:rec.size,missing:[...rec].filter((x:any)=>!names.has(x)).length});
