import { DatabaseSync } from 'node:sqlite';
const db=new DatabaseSync('pipeline/output/fixture.db',{readOnly:true});
const rows=db.prepare('SELECT v.text t,b.name b,v.chapter c,v.verse v,v.translation_id x FROM verses v JOIN books b ON b.id=v.book_id').all() as any[];
let n=0,w8=0;for(const r of rows){if(/[\p{L}\p{N}][^\p{L}\p{N}]*[.?][^\p{L}\p{N}]*[\p{L}\p{N}]/u.test(r.t))n++;}
console.log('verses',rows.length,'with an internal . or ?',n);
for(const [b,c,v] of [['Luke',20,25],['Mark',12,17],['Matthew',22,21],['Exodus',14,14],['John',15,5],['John',11,25],['Isaiah',41,10],['Joshua',1,9],['Isaiah',6,8],['Matthew',6,10],['Job',1,21],['Psalms',27,1],['Galatians',2,20],['John',11,35],['Deuteronomy',3,22],['Matthew',19,11],['Psalms',139,19],['Matthew',7,7]] as any)console.log(b,c,v,(rows.find(r=>r.b===b&&r.c===c&&r.v===v)??{}).t);
