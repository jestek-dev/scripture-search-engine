import re,glob,collections,yaml,json,sys
sys.path.insert(0,'/tmp/s')
root='/home/user/scripture-search-engine'
web=json.load(open(root+'/pipeline/fixtures/web-subset.json'))['verses']
books=sorted(set(v['book_name'] for v in web),key=len,reverse=True)
anch=collections.defaultdict(set); concepts=set()
for f in glob.glob(root+'/ontology/concepts/*.yaml'):
    d=yaml.safe_load(open(f)); concepts.add(d['id'])
    for a in d.get('anchors',[]):
        ref=a['ref']
        for b in books:
            if ref.startswith(b+' '):
                rest=ref[len(b)+1:]; break
        m=re.match(r'^(\d+)(?::(\d+)(?:-(\d+))?)?',rest)
        c=int(m.group(1)); 
        if m.group(2) is None: anch[d['id']].add((b,c,None)); continue
        v1=int(m.group(2)); v2=int(m.group(3) or v1)
        for v in range(v1,v2+1): anch[d['id']].add((b,c,v))
tot=0; inpack=0; covered=0; newv=set(); notpack=collections.Counter()
for f in glob.glob('/mnt/project-files/research/bible-rollout/*.md'):
    cur=None
    for line in open(f,errors='ignore'):
        m=re.match(r'^## (.+?) (\d+)\s*$',line)
        if m and m.group(1) in books: cur=(m.group(1),int(m.group(2))); continue
        if line.startswith('**Tags:**') and cur:
            for p in re.split(r';\s*(?=`)',line[9:]):
                m=re.match(r'\s*`([a-z0-9-]+)`',p)
                if not m: continue
                cid=m.group(1); tot+=1
                vs=set()
                for r in re.finditer(r'(\d+):(\d+)(?:[–-](\d+))?',p):
                    if int(r.group(1))!=cur[1]: continue
                    a=int(r.group(2)); b2=int(r.group(3) or a)
                    if b2-a>60: continue
                    vs|={(cur[0],cur[1],v) for v in range(a,b2+1)}
                if cid not in concepts: notpack[cid]+=1; continue
                inpack+=1
                if vs & anch[cid] or (cur[0],cur[1],None) in anch[cid]: covered+=1
                else: newv|=vs
print('tags',tot,'on engine concept',inpack,'already anchored there',covered,'not anchored',inpack-covered,'distinct verses in unanchored tags',len(newv))
print('tag ids with no engine pack',len(notpack),sum(notpack.values()),notpack.most_common(6))
