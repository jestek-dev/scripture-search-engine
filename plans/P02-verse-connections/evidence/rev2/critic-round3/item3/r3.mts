import * as T from '/home/user/scripture-search-engine/engine/src/tokenizer/index.ts'; import {readFileSync} from 'node:fs'; import {DatabaseSync} from 'node:sqlite';
const f=JSON.parse(readFileSync('forms.json','utf8')) as Record<string,number>; const nt=(w:string)=>(T as any).normalizeToken(w);
const rel=(t:string)=>Object.keys(f).filter(w=>!w.includes('’')&&!w.includes('-')&&w!==t&&nt(w)===nt(t));
for(const t of ['father','god','gods','willing','might','will','say','love','lord','jesus']) {const r=rel(t);console.log(t,nt(t),r.length>12?r.length+' forms: '+r.slice(0,12):r.map(x=>x+':'+f[x]).join(' '));}
// real multi-word searches with a word printed nowhere
const Q=readFileSync('/home/user/scripture-search-engine/plans/P02-verse-connections/evidence/rev2/real-searches.txt','utf8').split('\n').filter(x=>x.trim());
const w=(q:string)=>(q.toLowerCase().replaceAll("'",'’').match(/[\p{L}\p{N}]+(?:[’\-][\p{L}\p{N}]+)*/gu)??[]);
const M=Q.filter(q=>w(q).length>1), S=Q.filter(q=>w(q).length===1); console.log('multi',M.length,'with an unprinted word',M.filter(q=>w(q).some(x=>!f[x])).length,'single',S.length,'unprinted',S.filter(q=>!f[w(q)[0]]).length, M.filter(q=>w(q).some(x=>!f[x])).slice(0,8));
const db=new DatabaseSync('/tmp/perf/content.db',{readOnly:true});
for(const t of ['father','say','lord']){const s=performance.now();const r=db.prepare('select distinct v.id,v.text from verse_tokens vt join verses v on v.id=vt.verse_row_id where vt.token=?').all(nt(t)) as any[];let n=0;for(const x of r)n+=(w(x.text).length>0?1:0);console.log('related via verse_tokens',t,r.length,(performance.now()-s).toFixed(1)+'ms')}
