"""Today's word matches for the five bare-word crisis searches, with the guard table's verdict on each.
Usage: python3 -I bare-words-today.py   (run from evidence/rev2/crisis-rows; reads today-*.json, pages.json, ../guard-families.json)"""
import json
words=['hopeless','giving up','worthless','not good enough','being hurt']
gf=json.load(open('../guard-families.json'))
p=json.load(open('pages.json'))
barred_exist={}
for f in gf['families']:
    if f['id'] in('suicide','self-harm'):
        for b in f['barred']: barred_exist[b]=f['id']
adds={}
for a in p['guardAdditions']:
    if any(g in('suicide','self-harm','self-hatred') for g in a.get('groups',[])):
        for b in a['passages']: adds[b]=a['family']
seen={}
for f in ['today-fixture.json','today-shipped.json']:
    t=json.load(open(f))
    for g in t['groups']:
        for s in g['searches']:
            if s.get('q') in words:
                for r in s['rows']:
                    k=(s['q'],r['ref'])
                    d=seen.setdefault(k,{'pos':{},'ex':r['excerpt'],'why':r['reasons']})
                    d['pos']['test' if 'fixture' in f else 'shipped']=r['pos']
for w in words:
    print('=====',w)
    for (q,ref),d in sorted(seen.items(), key=lambda kv: min(kv[1]['pos'].values())):
        if q!=w: continue
        tag=('ALREADY BARRED for '+barred_exist[ref] if ref in barred_exist else '')+(' ADDITION for '+adds[ref] if ref in adds else '')
        print(f"{ref} {d['pos']} {tag}\n     {d['ex'][:260]}")

# What would follow each lead once the listed word matches leave (Jesse's answer to decision 7, pages.json leadPages).
print('\n===== After decision 7: the lead, then the word matches that remain (first ten shown)')
allp={r for x in p['pages'] for r in x['passages']}
for x in p.get('leadPages',{}).get('pages',[]):
    assert all(r in allp for r in x['lead']), 'lead passage not on an approved page: '+x['q']
    gone=set(x['leave']['approved'])|set(x['leave']['proposed'])
    rest=[(min(d['pos'].values()),ref) for (q,ref),d in seen.items() if q==x['q'] and ref not in gone and ref not in x['lead']]
    still=[ref for _,ref in rest if ref in barred_exist]
    print(f"{x['q']}: lead {len(x['lead'])} passages ({x['leadFrom']}); leave approved {x['leave']['approved']}, proposed {x['leave']['proposed']}; pre-existing barred passages still among the word matches: {still or 'none'}")
    print('   then: '+', '.join(ref for _,ref in sorted(rest)[:10]))
