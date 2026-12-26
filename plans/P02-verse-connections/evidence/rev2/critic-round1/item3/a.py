import sqlite3,re,time,collections
R='/home/user/scripture-search-engine/'
src=open(R+'engine/src/tokenizer/index.ts').read()
blk=re.sub(r'//.*','',src.split('new Set([')[1].split(']);')[0]); SW=set(re.findall(r"'([^']+)'",blk)); print('stop',len(SW))
d=sqlite3.connect('file:'+R+'pipeline/output/fixture.db?mode=ro',uri=True)
print(d.execute('select t.code,count(*),sum(trim(text)="") from verses v join translations t on t.id=translation_id group by 1').fetchall())
V=d.execute('select id,verse_id,book_id,chapter,verse,text from verses order by id').fetchall()
bn=dict(d.execute('select id,name from books'))
al=''.join(v[5] for v in V)
for c in "'’‘ʼ‛“”-–—": print(repr(c),al.count(c))
print('zero tokens',[(bn[v[2]],v[3],v[4],v[5][:80]) for v in V if d.execute('select 1 from verse_tokens where verse_row_id=? limit 1',(v[0],)).fetchone() is None])
# printed forms: letters w/ internal apostrophe or hyphen
W=re.compile(r"[^\W_]+(?:[’'\-][^\W_]+)*")
P=collections.defaultdict(set)
for v in V:
  for w in W.findall(v[5].lower()): P[w].add(v[0])
print('forms',len(P))
short={w:len(s) for w,s in P.items() if len(w)<3 and w not in SW}; print('short nonstop',sorted(short.items(),key=lambda x:-x[1]))
print('func names', {w:len(P[w]) for w in ['art','might','will','mine','one','own','down','no','yes','let','most','behold','may','can','for','on','above','others','willing']})
# possessive plural
tr=collections.Counter(m.lower() for v in V for m in re.findall(r"[^\W_]+s’(?![^\W_])",v[5])); print('s’ forms',len(tr),sum(tr.values()),tr.most_common(12))
def fts(w,lim=None,after=0):
  s=time.perf_counter(); r=d.execute('select v.id,v.verse_id,v.text from verses_fts f join verses v on v.id=f.rowid where verses_fts match ? and f.rowid>? order by f.rowid'+(f' limit {lim}' if lim else ''),('"'+w+'"',after)).fetchall(); return r,(time.perf_counter()-s)*1e3
for w in ['father','lord','god','love','god’s','ox','og','go','gods','stumbling-block','loved','loves','praying','prayer','pray','jesus','jesus’']:
  s=time.perf_counter(); r,t=fts(w); k=[x for x in r if w in W.findall(x[2].lower())]; T=(time.perf_counter()-s)*1e3
  _,pg=fts(w,100)
  st=None
  print(w,'fts',len(r),'exact',len(k),f'fts {t:.1f}ms total w/filter {T:.1f} page100 {pg:.1f}')
for tk in ['father','lord','god','love','lov','pray','prayer','loved']:
  print('stem',tk,d.execute('select count(distinct verse_row_id) from verse_tokens where token=?',(tk,)).fetchone())
for b,c,vv in [(42,20,25),(41,12,17),(40,22,21)]: print([v[5] for v in V if v[2:5]==(b,c,vv)])
print([ (bn[v[2]],v[3],v[4]) for v in V if v[2:5]==(43,10,30)])
print(d.execute('explain query plan select v.id from verses_fts f join verses v on v.id=f.rowid where verses_fts match ? order by f.rowid',('god',)).fetchall())
print('order mono',all(a[1]<b[1] for a,b in zip(V,V[1:])))
