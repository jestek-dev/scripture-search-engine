import json,re,yaml,glob,collections
R='/home/user/scripture-search-engine'
V=json.load(open(R+'/pipeline/fixtures/web-subset.json'))['verses']
order=[];n=collections.Counter();ch=collections.defaultdict(set)
for v in V:
    b=v['book_name']
    if b not in order: order.append(b)
    n[b]+=1; ch[b].add(v['chapter'])
G=[('Genesis','Deuteronomy'),('Joshua','2 Samuel'),('1 Kings','Esther'),('Psalms','Psalms'),('Isaiah','Daniel'),('Hosea','Malachi'),('Matthew','John'),('Acts','Revelation')]
order=sorted(order,key=lambda b:[v['book'] for v in V if v['book_name']==b][0]) if isinstance(V[0]['book'],int) else order
tv=tc=0;m=0
def p(name,bs):
    global tv,tc,m
    a=sum(n[b] for b in bs);c=sum(len(ch[b]) for b in bs);tv+=a;tc+=c;m+=max(8,-(-c*5//100));print(name,len(bs),a,c)
for a,b in G: p(a+'..'+b,order[order.index(a):order.index(b)+1])
p('Wisdom',[b for b in order if b in('Job','Proverbs','Ecclesiastes','Song of Solomon','Song of Songs')])
print('total',tv,tc,'miss chapters',m,'books<100v',sum(x<100 for x in n.values()),'<150',sum(x<150 for x in n.values()))
for r in (.0005,.001,.002): q=(1-r)**300; print('misuse rate',r,'batch fails',round(1-q,2),'all nine pass first time',round(q**9,2),'expected files for nine',round(9/q,1))
T=json.load(open(R+'/docs/research/torrey-topical/torrey-miller-topics.json'))
print([t['torreyTopic'] for t in T if re.search(r'homosex|sodom|abort|womb|gender|sex|adulter|end|last|free|will|unborn|second|antichrist|millen|purity|chast|unnat',t['torreyTopic'],re.I)])
Q={'homosexuality':[('Romans',1,26,27),('Leviticus',18,22,22),('Leviticus',20,13,13),('1 Corinthians',6,9,10),('1 Timothy',1,10,10),('Genesis',19,4,9)],'abortion':[('Psalms',139,13,16),('Jeremiah',1,5,5),('Exodus',21,22,25),('Luke',1,41,44)],'gender':[('Genesis',1,27,27),('Deuteronomy',22,5,5)],'end times':[('Revelation',20,1,6),('Matthew',24,15,31),('1 Thessalonians',4,16,17)],'free will':[('Romans',9,14,18),('Deuteronomy',30,19,19),('John',6,44,44)]}
D=open(R+'/plans/P02-verse-connections/DESIGN.md').read()
A=[(yaml.safe_load(open(f))['id'],a['ref']) for f in glob.glob(R+'/ontology/concepts/*.yaml') for a in yaml.safe_load(open(f)).get('anchors',[])]
for k,ps in Q.items():
    print('##',k)
    for b,c,a,z in ps:
        t=[f"{x['torreyTopic']} > {p['text']}" for x in T for p in x['points'] for r in p['refs'] if r['book']==b and r['chapter']==c and r['verseStart']<=z and r['verseEnd']>=a]
        h=[]
        for i,ref in A:
            mm=re.match(re.escape(b)+r' (\d+):(\d+)(?:-(\d+))?$',ref)
            if mm and int(mm[1])==c and int(mm[2])<=z and int(mm[3] or mm[2])>=a: h.append((i,ref))
        print('  ',b,c,a,z,'| torrey',t[:4],'| hand',h,'| in DESIGN',f'{b} {c}:{a}' in D or f'{b[:-1]} {c}:{a}' in D)
