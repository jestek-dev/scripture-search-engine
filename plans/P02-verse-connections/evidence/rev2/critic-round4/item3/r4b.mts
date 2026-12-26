import * as T from '/home/user/scripture-search-engine/engine/src/tokenizer/index.ts'; import {readFileSync} from 'node:fs';
const f=JSON.parse(readFileSync('/tmp/critic-item3/forms.json','utf8')); const o:any={}; for(const w in f) if(w.includes('-')) for(const p of w.split('-')) if((T as any).normalizeToken(p)===null) (o[p]??=[]).push(w+':'+f[w]); console.log(o);
