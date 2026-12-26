import json
# rules transcribed from DESIGN Item 6 field table + required-fields table (d333dd7)
REQ={'note':'id passage theme already_hand_linked origins status','not-about':'id passage theme grade why origins status'}
REQ['supporting']=REQ['not-about']+' quotes speakers scripture_treats_words_as mode polarity'
REQ['central']=REQ['direct']=REQ['supporting']+' sources sources_consulted test_search'
def rec(t,a,b,kind,**k):
    r={f:'x' for f in REQ[kind].split()}; r.update(theme=t,passage=(a,b),kind=kind,**k); return r
def validate(rs,cards):
    e=[]
    for i,r in enumerate(rs):
        for f in REQ[r['kind']].split():
            if f not in r or r[f] is None: e.append((r['theme'],r['passage'],'missing '+f))
        if cards.get(r['theme'],{}).get('disputed') and r['kind'] in('central','direct') and not r.get('side'): e.append((r['theme'],r['passage'],'side missing'))
        for s in rs[:i]:
            if s['theme']==r['theme'] and s['passage'][0]<=r['passage'][1] and r['passage'][0]<=s['passage'][1]: e.append((r['theme'],s['passage'],r['passage'],'overlap, same theme'))
    return e
print('Psalm 73 as printed (4 notes + wider record):',validate([rec('prosperity-of-the-wicked',*p,'note') for p in((3,3),(12,12),(16,17),(26,26))]+[rec('prosperity-of-the-wicked',1,28,'central')],{}))
print('Matt 28:18-20 baptism, no side taken:',validate([rec('baptism',18,20,'central')],{'baptism':{'disputed':'baptism-mode'}}))
print('Rom 9:14-18 under mercy, no label:',validate([rec('mercy',14,18,'central')],{'mercy':{'disputed':None}}))
print('Torrey heading "Music" Ps 137:2 not-about:',validate([rec(None,2,2,'not-about')],{}))
# perfect reader against stop condition 2
kinds={'grade':10,'speaker':10,'polarity':10,'promise':10}; good=20
print('known-good forced into speaker/polarity/promise:',good-kinds['grade'],'of 30; condition 2 tolerates 0 graded central/direct there')
