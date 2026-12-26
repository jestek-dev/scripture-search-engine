import shutil,sqlite3,sys
src='/tmp/perf/content.db';D='/tmp/critic-themes/db/'
shutil.copyfile(src,D+'x5.db');c=sqlite3.connect(D+'x5.db')
con=c.execute('select id,label from concepts').fetchall();lex=c.execute('select concept_id,phrase,normalized,token_count from concept_lexicon').fetchall();anc=c.execute('select concept_id,start_verse_id,end_verse_id,source_id,weight,locator from concept_anchors').fetchall()
for k in range(1,5):
  c.executemany('insert into concepts values(?,?)',[(f'syn{k}-{i}',l) for i,l in con]);c.executemany('insert into concept_lexicon values(?,?,?,?)',[(f'syn{k}-{i}',p+f' zq{k}',n+f' zq{k}',t+1) for i,p,n,t in lex]);c.executemany('insert into concept_anchors values(?,?,?,?,?,?)',[(f'syn{k}-{a[0]}',)+a[1:] for a in anc])
c.commit();c.close()
# x5 where added themes DO match the same searches
shutil.copyfile(src,D+'x5fire.db');c=sqlite3.connect(D+'x5fire.db')
for k in range(1,5):
  c.executemany('insert into concepts values(?,?)',[(f'syn{k}-{i}',l) for i,l in con]);c.executemany('insert into concept_lexicon values(?,?,?,?)',[(f'syn{k}-{i}',p,n,t) for i,p,n,t in lex]);c.executemany('insert into concept_anchors values(?,?,?,?,?,?)',[(f'syn{k}-{a[0]}',)+a[1:] for a in anc])
c.commit();c.close()
