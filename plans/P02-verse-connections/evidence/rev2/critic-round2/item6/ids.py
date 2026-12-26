import re,glob,os,yaml,collections
R='/home/user/scripture-search-engine'
themes={}
for f in glob.glob(R+'/ontology/concepts/*.yaml'): themes[yaml.safe_load(open(f))['id']]=os.path.basename(f)[:-5]
files=set(themes.values())
c=collections.Counter(); ch=collections.Counter()
for f in glob.glob('/mnt/project-files/research/bible-rollout/*.md'):
    n=0
    for l in open(f,errors='ignore'):
        if l.startswith('**Tags:**'):
            n+=1
            for p in re.split(r';\s*(?=`)',l[9:]):
                m=re.match(r'\s*`([a-z0-9-]+)`',p)
                if m:c[m.group(1)]+=1
    ch[os.path.basename(f)]=n
nf={k:v for k,v in c.items() if k not in files}; ni={k:v for k,v in c.items() if k not in themes}
print('total',sum(c.values()),'ids',len(c))
print('id != any FILE NAME:',len(nf),sum(nf.values())); print('id != any THEME id:',len(ni),sum(ni.values()))
r={k:v for k,v in nf.items() if k in themes}; print('listed as no-file but ARE theme ids:',len(r),sum(r.values())); print({k:(v,themes[k]) for k,v in r.items()})
both={k:v for k,v in nf.items() if k not in themes}; print('truly no theme',len(both),sum(both.values()),both)
print('genesis lines',{k:v for k,v in ch.items() if 'gen' in k.lower()}); print('chapters',sum(ch.values()),'files with 0',[k for k,v in ch.items() if v==0])
