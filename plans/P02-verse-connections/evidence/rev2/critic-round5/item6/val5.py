BASE='id passage theme batch origins status'.split()
REQ={'note':['already_hand_linked'],'not-about':['grade','why']}
REQ['supporting']=REQ['not-about']+'quotes speakers scripture_treats_words_as mode polarity'.split()
REQ['central']=REQ['direct']=REQ['supporting']+'sources sources_consulted test_search'.split()
DISP=[('Romans',9,6,24,'held'),('Romans',1,26,27,'held'),('Psalms',139,13,16,'held'),('Matthew',28,19,19,'disputed')]
CARDS={'baptism','election'}; REG={'rb1':'pentateuch..','rbP':'pilot'}
def rec(book,c,t,a,b,k,status='proposed',batch='rb1',**x):
    r={f:'x' for f in BASE+REQ[k]}; r.update(book=book,ch=c,theme=t,passage=(a,b),kind=k,batch=batch,status='note' if k=='note' else status,**x); r['id']=(book,c,a,b,t); return r
def val(rs,passed=(),jesse=(),real=True):
    e=[]
    for i,r in enumerate(rs):
        if r['batch'] not in REG: e.append('unregistered batch')
        if r['status']=='eligible':
            cb=REG.get(r['batch'])
            if cb not in passed: e.append('eligible without pass')
        hit=[d for d in DISP if d[0]==r['book'] and d[1]==r['ch'] and d[2]<=r['passage'][1] and r['passage'][0]<=d[3]]
        if r['kind'] in('supporting','direct','central') and (hit or r['theme'] in CARDS):
            if not(r.get('disputed_question') and r.get('side')): e.append('label missing')
            if any(d[4]=='held' for d in hit) and r['status']!='held' and r['id'] not in jesse: e.append('must be held')
        for s in rs[:i]:
            if s['id']==r['id']: e.append('duplicate id')
            if 'note' not in(r['kind'],s['kind']) and s['theme']==r['theme'] and s['book']==r['book'] and s['ch']==r['ch'] and s['passage'][0]<=r['passage'][1] and r['passage'][0]<=s['passage'][1]: e.append('overlap')
    return e or 'ACCEPT'
def admit(r,passed,scratch):
    cb=REG[r['batch']]
    return 'ADMIT' if r['status']=='eligible' and cb in passed and (scratch or cb!='pilot') else 'REFUSE'
N=dict(disputed_question='q',side='not-cited-for-a-side'); S=dict(disputed_question='q',side='reading-1')
T={
'Luke 15':[rec('Luke',15,'family-reconciliation',11,32,'note'),rec('Luke',15,'repentance',11,32,'central')],
'Job 8':[rec('Job',8,'seeking-god',5,6,'supporting')],
'Psalm 137':[rec('Psalms',137,'lament',1,9,'central'),rec('Psalms',137,'sojourners',4,4,'note'),rec('Psalms',137,'vengeance',1,9,'not-about')],
'Romans 9:6-24':[rec('Romans',9,'election',6,24,'central','held',**S)],
'Psalm 73':[rec('Psalms',73,'prosperity',a,b,'note') for a,b in((3,3),(12,12),(16,17),(26,26))]+[rec('Psalms',73,'prosperity',1,28,'central'),rec('Psalms',73,'hunger',23,28,'central')],
'Mt 28 baptism unlabelled':[rec('Matthew',28,'baptism',18,20,'central')],
'Mt 28 baptism not-cited':[rec('Matthew',28,'baptism',18,20,'central',**N)],
'Mt 28:19 trinity note':[rec('Matthew',28,'trinity',19,19,'note')],
'Rom 9:14-18 mercy unlabelled':[rec('Romans',9,'mercy',14,18,'central')],
'Rom 9:14-18 mercy side, held':[rec('Romans',9,'mercy',14,18,'central','held',**S)],
'Rom 9:14-18 mercy not-cited, proceeding':[rec('Romans',9,'mercy',14,18,'central','challenged',**N)],
'Rom 1:26-27 idolatry unlabelled':[rec('Romans',1,'idolatry',26,27,'direct')],
}
for k,v in T.items(): print(k,'->',val(v))
p=rec('Luke',15,'repentance',11,32,'central','eligible','rbP')
print('pilot eligible, no pilot.json:',val([p])); print('pilot eligible, pilot.json pass:',val([p],('pilot',)),'| scratch',admit(p,('pilot',),True),'| real',admit(p,('pilot',),False))
print('pilot record kept in the same book file as the later full-reading record:',val([p,rec('Luke',15,'repentance',11,32,'central')],('pilot',)))
