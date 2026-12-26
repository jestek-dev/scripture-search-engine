import {readFileSync,writeFileSync} from 'node:fs';
let s=readFileSync('/home/user/scripture-search-engine/plans/P02-verse-connections/evidence/rev2/phrase-rules-chosen.mts','utf8');
const i=s.indexOf('__matchFilter'); console.log(s.split('\n').slice(0,45).join('\n'));
