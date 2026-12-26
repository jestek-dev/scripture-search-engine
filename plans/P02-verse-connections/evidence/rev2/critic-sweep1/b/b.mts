// DNC list: join each measured wrong pair's typed word to guard forms; stop correction by adding key to vocab; look for barred entering/rising; crisis theme loss
import {mk,DBS,DatabaseSync,fam,page,pos,significantWords,E} from './lib.mts'; import {readFileSync,copyFileSync,rmSync} from 'node:fs';
const read=JSON.parse(readFileSync(E+'results/spelling-census-read.json','utf8'));
console.log(Object.keys(read), JSON.stringify(read).slice(0,900));
