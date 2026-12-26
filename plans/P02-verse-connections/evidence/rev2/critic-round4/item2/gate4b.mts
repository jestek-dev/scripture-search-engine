import { DatabaseSync } from 'node:sqlite';
import { corpusGoldenGate } from '/home/user/scripture-search-engine/eval/src/gates/corpusGolden.ts';
import { normalizedPhrase as np } from '/home/user/scripture-search-engine/engine/dist/tokenizer/index.js';
let mode='on',on=true,W=new Set<string>();(globalThis as any).__matchFilter=()=>true;
(globalThis as any).__fragHook=(a:any)=>{const b=a.phraseEvidence(a.fragment,a.useSignificant?a.fragSig:a.fragRaw,a.useSignificant?a.querySig:a.queryRaw);
 on=mode!=='off';if(!on||!(a.useSignificant&&a.fragSig>=a.querySig&&a.fragRaw<a.queryRaw))return b;const label=`Contains "${a.fragment}"`;return (mode==='all'||W.has(np(a.query)))?{family:'token_overlap',label,strength:a.fragRaw/a.queryRaw}:{...b,label};};
const {createEngine}=await import('/tmp/critic-item2/scratch/hooked/index.js');
const T:[string,string,number,string?][]=[
['the lord will fight for us','Exodus 14:14',1],['the lord will guide me','Isaiah 58:11',1],['the lord will keep me','Psalms 121:7-8',1],['the lord hears me','Psalms 34:17',1],['the lord has heard me','Psalms 6:8-9',1],['the lord is near to me','Psalms 145:18',1],['the lord is near to us','Psalms 145:18',1],['the lord knows me','2 Timothy 2:19',1],['god is faithful to me','1 Corinthians 1:9',1],['god is good to me','Psalms 73:1',1],['god will help you','Psalms 46:5',3],['christ lives in you','Galatians 2:20',1],
["the lord gave and the lord has taken away blessed be the lord's name",'Job 1:21',1],['the lord is my light and my salvation whom shall i fear','Psalms 27:1',1],['i am the resurrection and the life he who believes in me','John 11:25',1],["don't you be afraid for i am with you don't be dismayed for i am your god",'Isaiah 41:10',1],['let your kingdom come let your will be done','Matthew 6:10',1],['i am the vine you are the branches','John 15:5',1],['here i am send me','Isaiah 6:8',1],
['god will help you','Psalms 46:5#exact_phrase',3],['god is testing me','Genesis 22:1-14#concept_anchor',1],['what God has joined together','Matthew 19:3-9#concept_anchor',1],['no god besides me','Isaiah 44:8#concept_anchor',1],
['how to seek god','Jeremiah 29:12-13',3,'Job 8:5'],['ready to give up','Psalms 42:5',1],['god will deliver you','1 Samuel 17:37',1],['the wicked get away with it','Psalms 73:3',1],['do not lose heart','2 Corinthians 4:16-18',1],['give to caesar what is caesars','Matthew 22:15-22',1],['what God has joined together','Matthew 19:3-9',1],['no god besides me','Isaiah 44:8',1],['god is testing me','Genesis 22:1-14',1]];
for(const p of ['/tmp/critic-item2/cr-t.db','/tmp/critic-item2/cr-s.db']){const db=new DatabaseSync(p,{readOnly:true});
 const port={async execute(q:string,a:any[]=[]){return{rows:db.prepare(q).all(...a) as any[]}},async close(){}};
 W=new Set((db.prepare('SELECT phrase FROM concept_lexicon').all() as any[]).map(r=>np(r.phrase)));
 const e=await createEngine(port as any,{}),pe=await createEngine(port as any,{rankOptions:{limit:50}});
 for(mode of ['on','off','all']){let ok=0;for(const [q,r,n,bad] of T){const f:any={id:'x',query:q,status:'active',note:['c'],expectedTop:[r.includes('#')?{reference:r.split('#')[0],requiredReasonFamily:r.split('#')[1]}:{reference:r}],expectedWithinTop:n};if(bad)f.mustNotLead=[{reference:bad,why:'Bildad is rebuked by God in Job 42:7'}];
  let g:any;try{g=await corpusGoldenGate(e,[f],{presenceEngine:pe});}catch(x:any){console.log('ERR',x.message);continue}
  if(bad&&g.status!=='pass')console.log('   detail',(g.findings??[]).map((x:any)=>x.message.slice(0,220)));
  const top=((await e.research(q)) as any).results.slice(0,3).map((x:any)=>x.reference+' '+Math.round(x.score*10)/10+' '+x.reasons[0].label.slice(0,22));
  if(g.status==='pass')ok++;else console.log('  FAIL',q,r,'|',top.join('; '));}
  console.log(p.split('/').pop(),'rule',mode,'pass',ok,'/',T.length);}}
