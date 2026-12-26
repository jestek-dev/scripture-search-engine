import sqlite3,re,collections,random,json
R='/home/user/scripture-search-engine/'
d=sqlite3.connect('file:'+R+'pipeline/output/fixture.db?mode=ro',uri=True)
bn=dict(d.execute('select id,name from books'))
V=d.execute('select book_id,chapter,verse,text,id from verses order by id').fetchall()
W=re.compile(r"[^\W_]+(?:[’'\-][^\W_]+)*")
P=collections.defaultdict(set); 
for i,v in enumerate(V):
  for w in W.findall(v[3].lower()): P[w].add(i)
n=lambda w:len(P.get(w,()))
print({w:n(w) for w in ['father','father’s','fathers','god','god’s','gods','go','ox','og','willing','others','might','jesus','moses']})
for w in ['go','god','gods','father']:
  a=P[w]; b={i for i,v in enumerate(V) if re.search(r"(?<![\w’'\-])"+w+r"(?![\w\-]|’\w)",v[3],re.I)}
  print(w,'strict',len(b),[(bn[V[i][0]],V[i][1],V[i][2],re.findall(r'.{12}\b'+w+r'\b.{8}',V[i][3],re.I)[:2]) for i in list(a^b)[:4]])
print('fathers’ verses',sum('fathers’' in v[3].lower() for v in V),'jesus’',sum('Jesus’' in v[3] for v in V))
# contractions
con={w:len(s) for w,s in P.items() if '’' in w and not w.endswith('’s')}; print('non-s apostrophe',sorted(con.items(),key=lambda x:-x[1])[:40])
s={w:len(P[w]) for w in P if w.endswith('’s') and w[:-2] in ('it','he','she','that','let','who','what','there','where','here','how','one','other','everyone')};print("'s",s)
print('digits',[w for w in P if re.search(r'\d',w)][:20]); print('nonascii',[w for w in P if re.search(r'[^a-z’\-0-9]',w)][:20])
print('odd',[w for w in P if w.count('’')>1 or ('’' in w and '-' in w)])
print('’ joining quote', [ (bn[v[0]],v[1],v[2]) for v in V if re.search(r'\w’—?‘\w|\w-’|’-',v[3])][:5])
json.dump({w:len(s) for w,s in P.items()},open('forms.json','w'),ensure_ascii=False)
G=set("a an the and or but nor for so of in on at to by with from as if than then that this these those is are was were be been am it its he him his she her they them their i me my we us our you your who whom which what".split())
print('G',len(G),'verses uncovered',sum(not any(w not in G for w in W.findall(v[3].lower())) for v in V))
def AND(q):
  ws=[w.strip().replace("'",'’') for w in W.findall(q.lower())]; k=[w for w in ws if w not in G]
  if not k: return None
  return len(set.intersection(*[P.get(w,set()) for w in k]))
for q in ['love god','bible verses about peace','what does the bible say about forgiveness','kill myself','i want to kill myself','stumbling block','ready to give up','john 3:16','rightousness','praying for boldness','i lost my job']: print(q,AND(q))
Q=[l.strip() for l in open(R+'plans/P02-verse-connections/evidence/rev2/real-searches.txt') if l.strip()]
m=[AND(q) for q in Q if ' ' in q]; print('real multi',len(m),'empty',sum(x==0 for x in m)); m=[AND(q) for q in Q if ' ' not in q];print('single',len(m),'empty',sum(x==0 for x in m))
