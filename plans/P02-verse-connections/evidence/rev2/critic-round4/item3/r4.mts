import {DatabaseSync} from 'node:sqlite'; import * as T from '/home/user/scripture-search-engine/engine/src/tokenizer/index.ts';
const db=new DatabaseSync('/home/user/scripture-search-engine/pipeline/output/fixture.db',{readOnly:true});
const V=db.prepare('select id,text from verses').all() as any[]; const W=/[\p{L}\p{N}]+(?:[’\-][\p{L}\p{N}]+)*/gu; const P=new Map<string,Set<number>>();
for(const v of V)for(const w of v.text.toLowerCase().match(W)??[]){(P.get(w)??P.set(w,new Set()).get(w)!).add(v.id)}
const nt=(w:string)=>(T as any).normalizeToken(w); const txt=new Map(V.map(v=>[v.id,v.text.toLowerCase().match(W)??[]] as any)) as Map<number,string[]>;
// related via verse_tokens lookup vs brute force, every apostrophe-free unhyphenated word
const q=db.prepare('select distinct verse_row_id r from verse_tokens where token=?'); const byKey=new Map<string,string[]>();
for(const w of P.keys()) if(!/[’\-]/.test(w)){const k=nt(w); if(k)byKey.set(k,[...(byKey.get(k)??[]),w])}
let bad=0,n=0; for(const [k,ws] of byKey){const c=new Set((q.all(k) as any[]).map(x=>x.r)); for(const w of ws){n++; let m=0; for(const r of c) if(txt.get(r)!.includes(w))m++; if(m!==P.get(w)!.size)bad++;}} console.log('related words checked',n,'wrong',bad);
// compounds by part: does verse_tokens / fts find part
let cb:string[]=[]; for(const w of P.keys()) if(w.includes('-')) for(const p of w.split('-')){const s=new Set((db.prepare('select rowid r from verses_fts where verses_fts match ?').all('"'+p.split('’')[0]+'"') as any[]).map(x=>x.r)); if([...P.get(w)!].some(r=>!s.has(r)))cb.push(w)} console.log('compounds missed via fts part',cb);
