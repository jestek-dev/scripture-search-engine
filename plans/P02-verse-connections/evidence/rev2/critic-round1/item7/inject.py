import sqlite3, random
random.seed(7)
c=sqlite3.connect('shelf.db')
c.execute("DROP TABLE IF EXISTS shelf_anchors")
c.execute("CREATE TABLE shelf_anchors(concept_id TEXT,start_verse_id INT,end_verse_id INT,source_id TEXT,weight REAL,locator TEXT)")
c.execute("CREATE INDEX idx_sa ON shelf_anchors(concept_id)")
allv=[r[0] for r in c.execute("select verse_id from verses order by verse_id")]; idx={v:i for i,v in enumerate(allv)}
xr={}
for a,b in c.execute("select from_verse_id,to_start_verse_id from cross_references"): xr.setdefault(a,[]).append(b); xr.setdefault(b,[]).append(a)
post={}
for t,v in c.execute("select t.token, v.verse_id from (select distinct token,verse_row_id from verse_tokens) t join verses v on v.id=t.verse_row_id"): post.setdefault(t,[]).append(v)
print('tokens',len(post))
themes=[r[0] for r in c.execute("select id from concepts order by id")]
n=ov=0
for th in themes:
    if th.startswith('remembered-'): continue
    hand=c.execute("select start_verse_id,end_verse_id from concept_anchors where concept_id=?",(th,)).fetchall()
    if not hand: continue
    hv={v for a,b in hand for v in range(a,b+1)}
    used=set(hv); cand=[]
    for v in sorted(hv): cand+=xr.get(v,[])
    score={}
    for (norm,) in c.execute("select normalized from concept_lexicon where concept_id=?",(th,)):
        for t in norm.split():
            p=post.get(t,[])
            if len(p)<1500:
                for v in p: score[v]=score.get(v,0)+1/len(p)
    cand+= [v for v,_ in sorted(score.items(),key=lambda x:(-x[1],random.random()))[:60]]
    cand+= random.sample(allv,20)
    k=0
    # one link overlapping/extending a hand passage by two verses
    a,b=hand[0]; i=idx.get(b)
    if i is not None and i+2<len(allv) and allv[i+2]//1000==b//1000 and a in idx:
        c.execute("insert into shelf_anchors values(?,?,?,?,?,?)",(th,a,allv[i+2],'p02-reviewed',1.0,'t'));n+=1;ov+=1
    for v in cand:
        if k>=14: break
        if v not in idx or v in used: continue
        L=random.choice([1,1,1,2,3,4,6]); vs=allv[idx[v]:idx[v]+L]; vs=[x for x in vs if x//1000==v//1000]
        while vs and any(x in used for x in vs): vs.pop()
        if not vs: continue
        used.update(vs)
        c.execute("insert into shelf_anchors values(?,?,?,?,?,?)",(th,vs[0],vs[-1],'p02-reviewed',random.choice([1.0,.8]),'t')); n+=1;k+=1
c.commit(); print(n,'links',ov,'overlapping a hand passage'); c.close()
