# Builds scratch copies of the shipped database with more themes, wordings and passage links.
# Usage: python3 build.py <content.db> <outDir>
import sqlite3, shutil, sys, os, random
src, out = sys.argv[1], sys.argv[2]
random.seed(20261226)
def copy(name):
    p = os.path.join(out, name + '.db'); shutil.copyfile(src, p); return p
def more_themes(name, factor):
    # factor x as many themes, wordings and links; the added themes use wordings no search will match
    p = copy(name); c = sqlite3.connect(p)
    concepts = c.execute('select id,label from concepts').fetchall()
    lex = c.execute('select concept_id,phrase,normalized,token_count from concept_lexicon').fetchall()
    anc = c.execute('select concept_id,start_verse_id,end_verse_id,source_id,weight,locator from concept_anchors').fetchall()
    for k in range(1, factor):
        c.executemany('insert into concepts values (?,?)', [(f'syn{k}-{i}', f'{l} ({k})') for i, l in concepts])
        c.executemany('insert into concept_lexicon values (?,?,?,?)', [(f'syn{k}-{i}', f'{ph} zq{k}', f'{n} zq{k}', t + 1) for i, ph, n, t in lex])
        c.executemany('insert into concept_anchors values (?,?,?,?,?,?)', [(f'syn{k}-{i}', s, e, so, w, lo) for i, s, e, so, w, lo in anc])
    c.commit(); c.close(); return p
def more_links(name, total):
    # same themes, `total` extra passage links spread evenly, at weights 0.35 to 0.6
    p = copy(name); c = sqlite3.connect(p)
    ids = [r[0] for r in c.execute('select id from concepts order by id')]
    verses = [r[0] for r in c.execute('select verse_id from verses order by verse_id')]
    rows = []
    for n in range(total):
        v = random.choice(verses)
        rows.append((ids[n % len(ids)], v, v, 'reviewed-reading', round(random.uniform(0.35, 0.6), 2), None))
    c.executemany('insert into concept_anchors values (?,?,?,?,?,?)', rows)
    c.commit(); c.close(); return p
def more_wordings(name, per_theme):
    # same themes, `per_theme` extra wordings each (not matching test searches)
    p = copy(name); c = sqlite3.connect(p)
    ids = [r[0] for r in c.execute('select id from concepts order by id')]
    c.executemany('insert into concept_lexicon values (?,?,?,?)', [(i, f'extra wording {k} zq', f'extra word zq{k}', 3) for i in ids for k in range(per_theme)])
    c.commit(); c.close(); return p
os.makedirs(out, exist_ok=True)
for name, fn, arg in [('themes_x2', more_themes, 2), ('themes_x5', more_themes, 5), ('themes_x20', more_themes, 20),
                      ('links_20k', more_links, 20000), ('links_60k', more_links, 60000), ('wordings_plus20', more_wordings, 20)]:
    p = fn(name, arg); print(name, os.path.getsize(p) - os.path.getsize(src), 'bytes added')
