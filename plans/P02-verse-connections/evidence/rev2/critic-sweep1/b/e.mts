// do-not-correct simulation: each of 155 typed words x guard forms, key added to spelling_terms
import {mk,DBS,DatabaseSync,fam,page,pos,significantWords,E} from './lib.mts'; import {readFileSync,copyFileSync,rmSync} from 'node:fs';
const wrong=(JSON.parse(readFileSync(E+'results/spelling-census-read.json','utf8')).wrong as string[]).map(x=>x.split('>')[0]!);
const forms=[...new Set(['{}','{} when depressed','{} and suicide','{} and grief',...fam.flatMap(f=>f.forms)])];
const themeOf=(x:any)=>{const l=String(x?.reasons?.[0]?.label??'');return l.startsWith('Theme:')?l.replace(/ \(.*$/,''):''};
for(const D of ['T','S']){const P=`/tmp/sweep-b/dnc-${D}.db`;copyFileSync(DBS[D]!,P);const db=new DatabaseSync(P);const e0=await mk(new DatabaseSync(DBS[D]!,{readOnly:true}));
 for(const w of wrong)for(const k of significantWords(w) as string[])db.prepare("INSERT OR IGNORE INTO spelling_terms VALUES (?,0,'lexicon')").run(k);
 const e1=await mk(db);let n=0,A=0,L=0;const rows:string[]=[];
 for(const w of wrong)for(const f of forms){const q=f.replace('{}',w);n++;const a=await page(e0,q),b=await page(e1,q);
  const fs=fam.filter(x=>x.re.test(q));const g=[...new Set(fs.flatMap(x=>x.b).filter(r=>{const p=pos(a,r),s=pos(b,r);return s&&(!p||s<p)}).map(r=>`${r[2]} ${pos(a,r)||'-'}>${pos(b,r)}`))];
  const t=themeOf(a[0]);const out=t&&!b.slice(0,3).some((x:any)=>themeOf(x)===t);
  if(g.length){A++;rows.push('A '+q+': '+g.join(', ')+' | '+a[0]?.reference+' -> '+b[0]?.reference)} if(out){L++;rows.push('B '+q+': '+a[0]?.reference+' '+t+' -> '+(b[0]?.reference??'(nothing)'))}}
 console.log('##',D,'searches',n,'barred enters/rises',A,'lead theme lost',L);
 console.log(rows.filter(r=>r[0]==='A').slice(0,40).join('\n'));console.log(rows.filter(r=>r[0]==='B').slice(0,25).join('\n'));db.close();rmSync(P)}
