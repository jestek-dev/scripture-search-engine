import json,yaml,glob,collections,math,re,os
R='/home/user/scripture-search-engine'
V=json.load(open(R+'/pipeline/fixtures/web-subset.json'))['verses']
b=collections.Counter(v['book_name'] for v in V); ch=collections.Counter((v['book_name'],v['chapter']) for v in V)
print('books',len(b),'over1500',{k:n for k,n in b.items() if n>1500},'under150',sum(n<150 for n in b.values()), 'under 50',[k for k,n in b.items() if n<50])
print('min batches',sum(math.ceil(n/1500) for n in b.values()))
T=json.load(open(R+'/docs/research/torrey-topical/torrey-miller-topics.json')); c=collections.Counter()
seen=set()
for t in T:
    for p in t['points']:
        for r in p['refs']:
            c[(r['book'],r['chapter'])]+=1; seen.add((t['torreyTopic'],r['book'],r['chapter'],r['verseStart'],r['verseEnd']))
s=json.load(open('shortlist.json'))
tot=sorted((c[k]+len(s[f'{k[0]} {k[1]}']),k) for k in ch)
n=[x[0] for x in tot]; print('torrey refs',sum(c.values()),'distinct heading+ref',len(seen),'wording+torrey total',sum(n),'median',n[len(n)//2],'p90',n[int(.9*len(n))],'max',tot[-3:])
for f in sorted(glob.glob(R+'/ontology/concepts/*.yaml')):
    d=yaml.safe_load(open(f)); a=[x['ref'] for x in d.get('anchors',[])]
    x=[r for r in a if r.startswith('Psalms 73') or r.startswith('Romans 9') or r.startswith('Jeremiah 31') or r.startswith('Matthew 28') or r.startswith('2 Samuel 7')]
    if x: print(d['id'],x)
