from itertools import product
BASE='id passage theme batch origins status'.split()
REQ={'note':['already_hand_linked'],'not-about':['grade','why']}
REQ['supporting']=REQ['not-about']+'quotes speakers scripture_treats_words_as mode polarity'.split()
REQ['central']=REQ['direct']=REQ['supporting']+'sources sources_consulted test_search'.split()
DISP=[('Romans',9,6,24),('Matthew',28,19,19)]
def rec(book,c,t,a,b,k,**x):
    r={f:'x' for f in BASE+REQ[k]}; r.update(book=book,ch=c,theme=t,passage=(a,b),kind=k,batch='rb1',**x); return r
def val(rs,cards={},results=('rb1',),fieldtable=True):
    e=[]
    for i,r in enumerate(rs):
        if r['batch'] not in results: e.append((r['theme'],'no result file'))
        o=any(d[0]==r['book'] and d[1]==r['ch'] and d[2]<=r['passage'][1] and r['passage'][0]<=d[3] for d in DISP) or cards.get(r['theme'])
        if o and (fieldtable or r['kind'] in('supporting','central','direct')) and not(r.get('disputed_question') and r.get('side')): e.append((r['theme'],r['kind'],'label missing'))
        for s in rs[:i]:
            if 'note' not in(r['kind'],s['kind']) and s['theme']==r['theme'] and s['passage'][0]<=r['passage'][1] and r['passage'][0]<=s['passage'][1]: e.append((r['theme'],'overlap'))
    return e or 'ACCEPT'
L=dict(disputed_question='q',side='not-cited-for-a-side')
print('Luke',val([rec('Luke',15,'family-reconciliation',11,32,'note'),rec('Luke',15,'repentance',11,32,'central')]))
print('Job',val([rec('Job',8,'seeking-god',5,6,'supporting')]))
print('Ps137',val([rec('Psalms',137,'lament',1,9,'central'),rec('Psalms',137,'sojourners-and-strangers',4,4,'note'),rec('Psalms',137,'vengeance',1,9,'not-about')]))
print('Rom9 6-24',val([rec('Romans',9,'election',6,24,'central',disputed_question='q',side='r1')]))
print('Ps73',val([rec('Psalms',73,'prosperity',a,b,'note') for a,b in((3,3),(12,12),(16,17),(26,26))]+[rec('Psalms',73,'prosperity',1,28,'central'),rec('Psalms',73,'hunger-for-god',23,28,'central')]))
print('Mt28 baptism unlabelled',val([rec('Matthew',28,'baptism',18,20,'central')],{'baptism':1})); print('  with not-cited',val([rec('Matthew',28,'baptism',18,20,'central',**L)],{'baptism':1}))
print('Rom9 mercy unlabelled',val([rec('Romans',9,'mercy',14,18,'central')])); print('  with not-cited',val([rec('Romans',9,'mercy',14,18,'central',**L)]))
print('Mt28:19 trinity NOTE, field table',val([rec('Matthew',28,'trinity',19,19,'note')]),'| required-fields table',val([rec('Matthew',28,'trinity',19,19,'note')],fieldtable=False))
print('any record before its check batch is finished / any pilot record',val([rec('Luke',15,'repentance',11,32,'central')],results=()))
