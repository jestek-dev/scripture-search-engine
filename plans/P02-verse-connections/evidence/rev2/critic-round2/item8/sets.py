import sqlite3
c=sqlite3.connect('file:/home/user/scripture-search-engine/pipeline/output/fixture.db?mode=ro',uri=True)
B={n:i for i,n in c.execute('select id,name from books')}
def n(b,x,y,v=None,w=None):
    q="select count(*) from verses where book_id=? and chapter between ? and ?";a=[B[b],x,y]
    if v:q+=" and verse between ? and ?";a+=[v,w]
    return c.execute(q,a).fetchone()[0]
A=[('Mark',1,16),('James',1,5)]
H1=[('Job',4,8),('Job',11,11),('Job',38,42),('Psalms',88,88),('Psalms',109,109),('Psalms',137,137),('Ecclesiastes',1,3),('Ecclesiastes',9,9),('Isaiah',52,52,13,15),('Isaiah',53,53),('Leviticus',11,11),('2 Chronicles',7,7),('Matthew',5,7),('Matthew',24,24),('Luke',15,15),('Romans',9,11),('1 Corinthians',11,11),('1 Corinthians',14,14),('Ephesians',5,5,21,33),('Ephesians',6,6,1,9),('1 Timothy',2,2),('Hebrews',6,6),('Hebrews',10,10),('1 Peter',2,3),('Revelation',20,20)]
H2=[('Job',15,15),('Job',18,18),('Job',20,20),('Job',32,33),('Psalms',58,58),('Psalms',69,69),('Ecclesiastes',4,5),('Isaiah',7,7),('Isaiah',9,9),('Deuteronomy',28,28),('Joshua',7,7),('Judges',19,19),('Luke',10,10),('Luke',16,16),('John',6,6),('John',11,11),('1 Corinthians',7,7),('Galatians',5,5),('Colossians',3,3),('Hebrews',12,12),('Revelation',13,13)]
for k,s in(('A',A),('H1',H1),('H2',H2)): print(k,sum(n(*x) for x in s),'verses',sum(x[2]-x[1]+1 for x in s),'chapters')
