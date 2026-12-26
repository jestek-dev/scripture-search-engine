import json,collections
d=json.load(open('theme-reach.json'))
s=collections.OrderedDict()
for r in d:s.setdefault(r['set'],[]).append(r)
for k,v in s.items():
  f=[r for r in v if r['themes']]; print(k,len(v),len(f),'zero',sum(r['n']==0 and r['kind']!='reference' for r in v),[r['q'] for r in v if not r['themes']][:200] if len(v)<100 else '')
o=s['openbible'];f=[r for r in o if r['themes']];u=[r for r in o if not r['themes']]
for g in (f,u): print(len(g),sum(r['hit5']>0 for r in g)/len(g),sum(r['hit5'] for r in g)/len(g), 'leadfam',collections.Counter(r['leadFam'] for r in g))
print('kinds',collections.Counter(r['kind'] for r in o))
t=json.load(open('topic-words.json'));print(len(t),sum(bool(r['themes']) for r in t),sum(r['n']==0 for r in t),[r['q'] for r in t if r['n']==0])
c=json.load(open('topic-words-classified.json'))['classes'];print(len(c),collections.Counter(v['class'] for v in c.values()))
print(set(r['q'] for r in t if not r['themes'])^set(c))
print({v['detail'] for v in c.values() if 'new' in v['class']})
print('FIRED',[(r['q'],r['themes']) for r in t if r['themes']])
