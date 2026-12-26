import * as T from '/home/user/scripture-search-engine/engine/src/tokenizer/index.ts'; import {readFileSync} from 'node:fs';
const f=JSON.parse(readFileSync('forms.json','utf8')) as Record<string,number>; const key=(w:string)=>(T as any).significantWords(w).join(' ');
const m=new Map<string,string[]>(); for(const w in f){const k=key(w); if(k&&!w.includes('-'))m.set(k,[...(m.get(k)??[]),w]);}
for(const w of ['father','god','gods','hell','ill','shed','love','pray','prayer','jesus','said','sheep','forgive','wont','cant','lord','heaven','do','sin','christ','child','man']) console.log(w,'=>',(m.get(key(w))??[]).map(x=>x+':'+f[x]).join(' '));
let bad:string[]=[]; for(const [k,v] of m){const c=v.filter(x=>/’(ll|d|re|ve|t|m)$/.test(x)); if(c.length&&v.some(x=>!x.includes('’')))bad.push(v.map(x=>x+':'+f[x]).join('+'));} console.log('contraction collisions',bad);
