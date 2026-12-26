import yaml,glob,re,json,collections
root='/home/user/scripture-search-engine'
web=json.load(open(root+'/pipeline/fixtures/web-subset.json'))['verses']
allv=set((v['book_name'],v['chapter'],v['verse']) for v in web)
books=sorted(set(v['book_name'] for v in web),key=len,reverse=True)
maxv=collections.defaultdict(int)
for b,c,v in allv: maxv[(b,c)]=max(maxv[(b,c)],v)
def expand(ref):
    for b in books:
        if ref.startswith(b+' '):
            rest=ref[len(b)+1:].strip(); break
    else: return None
    m=re.match(r'^(\d+)(?::(\d+)(?:-(?:(\d+):)?(\d+))?)?(?:-(\d+))?$',rest)
    if not m: return None
    c=int(m.group(1))
    if m.group(2) is None:
        c2=int(m.group(5)) if m.group(5) else c
        return {(b,cc,v) for cc in range(c,c2+1) for v in range(1,maxv[(b,cc)]+1)}
    v1=int(m.group(2)); 
    if m.group(4) is None: return {(b,c,v1)}
    if m.group(3):
        c2=int(m.group(3)); out=set()
        for cc in range(c,c2+1):
            lo=v1 if cc==c else 1; hi=int(m.group(4)) if cc==c2 else maxv[(b,cc)]
            out|={(b,cc,v) for v in range(lo,hi+1)}
        return out
    return {(b,c,v) for v in range(v1,int(m.group(4))+1)}
cov=collections.Counter(); bad=[]; nanch=0; npacks=0; nlex=0; srcs=collections.Counter(); weights=collections.Counter(); spans=[]
percon=[]
for f in sorted(glob.glob(root+'/ontology/concepts/*.yaml')):
    d=yaml.safe_load(open(f)); npacks+=1; nlex+=len(d.get('lexicon',[]))
    percon.append(len(d.get('anchors',[])))
    for a in d.get('anchors',[]):
        nanch+=1
        for s in a.get('sources',[]): srcs[s]+=1
        weights[a.get('weight','none')]+=1
        e=expand(a['ref'])
        if e is None: bad.append(a['ref']); continue
        spans.append(len(e))
        for v in e&allv: cov[v]+=1
print('packs',npacks,'lexicon',nlex,'anchors',nanch,'unparsed',len(bad),bad[:5])
print('sources',srcs.most_common())
print('distinct verses under an anchor',len(cov),'of',len(allv), round(100*len(cov)/len(allv),1))
import statistics
print('span median',statistics.median(spans),'max',max(spans),'spans>10:',sum(1 for s in spans if s>10))
print('anchors per concept median',statistics.median(percon),'min',min(percon),'max',max(percon), '<=3:',sum(1 for p in percon if p<=3))
print('weights',sorted(weights.items(),key=lambda x:-x[1])[:12])
# by testament/book
bk=collections.Counter(v[0] for v in cov); tot=collections.Counter(v[0] for v in allv)
order=[];
for v in web:
    if v['book_name'] not in order: order.append(v['book_name'])
print(' | '.join(f"{b} {bk[b]}/{tot[b]}" for b in order))
# torrey
t=json.load(open(root+'/docs/research/torrey-topical/torrey-miller-topics.json'))
tv=set(); n=0
def walk(p):
    global n
    for r in p.get('refs',[]):
        n+=1
        for v in range(r['verseStart'],r['verseEnd']+1): tv.add((r['book'],r['chapter'],v))
    for c in p.get('children',[]): walk(c)
for top in t:
    for p in top['points']: walk(p)
print('torrey refs',n,'distinct verses',len(tv),'in corpus',len(tv&allv),'union with anchors',len((tv&allv)|set(cov)))
print(sorted(set(b for b,_,_ in tv)-set(books))[:10])
