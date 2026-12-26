import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {significantWords} from '/home/user/scripture-search-engine/engine/src/tokenizer/index.ts';
import {createRequire} from 'node:module';
const req=createRequire('/home/user/scripture-search-engine/pipeline/package.json');
const YAML=req('yaml');
const R='/home/user/scripture-search-engine';
const T=readdirSync(R+'/ontology/concepts').filter(f=>f.endsWith('.yaml')).map(f=>YAML.parse(readFileSync(R+'/ontology/concepts/'+f,'utf8')));
const lex=T.map(t=>({id:t.id,w:(t.lexicon??[]).map((x:any)=>significantWords(typeof x==='string'?x:x.phrase??x.text??'')).filter((a:string[])=>a.length)}));
const V=JSON.parse(readFileSync(R+'/pipeline/fixtures/web-subset.json','utf8')).verses;
const C=new Map<string,Set<string>>(),U=new Map<string,Set<string>[]>();
for(const v of V){const k=v.book_name+' '+v.chapter;const s=significantWords(v.text);if(!C.has(k)){C.set(k,new Set());U.set(k,[]);}s.forEach(x=>C.get(k)!.add(x));U.get(k)!.push(new Set(s));}
const out:any={};let one:any={};let tv=0;
for(const [k,s] of C){out[k]=lex.filter(l=>l.w.some(w=>w.every(x=>s.has(x)))).map(l=>l.id);one[k]=lex.filter(l=>l.w.some(w=>w.length>1&&w.every(x=>s.has(x)))).length;
 tv+=lex.filter(l=>l.w.some(w=>U.get(k)!.some(u=>w.every(x=>u.has(x))))).length;}
const n=Object.values(out).map((a:any)=>a.length).sort((a:any,b:any)=>a-b);
const q=(p:number)=>n[Math.floor(p*(n.length-1))];
console.log('chapters',n.length,'total',n.reduce((a:any,b:any)=>a+b,0),'median',q(.5),'p90',q(.9),'max',q(1),'zero',n.filter((x:any)=>x===0).length);
console.log('all key words in ONE verse: total',tv);
for(const k of ['Luke 15','Job 8','Psalms 137','Romans 9','1 Samuel 1','Psalms 73','Psalms 119','Genesis 1','Genesis 22'])console.log(k,out[k].length,'multiword-only',one[k],out[k].slice(0,60).join(' '));
writeFileSync('/tmp/critic-item6/shortlist.json',JSON.stringify(out));
