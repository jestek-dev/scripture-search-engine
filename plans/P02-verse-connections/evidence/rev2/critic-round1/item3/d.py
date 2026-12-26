import sqlite3,re,time
W=re.compile(r"[^\W_]+(?:[’'\-][^\W_]+)*")
d=sqlite3.connect('file:/tmp/perf/content.db?mode=ro',uri=True)
print(d.execute('select t.code,count(*) from verses v join translations t on t.id=translation_id group by 1').fetchall())
for w in ['father','lord','god','love','and']:
  for _ in 1,2:
    s=time.perf_counter(); r=d.execute('select v.verse_id,v.text from verses_fts f join verses v on v.id=f.rowid where verses_fts match ? order by f.rowid',('"%s"'%w,)).fetchall(); n=sum(w in W.findall(x[1].lower()) for x in r); t=time.perf_counter()-s
  print(w,len(r),n,round(t*1e3,1),'ms full count+filter')
