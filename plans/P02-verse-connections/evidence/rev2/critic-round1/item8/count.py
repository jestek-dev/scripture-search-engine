import sqlite3
c=sqlite3.connect('file:/home/user/scripture-search-engine/pipeline/output/fixture.db?mode=ro',uri=True)
for r in c.execute("select sql from sqlite_master where name like 'verses' or name='books'"):print(r)
cols=[r[1] for r in c.execute("pragma table_info(verses)")];print(cols, c.execute("select * from verses limit 1").fetchone())
b='book' if 'book' in cols else [x for x in cols if 'book' in x][0]
print([r for r in c.execute(f"select distinct {b} from verses")])
