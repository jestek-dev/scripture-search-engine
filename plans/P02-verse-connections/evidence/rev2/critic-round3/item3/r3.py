import sqlite3,re,collections,time,json
R='/home/user/scripture-search-engine/'
d=sqlite3.connect('file:'+R+'pipeline/output/fixture.db?mode=ro',uri=True)
bn=dict(d.execute('select id,name from books')); V=d.execute('select id,book_id,chapter,verse,text from verses order by id').fetchall()
W=re.compile(r"[^\W_]+(?:[’'\-][^\W_]+)*")
P=collections.defaultdict(set)
for v in V:
  for w in W.findall(v[4].lower()): P[w].add(v[0])
# independent char scanner
Q=collections.defaultdict(set)
for v in V:
  t=v[4].lower(); cur=''
  for i,c in enumerate(t+' '):
    j=t[i+1] if i+1<len(t) else ' '
    if c.isalnum() or (c in '’-' and cur and j.isalnum()): cur+=c
    elif cur: Q[cur].add(v[0]); cur=''
print('independent equal',P==Q,len(Q))
# two-step for every printed word
bad=0;t0=time.time(); worst=(0,'')
txt={v[0]:v[4].lower() for v in V}; pw={k:set(W.findall(x)) for k,x in txt.items()}
raw=0
for w in P:
  c={r[0] for r in d.execute('select rowid from verses_fts where verses_fts match ?',('"'+w+'"',))}
  g={x for x in c if w in pw[x]}
  bad+= g!=P[w]; raw+= c!=P[w]
print('two-step wrong words',bad,'; index-only wrong words',raw,'of',len(P),round(time.time()-t0,1),'s')
print('father compounds',{w:len(s) for w,s in P.items() if 'father' in re.split('-',w) and '-' in w},'god',[w for w in P if '-' in w and 'god' in w.split('-')],'son',{w:len(s) for w,s in P.items() if '-' in w and 'son' in w.split('-')},'fathered',len(P['fathered']))
# 's as "is"/"has"
pat=re.compile(r"(\w+’s) (a|an|the|not|been|going|no|like|in|on|at|with|too|very|only|here|there|coming|dead|he|they|you|i|better|good|right|nothing|because|so|come|gone|to|from|and|or|who|what|for|is)\b",re.I)
c=collections.Counter(); ex=[]
for v in V:
  for m in pat.finditer(v[4]):
    if m[1].lower() not in('let’s',): c[m[2].lower()]+=1; ex.append((bn[v[1]],v[2],v[3],v[4][max(0,m.start()-25):m.end()+20]))
print(c); print(*[e for e in ex if not re.search(r"’s (and|or|to|for|from|in|on|at|with|is|who|he|they|you|i|the|so|because) ",e[3],re.I)],sep='\n')
print(*[e for e in ex if re.search(r"’s (in|on|with|the|like|from|to|at) ",e[3],re.I)][:45],sep='\n')
