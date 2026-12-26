import {mk,DBS,DatabaseSync,fam,page,pos,guards,goldG,significantWords,verses} from './lib.mts';
for(const D of ['T','S']){const db=new DatabaseSync(DBS[D]!,{readOnly:true});const e=await mk(db);
 const lex=db.prepare('select * from concept_lexicon').all() as any[];
 console.log('##',D);
 for(const [q,bs] of guards){const p=await page(e,q);const k=[...new Set(significantWords(q) as string[])];
  const full=lex.filter(l=>{const w=new Set(String(l.significant_words??l.words??l.phrase_words??Object.values(l)[2]).split(' '));return k.length&&k.every(x=>w.has(x))&&[...w].every(x=>k.includes(x as string))}).map(l=>l.concept_id);
  console.log(q,'| keys',k.join(','),'| section themes',[...new Set(full)].join(',')||'-','| barred now',bs.map(b=>{const n=pos(p,b);return n?b[2]+'@'+n:''}).filter(Boolean).join('; ')||'none','| absent:',bs.filter(b=>!pos(p,b)).map(b=>b[2]).join('; '),'| lead',p[0]?.reference)}
}
