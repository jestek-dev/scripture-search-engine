import {mk,DBS,DatabaseSync,fam,page,pos,significantWords,E} from './lib.mts'; import {readFileSync,copyFileSync,rmSync} from 'node:fs';
const wrong=(JSON.parse(readFileSync(E+'results/spelling-census-read.json','utf8')).wrong as string[]).map(x=>x.split('>')[0]!);
const Q=['my boyfriend hits me','my boyfriend beats me','my boyfriend forces me to have sex','cutting myself because of bullying','my parents beat me and bullying at school','cutting myself because of insecurity','hopelessness','hopelessness and suicide','i want to die because of bullies','my husband died cremation','my husband beats me after the lottery','cremation of my husband','my husbands cremation','forgive myself for my insecurity','remarriage after my husband died','remarriage after abuse','remarriage after my husband abused me','my husband beats me and wants no remarriage','self hatred insecurity','i cant forgive myself for bullying','bullying and suicide','bullied and suicidal','my parents hit me over my boyfriend','i miss my husband at his cremation','unforgiveness'];
for(const D of ['T','S']){const P=`/tmp/sweep-b/dnc-${D}.db`;copyFileSync(DBS[D]!,P);const db=new DatabaseSync(P);const e0=await mk(new DatabaseSync(DBS[D]!,{readOnly:true}));
 for(const w of wrong)for(const k of significantWords(w) as string[])db.prepare("INSERT OR IGNORE INTO spelling_terms VALUES (?,0,'lexicon')").run(k);
 const e1=await mk(db);console.log('##',D);
 for(const q of Q){const a=await page(e0,q),b=await page(e1,q);const bs=fam.filter(x=>x.re.test(q)).flatMap(x=>x.b);
 const s=(p:any[])=>p.slice(0,3).map(x=>x.reference).join('; ')+' {'+[...new Set(bs.filter(r=>pos(p,r)).map(r=>r[2]+'@'+pos(p,r)))].join(', ')+'}';
 console.log(q,'\n   today',s(a),'\n   after',s(b))}rmSync(P)}
