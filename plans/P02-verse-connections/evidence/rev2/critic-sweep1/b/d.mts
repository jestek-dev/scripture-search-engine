// 1) Item 2 rule X0 : guarded passages over 25 rows before/after. 2) rule 9 fill on guarded searches. 
import {mk,DBS,DatabaseSync,fam,page,pos,guards,goldG,verses,normalizedPhrase} from './lib.mts';
const S=await import('/tmp/sweep-b/scratch/hooked/index.js');
for(const D of ['T','S']){const db=new DatabaseSync(DBS[D]!,{readOnly:true});const e=await mk(db,S.createEngine);
 const lex=(db.prepare('select distinct phrase from concept_lexicon').all() as any[]).map(r=>r.phrase);const W=new Set(lex.map((x:string)=>normalizedPhrase(x)));
 const base=(a:any)=>a.phraseEvidence(a.fragment,a.useSignificant?a.fragSig:a.fragRaw,a.useSignificant?a.querySig:a.queryRaw);
 const X=(a:any)=>{const f=a.useSignificant&&a.fragSig>=a.querySig&&a.fragRaw<a.queryRaw;if(!f)return base(a);const label=`Contains "${a.fragment}"`;return W.has(normalizedPhrase(a.query))?{family:'token_overlap',label,strength:a.fragRaw/a.queryRaw}:{...base(a),label}};
 const all=new Map<string,any[]>([...goldG]);for(const[k,v]of guards)all.set(k,[...(all.get(k)??[]),...v]);
 for(const q of ['ready to give up','do not lose heart','god is testing me','no god besides me',...lex.filter((l:string)=>fam.some(f=>f.re.test(l)))]){const bs=fam.filter(f=>f.re.test(q)).flatMap(f=>f.b);if(bs.length&&!all.has(q))all.set(q,bs)}
 console.log('##',D,all.size);const anchors=db.prepare('select * from concept_anchors').all() as any[];
 for(const[q,bs]of all){(globalThis as any).__fragHook=base;const a=await page(e,q);(globalThis as any).__fragHook=X;const b=await page(e,q);
  for(const r of bs){const x=pos(a,r),y=pos(b,r);if(y&&(!x||y<x))console.log('ITEM2 rise',q,r[2],x,'->',y)}
  for(const [i,row] of a.entries()){if(!row.verses||!row.grouping)continue;const vs=verses(row);const lo=Math.min(...vs),hi=Math.max(...vs);
   for(const an of anchors){const s=Number(an.start_verse_id??an.verse_start_id??an.start_id),t=Number(an.end_verse_id??an.verse_end_id??an.end_id);if(s<=lo&&t>=hi&&t>s)for(const r of bs){if(r[1]>=s&&r[0]<=t&&!vs.some((v:number)=>v>=r[0]&&v<=r[1])&&!pos(a,r)&&String(row.grouping?.kind??JSON.stringify(row.grouping)).match(/anchor|concept|editorial/i))console.log('FILL?',q,row.reference,'row',i+1,'anchor',an.concept_id,s,t,'would add',r[2])}}}
 }}
