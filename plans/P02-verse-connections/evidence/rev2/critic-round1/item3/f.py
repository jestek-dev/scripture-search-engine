import sqlite3,re
d=sqlite3.connect('file:/home/user/scripture-search-engine/pipeline/output/fixture.db?mode=ro',uri=True)
V=d.execute('select book_id,chapter,verse,lower(text) from verses order by id').fetchall()
W=re.compile(r"[^\W_]+(?:[’'\-][^\W_]+)*")
def L(w): return [v[:3] for v in V if w in W.findall(v[3])]
f=L('father'); print('father',len(f),'John10:30 at',f.index((43,10,30))+1)
print('kill',len(L('kill')),'love has John3:16',(43,3,16) in L('love'))
g=set(L('god')); print("only God's, not god:",sum(('god’s' in v[3]) and v[:3] not in g for v in V)); l=set(L('lord')); print("only LORD's",sum(('lord’s' in v[3]) and v[:3] not in l for v in V))
print('father-in-law only', sum('father-in-law' in v[3] and v[:3] not in set(f) for v in V))
