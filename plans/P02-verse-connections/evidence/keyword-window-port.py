import re,json,collections,itertools,sys
src=open('/home/user/scripture-search-engine/engine/src/tokenizer/index.ts').read()
def setof(name):
    m=re.search(name+r'[^=]*=\s*new (?:Set|Map)\(\[(.*?)\]\);',src,re.S); body=re.sub(r'//.*','',m.group(1)); return body
STOP=set(re.findall(r"'([^']+)'",setof('const STOPWORDS')))
ARCH=dict(re.findall(r"\['([^']+)',\s*'([^']+)'\]",setof('const ARCHAIC_FORMS')))
IRR=dict(re.findall(r"\['([^']+)',\s*'([^']+)'\]",setof('const IRREGULAR_LEMMAS')))
def stem(w):
    if w.endswith('ing') and len(w)-3>=4: return w[:-3]
    if w.endswith('ies') and len(w)-3>=4: return w[:-3]+'y'
    if w.endswith('ed') and len(w)-2>=4: return w[:-2]
    if w.endswith('es') and len(w)-2>=4: return w[:-2]
    if w.endswith('s') and not w.endswith('ss') and len(w)-1>=4: return w[:-1]
    return w
def norm(raw):
    if raw in STOP: return None
    modern=ARCH.get(raw,raw)
    if modern in IRR:
        l=IRR[modern]; return None if l in STOP else l
    if len(raw)<3: return None
    s=stem(modern)
    return None if s in STOP else s
def raww(t):
    t=t.lower(); t=re.sub("['‘’‛ʼ]",'',t); t=re.sub(r'[^\w\s]|_',' ',t); return t.split()
web=json.load(open('/home/user/scripture-search-engine/pipeline/fixtures/web-subset.json'))['verses']
print('stopwords',len(STOP))
post=collections.defaultdict(list); vt=[]
for i,v in enumerate(web):
    toks=[]
    for r in raww(v['text']):
        t=norm(r)
        if t and t not in toks: toks.append(t)
    vt.append(toks)
    for t in toks: post[t].append(i)
zero=[i for i,t in enumerate(vt) if not t]
print('verses',len(web),'zero-keyword verses',len(zero),[ (web[i]['book_name'],web[i]['chapter'],web[i]['verse'],web[i]['text']) for i in zero[:8]])
df={t:len(p) for t,p in post.items()}
print('vocab',len(df),'df==1',sum(1 for d in df.values() if d==1),'df>200',sum(1 for d in df.values() if d>200),'df>25',sum(1 for d in df.values() if d>25))
print('top',sorted(df.items(),key=lambda x:-x[1])[:25])
CAP=200
rank={}
# single-word reach at candidate stage: verse index position within posting < CAP
unre=[]
for i,toks in enumerate(vt):
    if not toks: continue
    ok=False
    for t in toks:
        p=post[t]
        if len(p)<=CAP: ok=True;break
        import bisect
        if bisect.bisect_left(p,i)<CAP: ok=True;break
    if not ok: unre.append(i)
print('verses not in candidate window for ANY single keyword:',len(unre))
# has a keyword with df<=25 (fits on one default page)
p25=sum(1 for toks in vt if any(df[t]<=25 for t in toks)); print('verses with a keyword df<=25:',p25)
p200=sum(1 for toks in vt if any(df[t]<=200 for t in toks)); print('verses with a keyword df<=200:',p200)
# pairs for unreachable
sets={}
def S(t):
    if t not in sets: sets[t]=set(post[t])
    return sets[t]
still=[]
for i in unre:
    toks=vt[i]; ok=False
    for a,b in itertools.combinations(toks,2):
        inter=S(a)&S(b)
        if len(inter)<=CAP or sum(1 for x in inter if x<i)<CAP: ok=True;break
    if not ok: still.append(i)
print('of those, not reachable by any PAIR of own keywords either:',len(still))
for i in still[:10]: print(web[i]['book_name'],web[i]['chapter'],web[i]['verse'],'|',web[i]['text'][:90],'|',vt[i])
bk=collections.Counter(web[i]['book_name'] for i in unre); print(bk.most_common(12))
json.dump({'unre':unre},open('/tmp/s/unre.json','w'))
