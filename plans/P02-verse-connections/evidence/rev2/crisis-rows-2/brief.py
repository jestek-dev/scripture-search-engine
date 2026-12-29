"""One screen per group: themes fired, first five references on each database, and where barred passages stand.
python3 -I brief.py [group-id ...]   (from this folder; reads today-fixture.json and today-shipped.json)"""
import json, sys
T=json.load(open('today-fixture.json')); S=json.load(open('today-shipped.json'))
want=sys.argv[1:]
ab=lambda r: r.replace('Corinthians','Cor').replace('Thessalonians','Thess').replace('Psalms','Ps').replace('Proverbs','Prov').replace('Deuteronomy','Deut').replace('Ecclesiastes','Eccl').replace('Lamentations','Lam').replace('Revelation','Rev').replace('Matthew','Matt').replace('Romans','Rom').replace('Ephesians','Eph').replace('Philippians','Phil').replace('Colossians','Col').replace('Hebrews','Heb').replace('Genesis','Gen').replace('Exodus','Exod').replace('Leviticus','Lev').replace('Numbers','Num').replace('Isaiah','Isa').replace('Jeremiah','Jer').replace('Ezekiel','Ezek')
for gt,gs in zip(T['groups'],S['groups']):
    if want and gt['id'] not in want: continue
    print(f"\n#### {gt['id']} (guards {gt['guards']})")
    for st,ss in zip(gt['searches'],gs['searches']):
        f=lambda s: ', '.join(x.split('<')[0].replace('pastoral-','p-') for x in s['fires']) or 'NO THEME'
        five=lambda s: '; '.join(ab(r['ref'])+('' if r['themes'] else '*') for r in s['rows'][:5])
        print(f"== {st['q']} | {f(st)}"+('' if f(st)==f(ss) else f" | shipped: {f(ss)}")+(f" | corrected {st['corrections']}" if st['corrections'] else ''))
        print('   T: '+five(st))
        if five(ss)!=five(st): print('   S: '+five(ss))
        for name,s in (('T',st),('S',ss)):
            b=[]
            for r in s['rows']:
                for x in r['barredOwn']+[y.split(' (')[0] for y in r['barredOther']]:
                    t=f"{ab(x)}@{r['pos']}"
                    if not any(u.split('@')[0]==ab(x) for u in b): b.append(t)
            if b: print(f"   barred {name}: "+'; '.join(b))
