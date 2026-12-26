import json,collections
r=json.load(open('/home/user/scripture-search-engine/plans/P02-verse-connections/evidence/rev2/results/score-every-match.json'))
print(r['golden']); L=[x for x in r['rows'] if x['lead'] and x['leadWas']=='theme']; print(len(r['rows']),len(L))
import sqlite3; d=sqlite3.connect('file:/home/user/scripture-search-engine/pipeline/output/fixture.db?mode=ro',uri=True); B={n:i for i,n in d.execute('select id,name from books')}
c=collections.Counter()
for x in L:
  a,b=[B.get(y[0].rsplit(' ',1)[0]) for y in (x['before'],x['after'])]; c['later' if b>a else 'same' if a==b else 'earlier']+=1
  if (a<40)!=(b<40): c['OT>NT' if a<40 else 'NT>OT']+=1
print(c)
