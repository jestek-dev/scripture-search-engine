// wordList prototype per Item 3: verses printing every non-grammar typed word; is a barred verse among them, for guarded searches
import {DBS,DatabaseSync,guards,goldG} from './lib.mts';
const db=new DatabaseSync(DBS.T!,{readOnly:true});const V=db.prepare('select * from verses').all() as any[];
const c=Object.keys(V[0]);const tx=c.find(k=>/^text|body/.test(k))!;const idc=c.find(k=>/^id$|verse_id/.test(k))!;
const pw=(t:string)=>(t.toLowerCase().replace(/[‘’]/g,"'").match(/[a-z0-9]+(?:['-][a-z0-9]+)*/g)??[]);
const G=new Set('and the of to a in that is it for i be was as with he his they not are but have on by from this or an at do does did so if me my you your we us our them their him her she has had were will'.split(' '));
G.delete('will');
const W=V.map(v=>({id:Number(v[idc]),w:new Set(pw(v[tx])),t:v[tx]}));
const all=new Map<string,any[]>([...goldG]);for(const[k,v]of guards)all.set(k,[...(all.get(k)??[]),...v]);
let n=0;for(const[q,bs]of all){const ws=[...new Set(pw(q))].filter(w=>!G.has(w));if(!ws.length||ws.length>5)continue;const l=W.filter(v=>ws.every(w=>v.w.has(w)));const bad=bs.filter((b:any)=>l.some(v=>v.id>=b[0]&&v.id<=b[1]));n++;
 if(bad.length)console.log('BARRED',q,ws,'listed',l.length,bad.map((b:any)=>b[2]+' idx '+(l.findIndex(v=>v.id>=b[0]&&v.id<=b[1])+1)).join('; '));
 else if(guards.has(q)&&l.length)console.log('  list',q,l.length,l.slice(0,3).map(v=>v.id+' '+v.t.slice(0,90)).join(' || '))}
console.log(n,'guarded searches checked');
