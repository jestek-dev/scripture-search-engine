import json,re,glob,sys,sqlite3
C=json.load(open('plans/P02-verse-connections/evidence/rev2/results/topic-words-classified.json'))['classes']
def parse(p):
  t=open(p).read(); lex=[];anc=[];sec=None
  for l in t.split('\n'):
    if re.match(r'\w+:',l): sec=l.split(':')[0]
    if sec=='lexicon':
      m=re.match(r'  - (.*)',l); m and lex.append(m[1])
    m=re.match(r'  - ref: (.*)',l); m and anc.append(m[1])
  return lex,anc
need={}
for w,v in C.items():
  if v['class'].startswith('existing'):
    for t in v['detail'].split(', '): need.setdefault(t,[]).append(w)
for t,ws in sorted(need.items()):
  try: l,a=parse(f'ontology/concepts/{t}.yaml')
  except Exception as e: print('MISSING',t,ws);continue
  print(f'## {t} <= {ws}\n  LEX {l}\n  ANC {a}')
