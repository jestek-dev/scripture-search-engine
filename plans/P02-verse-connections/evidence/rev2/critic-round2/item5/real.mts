import { createEngine } from '/home/user/scripture-search-engine/engine/dist/index.js';
import { DatabaseSync } from 'node:sqlite'; import { readFileSync } from 'node:fs';
const db = new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db', { readOnly: true });
const port = { async execute(q: string, p: readonly any[] = []) { return { rows: db.prepare(q).all(...(p as never[])) as any[] }; }, async close() {} };
const e = await createEngine(port as any, {});
const qs=readFileSync('/home/user/scripture-search-engine/plans/P02-verse-connections/evidence/rev2/real-searches.txt','utf8').split('\n').map(s=>s.split('\t')[0].trim()).filter(Boolean);
const F=[4,5,8,11,15,18,20,22,25]; const t=Date.now(); let n=0; const c:any={};
const k=(r:string)=>{const m=r.match(/^(.*) (\d+):(\d+)/);if(!m)return '';const c=+m[2],v=+m[3];if(m[1]==='Job')return F.includes(c)?'friend':c>=32&&c<=37?'elihu':(c===1&&v>=9&&v<=11)||(c===2&&(v===4||v===5))?'satan':c===2&&v===9?'wife':'';if(m[1]==='Genesis'&&c===3&&[1,4,5].includes(v))return 'serpent';if(m[1]==='Jeremiah'&&c===28&&v<=4)return 'hananiah';if((m[1]==='Isaiah'&&c===36&&v>=4)||(m[1]==='2 Kings'&&c===18&&v>=19&&v<=35))return 'rabshakeh';return '';};
let top5=0;
for(const q of qs){if(Date.now()-t>170000)break;n++;const r:any=await e.research(q);const rs=r.results??[];if(r.kind!=='discovery')continue;const x=rs[0];if(!x)continue;if(rs.slice(0,5).some((y:any)=>k(y.reference)))top5++;const z=k(x.reference);if(z){c[z]=(c[z]??0)+1;console.log(q,'|',x.reference,z,Math.round(x.score),x.reasons[0].family,x.reasons[0].label,'|',(x.text??x.excerpt??'').slice(0,90));}}
console.log('ran',n,'of',qs.length,c,'top5',top5);
