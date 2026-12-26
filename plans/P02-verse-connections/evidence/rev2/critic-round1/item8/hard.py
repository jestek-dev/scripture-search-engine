import sqlite3
c=sqlite3.connect('file:/home/user/scripture-search-engine/pipeline/output/fixture.db?mode=ro',uri=True)
S=[('Job',18,3,37),('Ps 88',19,88,88),('Ps 109',19,109,109),('Ps 137',19,137,137),('Eccl',21,1,12),('Matt 5-7',40,5,7),('Matt 24',40,24,24),('Rom 9-11',45,9,11),('1Cor 11',46,11,11),('1Cor 14',46,14,14),('1Tim 2',54,2,2),('Heb 6',58,6,6),('Heb 10',58,10,10),('1Pet 2-3',60,2,3),('Rev 20',66,20,20)]
t=0;ch=0
print(c.execute("select id,name from books where id in (18,19,21,40,45,46,54,58,60,66)").fetchall())
for n,b,x,y in S:
    k=c.execute("select count(*) from verses where book_id=? and chapter between ? and ?",(b,x,y)).fetchone()[0];t+=k;ch+=y-x+1;print(n,k)
print('verses',t,'chapters',ch, 'job share',round(100*c.execute("select count(*) from verses where book_id=18 and chapter between 3 and 37").fetchone()[0]/t))
g=c.execute("select count(*) from verses where book_id in (40,41,42,43)").fetchone()[0];print('gospel verses',g,'total',c.execute("select count(*) from verses").fetchone())
for tb in ('concept_anchors','concept_lexicon'):
    print(tb,[r[1] for r in c.execute(f'pragma table_info({tb})')],c.execute(f'select count(*) from {tb}').fetchone())
